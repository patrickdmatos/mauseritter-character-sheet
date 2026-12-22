import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { Sheet } from '@shared/types';
import { CharacterSheet } from '../components/CharacterSheet';
import { ConnectionBadge } from '../components/ConnectionBadge';
import { generateCharacter } from '../lib/generate';
import { onEveryConnect, socket } from '../lib/socket';
import { playerCredentials } from '../lib/storage';
import { useDebouncedSender } from '../lib/useDebouncedSender';

export function PlayerRoom() {
  const { roomId = '' } = useParams();
  const navigate = useNavigate();
  const [roomName, setRoomName] = useState('');
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [error, setError] = useState('');
  const [closed, setClosed] = useState(false);
  const { send, isPending } = useDebouncedSender(300);
  const cred = playerCredentials.get(roomId);

  useEffect(() => {
    if (!cred) {
      navigate('/jogador', { replace: true });
      return;
    }
    const join = () =>
      socket.emit('player:join', { roomId, playerId: cred.playerId, playerToken: cred.playerToken }, (res) => {
        if (!res.ok) {
          playerCredentials.remove(roomId);
          setError(res.error);
          return;
        }
        setRoomName(res.roomName);
        if (!isPending('sheet')) setSheet(res.player.sheet);
      });

    const onChanged = ({ playerId, sheet: remote }: { playerId: string; sheet: Sheet }) => {
      if (playerId === cred.playerId && !isPending('sheet')) setSheet(remote);
    };
    const onClosed = () => {
      playerCredentials.remove(roomId);
      setClosed(true);
    };

    socket.on('sheet:changed', onChanged);
    socket.on('room:closed', onClosed);
    const stop = onEveryConnect(join);
    return () => {
      stop();
      socket.off('sheet:changed', onChanged);
      socket.off('room:closed', onClosed);
      socket.emit('room:leave');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  const update = (next: Sheet) => {
    setSheet(next);
    if (cred) send('sheet', () => socket.emit('sheet:update', { roomId, playerId: cred.playerId, sheet: next }));
  };

  const generate = () => {
    if (!sheet) return;
    const hasData = sheet.antecedentes || sheet.for.max !== null || Object.values(sheet.inventario).some(Boolean);
    if (hasData && !confirm('Gerar um novo rato substitui atributos, antecedentes e inventário. Continuar?')) return;
    update(generateCharacter(sheet.nome));
  };

  const leave = () => {
    if (!confirm('Sair da sessão? Você poderá voltar pelo lobby.')) return;
    navigate('/jogador');
  };

  if (error || closed) {
    return (
      <main className="center-page">
        <p className="lead">{closed ? 'O mestre encerrou esta sessão.' : error}</p>
        <Link to="/jogador" className="btn primary">
          Voltar ao lobby
        </Link>
      </main>
    );
  }

  return (
    <main className="page">
      <header className="topbar">
        <div className="topbar-title">
          <span className="logo small">Mausritter</span>
          <span className="muted">
            {roomName} · {cred?.playerName}
          </span>
        </div>
        <div className="topbar-actions">
          <ConnectionBadge />
          <button className="btn ghost" onClick={generate} disabled={!sheet}>
            🎲 Gerar rato
          </button>
          <button className="btn ghost" onClick={leave}>
            Sair
          </button>
        </div>
      </header>
      {sheet ? <CharacterSheet sheet={sheet} onChange={update} /> : <p className="muted">Carregando ficha…</p>}
    </main>
  );
}
