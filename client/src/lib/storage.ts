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
