import React from 'react';
import { SupervisoryTransmissionStep } from '../../types/gien';
import { CheckCircle2, Clock, Play } from 'lucide-react';

interface TimelineVisualizationProps {
  steps: SupervisoryTransmissionStep[];
  currentPhase?: string;
  className?: string;
}

export const TimelineVisualization: React.FC<TimelineVisualizationProps> = ({
  steps,
  currentPhase,
  className = ''
}) => {
  return (
    <div className={`p-4 rounded-xl bg-gray-950/80 border border-gray-800 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="text-xs font-semibold text-gray-200 uppercase tracking-wider font-mono">
            Unified Supervisory Control Plane v3.0 — Daily Cycle Pipeline
          </h4>
          <p className="text-[11px] text-gray-400">
            24-hour synchronized execution pipeline ending 09:00 UTC with automated WORM ledger seal.
          </p>
        </div>
        {currentPhase && (
          <span className="px-2.5 py-1 rounded bg-indigo-950/80 border border-indigo-800/60 text-indigo-300 font-mono text-xs">
            Phase: <strong>{currentPhase}</strong>
          </span>
        )}
      </div>

      <div className="relative">
        {/* Horizontal connector line */}
        <div className="absolute top-5 left-6 right-6 h-0.5 bg-gray-800 -z-0" />

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 relative z-10">
          {steps.map((step) => {
            let statusIcon = <Clock className="w-4 h-4 text-gray-400" />;
            let borderColor = 'border-gray-800';
            let statusBg = 'bg-gray-900';
            let textColor = 'text-gray-400';

            if (step.status === 'COMPLETED') {
              statusIcon = <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
              borderColor = 'border-emerald-600/60';
              statusBg = 'bg-emerald-950/40';
              textColor = 'text-emerald-300';
            } else if (step.status === 'IN_PROGRESS') {
              statusIcon = <Play className="w-4 h-4 text-amber-400 fill-amber-400" />;
              borderColor = 'border-amber-600/60';
              statusBg = 'bg-amber-950/40';
              textColor = 'text-amber-300';
            }

            return (
              <div
                key={step.id}
                className={`p-3 rounded-lg border ${borderColor} ${statusBg} flex flex-col justify-between transition-colors`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-mono font-bold text-gray-300">
                      {step.timeUTC}
                    </span>
                    {statusIcon}
                  </div>
                  <h5 className="text-xs font-medium text-gray-200 line-clamp-2 leading-snug">
                    {step.title}
                  </h5>
                </div>

                <div className="mt-2 pt-2 border-t border-gray-800/60 flex items-center justify-between text-[10px] font-mono">
                  <span className={textColor}>[{step.status}]</span>
                  {step.hash && (
                    <span className="text-gray-400 font-mono truncate max-w-[80px]" title={step.hash}>
                      {step.hash.substring(0, 10)}...
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
