// Cartões de itens, baseados nos PDFs "Cartões de Armas e Armaduras",
// "Cartões de Itens Essenciais" e "Cartões de Condições".
import { uid } from '@shared/sheet';
import type { Item } from '@shared/types';

export type ItemTemplate = Omit<Item, 'id' | 'usos' | 'ocupa'>;

export interface CatalogGroup {
  id: string;
  titulo: string;
  itens: ItemTemplate[];
}

const arma = (nome: string, valor: string, rotulo: string, espacos: 1 | 2 = 1): ItemTemplate => ({
  nome,
  tipo: 'arma',
  valor,
  rotulo,
  usosMax: 3,
  espacos,
  forma: 'vertical',
});

const condicao = (nome: string, termina: string, descricao?: string): ItemTemplate => ({
  nome,
  tipo: 'condicao',
  usosMax: 0,
  espacos: 1,
  termina,
  descricao,
});

export const CATALOG: CatalogGroup[] = [
  {
    id: 'armas',
    titulo: 'Armas',
    itens: [
      arma('Improvisada', 'd6', 'Improvisada'),
      arma('Agulha', 'd6', 'Leve'),
      arma('Adaga', 'd6', 'Leve'),
      arma('Machado', 'd6/d8', 'Média'),
      arma('Espada', 'd6/d8', 'Média'),
      arma('Maça', 'd6/d8', 'Média'),
      arma('Martelo de Guerra', 'd10', 'Pesada', 2),
      arma('Lança', 'd10', 'Pesada', 2),
      arma('Gancho', 'd10', 'Pesada', 2),
      arma('Funda', 'd6', 'Alcance curto'),
      arma('Arco', 'd8', 'Alcance Longo', 2),
    ],
  },
  {
    id: 'municao',
    titulo: 'Munição',
    itens: [
      { nome: 'Pedras', tipo: 'municao', rotulo: 'Munição', usosMax: 3, espacos: 1 },
      { nome: 'Flechas', tipo: 'municao', rotulo: 'Munição', usosMax: 3, espacos: 1 },
    ],
  },
  {
    id: 'armaduras',
    titulo: 'Armaduras',
    itens: [
      // Leve: cartão largo (pata + corpo). Pesada: cartão alto (os dois espaços de corpo).
      { nome: 'Armadura Leve', tipo: 'armadura', valor: '1 def', usosMax: 3, espacos: 2, forma: 'horizontal' },
      { nome: 'Armadura Pesada', tipo: 'armadura', valor: '1 def', usosMax: 3, espacos: 2, forma: 'vertical' },
    ],
  },
  {
    id: 'essenciais',
    titulo: 'Itens essenciais',
    itens: [
      { nome: 'Tochas', tipo: 'item', usosMax: 3, espacos: 1 },
      { nome: 'Lanterna', tipo: 'item', usosMax: 3, espacos: 1 },
      { nome: 'Lanterna Elétrica', tipo: 'item', usosMax: 6, espacos: 1 },
      { nome: 'Rações', tipo: 'item', usosMax: 3, espacos: 1 },
      { nome: 'Bolsa de Grãos', tipo: 'item', usosMax: 0, espacos: 1, graos: 0 },
      { nome: 'Feitiço', tipo: 'feitico', usosMax: 3, espacos: 1, rotulo: '★' },
    ],
  },
  {
    id: 'condicoes',
    titulo: 'Condições',
    itens: [
      condicao('Exausto', 'Após descanso longo'),
      condicao('Amedrontado', 'Após descanso curto', 'Salvaguarda de VON para se aproximar da fonte do medo.'),
      condicao('Fome', 'Após refeição'),
      condicao('Drenado', 'Após descanso completo', 'Desvantagem em testes de VON'),
      condicao('Ferido', 'Após descanso completo', 'Desvantagem em testes de FOR & DES'),
      condicao('Condição', '', ''),
    ],
  },
];

export function instantiate(t: ItemTemplate): Item {
  return { ...t, id: uid(), usos: 0 };
}

export function findTemplate(nome: string): ItemTemplate | undefined {
  for (const g of CATALOG) {
    const t = g.itens.find((i) => i.nome === nome);
    if (t) return t;
  }
  return undefined;
}

export const KIND_LABEL: Record<Item['tipo'], string> = {
  arma: 'Arma',
  armadura: 'Armadura',
  municao: 'Munição',
  item: 'Item',
  condicao: 'Condição',
  feitico: 'Feitiço',
};
