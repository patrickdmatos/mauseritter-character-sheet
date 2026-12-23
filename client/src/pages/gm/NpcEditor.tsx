import { useState, type FormEvent, type ReactNode } from 'react';
import type { Npc } from '@shared/types';
import { Icon } from '../../components/Icon';
import { Modal } from '../../components/Modal';
import { rollPelagem, rollSigno, rollVisual } from '../../lib/generate';
import {
  dispositionOf,
  generateNpc,
  rollNpcAttributes,
  rollNpcBackground,
  rollNpcName,
  rollNpcRelation,
  rollNpcWish,
} from '../../lib/npc';
import { useGm } from './GmLayout';

interface Props {
  initial: Npc;
  title: string;
  onClose: () => void;
  /** Depois de salvar com sucesso. */
  onSaved?: (npc: Npc) => void;
}

const NUMBERS = [
  { key: 'pr', label: 'PR' },
  { key: 'for', label: 'FOR' },
  { key: 'des', label: 'DES' },
  { key: 'von', label: 'VON' },
  { key: 'armadura', label: 'Armadura' },
] as const;

function RollButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className="icon-btn small npc-roll" title={`Rolar ${label}`} aria-label={`Rolar ${label}`} onClick={onClick}>
      <Icon name="dado" size={17} />
    </button>
  );
}

function Field({ label, wide, roll, extra, children }: { label: string; wide?: boolean; roll?: () => void; extra?: ReactNode; children: ReactNode }) {
  return (
    <div className={`npc-field ${wide ? 'wide' : ''}`}>
      <span className="npc-label">
        {label}
        {extra}
      </span>
      <span className="npc-control">
        {children}
        {roll && <RollButton label={label.toLowerCase()} onClick={roll} />}
      </span>
    </div>
  );
}

function Disposition({ value }: { value?: string }) {
  if (!value) return null;
  return <span className={`npc-disp ${value === 'Favorável' ? 'good' : 'bad'}`}>{value}</span>;
}

/** Modal para criar ou editar a ficha de um NPC: tudo vem rolado das tabelas e pode ser editado à mão. */
export function NpcEditor({ initial, title, onClose, onSaved }: Props) {
  const { saveNpc } = useGm();
  const [npc, setNpc] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const patch = (p: Partial<Npc>) => setNpc((n) => ({ ...n, ...p }));
  const text = (key: keyof Npc) => ({
    value: String(npc[key]),
    onChange: (e: { target: { value: string } }) => patch({ [key]: e.target.value }),
  });

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const clean = { ...npc, nome: npc.nome.trim() || 'NPC sem nome' };
    const err = await saveNpc(clean);
    setSaving(false);
    if (err) return setError(err);
    onSaved?.(clean);
    onClose();
  };

  // Rolar tudo mantém a identidade da ficha (id, tipo e arte), para funcionar também em NPCs importados do bestiário.
  const rollAll = () => setNpc((n) => ({ ...generateNpc(), id: n.id, tipo: n.tipo, base: n.base }));

  return (
    <Modal title={title} onClose={onClose} wide>
      <form className="npc-editor" onSubmit={save}>
        <div className="npc-editor-intro">
          <p className="muted">Os botões de dado rolam as tabelas de criação de personagem. Tudo pode ser editado à mão.</p>
          <button type="button" className="btn small" onClick={rollAll}>
            <Icon name="dado" size={15} /> Rolar tudo
          </button>
        </div>

        <div className="npc-grid">
          <Field label="Nome" roll={() => patch({ nome: rollNpcName() })}>
            <input {...text('nome')} placeholder="Nome do NPC" autoFocus maxLength={60} />
          </Field>
          <Field label="Tipo">
            <input {...text('tipo')} placeholder="Rato, Toupeira…" />
          </Field>

          <Field label="Atributos" wide roll={() => patch(rollNpcAttributes())}>
            <span className="npc-numbers">
              {NUMBERS.map((f) => (
                <label key={f.key} className="npc-number">
                  <small>{f.label}</small>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={npc[f.key]}
                    onChange={(e) => patch({ [f.key]: Math.max(0, Math.round(Number(e.target.value) || 0)) })}
                  />
                </label>
              ))}
            </span>
          </Field>

          <Field label="Antecedente" roll={() => patch(rollNpcBackground())}>
            <input {...text('antecedente')} />
          </Field>
          <Field label="Itens">
            <input {...text('itens')} />
          </Field>

          <Field label="Ataques">
            <input {...text('ataques')} placeholder="d6 adaga" />
          </Field>
          <Field label="Dano crítico">
            <input {...text('critico')} placeholder="Padrão do livro" />
          </Field>

          <Field label="Signo" roll={() => patch({ signo: rollSigno() })}>
            <input {...text('signo')} />
          </Field>
          <Field label="Pelagem" roll={() => patch({ pelagem: rollPelagem() })}>
            <input {...text('pelagem')} />
          </Field>
          <Field label="Visual" wide roll={() => patch({ visual: rollVisual() })}>
            <input {...text('visual')} />
          </Field>

          <Field label="Desejo" wide roll={() => patch({ desejo: rollNpcWish() })} extra={<Disposition value={dispositionOf('pnj-desejos', npc.desejo)} />}>
            <input {...text('desejo')} />
          </Field>
          <Field
            label="Relação local"
            wide
            roll={() => patch({ relacao: rollNpcRelation() })}
            extra={<Disposition value={dispositionOf('pnj-relacoes', npc.relacao)} />}
          >
            <input {...text('relacao')} />
          </Field>

          <Field label="Local" wide>
            <input {...text('local')} placeholder="Onde o NPC está ou mora" />
          </Field>
          <Field label="Notas" wide>
            <textarea {...text('notas')} rows={3} />
          </Field>
        </div>

        {error && (
          <p className="npc-error" role="alert">
            {error}
          </p>
        )}

        <footer className="npc-editor-actions">
          <button type="button" className="btn ghost" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn primary" disabled={saving}>
            {saving ? 'Salvando…' : 'Salvar NPC'}
          </button>
        </footer>
      </form>
    </Modal>
  );
}
