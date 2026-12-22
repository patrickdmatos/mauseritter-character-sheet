import { BAG_SLOTS, EQUIP_SLOTS, type Inventory, type Item, type SlotId } from './types';

// Os dois grids do inventário, como na ficha:
//   equipamento (2x2)          bolsa (3x2)
//   [pataPrincipal][corpo1]    [1][2][3]
//   [outraPata    ][corpo2]    [4][5][6]
const GRIDS: { slots: readonly SlotId[]; cols: number }[] = [
  { slots: EQUIP_SLOTS, cols: 2 },
  { slots: BAG_SLOTS, cols: 3 },
];

function locate(slot: SlotId) {
  for (const g of GRIDS) {
    const i = g.slots.indexOf(slot);
    if (i >= 0) return { grid: g, col: i % g.cols, row: Math.floor(i / g.cols) };
  }
  throw new Error(`Espaço desconhecido: ${slot}`);
}

/** Posição de um espaço no seu grid (usado pela interface para posicionar os cartões). */
export function slotPosition(slot: SlotId): { group: 'equip' | 'bag'; col: number; row: number } {
  const { grid, col, row } = locate(slot);
  return { group: grid.slots === EQUIP_SLOTS ? 'equip' : 'bag', col, row };
}

function at(grid: (typeof GRIDS)[number], col: number, row: number): SlotId | null {
  const rows = grid.slots.length / grid.cols;
  if (col < 0 || row < 0 || col >= grid.cols || row >= rows) return null;
  return grid.slots[row * grid.cols + col];
}

/** Espaços vizinhos candidatos para um item de 2 espaços, na ordem de preferência. */
function partnerCandidates(slot: SlotId, forma: Item['forma']): SlotId[] {
  const { grid, col, row } = locate(slot);
  const vertical = [at(grid, col, row + 1), at(grid, col, row - 1)];
  const horizontal = [at(grid, col + 1, row), at(grid, col - 1, row)];
  const order = forma === 'horizontal' ? [...horizontal, ...vertical] : [...vertical, ...horizontal];
  return order.filter((s): s is SlotId => s !== null);
}

/** Se `slot` é a continuação de um item de 2 espaços, devolve o espaço principal. */
export function ownerOf(inv: Inventory, slot: SlotId): SlotId | null {
  for (const [s, item] of Object.entries(inv) as [SlotId, Item | null][]) {
    if (item?.ocupa === slot) return s;
  }
  return null;
}

export function isFree(inv: Inventory, slot: SlotId): boolean {
  return inv[slot] === null && ownerOf(inv, slot) === null;
}

export type PlaceResult = { ok: true; inv: Inventory } | { ok: false; error: string };

/** Coloca um item em um espaço livre, reservando o vizinho se ele ocupar 2 espaços. */
export function placeItem(inv: Inventory, slot: SlotId, item: Item): PlaceResult {
  if (!isFree(inv, slot)) return { ok: false, error: 'Esse espaço já está ocupado.' };
  const next = { ...inv };
  const placed: Item = { ...item, ocupa: undefined };
  if (item.espacos === 2) {
    const partner = partnerCandidates(slot, item.forma).find((s) => isFree(inv, s));
    if (!partner) return { ok: false, error: `${item.nome} ocupa 2 espaços e não há um vizinho livre.` };
    placed.ocupa = partner;
  }
  next[slot] = placed;
  return { ok: true, inv: next };
}

export function removeItem(inv: Inventory, slot: SlotId): Inventory {
  const owner = inv[slot] ? slot : ownerOf(inv, slot);
  if (!owner) return inv;
  return { ...inv, [owner]: null };
}

/** Move um item para outro espaço; troca de lugar quando os dois itens ocupam 1 espaço. */
export function moveItem(inv: Inventory, from: SlotId, to: SlotId): PlaceResult {
  const fromOwner = inv[from] ? from : ownerOf(inv, from);
  if (!fromOwner) return { ok: false, error: 'Nada para mover.' };
  const item = inv[fromOwner]!;
  const toOwner = inv[to] ? to : ownerOf(inv, to);
  if (toOwner === fromOwner) return { ok: true, inv };

  if (toOwner) {
    const other = inv[toOwner]!;
    if (item.espacos === 1 && other.espacos === 1) {
      return { ok: true, inv: { ...inv, [fromOwner]: other, [toOwner]: item } };
    }
    return { ok: false, error: 'Não dá para trocar itens de 2 espaços. Libere o espaço primeiro.' };
  }

  return placeItem(removeItem(inv, fromOwner), to, item);
}

export function updateItem(inv: Inventory, slot: SlotId, patch: Partial<Item>): Inventory {
  const item = inv[slot];
  if (!item) return inv;
  return { ...inv, [slot]: { ...item, ...patch } };
}
