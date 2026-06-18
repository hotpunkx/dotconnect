import { useWallet } from '../context/WalletContext';
import { LogOut, RefreshCw } from 'lucide-react';

export function TopBar({ title }: { title: string }) {
  const {
    address,
    isConnected,
    isConnecting,
    isBaseMainnet,
    isSandbox,
    connect,
    disconnect,
    switchToBaseMainnet
  } = useWallet();

  const truncatedAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : '';

  return (
    <header className="absolute left-0 right-0 top-0 z-40 flex h-16 items-center justify-between px-4 bg-[var(--color-paint-6)] border-b-4 border-[var(--color-paint-5)] shadow-md shrink-0">
      <h1 className="text-3xl font-bold text-[var(--color-paint-3)] transform -rotate-[2deg]">{title}</h1>

      <div className="flex items-center gap-2">
        {isConnected ? (
          <>
            {/* Network Indicator / Switcher */}
            {!isBaseMainnet && !isSandbox ? (
              <button
                onClick={switchToBaseMainnet}
                className="bg-red-600 text-white font-bold text-sm px-2.5 py-1 rounded-sm border-2 border-white animate-pulse flex items-center gap-1 shadow-sm"
                title="Wrong Network! Click to switch to Base Mainnet"
              >
                <RefreshCw size={14} className="animate-spin" style={{ animationDuration: '3s' }} />
                <span>Base</span>
              </button>
            ) : (
              <span
                className={`text-xs font-black px-2 py-0.5 rounded border-2 ${
                  isSandbox
                    ? 'bg-amber-500 text-black border-black'
                    : 'bg-blue-600 text-white border-blue-900'
                }`}
              >
                {isSandbox ? 'Sandbox' : 'Base'}
              </span>
            )}

            {/* Wallet Info & Disconnect */}
            <div className="flex items-center gap-1">
              <div 
                className="chalk-box px-3 py-1 font-bold text-[var(--color-paint-2)] transform rotate-[1deg] text-base flex items-center gap-1"
                title={`Connected address: ${address}`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-green-400 inline-block mr-1"></span>
                {truncatedAddress}
              </div>
              
              <button
                onClick={disconnect}
                className="p-1.5 text-red-400 hover:text-red-500 hover:scale-105 transition-all"
                title="Disconnect Wallet"
              >
                <LogOut size={18} />
              </button>
            </div>
          </>
        ) : (
          <button
            onClick={connect}
            disabled={isConnecting}
            className="paint-button text-base px-3 py-1.5 transform hover:scale-105"
          >
            {isConnecting ? 'Connecting...' : 'Connect Wallet'}
          </button>
        )}
      </div>
    </header>
  );
}
