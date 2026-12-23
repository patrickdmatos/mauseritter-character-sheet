// Geometria do Escudo do mestre: um tabuleiro de 8 colunas x 12 linhas onde cada painel
// ocupa um retângulo de células. Coordenadas começam em 0.

export const COLS = 8;
export const ROWS = 12;

export type PanelKind = 'jogadores' | 'criatura' | 'nota' | 'tabela';

export interface Cell {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Panel extends Cell {
  id: string;
  kind: PanelKind;
  /** Fixado: não pode ser arrastado nem redimensionado. */
  fixo?: boolean;
  /** criatura: id do bestiário. */
  criaturaId?: string;
  /** tabela: id da tabela aleatória ou de preços. */
  tabelaId?: string;
  /** nota: título editável. */
  titulo?: string;
}

/** Tamanho inicial e mínimo de cada tipo de painel, em células. */
export const PANEL_SIZES: Record<PanelKind, { w: number; h: number; minW: number; minH: number }> = {
  jogadores: { w: 4, h: 4, minW: 3, minH: 2 },
  criatura: { w: 2, h: 6, minW: 2, minH: 3 },
  nota: { w: 2, h: 3, minW: 1, minH: 2 },
  tabela: { w: 3, h: 5, minW: 2, minH: 3 },
};

export const overlaps = (a: Cell, b: Cell) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** O retângulo cabe no tabuleiro sem cobrir outro painel (ignorando o próprio). */
export function fits(cell: Cell, panels: Panel[], ignoreId?: string): boolean {
  if (cell.x < 0 || cell.y < 0 || cell.x + cell.w > COLS || cell.y + cell.h > ROWS) return false;
  return panels.every((p) => p.id === ignoreId || !overlaps(cell, p));
}

/** Primeiro espaço livre (de cima para baixo, da esquerda para a direita), encolhendo até o mínimo se preciso. */
export function findSpot(kind: PanelKind, panels: Panel[]): Cell | null {
  const s = PANEL_SIZES[kind];
  for (let h = s.h; h >= s.minH; h--) {
    for (let w = s.w; w >= s.minW; w--) {
      for (let y = 0; y + h <= ROWS; y++) {
        for (let x = 0; x + w <= COLS; x++) {
          if (fits({ x, y, w, h }, panels)) return { x, y, w, h };
        }
      }
    }
  }
  return null;
}

export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export const newPanelId = () => Math.random().toString(36).slice(2, 10);
