import React from 'react';

export type StatusVariant =
  | 'NOMINAL'
  | 'ELEVATED'
  | 'CRITICAL'
  | 'SAFEGUARD'
  | 'COMPLIANT'
  | 'PARTIAL'
  | 'NON_COMPLIANT'
  | 'PENDING'
  | 'NOT_APPLICABLE'
  | 'VERIFIED'
  | 'SEALED'
  | 'ACTIVE'
  | 'DEGRADED'
  | 'STANDBY'
  | 'HEALTHY';

interface StatusBadgeProps {
  status: StatusVariant | string;
  size?: 'sm' | 'md' | 'lg';
  showDot?: boolean;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'md',
  showDot = true,
  className = ''
}) => {
  const normStatus = (status || '').toUpperCase().replace(/[\s-]/g, '_');

  let bgClass = 'bg-gray-800 text-gray-300 border-gray-700';
  let dotClass = 'bg-gray-400';
  let displayLabel = status;

  switch (normStatus) {
    case 'NOMINAL':
    case 'COMPLIANT':
    case 'ACTIVE':
    case 'HEALTHY':
      bgClass = 'bg-emerald-950/80 text-emerald-400 border-emerald-800/60';
      dotClass = 'bg-emerald-400';
      displayLabel = status === 'COMPLIANT' ? 'COMPLIANT ✓' : status;
      break;
    case 'VERIFIED':
      bgClass = 'bg-cyan-950/80 text-cyan-300 border-cyan-800/60';
      dotClass = 'bg-cyan-400';
      displayLabel = 'VERIFIED ✓';
      break;
    case 'ELEVATED':
    case 'PARTIAL':
    case 'DEGRADED':
      bgClass = 'bg-amber-950/80 text-amber-300 border-amber-800/60';
      dotClass = 'bg-amber-400';
      displayLabel = status === 'PARTIAL' ? 'PARTIAL ~' : status;
      break;
    case 'CRITICAL':
    case 'NON_COMPLIANT':
      bgClass = 'bg-rose-950/80 text-rose-400 border-rose-800/60';
      dotClass = 'bg-rose-400 animate-pulse';
      displayLabel = status === 'NON_COMPLIANT' ? 'NON-COMPLIANT ✗' : status;
      break;
    case 'SAFEGUARD':
      bgClass = 'bg-purple-950/80 text-purple-300 border-purple-800/60';
      dotClass = 'bg-purple-400';
      displayLabel = 'SAFEGUARD';
      break;
    case 'SEALED':
      bgClass = 'bg-violet-950/80 text-violet-300 border-violet-800/60';
      dotClass = 'bg-violet-400';
      displayLabel = 'SEALED';
      break;
    case 'PENDING':
    case 'INITIALIZING':
      bgClass = 'bg-sky-950/80 text-sky-300 border-sky-800/60';
      dotClass = 'bg-sky-400';
      displayLabel = status === 'PENDING' ? 'PENDING ?' : status;
      break;
    case 'STANDBY':
      bgClass = 'bg-indigo-950/80 text-indigo-300 border-indigo-800/60';
      dotClass = 'bg-indigo-400';
      break;
    case 'NOT_APPLICABLE':
      bgClass = 'bg-gray-800/60 text-gray-400 border-gray-700/50';
      dotClass = 'bg-gray-500';
      displayLabel = 'N/A —';
      break;
    default:
      break;
  }

  const sizeClasses = {
    sm: 'text-[10px] px-1.5 py-0.5 tracking-wide',
    md: 'text-xs px-2.5 py-1 tracking-wide',
    lg: 'text-sm px-3.5 py-1.5 font-medium'
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border font-mono font-medium uppercase select-none transition-colors ${sizeClasses[size]} ${bgClass} ${className}`}
    >
      {showDot && <span className={`inline-block w-1.5 h-1.5 rounded-full shrink-0 ${dotClass}`} />}
      <span className="truncate">{displayLabel}</span>
    </span>
  );
};
