import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { RoomSummary } from '@shared/types';
import { ConnectionBadge } from '../components/ConnectionBadge';
import { Modal } from '../components/Modal';
import { socket } from '../lib/socket';
import { playerCredentials } from '../lib/storage';

export function Lobby() {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState<RoomSummary[] | null>(null);
  const [filter, setFilter] = useState('');
  const [joining, setJoining] = useState<RoomSummary | null>(null);

  useEffect(() => {
    const onRooms = (list: RoomSummary[]) => setRooms(list);
    const subscribe = () => socket.emit('lobby:subscribe');
    socket.on('lobby:rooms', onRooms);
    socket.on('connect', subscribe);
    subscribe();
    return () => {
      socket.off('lobby:rooms', onRooms);
      socket.off('connect', subscribe);
      socket.emit('lobby:unsubscribe');
    };
  }, []);

  const visible = useMemo(() => {
    const q = filter.trim().toLocaleLowerCase('pt-BR');
    return (rooms ?? [])
      .filter((r) => !q || r.name.toLocaleLowerCase('pt-BR').includes(q))
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }));
  }, [rooms, filter]);

  return (
    <main className="page lobby">
      <header className="page-header">
        <Link to="/" className="back-link">
          ← Voltar
        </Link>
        <h1>Sessões disponíveis</h1>
        <ConnectionBadge />
      </header>

      <input
        className="search"
        placeholder="Buscar sessão…"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        aria-label="Buscar sessão"
      />

      {rooms === null && <p className="muted">Carregando sessões…</p>}
      {rooms !== null && visible.length === 0 && (
        <p className="empty box">
          {rooms.length === 0 ? 'Nenhuma sessão aberta. Peça ao mestre para criar uma.' : 'Nenhuma sessão com esse nome.'}
        </p>
      )}

      <ul className="room-list">
        {visible.map((r) => {
          const saved = playerCredentials.get(r.id);
          return (
            <li key={r.id}>
              <button className="room-card box" onClick={() => (saved ? navigate(`/sala/${r.id}`) : setJoining(r))}>
                <span className="room-name">
                  {r.name} {r.hasPassword && <span title="Protegida por senha">🔒</span>}
                </span>
                <span className="room-meta">
                  <span className={`conn ${r.gmOnline ? 'on' : 'off'}`}>
                    <span className="dot" />
                    Mestre {r.gmOnline ? 'presente' : 'ausente'}
                  </span>
                  <span>
                    {r.onlineCount} online · {r.playerCount} ratos
                  </span>
                </span>
                {saved && <span className="room-continue">Continuar como {saved.playerName} →</span>}
              </button>
            </li>
          );
        })}
      </ul>

      {joining && <JoinDialog room={joining} onClose={() => setJoining(null)} onJoined={() => navigate(`/sala/${joining.id}`)} />}
    </main>
  );
}

function JoinDialog({ room, onClose, onJoined }: { room: RoomSummary; onClose: () => void; onJoined: () => void }) {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    socket.emit('player:join', { roomId: room.id, playerName: name, password }, (res) => {
      setBusy(false);
      if (!res.ok) return setError(res.error);
      playerCredentials.set(room.id, {
        playerId: res.player.id,
        playerToken: res.playerToken,
        playerName: res.player.playerName,
      });
      onJoined();
    });
  };

  return (
    <Modal title={`Entrar em “${room.name}”`} onClose={onClose}>
      <form className="form-stack" onSubmit={submit}>
        <label>
          Seu nome (jogador)
          <input autoFocus value={name} maxLength={60} onChange={(e) => setName(e.target.value)} required />
        </label>
        {room.hasPassword && (
          <label>
            Senha da sessão
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
        )}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="form-actions">
          <button type="button" className="btn ghost" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn primary" disabled={busy || !name.trim()}>
            {busy ? 'Entrando…' : 'Entrar'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
