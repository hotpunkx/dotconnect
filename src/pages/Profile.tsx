import { useState } from 'react';
import { TopBar } from '../components/TopBar';
import { useWallet } from '../context/WalletContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Copy, Check, Clock } from 'lucide-react';

export function Profile() {
  const { address } = useWallet();
  const [username, setUsername] = useLocalStorage('username', 'Artist');
  const [history] = useLocalStorage<any[]>('gameHistory', []);
  const [copied, setCopied] = useState(false);

  // Stats
  const bestScore = history.length > 0 ? Math.max(...history.map(h => h.score)) : 0;
  const recentActivity = history.slice(0, 3);

  const handleCopy = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="h-full w-full pb-20 pt-16 flex flex-col overflow-hidden">
      <TopBar title="My Binder" />
      <main className="flex-1 p-4 w-full flex flex-col animate-fadeIn overflow-y-auto no-scrollbar pb-10 items-center justify-start">
        <div className="w-full max-w-full">
        <div className="flex flex-col items-center paper-box mb-8 shadow-md transform rotate-1">
          <div 
            className="w-28 h-28 rounded-full shadow-lg mb-4 border-4 border-[var(--color-paint-6)] bg-[var(--color-paint-3)] flex items-center justify-center relative overflow-hidden"
          >
             <span className="text-6xl text-[var(--color-paint-6)]">🎨</span>
          </div>
          
          <input 
            type="text" 
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="bg-transparent text-center text-4xl font-bold text-[var(--color-paint-6)] outline-none border-b-4 border-transparent hover:border-[var(--color-paint-2)] focus:border-[var(--color-paint-4)] transition-colors mb-2 border-dashed"
          />

          {address && (
            <button 
              onClick={handleCopy}
              className="flex items-center gap-2 px-3 py-1.5 rounded bg-[var(--color-paint-2)] hover:bg-[var(--color-paint-3)] border-2 border-[var(--color-paint-6)] transition-colors text-lg font-bold text-[var(--color-paint-6)] shadow-[2px_2px_0_var(--color-paint-6)] active:translate-y-[2px] active:translate-x-[2px] active:shadow-none"
            >
              {address.slice(0, 6)}...{address.slice(-4)}
              {copied ? <Check size={20} className="text-green-700" /> : <Copy size={20} />}
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3 mb-8">
          <div className="chalk-box p-3 text-center flex flex-col items-center transform -rotate-2">
            <span className="text-lg text-[var(--color-paint-2)] mb-1 leading-none">Class of</span>
            <span className="text-xl font-bold text-[var(--color-paint-1)]">2023</span>
          </div>
          <div className="chalk-box p-3 text-center flex flex-col items-center transform rotate-1 bg-[var(--color-paint-3)] !border-[var(--color-paint-6)] text-[var(--color-paint-6)]">
            <span className="text-lg text-[var(--color-paint-5)] mb-1 leading-none font-bold">Level</span>
            <span className="text-2xl font-black">Pro</span>
          </div>
          <div className="chalk-box p-3 text-center flex flex-col items-center transform rotate-2">
            <span className="text-lg text-[var(--color-paint-2)] mb-1 leading-none">Best Grade</span>
            <span className="text-2xl font-bold text-[var(--color-paint-3)]">{bestScore || '-'}</span>
          </div>
        </div>

        <h3 className="text-2xl font-bold text-[var(--color-paint-1)] mb-4 transform -rotate-1">Recent Masterpieces</h3>
        <div className="space-y-4">
          {recentActivity.length === 0 ? (
            <div className="text-xl text-[var(--color-paint-2)] px-1 transform rotate-1">No paintings yet.</div>
          ) : (
            recentActivity.map((item: any, i: number) => (
              <div key={i} className={`flex gap-4 items-center paper-box !p-3 ${i % 2 === 0 ? 'transform rotate-[1deg]' : 'transform -rotate-[1deg]'}`}>
                <div className="w-12 h-12 rounded-full border-2 border-[var(--color-paint-6)] bg-[var(--color-paint-2)] flex items-center justify-center text-[var(--color-paint-6)] flex-shrink-0">
                  <Clock size={24} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xl font-black text-[var(--color-paint-6)] truncate leading-none mb-1">Minted on Base</p>
                  <p className="text-lg text-[var(--color-paint-5)] leading-tight">{item.difficulty} • {item.finalTime.toFixed(1)}s</p>
                </div>
                <div className="text-xl font-black text-[var(--color-paint-1)] bg-[var(--color-paint-6)] border-2 border-[var(--color-paint-6)] px-2 py-1 rounded transform rotate-3 shadow-[2px_2px_0_var(--color-paint-3)]">
                  {item.score} pt
                </div>
              </div>
            ))
          )}
        </div>
        </div>
      </main>
    </div>
  );
}
