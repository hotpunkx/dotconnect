interface DisconnectModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DisconnectModal({ isOpen, onConfirm, onCancel }: DisconnectModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--color-paint-6)]/80 backdrop-blur-sm animate-fadeIn p-4">
      <div className="absolute inset-0" onClick={onCancel} />
      <div className="relative w-full max-w-sm paper-box transform rotate-2">
        <h3 className="mb-4 text-3xl font-black text-[var(--color-paint-6)] text-center transform -rotate-2">Ditch class?</h3>
        <p className="mb-8 text-xl text-[var(--color-paint-5)] text-center leading-tight">
          You'll need a hall pass (reconnect) to get back to painting!
        </p>
        <div className="flex flex-col gap-4">
          <button
            onClick={onConfirm}
            className="paint-button-secondary py-3 text-2xl !bg-[#fca5a5] hover:!bg-[#ef4444]"
          >
            Yep, skip class
          </button>
          <button
            onClick={onCancel}
            className="paint-button py-3 text-2xl"
          >
            No, stay in art room
          </button>
        </div>
      </div>
    </div>
  );
}
