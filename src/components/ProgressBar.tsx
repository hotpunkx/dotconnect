import { useEffect, useState } from 'react';

interface ProgressBarProps {
  percent: number;
  label?: string;
}

export function ProgressBar({ percent, label }: ProgressBarProps) {
  const [fill, setFill] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFill(Math.min(100, Math.max(0, percent)));
    }, 50);
    return () => clearTimeout(timer);
  }, [percent]);

  return (
    <div className="w-full">
      {label && (
        <div className="mb-1 flex justify-between text-lg font-bold text-[var(--color-paint-4)]">
          <span>{label}</span>
          <span>{Math.round(percent)}%</span>
        </div>
      )}
      <div className="h-4 w-full overflow-hidden rounded-full border-2 border-[var(--color-paint-6)] bg-[var(--color-paint-2)]">
        <div
          className="h-full bg-[var(--color-paint-3)] transition-all duration-700 ease-out border-r-2 border-[var(--color-paint-6)]"
          style={{ width: `${fill}%` }}
        />
      </div>
    </div>
  );
}
