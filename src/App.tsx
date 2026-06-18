import { Routes, Route, Navigate } from 'react-router-dom';
import { useWallet } from './context/WalletContext';
import { BottomNav } from './components/BottomNav';

import { Home } from './pages/Home';
import { Report } from './pages/Report';
import { Profile } from './pages/Profile';
import { Settings } from './pages/Settings';
import { Welcome } from './pages/Welcome';

export default function App() {
  const { isConnected } = useWallet();

  return (
    <div className="fixed inset-0 overflow-hidden chalkboard text-[var(--color-paint-1)] selection:bg-[var(--color-paint-3)] selection:text-[var(--color-paint-6)] font-school flex justify-center items-center md:py-4">
      <div className="w-full h-full md:max-h-[850px] max-w-md relative flex flex-col overflow-hidden bg-[var(--color-paint-6)] shadow-none md:shadow-[0_0_50px_rgba(0,0,0,0.5)] md:border-4 md:border-[var(--color-paint-5)] md:rounded-[2rem]">
        <div className="flex-1 overflow-hidden relative">
          <Routes>
            <Route path="/welcome" element={<Welcome />} />
            <Route path="/" element={isConnected ? <Home /> : <Navigate to="/welcome" replace />} />
            <Route path="/report" element={isConnected ? <Report /> : <Navigate to="/welcome" replace />} />
            <Route path="/profile" element={isConnected ? <Profile /> : <Navigate to="/welcome" replace />} />
            <Route path="/settings" element={isConnected ? <Settings /> : <Navigate to="/welcome" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        {isConnected && <BottomNav />}
      </div>
    </div>
  );
}
