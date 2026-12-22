import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { RoomSummary } from '@shared/types';
import { socket } from '../lib/socket';
import { gmTokens } from '../lib/storage';

export function CreateSession() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [mine, setMine] = useState<RoomSummary[]>([]);

  // Sessões que este navegador mestra (token guardado), para retomar.
  useEffect(() => {
    const onRooms = (rooms: RoomSummary[]) => setMine(rooms.filter((r) => gmTokens.get(r.id)));
    socket.on('lobby:rooms', onRooms);
    socket.emit('lobby:subscribe');
    return () => {
      socket.off('lobby:rooms', onRooms);
      socket.emit('lobby:unsubscribe');
    };
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    socket.emit('room:create', { name, password: password || undefined }, (res) => {
      setBusy(false);
      if (!res.ok) return setError(res.error);
      gmTokens.set(res.roomId, res.gmToken);
      navigate(`/mestre/${res.roomId}/jogadores`);
    });
  };

  return (
    <main className="center-page">
      <Link to="/" className="back-link">
        ← Voltar
      </Link>
      <form className="box form-card" onSubmit={submit}>
        <h2>Nova sessão</h2>
        <label>
          Nome da sessão
          <input autoFocus value={name} maxLength={60} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label>
          Senha <span className="muted">(opcional)</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="btn primary" disabled={busy || !name.trim()}>
          {busy ? 'Criando…' : 'Criar sessão'}
        </button>
      </form>

      {mine.length > 0 && (
        <section className="box form-card">
          <h3>Suas sessões</h3>
          <ul className="plain-list">
            {mine.map((r) => (
              <li key={r.id}>
                <Link to={`/mestre/${r.id}/jogadores`}>{r.name}</Link>
                <span className="muted">
                  {' '}
                  · {r.onlineCount}/{r.playerCount} jogadores online
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
