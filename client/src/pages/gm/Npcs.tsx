import { useMemo, useState } from 'react';
import { CreatureCard } from '../../components/CreatureCard';
import { BESTIARY, CREATURE_RULES, type Creature } from '../../data/bestiary';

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

export function Npcs() {
  const [query, setQuery] = useState('');

  const visible = useMemo(() => {
    const terms = normalize(query).split(/\s+/).filter(Boolean);
    return INDEX.filter((e) => terms.every((t) => e.text.includes(t))).map((e) => e.creature);
  }, [query]);

  return (
    <section className="npcs-page">
      <header className="npcs-header">
        <h2>Bestiário</h2>
        <input
          type="search"
          className="search"
          placeholder="Buscar criatura, ataque ou variação…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Buscar criatura"
        />
        <span className="muted npcs-count">
          {visible.length} de {BESTIARY.length} criaturas
        </span>
      </header>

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

      {visible.length === 0 ? (
        <p className="empty box">Nenhuma criatura encontrada para “{query}”.</p>
      ) : (
        <div className="creature-grid">
          {visible.map((c) => (
            <CreatureCard key={c.id} creature={c} />
          ))}
        </div>
      )}
    </section>
  );
}
