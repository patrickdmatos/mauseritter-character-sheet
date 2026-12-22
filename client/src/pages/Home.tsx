import { Link } from 'react-router-dom';

export function Home() {
  return (
    <main className="center-page">
      <h1 className="logo">Mausritter</h1>
      <p className="lead">Selecione seu papel nessa história?</p>
      <div className="role-buttons">
        <Link to="/mestre" className="btn primary big">
          Mestre
        </Link>
        <Link to="/jogador" className="btn primary big">
          Jogador
        </Link>
      </div>
    </main>
  );
}
