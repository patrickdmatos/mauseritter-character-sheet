import { useConnected } from '../lib/socket';

export function ConnectionBadge() {
  const connected = useConnected();
  return (
    <span className={`conn ${connected ? 'on' : 'off'}`} title={connected ? 'Conectado' : 'Reconectando…'}>
      <span className="dot" />
      {connected ? 'Conectado' : 'Reconectando…'}
    </span>
  );
}
