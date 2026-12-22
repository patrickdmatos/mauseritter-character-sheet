import { useCallback, useEffect, useRef } from 'react';

/**
 * Agrupa envios frequentes (digitação) por chave. Enquanto há um envio pendente
 * para uma chave, `isPending(key)` é verdadeiro — usado para não sobrescrever
 * a edição local com uma atualização remota que chegou no meio.
 */
export function useDebouncedSender(delay = 300) {
  const timers = useRef(new Map<string, { timer: number; fn: () => void }>());

  const send = useCallback(
    (key: string, fn: () => void) => {
      const prev = timers.current.get(key);
      if (prev) window.clearTimeout(prev.timer);
      const timer = window.setTimeout(() => {
        timers.current.delete(key);
        fn();
      }, delay);
      timers.current.set(key, { timer, fn });
    },
    [delay],
  );

  const isPending = useCallback((key: string) => timers.current.has(key), []);

  // Ao desmontar, envia o que estiver pendente.
  useEffect(() => {
    const map = timers.current;
    return () => {
      for (const { timer, fn } of map.values()) {
        window.clearTimeout(timer);
        fn();
      }
      map.clear();
    };
  }, []);

  return { send, isPending };
}
