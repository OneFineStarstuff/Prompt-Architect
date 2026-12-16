import React from 'react';
import { StatusBadge, StatusVariant } from './StatusBadge';
import { SparklineChart } from './SparklineChart';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: string | number;
  subValue?: string;
  unit?: string;
  status?: StatusVariant | string;
  trend?: 'up' | 'down' | 'neutral';
  trendLabel?: string;
  threshold?: string;
  history?: number[];
  color?: string;
  onClick?: () => void;
  className?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  subValue,
  unit,
  status,
  trend,
  trendLabel,
  threshold,
  history,
  color = '#10B981',
  onClick,
  className = ''
}) => {
  return (
    <div
      onClick={onClick}
      className={`relative p-4 rounded-xl bg-gray-900/90 border border-gray-800 transition-all ${
        onClick ? 'cursor-pointer hover:border-gray-700 hover:bg-gray-900' : ''
      } ${className}`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <span className="text-xs font-medium text-gray-400 truncate tracking-wide">{label}</span>
        {status && <StatusBadge status={status} size="sm" />}
      </div>

      <div className="flex items-baseline justify-between gap-3">
        <div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold font-mono text-gray-100 tracking-tight tabular-nums">
              {value}
            </span>
            {unit && <span className="text-xs font-mono text-gray-400">{unit}</span>}
          </div>
          {subValue && <span className="text-xs text-gray-400 font-mono mt-0.5 block">{subValue}</span>}
        </div>

        {history && history.length > 1 && (
          <div className="shrink-0">
            <SparklineChart data={history} width={90} height={32} color={color} />
          </div>
        )}
      </div>

      {(trend || threshold) && (
        <div className="mt-3 pt-2 border-t border-gray-800/80 flex items-center justify-between text-[11px] text-gray-400">
          {trend && (
            <div className="flex items-center gap-1">
              {trend === 'up' && <TrendingUp className="w-3 h-3 text-amber-400" />}
              {trend === 'down' && <TrendingDown className="w-3 h-3 text-emerald-400" />}
              {trend === 'neutral' && <Minus className="w-3 h-3 text-gray-500" />}
              <span className="text-gray-300 font-mono">{trendLabel}</span>
            </div>
          )}
          {threshold && (
            <span className="font-mono text-[10px] text-gray-500 truncate ml-auto">
              Ref: {threshold}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
