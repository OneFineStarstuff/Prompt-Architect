import React, { useState } from 'react';
import { Scale, ShieldCheck, AlertTriangle, Cpu, Sliders, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { useToast } from './Toast';

export const CapabilityControlParity: React.FC = () => {
  const { addToast } = useToast();
  const [capabilityIndex, setCapabilityIndex] = useState<number>(0.78); // 0 to 1
  const [controlDensity, setControlDensity] = useState<number>(0.94); // 0 to 1
  const safetyBuffer = 0.12; // Minimum safety delta requirement

  const currentParityMargin = Number((controlDensity - capabilityIndex).toFixed(3));
  const isParitySafe = currentParityMargin >= safetyBuffer;

  const handleApplyGovernor = () => {
    if (!isParitySafe) {
      setControlDensity(Math.min(1.0, capabilityIndex + safetyBuffer + 0.05));
      addToast('Supervisory Governor activated: Hardware TEE density scaled to restore parity buffer.', 'success');
    } else {
      addToast('Capability-Control Parity is within optimal safety boundary.', 'info');
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Scale className="w-5 h-5 text-cyan-400" />
              Capability-Control Parity & Autonomous Governor
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              INVARIANT: C_ctrl &gt;= C_cap + δ
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Supervisory equilibrium balance ensuring containment control infrastructure always outpaces autonomous model capability.
          </p>
        </div>

        <button
          onClick={handleApplyGovernor}
          className={`px-3.5 py-2 font-mono text-xs font-bold rounded-lg transition-colors border ${
            isParitySafe
              ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
              : 'bg-rose-600 hover:bg-rose-500 text-white border-rose-500 animate-pulse'
          }`}
        >
          {isParitySafe ? 'Governor Nominal' : 'Restore Parity Margin'}
        </button>
      </div>

      {/* Visual Dual Meter */}
      <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Autonomous Capability */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-slate-400">Autonomous Model Capability (C_cap)</span>
              <span className="text-amber-400 font-bold">{(capabilityIndex * 100).toFixed(1)}%</span>
            </div>
            <div className="h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-rose-500 transition-all duration-300"
                style={{ width: `${capabilityIndex * 100}%` }}
              ></div>
            </div>
            <div className="text-[11px] text-slate-500 font-mono">
              Reasoning depth, tool-use autonomy, planning horizon.
            </div>
          </div>

          {/* Verifiable Control Density */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-slate-400">Verifiable Control Density (C_ctrl)</span>
              <span className="text-emerald-400 font-bold">{(controlDensity * 100).toFixed(1)}%</span>
            </div>
            <div className="h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-emerald-500 transition-all duration-300"
                style={{ width: `${controlDensity * 100}%` }}
              ></div>
            </div>
            <div className="text-[11px] text-slate-500 font-mono">
              Hardware TEE attestation, OPA policy enforcement, micro-quarantine speed.
            </div>
          </div>
        </div>

        {/* Safety Margin Indicator */}
        <div className="pt-3 border-t border-slate-900 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="text-slate-400">Current Parity Margin (Δ):</span>
            <span
              className={`font-bold px-2 py-0.5 rounded ${
                isParitySafe
                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                  : 'bg-rose-950 text-rose-400 border border-rose-800'
              }`}
            >
              +{currentParityMargin} (Minimum Required: +{safetyBuffer})
            </span>
          </div>

          <div className="text-xs font-mono text-slate-400">
            {isParitySafe ? (
              <span className="text-emerald-400 flex items-center gap-1 font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Parity Invariant Satisfied
              </span>
            ) : (
              <span className="text-rose-400 flex items-center gap-1 font-bold animate-pulse">
                <AlertTriangle className="w-3.5 h-3.5" /> Throttling Trigger Imminent
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
