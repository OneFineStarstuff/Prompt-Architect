import React, { useState, useEffect, useMemo } from 'react';
import * as d3 from 'd3';
import { RISK_INDICES_DATA } from '../../data/gienData';
import { RiskIndexItem } from '../../types/gien';
import { StatusBadge } from './StatusBadge';
import {
  Radio,
  Pause,
  Play,
  Zap,
  RotateCcw,
  Activity,
  ArrowUpRight,
  Layers
} from 'lucide-react';

interface D3RadialCorrelationHeatmapProps {
  onSelectIndex?: (indexItem: RiskIndexItem) => void;
}

interface CorrelationCell {
  rowIdx: number;
  colIdx: number;
  sourceId: string;
  targetId: string;
  sourceSymbol: string;
  targetSymbol: string;
  sourceName: string;
  targetName: string;
  correlation: number;
  lagMs: number;
  regime: 'IDENTITY' | 'HIGH_COUPLING' | 'MODERATE_COUPLING' | 'LOW_COUPLING';
}

// Baseline Jacobian & Pearson cross-correlation matrix across the 12 GIEN indices
const BASE_CORRELATIONS: Record<string, Record<string, number>> = {
  s_sys: {
    s_sys: 1.0,
    g_sri: 0.86,
    c_sri: 0.82,
    cgr_i: 0.44,
    ccr_i: 0.58,
    g_sri_vii: 0.61,
    a_sri: 0.74,
    p_sri: 0.29,
    p_doom: 0.52,
    p_doom_kernel: 0.33,
    delta_drift: 0.68,
    delta_oscal: 0.37
  },
  g_sri: {
    s_sys: 0.86,
    g_sri: 1.0,
    c_sri: 0.79,
    cgr_i: 0.64,
    ccr_i: 0.62,
    g_sri_vii: 0.78,
    a_sri: 0.71,
    p_sri: 0.41,
    p_doom: 0.69,
    p_doom_kernel: 0.48,
    delta_drift: 0.72,
    delta_oscal: 0.54
  },
  c_sri: {
    s_sys: 0.82,
    g_sri: 0.79,
    c_sri: 1.0,
    cgr_i: 0.41,
    ccr_i: 0.69,
    g_sri_vii: 0.55,
    a_sri: 0.76,
    p_sri: 0.34,
    p_doom: 0.49,
    p_doom_kernel: 0.36,
    delta_drift: 0.73,
    delta_oscal: 0.39
  },
  cgr_i: {
    s_sys: 0.44,
    g_sri: 0.64,
    c_sri: 0.41,
    cgr_i: 1.0,
    ccr_i: 0.53,
    g_sri_vii: 0.62,
    a_sri: 0.59,
    p_sri: 0.47,
    p_doom: 0.77,
    p_doom_kernel: 0.68,
    delta_drift: 0.51,
    delta_oscal: 0.81
  },
  ccr_i: {
    s_sys: 0.58,
    g_sri: 0.62,
    c_sri: 0.69,
    cgr_i: 0.53,
    ccr_i: 1.0,
    g_sri_vii: 0.57,
    a_sri: 0.48,
    p_sri: 0.74,
    p_doom: 0.42,
    p_doom_kernel: 0.59,
    delta_drift: 0.44,
    delta_oscal: 0.49
  },
  g_sri_vii: {
    s_sys: 0.61,
    g_sri: 0.78,
    c_sri: 0.55,
    cgr_i: 0.62,
    ccr_i: 0.57,
    g_sri_vii: 1.0,
    a_sri: 0.66,
    p_sri: 0.51,
    p_doom: 0.73,
    p_doom_kernel: 0.45,
    delta_drift: 0.58,
    delta_oscal: 0.46
  },
  a_sri: {
    s_sys: 0.74,
    g_sri: 0.71,
    c_sri: 0.76,
    cgr_i: 0.59,
    ccr_i: 0.48,
    g_sri_vii: 0.66,
    a_sri: 1.0,
    p_sri: 0.28,
    p_doom: 0.67,
    p_doom_kernel: 0.43,
    delta_drift: 0.88,
    delta_oscal: 0.52
  },
  p_sri: {
    s_sys: 0.29,
    g_sri: 0.41,
    c_sri: 0.34,
    cgr_i: 0.47,
    ccr_i: 0.74,
    g_sri_vii: 0.51,
    a_sri: 0.28,
    p_sri: 1.0,
    p_doom: 0.56,
    p_doom_kernel: 0.83,
    delta_drift: 0.26,
    delta_oscal: 0.42
  },
  p_doom: {
    s_sys: 0.52,
    g_sri: 0.69,
    c_sri: 0.49,
    cgr_i: 0.77,
    ccr_i: 0.42,
    g_sri_vii: 0.73,
    a_sri: 0.67,
    p_sri: 0.56,
    p_doom: 1.0,
    p_doom_kernel: 0.79,
    delta_drift: 0.61,
    delta_oscal: 0.58
  },
  p_doom_kernel: {
    s_sys: 0.33,
    g_sri: 0.48,
    c_sri: 0.36,
    cgr_i: 0.68,
    ccr_i: 0.59,
    g_sri_vii: 0.45,
    a_sri: 0.43,
    p_sri: 0.83,
    p_doom: 0.79,
    p_doom_kernel: 1.0,
    delta_drift: 0.38,
    delta_oscal: 0.55
  },
  delta_drift: {
    s_sys: 0.68,
    g_sri: 0.72,
    c_sri: 0.73,
    cgr_i: 0.51,
    ccr_i: 0.44,
    g_sri_vii: 0.58,
    a_sri: 0.88,
    p_sri: 0.26,
    p_doom: 0.61,
    p_doom_kernel: 0.38,
    delta_drift: 1.0,
    delta_oscal: 0.63
  },
  delta_oscal: {
    s_sys: 0.37,
    g_sri: 0.54,
    c_sri: 0.39,
    cgr_i: 0.81,
    ccr_i: 0.49,
    g_sri_vii: 0.46,
    a_sri: 0.52,
    p_sri: 0.42,
    p_doom: 0.58,
    p_doom_kernel: 0.55,
    delta_drift: 0.63,
    delta_oscal: 1.0
  }
};

