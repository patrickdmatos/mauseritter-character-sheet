import { isFree, placeItem } from '@shared/inventory';
import { createBlankSheet, uid } from '@shared/sheet';
import { BAG_SLOTS, type Inventory, type Item, type Sheet, type SlotId } from '@shared/types';
import { findTemplate, instantiate } from '../data/catalog';
import { findTable, rowFor } from '../data/tables';
import { d, rollAttribute, rollers } from './dice';

function rollOn(tableId: string, value?: number): string[] {
  const t = findTable(tableId)!;
  return rowFor(t, value ?? rollers[t.dado]())?.cols ?? [];
}

export const rollSigno = () => rollOn('signo').join(' — ');
export const rollVisual = () => rollOn('visual')[0];
export function rollPelagem() {
  const t = findTable('pelagem')!;
  const cor = t.linhas[d(6) - 1].cols[0];
  const padrao = t.linhas[d(6) - 1].cols[1];
  return `${cor}, ${padrao.toLowerCase()}`;
}

/** Converte o texto de um item de antecedente em um cartão. */
function itemFromText(text: string): Item | { contratado: string } {
  const spell = text.match(/^Feitiço: (.+)$/);
  if (spell) return { id: uid(), nome: spell[1], tipo: 'feitico', rotulo: '★', usos: 0, usosMax: 3, espacos: 1 };

  const hireling = text.match(/^Contratado: (.+)$/);
  if (hireling) return { contratado: hireling[1] };

  const armor = text.match(/^(.+) \(Armadura (Leve|Pesada)\)$/);
  if (armor) return { ...instantiate(findTemplate(`Armadura ${armor[2]}`)!), nome: armor[1] };

  const weapon = text.match(/^(.+) \((Leve|Média|Pesada), (d\d+(?:\/d\d+)?)\)$/);
  if (weapon) {
    const heavy = weapon[2] === 'Pesada';
    return {
      id: uid(),
      nome: weapon[1],
      tipo: 'arma',
      valor: weapon[3],
      rotulo: weapon[2],
      usos: 0,
      usosMax: 3,
      espacos: heavy ? 2 : 1,
      forma: 'vertical',
    };
  }

  const known = findTemplate(text);
  if (known) return instantiate(known);
  return { id: uid(), nome: text, tipo: 'item', usos: 0, usosMax: 3, espacos: 1 };
}

const PREFERRED: Record<Item['tipo'], SlotId[]> = {
  arma: ['pataPrincipal', 'outraPata', ...BAG_SLOTS],
  armadura: ['corpo1', 'pataPrincipal', 'outraPata', ...BAG_SLOTS],
  municao: ['corpo1', 'corpo2', ...BAG_SLOTS],
  item: [...BAG_SLOTS],
  feitico: [...BAG_SLOTS],
  condicao: [...BAG_SLOTS],
};

function stash(inv: Inventory, item: Item): Inventory {
  for (const slot of PREFERRED[item.tipo]) {
    if (!isFree(inv, slot)) continue;
    const res = placeItem(inv, slot, item);
    if (res.ok) return res.inv;
  }
  return inv; // sem espaço: o item fica de fora
}

/** Cria um rato novo seguindo as regras de criação do livro. */
export function generateCharacter(nome: string): Sheet {
  const sheet = createBlankSheet(nome);
  const [FOR, DES, VON] = [rollAttribute(), rollAttribute(), rollAttribute()];
  const pr = d(6);
  const graos = d(6);
  sheet.for = { max: FOR, atual: FOR };
  sheet.des = { max: DES, atual: DES };
  sheet.von = { max: VON, atual: VON };
  sheet.pr = { max: pr, atual: pr };
  sheet.graos = graos;
  sheet.signo = rollSigno();
  sheet.pelagem = rollPelagem();
  sheet.visual = rollVisual();

  const [antecedente, itemA, itemB] = rollOn('antecedentes', pr * 10 + graos);
  sheet.antecedentes = antecedente;
  const itemTexts = [itemA, itemB];

  // Atributos baixos ganham itens de um segundo antecedente.
  const best = Math.max(FOR, DES, VON);
  if (best <= 9) {
    const [, extraA, extraB] = rollOn('antecedentes', d(6) * 10 + d(6));
    itemTexts.push(extraA);
    if (best <= 7) itemTexts.push(extraB);
  }

  let inv = sheet.inventario;
  inv = stash(inv, instantiate(findTemplate('Tochas')!));
  inv = stash(inv, instantiate(findTemplate('Rações')!));
  const hirelings: string[] = [];
  for (const text of itemTexts) {
    const it = itemFromText(text);
    if ('contratado' in it) hirelings.push(it.contratado);
    else inv = stash(inv, it);
  }
  sheet.inventario = inv;
  if (hirelings.length) sheet.retrato = `Contratado(s): ${hirelings.join(', ')}`;
  return sheet;
}
