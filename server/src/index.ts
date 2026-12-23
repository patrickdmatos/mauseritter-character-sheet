import express from 'express';
import { existsSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Server, type Socket } from 'socket.io';
import { createBlankSheet, uid } from '../../shared/sheet';
import type { ClientToServerEvents, Npc, ServerToClientEvents, Sheet } from '../../shared/types';
import {
  checkPassword,
  deleteRoom,
  hashPassword,
  load,
  markGm,
  markPlayer,
  rooms,
  roomState,
  scheduleSave,
  summaries,
  token,
} from './store';

type SocketData = { role?: 'gm' | 'player'; roomId?: string; playerId?: string };
type IO = Server<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>;
type ClientSocket = Socket<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>;

const PORT = Number(process.env.PORT ?? 3001);
const MAX_NAME = 60;
const MAX_NPCS = 300;
const MAX_TEXT = 1000;

const app = express();
const http = createServer(app);
const io: IO = new Server(http, { maxHttpBufferSize: 2e6 });

// Em produção o servidor também entrega o cliente compilado (client/dist).
// Em `npm run dev` quem entrega o cliente é o Vite (porta 5173): servir aqui um dist antigo mostraria telas velhas.
const isDev = process.env.npm_lifecycle_event === 'dev';
const clientDist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');
if (!isDev && existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

const LOBBY = 'lobby';
const gmChannel = (roomId: string) => `room:${roomId}:gm`;
const playerChannel = (roomId: string, playerId: string) => `room:${roomId}:player:${playerId}`;

function broadcastLobby() {
  io.to(LOBBY).emit('lobby:rooms', summaries());
}

function broadcastRoomToGm(roomId: string) {
  const room = rooms.get(roomId);
  if (room) io.to(gmChannel(roomId)).emit('room:state', roomState(room));
}

function isSheet(value: unknown): value is Sheet {
  return typeof value === 'object' && value !== null && 'inventario' in value && 'for' in value;
}

const NPC_TEXT = [
  'nome', 'tipo', 'base', 'ataques', 'critico', 'signo', 'pelagem', 'visual',
  'antecedente', 'itens', 'desejo', 'relacao', 'local', 'notas',
] as const;
const NPC_NUMBERS = ['pr', 'for', 'des', 'von', 'armadura'] as const;

/** Valida e limpa uma ficha de NPC vinda do cliente. */
function cleanNpc(value: unknown): Npc | null {
  if (typeof value !== 'object' || value === null) return null;
  const v = value as Record<string, unknown>;
  const id = String(v.id ?? '').slice(0, 40);
  if (!id) return null;
  const npc = { id } as Npc;
  for (const k of NPC_TEXT) npc[k] = String(v[k] ?? '').slice(0, k === 'notas' ? MAX_TEXT * 4 : MAX_TEXT);
  for (const k of NPC_NUMBERS) {
    const n = Math.round(Number(v[k]));
    npc[k] = Number.isFinite(n) ? Math.min(Math.max(n, 0), 999) : 0;
  }
  npc.nome = npc.nome.trim().slice(0, MAX_NAME) || 'NPC sem nome';
  return npc;
}

/** O socket é o mestre desta sala? */
const isGmOf = (socket: ClientSocket, roomId: string) => socket.data.role === 'gm' && socket.data.roomId === roomId;

/** Sai da sala atual (troca de sala, saída explícita ou desconexão). */
function leaveCurrentRoom(socket: ClientSocket) {
  const { role, roomId, playerId } = socket.data;
  if (!roomId) return;
  if (role === 'gm') {
    socket.leave(gmChannel(roomId));
    markGm(roomId, socket.id, false);
  } else if (role === 'player' && playerId) {
    socket.leave(playerChannel(roomId, playerId));
    markPlayer(roomId, playerId, socket.id, false);
    broadcastRoomToGm(roomId);
  }
  socket.data = {};
  broadcastLobby();
}

io.on('connection', (socket: ClientSocket) => {
  socket.on('lobby:subscribe', () => {
    socket.join(LOBBY);
    socket.emit('lobby:rooms', summaries());
  });

  socket.on('lobby:unsubscribe', () => {
    socket.leave(LOBBY);
  });

  socket.on('room:create', ({ name, password }, ack) => {
    const cleanName = String(name ?? '').trim().slice(0, MAX_NAME);
    if (!cleanName) return ack({ ok: false, error: 'Dê um nome para a sessão.' });
    const taken = [...rooms.values()].some(
      (r) => r.name.localeCompare(cleanName, 'pt-BR', { sensitivity: 'base' }) === 0,
    );
    if (taken) return ack({ ok: false, error: 'Já existe uma sessão com esse nome.' });

    const pw = String(password ?? '');
    const room = {
      id: uid(),
      name: cleanName,
      passwordHash: pw ? hashPassword(pw) : null,
      gmToken: token(),
      createdAt: Date.now(),
      players: [],
      npcs: [],
    };
    rooms.set(room.id, room);
    scheduleSave();
    broadcastLobby();
    ack({ ok: true, roomId: room.id, gmToken: room.gmToken });
  });

  socket.on('gm:enter', ({ roomId, gmToken }, ack) => {
    const room = rooms.get(roomId);
    if (!room) return ack({ ok: false, error: 'Sessão não encontrada.' });
    if (room.gmToken !== gmToken) return ack({ ok: false, error: 'Você não é o mestre desta sessão.' });

    leaveCurrentRoom(socket);
    socket.data = { role: 'gm', roomId };
    socket.join(gmChannel(roomId));
    markGm(roomId, socket.id, true);
    broadcastLobby();
    ack({ ok: true, room: roomState(room) });
  });

  socket.on('player:join', ({ roomId, playerName, password, playerId, playerToken }, ack) => {
    const room = rooms.get(roomId);
    if (!room) return ack({ ok: false, error: 'Sessão não encontrada.' });

    // Reentrada com token (recarregar a página, reconexão): dispensa senha.
    let player = playerId && playerToken
      ? room.players.find((p) => p.id === playerId && p.token === playerToken)
      : undefined;

    if (!player) {
      if (room.passwordHash && !checkPassword(String(password ?? ''), room.passwordHash)) {
        return ack({ ok: false, error: 'Senha incorreta.' });
      }
      const cleanName = String(playerName ?? '').trim().slice(0, MAX_NAME);
      if (!cleanName) return ack({ ok: false, error: 'Informe seu nome.' });
      player = { id: uid(), playerName: cleanName, token: token(), sheet: createBlankSheet() };
      room.players.push(player);
      scheduleSave();
    }

    leaveCurrentRoom(socket);
    socket.data = { role: 'player', roomId, playerId: player.id };
    socket.join(playerChannel(roomId, player.id));
    markPlayer(roomId, player.id, socket.id, true);
    broadcastRoomToGm(roomId);
    broadcastLobby();
    ack({
      ok: true,
      roomName: room.name,
      playerToken: player.token,
      player: { id: player.id, playerName: player.playerName, online: true, sheet: player.sheet },
    });
  });

  socket.on('sheet:update', ({ roomId, playerId, sheet }) => {
    const { role, roomId: myRoom, playerId: me } = socket.data;
    if (!role || myRoom !== roomId) return;
    if (role === 'player' && me !== playerId) return; // jogador só edita a própria ficha
    if (!isSheet(sheet)) return;

    const room = rooms.get(roomId);
    const player = room?.players.find((p) => p.id === playerId);
    if (!player) return;

    player.sheet = sheet;
    scheduleSave();
    const payload = { playerId, sheet, by: role } as const;
    // Envia para o mestre e para o jogador dono da ficha, exceto quem enviou.
    socket.to(gmChannel(roomId)).to(playerChannel(roomId, playerId)).emit('sheet:changed', payload);
  });

  socket.on('npc:save', ({ roomId, npc }, ack) => {
    const room = rooms.get(roomId);
    if (!room || !isGmOf(socket, roomId)) return ack({ ok: false, error: 'Sem permissão.' });
    const clean = cleanNpc(npc);
    if (!clean) return ack({ ok: false, error: 'Ficha de NPC inválida.' });

    const npcs = (room.npcs ??= []);
    const i = npcs.findIndex((n) => n.id === clean.id);
    if (i >= 0) npcs[i] = clean;
    else if (npcs.length >= MAX_NPCS) return ack({ ok: false, error: `Limite de ${MAX_NPCS} NPCs por sessão.` });
    else npcs.push(clean);
    scheduleSave();
    broadcastRoomToGm(roomId);
    ack({ ok: true });
  });

  socket.on('npc:delete', ({ roomId, npcId }, ack) => {
    const room = rooms.get(roomId);
    if (!room || !isGmOf(socket, roomId)) return ack({ ok: false, error: 'Sem permissão.' });
    room.npcs = (room.npcs ?? []).filter((n) => n.id !== npcId);
    scheduleSave();
    broadcastRoomToGm(roomId);
    ack({ ok: true });
  });

  socket.on('room:close', ({ roomId, gmToken }, ack) => {
    const room = rooms.get(roomId);
    if (!room || room.gmToken !== gmToken) return ack({ ok: false, error: 'Sem permissão.' });
    io.to(gmChannel(roomId)).emit('room:closed');
    for (const p of room.players) io.to(playerChannel(roomId, p.id)).emit('room:closed');
    io.in(gmChannel(roomId)).socketsLeave(gmChannel(roomId));
    for (const p of room.players) io.in(playerChannel(roomId, p.id)).socketsLeave(playerChannel(roomId, p.id));
    deleteRoom(roomId);
    broadcastLobby();
    ack({ ok: true });
  });

  socket.on('room:leave', () => leaveCurrentRoom(socket));
  socket.on('disconnect', () => leaveCurrentRoom(socket));
});

load();
http.listen(PORT, () => {
  console.log(`[server] Mausritter ouvindo em http://localhost:${PORT}`);
  if (isDev) console.log('[server] modo dev: abra o app pelo Vite em http://localhost:5173');
});
