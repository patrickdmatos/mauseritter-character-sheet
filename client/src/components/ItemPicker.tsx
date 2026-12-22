import { useState } from 'react';
import type { Item, ItemKind } from '@shared/types';
import { CATALOG, KIND_LABEL, instantiate, type ItemTemplate } from '../data/catalog';
import { Modal } from './Modal';

interface Props {
  /** Item sendo editado; ausente = escolher um item novo. */
  editing?: Item;
  /** Erro ao colocar o item (ex.: sem espaço vizinho livre). */
  error?: string;
  onPick: (item: Item) => void;
  onClose: () => void;
}

const CUSTOM = 'personalizado';

export function ItemPicker({ editing, error, onPick, onClose }: Props) {
  const [tab, setTab] = useState(editing ? CUSTOM : CATALOG[0].id);
  const [draft, setDraft] = useState<Item>(
    editing ?? instantiate({ nome: '', tipo: 'item', usosMax: 3, espacos: 1 }),
  );

  const set = <K extends keyof Item>(key: K, value: Item[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const pickTemplate = (t: ItemTemplate) => {
    // Cartões "em branco" (Feitiço, Condição) vão para o formulário para receber nome/efeito.
    if (t.nome === 'Feitiço' || t.nome === 'Condição') {
      setDraft(instantiate({ ...t, nome: t.nome === 'Feitiço' ? '' : t.nome }));
      setTab(CUSTOM);
      return;
    }
    onPick(instantiate(t));
  };

  const group = CATALOG.find((g) => g.id === tab);

  return (
    <Modal title={editing ? 'Editar item' : 'Adicionar ao inventário'} onClose={onClose} wide>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!editing && (
        <nav className="tabs">
          {CATALOG.map((g) => (
            <button key={g.id} className={`tab ${tab === g.id ? 'active' : ''}`} onClick={() => setTab(g.id)}>
              {g.titulo}
            </button>
          ))}
          <button className={`tab ${tab === CUSTOM ? 'active' : ''}`} onClick={() => setTab(CUSTOM)}>
            Personalizado
          </button>
        </nav>
      )}

      {group && (
        <div className="picker-grid">
          {group.itens.map((t) => (
            <button key={t.nome} className="picker-card" onClick={() => pickTemplate(t)}>
              <span className="picker-name">{t.nome}</span>
              <span className="picker-meta">
                {[t.valor, t.rotulo, t.espacos === 2 ? '2 espaços' : null, t.termina && `Termina: ${t.termina}`]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </button>
          ))}
        </div>
      )}

      {tab === CUSTOM && (
        <form
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.nome.trim()) return;
            onPick({ ...draft, usos: Math.min(draft.usos, draft.usosMax) });
          }}
        >
          <label>
            Nome
            <input autoFocus value={draft.nome} onChange={(e) => set('nome', e.target.value)} required />
          </label>
          <label>
            Tipo
            <select value={draft.tipo} onChange={(e) => set('tipo', e.target.value as ItemKind)}>
              {Object.entries(KIND_LABEL).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          {draft.tipo !== 'condicao' && (
            <>
              <label>
                Valor (dano / defesa)
                <input value={draft.valor ?? ''} placeholder="d6, d6/d8, 1 def…" onChange={(e) => set('valor', e.target.value)} />
              </label>
              <label>
                Rótulo
                <input value={draft.rotulo ?? ''} placeholder="Leve, Média, Munição…" onChange={(e) => set('rotulo', e.target.value)} />
              </label>
              <label>
                Marcadores de uso
                <input
                  type="number"
                  min={0}
                  max={6}
                  value={draft.usosMax}
                  onChange={(e) => set('usosMax', Math.max(0, Math.min(6, Number(e.target.value) || 0)))}
                />
              </label>
            </>
          )}
          {draft.tipo === 'condicao' && (
            <label>
              Termina
              <input value={draft.termina ?? ''} placeholder="Após descanso longo…" onChange={(e) => set('termina', e.target.value)} />
            </label>
          )}
          <label>
            Espaços
            <select
              value={draft.espacos === 2 ? draft.forma ?? 'vertical' : '1'}
              onChange={(e) => {
                const v = e.target.value;
                setDraft((d) => (v === '1' ? { ...d, espacos: 1, forma: undefined } : { ...d, espacos: 2, forma: v as Item['forma'] }));
              }}
            >
              <option value="1">1 espaço</option>
              <option value="vertical">2 espaços (vertical)</option>
              <option value="horizontal">2 espaços (horizontal)</option>
            </select>
          </label>
          <label className="span-2">
            Descrição / efeito
            <textarea rows={2} value={draft.descricao ?? ''} onChange={(e) => set('descricao', e.target.value)} />
          </label>
          {editing && editing.espacos !== draft.espacos && (
            <p className="hint span-2">Mudar o número de espaços recoloca o item no inventário.</p>
          )}
          <div className="form-actions span-2">
            <button type="button" className="btn ghost" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn primary">
              {editing ? 'Salvar' : 'Adicionar'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
