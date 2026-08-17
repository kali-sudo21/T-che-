import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Pause, RotateCcw, Volume2, VolumeX, Maximize2, Minimize2, 
  Sparkles, Moon, Zap, Repeat, ChevronRight, CheckCircle, 
  Bell, Palette, Watch, Settings2, ArrowLeft, Flame
} from 'lucide-react';
import { WatchFace } from './WatchFace';
import { 
  WatchModel, WatchBackgroundTheme, Task, PomodoroSessionPlan, CyclePhase 
} from '../types';
import { calculateAdaptivePlan, formatTime, getAdaptiveModeDetails } from '../utils/pomodoroEngine';
import { 
  playWatchTick, playCountdownBeep, playTotalFocusChime, 
  playCompletionChime, startSleepAlarm, stopSleepAlarm 
} from '../utils/audio';
import confetti from 'canvas-confetti';

interface FullScreenTimerProps {
  activeTask?: Task | null;
  onClose?: () => void;
  onTaskComplete?: (taskId: string) => void;
  onFocusTimeAdded?: (minutes: number) => void;
  watchModel: WatchModel;
  onWatchModelChange: (model: WatchModel) => void;
  watchTheme: WatchBackgroundTheme;
  onWatchThemeChange: (theme: WatchBackgroundTheme) => void;
  isDelayEnabled: boolean;
  onToggleDelay: (enabled: boolean) => void;
  isTickingEnabled: boolean;
  onToggleTicking: (enabled: boolean) => void;
}

