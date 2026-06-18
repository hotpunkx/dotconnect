import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  rotate?: string;
}

export function StatCard({ title, value, icon: Icon, trend, rotate = '0deg' }: StatCardProps) {
  return (
    <div 
      className="chalk-box p-4 animate-fadeIn flex flex-col justify-between"
      style={{ transform: `rotate(${rotate})` }}
    >
      <div className="flex items-start justify-between">
        <h3 className="text-[1.1rem] leading-tight text-[var(--color-paint-2)]">{title}</h3>
        <Icon className="h-6 w-6 text-[var(--color-paint-3)] opacity-80" strokeWidth={2.5} />
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-3xl font-bold text-[var(--color-paint-1)]">{value}</span>
        {trend && <span className="text-lg text-[var(--color-paint-3)]">({trend})</span>}
      </div>
    </div>
  );
}
