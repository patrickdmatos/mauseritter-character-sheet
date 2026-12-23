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

export function BattleTracker() {
  return (
    <Placeholder title="Battle tracker">
      Aqui vai o controle de combate da mesa: ordem dos turnos, rodada atual, dano em PR e FOR e condições de ratos e
      NPCs. Os dados continuam na mesa; o mestre só registra os resultados.
    </Placeholder>
  );
}
