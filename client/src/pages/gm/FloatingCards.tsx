import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { CreatureCard } from '../../components/CreatureCard';
import { Icon } from '../../components/Icon';
import { useCatalog } from './catalog';
import { floatingCards } from '../../lib/storage';
import { newPanelId } from './shield/layout';
import { SHIELD_FULL, addShieldPanel } from './shield/store';

// Cartas de criatura flutuando sobre as telas do mestre. Ficam no layout do mestre,
// então continuam abertas ao trocar de aba, e são salvas no navegador por sessão.

export interface FloatingCard {
  id: string;
  criaturaId: string;
  x: number;
  y: number;
  /** Ordem de empilhamento: a maior fica na frente. */
  z: number;
}

interface FloatingApi {
  /** Abre a carta da criatura (ou traz para a frente, se já estiver aberta). */
  open: (criaturaId: string) => void;
}

const FloatingContext = createContext<FloatingApi>({ open: () => {} });

export const useFloatingCards = () => useContext(FloatingContext);

const CARD_W = 270;

const topZ = (cs: FloatingCard[]) => cs.reduce((m, c) => Math.max(m, c.z ?? 0), 0);

/** Mantém pelo menos a barra da carta dentro da janela. */
const clampToViewport = (x: number, y: number) => ({
  x: Math.min(Math.max(x, 8 - CARD_W + 80), window.innerWidth - 80),
  y: Math.min(Math.max(y, 8), window.innerHeight - 40),
});

export function FloatingCardsProvider({ roomId, children }: { roomId: string; children: ReactNode }) {
  const [cards, setCards] = useState<FloatingCard[]>(() => floatingCards.get<FloatingCard[]>(roomId) ?? []);
  const [flash, setFlash] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [, setViewport] = useState(0);
  const { find } = useCatalog();

  useEffect(() => floatingCards.set(roomId, cards), [roomId, cards]);

  // Fecha as cartas de NPCs que foram apagados.
  useEffect(() => {
    setCards((cs) => (cs.every((c) => find(c.criaturaId)) ? cs : cs.filter((c) => find(c.criaturaId))));
  }, [find]);

  // Reposiciona as cartas se a janela diminuir.
  useEffect(() => {
    const onResize = () => setViewport((n) => n + 1);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 700);
    return () => clearTimeout(t);
  }, [flash]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(''), 3000);
    return () => clearTimeout(t);
  }, [notice]);

  // Sem conferir o catálogo aqui: um NPC recém-salvo pode ainda não estar nele.
  // Cartas sem criatura não aparecem e são removidas pelo efeito acima.
  const open = useCallback((criaturaId: string) => {
    setCards((cs) => {
      const existing = cs.find((c) => c.criaturaId === criaturaId);
      if (existing) return cs.map((c) => (c === existing ? { ...c, z: topZ(cs) + 1 } : c));
      // Novas cartas em cascata, a partir do canto superior direito.
      const n = cs.length % 6;
      const { x, y } = clampToViewport(window.innerWidth - CARD_W - 24 - n * 28, 72 + n * 28);
      return [...cs, { id: newPanelId(), criaturaId, x, y, z: topZ(cs) + 1 }];
    });
    setFlash(criaturaId);
  }, []);

  const close = (id: string) => setCards((cs) => cs.filter((c) => c.id !== id));
  const toFront = (id: string) =>
    setCards((cs) => {
      const top = topZ(cs);
      const card = cs.find((c) => c.id === id);
      return !card || card.z === top ? cs : cs.map((c) => (c.id === id ? { ...c, z: top + 1 } : c));
    });

  const dock = (card: FloatingCard) => {
    if (!addShieldPanel(roomId, 'criatura', { criaturaId: card.criaturaId })) {
      setNotice(SHIELD_FULL);
      return;
    }
    close(card.id);
    setNotice('Carta fixada no Escudo do mestre.');
  };

  const startDrag = (e: ReactPointerEvent, card: FloatingCard) => {
    if (e.button !== 0 || (e.target instanceof Element && e.target.closest('button'))) return;
    e.preventDefault();
    const dx = e.clientX - card.x;
    const dy = e.clientY - card.y;
    const onMove = (ev: PointerEvent) => {
      const { x, y } = clampToViewport(ev.clientX - dx, ev.clientY - dy);
      setCards((cs) => cs.map((c) => (c.id === card.id ? { ...c, x, y } : c)));
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const api = useMemo(() => ({ open }), [open]);

  return (
    <FloatingContext.Provider value={api}>
      {children}

      <div className="floating-layer">
        {cards.map((card) => {
          const creature = find(card.criaturaId);
          if (!creature) return null;
          const pos = clampToViewport(card.x, card.y);
          return (
            <div
              key={card.id}
              className={`floating-card ${flash === card.criaturaId ? 'is-flash' : ''}`}
              style={{ left: pos.x, top: pos.y, width: CARD_W, zIndex: card.z }}
              onPointerDownCapture={() => toFront(card.id)}
              role="dialog"
              aria-label={`Carta: ${creature.nome}`}
            >
              <div className="fc-bar" onPointerDown={(e) => startDrag(e, card)}>
                <span className="sp-grip" aria-hidden>
                  ⠿
                </span>
                <span className="fc-title">{creature.nome}</span>
                <button type="button" className="icon-btn small" onClick={() => dock(card)} title="Fixar no Escudo do mestre">
                  <Icon name="fixar" size={15} />
                </button>
                <button type="button" className="icon-btn small" onClick={() => close(card.id)} title="Fechar carta" aria-label="Fechar carta">
                  ×
                </button>
              </div>
              <CreatureCard creature={creature} />
            </div>
          );
        })}
      </div>

      {notice && (
        <p className="floating-notice" role="status">
          {notice}
        </p>
      )}
    </FloatingContext.Provider>
  );
}
