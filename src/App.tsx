/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  loadTasks, saveTasks, 
  loadProjects, saveProjects, 
  loadHabits, saveHabits, 
  loadSteps, saveSteps, 
  loadStats, saveStats, 
  loadWatchConfig, saveWatchConfig, WatchConfig 
} from './utils/storage';
import { Task, Project, Habit, StepTrackerData, DailyStats, WatchModel, WatchBackgroundTheme } from './types';
import { Navigation, TabType } from './components/Navigation';
import { Dashboard } from './components/Dashboard';
import { TaskManager } from './components/TaskManager';
import { ProjectManager } from './components/ProjectManager';
import { WidgetsPanel } from './components/WidgetsPanel';
import { WeeklyStats } from './components/WeeklyStats';
import { FullScreenTimer } from './components/FullScreenTimer';
import { NotificationManager } from './components/NotificationManager';
import { ApkInstallModal } from './components/ApkInstallModal';
import { playCompletionChime } from './utils/audio';
import confetti from 'canvas-confetti';

export default function App() {
  // State management
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [projects, setProjects] = useState<Project[]>(loadProjects);
  const [habits, setHabits] = useState<Habit[]>(loadHabits);
  const [stepData, setStepData] = useState<StepTrackerData>(loadSteps);
  const [stats, setStats] = useState<DailyStats[]>(loadStats);
  const [watchConfig, setWatchConfig] = useState<WatchConfig>(loadWatchConfig);

  // Navigation tab
  const [currentTab, setCurrentTab] = useState<TabType>('dashboard');

  // Full screen timer modal state
  const [isTimerOpen, setIsTimerOpen] = useState<boolean>(false);
  const [activeTimerTask, setActiveTimerTask] = useState<Task | null>(null);

  // APK Install modal state
  const [isApkModalOpen, setIsApkModalOpen] = useState<boolean>(false);

  // Synchronize state with LocalStorage
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveProjects(projects);
  }, [projects]);

  useEffect(() => {
    saveHabits(habits);
  }, [habits]);

  useEffect(() => {
    saveSteps(stepData);
  }, [stepData]);

  useEffect(() => {
    saveStats(stats);
  }, [stats]);

  useEffect(() => {
    saveWatchConfig(watchConfig);
  }, [watchConfig]);

  // Task actions
  const handleAddTask = (newTaskData: Omit<Task, 'id' | 'createdAt'>) => {
    const newTask: Task = {
      ...newTaskData,
      id: `task-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleUpdateTask = (updatedTask: Task) => {
    setTasks((prev) => prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const handleToggleTaskStatus = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const nextStatus = t.status === 'completed' ? 'todo' : 'completed';
          if (nextStatus === 'completed') {
            playCompletionChime();
            confetti({
              particleCount: 80,
              spread: 60,
              origin: { y: 0.7 },
              colors: ['#f59e0b', '#10b981', '#fbbf24'],
            });
            // Update daily stats completed tasks
            addFocusMinutesToToday(0, 1, t.priority);
          }
          return {
            ...t,
            status: nextStatus,
            completedAt: nextStatus === 'completed' ? new Date().toISOString() : undefined,
          };
        }
        return t;
      })
    );
  };

  const handleLaunchTaskTimer = (task: Task) => {
    setActiveTimerTask(task);
    setIsTimerOpen(true);
  };

  // Helper to add focus minutes / completed tasks to today's stats
  const addFocusMinutesToToday = (minutes: number, taskCompletedBonus = 0, priority: 1 | 2 | 3 = 1) => {
    const todayStr = new Date().toISOString().split('T')[0];
    setStats((prev) => {
      const existing = [...prev];
      const todayIdx = existing.findIndex((s) => s.date === todayStr);

      if (todayIdx >= 0) {
        existing[todayIdx] = {
          ...existing[todayIdx],
          focusMinutes: existing[todayIdx].focusMinutes + minutes,
          completedTasksCount: existing[todayIdx].completedTasksCount + taskCompletedBonus,
          p1Count: priority === 1 ? existing[todayIdx].p1Count + taskCompletedBonus : existing[todayIdx].p1Count,
          p2Count: priority === 2 ? existing[todayIdx].p2Count + taskCompletedBonus : existing[todayIdx].p2Count,
          p3Count: priority === 3 ? existing[todayIdx].p3Count + taskCompletedBonus : existing[todayIdx].p3Count,
        };
        return existing;
      } else {
        return [
          ...existing,
          {
            date: todayStr,
            dayLabel: 'Auj',
            focusMinutes: minutes,
            completedTasksCount: taskCompletedBonus,
            p1Count: priority === 1 ? taskCompletedBonus : 0,
            p2Count: priority === 2 ? taskCompletedBonus : 0,
            p3Count: priority === 3 ? taskCompletedBonus : 0,
            targetFocusMinutes: 240,
          },
        ];
      }
    });
  };

  // Project actions
  const handleAddProject = (newProjectData: Omit<Project, 'id' | 'createdAt'>) => {
    const newProject: Project = {
      ...newProjectData,
      id: `proj-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setProjects((prev) => [...prev, newProject]);
  };

  const handleUpdateProject = (updatedProject: Project) => {
    setProjects((prev) => prev.map((p) => (p.id === updatedProject.id ? updatedProject : p)));
  };

  const handleDeleteProject = (projectId: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
  };

  // Import JSON backup
  const handleImportBackupData = (jsonStr: string) => {
    try {
      const data = JSON.parse(jsonStr);
      if (data.tasks) setTasks(data.tasks);
      if (data.projects) setProjects(data.projects);
      if (data.stats) setStats(data.stats);
      alert('Restauration des données effectuée avec succès !');
    } catch (e) {
      alert('Format de sauvegarde invalide.');
    }
  };

  const pendingTasksCount = tasks.filter((t) => t.status !== 'completed').length;

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col selection:bg-amber-500/30 selection:text-amber-200">
      {/* 1. REAL-TIME NOTIFICATION & BACKGROUND SCHEDULER */}
      <NotificationManager
        tasks={tasks}
        onLaunchTask={handleLaunchTaskTimer}
      />

      {/* 2. NAVIGATION BAR (Desktop Top & Mobile Bottom) */}
      <Navigation
        currentTab={currentTab}
        onSelectTab={(tab) => {
          if (tab === 'timer') {
            setIsTimerOpen(true);
          } else {
            setCurrentTab(tab);
          }
        }}
        onOpenApkModal={() => setIsApkModalOpen(true)}
        pendingTasksCount={pendingTasksCount}
      />

      {/* 3. MAIN CONTENT CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 pb-24 md:pb-8">
        {currentTab === 'dashboard' && (
          <Dashboard
            tasks={tasks}
            projects={projects}
            stats={stats}
            stepData={stepData}
            habits={habits}
            watchModel={watchConfig.model}
            watchTheme={watchConfig.theme}
            onOpenTimer={(task) => {
              setActiveTimerTask(task || null);
              setIsTimerOpen(true);
            }}
            onOpenTaskManager={() => setCurrentTab('tasks')}
            onOpenProjects={() => setCurrentTab('projects')}
            onOpenWidgets={() => setCurrentTab('widgets')}
            onOpenApkModal={() => setIsApkModalOpen(true)}
            onToggleTaskStatus={handleToggleTaskStatus}
          />
        )}

        {currentTab === 'tasks' && (
          <TaskManager
            tasks={tasks}
            projects={projects}
            onAddTask={handleAddTask}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
            onToggleTaskStatus={handleToggleTaskStatus}
            onLaunchTaskTimer={handleLaunchTaskTimer}
          />
        )}

        {currentTab === 'projects' && (
          <ProjectManager
            projects={projects}
            tasks={tasks}
            onAddProject={handleAddProject}
            onUpdateProject={handleUpdateProject}
            onDeleteProject={handleDeleteProject}
            onSelectProjectFilter={() => setCurrentTab('tasks')}
          />
        )}

        {currentTab === 'widgets' && (
          <WidgetsPanel
            habits={habits}
            onUpdateHabits={setHabits}
            stepData={stepData}
            onUpdateStepData={setStepData}
          />
        )}

        {currentTab === 'stats' && (
          <WeeklyStats
            stats={stats}
            tasks={tasks}
            projects={projects}
            onImportData={handleImportBackupData}
          />
        )}
      </main>

      {/* 4. FULL-SCREEN HAUTE HORLOGERIE IMMERSIVE POMODORO TIMER */}
      {isTimerOpen && (
        <FullScreenTimer
          activeTask={activeTimerTask}
          onClose={() => {
            setIsTimerOpen(false);
            setActiveTimerTask(null);
          }}
          onTaskComplete={(taskId) => {
            handleToggleTaskStatus(taskId);
          }}
          onFocusTimeAdded={(minutes) => {
            addFocusMinutesToToday(minutes, 0);
          }}
          watchModel={watchConfig.model}
          onWatchModelChange={(model) => setWatchConfig((c) => ({ ...c, model }))}
          watchTheme={watchConfig.theme}
          onWatchThemeChange={(theme) => setWatchConfig((c) => ({ ...c, theme }))}
          isDelayEnabled={watchConfig.launchDelay}
          onToggleDelay={(enabled) => setWatchConfig((c) => ({ ...c, launchDelay: enabled }))}
          isTickingEnabled={watchConfig.tickingSound}
          onToggleTicking={(enabled) => setWatchConfig((c) => ({ ...c, tickingSound: enabled }))}
        />
      )}

      {/* 5. ANDROID APK / PWA INSTALLATION MODAL */}
      <ApkInstallModal
        isOpen={isApkModalOpen}
        onClose={() => setIsApkModalOpen(false)}
      />
    </div>
  );
}
