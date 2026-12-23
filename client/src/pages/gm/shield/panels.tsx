import { useState } from 'react';
import { ownerOf } from '@shared/inventory';
import type { Attribute, Item, PlayerInfo, SlotId } from '@shared/types';
import type { Creature } from '../../../data/bestiary';
import { PRICE_TABLES, findTable } from '../../../data/tables';
import { Icon } from '../../../components/Icon';
import { shieldNotes } from '../../../lib/storage';
import { Prices, RollTable } from '../Tables';
import { useGm } from '../GmLayout';
import { useCatalog } from '../catalog';
import type { Panel } from './layout';

// ---------------------------------------------------------------- Jogadores

const EQUIP: { slot: SlotId; label: string }[] = [
  { slot: 'pataPrincipal', label: 'Pata principal' },
  { slot: 'outraPata', label: 'Outra pata' },
  { slot: 'corpo1', label: 'Corpo' },
  { slot: 'corpo2', label: 'Corpo' },
];

const attr = (a: Attribute) => `${a.atual ?? '–'}/${a.max ?? '–'}`;

function EquipChip({ label, item, both }: { label: string; item: Item | null; both?: boolean }) {
  if (!item) {
    return (
      <span className="equip-chip empty" title={`${label}: vazio`}>
        <Icon name="pata" size={14} />
      </span>
    );
  }
  const title = `${label}: ${item.nome}${item.valor ? ` (${item.valor})` : ''}${both ? ' — usa as duas patas' : ''}`;
  return (
    <span className={`equip-chip kind-${item.tipo}`} title={title}>
      <Icon name={item.tipo} size={15} />
      {item.valor && <small>{item.valor}</small>}
    </span>
  );
}

function PlayerRow({ player }: { player: PlayerInfo }) {
  const s = player.sheet;
  const inv = s.inventario;
  const pr = s.pr;
  const pct = pr.max ? Math.max(0, Math.min(100, ((pr.atual ?? 0) / pr.max) * 100)) : 0;
  const conditions = Object.values(inv).filter((i): i is Item => i?.tipo === 'condicao');

  // Item de 2 espaços na pata principal aparece uma vez só, marcado como "duas patas".
  const chips = EQUIP.flatMap(({ slot, label }) => {
    const owner = ownerOf(inv, slot);
    if (owner) return [];
    return [{ slot, label, item: inv[slot], both: inv[slot]?.ocupa !== undefined }];
  });

  return (
    <li className={`player-summary ${player.online ? '' : 'offline'}`}>
      <div className="ps-name">
        <span className={`dot ${player.online ? 'on' : ''}`} title={player.online ? 'Conectado' : 'Desconectado'} />
        <b>{s.nome || 'Sem nome'}</b>
        <small className="muted">{player.playerName}</small>
      </div>
      <div className="ps-hp" title={`Pontos de Resistência: ${attr(pr)}`}>
        <span className="ps-hp-bar">
          <span style={{ width: `${pct}%` }} />
        </span>
        <span className="ps-hp-text">PR {attr(pr)}</span>
      </div>
      <div className="ps-attrs">
        <span title="Força">FOR {attr(s.for)}</span>
        <span title="Destreza">DES {attr(s.des)}</span>
        <span title="Vontade">VON {attr(s.von)}</span>
      </div>
      <div className="ps-equip">
        {chips.map((c) => (
          <EquipChip key={c.slot} label={c.label} item={c.item} both={c.both} />
        ))}
        {conditions.map((c) => (
          <span key={c.id} className="badge warn" title={c.termina ? `Termina: ${c.termina}` : undefined}>
            {c.nome}
          </span>
        ))}
      </div>
    </li>
  );
}

export function PlayersPanel() {
  const { room } = useGm();
  if (room.players.length === 0) return <p className="muted panel-empty">Nenhum jogador entrou na sessão ainda.</p>;
  return (
    <ul className="players-summary">
      {room.players.map((p) => (
        <PlayerRow key={p.id} player={p} />
      ))}
    </ul>
  );
}

