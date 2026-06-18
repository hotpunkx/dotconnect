import { useState } from 'react';
import { TopBar } from '../components/TopBar';
import { StatCard } from '../components/StatCard';
import { DotConnectGame } from '../components/DotConnectGame';
import { PinBanner } from '../components/PinBanner';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Trophy, Clock, Target, Globe } from 'lucide-react';

export function Home() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [history] = useLocalStorage<any[]>('gameHistory', []);

  const totalMints = history.length;
  const bestTime = history.length > 0 ? Math.min(...history.map(h => h.finalTime)) : 0;
  const leastWrong = history.length > 0 ? Math.min(...history.map(h => h.wrongTaps)) : 0;

  return (
    <div className="h-full w-full pb-20 pt-16 flex flex-col overflow-hidden">
      <TopBar title="My Desk" />
      {!isPlaying && <PinBanner />}
      <main className={`flex-1 p-4 w-full h-full flex flex-col justify-start animate-fadeIn no-scrollbar ${isPlaying ? 'overflow-hidden' : 'overflow-y-auto'}`}>
        {isPlaying ? (
           <div className="animate-fadeIn h-full flex flex-col">
             <button 
               onClick={() => setIsPlaying(false)} 
               className="mb-2 shrink-0 inline-flex items-center text-xl font-bold text-[var(--color-paint-3)] transition-transform hover:-translate-x-1"
             >
               &larr; Back to Desk
             </button>
             <DotConnectGame />
           </div>
        ) : (
          <div className="animate-fadeIn">
            <div className="mb-6 paper-box transform rotate-1">
              <h2 className="text-3xl font-bold text-[var(--color-paint-6)] mb-1">Welcome class!</h2>
              <p className="text-xl text-[var(--color-paint-6)]">Ready to paint your best dots?</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-10 px-2 py-3">
              <StatCard title="Total Canvas" value={totalMints} icon={Trophy} rotate="-2deg" />
              <StatCard title="Fastest Art" value={bestTime > 0 ? `${bestTime.toFixed(1)}s` : '-'} icon={Clock} rotate="1deg" />
              <StatCard title="Least Mess" value={history.length > 0 ? leastWrong : '-'} icon={Target} rotate="2deg" />
              <StatCard title="School Rank" value="#420" icon={Globe} trend="Top 15%" rotate="-1deg" />
            </div>
            
            <button
              onClick={() => setIsPlaying(true)}
              className="paint-button w-full text-2xl py-4 flex items-center justify-center gap-2 transform hover:scale-105"
            >
              Start Drawing! 🖍️
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
