import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { uid } from '@shared/sheet';
import type { Npc } from '@shared/types';
import { CreatureCard } from '../../components/CreatureCard';
import { Icon } from '../../components/Icon';
import { BESTIARY, CREATURE_RULES, type Creature } from '../../data/bestiary';
import { NPC_PREFIX, generateNpc, npcFromCreature, npcSearchText } from '../../lib/npc';
import { useFloatingCards } from './FloatingCards';
import { useGm } from './GmLayout';
import { NpcEditor } from './NpcEditor';
import { useCatalog } from './catalog';

/** Minúsculas e sem acentos, para a busca achar "fenograo" em "Fenogrão". */
const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const searchText = (c: Creature) =>
  normalize(
    [
      c.nome,
      c.tipo,
      c.ataques,
      c.critico,
      c.quer,
      ...(c.especial ?? []),
      c.variacoes.titulo,
      ...c.variacoes.itens.flatMap((v) => [v.nome, v.desc]),
    ].join(' '),
  );

const INDEX = BESTIARY.map((c) => ({ creature: c, text: searchText(c) }));

const matches = (text: string, query: string) => {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  return terms.every((t) => text.includes(t));
};

type Tab = 'criaturas' | 'npcs';
interface Editing {
  npc: Npc;
  title: string;
}

export function Npcs() {
  const { deleteNpc, saveNpc } = useGm();
  const { npcs, find } = useCatalog();
  const { open: openCard } = useFloatingCards();
  const [params, setParams] = useSearchParams();
  const tab: Tab = params.get('aba') === 'npcs' ? 'npcs' : 'criaturas';
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Editing | null>(null);

  const setTab = (t: Tab) => setParams(t === 'npcs' ? { aba: 'npcs' } : {}, { replace: true });

  const creatures = useMemo(() => INDEX.filter((e) => matches(e.text, query)).map((e) => e.creature), [query]);
  const visibleNpcs = useMemo(() => npcs.filter((n) => matches(normalize(npcSearchText(n)), query)), [npcs, query]);

  const create = () => setEditing({ npc: generateNpc(), title: 'Novo NPC' });
  const fromCreature = (c: Creature) => setEditing({ npc: npcFromCreature(c), title: `Novo NPC: ${c.nome}` });
  const duplicate = async (n: Npc) => {
    const err = await saveNpc({ ...n, id: uid(), nome: `${n.nome} (cópia)` });
    if (err) alert(err);
  };
  const remove = (n: Npc) => {
    if (confirm(`Remover o NPC ${n.nome}? A ficha será apagada desta sessão.`)) deleteNpc(n.id);
  };

  const total = tab === 'npcs' ? npcs.length : BESTIARY.length;
  const shown = tab === 'npcs' ? visibleNpcs.length : creatures.length;

  return (
    <section className="npcs-page">
      <header className="npcs-header">
        <h2>Bestiário</h2>
        <nav className="tabs npcs-tabs" aria-label="Bestiário">
          <button type="button" className={`tab ${tab === 'criaturas' ? 'active' : ''}`} onClick={() => setTab('criaturas')}>
            Criaturas <span className="count">{BESTIARY.length}</span>
          </button>
          <button type="button" className={`tab ${tab === 'npcs' ? 'active' : ''}`} onClick={() => setTab('npcs')}>
            NPCs <span className="count">{npcs.length}</span>
          </button>
        </nav>
        <input
          type="search"
          className="search"
          placeholder={tab === 'npcs' ? 'Buscar NPC, antecedente, desejo…' : 'Buscar criatura, ataque ou variação…'}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label={tab === 'npcs' ? 'Buscar NPC' : 'Buscar criatura'}
        />
        <span className="muted npcs-count">
          {shown} de {total} {tab === 'npcs' ? 'NPCs' : 'criaturas'}
        </span>
        <button type="button" className="btn primary npcs-create" onClick={create}>
          <Icon name="ficha" size={18} /> Criar NPC
        </button>
      </header>

      {tab === 'criaturas' && (
        <>
          <details className="box creature-rules">
            <summary>Regras das criaturas</summary>
            <p>{CREATURE_RULES.critico}</p>
            <p>
              <b>Idioma.</b> Quanto mais próxima a relação de duas criaturas, mais provável que elas se entendam. Criaturas
              mágicas ou altamente inteligentes podem quebrar essas regras.
            </p>
            <ul>
              {CREATURE_RULES.idioma.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </details>

          {creatures.length === 0 ? (
            <p className="empty box">Nenhuma criatura encontrada para “{query}”.</p>
          ) : (
            <div className="creature-grid">
              {creatures.map((c) => (
                <div key={c.id} className="card-slot">
                  <CreatureCard creature={c} />
                  <div className="card-actions">
                    <button type="button" className="btn small ghost" onClick={() => fromCreature(c)} title={`Criar um NPC com as estatísticas de ${c.nome}`}>
                      <Icon name="ficha" size={15} /> Criar NPC
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'npcs' &&
        (npcs.length === 0 ? (
          <div className="empty box npcs-empty">
            <p>Nenhum NPC nesta sessão ainda.</p>
            <p className="muted">
              Crie um rato com as tabelas de criação de personagem, ou use “Criar NPC” numa carta da aba Criaturas.
            </p>
            <button type="button" className="btn primary" onClick={create}>
              <Icon name="ficha" size={18} /> Criar NPC
            </button>
          </div>
        ) : visibleNpcs.length === 0 ? (
          <p className="empty box">Nenhum NPC encontrado para “{query}”.</p>
        ) : (
          <div className="creature-grid">
            {visibleNpcs.map((n) => {
              const card = find(NPC_PREFIX + n.id);
              if (!card) return null;
              return (
                <div key={n.id} className="card-slot">
                  <CreatureCard creature={card} />
                  <div className="card-actions">
                    <button type="button" className="btn small ghost" onClick={() => setEditing({ npc: n, title: `Editar ${n.nome}` })}>
                      Editar
                    </button>
                    <button type="button" className="btn small ghost" onClick={() => duplicate(n)}>
                      Duplicar
                    </button>
                    <button type="button" className="btn small ghost" onClick={() => openCard(card.id)} title="Abrir como carta flutuante">
                      <Icon name="flutuar" size={15} />
                    </button>
                    <button type="button" className="btn small ghost danger" onClick={() => remove(n)}>
                      Remover
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ))}

      {editing && (
        <NpcEditor
          initial={editing.npc}
          title={editing.title}
          onClose={() => setEditing(null)}
          onSaved={() => tab !== 'npcs' && setTab('npcs')}
        />
      )}
    </section>
  );
}
