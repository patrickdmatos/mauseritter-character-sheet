import { useState } from 'react';
import { CharacterSheet } from '../../components/CharacterSheet';
import { useGm } from './GmLayout';

export function Players() {
  const { room, updateSheet } = useGm();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Conectados primeiro; dentro de cada grupo, ordem alfabética.
  const players = [...room.players].sort(
    (a, b) => Number(b.online) - Number(a.online) || a.playerName.localeCompare(b.playerName, 'pt-BR'),
  );
  const selected = players.find((p) => p.id === selectedId) ?? players.find((p) => p.online) ?? players[0];

  if (players.length === 0) {
    return (
      <div className="empty box">
        Nenhum jogador entrou ainda. Os jogadores encontram a sessão <b>{room.name}</b> no lobby.
      </div>
    );
  }

  return (
    <div className="players">
      <nav className="player-tabs">
        {players.map((p) => (
          <button
            key={p.id}
            className={`tab ${p.id === selected?.id ? 'active' : ''} ${p.online ? '' : 'offline'}`}
            onClick={() => setSelectedId(p.id)}
            title={p.online ? 'Conectado' : 'Desconectado'}
          >
            <span className={`conn ${p.online ? 'on' : 'off'}`}>
              <span className="dot" />
            </span>
            {p.sheet.nome || 'Sem nome'}
            <span className="muted"> · {p.playerName}</span>
          </button>
        ))}
      </nav>
      {selected && (
        <CharacterSheet key={selected.id} sheet={selected.sheet} onChange={(s) => updateSheet(selected.id, s)} />
      )}
    </div>
  );
}
