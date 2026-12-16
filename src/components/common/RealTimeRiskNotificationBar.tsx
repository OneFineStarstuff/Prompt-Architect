import React from 'react';
import { Link } from 'react-router-dom';
import { useGovernance } from '../../contexts/GovernanceContext';
import { StatusBadge } from './StatusBadge';
import { RiskThresholdConfigPanel } from './RiskThresholdConfigPanel';
import {
  BellRing,
  ShieldAlert,
  ShieldCheck,
  Zap,
  RotateCcw,
  SlidersHorizontal,
  X,
  ArrowUpRight,
  Radio
} from 'lucide-react';

export const RealTimeRiskNotificationBar: React.FC = () => {
  const {
    liveRiskIndices,
    toastAlerts,
    dismissToastAlert,
    triggerSimulatedIndexBreach,
    resetRiskIndicesToNominal,
    thresholdSensitivity,
    setThresholdSensitivity,
    overallGovernancePosture,
    breachedIndicesCount
  } = useGovernance();

  const watchedIds = ['s_sys', 'g_sri', 'c_sri', 'p_doom', 'delta_drift', 'a_sri'];
  const watchedIndices = liveRiskIndices.filter((i) => watchedIds.includes(i.id));

  return (
    <section
      className={`p-4 rounded-xl border transition-all space-y-4 ${
        overallGovernancePosture === 'CRITICAL'
          ? 'bg-rose-950/30 border-rose-700/80 shadow-lg shadow-rose-950/40'
          : overallGovernancePosture === 'ELEVATED'
          ? 'bg-amber-950/25 border-amber-700/70'
          : 'bg-gray-900 border-gray-800'
      }`}
    >
      {/* Top Row: Watchdog Status & Breach Simulation Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800/80 pb-3">
        <div className="flex items-center gap-3">
          <div
            className={`p-2 rounded-lg border ${
              overallGovernancePosture === 'CRITICAL'
                ? 'bg-rose-950 text-rose-400 border-rose-700 animate-pulse'
                : overallGovernancePosture === 'ELEVATED'
                ? 'bg-amber-950 text-amber-400 border-amber-700'
                : 'bg-emerald-950 text-emerald-400 border-emerald-800/60'
            }`}
          >
            {overallGovernancePosture === 'NOMINAL' ? (
              <ShieldCheck className="w-5 h-5" />
            ) : (
              <ShieldAlert className="w-5 h-5" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-gray-100">
                Real-Time Systemic Risk Threshold Watchdog & Alert Engine
              </h3>
              <StatusBadge status={overallGovernancePosture} size="sm" />
              <span className="px-2 py-0.5 rounded bg-gray-950 border border-gray-800 text-[10px] font-mono text-gray-300 flex items-center gap-1">
                <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
                <span>100Hz Threshold Polling</span>
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              {breachedIndicesCount > 0
                ? `${breachedIndicesCount} systemic risk index channel(s) exceeding configured GIEN safety threshold (${thresholdSensitivity.toFixed(
                    2
                  )}x multiplier). Autonomous containment alerts active.`
                : 'All 12 systemic risk indices operating within predefined GIEN statutory safety thresholds.'}
            </p>
          </div>
        </div>

        {/* Simulation & Sensitivity Controls */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-gray-950 border border-gray-800">
            <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-[10px] text-gray-400">Threshold Ceiling:</span>
            <select
              value={String(thresholdSensitivity)}
              onChange={(e) => setThresholdSensitivity(Number(e.target.value))}
              aria-label="Threshold Sensitivity Multiplier"
              className="bg-transparent text-xs font-mono font-bold text-indigo-300 focus:outline-none cursor-pointer"
            >
              <option value="1" className="bg-gray-900">1.00x (Statutory Ceiling)</option>
              <option value="0.5" className="bg-gray-900">0.50x ( college Pre-Alert)</option>
              <option value="0.25" className="bg-gray-900">0.25x (Strict Early-Warning)</option>
            </select>
          </div>

          <button
            onClick={() => triggerSimulatedIndexBreach('s_sys')}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-rose-950/70 hover:bg-rose-900 border border-rose-800/80 text-rose-300 text-[11px] font-mono font-bold transition-colors cursor-pointer"
            title="Simulate a safety threshold breach on S_sys (> 0.1500)"
          >
            <Zap className="w-3.5 h-3.5 text-rose-400" />
            <span>Test S_sys Breach</span>
          </button>

          <button
            onClick={() => triggerSimulatedIndexBreach('p_doom')}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-950/70 hover:bg-amber-900 border border-amber-800/80 text-amber-300 text-[11px] font-mono font-bold transition-colors cursor-pointer"
            title="Simulate a safety threshold breach on p(doom) (> 0.0010)"
          >
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>Test p(doom) Breach</span>
          </button>

          {(breachedIndicesCount > 0 || toastAlerts.length > 0 || thresholdSensitivity !== 1.0) && (
            <button
              onClick={resetRiskIndicesToNominal}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-mono font-bold transition-colors cursor-pointer shadow-sm"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Engage Containment & Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Monitored Index Pills Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {watchedIndices.map((idx) => {
          const effectiveCeiling = idx.threshold * thresholdSensitivity;
          const isCritical = idx.status === 'CRITICAL';
          const isElevated = idx.status === 'ELEVATED';

          const valFormatted =
            idx.currentValue < 0.0001
              ? idx.currentValue.toExponential(2)
              : idx.currentValue.toFixed(4);
          const ceilFormatted =
            effectiveCeiling < 0.0001
              ? effectiveCeiling.toExponential(2)
              : effectiveCeiling.toFixed(4);

          return (
            <div
              key={idx.id}
              onClick={() => triggerSimulatedIndexBreach(idx.id)}
              title={`Click to test threshold alert for ${idx.symbol}`}
              className={`p-2.5 rounded-lg border font-mono text-xs transition-all cursor-pointer ${
                isCritical
                  ? 'bg-rose-950/60 border-rose-600 text-rose-200 animate-pulse'
                  : isElevated
                  ? 'bg-amber-950/50 border-amber-600/80 text-amber-200'
                  : 'bg-gray-950 hover:bg-gray-900 border-gray-800 text-gray-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-gray-100">{idx.symbol}</span>
                <span
                  className={`w-2 h-2 rounded-full ${
                    isCritical
                      ? 'bg-rose-500 animate-ping'
                      : isElevated
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                  }`}
                />
              </div>
              <div
                className={`text-sm font-bold tabular-nums ${
                  isCritical
                    ? 'text-rose-400'
                    : isElevated
                    ? 'text-amber-400'
                    : 'text-emerald-400'
                }`}
              >
                {valFormatted}
              </div>
              <div className="text-[10px] text-gray-400 flex items-center justify-between mt-0.5">
                <span>Max: {ceilFormatted}</span>
                <span className="uppercase font-semibold">{idx.status}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Threshold Breach Toast Notifications (Inline Banner List) */}
      {toastAlerts.length > 0 && (
        <div className="space-y-2 pt-1">
          {toastAlerts.map((toast) => (
            <div
              key={toast.id}
              role="alert"
              className={`p-3.5 rounded-lg border flex flex-wrap items-start justify-between gap-3 animate-in fade-in ${
                toast.severity === 'CRITICAL'
                  ? 'bg-rose-950/80 border-rose-600 text-rose-100'
                  : 'bg-amber-950/80 border-amber-600 text-amber-100'
              }`}
            >
              <div className="flex items-start gap-3">
                <BellRing className="w-5 h-5 text-rose-400 shrink-0 mt-0.5 animate-bounce" />
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2 flex-wrap font-mono">
                    <span className="font-bold text-white uppercase">
                      SAFETY THRESHOLD EXCEEDED: {toast.symbol} ({toast.indexName})
                    </span>
                    <span className="px-2 py-0.5 rounded bg-rose-900 text-rose-200 border border-rose-500 text-[10px] font-bold">
                      LIVE: {toast.recordedValue} &gt; CEILING: {toast.thresholdValue}
                    </span>
                    <span className="text-[10px] text-rose-300">{toast.timestampUTC}</span>
                  </div>
                  <p className="text-[11px] text-gray-200 font-mono">
                    <strong>Autonomous Protocol Triggered:</strong> {toast.remediationTrigger}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <span className="text-[10px] font-mono text-gray-300">Regimes Notified:</span>
                    {toast.regulatoryMappings.map((reg) => (
                      <span
                        key={reg}
                        className="px-1.5 py-0.2 rounded bg-black/40 border border-white/15 text-[10px] font-mono text-indigo-200"
                      >
                        {reg}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  to="/risk-indices"
                  className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white text-[11px] font-mono flex items-center gap-1"
                >
                  <span>Inspect Telemetry</span>
                  <ArrowUpRight className="w-3 h-3" />
                </Link>
                <button
                  onClick={() => dismissToastAlert(toast.id)}
                  className="p-1 rounded hover:bg-white/10 text-gray-300 hover:text-white cursor-pointer"
                  title="Dismiss alert"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Custom Individual Safety Threshold Configuration Panel */}
      <RiskThresholdConfigPanel />
    </section>
  );
};
