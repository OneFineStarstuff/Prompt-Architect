import React, { useId } from 'react';

interface SparklineChartProps {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
  fillOpacity?: number;
  threshold?: number;
  className?: string;
  label?: string;
}

export const SparklineChart: React.FC<SparklineChartProps> = ({
  data,
  width = 140,
  height = 36,
  color = '#10B981', // emerald-500
  fillOpacity = 0.15,
  threshold,
  className = '',
  label = 'Telemetry trend sparkline'
}) => {
  const reactId = useId();
  const safeGradientId = `sparkline-grad-${reactId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  if (!data || data.length < 2) {
    return (
      <div
        role="img"
        aria-label={`${label}: awaiting sufficient telemetry samples`}
        className="h-9 w-32 bg-gray-900/50 border border-gray-800 rounded flex items-center justify-center text-[10px] font-mono text-gray-500"
      >
        No trend data
      </div>
    );
  }

  const minVal = Math.min(...data);
  const maxVal = Math.max(...data);
  const latestVal = data[data.length - 1];
  const range = maxVal - minVal === 0 ? 1 : maxVal - minVal;
  const paddingY = 4;
  const usableHeight = height - paddingY * 2;

  const points = data.map((val, idx) => {
    const x = (idx / (data.length - 1)) * (width - 6) + 3;
    const y = height - paddingY - ((val - minVal) / range) * usableHeight;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const pathD = `M ${points.join(' L ')}`;
  const areaD = `${pathD} L ${(width - 3).toFixed(1)},${height} L 3,${height} Z`;

  let thresholdY: number | null = null;
  if (threshold !== undefined && threshold >= minVal && threshold <= maxVal) {
    thresholdY = height - paddingY - ((threshold - minVal) / range) * usableHeight;
  }

  const ariaDescription = `${label}: ${data.length} samples, min ${minVal.toFixed(4)}, max ${maxVal.toFixed(4)}, latest ${latestVal.toFixed(4)}`;

  return (
    <svg
      role="img"
      aria-label={ariaDescription}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={`overflow-visible select-none ${className}`}
      preserveAspectRatio="none"
    >
      <title>{ariaDescription}</title>
      <defs>
        <linearGradient id={safeGradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={fillOpacity * 2} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>

      {/* Threshold line if present */}
      {thresholdY !== null && (
        <line
          x1="0"
          y1={thresholdY}
          x2={width}
          y2={thresholdY}
          stroke="#EF4444"
          strokeWidth="1"
          strokeDasharray="2 2"
          opacity="0.6"
        />
      )}

      {/* Area fill */}
      <path d={areaD} fill={`url(#${safeGradientId})`} />

      {/* Line stroke */}
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Latest point indicator */}
      {points.length > 0 && (
        <circle
          cx={parseFloat(points[points.length - 1].split(',')[0])}
          cy={parseFloat(points[points.length - 1].split(',')[1])}
          r="2.5"
          fill={color}
        />
      )}
    </svg>
  );
};

