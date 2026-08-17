/**
 * Haute Horlogerie Web Audio Synthesizer
 * Offline crystal-clear acoustic engine for ticks, alarms, chimes and bells.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Mechanical watch escapement tick (Subtle Rolex tick/tock)
 */
export function playWatchTick(isTock = false, volume = 0.3): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    const freq = isTock ? 3200 : 3800;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.012);

    filter.type = 'highpass';
    filter.frequency.setValueAtTime(2400, ctx.currentTime);

    gain.gain.setValueAtTime(volume * 0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.015);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.018);
  } catch (e) {
    console.error('Audio tick error', e);
  }
}

/**
 * 3-second delay countdown beep
 */
export function playCountdownBeep(isFinal = false, volume = 0.5): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const freq = isFinal ? 1046.5 : 587.33; // C6 or D5
    const duration = isFinal ? 0.35 : 0.12;

    osc.type = isFinal ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    gain.gain.setValueAtTime(volume * 0.6, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration + 0.05);
  } catch (e) {
    console.error('Audio countdown error', e);
  }
}

/**
 * Total Focus Chime (Resonant crystal bell)
 */
export function playTotalFocusChime(volume = 0.6): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6 chord
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);

      gain.gain.setValueAtTime(0, ctx.currentTime + idx * 0.08);
      gain.gain.linearRampToValueAtTime(volume * 0.4, ctx.currentTime + idx * 0.08 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.08 + 2.5);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + idx * 0.08);
      osc.stop(ctx.currentTime + idx * 0.08 + 2.6);
    });
  } catch (e) {
    console.error('Audio focus chime error', e);
  }
}

/**
 * Task completion luxury fanfare (Rolex Grand Sonnerie inspired)
 */
export function playCompletionChime(volume = 0.7): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    // Westminster quarters chime sequence
    const notes = [523.25, 659.25, 587.33, 392.00, 523.25, 783.99]; // C5, E5, D5, G4, C5, G5
    const times = [0, 0.2, 0.4, 0.6, 0.9, 1.2];

    notes.forEach((freq, i) => {
      const startTime = ctx.currentTime + times[i];
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(volume * 0.5, startTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.8);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 1.9);
    });
  } catch (e) {
    console.error('Audio completion error', e);
  }
}

/**
 * Peaceful wake-up / Sleep end alarm loop
 */
let sleepAlarmInterval: ReturnType<typeof setInterval> | null = null;

export function startSleepAlarm(volume = 0.8): void {
  stopSleepAlarm();
  const playArpeggio = () => {
    const ctx = getAudioContext();
    if (!ctx) return;

    const harpNotes = [440, 554.37, 659.25, 880, 1108.73, 1318.51]; // A major soothing harp
    harpNotes.forEach((freq, idx) => {
      const startTime = ctx.currentTime + idx * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(volume * 0.45, startTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 2.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 2.3);
    });
  };

  playArpeggio();
  sleepAlarmInterval = setInterval(playArpeggio, 3500);
}

export function stopSleepAlarm(): void {
  if (sleepAlarmInterval) {
    clearInterval(sleepAlarmInterval);
    sleepAlarmInterval = null;
  }
}

/**
 * 1-minute before task alert
 */
export function playUpcomingTaskAlert(volume = 0.6): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const notes = [659.25, 880]; // E5 to A5
    notes.forEach((freq, i) => {
      const startTime = ctx.currentTime + i * 0.15;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(volume * 0.5, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.8);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.9);
    });
  } catch (e) {
    console.error('Audio upcoming alert error', e);
  }
}