// ---------------------------------------------------------------- Criatura

const STATS = [
  { key: 'pr', label: 'PR' },
  { key: 'for', label: 'FOR' },
  { key: 'des', label: 'DES' },
  { key: 'von', label: 'VON' },
] as const;

export function CreaturePanel({ panel }: { panel: Panel }) {
  const c = useCatalog().find(panel.criaturaId);
  const [variations, setVariations] = useState(false);
  if (!c) return <p className="muted panel-empty">Criatura não encontrada.</p>;

  return (
    <div className="creature-mini">
      <div className="cm-stats">
        {STATS.map((s) => (
          <span key={s.key} className={`cc-gem gem-${s.key}`}>
            <b>{c[s.key]}</b>
            <small>{s.label}</small>
          </span>
        ))}
        {c.armadura !== undefined && (
          <span className="cc-armor" title={`Armadura ${c.armadura}`}>
            {c.armadura}
          </span>
        )}
      </div>
      <div className="cc-text">
        <p>
          <b>Ataques:</b> {c.ataques}
        </p>
        {c.critico && (
          <p>
            <b>Dano Crítico:</b> {c.critico}
          </p>
        )}
        {c.especial?.map((s) => (
          <p key={s} className="cc-special">
            {s}
          </p>
        ))}
        <p className="cc-flavor">
          <b>Quer</b> {c.quer}
        </p>
      </div>
      <button type="button" className="cc-flip" onClick={() => setVariations((v) => !v)} aria-expanded={variations}>
        {variations ? '▾' : '▸'} {c.variacoes.titulo}
        {!c.npcId && ' (d6)'}
      </button>
      {variations && c.npcId && (
        <dl className="cc-details">
          {c.variacoes.itens.map((v) => (
            <div key={v.nome}>
              <dt>{v.nome}</dt>
              <dd>{v.desc}</dd>
            </div>
          ))}
        </dl>
      )}
      {variations && !c.npcId && (
        <ol className="cc-variations">
          {c.variacoes.itens.map((v, i) => (
            <li key={v.nome}>
              <span className="cc-roll">{i + 1}</span>
              <span>
                <b>{v.nome}</b> — {v.desc}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Nota

/** Texto livre salvo no navegador ao sair do campo (blur). */
export function NotePanel({ panel, roomId }: { panel: Panel; roomId: string }) {
  const [saved, setSaved] = useState(true);
  return (
    <div className="note-panel">
      <textarea
        defaultValue={shieldNotes.get(roomId, panel.id)}
        placeholder="Anotações da sessão…"
        onChange={() => setSaved(false)}
        onBlur={(e) => {
          shieldNotes.set(roomId, panel.id, e.target.value);
          setSaved(true);
        }}
        aria-label={panel.titulo || 'Nota'}
      />
      <small className="note-status muted">{saved ? 'Salvo neste navegador' : 'Salva ao sair do campo'}</small>
    </div>
  );
}

// ---------------------------------------------------------------- Tabela

export function TablePanel({ panel }: { panel: Panel }) {
  const random = panel.tabelaId ? findTable(panel.tabelaId) : undefined;
  if (random) return <RollTable table={random} embedded />;
  const price = PRICE_TABLES.find((t) => t.id === panel.tabelaId);
  if (price) return <Prices table={price} embedded />;
  return <p className="muted panel-empty">Tabela não encontrada.</p>;
}

/** Título do painel no cabeçalho. */
export function panelTitle(panel: Panel, find: (id: string | undefined) => Creature | undefined): string {
  switch (panel.kind) {
    case 'jogadores':
      return 'Jogadores';
    case 'criatura':
      return find(panel.criaturaId)?.nome ?? 'Criatura';
    case 'nota':
      return panel.titulo || 'Nota';
    case 'tabela':
      return findTable(panel.tabelaId ?? '')?.titulo ?? PRICE_TABLES.find((t) => t.id === panel.tabelaId)?.titulo ?? 'Tabela';
  }
}
