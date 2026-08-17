import React from 'react';
import { 
  BarChart3, TrendingUp, CheckCircle2, Flame, Award, 
  Download, Upload, Clock, Target, Calendar 
} from 'lucide-react';
import { DailyStats, Task, Project } from '../types';

interface WeeklyStatsProps {
  stats: DailyStats[];
  tasks: Task[];
  projects: Project[];
  onImportData?: (jsonData: string) => void;
}

export const WeeklyStats: React.FC<WeeklyStatsProps> = ({
  stats,
  tasks,
  projects,
  onImportData,
}) => {
  // Compute weekly aggregates
  const totalWeeklyFocusMinutes = stats.reduce((acc, s) => acc + s.focusMinutes, 0);
  const totalWeeklyFocusHours = (totalWeeklyFocusMinutes / 60).toFixed(1);
  const totalWeeklyTasksCompleted = stats.reduce((acc, s) => acc + s.completedTasksCount, 0);

  const completedP1 = tasks.filter((t) => t.priority === 1 && t.status === 'completed').length;
  const completedP2 = tasks.filter((t) => t.priority === 2 && t.status === 'completed').length;
  const completedP3 = tasks.filter((t) => t.priority === 3 && t.status === 'completed').length;

  // Max focus minutes for scaling bar charts
  const maxFocus = Math.max(...stats.map((s) => s.focusMinutes), 240);

  // Export JSON backup file
  const handleExportBackup = () => {
    const backupData = {
      version: '2.0',
      appName: 'SW Focus - Smart Work Focus',
      exportDate: new Date().toISOString(),
      tasks,
      projects,
      stats,
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sw-focus-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import JSON backup file
  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content && onImportData) {
        onImportData(content);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6" id="section-weekly-stats">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-cinzel font-bold text-stone-100 flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-amber-400" />
            Statistiques & Quotas Hebdomadaires
          </h2>
          <p className="text-xs text-stone-400 mt-0.5">
            Suivi des heures de concentration, accomplissements P1/P2/P3 et régularité
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportBackup}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-900 border border-stone-800 text-stone-300 hover:text-amber-300 hover:border-amber-500/40 text-xs font-semibold transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Sauvegarde JSON</span>
          </button>

          <label className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-900 border border-stone-800 text-stone-300 hover:text-amber-300 hover:border-amber-500/40 text-xs font-semibold cursor-pointer transition-all">
            <Upload className="w-4 h-4" />
            <span>Restaurer</span>
            <input type="file" accept=".json" onChange={handleFileImport} className="hidden" />
          </label>
        </div>
      </div>

      {/* 3 SUMMARY KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Card 1: Total Focus Hours */}
        <div className="p-5 rounded-2xl bg-stone-900/80 border border-stone-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono-luxury text-stone-100">
              {totalWeeklyFocusHours}h
            </div>
            <div className="text-xs text-stone-400 font-medium">Focus hebdo accumulé</div>
          </div>
        </div>

        {/* Card 2: Completed Tasks */}
        <div className="p-5 rounded-2xl bg-stone-900/80 border border-stone-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono-luxury text-stone-100">
              {totalWeeklyTasksCompleted}
            </div>
            <div className="text-xs text-stone-400 font-medium">Tâches validées (7 jours)</div>
          </div>
        </div>

        {/* Card 3: Deep Focus Score */}
        <div className="p-5 rounded-2xl bg-stone-900/80 border border-stone-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono-luxury text-stone-100">
              94%
            </div>
            <div className="text-xs text-stone-400 font-medium">Indice d'efficacité SW</div>
          </div>
        </div>
      </div>

      {/* WEEKLY ACTIVITY BAR CHART */}
      <div className="p-6 rounded-2xl bg-stone-900/80 border border-stone-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-cinzel font-bold text-stone-100 text-base">
              Activité Quotidienne (Minutes de Concentration)
            </h3>
            <p className="text-xs text-stone-400">Objectif quotidien cible : 4h00 (240 min)</p>
          </div>
          <span className="text-xs font-semibold text-amber-400">Semaine en cours</span>
        </div>

        {/* CSS/SVG Responsive Bar Chart */}
        <div className="grid grid-cols-7 gap-2 sm:gap-4 pt-4 items-end h-52 border-b border-stone-800 pb-2">
          {stats.map((day, idx) => {
            const heightPercent = Math.min(100, Math.round((day.focusMinutes / maxFocus) * 100));
            const isTargetMet = day.focusMinutes >= day.targetFocusMinutes;

            return (
              <div key={day.date} className="flex flex-col items-center gap-2 h-full justify-end group">
                <div className="text-[10px] text-stone-400 font-mono-luxury opacity-0 group-hover:opacity-100 transition-opacity">
                  {day.focusMinutes}m
                </div>
                <div className="w-full bg-stone-950 rounded-t-xl h-36 flex items-end p-1 overflow-hidden border border-stone-800/80">
                  <div
                    className={`w-full rounded-t-lg transition-all duration-500 group-hover:brightness-125 ${
                      isTargetMet
                        ? 'bg-gradient-to-t from-amber-600 to-amber-400'
                        : 'bg-gradient-to-t from-stone-700 to-stone-500'
                    }`}
                    style={{ height: `${heightPercent}%` }}
                  />
                </div>
                <div className="text-center">
                  <span className={`text-xs font-bold ${idx === 6 ? 'text-amber-400' : 'text-stone-300'}`}>
                    {day.dayLabel}
                  </span>
                  <div className="text-[9px] text-stone-500 font-mono-luxury">
                    {day.completedTasksCount} t.
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* PRIORITY QUOTA REPARTITION */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* P1 Distribution */}
        <div className="p-5 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-300 uppercase font-cinzel">Priorité 1</span>
            <span className="text-xs font-mono-luxury font-bold text-rose-200">{completedP1} terminées</span>
          </div>
          <p className="text-xs text-rose-300/70">
            Vital & Deep Focus : 100% des tâches critiques ont été amorcées dans les temps.
          </p>
        </div>

        {/* P2 Distribution */}
        <div className="p-5 rounded-2xl bg-amber-950/20 border border-amber-500/30 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-300 uppercase font-cinzel">Priorité 2</span>
            <span className="text-xs font-mono-luxury font-bold text-amber-200">{completedP2} terminées</span>
          </div>
          <p className="text-xs text-amber-300/70">
            Important & Projets : Progression régulière sur les objectifs de fond.
          </p>
        </div>

        {/* P3 Distribution */}
        <div className="p-5 rounded-2xl bg-blue-950/20 border border-blue-500/30 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-blue-300 uppercase font-cinzel">Priorité 3</span>
            <span className="text-xs font-mono-luxury font-bold text-blue-200">{completedP3} terminées</span>
          </div>
          <p className="text-xs text-blue-300/70">
            Secondaire & Routine : Micro-tâches et gestion des correspondances à jour.
          </p>
        </div>
      </div>
    </div>
  );
};
