import React, { useState } from 'react';
import { Activity, ShieldAlert, FileCode2, Play, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';
import { PromptTemplate } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface TLAInvariantMonitorProps {
  templates: PromptTemplate[];
}

export default function TLAInvariantMonitor({ templates }: TLAInvariantMonitorProps) {
  const [isCompiling, setIsCompiling] = useState<string | null>(null);
  
  // Filter for critical and high sensitivity templates
  const monitoredTemplates = templates.filter(t => t.sensitivity === 'critical' || t.sensitivity === 'high');

  const handleRunInvariantCheck = (templateId: string) => {
    setIsCompiling(templateId);
    setTimeout(() => {
      setIsCompiling(null);
    }, 2000);
  };

  return (
    <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
        <div className="flex items-center gap-2">
          <FileCode2 className="w-5 h-5 text-indigo-600" />
          <div>
            <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
              TLA+ Invariant Monitor
            </h3>
            <span className="text-[10px] text-zinc-400 block mt-0.5">
              Tracks formal specifications and safety invariants for high/critical prompt templates.
            </span>
          </div>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold tracking-wider uppercase border border-indigo-200">
          Formal Verification Active
        </span>
      </div>

      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
        {monitoredTemplates.length === 0 ? (
          <div className="text-center py-6 text-[11px] text-zinc-500 font-medium">
            No critical or high sensitivity templates active in the environment.
          </div>
        ) : (
          monitoredTemplates.map(template => {
            const hasDrift = template.id.length % 3 === 0; // Mock drift logic
            
            return (
              <div key={template.id} className="bg-zinc-50 border border-zinc-200 rounded-lg p-4 flex flex-col gap-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-xs font-bold text-zinc-800">{template.name}</h4>
                    <span className="text-[9px] text-zinc-500 font-mono block mt-0.5">ID: {template.id}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-widest ${
                    template.sensitivity === 'critical' ? 'bg-rose-100 text-rose-700 border-rose-200' : 'bg-amber-100 text-amber-700 border-amber-200'
                  } border`}>
                    {template.sensitivity}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white border border-zinc-200 p-2 rounded text-[10px] font-mono">
                    <div className="text-zinc-400 font-bold mb-1 uppercase tracking-wider text-[8px]">Invariants Spec</div>
                    <div className="text-zinc-700 truncate">MoERouterBoundedness == TRUE</div>
                    <div className="text-zinc-700 truncate">VariableContainment == SAFE</div>
                  </div>
                  <div className="bg-white border border-zinc-200 p-2 rounded text-[10px] flex items-center justify-between">
                    <div>
                      <div className="text-zinc-400 font-bold mb-1 uppercase tracking-wider text-[8px]">Formal Drift Status</div>
                      {hasDrift ? (
                        <span className="text-rose-600 font-bold flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          Drift Detected
                        </span>
                      ) : (
                        <span className="text-emerald-600 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          Within Bounds
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-2 border-t border-zinc-200/50">
                  <button
                    onClick={() => handleRunInvariantCheck(template.id)}
                    disabled={isCompiling !== null}
                    className="flex items-center gap-1.5 px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[10px] font-bold transition-all disabled:opacity-50"
                  >
                    {isCompiling === template.id ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Play className="w-3.5 h-3.5" />
                    )}
                    {isCompiling === template.id ? 'Checking...' : 'Run TLA+ Check'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
