export const d = (sides: number) => 1 + Math.floor(Math.random() * sides);

export type DiceKey = 'd6' | 'd8' | 'd12' | 'd20' | '2d6' | 'd66' | 'menor de 2d6';

export const rollers: Record<DiceKey, () => number> = {
  d6: () => d(6),
  d8: () => d(8),
  d12: () => d(12),
  d20: () => d(20),
  '2d6': () => d(6) + d(6),
  d66: () => d(6) * 10 + d(6),
  'menor de 2d6': () => Math.min(d(6), d(6)),
};

/** Atributos do Mausritter: role 3d6 e some os 2 maiores. */
export function rollAttribute(): number {
  const r = [d(6), d(6), d(6)].sort((a, b) => b - a);
  return r[0] + r[1];
}
