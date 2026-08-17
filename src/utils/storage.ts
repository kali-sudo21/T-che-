import { Task, Project, Habit, StepTrackerData, DailyStats, WatchModel, WatchBackgroundTheme } from '../types';

const STORAGE_KEYS = {
  TASKS: 'sw_focus_tasks_v2',
  PROJECTS: 'sw_focus_projects_v2',
  HABITS: 'sw_focus_habits_v2',
  STEPS: 'sw_focus_steps_v2',
  STATS: 'sw_focus_stats_v2',
  WATCH_CONFIG: 'sw_focus_watch_config_v2',
};

export interface WatchConfig {
  model: WatchModel;
  theme: WatchBackgroundTheme;
  tickingSound: boolean;
  launchDelay: boolean; // 3 sec delay
  volume: number;
}

const getTodayDateStr = () => new Date().toISOString().split('T')[0];

const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    name: 'Smart Work Focus Pro',
    description: 'Développement de solutions de productivité haute efficacité',
    color: '#d97706',
    icon: 'Crown',
    deadline: '2026-09-30',
    targetHours: 35,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'proj-2',
    name: 'Architecture & Systèmes',
    description: 'Conception technique, cloud et haute disponibilité',
    color: '#059669',
    icon: 'Layers',
    deadline: '2026-10-15',
    targetHours: 25,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'proj-3',
    name: 'Santé & Sommeil Réparateur',
    description: 'Optimisation du rythme circadien et récupération cognitive',
    color: '#6366f1',
    icon: 'Moon',
    deadline: '2026-12-31',
    targetHours: 50,
    createdAt: new Date().toISOString(),
  },
];

const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Audit & Validation Rapport Stratégique Q3',
    description: 'Analyse approfondie des performances et livrables trimestriels.',
    priority: 1, // P1
    status: 'in_progress',
    durationMinutes: 45, // Will use 20m focus + 5m break + 20m focus
    projectId: 'proj-1',
    scheduledDate: getTodayDateStr(),
    scheduledStartTime: '11:30',
    createdAt: new Date().toISOString(),
    category: 'focus',
    pomodoroMode: '45min',
    subtasks: [
      { id: 'st-1', title: 'Revue des indicateurs clés', completed: true },
      { id: 'st-2', title: 'Synthèse des écarts budgétaires', completed: false },
      { id: 'st-3', title: 'Validation des signatures exécutives', completed: false },
    ],
  },
  {
    id: 'task-2',
    title: 'Cycle Sommeil Profond & Régénération',
    description: 'Bloc continu nocturne sans interruption pour recharger la clarté mentale.',
    priority: 1, // P1
    status: 'todo',
    durationMinutes: 420, // 7h00 (22:00-05:00)
    projectId: 'proj-3',
    scheduledDate: getTodayDateStr(),
    scheduledStartTime: '22:00',
    createdAt: new Date().toISOString(),
    category: 'sommeil',
    pomodoroMode: 'sleep',
    notes: 'Alarme douce automatique programmée au réveil à 05:00.',
  },
  {
    id: 'task-3',
    title: 'Conception Architecture Cloud & Base Drizzle',
    description: 'Modélisation des schémas relationnels et sécurité microservices.',
    priority: 2, // P2
    status: 'todo',
    durationMinutes: 60, // Will use 25m/5m cycles
    projectId: 'proj-2',
    scheduledDate: getTodayDateStr(),
    scheduledStartTime: '14:00',
    createdAt: new Date().toISOString(),
    category: 'code',
    pomodoroMode: 'long',
  },
  {
    id: 'task-4',
    title: 'Revue des alertes de monitoring et logs',
    description: 'Contrôle rapide des métriques serveurs et anomalies.',
    priority: 2, // P2
    status: 'completed',
    durationMinutes: 25, // Sprint < 40m
    projectId: 'proj-2',
    scheduledDate: getTodayDateStr(),
    scheduledStartTime: '09:00',
    completedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    category: 'focus',
    pomodoroMode: 'short',
  },
  {
    id: 'task-5',
    title: 'Tri rapide des correspondances & archivage',
    description: 'Zéro Inbox et classement des reçus administratifs.',
    priority: 3, // P3
    status: 'todo',
    durationMinutes: 15, // Sprint < 40m
    projectId: 'proj-1',
    scheduledDate: getTodayDateStr(),
    scheduledStartTime: '16:45',
    createdAt: new Date().toISOString(),
    category: 'routine',
    pomodoroMode: 'short',
  },
  {
    id: 'task-6',
    title: 'Mise à jour de la documentation projet',
    description: 'Notes de réunion et mise à jour du backlog.',
    priority: 3, // P3
    status: 'todo',
    durationMinutes: 20,
    projectId: 'proj-1',
    scheduledDate: getTodayDateStr(),
    scheduledStartTime: '17:15',
    createdAt: new Date().toISOString(),
    category: 'routine',
    pomodoroMode: 'short',
  },
];

