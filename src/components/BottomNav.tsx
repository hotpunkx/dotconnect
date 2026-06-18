import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, User, BarChart2, Settings } from 'lucide-react';

export function BottomNav() {
  return (
    <nav className="absolute bottom-0 left-0 right-0 z-50 flex items-center justify-around border-t-4 border-[var(--color-paint-5)] bg-[var(--color-paint-6)] pb-2 pt-2">
      <NavItem to="/" icon={<Home size={28} />} label="Home" rotate="-2deg" />
      <NavItem to="/report" icon={<BarChart2 size={28} />} label="Scores" rotate="1deg" />
      <NavItem to="/profile" icon={<User size={28} />} label="Me" rotate="-1deg" />
      <NavItem to="/settings" icon={<Settings size={28} />} label="Settings" rotate="3deg" />
    </nav>
  );
}

function NavItem({ to, icon, label, rotate }: { to: string; icon: React.ReactNode; label: string; rotate: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex min-h-[50px] flex-col items-center justify-center p-2 transition-transform text-lg ${
          isActive ? 'text-[var(--color-paint-3)] scale-110 font-bold' : 'text-[var(--color-paint-2)] hover:text-[var(--color-paint-1)]'
        }`
      }
      style={{ transform: `rotate(${rotate})` }}
    >
      {({ isActive }) => (
        <>
          <div className="relative">
            {icon}
            {isActive && (
              <span className="absolute -bottom-[2px] left-1/2 h-[4px] w-8 -translate-x-1/2 bg-[var(--color-paint-3)] rounded-full" />
            )}
          </div>
          <span className="mt-1 leading-none">{label}</span>
        </>
      )}
    </NavLink>
  );
}
