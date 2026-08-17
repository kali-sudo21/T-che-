import React, { useEffect, useState } from 'react';
import { Bell, Clock, CheckCircle2, Moon, Sparkles, X } from 'lucide-react';
import { Task, AppNotification } from '../types';
import { playUpcomingTaskAlert, playTotalFocusChime } from '../utils/audio';

interface NotificationManagerProps {
  tasks: Task[];
  onLaunchTask: (task: Task) => void;
}

export const NotificationManager: React.FC<NotificationManagerProps> = ({
  tasks,
  onLaunchTask,
}) => {
  const [activeToast, setActiveToast] = useState<{
    id: string;
    title: string;
    message: string;
    task?: Task;
    type: 'upcoming' | 'sleep' | 'focus';
  } | null>(null);

  const [hasRequestedPermission, setHasRequestedPermission] = useState<boolean>(false);

  // Request browser notification permission once
  const requestNotificationPermission = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      try {
        const res = await Notification.requestPermission();
        setHasRequestedPermission(res === 'granted');
      } catch (e) {
        console.error('Notification permission error', e);
      }
    }
  };

  // Scheduled task checker (Runs every 10 seconds)
  useEffect(() => {
    const checkScheduledTasks = () => {
      const now = new Date();
      const currentHours = now.getHours();
      const currentMinutes = now.getMinutes();
      const currentTotalMin = currentHours * 60 + currentMinutes;

      tasks.forEach((task) => {
        if (task.status === 'completed' || !task.scheduledStartTime) return;

        const [sh, sm] = task.scheduledStartTime.split(':').map(Number);
        if (isNaN(sh) || isNaN(sm)) return;

        const taskTotalMin = sh * 60 + sm;
        const diffMin = taskTotalMin - currentTotalMin;

        // 1 MINUTE BEFORE ALERT
        if (diffMin === 1 && !task.reminderNotified) {
          playUpcomingTaskAlert();
          setActiveToast({
            id: `notif-${task.id}`,
            title: `⚡ Tâche imminente dans 1 min : ${task.title}`,
            message: `Préparez votre espace de travail. Durée prévue : ${task.durationMinutes} min (Priorité ${task.priority})`,
            task,
            type: task.category === 'sommeil' ? 'sleep' : 'upcoming',
          });

          // Browser native notification if granted
          if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
            new Notification('𝕊𝕎 𝔽𝕠𝕔𝕦𝕤 • Alerte 1 Minute', {
              body: `La tâche "${task.title}" débute dans 1 minute.`,
              icon: '/favicon.ico',
            });
          }
        }
      });
    };

    const interval = setInterval(checkScheduledTasks, 10000);
    return () => clearInterval(interval);
  }, [tasks]);

  if (!activeToast) return null;

  return (
    <div className="fixed top-4 right-4 left-4 sm:left-auto sm:w-96 z-50 animate-slideDown" id="app-notification-toast">
      <div className="p-4 rounded-2xl bg-stone-900/95 border border-amber-500/50 shadow-2xl backdrop-blur-md flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
          <Bell className="w-5 h-5 animate-bounce" />
        </div>

        <div className="flex-1 min-w-0">
          <h4 className="text-xs font-bold text-stone-100">{activeToast.title}</h4>
          <p className="text-[11px] text-stone-300 mt-0.5 line-clamp-2">{activeToast.message}</p>

          {activeToast.task && (
            <div className="flex items-center gap-2 mt-2.5">
              <button
                onClick={() => {
                  if (activeToast.task) {
                    onLaunchTask(activeToast.task);
                  }
                  setActiveToast(null);
                }}
                className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold transition-colors"
              >
                Lancer maintenant
              </button>
              <button
                onClick={() => setActiveToast(null)}
                className="px-2.5 py-1 rounded-lg bg-stone-800 text-stone-400 hover:text-white text-xs"
              >
                Plus tard
              </button>
            </div>
          )}
        </div>

        <button
          onClick={() => setActiveToast(null)}
          className="text-stone-500 hover:text-stone-300 p-1"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
