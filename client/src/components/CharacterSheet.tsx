import type { Attribute, Sheet } from '@shared/types';
import { rollPelagem, rollSigno, rollVisual } from '../lib/generate';
import { Inventory } from './Inventory';

interface Props {
  sheet: Sheet;
  onChange: (sheet: Sheet) => void;
  readOnly?: boolean;
}

const toNum = (v: string): number | null => (v.trim() === '' ? null : Number(v));
const numValue = (n: number | null) => (n === null || Number.isNaN(n) ? '' : n);

type AttrKey = 'for' | 'des' | 'von' | 'pr';

/** Ficha editável do Mausritter, com o mesmo arranjo da ficha impressa. */
export function CharacterSheet({ sheet, onChange, readOnly }: Props) {
  const set = <K extends keyof Sheet>(key: K, value: Sheet[K]) => onChange({ ...sheet, [key]: value });
  const setAttr = (key: AttrKey, field: keyof Attribute, value: string) =>
    set(key, { ...sheet[key], [field]: toNum(value) });

  const attrRow = (key: AttrKey, label: string) => {
    const a = sheet[key];
    const low = a.atual !== null && a.max !== null && a.atual < a.max;
    return (
      <div className="attr-row" key={key}>
        <span className="attr-name">{label}</span>
        <input
          className="attr-input"
          type="number"
          aria-label={`${label} máxima`}
          value={numValue(a.max)}
          readOnly={readOnly}
          onChange={(e) => setAttr(key, 'max', e.target.value)}
        />
        <input
          className={`attr-input ${low ? 'is-low' : ''}`}
          type="number"
          aria-label={`${label} atual`}
          value={numValue(a.atual)}
          readOnly={readOnly}
          onChange={(e) => setAttr(key, 'atual', e.target.value)}
        />
      </div>
    );
  };

  const rollable = (key: 'signo' | 'pelagem' | 'visual', label: string, roll: () => string) => (
    <label className="line-field">
      <span>{label}</span>
      <input value={sheet[key]} readOnly={readOnly} onChange={(e) => set(key, e.target.value)} />
      {!readOnly && (
        <button type="button" className="icon-btn small dice-btn" title={`Rolar ${label.toLowerCase()}`} onClick={() => set(key, roll())}>
          🎲
        </button>
      )}
    </label>
  );

  return (
    <article className="sheet">
      <section className="sheet-identity box">
        <input
          className="sheet-name"
          placeholder="Nome"
          aria-label="Nome"
          value={sheet.nome}
          readOnly={readOnly}
          onChange={(e) => set('nome', e.target.value)}
        />
        <input
          className="sheet-background"
          placeholder="Antecedentes"
          aria-label="Antecedentes"
          value={sheet.antecedentes}
          readOnly={readOnly}
          onChange={(e) => set('antecedentes', e.target.value)}
        />
      </section>

      <section className="sheet-traits box">
        {rollable('signo', 'Signo', rollSigno)}
        {rollable('pelagem', 'Pelagem', rollPelagem)}
        {rollable('visual', 'Visual', rollVisual)}
      </section>

      <section className="sheet-portrait">
        <span className="caption">Retrato / Descrição</span>
        <textarea value={sheet.retrato} readOnly={readOnly} onChange={(e) => set('retrato', e.target.value)} />
      </section>

      <section className="sheet-attrs">
        <div className="attr-head">
          <span />
          <span>Máxima</span>
          <span>Atual</span>
        </div>
        <div className="box attr-box">
          {attrRow('for', 'FOR')}
          {attrRow('des', 'DES')}
          {attrRow('von', 'VON')}
        </div>
        <div className="box attr-box">{attrRow('pr', 'PR')}</div>
      </section>

      <section className="sheet-inventory">
        <header className="inventory-header">
          <h3>Inventário</h3>
          <label className="grains box">
            <span>Grãos</span>
            <input
              type="number"
              min={0}
              value={numValue(sheet.graos)}
              readOnly={readOnly}
              onChange={(e) => set('graos', toNum(e.target.value))}
            />
            <span className="muted">/ 250</span>
          </label>
        </header>
        <Inventory inv={sheet.inventario} readOnly={readOnly} onChange={(inv) => set('inventario', inv)} />
      </section>

      <section className="sheet-footer">
        <div className="footer-block">
          <div className="box tab-box">
            <h3 className="tab-title">Nível</h3>
            <input
              className="big-number"
              type="number"
              aria-label="Nível"
              value={numValue(sheet.nivel)}
              readOnly={readOnly}
              onChange={(e) => set('nivel', toNum(e.target.value))}
            />
            <label className="small-field">
              XP
              <input type="number" value={numValue(sheet.xp)} readOnly={readOnly} onChange={(e) => set('xp', toNum(e.target.value))} />
            </label>
          </div>
          <small>Tesouro recuperado ► XP</small>
        </div>

        <div className="footer-block grow">
          <div className="box tab-box">
            <h3 className="tab-title">
              Bravura
              <input
                className="inline-number"
                type="number"
                aria-label="Bravura"
                value={numValue(sheet.bravura)}
                readOnly={readOnly}
                onChange={(e) => set('bravura', toNum(e.target.value))}
              />
            </h3>
            <label className="small-field column">
              Condições ignoradas
              <textarea
                rows={2}
                value={sheet.condicoesIgnoradas}
                readOnly={readOnly}
                onChange={(e) => set('condicoesIgnoradas', e.target.value)}
              />
            </label>
          </div>
          <small>Ignore um número de condições igual a sua bravura</small>
        </div>

        <div className="footer-block grow">
          <label className="box bank">
            <b>Itens e grãos no banco</b>
            <textarea rows={4} value={sheet.banco} readOnly={readOnly} onChange={(e) => set('banco', e.target.value)} />
          </label>
        </div>
      </section>
    </article>
  );
}
