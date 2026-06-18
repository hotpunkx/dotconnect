import { useState } from 'react';
import { TopBar } from '../components/TopBar';
import { DisconnectModal } from '../components/DisconnectModal';
import { useWallet } from '../context/WalletContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useNavigate } from 'react-router-dom';

export function Settings() {
  const { disconnect } = useWallet();
  const navigate = useNavigate();
  
  const [notifications, setNotifications] = useLocalStorage('settings_notifications', true);
  const [showBalance, setShowBalance] = useLocalStorage('settings_showBalance', false);
  const [network, setNetwork] = useLocalStorage('settings_network', 'Base Mainnet');
  
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleDisconnect = () => {
    disconnect();
    setIsModalOpen(false);
    navigate('/');
  };

  return (
    <div className="h-full w-full pb-20 pt-16 flex flex-col overflow-hidden">
      <TopBar title="Locker Rules" />
      <main className="flex-1 p-4 w-full flex flex-col justify-start animate-fadeIn overflow-y-auto no-scrollbar pb-10">
        <div className="space-y-8">
          <section className="transform -rotate-1">
            <h3 className="text-2xl font-bold text-[var(--color-paint-3)] mb-2 px-1 tracking-wider">Preferences</h3>
            <div className="paper-box space-y-4 !p-4 !bg-[#FFFDEE]">
              <div className="flex items-center justify-between border-b-2 border-dashed border-[var(--color-paint-2)] pb-4">
                <span className="text-2xl font-bold text-[var(--color-paint-6)]">Loud Bell (Notifs)</span>
                <Toggle isChecked={notifications} onChange={() => setNotifications(!notifications)} />
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-2xl font-bold text-[var(--color-paint-6)]">Show Lunch Money</span>
                <Toggle isChecked={showBalance} onChange={() => setShowBalance(!showBalance)} />
              </div>
            </div>
          </section>

          <section className="transform rotate-1">
            <h3 className="text-2xl font-bold text-[var(--color-paint-3)] mb-2 px-1 tracking-wider">School District</h3>
            <div className="chalk-box p-3 flex gap-3">
              <button 
                onClick={() => setNetwork('Base Mainnet')}
                className={`flex-1 py-3 text-xl font-bold rounded-xl transition-colors border-2 ${
                  network === 'Base Mainnet' ? 'bg-[var(--color-paint-3)] text-[var(--color-paint-6)] border-[var(--color-paint-6)] shadow-[2px_2px_0_var(--color-paint-6)]' : 'bg-transparent text-[var(--color-paint-2)] border-transparent hover:border-[var(--color-paint-4)]'
                }`}
              >
                Base Mainnet
              </button>
              <button 
                onClick={() => setNetwork('Base Sepolia')}
                className={`flex-1 py-3 text-xl font-bold rounded-xl transition-colors border-2 ${
                  network === 'Base Sepolia' ? 'bg-[var(--color-paint-3)] text-[var(--color-paint-6)] border-[var(--color-paint-6)] shadow-[2px_2px_0_var(--color-paint-6)]' : 'bg-transparent text-[var(--color-paint-2)] border-transparent hover:border-[var(--color-paint-4)]'
                }`}
              >
                Base Sepolia
              </button>
            </div>
          </section>

          <section className="pt-6">
            <button 
              onClick={() => setIsModalOpen(true)}
              className="paint-button-secondary w-full py-4 text-2xl !bg-[#fca5a5] hover:!bg-[#ef4444] transform hover:scale-105"
            >
              Leave School (Disconnect)
            </button>
          </section>

          <div className="text-center pt-8 pb-4 transform -rotate-2">
            <p className="text-lg text-[var(--color-paint-2)] font-bold tracking-wide">
              v1.0.0 | <span className="text-[var(--color-paint-3)]">Painted on Base</span>
            </p>
          </div>
        </div>
      </main>

      <DisconnectModal 
        isOpen={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onConfirm={handleDisconnect}
      />
    </div>
  );
}

function Toggle({ isChecked, onChange }: { isChecked: boolean, onChange: () => void }) {
  return (
    <button 
      onClick={onChange}
      className={`relative inline-flex h-8 w-16 items-center rounded-full transition-colors border-2 border-[var(--color-paint-6)] ${
        isChecked ? 'bg-[var(--color-paint-3)]' : 'bg-[var(--color-paint-2)]'
      }`}
    >
      <span className="sr-only">Toggle</span>
      <span 
        className={`inline-block h-6 w-6 transform rounded-full border-2 border-[var(--color-paint-6)] bg-[var(--color-paint-6)] transition-transform ${
          isChecked ? 'translate-x-8' : 'translate-x-1'
        }`}
      />
    </button>
  )
}
