import React, { useMemo, useState } from 'react';
import { Play, Download, Activity, AlertTriangle, ShieldCheck } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

function gaussianRandom(): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor((p / 100) * sorted.length)));
  return sorted[idx];
}

export const MonteCarloStressTester: React.FC = () => {
  const [trials, setTrials] = useState<500 | 2000 | 10000>(2000);
  const [divergenceSeverity, setDivergenceSeverity] = useState<number>(0.42);
  const [containmentLagHours, setContainmentLagHours] = useState<number>(3.5);
  const [agentCorrelation, setAgentCorrelation] = useState<number>(0.55);
  const [eaipHandshakeIntegrity, setEaipHandshakeIntegrity] = useState<number>(0.92);
  const [runSeed, setRunSeed] = useState<number>(1);

  const simulation = useMemo(() => {
    const horizons = ['T+0d', 'T+30d', 'T+90d', 'T+180d', 'T+1y', 'T+3y', 'T+5y'];
    const baseRisk = 0.041 + divergenceSeverity * 0.11 + (1 - eaipHandshakeIntegrity) * 0.35;
    const volatility = 0.04 + agentCorrelation * 0.16 + containmentLagHours * 0.012;

    const terminalRisks: number[] = [];
    const horizonSamples: number[][] = horizons.map(() => []);

    for (let t = 0; t < trials; t += 1) {
      let sSys = baseRisk * (0.85 + Math.random() * 0.3);
      for (let h = 0; h < horizons.length; h += 1) {
        const shock = gaussianRandom() * volatility * (0.4 + h * 0.12);
        const damping = eaipHandshakeIntegrity * 0.045;
        const jump = Math.random() < divergenceSeverity * 0.08 ? 0.14 + Math.random() * 0.22 : 0;
        sSys = Math.max(0.01, Math.min(0.99, sSys + shock * 0.22 + jump - damping * 0.35));
        horizonSamples[h].push(sSys);
      }
      terminalRisks.push(sSys);
    }

    const sortedTerminal = [...terminalRisks].sort((a, b) => a - b);
    const p50 = percentile(sortedTerminal, 50);
    const p95 = percentile(sortedTerminal, 95);
    const p99 = percentile(sortedTerminal, 99);
    const breachCount = terminalRisks.filter((v) => v >= 0.45).length;
    const breachRatePct = Number(((breachCount / trials) * 100).toFixed(2));
    const estimatedPDoom = Number((Math.pow(p95, 3) * 0.042 + (breachRatePct / 100) * 0.004).toFixed(5));

    const fanData = horizons.map((label, h) => {
      const sorted = [...horizonSamples[h]].sort((a, b) => a - b);
      return {
        horizon: label,
        p50: Number(percentile(sorted, 50).toFixed(3)),
        p95: Number(percentile(sorted, 95).toFixed(3)),
        p99: Number(percentile(sorted, 99).toFixed(3)),
      };
    });

    const buckets = [
      { label: '0.0–0.15', min: 0, max: 0.15 },
      { label: '0.15–0.30', min: 0.15, max: 0.30 },
      { label: '0.30–0.45', min: 0.30, max: 0.45 },
      { label: '0.45–0.60', min: 0.45, max: 0.60 },
      { label: '0.60–0.75', min: 0.60, max: 0.75 },
      { label: '0.75+', min: 0.75, max: 1.01 },
    ];
    const histogram = buckets.map((b) => ({
      range: b.label,
      count: terminalRisks.filter((v) => v >= b.min && v < b.max).length,
    }));

    return { p50, p95, p99, breachRatePct, estimatedPDoom, fanData, histogram };
  }, [trials, divergenceSeverity, containmentLagHours, agentCorrelation, eaipHandshakeIntegrity, runSeed]);

  const exportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      parameters: { trials, divergenceSeverity, containmentLagHours, agentCorrelation, eaipHandshakeIntegrity },
      metrics: {
        p50: Number(simulation.p50.toFixed(4)),
        p95: Number(simulation.p95.toFixed(4)),
        p99: Number(simulation.p99.toFixed(4)),
        breachRatePct: simulation.breachRatePct,
        estimatedPDoom: simulation.estimatedPDoom,
      },
      fanData: simulation.fanData,
      histogram: simulation.histogram,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `monte-carlo-stress-test-${trials}-trials.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-gray-100 flex items-center gap-2">
              <Activity className="w-4 h-4 text-rose-400" />
              <span>Monte Carlo Planetary Systemic Risk Stress Tester</span>
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Evaluates extreme AGI divergence, multi-agent correlation, and containment lag across stochastic S_sys &amp; p(doom) trajectories.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={trials}
              onChange={(e) => setTrials(Number(e.target.value) as 500 | 2000 | 10000)}
              className="rounded-lg border border-gray-700 bg-gray-950 px-2.5 py-1.5 text-xs font-mono text-gray-200"
            >
              <option value={500}>500 Trials</option>
              <option value={2000}>2,000 Trials</option>
              <option value={10000}>10,000 Trials</option>
            </select>
            <button
              type="button"
              onClick={() => setRunSeed((s) => s + 1)}
              className="flex items-center gap-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 px-3 py-1.5 text-xs font-mono font-semibold text-white cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              Re-Sample
            </button>
            <button
              type="button"
              onClick={exportJson}
              className="flex items-center gap-1.5 rounded-lg border border-gray-700 bg-gray-800 hover:bg-gray-700 px-3 py-1.5 text-xs font-mono text-gray-200 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              JSON
            </button>
          </div>
        </div>

        {/* Sliders */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 text-xs font-mono">
          <label className="space-y-1">
            <div className="flex justify-between text-gray-400">
              <span>AGI Divergence</span>
              <span className="text-rose-300 tabular-nums">{(divergenceSeverity * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min={0.05}
              max={0.95}
              step={0.05}
              value={divergenceSeverity}
              onChange={(e) => setDivergenceSeverity(parseFloat(e.target.value))}
              className="w-full accent-rose-500"
            />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between text-gray-400">
              <span>Containment Lag</span>
              <span className="text-amber-300 tabular-nums">{containmentLagHours.toFixed(1)}h</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={12}
              step={0.5}
              value={containmentLagHours}
              onChange={(e) => setContainmentLagHours(parseFloat(e.target.value))}
              className="w-full accent-amber-500"
            />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between text-gray-400">
              <span>Agent Correlation</span>
              <span className="text-indigo-300 tabular-nums">{(agentCorrelation * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min={0.1}
              max={0.95}
              step={0.05}
              value={agentCorrelation}
              onChange={(e) => setAgentCorrelation(parseFloat(e.target.value))}
              className="w-full accent-indigo-500"
            />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between text-gray-400">
              <span>EAIP Handshake Integrity</span>
              <span className="text-emerald-300 tabular-nums">{(eaipHandshakeIntegrity * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={0.99}
              step={0.01}
              value={eaipHandshakeIntegrity}
              onChange={(e) => setEaipHandshakeIntegrity(parseFloat(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </label>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 font-mono tabular-nums">
          <div className="rounded-lg border border-gray-800 bg-gray-950 p-3">
            <div className="text-[10px] uppercase text-gray-500">Median S_sys (p50)</div>
            <div className="text-lg font-bold text-cyan-300 mt-1">{simulation.p50.toFixed(3)}</div>
          </div>
          <div className="rounded-lg border border-gray-800 bg-gray-950 p-3">
            <div className="text-[10px] uppercase text-gray-500">Tail Risk (p95)</div>
            <div className="text-lg font-bold text-amber-300 mt-1">{simulation.p95.toFixed(3)}</div>
          </div>
          <div className="rounded-lg border border-gray-800 bg-gray-950 p-3">
            <div className="text-[10px] uppercase text-gray-500">Extreme Tail (p99)</div>
            <div className="text-lg font-bold text-rose-400 mt-1">{simulation.p99.toFixed(3)}</div>
          </div>
          <div className="rounded-lg border border-gray-800 bg-gray-950 p-3">
            <div className="text-[10px] uppercase text-gray-500">Breach Rate (≥ 0.45)</div>
            <div className="text-lg font-bold text-white mt-1">{simulation.breachRatePct}%</div>
          </div>
          <div className="rounded-lg border border-gray-800 bg-gray-950 p-3">
            <div className="text-[10px] uppercase text-gray-500">Est. p(doom)</div>
            <div className="text-lg font-bold text-rose-300 mt-1">{simulation.estimatedPDoom.toFixed(5)}</div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-4">
          <div className="text-xs font-semibold text-gray-200 mb-3">
            Trajectory Percentile Fan (p50 / p95 / p99 S_sys)
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={simulation.fanData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="horizon" stroke="#9ca3af" fontSize={11} />
                <YAxis domain={[0, 1]} stroke="#9ca3af" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#030712', borderColor: '#374151', borderRadius: '8px', fontSize: '11px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Area type="monotone" dataKey="p99" name="p99 Extreme" stroke="#f43f5e" fill="#f43f5e" fillOpacity={0.14} />
                <Area type="monotone" dataKey="p95" name="p95 Stress" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.18} />
                <Area type="monotone" dataKey="p50" name="p50 Median" stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-gray-800 bg-gray-900 p-4">
          <div className="text-xs font-semibold text-gray-200 mb-3">
            Terminal S_sys Distribution Histogram ({trials.toLocaleString()} trials)
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={simulation.histogram} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="range" stroke="#9ca3af" fontSize={11} />
                <YAxis stroke="#9ca3af" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#030712', borderColor: '#374151', borderRadius: '8px', fontSize: '11px' }} />
                <Bar dataKey="count" name="Trials" fill="#818cf8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Verdict Strip */}
      <div
        className={`rounded-xl border p-3.5 text-xs flex items-start gap-2.5 ${
          simulation.breachRatePct >= 15
            ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
            : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
        }`}
      >
        {simulation.breachRatePct >= 15 ? (
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
        ) : (
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
        )}
        <span>
          {simulation.breachRatePct >= 15
            ? `Elevated tail exposure (${simulation.breachRatePct}% breach rate). Tighten EAIP handshake integrity, reduce containment lag below 2.0h, and enforce hardware PCR attestation gates before promotion.`
            : `Containment posture holds across simulated shocks (${simulation.breachRatePct}% breach rate). Maintain continuous G-SRI polling and quarterly Monte Carlo re-calibration.`}
        </span>
      </div>
    </div>
  );
};
