import {
  Activity,
  BarChart3,
  Camera,
  Home,
  Settings,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { AppRoute, NavTab } from '../types/traffic';

interface BottomNavProps {
  activeRoute: AppRoute;
  onSelectTab: (tab: NavTab) => void;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'scanner', label: 'AI Scanner', icon: Camera },
  { id: 'simulator', label: 'Simulation', icon: Activity },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function BottomNav({ activeRoute, onSelectTab }: BottomNavProps) {
  const effectiveTab: NavTab =
    activeRoute === 'emergency' ||
    activeRoute === 'location' ||
    activeRoute === 'model-info' ||
    activeRoute === 'architecture'
      ? 'home'
      : activeRoute;

  return (
    <nav
      aria-label="Primary Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-800/90 bg-[#070B14]/92 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto grid max-w-4xl grid-cols-5 px-2 py-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = effectiveTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium transition-colors ${
                isActive
                  ? 'text-[#00D9FF]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="bottom-nav-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-x-2 top-0.5 bottom-0.5 rounded-xl bg-[#00D9FF]/10 border border-[#00D9FF]/25"
                />
              )}
              <Icon className="relative z-10 h-4 w-4 sm:h-5 sm:w-5" />
              <span className="relative z-10 truncate">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
