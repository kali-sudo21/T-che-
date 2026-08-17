import React from 'react';
import { 
  Play, Sparkles, Clock, CheckCircle2, Flame, Layers, 
  Moon, Zap, Shield, ArrowRight, Compass, Heart, Footprints, 
  Crown, Smartphone
} from 'lucide-react';
import { Task, Project, DailyStats, StepTrackerData, Habit, WatchModel, WatchBackgroundTheme } from '../types';
import { WatchFace } from './WatchFace';
import { getAdaptiveModeDetails } from '../utils/pomodoroEngine';

interface DashboardProps {
  tasks: Task[];
  projects: Project[];
  stats: DailyStats[];
  stepData: StepTrackerData;
  habits: Habit[];
  watchModel: WatchModel;
  watchTheme: WatchBackgroundTheme;
  onOpenTimer: (task?: Task) => void;
  onOpenTaskManager: () => void;
  onOpenProjects: () => void;
  onOpenWidgets: () => void;
  onOpenApkModal: () => void;
  onToggleTaskStatus: (taskId: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  tasks,
  projects,
  stats,
  stepData,
  habits,
  watchModel,
  watchTheme,
  onOpenTimer,
  onOpenTaskManager,
  onOpenProjects,
  onOpenWidgets,
  onOpenApkModal,
  onToggleTaskStatus,
}) => {
  const pendingTasks = tasks.filter((t) => t.status !== 'completed');
  const p1Tasks = pendingTasks.filter((t) => t.priority === 1);
  const p2Tasks = pendingTasks.filter((t) => t.priority === 2);
  const nextTopTask = p1Tasks[0] || pendingTasks[0];

  const todayStats = stats[stats.length - 1] || { focusMinutes: 165, completedTasksCount: 3 };

  return (
    <div className="space-y-6" id="section-dashboard">
      {/* 1. HERO BANNER: HAUTE HORLOGERIE CHRONOMETER SPOTLIGHT */}
      <div className="p-6 sm:p-8 rounded-3xl bg-stone-900/90 border border-amber-500/30 relative overflow-hidden shadow-2xl">
        {/* Background glow & decorative watermark */}
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row items-center justify-between gap-8 relative z-10">
          <div className="space-y-3 text-center lg:text-left max-w-lg">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold font-cinzel">
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              <span>ROLEX HAUTE HORLOGERIE CHRONOMETER</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-cinzel font-black tracking-wide text-stone-100">
              𝕊𝕎 𝔽𝕠𝕔𝕦𝕤
            </h1>

            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
              Moteur Pomodoro adaptatif avec détection automatique : Sommeil continu 7h (420m), Smart 45m (20+5+20) et sprints de concentration pure.
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
              <button
                onClick={() => onOpenTimer(nextTopTask)}
                id="btn-hero-launch-timer"
                className="flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 text-stone-950 font-bold text-sm shadow-xl shadow-amber-500/25 hover:scale-105 active:scale-95 transition-all"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Lancer la Focus Totale</span>
              </button>

              <button
                onClick={onOpenApkModal}
                className="flex items-center gap-1.5 px-4 py-3 rounded-full bg-stone-950/80 border border-stone-700 hover:border-amber-500/50 text-stone-300 hover:text-amber-300 text-xs font-semibold transition-all"
              >
                <Smartphone className="w-4 h-4" />
                <span>Installer APK Android</span>
              </button>
            </div>
          </div>

          {/* Interactive Rolex Watch Mini Preview */}
          <div 
            onClick={() => onOpenTimer(nextTopTask)}
            className="cursor-pointer group flex flex-col items-center transform transition-transform hover:scale-105"
            title="Cliquez pour ouvrir le mode plein écran"
          >
            <div className="relative">
              <WatchFace
                model={watchModel}
                theme={watchTheme}
                remainingSeconds={1500}
                totalDurationSeconds={1500}
                phase="focus"
                isRunning={false}
                size={230}
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-[2px]">
                <div className="p-3 rounded-full bg-amber-500 text-stone-950 font-bold shadow-lg">
                  <Play className="w-6 h-6 fill-current" />
                </div>
              </div>
            </div>
            <span className="text-[11px] font-cinzel font-semibold text-amber-400/80 mt-2">
              Afficher en plein écran ↗
            </span>
          </div>
        </div>
      </div>

      {/* 2. THREE QUICK KPI METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Metric 1 */}
        <div className="p-4 rounded-2xl bg-stone-900/80 border border-stone-800 flex items-center justify-between">
          <div>
            <span className="text-xs text-stone-400 block font-medium">Focus Quotidien</span>
            <div className="text-2xl font-bold font-mono-luxury text-stone-100 mt-0.5">
              {todayStats.focusMinutes} min
            </div>
            <span className="text-[10px] text-amber-400 font-semibold">Objectif : 240 min</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="p-4 rounded-2xl bg-stone-900/80 border border-stone-800 flex items-center justify-between">
          <div>
            <span className="text-xs text-stone-400 block font-medium">Podomètre Aujourd'hui</span>
            <div className="text-2xl font-bold font-mono-luxury text-stone-100 mt-0.5">
              {stepData.steps.toLocaleString()} pas
            </div>
            <span className="text-[10px] text-emerald-400 font-semibold">{stepData.distanceKm} km parcourus</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Footprints className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="p-4 rounded-2xl bg-stone-900/80 border border-stone-800 flex items-center justify-between">
          <div>
            <span className="text-xs text-stone-400 block font-medium">Tâches en Attente</span>
            <div className="text-2xl font-bold font-mono-luxury text-stone-100 mt-0.5">
              {pendingTasks.length} {pendingTasks.length > 1 ? 'tâches' : 'tâche'}
            </div>
            <span className="text-[10px] text-rose-400 font-semibold">{p1Tasks.length} Vitales (P1)</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 3. PRIORITY 1 & NEXT UP SPOTLIGHT */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* P1 Focus Task Card */}
        <div className="p-5 rounded-2xl bg-rose-950/20 border border-rose-500/30 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-xs font-bold border border-rose-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />
                Priorité 1 • Tâche Suivante
              </span>
              <button
                onClick={onOpenTaskManager}
                className="text-xs text-rose-300/80 hover:text-rose-200 flex items-center gap-1 font-semibold"
              >
                <span>Voir tout</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {nextTopTask ? (
              <div className="mt-3 space-y-2">
                <h3 className="text-lg font-bold text-stone-100">{nextTopTask.title}</h3>
                {nextTopTask.description && (
                  <p className="text-xs text-stone-300/80 line-clamp-2">{nextTopTask.description}</p>
                )}
                <div className="flex items-center gap-2 pt-1 text-xs">
                  <span className="px-2 py-0.5 rounded bg-stone-900 text-stone-300 border border-stone-800">
                    ⏱️ {nextTopTask.durationMinutes} min
                  </span>
                  {nextTopTask.scheduledStartTime && (
                    <span className="px-2 py-0.5 rounded bg-stone-900 text-stone-300 border border-stone-800">
                      📅 {nextTopTask.scheduledStartTime}
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-semibold border border-rose-500/30">
                    {nextTopTask.pomodoroMode === 'sleep' ? '😴 Sommeil 7h' : 
                     nextTopTask.pomodoroMode === '45min' ? '⚡ Smart 45m' : '🎯 Sprint direct'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-stone-400">
                Aucune tâche Priorité 1 en cours. Tout est sous contrôle !
              </div>
            )}
          </div>

          {nextTopTask && (
            <button
              onClick={() => onOpenTimer(nextTopTask)}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-400 hover:to-rose-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-rose-500/20 transition-all active:scale-98"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Démarrer cette tâche sur le Chronomètre</span>
            </button>
          )}
        </div>

        {/* Projects Overview */}
        <div className="p-5 rounded-2xl bg-stone-900/80 border border-stone-800 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 text-xs font-bold border border-amber-500/30 font-cinzel">
              <Layers className="w-3.5 h-3.5" />
              Projets Stratégiques
            </span>
            <button
              onClick={onOpenProjects}
              className="text-xs text-amber-400/80 hover:text-amber-300 flex items-center gap-1 font-semibold"
            >
              <span>Gérer</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {projects.slice(0, 3).map((p) => {
              const projectTasks = tasks.filter((t) => t.projectId === p.id);
              const completed = projectTasks.filter((t) => t.status === 'completed').length;
              const pct = projectTasks.length > 0 ? Math.round((completed / projectTasks.length) * 100) : 0;

              return (
                <div key={p.id} className="p-3 rounded-xl bg-stone-950 border border-stone-800/80 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-stone-200">{p.name}</span>
                    <span className="text-stone-400">{completed}/{projectTasks.length} ({pct}%)</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-stone-900 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: p.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={onOpenProjects}
            className="w-full py-2 rounded-xl bg-stone-950 border border-stone-800 hover:border-amber-500/40 text-stone-300 hover:text-amber-300 text-xs font-semibold flex items-center justify-center gap-1 transition-all"
          >
            <span>Voir tous les projets</span>
          </button>
        </div>
      </div>
    </div>
  );
};
