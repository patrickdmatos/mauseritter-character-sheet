import { useState } from 'react';
import type { Creature } from '../data/bestiary';

const IMAGE_EXTS = ['png', 'jpg', 'webp'];

/** Arte da criatura: tenta /criaturas/<id>.png, .jpg e .webp; sem arquivo, mostra a moldura vazia. */
function CreatureArt({ creature }: { creature: Creature }) {
  const [ext, setExt] = useState(0);
  const missing = ext >= IMAGE_EXTS.length;
  const art = creature.arte ?? creature.id;
  const seal = creature.selo ?? (creature.casa ? 'Da casa' : undefined);

  return (
    <div className={`cc-art ${missing ? 'is-empty' : ''}`}>
      {missing ? (
        <span className="cc-art-hint">
          Imagem em breve
          <code>criaturas/{art}.png</code>
        </span>
      ) : (
        <img
          src={`/criaturas/${art}.${IMAGE_EXTS[ext]}`}
          alt={`Ilustração: ${creature.nome}`}
          onError={() => setExt((e) => e + 1)}
        />
      )}
      {seal && (
        <span className="cc-house" title={creature.npcId ? 'NPC desta sessão' : 'Criatura da casa: não está no livro'}>
          {seal}
        </span>
      )}
    </div>
  );
}

const STATS = [
  { key: 'pr', label: 'PR', title: 'Pontos de Resistência' },
  { key: 'for', label: 'FOR', title: 'Força' },
  { key: 'des', label: 'DES', title: 'Destreza' },
  { key: 'von', label: 'VON', title: 'Vontade' },
] as const;

/**
 * Carta de criatura no estilo de card game: frente com a arte e as estatísticas, verso com a tabela d6 de variações.
 * Nas cartas de NPC, o verso mostra os detalhes da ficha.
 */
export function CreatureCard({ creature }: { creature: Creature }) {
  const [flipped, setFlipped] = useState(false);
  const c = creature;

  return (
    <article className={`creature-card ${flipped ? 'is-flipped' : ''}`} aria-label={c.nome}>
      <div className="cc-inner">
        <div className="cc-face cc-front" aria-hidden={flipped}>
          <header className="cc-name">
            <h3>{c.nome}</h3>
            {c.armadura !== undefined && (
              <span className="cc-armor" title={`Armadura ${c.armadura}`} aria-label={`Armadura ${c.armadura}`}>
                {c.armadura}
              </span>
            )}
          </header>

          <CreatureArt creature={c} />

          <div className="cc-typeline">
            <span>{c.tipo ?? 'Criatura'}</span>
            <button type="button" className="cc-flip" onClick={() => setFlipped(true)}>
              ↻ {c.variacoes.titulo}
            </button>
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
            {c.quer && (
              <p className="cc-flavor">
                <b>Quer</b> {c.quer}
              </p>
            )}
          </div>

          <footer className="cc-stats">
            {STATS.map((s) => (
              <span key={s.key} className={`cc-gem gem-${s.key}`} title={s.title}>
                <b>{c[s.key]}</b>
                <small>{s.label}</small>
              </span>
            ))}
          </footer>
        </div>

        <div className="cc-face cc-back" aria-hidden={!flipped}>
          <header className="cc-name">
            <h3>{c.variacoes.titulo}</h3>
            {!c.npcId && <span className="cc-die">d6</span>}
          </header>
          {c.npcId ? (
            <dl className="cc-details">
              {c.variacoes.itens.length === 0 && <p className="muted">Nenhum detalhe preenchido.</p>}
              {c.variacoes.itens.map((v) => (
                <div key={v.nome}>
                  <dt>{v.nome}</dt>
                  <dd>{v.desc}</dd>
                </div>
              ))}
            </dl>
          ) : (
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
          <button type="button" className="cc-flip cc-flip-back" onClick={() => setFlipped(false)}>
            ↻ Voltar para {c.nome}
          </button>
        </div>
      </div>
    </article>
  );
}
