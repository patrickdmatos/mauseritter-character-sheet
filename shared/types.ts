// Tipos compartilhados entre cliente e servidor.

export type ItemKind = 'arma' | 'armadura' | 'municao' | 'item' | 'condicao' | 'feitico';

/** Orientação de um item que ocupa 2 espaços (cartões altos ou largos nos PDFs). */
export type ItemShape = 'vertical' | 'horizontal';

export interface Item {
  id: string;
  nome: string;
  tipo: ItemKind;
  /** Valor no canto do cartão: "d6", "d6/d8", "1 def"... */
  valor?: string;
  /** Rótulo no rodapé do cartão: "Leve", "Média", "Munição", "Alcance curto"... */
  rotulo?: string;
  /** Usos marcados. */
  usos: number;
  /** Total de marcadores de uso (3 na maioria, 6 na lanterna elétrica, 0 em condições). */
  usosMax: number;
  espacos: 1 | 2;
  forma?: ItemShape;
  /** Para itens de 2 espaços: o outro espaço que ele cobre. */
  ocupa?: SlotId;
  descricao?: string;
  /** Condições: quando termina. */
  termina?: string;
  /** Bolsa de grãos. */
  graos?: number;
}

export const EQUIP_SLOTS = ['pataPrincipal', 'corpo1', 'outraPata', 'corpo2'] as const;
export const BAG_SLOTS = ['bolsa1', 'bolsa2', 'bolsa3', 'bolsa4', 'bolsa5', 'bolsa6'] as const;
export type SlotId = (typeof EQUIP_SLOTS)[number] | (typeof BAG_SLOTS)[number];
export const ALL_SLOTS: SlotId[] = [...EQUIP_SLOTS, ...BAG_SLOTS];

export type Inventory = Record<SlotId, Item | null>;

export interface Attribute {
  max: number | null;
  atual: number | null;
}

export interface Sheet {
  nome: string;
  antecedentes: string;
  signo: string;
  pelagem: string;
  visual: string;
  retrato: string;
  for: Attribute;
  des: Attribute;
  von: Attribute;
  pr: Attribute;
  graos: number | null;
  inventario: Inventory;
  nivel: number | null;
  xp: number | null;
  bravura: number | null;
  condicoesIgnoradas: string;
  banco: string;
}

// ---- NPCs ----

/** Ficha compacta de NPC, criada pelo mestre e guardada na sessão. */
export interface Npc {
  id: string;
  nome: string;
  /** Linha de tipo da carta: "Rato", "Toupeira"... */
  tipo: string;
  /** Criatura do bestiário usada como arte da carta (id da imagem). */
  base: string;
  pr: number;
  for: number;
  des: number;
  von: number;
  armadura: number;
  ataques: string;
  critico: string;
  signo: string;
  pelagem: string;
  visual: string;
  antecedente: string;
  itens: string;
  desejo: string;
  relacao: string;
  local: string;
  notas: string;
}

// ---- Sessões / salas ----

export interface RoomSummary {
  id: string;
  name: string;
  hasPassword: boolean;
  playerCount: number;
  onlineCount: number;
  gmOnline: boolean;
}

export interface PlayerInfo {
  id: string;
  playerName: string;
  online: boolean;
  sheet: Sheet;
}

export interface RoomState {
  id: string;
  name: string;
  hasPassword: boolean;
  players: PlayerInfo[];
  /** NPCs da sessão (só o mestre recebe). */
  npcs: Npc[];
}

export type Ack<T = object> = (res: ({ ok: true } & T) | { ok: false; error: string }) => void;

export interface ClientToServerEvents {
  'lobby:subscribe': () => void;
  'lobby:unsubscribe': () => void;
  'room:create': (data: { name: string; password?: string }, ack: Ack<{ roomId: string; gmToken: string }>) => void;
  'gm:enter': (data: { roomId: string; gmToken: string }, ack: Ack<{ room: RoomState }>) => void;
  'player:join': (
    data: { roomId: string; playerName?: string; password?: string; playerId?: string; playerToken?: string },
    ack: Ack<{ roomName: string; player: PlayerInfo; playerToken: string }>,
  ) => void;
  'sheet:update': (data: { roomId: string; playerId: string; sheet: Sheet }) => void;
  'npc:save': (data: { roomId: string; npc: Npc }, ack: Ack) => void;
  'npc:delete': (data: { roomId: string; npcId: string }, ack: Ack) => void;
  'room:close': (data: { roomId: string; gmToken: string }, ack: Ack) => void;
  'room:leave': () => void;
}

export interface ServerToClientEvents {
  'lobby:rooms': (rooms: RoomSummary[]) => void;
  'room:state': (room: RoomState) => void;
  'sheet:changed': (data: { playerId: string; sheet: Sheet; by: 'gm' | 'player' }) => void;
  'room:closed': () => void;
}
