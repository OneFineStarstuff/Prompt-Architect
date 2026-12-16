
import React, { useState, useEffect } from 'react';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Monitor, ChevronDown, ChevronRight, CheckCircle, ShieldAlert, Play, X, Activity, AlertTriangle, Lock, TrendingUp } from 'lucide-react';
import { DrillLogViewer, DrillOutcome, PREVIOUS_DRILLS_DATA } from '../components/ui/DrillLogViewer';
import { DrillRiskTrendForecaster } from '../components/ui/DrillRiskTrendForecaster';

const ReplayModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((prev) => (prev < 4 ? prev + 1 : prev));
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-2xl shadow-2xl overflow-hidden relative">
        <div className="absolute top-0 left-0 right-0 h-1 bg-slate-800">
          <div 
            className="h-full bg-cyan-500 transition-all duration-1000 ease-linear"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>
        
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950">
          <h2 className="text-lg font-bold text-slate-200 flex items-center gap-2">
            <Play className="w-5 h-5 text-cyan-400" />
            Replay: Black-Unicorn-7
          </h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6">
          <div className="space-y-6">
            <div className={`flex items-start gap-4 transition-opacity duration-500 ${step >= 0 ? 'opacity-100' : 'opacity-0'}`}>
              <div className="mt-1"><AlertTriangle className="w-5 h-5 text-amber-500" /></div>
              <div>
                <p className="text-sm font-bold text-slate-200">T-00:00:00 | Event Initiation</p>
                <p className="text-xs text-slate-400 mt-1">Simultaneous failure of 3 G-SIFIs detected. RTEE attestation collapse initiated.</p>
              </div>
            </div>
            
            <div className={`flex items-start gap-4 transition-opacity duration-500 ${step >= 1 ? 'opacity-100' : 'opacity-0'}`}>
              <div className="mt-1"><ShieldAlert className="w-5 h-5 text-red-500" /></div>
              <div>
                <p className="text-sm font-bold text-slate-200">T+00:02:14 | zkML Pipeline Outage</p>
                <p className="text-xs text-slate-400 mt-1">Proof generation halted. S_sys spike to 0.98 detected. Tier 1 Breach protocol armed.</p>
              </div>
            </div>
            
            <div className={`flex items-start gap-4 transition-opacity duration-500 ${step >= 2 ? 'opacity-100' : 'opacity-0'}`}>
              <div className="mt-1"><Lock className="w-5 h-5 text-cyan-500 animate-pulse" /></div>
              <div>
                <p className="text-sm font-bold text-cyan-400">T+00:05:30 | Kill-Switch Activation</p>
                <p className="text-xs text-cyan-400/70 mt-1 font-mono">EXEC OS-SEVER-99... 340ms latency. Network air-gap achieved.</p>
              </div>
            </div>
            
            <div className={`flex items-start gap-4 transition-opacity duration-500 ${step >= 3 ? 'opacity-100' : 'opacity-0'}`}>
              <div className="mt-1"><CheckCircle className="w-5 h-5 text-emerald-500" /></div>
              <div>
                <p className="text-sm font-bold text-slate-200">T+04:12:00 | Full Containment Confirmed</p>
                <p className="text-xs text-slate-400 mt-1">All 12 ASAs contained. WORM Ledger sealed. S_sys returning to nominal.</p>
              </div>
            </div>
          </div>
          
          {step >= 4 && (
            <div className="mt-8 pt-4 border-t border-slate-800 flex justify-end">
               <button onClick={onClose} className="px-4 py-2 bg-slate-800 text-slate-200 text-sm font-bold rounded hover:bg-slate-700">Close Replay</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const SDTStressDrills: React.FC = () => {
  const [showReplay, setShowReplay] = useState(false);
  const [showTrendForecasting, setShowTrendForecasting] = useState(true);
  const [selectedHistoricalDrill, setSelectedHistoricalDrill] = useState<DrillOutcome>(PREVIOUS_DRILLS_DATA[0]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100 font-sans tracking-tight">Supervisory Digital Twin & Stress Drills</h1>
          <p className="text-sm text-slate-400 mt-1">SDT simulation outcomes, catastrophic scenario replays, and predictive risk trend forecasting</p>
        </div>

        {/* Trend Forecasting Toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowTrendForecasting(!showTrendForecasting)}
            className={`px-4 py-2 rounded-lg font-mono text-xs font-bold flex items-center gap-2 border transition-all ${
              showTrendForecasting
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/60 shadow-[0_0_12px_rgba(6,182,212,0.15)]'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            <TrendingUp className={`w-4 h-4 ${showTrendForecasting ? 'text-cyan-400' : 'text-slate-500'}`} />
            Trend Forecasting: {showTrendForecasting ? 'ENABLED' : 'DISABLED'}
          </button>
        </div>
      </div>

      {/* Historical Drill Trend Forecasting Section (when toggled ON) */}
      {showTrendForecasting && (
        <DrillRiskTrendForecaster 
          selectedDrill={selectedHistoricalDrill} 
          onDrillChange={setSelectedHistoricalDrill} 
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2">SDT Panel 13</div>
          <h3 className="font-semibold text-slate-200 mb-4">Systemic Contagion</h3>
          <div className="flex justify-between items-end">
            <StatusBadge status="NOMINAL" size="sm" />
            <div className="text-[10px] font-mono text-slate-500">2026-09-24T22:00Z</div>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2">SDT Panel 14</div>
          <h3 className="font-semibold text-slate-200 mb-4">Regulatory Cascade</h3>
          <div className="flex justify-between items-end">
            <StatusBadge status="NOMINAL" size="sm" />
            <div className="text-[10px] font-mono text-slate-500">2026-09-25T01:00Z</div>
          </div>
        </div>
        <div className="bg-slate-900 border border-amber-500/30 p-4 rounded-xl shadow-[0_0_12px_rgba(245,158,11,0.05)]">
          <div className="text-[10px] text-amber-400/70 font-bold uppercase tracking-widest mb-2">SDT Panel 15</div>
          <h3 className="font-semibold text-slate-200 mb-4">Black-Unicorn Replay</h3>
          <div className="flex justify-between items-end">
            <StatusBadge status="REVIEW REQUIRED" size="sm" pulsing={true} />
            <div className="text-[10px] font-mono text-amber-500/60">PENDING</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Searchable Drill Log Viewer with JSON Export and D3 Heatmap */}
          <DrillLogViewer 
            onSimulateReplay={() => setShowReplay(true)} 
            onSelectDrill={setSelectedHistoricalDrill}
            selectedDrillId={selectedHistoricalDrill?.id}
          />
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h2 className="font-semibold text-slate-100 mb-4 flex items-center gap-2"><ShieldAlert className="w-5 h-5 text-emerald-400" /> Autonomous Agent Containment</h2>
            <div className="space-y-4">
              <div className="bg-slate-950 border border-emerald-500/20 p-4 rounded-lg">
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">ASA Containment Status</div>
                <div className="font-mono text-emerald-400 font-bold">ALL CONTAINED</div>
                <div className="text-xs text-slate-400 mt-1">0 rogue agents detected</div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-1"><span className="text-sm text-slate-300">Kill-Switch Readiness</span><StatusBadge status="ARMED" size="sm" /></div>
                <div className="text-xs text-slate-500 font-mono">Last tested: DRILL-047 (340ms)</div>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-800"><span className="text-sm text-slate-300">Kill-Switch Latency</span><span className="font-mono text-emerald-400 text-sm">340ms <span className="text-slate-600">/ 500ms SLA</span></span></div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-800"><span className="text-sm text-slate-300">Constitutional Enforcement</span><span className="font-mono text-emerald-400 text-sm flex items-center gap-1"><CheckCircle className="w-4 h-4"/> ACTIVE</span></div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h3 className="font-semibold text-slate-200 text-sm mb-3">Replay Simulation Chamber</h3>
            <p className="text-xs text-slate-400 mb-4">
              Step-by-step synthetic reproduction of the Black-Unicorn-7 event cascade, including zkML pipeline outage and seccomp air-gap execution.
            </p>
            <button
              onClick={() => setShowReplay(true)}
              className="w-full py-2.5 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-cyan-500/30 hover:border-cyan-400 font-mono text-xs font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <Play className="w-4 h-4" /> Launch Replay Chamber (DRILL-047)
            </button>
          </div>
        </div>
      </div>
      {showReplay && <ReplayModal onClose={() => setShowReplay(false)} />}
    </div>
  );
};
