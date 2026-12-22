import type { ReactNode } from 'react';

interface Props {
  title: string;
  children: ReactNode;
}

/** Área reservada para módulos que serão desenvolvidos em projetos próprios. */
export function Placeholder({ title, children }: Props) {
  return (
    <section className="placeholder box">
      <h2>{title}</h2>
      <p className="muted">{children}</p>
      <span className="badge">Em construção</span>
    </section>
  );
}

export function HexMap() {
  return (
    <Placeholder title="Mapa Hexcrawl">
      Aqui vai o editor do mapa de 19 hexágonos do principado, com descrição de cada hex, encontros, rumores e
      facções.
    </Placeholder>
  );
}

export function Npcs() {
  return (
    <Placeholder title="NPC's">
      Aqui vão os NPCs e criaturas da campanha, incluindo as tabelas de criaturas e encontros.
    </Placeholder>
  );
}
