import React, { useState } from 'react';
import { TrendingUp, AlertTriangle, ShieldCheck, Sliders, RefreshCw, Activity, ArrowRight } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine } from 'recharts';

export const RiskForecaster: React.FC<{ onTriggerContainment?: () => void }> = ({ onTriggerContainment }) => {
  const [autonomyRate, setAutonomyRate] = useState<number>(2.4); // Multiplier
  const [alignmentDecay, setAlignmentDecay] = useState<number>(0.04);
  const [containmentCoverage, setContainmentCoverage] = useState<number>(85); // %

  // Generate 90-day projection
  const forecastData = React.useMemo(() => {
    const data = [];
    let currentGsri = 0.34;
    let currentCsri = 0.28;

    for (let day = 0; day <= 90; day += 5) {
      // Net growth factor per 5 days
      const growthFactor = (autonomyRate * 0.05) + (alignmentDecay * 1.2) - (containmentCoverage * 0.001);
      currentGsri = Math.min(1.0, Math.max(0.1, currentGsri + growthFactor));
      currentCsri = Math.min(1.0, Math.max(0.08, currentCsri + growthFactor * 0.85));

      data.push({
        day: `D+${day}`,
        dayNum: day,
        G_SRI: parseFloat(currentGsri.toFixed(3)),
        C_SRI: parseFloat(currentCsri.toFixed(3)),
        CriticalThreshold: 0.85
      });
    }
    return data;
  }, [autonomyRate, alignmentDecay, containmentCoverage]);

  // Compute days until threshold breach
  const breachPoint = forecastData.find(d => d.G_SRI >= 0.85);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-cyan-400" /> Systemic Risk Forecaster (90-Day Drift Simulation)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Predictive modeling of G-SRI and C-SRI indices against recursive autonomous self-multiplication and alignment erosion.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {breachPoint ? (
            <span className="px-3 py-1 rounded-full text-xs font-bold font-mono bg-red-950/80 text-red-400 border border-red-800 flex items-center gap-1.5 animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5" /> Breach Predicted at {breachPoint.day}
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full text-xs font-bold font-mono bg-emerald-950/80 text-emerald-400 border border-emerald-800 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Containment Stable (&lt;0.850)
            </span>
          )}
        </div>
      </div>

      {/* Control Sliders */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-950 p-4 rounded-xl border border-slate-800">
        <div>
          <div className="flex justify-between text-xs font-mono mb-2">
            <span className="text-slate-400">Agent Autonomy Growth</span>
            <span className="text-cyan-400 font-bold">{autonomyRate}x</span>
          </div>
          <input 
            type="range" 
            min="0.5" 
            max="5.0" 
            step="0.1"
            value={autonomyRate} 
            onChange={(e) => setAutonomyRate(parseFloat(e.target.value))}
            className="w-full accent-cyan-400"
          />
          <div className="text-[10px] text-slate-500 mt-1">Multi-agent spawn velocity multiplier</div>
        </div>

        <div>
          <div className="flex justify-between text-xs font-mono mb-2">
            <span className="text-slate-400">Alignment Decay Constant</span>
            <span className="text-amber-400 font-bold">{(alignmentDecay * 100).toFixed(1)}%/cycle</span>
          </div>
          <input 
            type="range" 
            min="0.01" 
            max="0.12" 
            step="0.005"
            value={alignmentDecay} 
            onChange={(e) => setAlignmentDecay(parseFloat(e.target.value))}
            className="w-full accent-amber-400"
          />
          <div className="text-[10px] text-slate-500 mt-1">Semantic drift in latent weight representations</div>
        </div>

        <div>
          <div className="flex justify-between text-xs font-mono mb-2">
            <span className="text-slate-400">Containment Sandbox Coverage</span>
            <span className="text-emerald-400 font-bold">{containmentCoverage}%</span>
          </div>
          <input 
            type="range" 
            min="30" 
            max="100" 
            step="5"
            value={containmentCoverage} 
            onChange={(e) => setContainmentCoverage(parseInt(e.target.value))}
            className="w-full accent-emerald-400"
          />
          <div className="text-[10px] text-slate-500 mt-1">EAIP Micro-VM isolation enforcement ratio</div>
        </div>
      </div>

      {/* Projection Chart */}
      <div className="h-[260px] w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={forecastData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="day" stroke="#64748b" tick={{ fontSize: 11, fill: '#64748b' }} />
            <YAxis domain={[0, 1.0]} stroke="#64748b" tick={{ fontSize: 11, fill: '#64748b' }} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#090d16', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
              labelStyle={{ color: '#94a3b8', fontWeight: 'bold' }}
            />
            <ReferenceLine y={0.85} label={{ value: 'CRITICAL LIMIT (0.850)', fill: '#ef4444', fontSize: 10 }} stroke="#ef4444" strokeDasharray="4 4" />
            <Line type="monotone" dataKey="G_SRI" stroke="#38bdf8" strokeWidth={2.5} dot={{ r: 2 }} name="Global Systemic Risk (G-SRI)" />
            <Line type="monotone" dataKey="C_SRI" stroke="#a855f7" strokeWidth={2} dot={{ r: 2 }} name="Cognitive Drift Index (C-SRI)" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Action Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800 text-xs">
        <div className="text-slate-400">
          Auto-containment thresholds trigger automatic seccomp isolation when G-SRI crosses 0.700.
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => {
              setAutonomyRate(1.2);
              setAlignmentDecay(0.02);
              setContainmentCoverage(95);
            }}
            className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-xs flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Optimal Baseline
          </button>
          {onTriggerContainment && (
            <button
              onClick={onTriggerContainment}
              className="px-4 py-1.5 rounded bg-red-600/90 hover:bg-red-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-red-950/40 transition-all"
            >
              <AlertTriangle className="w-3.5 h-3.5" /> Test Containment Intercept
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
