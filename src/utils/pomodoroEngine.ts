import { PomodoroAdaptiveMode, PomodoroSessionPlan, PomodoroCycleStep, Task } from '../types';

/**
 * Generates an adaptive Pomodoro cycle plan based on task duration & category.
 */
export function calculateAdaptivePlan(durationMinutes: number, category?: string, taskTitle?: string): PomodoroSessionPlan {
  const isSleep = category === 'sommeil' || 
    (taskTitle && /sommeil|dormir|sleep|nuit|repos nuit/i.test(taskTitle)) ||
    durationMinutes >= 360 && durationMinutes <= 600;

  // 1. Sleep: 7h00 (420m) continuous block without pause
  if (isSleep || durationMinutes === 420) {
    const sleepDuration = durationMinutes >= 60 ? durationMinutes : 420;
    return {
      mode: 'sleep',
      totalDurationMinutes: sleepDuration,
      steps: [
        {
          type: 'sleep',
          durationMinutes: sleepDuration,
          label: `Sommeil Réparateur (${Math.floor(sleepDuration / 60)}h${sleepDuration % 60 ? sleepDuration % 60 + 'm' : '00'})`,
        },
      ],
    };
  }

  // 2. 45-minute task: 20 min focus + 5 min break + 20 min focus (Smart Work 45m rule)
  if (durationMinutes === 45) {
    return {
      mode: '45min',
      totalDurationMinutes: 45,
      steps: [
        { type: 'focus', durationMinutes: 20, label: 'Session 1 • Focus Profond (20 min)' },
        { type: 'break', durationMinutes: 5, label: 'Micro-Pause Récupération (5 min)' },
        { type: 'focus', durationMinutes: 20, label: 'Session 2 • Focus Profond (20 min)' },
      ],
    };
  }

  // 3. Short task (< 40 min): Single continuous focus block without interruption
  if (durationMinutes < 40) {
    return {
      mode: 'short',
      totalDurationMinutes: durationMinutes,
      steps: [
        {
          type: 'focus',
          durationMinutes: durationMinutes,
          label: `Sprint Focus Continu (${durationMinutes} min)`,
        },
      ],
    };
  }

  // 4. Long task (>= 60 min or >= 40 min): Standard continuous 25m focus + 5m break loops
  const steps: PomodoroCycleStep[] = [];
  let remaining = durationMinutes;
  let cycleNum = 1;

  while (remaining > 0) {
    if (remaining <= 25) {
      steps.push({
        type: 'focus',
        durationMinutes: remaining,
        label: `Sprint Final • Focus (${remaining} min)`,
      });
      break;
    }

    // Add 25 min focus
    steps.push({
      type: 'focus',
      durationMinutes: 25,
      label: `Cycle ${cycleNum} • Concentration Haute (25 min)`,
    });
    remaining -= 25;

    // Add break if remaining time exists
    if (remaining > 0) {
      const isLongBreak = cycleNum % 4 === 0 && remaining > 15;
      const breakDuration = isLongBreak ? 15 : 5;
      
      if (remaining <= breakDuration) {
        steps.push({
          type: isLongBreak ? 'long_break' : 'break',
          durationMinutes: remaining,
          label: `Pause Finale (${remaining} min)`,
        });
        break;
      } else {
        steps.push({
          type: isLongBreak ? 'long_break' : 'break',
          durationMinutes: breakDuration,
          label: isLongBreak ? `Grande Pause Régénérante (15 min)` : `Pause Éclair (5 min)`,
        });
        remaining -= breakDuration;
      }
    }
    cycleNum++;
  }

  return {
    mode: 'long',
    totalDurationMinutes: durationMinutes,
    steps,
  };
}

/**
 * Determine the adaptive mode badge title & color
 */
export function getAdaptiveModeDetails(mode: PomodoroAdaptiveMode, duration: number) {
  switch (mode) {
    case 'sleep':
      return {
        title: 'Mode Sommeil',
        subtitle: 'Bloc continu 7h sans interruption',
        badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
        icon: 'Moon',
      };
    case '45min':
      return {
        title: 'Smart 45 Min',
        subtitle: '20m focus + 5m pause + 20m focus',
        badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
        icon: 'Sparkles',
      };
    case 'short':
      return {
        title: 'Sprint Direct (<40m)',
        subtitle: 'Un seul bloc continu sans coupure',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
        icon: 'Zap',
      };
    case 'long':
      return {
        title: 'Cycles Réguliers (≥60m)',
        subtitle: 'Alternance 25m focus / 5m pause',
        badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
        icon: 'Repeat',
      };
    default:
      return {
        title: 'Personnalisé',
        subtitle: `${duration} min`,
        badgeColor: 'bg-stone-500/20 text-stone-300 border-stone-500/30',
        icon: 'Clock',
      };
  }
}

/**
 * Format seconds into mm:ss or hh:mm:ss
 */
export function formatTime(seconds: number): string {
  if (seconds < 0) seconds = 0;
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hrs > 0) {
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}
