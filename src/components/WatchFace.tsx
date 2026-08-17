import React, { useMemo } from 'react';
import { WatchModel, WatchBackgroundTheme, CyclePhase } from '../types';

interface WatchFaceProps {
  model: WatchModel;
  theme: WatchBackgroundTheme;
  remainingSeconds: number;
  totalDurationSeconds: number;
  phase: CyclePhase;
  isRunning: boolean;
  size?: number; // width/height in px (default 320)
}

export const WatchFace: React.FC<WatchFaceProps> = ({
  model,
  theme,
  remainingSeconds,
  totalDurationSeconds,
  phase,
  isRunning,
  size = 320,
}) => {
  const now = new Date();
  const currentDay = now.getDate();

  // Progress percentage (0 to 1)
  const progress = totalDurationSeconds > 0 
    ? Math.max(0, Math.min(1, 1 - remainingSeconds / totalDurationSeconds))
    : 0;

  // Hand angles
  // Second hand: smooth rotation (either sync to real time seconds or remaining countdown cycle)
  const secondsAngle = ((totalDurationSeconds - remainingSeconds) % 60) * 6; // 360 deg in 60s
  // Minute hand: 360 deg over total duration
  const minutesAngle = progress * 360;
  // Hour hand: subtle movement
  const hoursAngle = (progress * 30) % 360;

  // Colors based on theme
  const themeColors = useMemo(() => {
    switch (theme) {
      case 'emerald_steel':
        return {
          bezelOuter: '#1e293b',
          bezelInner: '#064e3b',
          dialBg: 'radial-gradient(circle, #065f46 0%, #022c22 70%, #011913 100%)',
          accent: '#10b981', // emerald
          accentSecondary: '#6ee7b7',
          markerColor: '#f8fafc',
          handColor: '#f1f5f9',
          secondHandColor: '#34d399',
          textGold: '#cbd5e1',
          lume: '#10b981',
          bezelRingBorder: '#475569',
          glowClass: 'emerald-glow',
        };
      case 'celestial_blue':
        return {
          bezelOuter: '#0f172a',
          bezelInner: '#1e1b4b',
          dialBg: 'radial-gradient(circle, #1e293b 0%, #0f172a 75%, #020617 100%)',
          accent: '#38bdf8', // sky/sapphire
          accentSecondary: '#818cf8',
          markerColor: '#e0f2fe',
          handColor: '#f8fafc',
          secondHandColor: '#38bdf8',
          textGold: '#93c5fd',
          lume: '#38bdf8',
          bezelRingBorder: '#334155',
          glowClass: 'blue-glow',
        };
      case 'gold_obsidian':
      default:
        return {
          bezelOuter: '#27272a',
          bezelInner: '#18181b',
          dialBg: 'radial-gradient(circle, #1c1917 0%, #0c0a09 80%, #000000 100%)',
          accent: '#f59e0b', // 18k royal gold
          accentSecondary: '#fbbf24',
          markerColor: '#fef3c7',
          handColor: '#fbbf24',
          secondHandColor: '#f59e0b',
          textGold: '#d97706',
          lume: '#fef08a',
          bezelRingBorder: '#78350f',
          glowClass: 'gold-glow',
        };
    }
  }, [theme]);

  // Phase color indicator
  const phaseColor = useMemo(() => {
    switch (phase) {
      case 'break':
      case 'long_break':
        return '#10b981'; // Green
      case 'sleep':
        return '#818cf8'; // Indigo
      case 'focus':
      default:
        return themeColors.accent;
    }
  }, [phase, themeColors]);

  // SVG dimensions
  const center = size / 2;
  const radius = center - 18;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - progress * circumference;

  return (
    <div 
      className={`relative rounded-full select-none transition-all duration-700 flex items-center justify-center ${themeColors.glowClass}`}
      style={{ width: size, height: size }}
      id="rolex-haute-horlogerie-dial"
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="w-full h-full transform transition-transform"
      >
        <defs>
          {/* Metallic radial gradients */}
          <radialGradient id={`dial-grad-${theme}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={theme === 'gold_obsidian' ? '#292524' : theme === 'emerald_steel' ? '#065f46' : '#1e293b'} />
            <stop offset="85%" stopColor={theme === 'gold_obsidian' ? '#0c0a09' : theme === 'emerald_steel' ? '#022c22' : '#0a0f1d'} />
            <stop offset="100%" stopColor="#000000" />
          </radialGradient>

          <linearGradient id={`gold-bevel-${theme}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={themeColors.accentSecondary} />
            <stop offset="35%" stopColor={themeColors.accent} />
            <stop offset="70%" stopColor="#78350f" />
            <stop offset="100%" stopColor={themeColors.accentSecondary} />
          </linearGradient>

          <linearGradient id={`steel-grad`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="50%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>

          <filter id="lume-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          <pattern id="guilloche" width="12" height="12" patternUnits="userSpaceOnUse">
            <path d="M 0 6 Q 6 0 12 6 Q 6 12 0 6" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
          </pattern>
        </defs>

        {/* 1. OUTER CASE / BEZEL */}
        {model === 'oyster' && (
          // Fluted Bezel (Rolex Datejust / Day-Date style ridges)
          <g>
            <circle cx={center} cy={center} r={center - 3} fill="url(#steel-grad)" stroke={themeColors.accent} strokeWidth="1.5" />
            {Array.from({ length: 60 }).map((_, i) => {
              const angle = (i * 6 * Math.PI) / 180;
              const x1 = center + (center - 12) * Math.cos(angle);
              const y1 = center + (center - 12) * Math.sin(angle);
              const x2 = center + (center - 4) * Math.cos(angle);
              const y2 = center + (center - 4) * Math.sin(angle);
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={i % 5 === 0 ? themeColors.accentSecondary : 'rgba(255,255,255,0.2)'}
                  strokeWidth={i % 5 === 0 ? '2' : '1'}
                />
              );
            })}
          </g>
        )}

        {model === 'cosmograph' && (
          // Tachymeter Bezel (Rolex Daytona style)
          <g>
            <circle cx={center} cy={center} r={center - 2} fill="#09090b" stroke="#3f3f46" strokeWidth="3" />
            <circle cx={center} cy={center} r={center - 10} fill="#18181b" stroke={themeColors.accent} strokeWidth="1" />
            {/* Tachymeter text snippets */}
            {['UNITS / HR', '400', '300', '240', '200', '160', '120', '100', '80', '60'].map((label, idx) => {
              const ang = -90 + idx * 36;
              const rad = (ang * Math.PI) / 180;
              const tx = center + (center - 7) * Math.cos(rad);
              const ty = center + (center - 7) * Math.sin(rad);
              return (
                <text
                  key={idx}
                  x={tx}
                  y={ty}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="rgba(255,255,255,0.7)"
                  fontSize={size < 280 ? '5' : '6.5'}
                  fontWeight="700"
                  fontFamily="sans-serif"
                  transform={`rotate(${ang + 90}, ${tx}, ${ty})`}
                >
                  {label}
                </text>
              );
            })}
          </g>
        )}

        {model === 'cellini' && (
          // Ultra Slim Double Bezel (Domed & Fluted)
          <g>
            <circle cx={center} cy={center} r={center - 3} fill="none" stroke={`url(#gold-bevel-${theme})`} strokeWidth="3" />
            <circle cx={center} cy={center} r={center - 8} fill="#0c0a09" stroke="rgba(255,255,255,0.15)" strokeWidth="0.75" />
          </g>
        )}

        {/* 2. MAIN DIAL FACE */}
        <circle cx={center} cy={center} r={radius} fill={`url(#dial-grad-${theme})`} />
        {/* Subtle guilloché pattern overlay */}
        <circle cx={center} cy={center} r={radius - 1} fill="url(#guilloche)" />

        {/* 3. CIRCULAR PROGRESS RING (Pomodoro Session Progress) */}
        <circle
          cx={center}
          cy={center}
          r={radius - 4}
          fill="none"
          stroke="rgba(255, 255, 255, 0.08)"
          strokeWidth="3.5"
        />
        <circle
          cx={center}
          cy={center}
          r={radius - 4}
          fill="none"
          stroke={phaseColor}
          strokeWidth="4"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${center} ${center})`}
          className="transition-all duration-300"
          filter="url(#lume-glow)"
        />

        {/* 4. HOUR & MINUTE MARKERS (Indexes) */}
        {Array.from({ length: 60 }).map((_, i) => {
          const angle = (i * 6 * Math.PI) / 180;
          const isMajorHour = i % 5 === 0;
          const markerLen = isMajorHour ? 14 : 6;
          const innerR = radius - 8 - markerLen;
          const outerR = radius - 8;

          const x1 = center + innerR * Math.sin(angle);
          const y1 = center - innerR * Math.cos(angle);
          const x2 = center + outerR * Math.sin(angle);
          const y2 = center - outerR * Math.cos(angle);

          if (isMajorHour) {
            // High luxury baton / luminescent index
            return (
              <g key={i}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={themeColors.handColor}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                {/* Tritium / Chromalight Lume core */}
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={themeColors.lume}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </g>
            );
          }

          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="rgba(255,255,255,0.25)"
              strokeWidth="1"
            />
          );
        })}

        {/* 5. COSMOGRAPH SUBDIALS (If model === 'cosmograph') */}
        {model === 'cosmograph' && (
          <g>
            {/* Subdial 1 (Left: 60s live cycle) */}
            <g transform={`translate(${center - 48}, ${center})`}>
              <circle cx="0" cy="0" r="22" fill="#09090b" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
              <text x="0" y="7" textAnchor="middle" fill={themeColors.accent} fontSize="7" fontWeight="700" fontFamily="sans-serif">
                FOCUS
              </text>
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="-16"
                stroke={themeColors.accentSecondary}
                strokeWidth="1.5"
                transform={`rotate(${secondsAngle})`}
              />
              <circle cx="0" cy="0" r="2" fill="#fff" />
            </g>

            {/* Subdial 2 (Right: 30m Progress) */}
            <g transform={`translate(${center + 48}, ${center})`}>
              <circle cx="0" cy="0" r="22" fill="#09090b" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
              <text x="0" y="7" textAnchor="middle" fill={themeColors.accent} fontSize="7" fontWeight="700" fontFamily="sans-serif">
                CYCLE
              </text>
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="-16"
                stroke={themeColors.accentSecondary}
                strokeWidth="1.5"
                transform={`rotate(${progress * 360})`}
              />
              <circle cx="0" cy="0" r="2" fill="#fff" />
            </g>
          </g>
        )}

        {/* 6. BRANDING & DIAL INSCRIPTION */}
        <g textAnchor="middle">
          {/* Rolex Coronet Crown */}
          <path
            d={`M ${center - 8} ${center - 68} L ${center - 5} ${center - 58} L ${center} ${center - 68} L ${center + 5} ${center - 58} L ${center + 8} ${center - 68} L ${center + 6} ${center - 54} L ${center - 6} ${center - 54} Z`}
            fill={themeColors.accent}
          />
          {/* Coronet bottom ring */}
          <ellipse cx={center} cy={center - 52} rx="6" ry="1.5" fill={themeColors.accent} />

          {/* Brand Name */}
          <text
            x={center}
            y={center - 36}
            fill={themeColors.accentSecondary}
            fontSize={size < 280 ? '10' : '12'}
            fontWeight="800"
            letterSpacing="2"
            fontFamily="Cinzel, serif"
          >
            𝕊𝕎 𝔽𝕆ℂ𝕌𝕊
          </text>

          {/* Model Subtitle */}
          <text
            x={center}
            y={center - 24}
            fill="rgba(255,255,255,0.7)"
            fontSize="7"
            letterSpacing="1.5"
            fontWeight="600"
            fontFamily="sans-serif"
          >
            {model === 'oyster' ? 'OYSTER PERPETUAL' : model === 'cosmograph' ? 'COSMOGRAPH CHRONO' : 'CELLINI MASTER'}
          </text>

          {/* Lower Dial Certification Inscription */}
          <text
            x={center}
            y={center + 38}
            fill="rgba(255,255,255,0.75)"
            fontSize="6.5"
            letterSpacing="1"
            fontWeight="700"
            fontFamily="sans-serif"
          >
            SUPERLATIVE FOCUS
          </text>
          <text
            x={center}
            y={center + 48}
            fill="rgba(255,255,255,0.5)"
            fontSize="5.5"
            letterSpacing="0.8"
            fontFamily="sans-serif"
          >
            OFFICIALLY CERTIFIED
          </text>
          <text
            x={center}
            y={center + (radius - 12)}
            fill="rgba(255,255,255,0.4)"
            fontSize="5"
            letterSpacing="1"
            fontFamily="sans-serif"
          >
            SWISS FOCUS MADE
          </text>
        </g>

        {/* 7. DATE APERTURE (CYCLOPS EYE AT 3 O'CLOCK) */}
        {model !== 'cellini' && (
          <g transform={`translate(${center + radius - 38}, ${center - 9})`}>
            {/* Magnifying Cyclops border */}
            <rect
              x="-2"
              y="-2"
              width="24"
              height="20"
              rx="4"
              fill="rgba(255,255,255,0.12)"
              stroke={themeColors.accent}
              strokeWidth="1.2"
            />
            {/* White date disc */}
            <rect x="0" y="0" width="20" height="16" rx="2" fill="#ffffff" />
            <text
              x="10"
              y="12"
              textAnchor="middle"
              fill="#0f172a"
              fontSize="10"
              fontWeight="800"
              fontFamily="sans-serif"
            >
              {currentDay}
            </text>
          </g>
        )}

        {/* 8. HANDS (Hours, Minutes, Smooth Sweeping Chrono Seconds) */}
        {/* Hour Hand (Mercedes style or Sleek Baton) */}
        <g transform={`rotate(${hoursAngle} ${center} ${center})`}>
          <polygon
            points={`${center - 3.5},${center + 12} ${center - 2.5},${center - (radius * 0.45)} ${center},${center - (radius * 0.52)} ${center + 2.5},${center - (radius * 0.45)} ${center + 3.5},${center + 12}`}
            fill={themeColors.handColor}
            stroke="#000"
            strokeWidth="0.5"
          />
          {/* Lume insert */}
          <circle
            cx={center}
            cy={center - (radius * 0.32)}
            r="4.5"
            fill={themeColors.lume}
            stroke={themeColors.handColor}
            strokeWidth="1"
          />
        </g>

        {/* Minute Hand (Long sword hand) */}
        <g transform={`rotate(${minutesAngle} ${center} ${center})`}>
          <polygon
            points={`${center - 2.5},${center + 14} ${center - 2},${center - (radius * 0.72)} ${center},${center - (radius * 0.8)} ${center + 2},${center - (radius * 0.72)} ${center + 2.5},${center + 14}`}
            fill={themeColors.handColor}
            stroke="#000"
            strokeWidth="0.5"
          />
          {/* Lume core line */}
          <line
            x1={center}
            y1={center + 5}
            x2={center}
            y2={center - (radius * 0.68)}
            stroke={themeColors.lume}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>

        {/* Center Pinion / Cannon Pinion Cap */}
        <circle cx={center} cy={center} r="6" fill={themeColors.handColor} stroke="#000" strokeWidth="0.8" />
        <circle cx={center} cy={center} r="3" fill="#18181b" />

        {/* Second Hand (High precision sweeping chronograph needle) */}
        <g transform={`rotate(${secondsAngle} ${center} ${center})`}>
          {/* Counter-weight with Rolex bubble */}
          <line
            x1={center}
            y1={center + 24}
            x2={center}
            y2={center - (radius * 0.88)}
            stroke={themeColors.secondHandColor}
            strokeWidth="1.4"
          />
          {/* Lume circle on tip */}
          <circle
            cx={center}
            cy={center - (radius * 0.6)}
            r="3"
            fill={themeColors.lume}
            stroke={themeColors.secondHandColor}
            strokeWidth="1"
          />
          <circle
            cx={center}
            cy={center + 16}
            r="2"
            fill={themeColors.secondHandColor}
          />
        </g>

        {/* Center ruby jewel */}
        <circle cx={center} cy={center} r="1.5" fill="#ef4444" />
      </svg>
    </div>
  );
};
