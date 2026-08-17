export type PriorityLevel = 1 | 2 | 3;

export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export type TaskCategory = 
  | 'focus' 
  | 'sommeil' 
  | 'meeting' 
  | 'study' 
  | 'code' 
  | 'creation' 
  | 'sport' 
  | 'routine';

export type PomodoroAdaptiveMode = 'sleep' | '45min' | 'short' | 'long' | 'custom';

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: PriorityLevel; // 1: P1 (Vital), 2: P2 (Important), 3: P3 (Secondaire)
  status: TaskStatus;
  durationMinutes: number;
  projectId?: string;
  scheduledDate: string; // YYYY-MM-DD
  scheduledStartTime?: string; // HH:mm (e.g. "11:30" or "22:00")
  completedAt?: string;
  createdAt: string;
  category: TaskCategory;
  pomodoroMode?: PomodoroAdaptiveMode;
  notes?: string;
  subtasks?: { id: string; title: string; completed: boolean }[];
  reminderNotified?: boolean; // For 1 min before alert
}

export interface Project {
  id: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  deadline?: string;
  targetHours: number;
  createdAt: string;
}

export type WatchModel = 'oyster' | 'cosmograph' | 'cellini';

export type WatchBackgroundTheme = 'gold_obsidian' | 'emerald_steel' | 'celestial_blue';

export type CyclePhase = 'focus' | 'break' | 'long_break' | 'sleep';

export interface PomodoroCycleStep {
  type: CyclePhase;
  durationMinutes: number;
  label: string;
}

export interface PomodoroSessionPlan {
  mode: PomodoroAdaptiveMode;
  totalDurationMinutes: number;
  steps: PomodoroCycleStep[];
}

export interface Habit {
  id: string;
  type: 'water' | 'meditation' | 'posture' | 'eyes';
  name: string;
  icon: string;
  current: number;
  target: number;
  unit: string;
  streak: number;
  lastCompletedDate?: string;
}

export interface WeatherData {
  city: string;
  temperature: number;
  condition: 'sunny' | 'cloudy' | 'rainy' | 'storm' | 'snow' | 'night';
  conditionText: string;
  humidity: number;
  windKmh: number;
  focusTip: string;
  isLiveGps?: boolean;
}

export interface StepTrackerData {
  steps: number;
  goal: number;
  calories: number;
  distanceKm: number;
  date: string;
}

export interface DailyStats {
  date: string; // YYYY-MM-DD
  dayLabel: string; // Lun, Mar, Mer...
  focusMinutes: number;
  completedTasksCount: number;
  p1Count: number;
  p2Count: number;
  p3Count: number;
  targetFocusMinutes: number;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'task_upcoming' | 'task_completed' | 'sleep_alarm' | 'focus_enter' | 'habit';
  timestamp: string;
  read: boolean;
}
