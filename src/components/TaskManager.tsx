import React, { useState } from 'react';
import { 
  Plus, CheckCircle2, Circle, Clock, Tag, Calendar, Play, 
  Trash2, Edit3, Sparkles, Moon, AlertCircle, Filter, 
  Layers, ChevronDown, CheckSquare, Square
} from 'lucide-react';
import { Task, PriorityLevel, TaskCategory, Project } from '../types';
import { getAdaptiveModeDetails } from '../utils/pomodoroEngine';

interface TaskManagerProps {
  tasks: Task[];
  projects: Project[];
  onAddTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onToggleTaskStatus: (taskId: string) => void;
  onLaunchTaskTimer: (task: Task) => void;
}

export const TaskManager: React.FC<TaskManagerProps> = ({
  tasks,
  projects,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onToggleTaskStatus,
  onLaunchTaskTimer,
}) => {
  const [filterPriority, setFilterPriority] = useState<PriorityLevel | 'all'>('all');
  const [filterProject, setFilterProject] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'completed'>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // New task form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<PriorityLevel>(1);
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [projectId, setProjectId] = useState<string>(projects[0]?.id || '');
  const [category, setCategory] = useState<TaskCategory>('focus');
  const [scheduledStartTime, setScheduledStartTime] = useState('11:30');
  const [scheduledDate, setScheduledDate] = useState(() => new Date().toISOString().split('T')[0]);

  // Open edit modal
  const handleEditClick = (task: Task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description || '');
    setPriority(task.priority);
    setDurationMinutes(task.durationMinutes);
    setProjectId(task.projectId || '');
    setCategory(task.category);
    setScheduledStartTime(task.scheduledStartTime || '11:30');
    setScheduledDate(task.scheduledDate);
    setIsCreateModalOpen(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingTask) {
      onUpdateTask({
        ...editingTask,
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        durationMinutes,
        projectId: projectId || undefined,
        category,
        scheduledStartTime,
        scheduledDate,
      });
    } else {
      onAddTask({
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        status: 'todo',
        durationMinutes,
        projectId: projectId || undefined,
        scheduledDate,
        scheduledStartTime,
        category,
        subtasks: [],
      });
    }

    // Reset & close
    setTitle('');
    setDescription('');
    setIsCreateModalOpen(false);
    setEditingTask(null);
  };

  // Filter tasks
  const filteredTasks = tasks.filter((t) => {
    if (filterPriority !== 'all' && t.priority !== filterPriority) return false;
    if (filterProject !== 'all' && t.projectId !== filterProject) return false;
    if (filterStatus === 'pending' && t.status === 'completed') return false;
    if (filterStatus === 'completed' && t.status !== 'completed') return false;
    return true;
  });

  // Group by priority
  const p1Tasks = filteredTasks.filter((t) => t.priority === 1);
  const p2Tasks = filteredTasks.filter((t) => t.priority === 2);
  const p3Tasks = filteredTasks.filter((t) => t.priority === 3);

  const getPriorityInfo = (p: PriorityLevel) => {
    switch (p) {
      case 1:
        return {
          label: 'Priorité 1 • Vital & Urgent',
          desc: 'Tâches critiques & Sommeil réparateur (Effort maximal)',
          border: 'border-rose-500/30',
          badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
          dot: 'bg-rose-500',
        };
      case 2:
        return {
          label: 'Priorité 2 • Important & Stratégique',
          desc: 'Objectifs de fond et projets à haute valeur ajoutée',
          border: 'border-amber-500/30',
          badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
          dot: 'bg-amber-500',
        };
      case 3:
        return {
          label: 'Priorité 3 • Secondaire & Routine',
          desc: 'Micro-tâches, archivage et tâches administratives',
          border: 'border-blue-500/30',
          badge: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
          dot: 'bg-blue-500',
        };
    }
  };

  const renderTaskCard = (task: Task) => {
    const project = projects.find((p) => p.id === task.projectId);
    const modeInfo = getAdaptiveModeDetails(task.pomodoroMode || 'custom', task.durationMinutes);
    const isCompleted = task.status === 'completed';

    return (
      <div
        key={task.id}
        className={`group p-4 rounded-2xl border transition-all ${
          isCompleted
            ? 'bg-stone-900/40 border-stone-800/60 opacity-60'
            : 'bg-stone-900/80 border-stone-800 hover:border-amber-500/40 hover:shadow-lg hover:shadow-black/40'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          {/* Checkbox button */}
          <button
            onClick={() => onToggleTaskStatus(task.id)}
            className="mt-0.5 text-stone-400 hover:text-emerald-400 transition-colors"
          >
            {isCompleted ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 fill-emerald-950" />
            ) : (
              <Circle className="w-5 h-5 text-stone-600 hover:text-amber-400" />
            )}
          </button>

          {/* Task Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className={`text-sm font-semibold truncate ${isCompleted ? 'line-through text-stone-500' : 'text-stone-100'}`}>
                {task.title}
              </h4>
              {project && (
                <span 
                  className="px-2 py-0.5 rounded text-[10px] font-bold border"
                  style={{ 
                    borderColor: `${project.color}40`, 
                    backgroundColor: `${project.color}15`, 
                    color: project.color 
                  }}
                >
                  {project.name}
                </span>
              )}
            </div>

            {task.description && (
              <p className="text-xs text-stone-400 mt-1 line-clamp-2">{task.description}</p>
            )}

            {/* Meta tags: Duration, Start Time, Adaptive Pomodoro mode */}
            <div className="flex items-center gap-2 mt-2.5 flex-wrap text-[11px]">
              <span className="flex items-center gap-1 text-stone-400 bg-stone-950 px-2 py-0.5 rounded border border-stone-800">
                <Clock className="w-3 h-3 text-amber-400" />
                {task.durationMinutes} min
              </span>

              {task.scheduledStartTime && (
                <span className="flex items-center gap-1 text-stone-400 bg-stone-950 px-2 py-0.5 rounded border border-stone-800">
                  <Calendar className="w-3 h-3 text-stone-500" />
                  {task.scheduledStartTime}
                </span>
              )}

              {/* Adaptive Pomodoro mode tag */}
              <span className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${modeInfo.badgeColor}`}>
                {modeInfo.title}
              </span>
            </div>

            {/* Subtasks if any */}
            {task.subtasks && task.subtasks.length > 0 && (
              <div className="mt-3 pt-2.5 border-t border-stone-800/80 space-y-1.5">
                {task.subtasks.map((st) => (
                  <div key={st.id} className="flex items-center gap-2 text-xs text-stone-400">
                    <span className={`w-1.5 h-1.5 rounded-full ${st.completed ? 'bg-emerald-400' : 'bg-stone-600'}`} />
                    <span className={st.completed ? 'line-through text-stone-500' : ''}>{st.title}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions: Launch Timer, Edit, Delete */}
          <div className="flex items-center gap-1">
            {!isCompleted && (
              <button
                onClick={() => onLaunchTaskTimer(task)}
                title="Lancer le minuteur Haute Horlogerie"
                className="p-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 hover:bg-amber-500 hover:text-stone-950 transition-all active:scale-95"
              >
                <Play className="w-4 h-4 fill-current" />
              </button>
            )}

            <button
              onClick={() => handleEditClick(task)}
              className="p-2 rounded-xl text-stone-500 hover:text-stone-200 hover:bg-stone-800 transition-colors"
            >
              <Edit3 className="w-4 h-4" />
            </button>

            <button
              onClick={() => onDeleteTask(task.id)}
              className="p-2 rounded-xl text-stone-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6" id="section-task-manager">
      {/* HEADER & FILTERS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-cinzel font-bold text-stone-100 flex items-center gap-2.5">
            <Sparkles className="w-6 h-6 text-amber-400" />
            Hiérarchie & Tâches 𝕊𝕎 𝔽𝕠𝕔𝕦𝕤
          </h2>
          <p className="text-xs text-stone-400 mt-0.5">
            Gestionnaire modulaire avec répartition intelligente P1, P2, P3
          </p>
        </div>

        <button
          onClick={() => {
            setEditingTask(null);
            setTitle('');
            setDescription('');
            setDurationMinutes(25);
            setIsCreateModalOpen(true);
          }}
          id="btn-add-task"
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 font-bold text-sm shadow-lg shadow-amber-500/20 hover:scale-102 active:scale-98 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Nouvelle Tâche</span>
        </button>
      </div>

      {/* FILTER BAR */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 text-xs">
        <span className="text-stone-500 flex items-center gap-1 mr-1">
          <Filter className="w-3.5 h-3.5" />
          Filtres :
        </span>

        {/* Priority Filter */}
        {(['all', 1, 2, 3] as const).map((p) => (
          <button
            key={p}
            onClick={() => setFilterPriority(p)}
            className={`px-3 py-1.5 rounded-lg border font-medium transition-all ${
              filterPriority === p
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-stone-200'
            }`}
          >
            {p === 'all' ? 'Toutes Priorités' : `P${p}`}
          </button>
        ))}

        {/* Status Filter */}
        <div className="h-4 w-px bg-stone-800 mx-1" />

        {(['all', 'pending', 'completed'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 rounded-lg border font-medium transition-all ${
              filterStatus === s
                ? 'bg-stone-100 text-stone-950 border-white'
                : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-stone-200'
            }`}
          >
            {s === 'all' ? 'Tous états' : s === 'pending' ? 'À faire' : 'Terminées'}
          </button>
        ))}
      </div>

      {/* THREE PRIORITY COLUMNS / SECTIONS (P1, P2, P3) */}
      <div className="space-y-6">
        {/* PRIORITÉ 1 */}
        {(filterPriority === 'all' || filterPriority === 1) && (
          <div className="rounded-2xl border border-rose-500/20 bg-stone-950/60 p-4 sm:p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-rose-500 animate-pulse" />
                <div>
                  <h3 className="text-base font-bold text-rose-200">
                    Priorité 1 • Vital & Deep Focus
                  </h3>
                  <p className="text-xs text-rose-300/60">
                    Tâches critiques, livrables majeurs & cycles de sommeil réparateur
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-xs font-bold border border-rose-500/30">
                {p1Tasks.length} {p1Tasks.length > 1 ? 'tâches' : 'tâche'}
              </span>
            </div>

            {p1Tasks.length === 0 ? (
              <div className="p-6 rounded-xl border border-dashed border-rose-500/20 text-center text-xs text-rose-300/60">
                Aucune tâche Priorité 1 en attente.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {p1Tasks.map(renderTaskCard)}
              </div>
            )}
          </div>
        )}

        {/* PRIORITÉ 2 */}
        {(filterPriority === 'all' || filterPriority === 2) && (
          <div className="rounded-2xl border border-amber-500/20 bg-stone-950/60 p-4 sm:p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-amber-500" />
                <div>
                  <h3 className="text-base font-bold text-amber-200">
                    Priorité 2 • Important & Stratégique
                  </h3>
                  <p className="text-xs text-amber-300/60">
                    Développement projet, revue d'architecture et tâches à forte valeur
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30">
                {p2Tasks.length} {p2Tasks.length > 1 ? 'tâches' : 'tâche'}
              </span>
            </div>

            {p2Tasks.length === 0 ? (
              <div className="p-6 rounded-xl border border-dashed border-amber-500/20 text-center text-xs text-amber-300/60">
                Aucune tâche Priorité 2.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {p2Tasks.map(renderTaskCard)}
              </div>
            )}
          </div>
        )}

        {/* PRIORITÉ 3 */}
        {(filterPriority === 'all' || filterPriority === 3) && (
          <div className="rounded-2xl border border-blue-500/20 bg-stone-950/60 p-4 sm:p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-blue-500" />
                <div>
                  <h3 className="text-base font-bold text-blue-200">
                    Priorité 3 • Secondaire & Routine
                  </h3>
                  <p className="text-xs text-blue-300/60">
                    Micro-tâches, classement rapide, archivage et emails
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold border border-blue-500/30">
                {p3Tasks.length} {p3Tasks.length > 1 ? 'tâches' : 'tâche'}
              </span>
            </div>

            {p3Tasks.length === 0 ? (
              <div className="p-6 rounded-xl border border-dashed border-blue-500/20 text-center text-xs text-blue-300/60">
                Aucune tâche Priorité 3.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {p3Tasks.map(renderTaskCard)}
              </div>
            )}
          </div>
        )}
      </div>

      {/* CREATE / EDIT TASK MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <h3 className="text-lg font-cinzel font-bold text-stone-100">
                {editingTask ? 'Modifier la Tâche' : 'Nouvelle Tâche 𝕊𝕎 𝔽𝕠𝕔𝕦𝕤'}
              </h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-stone-400 hover:text-white text-sm"
              >
                Annuler
              </button>
            </div>

            <form onSubmit={handleSaveTask} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1">
                  Intitulé de la tâche *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="ex : Validation Rapport Q3 ou Sommeil Réparateur"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1">
                  Description / Objectifs
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Détails, livrables attendus..."
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>

              {/* Priority Selector (P1, P2, P3) */}
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                  Hiérarchie de priorité SW Focus *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { p: 1 as PriorityLevel, label: 'Priorité 1', sub: 'Vital / Urgent', color: 'border-rose-500 bg-rose-500/15 text-rose-300' },
                    { p: 2 as PriorityLevel, label: 'Priorité 2', sub: 'Important', color: 'border-amber-500 bg-amber-500/15 text-amber-300' },
                    { p: 3 as PriorityLevel, label: 'Priorité 3', sub: 'Routine', color: 'border-blue-500 bg-blue-500/15 text-blue-300' },
                  ].map((item) => (
                    <button
                      key={item.p}
                      type="button"
                      onClick={() => setPriority(item.p)}
                      className={`p-2.5 rounded-xl border text-center transition-all ${
                        priority === item.p
                          ? `${item.color} font-bold shadow-sm`
                          : 'border-stone-800 bg-stone-950 text-stone-400 hover:border-stone-700'
                      }`}
                    >
                      <div className="text-xs">{item.label}</div>
                      <div className="text-[10px] text-stone-500">{item.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Duration & Adaptive Mode hint */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    Durée (minutes) *
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={4800}
                    step={5}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:border-amber-500 focus:outline-none"
                  />
                  <div className="text-[10px] text-stone-400 mt-1">
                    {durationMinutes === 420 ? '😴 Sommeil continu 7h' :
                     durationMinutes === 45 ? '⚡ Smart 45m (20+5+20)' :
                     durationMinutes < 40 ? '🎯 Sprint direct' : '🚀 Cycles 25m/5m'}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    Heure programmée
                  </label>
                  <input
                    type="time"
                    value={scheduledStartTime}
                    onChange={(e) => setScheduledStartTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:border-amber-500 focus:outline-none"
                  />
                  <div className="text-[10px] text-stone-400 mt-1">
                    Alerte 1 min avant le début
                  </div>
                </div>
              </div>

              {/* Project & Category */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    Projet associé
                  </label>
                  <select
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:border-amber-500 focus:outline-none"
                  >
                    <option value="">Aucun projet</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    Catégorie
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as TaskCategory)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:border-amber-500 focus:outline-none"
                  >
                    <option value="focus">Focus Profond</option>
                    <option value="sommeil">Sommeil (Bloc 7h)</option>
                    <option value="code">Développement / Architecture</option>
                    <option value="meeting">Réunion & Synthèse</option>
                    <option value="study">Étude & Recherche</option>
                    <option value="routine">Routine & Administratif</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone-800">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-800 text-stone-400 text-sm hover:text-white"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 text-stone-950 font-bold text-sm hover:bg-amber-400 transition-all shadow-md shadow-amber-500/20"
                >
                  {editingTask ? 'Enregistrer' : 'Créer la tâche'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
