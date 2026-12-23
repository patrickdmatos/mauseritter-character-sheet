import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useMatch, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import type { Npc, RoomState, Sheet } from '@shared/types';
import { ConnectionBadge } from '../../components/ConnectionBadge';
import { FloatingCardsProvider } from './FloatingCards';
import { CatalogContext, buildCatalog } from './catalog';
import { removeCreaturePanels } from './shield/store';
import { NPC_PREFIX } from '../../lib/npc';
import { onEveryConnect, socket } from '../../lib/socket';
import { gmTokens } from '../../lib/storage';
import { useDebouncedSender } from '../../lib/useDebouncedSender';

export interface GmContext {
  room: RoomState;
  updateSheet: (playerId: string, sheet: Sheet) => void;
  /** Cria ou atualiza um NPC. Resolve com a mensagem de erro, ou null se deu certo. */
  saveNpc: (npc: Npc) => Promise<string | null>;
  deleteNpc: (npcId: string) => void;
}

const SERVER_SILENT = 'O servidor não respondeu. Se ele estava rodando antes desta versão, reinicie o npm run dev.';

export const useGm = () => useOutletContext<GmContext>();

const NAV = [
  { to: 'escudo', label: 'Escudo do mestre' },
  { to: 'combate', label: 'Battle tracker' },
  { to: 'npcs', label: "NPC's e criaturas" },
  { to: 'tabelas', label: 'Tabelas' },
  { to: 'jogadores', label: 'Jogadores' },
];

export function GmLayout() {
  const { roomId = '' } = useParams();
  const navigate = useNavigate();
  // O Escudo do mestre ocupa a tela inteira abaixo da barra superior.
  const fullScreen = useMatch('/mestre/:roomId/escudo') !== null;
  const [room, setRoom] = useState<RoomState | null>(null);
  const [error, setError] = useState('');
  const { send, isPending } = useDebouncedSender(300);
  const token = gmTokens.get(roomId);

  useEffect(() => {
    if (!token) {
      setError('Você não é o mestre desta sessão neste navegador.');
      return;
    }

    // Edições locais ainda não enviadas têm prioridade sobre o que vem do servidor.
    const keepPending = (incoming: RoomState) => (prev: RoomState | null): RoomState => ({
      ...incoming,
      npcs: incoming.npcs ?? [],
      players: incoming.players.map((p) => {
        const local = prev?.players.find((x) => x.id === p.id);
        return local && isPending(p.id) ? { ...p, sheet: local.sheet } : p;
      }),
    });

    const enter = () =>
      socket.emit('gm:enter', { roomId, gmToken: token }, (res) => {
        if (!res.ok) return setError(res.error);
        setRoom(keepPending(res.room));
      });
    const onState = (state: RoomState) => setRoom(keepPending(state));
    const onChanged = ({ playerId, sheet }: { playerId: string; sheet: Sheet }) => {
      if (isPending(playerId)) return;
      setRoom((r) => r && { ...r, players: r.players.map((p) => (p.id === playerId ? { ...p, sheet } : p)) });
    };
    const onClosed = () => {
      gmTokens.remove(roomId);
      navigate('/mestre');
    };

    socket.on('room:state', onState);
    socket.on('sheet:changed', onChanged);
    socket.on('room:closed', onClosed);
    const stop = onEveryConnect(enter);
    return () => {
      stop();
      socket.off('room:state', onState);
      socket.off('sheet:changed', onChanged);
      socket.off('room:closed', onClosed);
      socket.emit('room:leave');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, token]);

  const updateSheet = useCallback(
    (playerId: string, sheet: Sheet) => {
      setRoom((r) => r && { ...r, players: r.players.map((p) => (p.id === playerId ? { ...p, sheet } : p)) });
      send(playerId, () => socket.emit('sheet:update', { roomId, playerId, sheet }));
    },
    [roomId, send],
  );

  const saveNpc = useCallback(
    (npc: Npc) =>
      new Promise<string | null>((resolve) => {
        setRoom((r) => {
          if (!r) return r;
          const exists = r.npcs.some((n) => n.id === npc.id);
          return { ...r, npcs: exists ? r.npcs.map((n) => (n.id === npc.id ? npc : n)) : [...r.npcs, npc] };
        });
        socket.timeout(5000).emit('npc:save', { roomId, npc }, (err, res) => {
          if (err) return resolve(SERVER_SILENT);
          resolve(res.ok ? null : res.error);
        });
      }),
    [roomId],
  );

  const deleteNpc = useCallback(
    (npcId: string) => {
      setRoom((r) => r && { ...r, npcs: r.npcs.filter((n) => n.id !== npcId) });
      removeCreaturePanels(roomId, NPC_PREFIX + npcId);
      socket.timeout(5000).emit('npc:delete', { roomId, npcId }, (err, res) => {
        if (err) alert(SERVER_SILENT);
        else if (!res.ok) alert(res.error);
      });
    },
    [roomId],
  );

  const npcs = room?.npcs;
  const catalog = useMemo(() => buildCatalog(npcs ?? []), [npcs]);

  const closeRoom = () => {
    if (!token || !confirm('Encerrar a sessão? Todas as fichas desta sessão serão apagadas.')) return;
    socket.emit('room:close', { roomId, gmToken: token }, (res) => {
      if (!res.ok) alert(res.error);
    });
  };

  if (error) {
    return (
      <main className="center-page">
        <p className="lead">{error}</p>
        <Link to="/mestre" className="btn primary">
          Voltar
        </Link>
      </main>
    );
  }

  if (!room) return <main className="center-page muted">Entrando na sessão…</main>;

  const online = room.players.filter((p) => p.online).length;

  return (
    <CatalogContext.Provider value={catalog}>
      <FloatingCardsProvider roomId={roomId}>
        <div className={`gm ${fullScreen ? 'gm-full' : ''}`}>
          <header className="topbar">
            <div className="topbar-title">
              <span className="logo small">Mausritter</span>
              <span className="muted">
                Mestre · {room.name} {room.hasPassword && '🔒'}
              </span>
            </div>
            <nav className="gm-nav">
              {NAV.map((n) => (
                <NavLink key={n.to} to={n.to} className={({ isActive }) => `tab ${isActive ? 'active' : ''}`}>
                  {n.label}
                  {n.to === 'jogadores' && <span className="count">{online}</span>}
                </NavLink>
              ))}
            </nav>
            <div className="topbar-actions">
              <ConnectionBadge />
              <button className="btn danger ghost" onClick={closeRoom}>
                Encerrar sessão
              </button>
            </div>
          </header>
          <main className={fullScreen ? 'page page-full' : 'page'}>
            <Outlet context={{ room, updateSheet, saveNpc, deleteNpc } satisfies GmContext} />
          </main>
        </div>
      </FloatingCardsProvider>
    </CatalogContext.Provider>
  );
}
