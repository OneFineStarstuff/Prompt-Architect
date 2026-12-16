import React, { useState, useMemo } from 'react';
import * as d3 from 'd3';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Legend
} from 'recharts';

export const D3RechartsTelemetryPanel: React.FC = () => {
  const [horizon, setHorizon] = useState<'24h' | '30d'>('24h');

  const chartData = useMemo(() => {
    // Use D3 scaleLinear & range generators for deterministic trajectory modeling
    const count = horizon === '24h' ? 24 : 30;
    const xScale = d3.scaleLinear().domain([0, count - 1]).range([0, 1]);

    return d3.range(count).map((i) => {
      const t = xScale(i);
      const wave = Math.sin(t * Math.PI * 2.5) * 0.008 + Math.cos(t * Math.PI * 5) * 0.004;
      const s_sys = Number(Math.max(0.025, 0.0412 + wave).toFixed(4));
      const g_sri = Number(Math.max(0.018, 0.0284 + wave * 0.75).toFixed(4));
      const c_sri = Number(Math.max(0.020, 0.0315 + wave * 0.85).toFixed(4));
      const delta_drift = Number(Math.max(0.010, 0.0184 + Math.abs(wave) * 1.1).toFixed(4));

      return {
        label: horizon === '24h' ? `${String(i).padStart(2, '0')}:00` : `D-${count - i}`,
        S_sys: s_sys,
        G_SRI: g_sri,
        C_SRI: c_sri,
        Delta_Drift: delta_drift
      };
    });
  }, [horizon]);

  return (
    <div className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-3">
        <div>
          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
            D3.js & Recharts Multi-Index Historical Trajectory ({horizon === '24h' ? '24-Hour Window' : '30-Day Rolling Baseline'})
          </h3>
          <p className="text-[11px] text-gray-400">
            Continuous time-series interpolation of S_sys, G-SRI, C-SRI, and Δ_drift against statutory redlines.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-gray-950 p-1 rounded-lg border border-gray-800 text-xs font-mono">
          <button
            onClick={() => setHorizon('24h')}
            className={`px-2.5 py-1 rounded ${
              horizon === '24h' ? 'bg-indigo-600 text-white font-bold' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            24-Hour Window
          </button>
          <button
            onClick={() => setHorizon('30d')}
            className={`px-2.5 py-1 rounded ${
              horizon === '30d' ? 'bg-indigo-600 text-white font-bold' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            30-Day Trend
          </button>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="gradSsys" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradGsri" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#38BDF8" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradCsri" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
            <XAxis dataKey="label" stroke="#6B7280" tick={{ fontSize: 10, fontFamily: 'monospace' }} />
            <YAxis domain={[0, 0.08]} stroke="#6B7280" tick={{ fontSize: 10, fontFamily: 'monospace' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0B0F19',
                borderColor: '#374151',
                borderRadius: '8px',
                fontSize: '11px',
                fontFamily: 'monospace'
              }}
            />
            <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
            <ReferenceLine
              y={0.05}
              stroke="#EF4444"
              strokeDasharray="4 4"
              label={{ value: 'Δ_drift Warning (0.05)', fill: '#F87171', fontSize: 10, position: 'insideTopRight' }}
            />
            <Area type="monotone" dataKey="S_sys" name="S_sys (Coupling)" stroke="#10B981" fill="url(#gradSsys)" strokeWidth={2} />
            <Area type="monotone" dataKey="G_SRI" name="G-SRI (Global)" stroke="#38BDF8" fill="url(#gradGsri)" strokeWidth={2} />
            <Area type="monotone" dataKey="C_SRI" name="C-SRI (Contagion)" stroke="#F59E0B" fill="url(#gradCsri)" strokeWidth={1.5} />
            <Area type="monotone" dataKey="Delta_Drift" name="Δ_drift (Semantic)" stroke="#A78BFA" fill="none" strokeWidth={1.5} strokeDasharray="3 3" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
