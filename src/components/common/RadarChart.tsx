import React, { useState } from 'react';
import { RiskIndexItem } from '../../types/gien';

interface RadarChartProps {
  indices: RiskIndexItem[];
  size?: number;
  className?: string;
}

export const RadarChart: React.FC<RadarChartProps> = ({
  indices,
  size = 380,
  className = ''
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // We take the first 8-10 indices to form a well-balanced polygonal radar
  const displayIndices = indices.slice(0, 10);
  const totalAxes = displayIndices.length;
  if (totalAxes < 3) return null;

  const center = size / 2;
  const radius = size * 0.38;
  const angleStep = (2 * Math.PI) / totalAxes;

  // Normalized values: 0 to 1 based on threshold or ceiling
  const normalizedData = displayIndices.map((item) => {
    // Current value divided by threshold (capped at 1.2 for visualization headroom)
    let ratio = item.currentValue / (item.threshold || 0.15);
    if (item.symbol === 'p(doom)' || item.symbol === 'p(doom)_kernel') {
      ratio = Math.min(1, Math.max(0.1, item.currentValue / item.threshold));
    }
    const clamped = Math.min(1.2, Math.max(0.05, ratio));
    return {
      ...item,
      normalized: clamped
    };
  });

  // Calculate polygon points
  const points = normalizedData.map((item, i) => {
    const angle = i * angleStep - Math.PI / 2;
    const r = item.normalized * radius;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const polygonPath = `M ${points.join(' L ')} Z`;

  // Threshold polygon (1.0 ratio circle/polygon)
  const thresholdPoints = displayIndices.map((_, i) => {
    const angle = i * angleStep - Math.PI / 2;
    const r = 1.0 * radius;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const thresholdPath = `M ${thresholdPoints.join(' L ')} Z`;

  // Grid rings (25%, 50%, 75%, 100%)
  const rings = [0.25, 0.5, 0.75, 1.0];

  return (
    <div className={`relative flex flex-col items-center select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible"
      >
        <defs>
          <radialGradient id="radar-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.35" />
            <stop offset="70%" stopColor="#10B981" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Concentric Grid Rings */}
        {rings.map((ring, ringIdx) => {
          const ringPoints = displayIndices.map((_, i) => {
            const angle = i * angleStep - Math.PI / 2;
            const r = ring * radius;
            const x = center + r * Math.cos(angle);
            const y = center + r * Math.sin(angle);
            return `${x.toFixed(1)},${y.toFixed(1)}`;
          });
          return (
            <polygon
              key={`ring-${ringIdx}`}
              points={ringPoints.join(' ')}
              fill="none"
              stroke="#374151"
              strokeWidth="1"
              strokeDasharray={ring === 1.0 ? 'none' : '3 3'}
              opacity={ring === 1.0 ? 0.8 : 0.4}
            />
          );
        })}

        {/* Radial Axis Lines */}
        {displayIndices.map((_, i) => {
          const angle = i * angleStep - Math.PI / 2;
          const x = center + radius * Math.cos(angle);
          const y = center + radius * Math.sin(angle);
          return (
            <line
              key={`axis-${i}`}
              x1={center}
              y1={center}
              x2={x}
              y2={y}
              stroke="#374151"
              strokeWidth="1"
              opacity="0.5"
            />
          );
        })}

        {/* Regulatory Alert Threshold Boundary (100% threshold) */}
        <path
          d={thresholdPath}
          fill="none"
          stroke="#EF4444"
          strokeWidth="1.5"
          strokeDasharray="4 3"
          opacity="0.75"
        />

        {/* Current State Area Fill */}
        <path
          d={polygonPath}
          fill="url(#radar-glow)"
          stroke="#10B981"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Data Points on vertices */}
        {normalizedData.map((item, i) => {
          const angle = i * angleStep - Math.PI / 2;
          const r = item.normalized * radius;
          const x = center + r * Math.cos(angle);
          const y = center + r * Math.sin(angle);

          const isHovered = hoveredIdx === i;

          return (
            <g
              key={`point-${item.id}`}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <circle
                cx={x}
                cy={y}
                r={isHovered ? 6 : 4}
                fill={isHovered ? '#34D399' : '#10B981'}
                stroke="#0F172A"
                strokeWidth="2"
              />
            </g>
          );
        })}

        {/* Outer Axis Labels */}
        {displayIndices.map((item, i) => {
          const angle = i * angleStep - Math.PI / 2;
          const labelDist = radius + 22;
          const x = center + labelDist * Math.cos(angle);
          const y = center + labelDist * Math.sin(angle);

          // Text anchor alignment based on quadrant
          let textAnchor: 'start' | 'end' | 'middle' = 'middle';
          if (Math.cos(angle) > 0.3) textAnchor = 'start';
          else if (Math.cos(angle) < -0.3) textAnchor = 'end';

          const isHovered = hoveredIdx === i;

          return (
            <text
              key={`label-${item.id}`}
              x={x}
              y={y + 4}
              textAnchor={textAnchor}
              className={`text-[11px] font-mono font-medium transition-colors cursor-pointer select-none ${
                isHovered ? 'fill-emerald-300 font-bold' : 'fill-gray-400 hover:fill-gray-200'
              }`}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              {item.symbol}
            </text>
          );
        })}
      </svg>

      {/* Hover tooltip / Active inspection */}
      <div className="min-h-12 w-full max-w-sm mt-1 p-2.5 rounded-lg bg-gray-900 border border-gray-800 text-center">
        {hoveredIdx !== null ? (
          <div>
            <div className="flex items-center justify-center gap-2">
              <span className="font-mono font-bold text-sm text-emerald-400">
                {displayIndices[hoveredIdx].symbol}
              </span>
              <span className="text-xs text-gray-300">
                {displayIndices[hoveredIdx].name}
              </span>
            </div>
            <div className="text-xs text-gray-400 font-mono mt-0.5">
              Current: <strong className="text-gray-100">{displayIndices[hoveredIdx].currentValue}</strong> | Threshold: {displayIndices[hoveredIdx].thresholdLabel}
            </div>
          </div>
        ) : (
          <span className="text-xs text-gray-400 font-mono">
            Hover over axis vertices to inspect normalized risk index values against statutory redlines.
          </span>
        )}
      </div>
    </div>
  );
};
