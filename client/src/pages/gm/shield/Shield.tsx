import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { shieldNotes } from '../../../lib/storage';
import { Icon } from '../../../components/Icon';
import { NPC_PREFIX, generateNpc } from '../../../lib/npc';
import type { Npc } from '@shared/types';
import { useFloatingCards } from '../FloatingCards';
import { useGm } from '../GmLayout';
import { NpcEditor } from '../NpcEditor';
import { useCatalog } from '../catalog';
import { COLS, PANEL_SIZES, ROWS, clamp, fits, type Cell, type Panel, type PanelKind } from './layout';
import { CreaturePanel, NotePanel, PlayersPanel, TablePanel, panelTitle } from './panels';
import { ShieldToolbar } from './ShieldToolbar';
import { SHIELD_FULL, addShieldPanel, useShieldPanels } from './store';

interface Gesture {
  id: string;
  mode: 'move' | 'resize';
  /** Célula do painel onde o ponteiro agarrou (só para mover). */
  grabX: number;
  grabY: number;
  cell: Cell;
}

/** Não começa a arrastar quando o clique é num controle do cabeçalho. */
const isControl = (el: EventTarget | null) => el instanceof Element && !!el.closest('button, input, textarea, select, a');

export function Shield() {
  const { roomId = '' } = useParams();
  const { room } = useGm();
  const [panels, setPanels] = useShieldPanels(roomId);
  const { open: openCard } = useFloatingCards();
  const { find } = useCatalog();
  const [newNpc, setNewNpc] = useState<Npc | null>(null);
  const [gesture, setGesture] = useState<Gesture | null>(null);
  const [message, setMessage] = useState('');
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(''), 3500);
    return () => clearTimeout(t);
  }, [message]);

  const addPanel = (kind: PanelKind, extra: Partial<Panel> = {}) => {
    // Criaturas entram flutuando; o alfinete da carta as fixa no escudo.
    if (kind === 'criatura' && extra.criaturaId) return openCard(extra.criaturaId);
    if (!addShieldPanel(roomId, kind, extra)) setMessage(SHIELD_FULL);
  };

  /** Tira a criatura do escudo e volta a mostrá-la como carta flutuante. */
  const float = (panel: Panel) => {
    if (!panel.criaturaId) return;
    openCard(panel.criaturaId);
    setPanels((ps) => ps.filter((p) => p.id !== panel.id));
  };

  const update = (id: string, patch: Partial<Panel>) => setPanels((ps) => ps.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  const remove = (panel: Panel) => {
    if (panel.kind === 'nota' && shieldNotes.get(roomId, panel.id) && !confirm('Remover esta nota? O texto será apagado.')) return;
    if (panel.kind === 'nota') shieldNotes.remove(roomId, panel.id);
    setPanels((ps) => ps.filter((p) => p.id !== panel.id));
  };

  /** Célula do tabuleiro sob o ponteiro, descontando o padding e o espaço (gap) entre as células. */
  const cellAt = (clientX: number, clientY: number) => {
    const el = gridRef.current!;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const axis = (pos: number, start: number, size: number, padA: string, padB: string, gap: string, n: number) => {
      const g = parseFloat(gap) || 0;
      const inner = size - (parseFloat(padA) || 0) - (parseFloat(padB) || 0);
      const track = (inner - g * (n - 1)) / n;
      return Math.floor((pos - start - (parseFloat(padA) || 0) + g / 2) / (track + g));
    };
    return {
      col: axis(clientX, r.left, r.width, cs.paddingLeft, cs.paddingRight, cs.columnGap, COLS),
      row: axis(clientY, r.top, r.height, cs.paddingTop, cs.paddingBottom, cs.rowGap, ROWS),
    };
  };

  const startGesture = (e: ReactPointerEvent, panel: Panel, mode: Gesture['mode']) => {
    if (panel.fixo || e.button !== 0 || (mode === 'move' && isControl(e.target))) return;
    // preventDefault impede a troca de foco: tira o foco antes para a nota em edição salvar (blur).
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    e.preventDefault();
    const { col, row } = cellAt(e.clientX, e.clientY);
    let current: Gesture = { id: panel.id, mode, grabX: col - panel.x, grabY: row - panel.y, cell: { ...panel } };
    setGesture(current);

    const size = PANEL_SIZES[panel.kind];
    const onMove = (ev: PointerEvent) => {
      const { col: c, row: r } = cellAt(ev.clientX, ev.clientY);
      const cell =
        mode === 'move'
          ? { ...current.cell, x: clamp(c - current.grabX, 0, COLS - panel.w), y: clamp(r - current.grabY, 0, ROWS - panel.h) }
          : { ...current.cell, w: clamp(c - panel.x + 1, size.minW, COLS - panel.x), h: clamp(r - panel.y + 1, size.minH, ROWS - panel.y) };
      if (cell.x !== current.cell.x || cell.y !== current.cell.y || cell.w !== current.cell.w || cell.h !== current.cell.h) {
        current = { ...current, cell };
        setGesture(current);
      }
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      // Solta só onde não cobre outro painel; senão volta ao lugar.
      setPanels((ps) => (fits(current.cell, ps, panel.id) ? ps.map((p) => (p.id === panel.id ? { ...p, ...current.cell } : p)) : ps));
      setGesture(null);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const body = (p: Panel): ReactNode => {
    switch (p.kind) {
      case 'jogadores':
        return <PlayersPanel />;
      case 'criatura':
        return <CreaturePanel panel={p} />;
      case 'nota':
        return <NotePanel panel={p} roomId={roomId} />;
      case 'tabela':
        return <TablePanel panel={p} />;
    }
  };

  return (
    <section className={`shield-page ${gesture ? 'is-dragging' : ''}`}>
      <div className="shield-scroll">
        <div ref={gridRef} className="shield-grid" style={{ ['--cols' as string]: COLS, ['--rows' as string]: ROWS }}>
          {Array.from({ length: COLS * ROWS }, (_, i) => (
            <span
              key={`c${i}`}
              className="shield-cell"
              style={{ gridColumn: (i % COLS) + 1, gridRow: Math.floor(i / COLS) + 1 }}
              aria-hidden
            />
          ))}

          {panels.length === 0 && (
            <div className="shield-empty">
              <h2>Escudo do mestre</h2>
              <p className="muted">
                Use a barra abaixo para colocar painéis no escudo: resumo dos jogadores, criaturas, notas e tabelas. Arraste
                pela alça ⠿, redimensione pelo canto e fixe com o alfinete.
              </p>
            </div>
          )}

          {panels.map((p) => {
            const active = gesture?.id === p.id;
            const cell = active ? gesture.cell : p;
            const blocked = active && !fits(gesture.cell, panels, p.id);
            return (
              <article
                key={p.id}
                className={`shield-panel kind-${p.kind} ${p.fixo ? 'is-fixed' : ''} ${active ? 'is-active' : ''} ${blocked ? 'is-blocked' : ''}`}
                style={{ gridColumn: `${cell.x + 1} / span ${cell.w}`, gridRow: `${cell.y + 1} / span ${cell.h}` }}
              >
                <header className="sp-header" onPointerDown={(e) => startGesture(e, p, 'move')}>
                  {!p.fixo && (
                    <span className="sp-grip" title="Arraste para mover" aria-hidden>
                      ⠿
                    </span>
                  )}
                  {p.kind === 'nota' ? (
                    <input
                      className="sp-title-input"
                      value={p.titulo ?? ''}
                      placeholder="Nota"
                      onChange={(e) => update(p.id, { titulo: e.target.value })}
                      aria-label="Título da nota"
                    />
                  ) : (
                    <h3 className="sp-title">{panelTitle(p, find)}</h3>
                  )}
                  {p.kind === 'jogadores' && <span className="badge">{room.players.filter((x) => x.online).length} online</span>}
                  <span className="sp-actions">
                    {p.kind === 'criatura' && (
                      <button type="button" className="icon-btn small" onClick={() => float(p)} title="Soltar do escudo (carta flutuante)">
                        <Icon name="flutuar" size={15} />
                      </button>
                    )}
                    <button
                      type="button"
                      className={`icon-btn small ${p.fixo ? 'on' : ''}`}
                      onClick={() => update(p.id, { fixo: !p.fixo })}
                      title={p.fixo ? 'Soltar painel' : 'Fixar painel'}
                      aria-pressed={!!p.fixo}
                    >
                      <Icon name="fixar" size={15} />
                    </button>
                    <button type="button" className="icon-btn small" onClick={() => remove(p)} title="Remover painel" aria-label="Remover painel">
                      ×
                    </button>
                  </span>
                </header>
                <div className="sp-body">{body(p)}</div>
                {!p.fixo && (
                  <span
                    className="sp-resize"
                    onPointerDown={(e) => startGesture(e, p, 'resize')}
                    title="Arraste para redimensionar"
                    aria-hidden
                  />
                )}
              </article>
            );
          })}
        </div>
      </div>

      {message && (
        <p className="shield-message" role="status">
          {message}
        </p>
      )}

      <ShieldToolbar onAdd={addPanel} onCreateNpc={() => setNewNpc(generateNpc())} />

      {newNpc && (
        <NpcEditor
          initial={newNpc}
          title="Novo NPC"
          onClose={() => setNewNpc(null)}
          onSaved={(npc) => openCard(NPC_PREFIX + npc.id)}
        />
      )}
    </section>
  );
}
