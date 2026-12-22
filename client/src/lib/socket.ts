import { io, type Socket } from 'socket.io-client';
import { useEffect, useState } from 'react';
import type { ClientToServerEvents, ServerToClientEvents } from '@shared/types';

export type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

// Mesma origem: em dev o Vite faz proxy de /socket.io para o servidor (porta 3001).
export const socket: AppSocket = io();

export function useConnected(): boolean {
  const [connected, setConnected] = useState(socket.connected);
  useEffect(() => {
    const on = () => setConnected(true);
    const off = () => setConnected(false);
    socket.on('connect', on);
    socket.on('disconnect', off);
    return () => {
      socket.off('connect', on);
      socket.off('disconnect', off);
    };
  }, []);
  return connected;
}

/** Executa `fn` agora (se conectado) e a cada reconexão. */
export function onEveryConnect(fn: () => void): () => void {
  if (socket.connected) fn();
  socket.on('connect', fn);
  return () => {
    socket.off('connect', fn);
  };
}
