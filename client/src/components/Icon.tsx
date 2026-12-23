// Ícones em SVG (traço na cor do texto), para não depender da fonte de emoji do sistema.

const PATHS = {
  arma: (
    <>
      <path d="M14.5 17.5 3 6V3h3l11.5 11.5" />
      <path d="m13 19 6-6M16 16l4 4M19 21l2-2" />
    </>
  ),
  armadura: <path d="M12 3 20 6v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />,
  municao: (
    <>
      <path d="M5 19 19 5" />
      <path d="M13 5h6v6M5 15v4h4" />
    </>
  ),
  item: (
    <>
      <path d="M6 8h12l-1 12H7z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </>
  ),
  condicao: (
    <>
      <path d="M12 4 21 20H3z" />
      <path d="M12 10v4M12 17h.01" />
    </>
  ),
  feitico: <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />,
  pata: (
    <g fill="currentColor" stroke="none">
      <circle cx="6.5" cy="10" r="2" />
      <circle cx="10" cy="6" r="2" />
      <circle cx="14" cy="6" r="2" />
      <circle cx="17.5" cy="10" r="2" />
      <path d="M12 11.5c-3 0-5.2 3.2-5.2 5.8 0 1.6 1.3 2.7 2.9 2.3l2.3-.6 2.3.6c1.6.4 2.9-.7 2.9-2.3 0-2.6-2.2-5.8-5.2-5.8z" />
    </g>
  ),
  fixar: (
    <>
      <path d="M9 4h6l-1 5 3 3H7l3-3z" />
      <path d="M12 12v8" />
    </>
  ),
  flutuar: (
    <>
      <path d="M14 4h6v6M20 4l-8 8" />
      <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </>
  ),
  rato: (
    <>
      <circle cx="7" cy="7" r="3" />
      <circle cx="17" cy="7" r="3" />
      <path d="M5.5 14a6.5 6.5 0 0 0 13 0c0-3.3-2.9-5.5-6.5-5.5S5.5 10.7 5.5 14z" />
      <path d="M10 13.5h.01M14 13.5h.01M12 16.5v.5" />
    </>
  ),
  garra: <path d="M7 4c-1.5 5-.5 11 3 16M12 3c-1 6 0 12 2 17M17 4c.5 5 0 11-1.5 16" />,
  nota: (
    <>
      <path d="M5 4h10l4 4v12H5z" />
      <path d="M15 4v4h4M8 12h8M8 16h6" />
    </>
  ),
  tabela: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M4 9.5h16M4 15h16M9.5 4v16" />
    </>
  ),
  dado: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <g fill="currentColor" stroke="none">
        <circle cx="8.5" cy="8.5" r="1.4" />
        <circle cx="15.5" cy="8.5" r="1.4" />
        <circle cx="12" cy="12" r="1.4" />
        <circle cx="8.5" cy="15.5" r="1.4" />
        <circle cx="15.5" cy="15.5" r="1.4" />
      </g>
    </>
  ),
  ficha: (
    <>
      <path d="M6 3h9l4 4v14H6z" />
      <path d="M15 3v4h4M12.5 10.5v6M9.5 13.5h6" />
    </>
  ),
  combate: (
    <>
      <path d="m4 4 11 11M20 4 9 15" />
      <path d="m6.5 15.5 3 3M17.5 15.5l-3 3M4 20l2.5-2.5M20 20l-2.5-2.5" />
    </>
  ),
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 18, title }: { name: IconName; size?: number; title?: string }) {
  return (
    <svg
      className={`icon icon-${name}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
    >
      {title && <title>{title}</title>}
      {PATHS[name]}
    </svg>
  );
}
