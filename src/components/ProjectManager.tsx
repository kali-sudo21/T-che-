import React, { useState } from 'react';
import { 
  FolderPlus, Layers, Calendar, Clock, CheckCircle2, 
  Trash2, Edit3, Target, ChevronRight, Sparkles 
} from 'lucide-react';
import { Project, Task } from '../types';

interface ProjectManagerProps {
  projects: Project[];
  tasks: Task[];
  onAddProject: (project: Omit<Project, 'id' | 'createdAt'>) => void;
  onUpdateProject: (project: Project) => void;
  onDeleteProject: (projectId: string) => void;
  onSelectProjectFilter: (projectId: string) => void;
}

export const ProjectManager: React.FC<ProjectManagerProps> = ({
  projects,
  tasks,
  onAddProject,
  onUpdateProject,
  onDeleteProject,
  onSelectProjectFilter,
}) => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#d97706');
  const [targetHours, setTargetHours] = useState(25);
  const [deadline, setDeadline] = useState('');

  const handleEdit = (p: Project) => {
    setEditingProject(p);
    setName(p.name);
    setDescription(p.description);
    setColor(p.color);
    setTargetHours(p.targetHours);
    setDeadline(p.deadline || '');
    setIsCreateModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingProject) {
      onUpdateProject({
        ...editingProject,
        name: name.trim(),
        description: description.trim(),
        color,
        targetHours,
        deadline: deadline || undefined,
      });
    } else {
      onAddProject({
        name: name.trim(),
        description: description.trim(),
        color,
        icon: 'Layers',
        targetHours,
        deadline: deadline || undefined,
      });
    }

    setName('');
    setDescription('');
    setIsCreateModalOpen(false);
    setEditingProject(null);
  };

  const COLOR_PALETTE = [
    '#d97706', // Gold / Amber
    '#059669', // Emerald
    '#6366f1', // Indigo
    '#e11d48', // Rose
    '#0284c7', // Sky Blue
    '#7c3aed', // Purple
  ];

  return (
    <div className="space-y-6" id="section-project-manager">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-cinzel font-bold text-stone-100 flex items-center gap-2.5">
            <Layers className="w-6 h-6 text-amber-400" />
            Gestionnaire des Projets 𝕊𝕎 𝔽𝕠𝕔𝕦𝕤
          </h2>
          <p className="text-xs text-stone-400 mt-0.5">
            Organisation stratégique par dossiers, objectifs horaires et suivi de progression
          </p>
        </div>

        <button
          onClick={() => {
            setEditingProject(null);
            setName('');
            setDescription('');
            setColor('#d97706');
            setTargetHours(25);
            setDeadline('');
            setIsCreateModalOpen(true);
          }}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 font-bold text-sm shadow-lg shadow-amber-500/20 hover:scale-102 active:scale-98 transition-all"
        >
          <FolderPlus className="w-4 h-4" />
          <span>Nouveau Projet</span>
        </button>
      </div>

      {/* PROJECT GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((project) => {
          const projectTasks = tasks.filter((t) => t.projectId === project.id);
          const completedTasks = projectTasks.filter((t) => t.status === 'completed');
          const progressPercent = projectTasks.length > 0 
            ? Math.round((completedTasks.length / projectTasks.length) * 100) 
            : 0;

          // Estimated total focus time in hours
          const totalFocusMinutes = projectTasks.reduce((acc, t) => acc + (t.durationMinutes || 0), 0);
          const totalFocusHours = (totalFocusMinutes / 60).toFixed(1);

          return (
            <div
              key={project.id}
              className="p-5 rounded-2xl bg-stone-900/80 border border-stone-800 hover:border-amber-500/40 hover:shadow-xl transition-all relative overflow-hidden flex flex-col justify-between"
            >
              {/* Top color bar */}
              <div 
                className="absolute top-0 left-0 right-0 h-1.5"
                style={{ backgroundColor: project.color }}
              />

              <div>
                <div className="flex items-start justify-between gap-2 mt-1">
                  <div className="flex items-center gap-2">
                    <span 
                      className="w-3.5 h-3.5 rounded-full"
                      style={{ backgroundColor: project.color }}
                    />
                    <h3 className="font-bold text-stone-100 text-base">{project.name}</h3>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleEdit(project)}
                      className="p-1.5 text-stone-500 hover:text-stone-200 transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    {projects.length > 1 && (
                      <button
                        onClick={() => onDeleteProject(project.id)}
                        className="p-1.5 text-stone-500 hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-xs text-stone-400 mt-2 line-clamp-2">
                  {project.description}
                </p>

                {/* Progress bar */}
                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-stone-400">Progression globale</span>
                    <span className="font-bold text-stone-200">{progressPercent}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-stone-950 overflow-hidden border border-stone-800">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${progressPercent}%`,
                        backgroundColor: project.color,
                      }}
                    />
                  </div>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-stone-800/80 text-xs">
                  <div>
                    <span className="text-stone-500 block">Tâches</span>
                    <span className="font-bold text-stone-200">
                      {completedTasks.length} / {projectTasks.length} complétées
                    </span>
                  </div>
                  <div>
                    <span className="text-stone-500 block">Quota Horaire</span>
                    <span className="font-bold text-stone-200">
                      {totalFocusHours}h / {project.targetHours}h
                    </span>
                  </div>
                </div>

                {project.deadline && (
                  <div className="mt-3 flex items-center gap-1.5 text-[11px] text-stone-400">
                    <Calendar className="w-3.5 h-3.5 text-amber-500/70" />
                    <span>Échéance : {project.deadline}</span>
                  </div>
                )}
              </div>

              <button
                onClick={() => onSelectProjectFilter(project.id)}
                className="mt-4 w-full py-2 rounded-xl bg-stone-950 border border-stone-800 hover:border-amber-500/40 text-stone-300 hover:text-amber-300 text-xs font-semibold flex items-center justify-center gap-1 transition-all"
              >
                <span>Voir les tâches associées</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* CREATE / EDIT PROJECT MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <h3 className="text-lg font-cinzel font-bold text-stone-100">
                {editingProject ? 'Modifier le Projet' : 'Nouveau Projet 𝕊𝕎 𝔽𝕠𝕔𝕦𝕤'}
              </h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-stone-400 hover:text-white text-sm"
              >
                Fermer
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1">
                  Nom du projet *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="ex : Smart Work Enterprise"
                  className="w-full px-3 py-2 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Objectifs stratégiques du projet..."
                  className="w-full px-3 py-2 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-2">
                  Couleur d'accentuation
                </label>
                <div className="flex items-center gap-3">
                  {COLOR_PALETTE.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`w-8 h-8 rounded-full transition-transform ${
                        color === c ? 'scale-125 ring-2 ring-white' : 'hover:scale-110'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    Cible d'heures (Target)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={targetHours}
                    onChange={(e) => setTargetHours(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    Date limite (Deadline)
                  </label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-950 border border-stone-800 text-stone-100 text-sm focus:border-amber-500 focus:outline-none"
                  />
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
                  {editingProject ? 'Enregistrer' : 'Créer le projet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
