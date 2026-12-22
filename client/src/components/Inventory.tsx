import { useState, type CSSProperties } from 'react';
import {
  moveItem,
  ownerOf,
  placeItem,
  removeItem,
  slotPosition,
  updateItem,
  type PlaceResult,
} from '@shared/inventory';
import { BAG_SLOTS, EQUIP_SLOTS, type Inventory as Inv, type Item, type SlotId } from '@shared/types';
import { ItemCard } from './ItemCard';
import { ItemPicker } from './ItemPicker';

interface Props {
  inv: Inv;
  onChange: (inv: Inv) => void;
  readOnly?: boolean;
}

const SLOT_LABEL: Record<SlotId, string> = {
  pataPrincipal: 'Pata principal',
  corpo1: 'Corpo',
  outraPata: 'Outra pata',
  corpo2: 'Corpo',
  bolsa1: '1',
  bolsa2: '2',
  bolsa3: '3',
  bolsa4: '4',
  bolsa5: '5',
  bolsa6: '6',
};

const DRAG_TYPE = 'application/x-mausritter-slot';

export function Inventory({ inv, onChange, readOnly }: Props) {
  const [picker, setPicker] = useState<{ slot: SlotId; editing?: Item } | null>(null);
  const [error, setError] = useState('');
  const [dropTarget, setDropTarget] = useState<SlotId | null>(null);

  const apply = (res: PlaceResult) => {
    if (res.ok) {
      onChange(res.inv);
      setError('');
      return true;
    }
    setError(res.error);
    return false;
  };

  const handlePick = (item: Item) => {
    if (!picker) return;
    const { slot, editing } = picker;
    if (editing) {
      const sameShape = editing.espacos === item.espacos && editing.forma === item.forma;
      if (sameShape) {
        onChange(updateItem(inv, slot, { ...item, ocupa: editing.ocupa }));
        setError('');
      } else if (!apply(placeItem(removeItem(inv, slot), slot, item))) {
        return; // mantém o seletor aberto; o erro aparece abaixo do inventário
      }
    } else if (!apply(placeItem(inv, slot, item))) {
      return;
    }
    setPicker(null);
  };

  const renderGrid = (slots: readonly SlotId[], className: string) => (
    <div className={className}>
      {slots.map((slot) => {
        if (ownerOf(inv, slot)) return null; // espaço coberto por um item de 2 espaços
        const item = inv[slot];
        const pos = slotPosition(slot);
        let style: CSSProperties = { gridColumn: pos.col + 1, gridRow: pos.row + 1 };
        if (item?.ocupa) {
          const other = slotPosition(item.ocupa);
          const c0 = Math.min(pos.col, other.col);
          const r0 = Math.min(pos.row, other.row);
          style = {
            gridColumn: `${c0 + 1} / span ${Math.abs(pos.col - other.col) + 1}`,
            gridRow: `${r0 + 1} / span ${Math.abs(pos.row - other.row) + 1}`,
          };
        }

        return (
          <div
            key={slot}
            className={`slot ${item ? 'filled' : 'empty'} ${dropTarget === slot ? 'drop-target' : ''}`}
            style={style}
            draggable={!readOnly && !!item}
            onDragStart={(e) => {
              e.dataTransfer.setData(DRAG_TYPE, slot);
              e.dataTransfer.effectAllowed = 'move';
            }}
            onDragOver={(e) => {
              if (readOnly || !e.dataTransfer.types.includes(DRAG_TYPE)) return;
              e.preventDefault();
              setDropTarget(slot);
            }}
            onDragLeave={() => setDropTarget((t) => (t === slot ? null : t))}
            onDrop={(e) => {
              e.preventDefault();
              setDropTarget(null);
              const from = e.dataTransfer.getData(DRAG_TYPE) as SlotId;
              if (from && from !== slot) apply(moveItem(inv, from, slot));
            }}
          >
            {item ? (
              <ItemCard
                item={item}
                readOnly={readOnly}
                onChange={(patch) => onChange(updateItem(inv, slot, patch))}
                onEdit={() => setPicker({ slot, editing: item })}
                onRemove={() => onChange(removeItem(inv, slot))}
              />
            ) : (
              <button
                className="slot-empty-btn"
                disabled={readOnly}
                onClick={() => setPicker({ slot })}
                title={readOnly ? undefined : 'Adicionar item'}
              >
                <span className="slot-label">{SLOT_LABEL[slot]}</span>
              </button>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="inventory">
      <div className="inventory-grids">
        {renderGrid(EQUIP_SLOTS, 'inv-grid inv-equip')}
        {renderGrid(BAG_SLOTS, 'inv-grid inv-bag')}
      </div>
      <p className="inv-legend">
        <span>
          <b>Carregado:</b> Pronto para uso.
        </span>
        <span>
          <b>Vestido:</b> Prepara rápido.
        </span>
        <span>
          <b>Bolsa:</b> Demora a preparar. Durante o combate, gasta uma ação para pegar.
        </span>
      </p>
      {error && !picker && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {picker && (
        <ItemPicker
          editing={picker.editing}
          error={error}
          onPick={handlePick}
          onClose={() => {
            setPicker(null);
            setError('');
          }}
        />
      )}
    </div>
  );
}
