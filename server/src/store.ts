import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Npc, RoomState, RoomSummary, Sheet } from '../../shared/types';

export interface StoredPlayer {
  id: string;
  playerName: string;
  token: string;
  sheet: Sheet;
}

export interface StoredRoom {
  id: string;
  name: string;
  passwordHash: string | null;
  gmToken: string;
  createdAt: number;
  players: StoredPlayer[];
  /** Ausente nas sessões criadas antes dos NPCs. */
  npcs?: Npc[];
}

const DATA_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data');
const DATA_FILE = path.join(DATA_DIR, 'rooms.json');

export const rooms = new Map<string, StoredRoom>();

/** Presença em tempo real (não persistida). roomId -> sockets */
interface Presence {
  gm: Set<string>;
  players: Map<string, Set<string>>;
}
const presence = new Map<string, Presence>();

function presenceOf(roomId: string): Presence {
  let p = presence.get(roomId);
  if (!p) {
    p = { gm: new Set(), players: new Map() };
    presence.set(roomId, p);
  }
  return p;
}

export function markGm(roomId: string, socketId: string, online: boolean) {
  const p = presenceOf(roomId);
  online ? p.gm.add(socketId) : p.gm.delete(socketId);
}

export function markPlayer(roomId: string, playerId: string, socketId: string, online: boolean) {
  const p = presenceOf(roomId);
  let set = p.players.get(playerId);
  if (!set) p.players.set(playerId, (set = new Set()));
  online ? set.add(socketId) : set.delete(socketId);
}

function isPlayerOnline(roomId: string, playerId: string) {
  return (presence.get(roomId)?.players.get(playerId)?.size ?? 0) > 0;
}

export function token(bytes = 18) {
  return randomBytes(bytes).toString('base64url');
}

export function hashPassword(pw: string): string {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(pw, salt, 32).toString('hex')}`;
}

export function checkPassword(pw: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  const a = Buffer.from(hash, 'hex');
  const b = scryptSync(pw, salt, 32);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function summaries(): RoomSummary[] {
  return [...rooms.values()]
    .map((r) => ({
      id: r.id,
      name: r.name,
      hasPassword: r.passwordHash !== null,
      playerCount: r.players.length,
      onlineCount: r.players.filter((p) => isPlayerOnline(r.id, p.id)).length,
      gmOnline: (presence.get(r.id)?.gm.size ?? 0) > 0,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }));
}

export function roomState(room: StoredRoom): RoomState {
  return {
    id: room.id,
    name: room.name,
    hasPassword: room.passwordHash !== null,
    players: room.players.map((p) => ({
      id: p.id,
      playerName: p.playerName,
      online: isPlayerOnline(room.id, p.id),
      sheet: p.sheet,
    })),
    npcs: room.npcs ?? [],
  };
}

export function deleteRoom(roomId: string) {
  rooms.delete(roomId);
  presence.delete(roomId);
  scheduleSave();
}

// ---- Persistência simples em arquivo ----

export function load() {
  if (!existsSync(DATA_FILE)) return;
  try {
    const list = JSON.parse(readFileSync(DATA_FILE, 'utf8')) as StoredRoom[];
    for (const r of list) rooms.set(r.id, r);
    console.log(`[store] ${rooms.size} sessão(ões) carregada(s).`);
  } catch (err) {
    console.error('[store] Falha ao ler rooms.json:', err);
  }
}

let saveTimer: NodeJS.Timeout | null = null;
export function scheduleSave() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    mkdirSync(DATA_DIR, { recursive: true });
    writeFileSync(DATA_FILE, JSON.stringify([...rooms.values()], null, 2));
  }, 1000);
}
