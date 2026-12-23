import { Navigate, Route, Routes } from 'react-router-dom';
import { CreateSession } from './pages/CreateSession';
import { Home } from './pages/Home';
import { Lobby } from './pages/Lobby';
import { PlayerRoom } from './pages/PlayerRoom';
import { GmLayout } from './pages/gm/GmLayout';
import { Npcs } from './pages/gm/Npcs';
import { BattleTracker } from './pages/gm/Placeholder';
import { Players } from './pages/gm/Players';
import { Tables } from './pages/gm/Tables';
import { Shield } from './pages/gm/shield/Shield';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/mestre" element={<CreateSession />} />
      <Route path="/mestre/:roomId" element={<GmLayout />}>
        <Route index element={<Navigate to="jogadores" replace />} />
        <Route path="escudo" element={<Shield />} />
        <Route path="combate" element={<BattleTracker />} />
        <Route path="npcs" element={<Npcs />} />
        <Route path="tabelas" element={<Tables />} />
        <Route path="jogadores" element={<Players />} />
      </Route>
      <Route path="/jogador" element={<Lobby />} />
      <Route path="/sala/:roomId" element={<PlayerRoom />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
