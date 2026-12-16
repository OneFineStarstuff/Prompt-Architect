
import React from 'react';

export const StatusBadge: React.FC<{ status: string, size?: 'sm' | 'md' | 'lg', pulsing?: boolean }> = ({ status, size = 'md', pulsing = false }) => {
  const isCritical = ['CRITICAL', 'RED', 'DEGRADED', 'AMBER', 'ELEVATED'].includes(status);
  
  let colorClass = 'bg-slate-800 text-slate-300 border-slate-600';
  if (['NOMINAL', 'GREEN', 'PASS', 'COMPLETE', 'VALIDATED'].includes(status)) colorClass = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
  if (['DEGRADED', 'AMBER', 'ELEVATED', 'IN REVIEW', 'OPEN'].includes(status)) colorClass = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
  if (['CRITICAL', 'RED'].includes(status)) colorClass = 'bg-red-500/10 text-red-400 border-red-500/30';
  if (['ACTIVE'].includes(status)) colorClass = 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30';

  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : size === 'lg' ? 'px-3 py-1 text-sm' : 'px-2.5 py-0.5 text-xs';

  return (
    <span className={`inline-flex items-center gap-1.5 border rounded-full font-mono uppercase font-bold tracking-wider ${sizeClass} ${colorClass}`}>
      {pulsing && isCritical && (
        <span className="relative flex h-2 w-2">
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${status.includes('CRITICAL') ? 'bg-red-400' : 'bg-amber-400'}`}></span>
          <span className={`relative inline-flex rounded-full h-2 w-2 ${status.includes('CRITICAL') ? 'bg-red-500' : 'bg-amber-500'}`}></span>
        </span>
      )}
      {status}
    </span>
  );
}
