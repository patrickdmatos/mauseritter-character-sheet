import type { Item } from '@shared/types';

interface Props {
  item: Item;
  readOnly?: boolean;
  onChange?: (patch: Partial<Item>) => void;
  onEdit?: () => void;
  onRemove?: () => void;
}

/** Cartão de item no estilo dos PDFs: nome, marcadores de uso, valor e rótulo. */
export function ItemCard({ item, readOnly, onChange, onEdit, onRemove }: Props) {
  const togglePip = (i: number) => {
    if (readOnly || !onChange) return;
    // Clicar no último marcado desmarca; nos outros, marca até ali.
    onChange({ usos: item.usos === i + 1 ? i : i + 1 });
  };

  const isCondition = item.tipo === 'condicao';
  const broken = item.usosMax > 0 && item.usos >= item.usosMax;

  return (
    <div className={`item-card kind-${item.tipo} ${broken ? 'is-broken' : ''}`}>
      <div className="item-title">
        <span>{item.nome || 'Sem nome'}</span>
        {!readOnly && (
          <span className="item-actions">
            <button className="icon-btn small" onClick={onEdit} title="Editar" aria-label="Editar item">
              ✎
            </button>
            <button className="icon-btn small" onClick={onRemove} title="Remover" aria-label="Remover item">
              ×
            </button>
          </span>
        )}
      </div>

      <div className="item-body">
        {item.usosMax > 0 && (
          <div className="pips" aria-label={`Usos: ${item.usos} de ${item.usosMax}`}>
            {Array.from({ length: item.usosMax }, (_, i) => (
              <button
                key={i}
                type="button"
                className={`pip ${i < item.usos ? 'marked' : ''}`}
                onClick={() => togglePip(i)}
                disabled={readOnly}
                aria-label={`Uso ${i + 1}`}
              />
            ))}
          </div>
        )}
        {item.valor && <span className="item-value">{item.valor}</span>}
      </div>

      {item.descricao && <p className="item-desc">{item.descricao}</p>}

      {item.graos !== undefined && (
        <label className="item-grains">
          <input
            type="number"
            min={0}
            max={250}
            value={item.graos}
            readOnly={readOnly}
            onChange={(e) => onChange?.({ graos: Math.max(0, Math.min(250, Number(e.target.value) || 0)) })}
          />
          <span>/ 250</span>
        </label>
      )}

      <div className="item-footer">
        {isCondition ? (
          <span>
            <b>Termina:</b> {item.termina || '—'}
          </span>
        ) : (
          <span>{item.rotulo}</span>
        )}
        {item.espacos === 2 && <span className="badge">2 espaços</span>}
      </div>
    </div>
  );
}
