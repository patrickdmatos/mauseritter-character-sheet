import { useCallback, useSyncExternalStore } from 'react';
import { shieldLayout } from '../../../lib/storage';
import { findSpot, newPanelId, type Panel, type PanelKind } from './layout';

// Painéis do Escudo, compartilhados entre a página do Escudo e o resto das telas do mestre
// (por exemplo, uma carta flutuante pode ser fixada no escudo a partir da aba Tabelas).
// Ficam no localStorage, por sessão.

type Updater = Panel[] | ((prev: Panel[]) => Panel[]);

const cache = new Map<string, Panel[]>();
const listeners = new Set<() => void>();

function get(roomId: string): Panel[] {
  let panels = cache.get(roomId);
  if (!panels) {
    panels = shieldLayout.get<Panel[]>(roomId) ?? [];
    cache.set(roomId, panels);
  }
  return panels;
}

function set(roomId: string, updater: Updater) {
  const next = typeof updater === 'function' ? updater(get(roomId)) : updater;
  cache.set(roomId, next);
  shieldLayout.set(roomId, next);
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useShieldPanels(roomId: string) {
  const panels = useSyncExternalStore(subscribe, () => get(roomId));
  const setPanels = useCallback((u: Updater) => set(roomId, u), [roomId]);
  return [panels, setPanels] as const;
}

/** Coloca um painel no primeiro espaço livre. Devolve false se o escudo estiver cheio. */
export function addShieldPanel(roomId: string, kind: PanelKind, extra: Partial<Panel> = {}): boolean {
  const spot = findSpot(kind, get(roomId));
  if (!spot) return false;
  set(roomId, (ps) => [...ps, { id: newPanelId(), kind, ...spot, ...extra }]);
  return true;
}

export const SHIELD_FULL = 'Não há espaço livre no escudo. Remova ou diminua um painel.';

/** Remove do escudo os painéis de uma criatura (por exemplo, um NPC apagado). */
export function removeCreaturePanels(roomId: string, criaturaId: string) {
  if (get(roomId).some((p) => p.criaturaId === criaturaId)) set(roomId, (ps) => ps.filter((p) => p.criaturaId !== criaturaId));
}
