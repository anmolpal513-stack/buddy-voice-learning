import { Gamepad2, Home, ShieldCheck, Trophy } from 'lucide-react';
import type { ComponentType } from 'react';
import type { AppRoute } from '../types/app';

interface BottomNavProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

interface NavTab {
  route: AppRoute;
  label: string;
  Icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

const NAV_TABS: NavTab[] = [
  { route: '/', label: 'Home', Icon: Home },
  { route: '/play', label: 'Play', Icon: Gamepad2 },
  { route: '/progress', label: 'Progress', Icon: Trophy },
  { route: '/parent', label: 'Parent', Icon: ShieldCheck },
];

export function BottomNav({ currentRoute, onNavigate }: BottomNavProps) {
  const isHomeFamily =
    currentRoute === '/' ||
    currentRoute.startsWith('/chapter/') ||
    currentRoute === '/upload-notes' ||
    currentRoute === '/enter-topic';

  return (
    <nav
      aria-label="Bottom navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[#FFFDF9]/95 backdrop-blur-md border-t border-[#EAE4D7] shadow-[0_-8px_24px_rgba(36,30,56,0.06)]"
    >
      <div className="h-full max-w-lg mx-auto grid grid-cols-4 items-center px-2">
        {NAV_TABS.map(({ route, label, Icon }) => {
          const active = route === '/' ? isHomeFamily : currentRoute === route;
          return (
            <button
              key={route}
              type="button"
              onClick={() => onNavigate(route)}
              aria-current={active ? 'page' : undefined}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer ${
                active
                  ? 'text-[#5835D8] bg-[#EFEAFE]/70'
                  : 'text-[#5C5574] hover:text-[#241E38]'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden={true} />
              <span className="text-[11px] font-bold leading-none whitespace-nowrap">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
