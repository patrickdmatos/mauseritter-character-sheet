import { createContext, useContext } from 'react';
import type { Npc } from '@shared/types';
import { BESTIARY, type Creature } from '../../data/bestiary';
import { npcToCreature } from '../../lib/npc';

// Catálogo de cartas do mestre: o bestiário do livro mais os NPCs da sessão.
// As cartas flutuantes e os painéis do Escudo procuram as criaturas aqui.

export interface Catalog {
  npcs: Npc[];
  /** Cartas dos NPCs, na ordem da sessão. */
  npcCards: Creature[];
  find: (id: string | undefined) => Creature | undefined;
}

export function buildCatalog(npcs: Npc[]): Catalog {
  const npcCards = npcs.map(npcToCreature);
  const byId = new Map([...BESTIARY, ...npcCards].map((c) => [c.id, c]));
  return { npcs, npcCards, find: (id) => (id ? byId.get(id) : undefined) };
}

export const CatalogContext = createContext<Catalog>(buildCatalog([]));

export const useCatalog = () => useContext(CatalogContext);
