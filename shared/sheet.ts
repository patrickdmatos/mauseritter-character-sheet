import { ALL_SLOTS, type Inventory, type Sheet } from './types';

export function emptyInventory(): Inventory {
  return Object.fromEntries(ALL_SLOTS.map((s) => [s, null])) as Inventory;
}

export function createBlankSheet(nome = ''): Sheet {
  return {
    nome,
    antecedentes: '',
    signo: '',
    pelagem: '',
    visual: '',
    retrato: '',
    for: { max: null, atual: null },
    des: { max: null, atual: null },
    von: { max: null, atual: null },
    pr: { max: null, atual: null },
    graos: null,
    inventario: emptyInventory(),
    nivel: 1,
    xp: 0,
    bravura: 0,
    condicoesIgnoradas: '',
    banco: '',
  };
}

/** Gera ids sem depender de crypto.randomUUID (indisponível em http fora de localhost). */
export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}
