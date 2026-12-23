// Credenciais guardadas no navegador: é assim que o mestre e os jogadores
// são reconhecidos ao recarregar a página ou reconectar.

const gmKey = (roomId: string) => `mausritter:gm:${roomId}`;
const playerKey = (roomId: string) => `mausritter:player:${roomId}`;

export const gmTokens = {
  get: (roomId: string) => localStorage.getItem(gmKey(roomId)),
  set: (roomId: string, token: string) => localStorage.setItem(gmKey(roomId), token),
  remove: (roomId: string) => localStorage.removeItem(gmKey(roomId)),
};

export interface PlayerCredentials {
  playerId: string;
  playerToken: string;
  playerName: string;
}

export const playerCredentials = {
  get(roomId: string): PlayerCredentials | null {
    const raw = localStorage.getItem(playerKey(roomId));
    if (!raw) return null;
    try {
      return JSON.parse(raw) as PlayerCredentials;
    } catch {
      return null;
    }
  },
  set: (roomId: string, cred: PlayerCredentials) => localStorage.setItem(playerKey(roomId), JSON.stringify(cred)),
  remove: (roomId: string) => localStorage.removeItem(playerKey(roomId)),
};

// ---- Escudo do mestre (só neste navegador) ----

const shieldKey = (roomId: string) => `mausritter:escudo:${roomId}`;
const noteKey = (roomId: string, panelId: string) => `mausritter:nota:${roomId}:${panelId}`;

export const shieldLayout = {
  get<T>(roomId: string): T | null {
    const raw = localStorage.getItem(shieldKey(roomId));
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },
  set: (roomId: string, layout: unknown) => localStorage.setItem(shieldKey(roomId), JSON.stringify(layout)),
};

export const shieldNotes = {
  get: (roomId: string, panelId: string) => localStorage.getItem(noteKey(roomId, panelId)) ?? '',
  set: (roomId: string, panelId: string, text: string) => localStorage.setItem(noteKey(roomId, panelId), text),
  remove: (roomId: string, panelId: string) => localStorage.removeItem(noteKey(roomId, panelId)),
};

const floatingKey = (roomId: string) => `mausritter:cartas:${roomId}`;

/** Cartas de criatura flutuando nas telas do mestre. */
export const floatingCards = {
  get<T>(roomId: string): T | null {
    const raw = localStorage.getItem(floatingKey(roomId));
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },
  set: (roomId: string, cards: unknown) => localStorage.setItem(floatingKey(roomId), JSON.stringify(cards)),
};
