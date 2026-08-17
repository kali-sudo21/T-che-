import React from 'react';
import { 
  LayoutDashboard, CheckSquare, Watch, Layers, 
  Compass, BarChart3, Smartphone, Sparkles, Crown 
} from 'lucide-react';

export type TabType = 'dashboard' | 'tasks' | 'timer' | 'projects' | 'widgets' | 'stats';

interface NavigationProps {
  currentTab: TabType;
  onSelectTab: (tab: TabType) => void;
  onOpenApkModal: () => void;
  pendingTasksCount: number;
}

export const Navigation: React.FC<NavigationProps> = ({
  currentTab,
  onSelectTab,
  onOpenApkModal,
  pendingTasksCount,
}) => {
  const navItems: { id: TabType; label: string; icon: React.FC<{ className?: string }>; badge?: number }[] = [
    { id: 'dashboard', label: 'Accueil', icon: LayoutDashboard },
    { id: 'tasks', label: 'Tâches P1-P3', icon: CheckSquare, badge: pendingTasksCount },
    { id: 'timer', label: 'Minuteur', icon: Watch },
    { id: 'projects', label: 'Projets', icon: Layers },
    { id: 'widgets', label: 'Widgets', icon: Compass },
    { id: 'stats', label: 'Stats', icon: BarChart3 },
  ];

  return (
    <>
      {/* DESKTOP / TABLET TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 bg-stone-950/85 backdrop-blur-md border-b border-stone-800/80 px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo & Brand Name */}
          <div 
            onClick={() => onSelectTab('dashboard')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-600 border border-amber-400/50 flex items-center justify-center text-stone-950 shadow-md shadow-amber-500/20 group-hover:scale-105 transition-all">
              <Crown className="w-5 h-5 fill-current" />
            </div>
            <div>
              <div className="text-base font-cinzel font-black tracking-wider text-stone-100 flex items-center gap-1.5">
                <span>𝕊𝕎 𝔽𝕠𝕔𝕦𝕤</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-sans font-bold">
                  PRO
                </span>
              </div>
              <p className="text-[10px] text-stone-400 -mt-0.5 font-medium">Smart Work Focus • Haute Horlogerie</p>
            </div>
          </div>

          {/* Desktop Nav links */}
          <nav className="hidden md:flex items-center gap-1 bg-stone-900/80 p-1 rounded-2xl border border-stone-800">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all relative ${
                    isActive
                      ? 'bg-amber-500 text-stone-950 shadow-md shadow-amber-500/25'
                      : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono-luxury font-bold ${
                      isActive ? 'bg-stone-950 text-amber-300' : 'bg-rose-500 text-white'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action: APK Android Modal */}
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenApkModal}
              id="btn-nav-apk"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500/15 to-amber-600/15 border border-amber-500/40 text-amber-300 hover:bg-amber-500 hover:text-stone-950 text-xs font-bold transition-all shadow-sm"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">APK Android</span>
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE BOTTOM NAVIGATION DOCK (Native Android App feel) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-stone-950/95 backdrop-blur-lg border-t border-stone-800/80 px-2 py-2 safe-area-pb">
        <div className="grid grid-cols-6 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-all relative ${
                  isActive ? 'text-amber-400 bg-amber-500/10' : 'text-stone-500 hover:text-stone-300'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-semibold mt-0.5 tracking-tight truncate max-w-full">
                  {item.label.split(' ')[0]}
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute top-1 right-2 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
};
