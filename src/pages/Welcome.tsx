import { useWallet } from '../context/WalletContext';
import { Navigate } from 'react-router-dom';

export function Welcome() {
  const { isConnected, connect } = useWallet();

  if (isConnected) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex h-full flex-col items-center justify-center px-6 text-center animate-fadeIn relative">
      <div className="relative z-10 flex flex-col items-center max-w-sm">
        {/* Paint Splatter Logo */}
        <div className="w-24 h-24 mb-6 flex items-center justify-center transform -rotate-[10deg]">
           <svg viewBox="0 0 100 100" className="w-full h-full text-[var(--color-paint-3)] drop-shadow-[4px_4px_0_var(--color-paint-5)]" fill="currentColor">
              <path d="M40,10 C20,15 15,35 15,55 C15,80 35,90 55,90 C80,90 90,70 85,45 C80,20 60,5 40,10 Z M25,40 C30,30 45,25 55,30 C65,35 70,50 65,60 C60,70 45,75 35,70 C25,65 20,50 25,40 Z" />
           </svg>
           <span className="absolute text-5xl font-bold text-[var(--color-paint-6)] transform rotate-12">D</span>
        </div>
        
        <h1 className="text-6xl font-bold text-[var(--color-paint-1)] mb-4 transform -rotate-2 drop-shadow-[2px_3px_0_var(--color-paint-5)]">
          DotConnect
        </h1>
        <p className="text-2xl text-[var(--color-paint-3)] mb-8 transform rotate-1">
          Connect dots like a pro!
        </p>
        <div className="paper-box mb-10 transform -rotate-[1deg]">
          <p className="text-xl leading-tight">
            Draw the lines, beat the clock, and get your artwork minted on Base.
          </p>
        </div>

        <button
          onClick={connect}
          className="paint-button w-full max-w-[280px] py-4 text-2xl transform hover:scale-105"
        >
          Grab brush & Play
        </button>
      </div>
    </div>
  );
}