export const FullScreenTimer: React.FC<FullScreenTimerProps> = ({
  activeTask,
  onClose,
  onTaskComplete,
  onFocusTimeAdded,
  watchModel,
  onWatchModelChange,
  watchTheme,
  onWatchThemeChange,
  isDelayEnabled,
  onToggleDelay,
  isTickingEnabled,
  onToggleTicking,
}) => {
  // Duration in minutes (configurable 5m to 4800m, step 5m)
  const initialDuration = activeTask ? activeTask.durationMinutes : 25;
  const [customDurationMinutes, setCustomDurationMinutes] = useState<number>(initialDuration);
  
  // Adaptive Plan
  const [plan, setPlan] = useState<PomodoroSessionPlan>(() => 
    calculateAdaptivePlan(initialDuration, activeTask?.category, activeTask?.title)
  );

  // Active step in the plan
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const currentStep = plan.steps[currentStepIndex] || plan.steps[0];

  // Timer running state
  const [remainingSeconds, setRemainingSeconds] = useState<number>(currentStep.durationMinutes * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isDelayCountdown, setIsDelayCountdown] = useState<boolean>(false);
  const [delayCount, setDelayCount] = useState<number>(3);
  const [isWakeAlarmActive, setIsWakeAlarmActive] = useState<boolean>(false);
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const tickToggleRef = useRef<boolean>(false);

  // Update plan when task or duration changes
  useEffect(() => {
    const newPlan = calculateAdaptivePlan(
      customDurationMinutes, 
      activeTask?.category, 
      activeTask?.title
    );
    setPlan(newPlan);
    setCurrentStepIndex(0);
    setRemainingSeconds(newPlan.steps[0].durationMinutes * 60);
    setIsRunning(false);
    setIsDelayCountdown(false);
  }, [customDurationMinutes, activeTask]);

  // Handle 3-second delay countdown
  useEffect(() => {
    let delayTimer: ReturnType<typeof setInterval>;
    if (isDelayCountdown) {
      playCountdownBeep(false);
      delayTimer = setInterval(() => {
        setDelayCount((prev) => {
          if (prev <= 1) {
            clearInterval(delayTimer);
            setIsDelayCountdown(false);
            setIsRunning(true);
            playCountdownBeep(true);
            playTotalFocusChime();
            return 3;
          }
          playCountdownBeep(false);
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(delayTimer);
  }, [isDelayCountdown]);

  // Main countdown timer interval
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    if (isRunning && !isDelayCountdown) {
      interval = setInterval(() => {
        // Ticking audio
        if (isTickingEnabled) {
          tickToggleRef.current = !tickToggleRef.current;
          playWatchTick(tickToggleRef.current, 0.25);
        }

        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            // Step completed
            handleStepComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isRunning, isDelayCountdown, isTickingEnabled, currentStepIndex, plan]);

  // When step completes
  const handleStepComplete = () => {
    const completedStep = plan.steps[currentStepIndex];
    if (completedStep.type === 'focus' || completedStep.type === 'sleep') {
      onFocusTimeAdded?.(completedStep.durationMinutes);
    }

    // If sleep step finished
    if (completedStep.type === 'sleep') {
      setIsRunning(false);
      setIsWakeAlarmActive(true);
      startSleepAlarm();
      return;
    }

    // Check if more steps exist
    if (currentStepIndex < plan.steps.length - 1) {
      const nextIdx = currentStepIndex + 1;
      setCurrentStepIndex(nextIdx);
      const nextStep = plan.steps[nextIdx];
      setRemainingSeconds(nextStep.durationMinutes * 60);
      playCompletionChime();
      // Auto-continue or pause
      setIsRunning(true);
    } else {
      // Entire session complete!
      setIsRunning(false);
      playCompletionChime();
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#f59e0b', '#10b981', '#fbbf24', '#ffffff'],
      });
      if (activeTask) {
        onTaskComplete?.(activeTask.id);
      }
    }
  };

  const handleStartPause = () => {
    if (isRunning) {
      setIsRunning(false);
    } else {
      if (isDelayEnabled && remainingSeconds === currentStep.durationMinutes * 60) {
        setIsDelayCountdown(true);
        setDelayCount(3);
      } else {
        setIsRunning(true);
        playTotalFocusChime();
      }
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setIsDelayCountdown(false);
    setRemainingSeconds(currentStep.durationMinutes * 60);
    stopSleepAlarm();
    setIsWakeAlarmActive(false);
  };

  const toggleNativeFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(() => {});
      setIsNativeFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsNativeFullscreen(false);
    }
  };

  // Background gradient class based on chosen theme
  const getThemeBackground = () => {
    switch (watchTheme) {
      case 'emerald_steel':
        return 'radial-guilloche-emerald bg-emerald-950/90';
      case 'celestial_blue':
        return 'radial-guilloche-celestial bg-slate-950/95';
      case 'gold_obsidian':
      default:
        return 'radial-guilloche-gold bg-stone-950/95';
    }
  };

  const modeDetails = getAdaptiveModeDetails(plan.mode, customDurationMinutes);

  return (
    <div
      ref={containerRef}
      className={`fixed inset-0 z-50 flex flex-col justify-between p-4 md:p-8 select-none transition-colors duration-700 overflow-y-auto ${getThemeBackground()}`}
      id="fullscreen-pomodoro-timer"
    >
      {/* 3-SECOND DELAY OVERLAY */}
      {isDelayCountdown && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="text-stone-400 font-cinzel text-lg tracking-widest uppercase mb-4">
            Mise en Focus Totale
          </div>
          <div className="w-32 h-32 rounded-full border-4 border-amber-500/80 flex items-center justify-center animate-pulse">
            <span className="text-7xl font-cinzel font-black text-amber-400">
              {delayCount}
            </span>
          </div>
          <p className="text-stone-300 mt-6 text-sm">Préparez votre posture & respirez profondément...</p>
        </div>
      )}

      {/* SLEEP WAKE-UP ALARM MODAL */}
      {isWakeAlarmActive && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-indigo-950/90 backdrop-blur-lg p-6 text-center animate-fadeIn">
          <div className="w-20 h-20 rounded-full bg-indigo-500/20 border-2 border-indigo-400 flex items-center justify-center mb-6 animate-bounce">
            <Bell className="w-10 h-10 text-indigo-300" />
          </div>
          <h2 className="text-3xl font-cinzel font-bold text-indigo-100 mb-2">Réveil Harmonie • 𝕊𝕎 𝔽𝕠𝕔𝕦𝕤</h2>
          <p className="text-indigo-200/80 max-w-md mb-8">
            Votre cycle de sommeil réparateur est accompli avec succès. Vous êtes revitalisé pour aborder vos priorités du jour !
          </p>
          <button
            onClick={() => {
              stopSleepAlarm();
              setIsWakeAlarmActive(false);
            }}
            className="px-8 py-3 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 font-bold tracking-wide shadow-lg shadow-amber-500/30 hover:scale-105 active:scale-95 transition-all"
          >
            Éteindre l'alarme & Démarrer ma journée
          </button>
        </div>
      )}

      {/* TOP BAR: Navigation, Mode badge, Theme & Fullscreen controls */}
      <header className="flex items-center justify-between w-full max-w-4xl mx-auto z-10">
        <button
          onClick={onClose}
          id="btn-timer-back"
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-stone-900/80 border border-stone-800 text-stone-300 hover:text-white hover:border-amber-500/40 transition-all text-xs font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour</span>
        </button>

        {/* Adaptive mode badge */}
        <div className={`flex items-center gap-2 px-3.5 py-1 rounded-full border text-xs font-semibold ${modeDetails.badgeColor}`}>
          <span className="w-2 h-2 rounded-full bg-current animate-ping" />
          <span>{modeDetails.title}</span>
          <span className="text-stone-400">• {modeDetails.subtitle}</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Audio ticking toggle */}
          <button
            onClick={() => onToggleTicking(!isTickingEnabled)}
            title={isTickingEnabled ? 'Désactiver le tic-tac mécanique' : 'Activer le tic-tac mécanique'}
            className={`p-2 rounded-full border transition-all ${
              isTickingEnabled 
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-300' 
                : 'bg-stone-900/80 border-stone-800 text-stone-500'
            }`}
          >
            {isTickingEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Watch Face & Theme settings modal toggle */}
          <button
            onClick={() => setShowSettingsModal(!showSettingsModal)}
            title="Personnaliser le modèle Rolex & Thème"
            className="p-2 rounded-full bg-stone-900/80 border border-stone-800 text-stone-300 hover:border-amber-500/40 hover:text-amber-300 transition-all"
          >
            <Palette className="w-4 h-4" />
          </button>

          {/* Fullscreen toggle */}
          <button
            onClick={toggleNativeFullscreen}
            title="Plein écran immersif"
            className="p-2 rounded-full bg-stone-900/80 border border-stone-800 text-stone-300 hover:border-amber-500/40 hover:text-amber-300 transition-all"
          >
            {isNativeFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* SETTINGS POPUP MODAL */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-5 animate-scaleIn">
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <h3 className="text-lg font-cinzel font-bold text-stone-100 flex items-center gap-2">
                <Watch className="w-5 h-5 text-amber-400" />
                Personnalisation Horlogère
              </h3>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="text-stone-400 hover:text-white text-sm"
              >
                Fermer
              </button>
            </div>

            {/* 1. Watch Models */}
            <div>
              <label className="text-xs text-stone-400 uppercase tracking-wider block mb-2 font-semibold">
                Modèle de porté Rolex
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'oyster', label: 'Oyster Perpetual', desc: 'Fluted Bezel' },
                  { id: 'cosmograph', label: 'Cosmograph Chrono', desc: 'Tachymètre' },
                  { id: 'cellini', label: 'Cellini Master', desc: 'Minimaliste' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => onWatchModelChange(item.id as WatchModel)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      watchModel === item.id
                        ? 'border-amber-500 bg-amber-500/15 text-amber-200'
                        : 'border-stone-800 bg-stone-950 text-stone-400 hover:border-stone-700'
                    }`}
                  >
                    <div className="text-xs font-bold">{item.label}</div>
                    <div className="text-[10px] text-stone-500">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Theme Backgrounds */}
            <div>
              <label className="text-xs text-stone-400 uppercase tracking-wider block mb-2 font-semibold">
                Thème & Cadran de Fond
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'gold_obsidian', label: 'Or Royal & Obsidian', color: 'bg-amber-900/40 border-amber-600' },
                  { id: 'emerald_steel', label: 'Émeraude & Acier 904L', color: 'bg-emerald-950 border-emerald-500' },
                  { id: 'celestial_blue', label: 'Bleu Céleste Nébuleuse', color: 'bg-slate-900 border-sky-500' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => onWatchThemeChange(item.id as WatchBackgroundTheme)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      watchTheme === item.id
                        ? `border-amber-400 ${item.color} text-white`
                        : 'border-stone-800 bg-stone-950 text-stone-400 hover:border-stone-700'
                    }`}
                  >
                    <div className="text-xs font-bold">{item.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Launch Delay 3s */}
            <div className="flex items-center justify-between pt-2 border-t border-stone-800">
              <div>
                <div className="text-sm font-semibold text-stone-200">Retardateur de lancement (3s)</div>
                <div className="text-xs text-stone-400">Compte à rebours avant le départ</div>
              </div>
              <button
                onClick={() => onToggleDelay(!isDelayEnabled)}
                className={`w-12 h-6 rounded-full transition-colors relative ${
                  isDelayEnabled ? 'bg-amber-500' : 'bg-stone-700'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    isDelayEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ACTIVE TASK BANNER (If linked) */}
      {activeTask && (
        <div className="w-full max-w-xl mx-auto my-2 p-3 rounded-2xl bg-stone-900/70 border border-stone-800/80 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 overflow-hidden">
            <span className={`px-2 py-0.5 rounded text-[11px] font-extrabold uppercase ${
              activeTask.priority === 1 ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' :
              activeTask.priority === 2 ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
              'bg-blue-500/20 text-blue-300 border border-blue-500/40'
            }`}>
              P{activeTask.priority}
            </span>
            <div className="truncate">
              <h4 className="text-sm font-semibold text-stone-100 truncate">{activeTask.title}</h4>
              {activeTask.description && (
                <p className="text-xs text-stone-400 truncate">{activeTask.description}</p>
              )}
            </div>
          </div>

          <button
            onClick={() => onTaskComplete?.(activeTask.id)}
            className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500 hover:text-stone-950 transition-all text-xs font-bold whitespace-nowrap"
          >
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Valider</span>
          </button>
        </div>
      )}

      {/* CENTER STAGE: LUXURY HAUTE HORLOGERIE CHRONOMETER & DIGITAL DISPLAY */}
      <main className="flex-1 flex flex-col items-center justify-center my-4">
        {/* Rolex Watch Face */}
        <div className="transform scale-95 sm:scale-100 transition-transform">
          <WatchFace
            model={watchModel}
            theme={watchTheme}
            remainingSeconds={remainingSeconds}
            totalDurationSeconds={currentStep.durationMinutes * 60}
            phase={currentStep.type}
            isRunning={isRunning}
            size={310}
          />
        </div>

        {/* Digital Time & Phase Info */}
        <div className="mt-6 text-center space-y-1">
          <div className="text-4xl sm:text-5xl font-mono-luxury font-bold tracking-tight text-stone-100 drop-shadow-md">
            {formatTime(remainingSeconds)}
          </div>
          <div className="text-xs sm:text-sm font-medium text-amber-400/90 tracking-wide font-cinzel">
            {currentStep.label}
          </div>

          {/* Multi-step progression pills */}
          {plan.steps.length > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              {plan.steps.map((s, idx) => (
                <div
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === currentStepIndex
                      ? 'w-8 bg-amber-400'
                      : idx < currentStepIndex
                      ? 'w-4 bg-emerald-500'
                      : 'w-4 bg-stone-700'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* PRIMARY ACTION CONTROLS */}
        <div className="flex items-center justify-center gap-4 mt-6">
          <button
            onClick={handleReset}
            id="btn-timer-reset"
            title="Réinitialiser"
            className="p-3.5 rounded-full bg-stone-900 border border-stone-800 text-stone-400 hover:text-white hover:border-stone-700 active:scale-95 transition-all"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            onClick={handleStartPause}
            id="btn-timer-play-pause"
            className={`flex items-center justify-center w-16 h-16 rounded-full font-bold shadow-2xl transition-all active:scale-90 ${
              isRunning
                ? 'bg-rose-500 text-white shadow-rose-500/40 hover:bg-rose-600'
                : 'bg-gradient-to-tr from-amber-500 via-amber-400 to-amber-500 text-stone-950 shadow-amber-500/40 hover:scale-105'
            }`}
          >
            {isRunning ? <Pause className="w-7 h-7 fill-current" /> : <Play className="w-7 h-7 fill-current ml-1" />}
          </button>

          <button
            onClick={() => handleStepComplete()}
            id="btn-timer-skip"
            title="Passer au cycle suivant"
            className="p-3.5 rounded-full bg-stone-900 border border-stone-800 text-stone-400 hover:text-white hover:border-stone-700 active:scale-95 transition-all"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </main>

      {/* FOOTER: DURATION CUSTOMIZER (5m to 4800m in 5m steps) & RAPID PRESETS */}
      <footer className="w-full max-w-2xl mx-auto space-y-3 z-10">
        {/* Quick presets */}
        <div className="flex items-center justify-center gap-1.5 sm:gap-2 flex-wrap">
          {[
            { label: '5m Sprint', mins: 5 },
            { label: '15m Express', mins: 15 },
            { label: '25m Pomodoro', mins: 25 },
            { label: '45m Smart Focus', mins: 45 },
            { label: '60m Long', mins: 60 },
            { label: '90m Master', mins: 90 },
            { label: '😴 7h Sommeil (420m)', mins: 420 },
          ].map((preset) => (
            <button
              key={preset.mins}
              onClick={() => {
                setCustomDurationMinutes(preset.mins);
              }}
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                customDurationMinutes === preset.mins
                  ? 'bg-amber-500 text-stone-950 border-amber-400 shadow-md shadow-amber-500/20'
                  : 'bg-stone-900/80 border-stone-800 text-stone-400 hover:text-stone-200 hover:border-stone-700'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Fine Duration Slider (5m to 4800m, step 5m) */}
        <div className="p-3 rounded-2xl bg-stone-900/60 border border-stone-800/80 backdrop-blur-sm flex items-center justify-between gap-4">
          <button
            onClick={() => setCustomDurationMinutes((m) => Math.max(5, m - 5))}
            className="w-8 h-8 rounded-lg bg-stone-800 text-stone-300 font-bold hover:bg-stone-700 active:scale-95"
          >
            -5
          </button>

          <div className="flex-1 flex flex-col items-center">
            <div className="text-xs text-stone-400 font-medium">
              Durée personnalisée : <span className="text-amber-400 font-bold">{customDurationMinutes} min</span> ({Math.floor(customDurationMinutes / 60)}h {customDurationMinutes % 60}m)
            </div>
            <input
              type="range"
              min={5}
              max={4800}
              step={5}
              value={customDurationMinutes}
              onChange={(e) => setCustomDurationMinutes(Number(e.target.value))}
              className="w-full h-1.5 bg-stone-700 rounded-lg appearance-none cursor-pointer accent-amber-500 mt-2"
            />
          </div>

          <button
            onClick={() => setCustomDurationMinutes((m) => Math.min(4800, m + 5))}
            className="w-8 h-8 rounded-lg bg-stone-800 text-stone-300 font-bold hover:bg-stone-700 active:scale-95"
          >
            +5
          </button>
        </div>
      </footer>
    </div>
  );
};