const INITIAL_HABITS: Habit[] = [
  {
    id: 'h-1',
    type: 'water',
    name: 'Hydratation (2L Eau)',
    icon: 'Droplet',
    current: 5,
    target: 8,
    unit: 'verres',
    streak: 12,
  },
  {
    id: 'h-2',
    type: 'meditation',
    name: 'Méditation & Cohérence Cardiaque',
    icon: 'Heart',
    current: 1,
    target: 2,
    unit: 'sessions',
    streak: 7,
  },
  {
    id: 'h-3',
    type: 'posture',
    name: 'Posture & Étirements Dos',
    icon: 'Activity',
    current: 3,
    target: 4,
    unit: 'pauses',
    streak: 9,
  },
  {
    id: 'h-4',
    type: 'eyes',
    name: 'Règle 20-20-20 Repos des Yeux',
    icon: 'Eye',
    current: 4,
    target: 6,
    unit: 'cycles',
    streak: 14,
  },
];

const INITIAL_STEPS: StepTrackerData = {
  steps: 6450,
  goal: 8000,
  calories: 320,
  distanceKm: 4.8,
  date: getTodayDateStr(),
};

const INITIAL_WATCH_CONFIG: WatchConfig = {
  model: 'oyster',
  theme: 'gold_obsidian',
  tickingSound: true,
  launchDelay: true, // 3-sec countdown delay
  volume: 0.6,
};

const generateInitialStats = (): DailyStats[] => {
  const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  const now = new Date();
  const result: DailyStats[] = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayLabel = days[d.getDay()];

    const isToday = i === 0;
    const focusMinutes = isToday ? 165 : Math.floor(180 + Math.sin(i * 1.5) * 60 + (i % 2 === 0 ? 30 : 0));
    const completedTasksCount = isToday ? 3 : Math.floor(4 + (i % 3));

    result.push({
      date: dateStr,
      dayLabel,
      focusMinutes,
      completedTasksCount,
      p1Count: isToday ? 1 : Math.floor(2 + (i % 2)),
      p2Count: isToday ? 1 : Math.floor(1 + (i % 2)),
      p3Count: isToday ? 1 : 1,
      targetFocusMinutes: 240, // 4 hours daily focus goal
    });
  }

  return result;
};

// Storage helper functions
export function loadTasks(): Task[] {
  try {
    const item = localStorage.getItem(STORAGE_KEYS.TASKS);
    if (!item) return INITIAL_TASKS;
    return JSON.parse(item);
  } catch {
    return INITIAL_TASKS;
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  } catch (e) {
    console.error('Failed to save tasks', e);
  }
}

export function loadProjects(): Project[] {
  try {
    const item = localStorage.getItem(STORAGE_KEYS.PROJECTS);
    if (!item) return INITIAL_PROJECTS;
    return JSON.parse(item);
  } catch {
    return INITIAL_PROJECTS;
  }
}

export function saveProjects(projects: Project[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
  } catch (e) {
    console.error('Failed to save projects', e);
  }
}

export function loadHabits(): Habit[] {
  try {
    const item = localStorage.getItem(STORAGE_KEYS.HABITS);
    if (!item) return INITIAL_HABITS;
    return JSON.parse(item);
  } catch {
    return INITIAL_HABITS;
  }
}

export function saveHabits(habits: Habit[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(habits));
  } catch (e) {
    console.error('Failed to save habits', e);
  }
}

export function loadSteps(): StepTrackerData {
  try {
    const item = localStorage.getItem(STORAGE_KEYS.STEPS);
    if (!item) return INITIAL_STEPS;
    const data: StepTrackerData = JSON.parse(item);
    if (data.date !== getTodayDateStr()) {
      return { ...INITIAL_STEPS, steps: 0, calories: 0, distanceKm: 0, date: getTodayDateStr() };
    }
    return data;
  } catch {
    return INITIAL_STEPS;
  }
}

export function saveSteps(steps: StepTrackerData): void {
  try {
    localStorage.setItem(STORAGE_KEYS.STEPS, JSON.stringify(steps));
  } catch (e) {
    console.error('Failed to save steps', e);
  }
}

export function loadStats(): DailyStats[] {
  try {
    const item = localStorage.getItem(STORAGE_KEYS.STATS);
    if (!item) return generateInitialStats();
    return JSON.parse(item);
  } catch {
    return generateInitialStats();
  }
}

export function saveStats(stats: DailyStats[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
  } catch (e) {
    console.error('Failed to save stats', e);
  }
}

export function loadWatchConfig(): WatchConfig {
  try {
    const item = localStorage.getItem(STORAGE_KEYS.WATCH_CONFIG);
    if (!item) return INITIAL_WATCH_CONFIG;
    return { ...INITIAL_WATCH_CONFIG, ...JSON.parse(item) };
  } catch {
    return INITIAL_WATCH_CONFIG;
  }
}

export function saveWatchConfig(config: WatchConfig): void {
  try {
    localStorage.setItem(STORAGE_KEYS.WATCH_CONFIG, JSON.stringify(config));
  } catch (e) {
    console.error('Failed to save watch config', e);
  }
}
