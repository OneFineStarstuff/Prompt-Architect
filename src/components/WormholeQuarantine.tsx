import React, { useState } from 'react';
import { Network, ShieldAlert, Cpu, PowerOff, Zap } from 'lucide-react';

export default function WormholeQuarantine() {
  const [topologyState, setTopologyState] = useState<'NOMINAL' | 'QUARANTINE_ACTIVE'>('NOMINAL');

  const triggerEvent = () => {
    setTopologyState('QUARANTINE_ACTIVE');
  };

  const clearEvent = () => {
    setTopologyState('NOMINAL');
  };

  return (
    <div className="bg-zinc-950 p-6 rounded-xl border border-zinc-800 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            <Network className="w-5 h-5 text-indigo-400" /> Wormhole Quarantine Topologies
          </h2>
          <p className="text-sm text-zinc-500 mt-1">
            Dynamic compute-governance routing and StaR-MoE network partition switches.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={triggerEvent}
            disabled={topologyState === 'QUARANTINE_ACTIVE'}
            className="px-4 py-2 text-sm font-bold rounded-lg border bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500/20 disabled:opacity-50"
          >
            INJECT ADVERSARIAL VECTOR
          </button>
          <button
            onClick={clearEvent}
            disabled={topologyState === 'NOMINAL'}
            className="px-4 py-2 text-sm font-bold rounded-lg border bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20 disabled:opacity-50"
          >
            RESTORE TOPOLOGY
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {[1, 2, 3, 4, 5].map((ring) => {
          const isQuarantined = topologyState === 'QUARANTINE_ACTIVE' && ring === 5;
          return (
            <div 
              key={ring} 
              className={`p-4 rounded-xl border flex flex-col items-center justify-center space-y-3 transition-colors ${
                isQuarantined 
                  ? 'bg-rose-950 border-rose-900 shadow-[0_0_15px_rgba(244,63,94,0.2)]' 
                  : 'bg-zinc-900 border-zinc-800'
              }`}
            >
              <div className={`w-12 h-12 rounded-full border-2 flex items-center justify-center ${
                isQuarantined ? 'border-rose-500 text-rose-500' : 'border-emerald-500 text-emerald-500'
              }`}>
                {isQuarantined ? <PowerOff className="w-5 h-5" /> : <Zap className="w-5 h-5" />}
              </div>
              <div className="text-center">
                <div className="text-xs font-bold text-zinc-300">RING {ring}</div>
                <div className={`text-[10px] font-mono mt-1 ${isQuarantined ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {isQuarantined ? 'SEVERED' : 'COHERENT'}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {topologyState === 'QUARANTINE_ACTIVE' && (
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-lg p-4 flex gap-3">
          <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
          <div className="text-sm text-zinc-300">
            <strong className="text-rose-400 block mb-1">Containment Event (Ring 5)</strong>
            An anomalous data-routing vector attempted to bypass StaR-MoE guardrails. Automated containment sealed the sub-net in 14 milliseconds. The external I/O APIs for this topology have been severed.
          </div>
        </div>
      )}
    </div>
  );
}
