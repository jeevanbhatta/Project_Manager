import { NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  Sun,
  CalendarDays,
  CalendarRange,
  BarChart3,
  Layers,
} from 'lucide-react';

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/today', icon: Sun, label: 'Today' },
  { path: '/weekly', icon: CalendarDays, label: 'This Week' },
  { path: '/monthly', icon: CalendarRange, label: 'Monthly' },
  { path: '/yearly', icon: BarChart3, label: 'Year in Review' },
];

export default function Sidebar() {
  const location = useLocation();

  return (
    <aside className="w-[240px] h-screen glass border-r border-apple-gray-5/60 flex flex-col py-6 px-3 shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-3 mb-8">
        <div className="w-8 h-8 rounded-apple bg-gradient-to-br from-apple-blue to-apple-indigo flex items-center justify-center">
          <Layers className="w-4.5 h-4.5 text-white" strokeWidth={2.5} size={18} />
        </div>
        <span className="font-semibold text-[15px] tracking-tight text-apple-text-primary">
          Projects
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-0.5">
        {navItems.map(({ path, icon: Icon, label }) => {
          const isActive = location.pathname === path;
          return (
            <NavLink
              key={path}
              to={path}
              className={`
                flex items-center gap-3 px-3 py-2 rounded-[10px] text-[13px] font-medium
                transition-all duration-150 ease-out group
                ${isActive
                  ? 'bg-apple-blue/10 text-apple-blue'
                  : 'text-apple-text-secondary hover:bg-black/[0.04] hover:text-apple-text-primary'
                }
              `}
            >
              <Icon
                size={18}
                strokeWidth={isActive ? 2.2 : 1.8}
                className={`transition-colors duration-150 ${
                  isActive ? 'text-apple-blue' : 'text-apple-text-tertiary group-hover:text-apple-text-secondary'
                }`}
              />
              {label}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="mt-auto px-3">
        <div className="text-[11px] text-apple-text-tertiary">
          Project Manager
        </div>
      </div>
    </aside>
  );
}
