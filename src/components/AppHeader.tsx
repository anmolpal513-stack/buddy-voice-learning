import { Settings } from 'lucide-react';
import type { AppRoute, RuntimeMode } from '../types/app';

interface AppHeaderProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  runtimeMode: RuntimeMode;
  demoNotice?: string | null;
}

const DESKTOP_NAV_ITEMS: { route: AppRoute; label: string }[] = [
  { route: '/', label: 'Home' },
  { route: '/play', label: 'Play' },
  { route: '/progress', label: 'Progress' },
  { route: '/parent', label: 'Parent' },
];

export function AppHeader({
  currentRoute,
  onNavigate,
  runtimeMode,
  demoNotice = null,
}: AppHeaderProps) {
  const isHomeFamily =
    currentRoute === '/' ||
    currentRoute.startsWith('/chapter/') ||
    currentRoute === '/upload-notes' ||
    currentRoute === '/enter-topic';

  return (
    <header className="sticky top-0 z-30 bg-[#FAF7F0]/95 backdrop-blur-md border-b border-[#EAE4D7]">
      <div className="max-w-6xl mx-auto h-14 px-4 sm:px-6 flex items-center justify-between gap-6">
        {/* Zone 1: Clean single-line brand wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#241E38] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6E4CF2] rounded-lg"
        >
          LearnPlay <span className="text-[#6E4CF2]">AI</span>
        </a>

        {/* Zone 2: Desktop primary navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-[15px] font-bold"
        >
          {DESKTOP_NAV_ITEMS.map((item) => {
            const active =
              item.route === '/' ? isHomeFamily : currentRoute === item.route;
            return (
              <a
                key={item.route}
                href={item.route}
                aria-current={active ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.route);
                }}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6E4CF2] rounded-sm ${
                  active
                    ? 'text-[#5835D8] border-[#6E4CF2]'
                    : 'text-[#5C5574] border-transparent hover:text-[#241E38]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Visible Demo mode badge + Settings trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          {runtimeMode === 'demo' && (
            <span
              data-testid="demo-mode-badge"
              className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-[#FEF4D6] text-[#7A5200] border border-[#F2D170] whitespace-nowrap shrink-0"
            >
              Demo mode
            </span>
          )}

          <button
            type="button"
            onClick={() => onNavigate('/settings')}
            aria-label="Settings"
            aria-current={currentRoute === '/settings' ? 'page' : undefined}
            className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-2xl transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer ${
              currentRoute === '/settings'
                ? 'bg-[#6E4CF2] text-white'
                : 'bg-[#FFFDF9] text-[#241E38] border border-[#E6DFD0] hover:bg-[#EFEAFE] hover:text-[#5835D8]'
            }`}
          >
            <Settings className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {demoNotice && (
        <div
          role="status"
          data-testid="quota-demo-notice"
          className="bg-[#FEF9E7] border-t border-[#F2E0A0] px-4 py-1 text-center text-xs font-bold text-[#7A5200]"
        >
          {demoNotice}
        </div>
      )}
    </header>
  );
}

