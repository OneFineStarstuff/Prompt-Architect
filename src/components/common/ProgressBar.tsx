import React from 'react';

interface ProgressBarProps {
  value: number; // 0-100
  label?: string;
  subLabel?: string;
  threshold?: number;
  height?: 'sm' | 'md' | 'lg';
  color?: string; // hex or tailwind class
  showPercentage?: boolean;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  label,
  subLabel,
  threshold,
  height = 'md',
  color = '#10B981',
  showPercentage = true,
  className = ''
}) => {
  const clampedVal = Math.min(100, Math.max(0, value));

  const heightClasses = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-4'
  };

  return (
    <div className={`w-full ${className}`}>
      {(label || showPercentage) && (
        <div className="flex items-center justify-between text-xs mb-1.5 font-medium">
          <span className="text-gray-300">{label}</span>
          <div className="flex items-center gap-2">
            {subLabel && <span className="text-gray-400 font-mono text-[11px]">{subLabel}</span>}
            {showPercentage && (
              <span className="font-mono text-gray-200 tabular-nums">
                {clampedVal.toFixed(1)}%
              </span>
            )}
          </div>
        </div>
      )}

      <div className={`relative w-full rounded-full bg-gray-800 overflow-hidden ${heightClasses[height]}`}>
        {/* Fill bar */}
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${clampedVal}%`, backgroundColor: color }}
        />

        {/* Threshold marker */}
        {threshold !== undefined && (
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-red-400 z-10"
            style={{ left: `${threshold}%` }}
            title={`Threshold: ${threshold}%`}
          />
        )}
      </div>
    </div>
  );
};
