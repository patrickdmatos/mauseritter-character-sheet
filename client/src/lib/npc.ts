import { uid } from '@shared/sheet';
import type { Npc } from '@shared/types';
import type { Creature } from '../data/bestiary';
import { findTable, rowFor } from '../data/tables';
import { d, rollAttribute, rollers } from './dice';
import { rollPelagem, rollSigno, rollVisual } from './generate';

// Fichas de NPC: geração com as tabelas de criação de personagem e conversão para carta.

/** Prefixo do id da carta de um NPC, para não colidir com as criaturas do bestiário. */
export const NPC_PREFIX = 'npc-';

const row = (tableId: string, value?: number) => {
  const t = findTable(tableId)!;
  return rowFor(t, value ?? rollers[t.dado]())?.cols ?? [];
};

export function rollNpcName(): string {
  const t = findTable('pnj-nome')!;
  return `${t.linhas[d(12) - 1].cols[0]} ${t.linhas[d(12) - 1].cols[1]}`;
}

/** PR d6; FOR, DES e VON com 3d6, ficando com os 2 maiores. */
export function rollNpcAttributes(): Pick<Npc, 'pr' | 'for' | 'des' | 'von'> {
  return { pr: d(6), for: rollAttribute(), des: rollAttribute(), von: rollAttribute() };
}

const WEAPON = /^(.+) \((Leve|Média|Pesada), (d\d+(?:\/d\d+)?)\)$/;
const ARMOR = /\(Armadura (Leve|Pesada)\)$/;

/** Antecedente (d66) e o que ele dá: itens, ataques das armas e armadura. */
export function rollNpcBackground(): Pick<Npc, 'antecedente' | 'itens' | 'ataques' | 'armadura'> {
  const [antecedente, itemA, itemB] = row('antecedentes');
  const items = [itemA, itemB].filter(Boolean);
  const weapons = items.map((i) => i.match(WEAPON)).filter((m): m is RegExpMatchArray => !!m);
  return {
    antecedente,
    itens: items.join('; '),
    ataques: weapons.length ? weapons.map((m) => `${m[3]} ${m[1].toLowerCase()}`).join(' ou ') : 'd6 adaga',
    armadura: items.some((i) => ARMOR.test(i)) ? 1 : 0,
  };
}

const describe = (cols: string[]) => (cols.length ? `${cols[0]}: ${cols[1].charAt(0).toLowerCase()}${cols[1].slice(1)}` : '');
export const rollNpcWish = () => describe(row('pnj-desejos'));
export const rollNpcRelation = () => describe(row('pnj-relacoes'));

/** "Favorável" ou "Desfavorável", se o texto ainda começa com um resultado da tabela. */
export function dispositionOf(tableId: 'pnj-desejos' | 'pnj-relacoes', text: string): string | undefined {
  const t = findTable(tableId)!;
  return t.linhas.find((r) => text.startsWith(`${r.cols[0]}:`))?.cols[2];
}

export function blankNpc(): Npc {
  return {
    id: uid(),
    nome: '',
    tipo: 'Rato',
    base: 'rato',
    pr: 0,
    for: 0,
    des: 0,
    von: 0,
    armadura: 0,
    ataques: '',
    critico: '',
    signo: '',
    pelagem: '',
    visual: '',
    antecedente: '',
    itens: '',
    desejo: '',
    relacao: '',
    local: '',
    notas: '',
  };
}

/** Rato NPC com tudo rolado nas tabelas de criação de personagem. */
export function generateNpc(): Npc {
  return {
    ...blankNpc(),
    nome: rollNpcName(),
    ...rollNpcAttributes(),
    ...rollNpcBackground(),
    signo: rollSigno(),
    pelagem: rollPelagem(),
    visual: rollVisual(),
    desejo: rollNpcWish(),
    relacao: rollNpcRelation(),
  };
}

/** NPC a partir de uma criatura do bestiário (importar com um clique). */
export function npcFromCreature(c: Creature): Npc {
  return {
    ...blankNpc(),
    nome: c.nome,
    tipo: c.tipo ?? c.nome,
    base: c.arte ?? c.id,
    pr: c.pr,
    for: c.for,
    des: c.des,
    von: c.von,
    armadura: c.armadura ?? 0,
    ataques: c.ataques,
    critico: c.critico ?? '',
    desejo: c.quer,
    notas: (c.especial ?? []).join('\n'),
  };
}

/** Carta do NPC, no mesmo formato das criaturas do bestiário. */
export function npcToCreature(n: Npc): Creature {
  const details: [string, string][] = [
    ['Signo', n.signo],
    ['Pelagem', n.pelagem],
    ['Visual', n.visual],
    ['Itens', n.itens],
    ['Local', n.local],
    ['Notas', n.notas],
  ];
  return {
    id: NPC_PREFIX + n.id,
    npcId: n.id,
    nome: n.nome || 'NPC sem nome',
    tipo: n.tipo || 'NPC',
    arte: n.base || 'rato',
    selo: 'NPC',
    pr: n.pr,
    for: n.for,
    des: n.des,
    von: n.von,
    armadura: n.armadura || undefined,
    ataques: n.ataques || '—',
    critico: n.critico || undefined,
    especial: [n.antecedente && `Antecedente: ${n.antecedente}`, n.relacao && `Relação: ${n.relacao}`].filter(Boolean),
    quer: n.desejo,
    variacoes: {
      titulo: 'Detalhes',
      itens: details.filter(([, v]) => v.trim()).map(([nome, desc]) => ({ nome, desc })),
    },
  };
}

/** Texto para a busca de NPCs. */
export const npcSearchText = (n: Npc) =>
  [n.nome, n.tipo, n.ataques, n.critico, n.signo, n.pelagem, n.visual, n.antecedente, n.itens, n.desejo, n.relacao, n.local, n.notas].join(' ');