export const D3RadialCorrelationHeatmap: React.FC<D3RadialCorrelationHeatmapProps> = ({
  onSelectIndex
}) => {
  const [isLiveStream, setIsLiveStream] = useState<boolean>(true);
  const [stressShockActive, setStressShockActive] = useState<boolean>(false);
  const [tickCount, setTickCount] = useState<number>(0);
  const [hoveredCell, setHoveredCell] = useState<CorrelationCell | null>(null);
  const [lockedCell, setLockedCell] = useState<CorrelationCell | null>(null);

  // Live 100Hz-style telemetry perturbation loop
  useEffect(() => {
    if (!isLiveStream) return;
    const interval = window.setInterval(() => {
      setTickCount((prev) => prev + 1);
    }, 1800);
    return () => clearInterval(interval);
  }, [isLiveStream]);

  // Compute the 12x12 correlation cells using D3 scales and deterministic wave perturbations
  const { cells, topCoupledPairs } = useMemo(() => {
    const allCells: CorrelationCell[] = [];
    const uniquePairs: CorrelationCell[] = [];

    RISK_INDICES_DATA.forEach((rowItem, rIdx) => {
      RISK_INDICES_DATA.forEach((colItem, cIdx) => {
        const baseVal = BASE_CORRELATIONS[rowItem.id]?.[colItem.id] ?? 0.35;
        let corr = baseVal;

        if (rIdx !== cIdx) {
          // Real-time micro-perturbation based on tickCount
          const phase = (rIdx * 7 + cIdx * 13 + tickCount * 0.65) * 0.4;
          const jitter = Math.sin(phase) * 0.022 + Math.cos(phase * 0.7) * 0.012;
          const shockBoost = stressShockActive ? 0.14 : 0;
          corr = Math.min(0.98, Math.max(0.12, Number((baseVal + jitter + shockBoost).toFixed(3))));
        } else {
          corr = 1.0;
        }

        const regime: CorrelationCell['regime'] =
          rIdx === cIdx
            ? 'IDENTITY'
            : corr >= 0.75
            ? 'HIGH_COUPLING'
            : corr >= 0.50
            ? 'MODERATE_COUPLING'
            : 'LOW_COUPLING';

        const lagMs =
          rIdx === cIdx
            ? 0
            : Number((4.2 + (1 - corr) * 18.5 + ((rIdx + cIdx) % 4) * 1.1).toFixed(1));

        const cell: CorrelationCell = {
          rowIdx: rIdx,
          colIdx: cIdx,
          sourceId: rowItem.id,
          targetId: colItem.id,
          sourceSymbol: rowItem.symbol,
          targetSymbol: colItem.symbol,
          sourceName: rowItem.name,
          targetName: colItem.name,
          correlation: corr,
          lagMs,
          regime
        };

        allCells.push(cell);
        if (rIdx < cIdx) {
          uniquePairs.push(cell);
        }
      });
    });

    uniquePairs.sort((a, b) => b.correlation - a.correlation);
    return {
      cells: allCells,
      topCoupledPairs: uniquePairs.slice(0, 6)
    };
  }, [tickCount, stressShockActive]);

  // Default inspected cell: lockedCell -> hoveredCell -> S_sys x G-SRI
  const activeCell: CorrelationCell = useMemo(() => {
    if (lockedCell) {
      const updated = cells.find(
        (c) => c.sourceId === lockedCell.sourceId && c.targetId === lockedCell.targetId
      );
      if (updated) return updated;
    }
    if (hoveredCell) {
      const updated = cells.find(
        (c) => c.sourceId === hoveredCell.sourceId && c.targetId === hoveredCell.targetId
      );
      if (updated) return updated;
    }
    return (
      cells.find((c) => c.sourceId === 's_sys' && c.targetId === 'g_sri') || cells[1]
    );
  }, [cells, lockedCell, hoveredCell]);

  // D3 Radial Geometry & Color Scale Setup
  const svgSize = 520;
  const center = svgSize / 2;
  const innerRadius = 68;
  const outerRadius = 208;

  const indexIds = useMemo(() => RISK_INDICES_DATA.map((d) => d.id), []);

  // Angular scale around 2*PI for columns
  const angleScale = useMemo(() => {
    return d3
      .scaleBand<string>()
      .domain(indexIds)
      .range([0, 2 * Math.PI])
      .paddingInner(0.03);
  }, [indexIds]);

  // Radial band scale from innerRadius to outerRadius for concentric rings (rows)
  const radiusScale = useMemo(() => {
    return d3
      .scaleBand<string>()
      .domain(indexIds)
      .range([innerRadius, outerRadius])
      .paddingInner(0.08);
  }, [indexIds, innerRadius, outerRadius]);

  // D3 Color Interpolator for correlation intensity [0.15 .. 1.0]
  const colorScale = useMemo(() => {
    return d3
      .scaleLinear<string>()
      .domain([0.15, 0.42, 0.65, 0.82, 0.95, 1.0])
      .range(['#0f172a', '#1e3a8a', '#0891b2', '#10b981', '#f59e0b', '#ef4444'])
      .clamp(true);
  }, []);

  // D3 Arc Generator
  const arcGenerator = useMemo(() => {
    return d3
      .arc<CorrelationCell>()
      .innerRadius((d) => radiusScale(d.sourceId) ?? innerRadius)
      .outerRadius((d) => (radiusScale(d.sourceId) ?? innerRadius) + radiusScale.bandwidth())
      .startAngle((d) => angleScale(d.targetId) ?? 0)
      .endAngle((d) => (angleScale(d.targetId) ?? 0) + angleScale.bandwidth())
      .padAngle(0.012)
      .cornerRadius(2);
  }, [radiusScale, angleScale]);

  return (
    <section className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-5">
      {/* Top Header & Live Telemetry Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-3.5">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-indigo-950 text-indigo-400 border border-indigo-800/70">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xs font-bold text-gray-100 uppercase tracking-wider font-mono">
                D3.js Real-Time Radial Correlation Heat Map (12 × 12 Jacobian Coupling Matrix)
              </h3>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                  stressShockActive
                    ? 'bg-rose-950 text-rose-300 border-rose-700 animate-pulse'
                    : 'bg-emerald-950 text-emerald-300 border-emerald-800'
                }`}
              >
                {stressShockActive ? 'CONTAGION SHOCK SIMULATED' : 'COVARIANCE BOUNDED'}
              </span>
            </div>
            <p className="text-[11px] text-gray-400 mt-0.5">
              Polar heat map of pairwise tail-dependence and Jacobian correlation coefficients (ρ_ij) across S_sys, G-SRI, C-SRI, p(doom), and Δ_drift.
            </p>
          </div>
        </div>

        {/* Interactive Stream Controls */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <button
            onClick={() => setIsLiveStream(!isLiveStream)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
              isLiveStream
                ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
                : 'bg-gray-800 text-gray-300 border-gray-700'
            }`}
          >
            {isLiveStream ? (
              <>
                <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                <span>Live 100Hz Stream</span>
                <Pause className="w-3 h-3 ml-0.5 opacity-75" />
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-gray-400" />
                <span>Stream Paused</span>
              </>
            )}
          </button>

          <button
            onClick={() => setStressShockActive(!stressShockActive)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
              stressShockActive
                ? 'bg-rose-600 text-white border-rose-500 font-bold'
                : 'bg-gray-950 hover:bg-gray-800 text-amber-300 border-amber-800/70'
            }`}
            title="Inject a synthetic cross-index contagion shock into the radial correlation matrix"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{stressShockActive ? 'Reset Shock' : 'Simulate Contagion Spike'}</span>
          </button>

          {lockedCell && (
            <button
              onClick={() => setLockedCell(null)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700 cursor-pointer"
              title="Unlock selected radial sector"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Unlock Pair</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Content Grid: Left D3 Radial SVG + Right Pairwise Telemetry Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left 7 Cols: D3.js Polar / Radial Correlation Heat Map SVG */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center p-3 rounded-xl bg-gray-950 border border-gray-800/90 relative">
          <svg
            viewBox={`0 0 ${svgSize} ${svgSize}`}
            className="w-full max-w-[490px] h-auto select-none overflow-visible"
            role="img"
            aria-label="D3.js Radial Correlation Heat Map of Systemic Risk Indices"
          >
            <defs>
              <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#312e81" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#030712" stopOpacity="0.95" />
              </radialGradient>
            </defs>

            <g transform={`translate(${center}, ${center})`}>
              {/* Background Guide Circles */}
              {[innerRadius - 4, outerRadius + 6].map((r, i) => (
                <circle
                  key={i}
                  r={r}
                  fill="none"
                  stroke="#1f2937"
                  strokeWidth={1}
                  strokeDasharray={i === 1 ? '3 3' : undefined}
                />
              ))}

              {/* 144 D3.js Radial Heat Map Arc Cells */}
              {cells.map((cell) => {
                const pathData = arcGenerator(cell) || '';
                const isSelected =
                  activeCell.sourceId === cell.sourceId &&
                  activeCell.targetId === cell.targetId;
                const isCrosshair =
                  activeCell.sourceId === cell.sourceId ||
                  activeCell.targetId === cell.targetId;

                const fill =
                  cell.rowIdx === cell.colIdx
                    ? '#312e81'
                    : colorScale(cell.correlation);

                return (
                  <path
                    key={`${cell.sourceId}-${cell.targetId}`}
                    d={pathData}
                    fill={fill}
                    fillOpacity={isSelected ? 1 : isCrosshair ? 0.92 : 0.78}
                    stroke={
                      isSelected
                        ? '#ffffff'
                        : isCrosshair
                        ? '#818cf8'
                        : '#030712'
                    }
                    strokeWidth={isSelected ? 2 : isCrosshair ? 0.9 : 0.4}
                    className="transition-opacity duration-150 cursor-pointer"
                    onMouseEnter={() => setHoveredCell(cell)}
                    onMouseLeave={() => setHoveredCell(null)}
                    onClick={() =>
                      setLockedCell(
                        lockedCell?.sourceId === cell.sourceId &&
                          lockedCell?.targetId === cell.targetId
                          ? null
                          : cell
                      )
                    }
                  >
                    <title>
                      {`${cell.sourceSymbol} × ${cell.targetSymbol}: ρ = ${cell.correlation.toFixed(
                        3
                      )} (${cell.regime.replace('_', ' ')})`}
                    </title>
                  </path>
                );
              })}

              {/* Perimeter Angular Axis Spokes & Index Symbol Labels */}
              {RISK_INDICES_DATA.map((item) => {
                const startA = angleScale(item.id) ?? 0;
                const midAngle = startA + angleScale.bandwidth() / 2 - Math.PI / 2;
                const labelRadius = outerRadius + 26;
                const lx = Math.cos(midAngle) * labelRadius;
                const ly = Math.sin(midAngle) * labelRadius;

                const tickStartX = Math.cos(midAngle) * (outerRadius + 2);
                const tickStartY = Math.sin(midAngle) * (outerRadius + 2);
                const tickEndX = Math.cos(midAngle) * (outerRadius + 10);
                const tickEndY = Math.sin(midAngle) * (outerRadius + 10);

                const isHighlighted =
                  activeCell.sourceId === item.id || activeCell.targetId === item.id;

                return (
                  <g
                    key={`label-${item.id}`}
                    className="cursor-pointer"
                    onClick={() => onSelectIndex && onSelectIndex(item)}
                  >
                    <line
                      x1={tickStartX}
                      y1={tickStartY}
                      x2={tickEndX}
                      y2={tickEndY}
                      stroke={isHighlighted ? '#818cf8' : '#4b5563'}
                      strokeWidth={isHighlighted ? 2 : 1}
                    />
                    <text
                      x={lx}
                      y={ly}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className={`font-mono text-[10px] font-bold transition-colors ${
                        isHighlighted ? 'fill-indigo-300' : 'fill-gray-300'
                      }`}
                    >
                      {item.symbol}
                    </text>
                  </g>
                );
              })}

              {/* Center Telemetry Core */}
              <circle
                r={innerRadius - 6}
                fill="url(#coreGlow)"
                stroke="#374151"
                strokeWidth={1.2}
              />

              <text
                x={0}
                y={-24}
                textAnchor="middle"
                className="fill-gray-400 font-mono text-[9px] uppercase tracking-wider"
              >
                {lockedCell ? 'LOCKED PAIR' : 'ACTIVE PAIR'}
              </text>

              <text
                x={0}
                y={-8}
                textAnchor="middle"
                className="fill-indigo-300 font-mono text-[11px] font-bold"
              >
                {activeCell.sourceSymbol} × {activeCell.targetSymbol}
              </text>

              <text
                x={0}
                y={14}
                textAnchor="middle"
                className="fill-white font-mono text-[18px] font-bold"
              >
                ρ = {activeCell.correlation.toFixed(3)}
              </text>

              <text
                x={0}
                y={31}
                textAnchor="middle"
                className="fill-emerald-400 font-mono text-[9px] font-semibold"
              >
                Lag τ: {activeCell.lagMs} ms
              </text>
            </g>
          </svg>

          {/* Color Scale Legend Bar */}
          <div className="w-full max-w-md mt-2 px-4 py-2 rounded-lg bg-gray-900/90 border border-gray-800 flex items-center justify-between gap-3 text-[10px] font-mono text-gray-400">
            <span>Low (0.15)</span>
            <div
              className="flex-1 h-2.5 rounded-full"
              style={{
                background:
                  'linear-gradient(90deg, #0f172a 0%, #1e3a8a 25%, #0891b2 50%, #10b981 72%, #f59e0b 88%, #ef4444 100%)'
              }}
            />
            <span>Critical (1.00)</span>
          </div>
        </div>

        {/* Right 5 Cols: Active Pairwise Covariance Inspector & Top Coupled Leaderboard */}
        <div className="lg:col-span-5 space-y-4">
          {/* Selected Pair Detail Card */}
          <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-3">
            <div className="flex items-center justify-between border-b border-gray-800 pb-2.5">
              <div>
                <span className="text-[10px] font-mono uppercase text-gray-400 block">
                  Selected Radial Sector Coupling
                </span>
                <h4 className="text-sm font-bold font-mono text-gray-100 mt-0.5">
                  {activeCell.sourceSymbol} ({activeCell.sourceName.split(' ')[0]}) ⇄{' '}
                  {activeCell.targetSymbol} ({activeCell.targetName.split(' ')[0]})
                </h4>
              </div>
              <StatusBadge
                status={
                  activeCell.correlation >= 0.85 && activeCell.rowIdx !== activeCell.colIdx
                    ? 'ELEVATED'
                    : 'NOMINAL'
                }
                size="sm"
              />
            </div>

            <div className="grid grid-cols-3 gap-2.5 font-mono text-xs">
              <div className="p-2.5 rounded-lg bg-gray-900 border border-gray-800">
                <span className="text-[10px] text-gray-400 block">Pearson / Tail ρ</span>
                <span className="text-base font-bold text-emerald-400">
                  {activeCell.correlation.toFixed(3)}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-gray-900 border border-gray-800">
                <span className="text-[10px] text-gray-400 block">Propagation Lag</span>
                <span className="text-base font-bold text-cyan-300">
                  {activeCell.lagMs} ms
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-gray-900 border border-gray-800">
                <span className="text-[10px] text-gray-400 block">Ring Index</span>
                <span className="text-xs font-bold text-indigo-300">
                  R{activeCell.rowIdx + 1} · S{activeCell.colIdx + 1}
                </span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-gray-900/70 border border-gray-800/80 text-[11px] font-mono text-gray-300 space-y-1">
              <div className="text-gray-400 text-[10px] uppercase">
                Jacobian Co-Movement Assessment:
              </div>
              <p className="leading-relaxed">
                {activeCell.rowIdx === activeCell.colIdx
                  ? `Identity diagonal for ${activeCell.sourceSymbol} (auto-correlation = 1.000). Concentric ring R${
                      activeCell.rowIdx + 1
                    } tracks cross-coupling against all 11 peer telemetry channels.`
                  : `Real-time spectral covariance between ${activeCell.sourceSymbol} and ${
                      activeCell.targetSymbol
                    } registers ρ = ${activeCell.correlation.toFixed(
                      3
                    )} with ${activeCell.lagMs} ms dampened propagation across G-SIFI liquidity routers.`}
              </p>
            </div>

            {onSelectIndex && (
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => {
                    const found = RISK_INDICES_DATA.find(
                      (i) => i.id === activeCell.sourceId
                    );
                    if (found) onSelectIndex(found);
                  }}
                  className="flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-800 text-[11px] font-mono text-indigo-300 transition-colors cursor-pointer"
                >
                  <span>Inspect {activeCell.sourceSymbol}</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
                <button
                  onClick={() => {
                    const found = RISK_INDICES_DATA.find(
                      (i) => i.id === activeCell.targetId
                    );
                    if (found) onSelectIndex(found);
                  }}
                  className="flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-800 text-[11px] font-mono text-cyan-300 transition-colors cursor-pointer"
                >
                  <span>Inspect {activeCell.targetSymbol}</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>

          {/* Top Coupled Systemic Pairs Live Table */}
          <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-gray-300 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-amber-400" />
                Highest Real-Time Coupled Index Pairs
              </span>
              <span className="text-[10px] font-mono text-gray-400">Click row to lock</span>
            </div>

            <div className="space-y-1.5">
              {topCoupledPairs.map((pair) => {
                const isLocked =
                  lockedCell?.sourceId === pair.sourceId &&
                  lockedCell?.targetId === pair.targetId;
                return (
                  <button
                    key={`${pair.sourceId}-${pair.targetId}`}
                    onClick={() => setLockedCell(isLocked ? null : pair)}
                    className={`w-full p-2 rounded-lg border text-left font-mono text-xs transition-all flex items-center justify-between cursor-pointer ${
                      isLocked
                        ? 'bg-indigo-950/70 border-indigo-500 text-white'
                        : 'bg-gray-900/80 hover:bg-gray-900 border-gray-800 text-gray-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: colorScale(pair.correlation) }}
                      />
                      <span className="font-bold">
                        {pair.sourceSymbol} × {pair.targetSymbol}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-gray-400">
                        τ = {pair.lagMs}ms
                      </span>
                      <span
                        className={`font-bold tabular-nums ${
                          pair.correlation >= 0.85
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                        }`}
                      >
                        ρ = {pair.correlation.toFixed(3)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
