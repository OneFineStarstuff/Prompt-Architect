import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, AlertTriangle, ShieldCheck, Sliders, Activity, 
  RotateCcw, Sparkles, ChevronRight, Zap, Target 
} from 'lucide-react';
import { 
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, 
  CartesianGrid, ReferenceLine, Legend 
} from 'recharts';
import { DrillOutcome, PREVIOUS_DRILLS_DATA } from './DrillLogViewer';

export interface DrillRiskTrendForecasterProps {
  selectedDrill?: DrillOutcome;
  onDrillChange?: (drill: DrillOutcome) => void;
}

export const DrillRiskTrendForecaster: React.FC<DrillRiskTrendForecasterProps> = ({
  selectedDrill = PREVIOUS_DRILLS_DATA[0],
  onDrillChange
}) => {
  const [activeDrillId, setActiveDrillId] = useState<string>(selectedDrill?.id || 'DRILL-047');
  const [forecastHorizonDays, setForecastHorizonDays] = useState<number>(60);
  const [autonomyMultiplier, setAutonomyMultiplier] = useState<number>(1.8);
  const [couplingFactor, setCouplingFactor] = useState<number>(0.65);
  const [containmentFidelity, setContainmentFidelity] = useState<number>(88); // %

  const currentDrill = useMemo(() => {
    return PREVIOUS_DRILLS_DATA.find(d => d.id === activeDrillId) || selectedDrill;
  }, [activeDrillId, selectedDrill]);

  // Synchronize when parent updates selectedDrill
  React.useEffect(() => {
    if (selectedDrill && selectedDrill.id !== activeDrillId) {
      setActiveDrillId(selectedDrill.id);
    }
  }, [selectedDrill]);

  const handleSelectDrill = (drillId: string) => {
    setActiveDrillId(drillId);
    const target = PREVIOUS_DRILLS_DATA.find(d => d.id === drillId);
    if (target && onDrillChange) {
      onDrillChange(target);
    }
  };

  // Generate projection trajectory based on selected drill parameters
  const projectionData = useMemo(() => {
    const data = [];
    const basePeak = currentDrill.peakSsys || 0.85;
    const baseLatency = parseInt(currentDrill.killSwitchLatency.replace('ms', '')) || 320;
    const asaScale = (currentDrill.totalAsaCount || 8) / 10;

    let sSys = basePeak * 0.75; // Initial steady state post-drill
    let latency = baseLatency;

    const step = 5; // 5-day intervals
    for (let day = 0; day <= forecastHorizonDays; day += step) {
      // Risk drift dynamics
      const growthPressure = (autonomyMultiplier * 0.04 * asaScale) + (couplingFactor * 0.035);
      const dampingFactor = (containmentFidelity / 100) * 0.055;
      const netDrift = growthPressure - dampingFactor;

      sSys = Math.min(1.0, Math.max(0.15, sSys + netDrift));
      latency = Math.min(900, Math.max(120, latency + (netDrift * 380)));

      // 95% upper confidence bound
      const upperCI = Math.min(1.0, sSys + 0.08 * (day / forecastHorizonDays));
      const lowerCI = Math.max(0.1, sSys - 0.06 * (day / forecastHorizonDays));

      data.push({
        interval: `D+${day}`,
        day,
        projectedSsys: parseFloat(sSys.toFixed(3)),
        upperConfidence: parseFloat(upperCI.toFixed(3)),
        lowerConfidence: parseFloat(lowerCI.toFixed(3)),
        projectedLatencyMs: Math.round(latency),
        slaCeiling: 0.850,
        latencySla: 500
      });
    }
    return data;
  }, [currentDrill, forecastHorizonDays, autonomyMultiplier, couplingFactor, containmentFidelity]);

  // Find projected SLA breach point
  const ssysBreach = projectionData.find(d => d.projectedSsys >= 0.850);
  const latencyBreach = projectionData.find(d => d.projectedLatencyMs >= 500);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-slate-100">
              Systemic Risk Trend Forecaster (Historical SDT Projections)
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Predictive extrapolation engine projecting future $S_{`{sys}`} trajectories and kill-switch latency drift based on selected historical drill baselines.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {ssysBreach || latencyBreach ? (
            <span className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-red-950/90 text-red-400 border border-red-800 flex items-center gap-1.5 animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5" /> 
              Breach Warning: {ssysBreach ? `S_sys at ${ssysBreach.interval}` : `Latency at ${latencyBreach?.interval}`}
            </span>
          ) : (
            <span className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-emerald-950/80 text-emerald-400 border border-emerald-800 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Stable Trajectory (&lt;0.850 Ceiling)
            </span>
          )}
        </div>
      </div>

      {/* Historical Drill Baseline Selector */}
      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-cyan-400" /> Base Projection On Historical Drill:
          </span>
          <span className="text-xs font-mono text-cyan-300">
            Selected: <strong className="text-white">{currentDrill.id}</strong> — {currentDrill.name}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          {PREVIOUS_DRILLS_DATA.map((drill) => (
            <button
              key={drill.id}
              onClick={() => handleSelectDrill(drill.id)}
              className={`p-2 rounded-lg font-mono text-left text-xs transition-all ${
                activeDrillId === drill.id
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/60 font-bold shadow-sm'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200 hover:bg-slate-850'
              }`}
            >
              <div className="text-[10px] text-slate-500">{drill.date.split('T')[0]}</div>
              <div className="font-bold">{drill.id}</div>
              <div className="text-[10px] truncate text-slate-400">{drill.killSwitchLatency} • S:{drill.peakSsys}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Dynamic Forecast Simulation Knobs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-950/80 p-4 rounded-xl border border-slate-800">
        <div>
          <div className="flex justify-between text-xs font-mono mb-1.5">
            <span className="text-slate-400">Projection Horizon</span>
            <span className="text-cyan-400 font-bold">{forecastHorizonDays} Days</span>
          </div>
          <input 
            type="range" 
            min="15" 
            max="120" 
            step="15"
            value={forecastHorizonDays} 
            onChange={(e) => setForecastHorizonDays(parseInt(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer"
          />
          <div className="text-[10px] text-slate-500 mt-1 font-mono">Simulated forecast timeline</div>
        </div>

        <div>
          <div className="flex justify-between text-xs font-mono mb-1.5">
            <span className="text-slate-400">Agent Autonomy Velocity</span>
            <span className="text-amber-400 font-bold">{autonomyMultiplier.toFixed(1)}x</span>
          </div>
          <input 
            type="range" 
            min="0.5" 
            max="4.0" 
            step="0.1"
            value={autonomyMultiplier} 
            onChange={(e) => setAutonomyMultiplier(parseFloat(e.target.value))}
            className="w-full accent-amber-400 cursor-pointer"
          />
          <div className="text-[10px] text-slate-500 mt-1 font-mono">Autonomous spawn multiplier</div>
        </div>

        <div>
          <div className="flex justify-between text-xs font-mono mb-1.5">
            <span className="text-slate-400">Cross-Hub Contagion Coupling</span>
            <span className="text-purple-400 font-bold">{(couplingFactor * 100).toFixed(0)}%</span>
          </div>
          <input 
            type="range" 
            min="0.1" 
            max="1.0" 
            step="0.05"
            value={couplingFactor} 
            onChange={(e) => setCouplingFactor(parseFloat(e.target.value))}
            className="w-full accent-purple-400 cursor-pointer"
          />
          <div className="text-[10px] text-slate-500 mt-1 font-mono">Inter-enclave correlation factor</div>
        </div>

        <div>
          <div className="flex justify-between text-xs font-mono mb-1.5">
            <span className="text-slate-400">Containment Sandbox Fidelity</span>
            <span className="text-emerald-400 font-bold">{containmentFidelity}%</span>
          </div>
          <input 
            type="range" 
            min="40" 
            max="100" 
            step="5"
            value={containmentFidelity} 
            onChange={(e) => setContainmentFidelity(parseInt(e.target.value))}
            className="w-full accent-emerald-400 cursor-pointer"
          />
          <div className="text-[10px] text-slate-500 mt-1 font-mono">EAIP micro-VM isolation coverage</div>
        </div>
      </div>

      {/* Projection Visualizer Chart */}
      <div className="h-[280px] w-full pt-1">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={projectionData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="interval" stroke="#64748b" tick={{ fontSize: 11, fill: '#64748b', fontFamily: 'monospace' }} />
            <YAxis 
              domain={[0.1, 1.0]} 
              stroke="#64748b" 
              tick={{ fontSize: 11, fill: '#64748b', fontFamily: 'monospace' }}
              tickFormatter={(v) => v.toFixed(2)}
            />
            <Tooltip 
              contentStyle={{ backgroundColor: '#090d16', borderColor: '#334155', borderRadius: '8px', fontSize: '12px', fontFamily: 'monospace' }}
              labelStyle={{ color: '#94a3b8', fontWeight: 'bold' }}
            />
            <Legend 
              wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace', paddingTop: '8px' }}
            />
            <ReferenceLine 
              y={0.85} 
              label={{ value: 'CRITICAL S_sys LIMIT (0.850)', fill: '#ef4444', fontSize: 10, position: 'top' }} 
              stroke="#ef4444" 
              strokeDasharray="4 4" 
            />
            <Line 
              type="monotone" 
              dataKey="projectedSsys" 
              stroke="#38bdf8" 
              strokeWidth={2.5} 
              dot={{ r: 2 }} 
              name="Projected S_sys Contagion" 
            />
            <Line 
              type="monotone" 
              dataKey="upperConfidence" 
              stroke="#f59e0b" 
              strokeWidth={1.5} 
              strokeDasharray="3 3"
              dot={false} 
              name="95% Upper Bound (Worst-Case)" 
            />
            <Line 
              type="monotone" 
              dataKey="lowerConfidence" 
              stroke="#94a3b8" 
              strokeWidth={1} 
              strokeDasharray="3 3"
              dot={false} 
              name="5% Lower Bound (Optimal)" 
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Trajectory Synthesis & Supervisory Advisory */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1 text-xs font-mono">
        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">Baseline Drill Reference</span>
          <span className="text-slate-200 font-bold block">{currentDrill.id}: {currentDrill.name}</span>
          <span className="text-slate-400 text-[11px] block mt-0.5">Peak Historical S_sys: <strong className="text-cyan-400">{currentDrill.peakSsys}</strong></span>
        </div>

        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">Projected Latency Drift</span>
          <span className="text-slate-200 font-bold block">
            {projectionData[projectionData.length - 1]?.projectedLatencyMs}ms (End of Horizon)
          </span>
          <span className={`text-[11px] block mt-0.5 ${
            (projectionData[projectionData.length - 1]?.projectedLatencyMs || 0) > 500 ? 'text-red-400 font-bold' : 'text-emerald-400'
          }`}>
            SLA Benchmark: &lt;= 500ms
          </span>
        </div>

        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">Supervisory Recommendation</span>
          <span className="text-slate-300 text-[11px] block leading-relaxed">
            {ssysBreach 
              ? `Increase EAIP sandbox containment to >= 92% to suppress projected ${ssysBreach.interval} breach.` 
              : 'Current governance controls adequate to maintain sub-0.850 stability over 60-day window.'}
          </span>
        </div>
      </div>
    </div>
  );
};
