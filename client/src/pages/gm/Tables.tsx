import { useState } from 'react';
import { rollers } from '../../lib/dice';
import { useFloatingCards } from './FloatingCards';
import { PRICE_TABLES, RANDOM_TABLES, formatKey, rowFor, type PriceTable, type RandomTable } from '../../data/tables';

export function Tables() {
  return (
    <div className="tables-page">
      <aside className="tables-index">
        {RANDOM_TABLES.map((g) => (
          <div key={g.id}>
            <a href={`#grupo-${g.id}`} className="index-group">
              {g.titulo}
            </a>
            {g.tabelas.map((t) => (
              <a key={t.id} href={`#tabela-${t.id}`} className="index-item">
                {t.titulo}
              </a>
            ))}
          </div>
        ))}
        <a href="#grupo-precos" className="index-group">
          Preços
        </a>
        {PRICE_TABLES.map((t) => (
          <a key={t.id} href={`#preco-${t.id}`} className="index-item">
            {t.titulo}
          </a>
        ))}
      </aside>

      <div className="tables-content">
        {RANDOM_TABLES.map((g) => (
          <section key={g.id} id={`grupo-${g.id}`} className="table-group">
            <h2>{g.titulo}</h2>
            <div className="table-cards">
              {g.tabelas.map((t) => (
                <RollTable key={t.id} table={t} />
              ))}
            </div>
          </section>
        ))}

        <section id="grupo-precos" className="table-group">
          <h2>Preços</h2>
          <p className="muted">Valores em grãos (g).</p>
          <div className="table-cards">
            {PRICE_TABLES.map((t) => (
              <Prices key={t.id} table={t} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function ReviewBadge() {
  return (
    <span className="badge warn" title="Reconstruída de memória. Confira com o livro e corrija em client/src/data/tables.ts">
      conferir com o livro
    </span>
  );
}

/** `embedded`: sem moldura nem âncora, para usar dentro de um painel do Escudo. */
export function RollTable({ table, embedded }: { table: RandomTable; embedded?: boolean }) {
  // Um valor rolado por coluna (porColuna) ou um só para a linha inteira.
  const [rolls, setRolls] = useState<number[] | null>(null);
  const { open: openCard } = useFloatingCards();

  const roll = () => {
    const n = table.porColuna ? table.colunas.length : 1;
    const next = Array.from({ length: n }, () => rollers[table.dado]());
    setRolls(next);
    // Tabela de encontros: mostra a carta da criatura sorteada.
    const hit = table.porColuna ? undefined : rowFor(table, next[0]);
    if (hit?.criaturaId) openCard(hit.criaturaId);
  };

  const resultText = rolls
    ? table.porColuna
      ? table.colunas.map((_, c) => rowFor(table, rolls[c])?.cols[c] ?? '?').join(' · ')
      : (rowFor(table, rolls[0])?.cols ?? []).join(' · ')
    : null;

  const isHit = (rowIdx: number, colIdx: number) => {
    if (!rolls) return false;
    const row = table.linhas[rowIdx];
    const v = table.porColuna ? rolls[colIdx] : rolls[0];
    return rowFor(table, v) === row;
  };

  return (
    <article id={embedded ? undefined : `tabela-${table.id}`} className={embedded ? 'roll-table embedded' : 'box roll-table'}>
      <header>
        {!embedded && <h3>{table.titulo}</h3>}
        <span className="dice-label">{table.porColuna ? `${table.dado} por coluna` : table.dado}</span>
        {table.revisar && <ReviewBadge />}
        <button className="btn primary small" onClick={roll}>
          🎲 Rolar
        </button>
      </header>

      {rolls && (
        <p className="roll-result" aria-live="polite">
          <span className="roll-value">{rolls.join(' / ')}</span> {resultText}
        </p>
      )}

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th className="key-col">{table.dado}</th>
              {table.colunas.map((c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.linhas.map((r, i) => {
              const rowHit = table.colunas.some((_, c) => isHit(i, c));
              return (
                <tr key={i} className={rowHit && !table.porColuna ? 'hit' : ''}>
                  <td className="key-col">{formatKey(r.k)}</td>
                  {r.cols.map((c, j) => (
                    <td key={j} className={table.porColuna && isHit(i, j) ? 'hit' : ''}>
                      {j === 0 && r.criaturaId ? (
                        <button type="button" className="link-btn" onClick={() => openCard(r.criaturaId!)} title={`Ver a carta: ${c}`}>
                          {c}
                        </button>
                      ) : (
                        c
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {table.nota && <p className="table-note">{table.nota}</p>}
    </article>
  );
}

export function Prices({ table, embedded }: { table: PriceTable; embedded?: boolean }) {
  return (
    <article id={embedded ? undefined : `preco-${table.id}`} className={embedded ? 'roll-table embedded' : 'box roll-table'}>
      {(!embedded || table.revisar) && (
        <header>
          {!embedded && <h3>{table.titulo}</h3>}
          {table.revisar && <ReviewBadge />}
        </header>
      )}
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              {table.colunas.map((c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.linhas.map((r, i) => (
              <tr key={i}>
                {r.map((c, j) => (
                  <td key={j}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.nota && <p className="table-note">{table.nota}</p>}
    </article>
  );
}
