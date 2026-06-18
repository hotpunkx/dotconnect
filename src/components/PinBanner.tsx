import { useState } from 'react';
import { Pin, X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function PinBanner() {
  const [isOpen, setIsOpen] = useState(() => {
    return localStorage.getItem('pinBannerDismissed') !== 'true';
  });
  const [pinned, setPinned] = useState(false);

  const handleDismiss = () => {
    localStorage.setItem('pinBannerDismissed', 'true');
    setIsOpen(false);
  };

  const handlePinAction = () => {
    setPinned(true);
    setTimeout(() => {
      localStorage.setItem('pinBannerDismissed', 'true');
      setIsOpen(false);
    }, 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
          className="w-full px-4 pt-4 shrink-0"
        >
          <div className="bg-[var(--color-paint-3)] text-[var(--color-paint-6)] border-4 border-[var(--color-paint-6)] rounded-lg shadow-[4px_4px_0_var(--color-paint-6)] p-3 relative flex items-center justify-between gap-3 transform -rotate-[1deg]">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[var(--color-paint-6)] text-[var(--color-paint-3)] rounded-full animate-bounce">
                <Pin size={20} className="transform rotate-45" />
              </div>
              <div>
                <h4 className="font-black text-lg leading-tight">Pin DotConnect on Base!</h4>
                <p className="text-sm font-bold opacity-80 leading-none">
                  Pin this app in your Base App / Coinbase Wallet browser for fast load times and instant play.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handlePinAction}
                className="bg-[var(--color-paint-6)] text-[var(--color-paint-1)] hover:bg-[var(--color-paint-5)] transition-all font-black text-sm px-3 py-1.5 rounded border-2 border-[var(--color-paint-6)] shadow-[2px_2px_0_var(--color-paint-6)] flex items-center gap-1 active:translate-y-0.5 active:shadow-none"
              >
                {pinned ? (
                  <>
                    <Check size={14} /> Pinned!
                  </>
                ) : (
                  'Pin App'
                )}
              </button>
              <button
                onClick={handleDismiss}
                className="text-[var(--color-paint-6)] hover:text-red-700 p-1 transition-colors"
                aria-label="Dismiss"
              >
                <X size={20} />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
