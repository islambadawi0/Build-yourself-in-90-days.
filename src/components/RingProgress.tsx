import React from 'react';

interface RingProgressProps {
  value: number;
  max: number;
  size?: number;
  strokeWidth?: number;
  accentColor?: string;
  centerLabel?: string;
  subLabel?: string;
}

export const RingProgress: React.FC<RingProgressProps> = ({
  value,
  max,
  size = 84,
  strokeWidth = 7,
  accentColor = 'var(--accent-hex, #3B82F6)',
  centerLabel,
  subLabel,
}) => {
  const safeMax = max <= 0 ? 1 : max;
  const ratio = Math.min(1, Math.max(0, value / safeMax));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - ratio * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          className="stroke-slate-200 dark:stroke-slate-800"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={accentColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-300 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight">
        <span className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums font-mono">
          {centerLabel ?? `${Math.round(ratio * 100)}%`}
        </span>
        {subLabel ? (
          <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {subLabel}
          </span>
        ) : null}
      </div>
    </div>
  );
};
