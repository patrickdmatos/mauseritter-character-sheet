import { useEffect, useMemo, useRef, useState } from 'react';
import { BESTIARY } from '../../../data/bestiary';
import { useCatalog } from '../catalog';
import { PRICE_TABLES, RANDOM_TABLES } from '../../../data/tables';
import { Icon } from '../../../components/Icon';
import type { Panel, PanelKind } from './layout';

type Picker = 'criatura' | 'tabela' | null;

const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** Grupos de tabelas para o seletor: as aleatórias por capítulo e as de preço. */
const TABLE_GROUPS = [
  ...RANDOM_TABLES.map((g) => ({ titulo: g.titulo, itens: g.tabelas.map((t) => ({ id: t.id, titulo: t.titulo })) })),
  { titulo: 'Preços', itens: PRICE_TABLES.map((t) => ({ id: t.id, titulo: t.titulo })) },
];

interface Props {
  onAdd: (kind: PanelKind, extra?: Partial<Panel>) => void;
  onCreateNpc: () => void;
}

/** Barra flutuante do Escudo: cada botão coloca um painel no tabuleiro. */
export function ShieldToolbar({ onAdd, onCreateNpc }: Props) {
  const { npcCards } = useCatalog();
  const [picker, setPicker] = useState<Picker>(null);
  const [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  // Fecha o seletor com Esc ou clicando fora.
  useEffect(() => {
    if (!picker) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPicker(null);
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setPicker(null);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [picker]);

  const toggle = (p: Picker) => {
    setQuery('');
    setPicker((cur) => (cur === p ? null : p));
  };

  const pick = (kind: PanelKind, extra: Partial<Panel>) => {
    onAdd(kind, extra);
    setPicker(null);
  };

  const q = normalize(query.trim());
  const creatureGroups = useMemo(
    () =>
      [
        { titulo: 'NPCs da sessão', itens: npcCards },
        { titulo: 'Bestiário', itens: BESTIARY },
      ]
        .map((g) => ({ ...g, itens: g.itens.filter((c) => normalize(`${c.nome} ${c.tipo ?? ''}`).includes(q)) }))
        .filter((g) => g.itens.length > 0),
    [q, npcCards],
  );
  const tableGroups = useMemo(
    () =>
      TABLE_GROUPS.map((g) => ({ ...g, itens: g.itens.filter((t) => normalize(`${g.titulo} ${t.titulo}`).includes(q)) })).filter(
        (g) => g.itens.length > 0,
      ),
    [q],
  );

  return (
    <div className="shield-toolbar-wrap" ref={ref}>
      {picker && (
        <div className="shield-picker box" role="dialog" aria-label={picker === 'criatura' ? 'Escolher criatura' : 'Escolher tabela'}>
          <input
            autoFocus
            type="search"
            placeholder={picker === 'criatura' ? 'Buscar criatura…' : 'Buscar tabela…'}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="picker-list">
            {picker === 'criatura' &&
              (creatureGroups.length ? (
                creatureGroups.map((g) => (
                  <div key={g.titulo} className="picker-group">
                    <span className="picker-group-title">{g.titulo}</span>
                    {g.itens.map((c) => (
                      <button key={c.id} type="button" className="picker-item" onClick={() => pick('criatura', { criaturaId: c.id })}>
                        <span>{c.nome}</span>
                        <small className="muted">
                          {c.npcId ? `${c.tipo} · ` : ''}
                          {c.pr} PR · FOR {c.for} · DES {c.des} · VON {c.von}
                        </small>
                      </button>
                    ))}
                  </div>
                ))
              ) : (
                <p className="muted">Nenhuma criatura.</p>
              ))}
            {picker === 'tabela' &&
              (tableGroups.length ? (
                tableGroups.map((g) => (
                  <div key={g.titulo} className="picker-group">
                    <span className="picker-group-title">{g.titulo}</span>
                    {g.itens.map((t) => (
                      <button key={t.id} type="button" className="picker-item" onClick={() => pick('tabela', { tabelaId: t.id })}>
                        {t.titulo}
                      </button>
                    ))}
                  </div>
                ))
              ) : (
                <p className="muted">Nenhuma tabela.</p>
              ))}
          </div>
        </div>
      )}

      <nav className="shield-toolbar" aria-label="Adicionar painel ao escudo">
        <button type="button" className="tool" onClick={() => pick('jogadores', {})} title="Resumo dos jogadores">
          <span className="tool-icon">
            <Icon name="rato" size={22} />
          </span>
          <span className="tool-label">Jogadores</span>
        </button>
        <button
          type="button"
          className={`tool ${picker === 'criatura' ? 'active' : ''}`}
          onClick={() => toggle('criatura')}
          aria-expanded={picker === 'criatura'}
          title="Carta de criatura"
        >
          <span className="tool-icon">
            <Icon name="garra" size={22} />
          </span>
          <span className="tool-label">Criatura</span>
        </button>
        <button
          type="button"
          className="tool"
          onClick={() => {
            setPicker(null);
            onCreateNpc();
          }}
          title="Criar a ficha de um NPC"
        >
          <span className="tool-icon">
            <Icon name="ficha" size={22} />
          </span>
          <span className="tool-label">Criar NPC</span>
        </button>
        <button type="button" className="tool" onClick={() => pick('nota', {})} title="Nota">
          <span className="tool-icon">
            <Icon name="nota" size={22} />
          </span>
          <span className="tool-label">Nota</span>
        </button>
        <button
          type="button"
          className={`tool ${picker === 'tabela' ? 'active' : ''}`}
          onClick={() => toggle('tabela')}
          aria-expanded={picker === 'tabela'}
          title="Tabela"
        >
          <span className="tool-icon">
            <Icon name="tabela" size={22} />
          </span>
          <span className="tool-label">Tabela</span>
        </button>
        <span className="tool-sep" />
        <button type="button" className="tool" disabled title="Battle tracker — em construção">
          <span className="tool-icon">
            <Icon name="combate" size={22} />
          </span>
          <span className="tool-label">Combate</span>
        </button>
      </nav>
    </div>
  );
}
