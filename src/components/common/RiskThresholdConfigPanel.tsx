import React, { useState, useEffect } from 'react';
import { useGovernance } from '../../contexts/GovernanceContext';
import { RISK_INDICES_DATA } from '../../data/gienData';
import { StatusBadge } from './StatusBadge';
import {
  Sliders,
  ShieldAlert,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Zap,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface RiskThresholdConfigPanelProps {
  defaultExpanded?: boolean;
}

export const RiskThresholdConfigPanel: React.FC<RiskThresholdConfigPanelProps> = ({
  defaultExpanded = false
}) => {
  const {
    liveRiskIndices,
    customIndexThresholds,
    updateCustomIndexThreshold,
    updateMultipleIndexThresholds,
    resetCustomIndexThresholds,
    thresholdSensitivity
  } = useGovernance();

  const [isExpanded, setIsExpanded] = useState<boolean>(defaultExpanded);
  const [draftValues, setDraftValues] = useState<Record<string, string>>({});
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  useEffect(() => {
    const nextDrafts: Record<string, string> = {};
    RISK_INDICES_DATA.forEach((item) => {
      const val =
        customIndexThresholds[item.id] !== undefined
          ? customIndexThresholds[item.id]
          : item.threshold;
      nextDrafts[item.id] = String(val);
    });
    setDraftValues(nextDrafts);
  }, [customIndexThresholds]);

  const modifiedCount = RISK_INDICES_DATA.filter((item) => {
    const activeVal = customIndexThresholds[item.id];
    return activeVal !== undefined && activeVal !== item.threshold;
  }).length;

  const handleApplySingle = (indexId: string) => {
    const raw = draftValues[indexId];
    const parsed = Number(raw);
    if (Number.isNaN(parsed) || parsed < 0) return;
    updateCustomIndexThreshold(indexId, parsed);
    const sym = RISK_INDICES_DATA.find((i) => i.id === indexId)?.symbol || indexId;
    setSaveNotice(`Updated ${sym} safety threshold to ${parsed}`);
    setTimeout(() => setSaveNotice(null), 3500);
  };

  const handleApplyAll = () => {
    const updates: Record<string, number> = {};
    RISK_INDICES_DATA.forEach((item) => {
      const parsed = Number(draftValues[item.id]);
      if (!Number.isNaN(parsed) && parsed >= 0) {
        updates[item.id] = parsed;
      }
    });
    updateMultipleIndexThresholds(updates);
    setSaveNotice('Applied custom safety thresholds to real-time notification engine.');
    setTimeout(() => setSaveNotice(null), 3500);
  };

  const handleTightenPreset = () => {
    // Sets S_sys and G-SRI below their current live values so user immediately sees real-time notifications fire
    const tightened: Record<string, number> = {};
    RISK_INDICES_DATA.forEach((item) => {
      if (item.id === 's_sys') {
        tightened[item.id] = 0.035; // Below live 0.0412 -> triggers CRITICAL alert!
      } else if (item.id === 'g_sri') {
        tightened[item.id] = 0.025; // Below live 0.0284 -> triggers CRITICAL alert!
      } else {
        tightened[item.id] = Number((item.threshold * 0.85).toPrecision(4));
      }
    });
    updateMultipleIndexThresholds(tightened);
    setSaveNotice(
      'Applied Strict Macro-Prudential Preset — Real-time threshold alerts triggered for S_sys & G-SRI.'
    );
    setTimeout(() => setSaveNotice(null), 4500);
  };

  const handleResetDefaults = () => {
    resetCustomIndexThresholds();
    setSaveNotice('Restored all 12 systemic risk thresholds to statutory GIEN defaults.');
    setTimeout(() => setSaveNotice(null), 3500);
  };

  return (
    <div className="p-4 rounded-xl bg-gray-900 border border-gray-800 space-y-4">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          onClick={() => setIsExpanded((prev) => !prev)}
          className="flex items-center gap-3 cursor-pointer select-none"
        >
          <div className="p-2 rounded-lg bg-indigo-950 text-indigo-400 border border-indigo-800/70">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-gray-100">
                Individual Systemic Risk Safety Threshold Configuration Panel
              </h3>
              <span className="px-2 py-0.5 rounded bg-indigo-950/90 border border-indigo-800 text-[10px] font-mono text-indigo-300 font-semibold">
                {modifiedCount > 0
                  ? `${modifiedCount} Custom Ceiling(s) Active`
                  : '12/12 Statutory Defaults'}
              </span>
            </div>
            <p className="text-[11px] text-gray-400 mt-0.5">
              Customize individual safety ceiling values across all 12 systemic risk indices (`S_sys`, `G-SRI`, `p(doom)`, `Δ_drift`, etc.) to dynamically drive the real-time notification engine.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {saveNotice && (
            <span className="px-2.5 py-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-700 text-[10px] font-mono">
              ✓ {saveNotice}
            </span>
          )}

          <button
            onClick={handleTightenPreset}
            className="px-2.5 py-1.5 rounded-lg bg-amber-950/80 hover:bg-amber-900/80 text-amber-300 border border-amber-700/70 text-xs font-mono font-semibold flex items-center gap-1.5 cursor-pointer"
            title="Lower S_sys and G-SRI safety ceilings below current live values to immediately test threshold notifications"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Test Tightened Ceilings</span>
          </button>

          {modifiedCount > 0 && (
            <button
              onClick={handleResetDefaults}
              className="px-2.5 py-1.5 rounded-lg bg-gray-950 hover:bg-gray-800 text-gray-300 border border-gray-700 text-xs font-mono flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
          )}

          <button
            onClick={() => setIsExpanded((prev) => !prev)}
            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <span>{isExpanded ? 'Hide Threshold Editor' : 'Customize Thresholds (12)'}</span>
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Expandable Threshold Configuration */}
      {isExpanded && (
        <div className="space-y-4 pt-3 border-t border-gray-800 animate-in fade-in duration-150">
          {/* Dedicated p(doom) & G-SRI Regulator Trigger Limit Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(['p_doom', 'g_sri'] as const).map((priorityId) => {
              const def = RISK_INDICES_DATA.find((i) => i.id === priorityId);
              if (!def) return null;
              const live = liveRiskIndices.find((l) => l.id === priorityId) || def;
              const activeVal = Number(draftValues[priorityId] ?? live.threshold);
              const isBreached = live.status === 'CRITICAL';
              const minVal = priorityId === 'p_doom' ? 0.0000001 : 0.005;
              const maxVal = priorityId === 'p_doom' ? 0.000005 : 0.12;
              const stepVal = priorityId === 'p_doom' ? 0.00000005 : 0.001;
              return (
                <div
                  key={priorityId}
                  className={`rounded-xl border p-3.5 space-y-2.5 font-mono ${
                    isBreached
                      ? 'border-rose-500/60 bg-rose-950/30'
                      : 'border-cyan-800/60 bg-slate-950/90'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-cyan-300">
                          {def.symbol} Dedicated Trigger Limit
                        </span>
                        <StatusBadge status={live.status} size="sm" />
                      </div>
                      <span className="text-[10px] font-sans text-gray-400">
                        {priorityId === 'p_doom'
                          ? 'Catastrophic containment ceiling — engages emergency circuit alerts'
                          : 'Global systemic risk composite trigger for macro-prudential escalation'}
                      </span>
                    </div>
                    <span className="text-[11px] text-gray-200 tabular-nums shrink-0">
                      Live:{' '}
                      <strong className={isBreached ? 'text-rose-300' : 'text-emerald-300'}>
                        {live.currentValue < 0.0001 && live.currentValue > 0
                          ? live.currentValue.toExponential(2)
                          : live.currentValue}
                      </strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      aria-label={`${def.symbol} custom trigger limit slider`}
                      min={minVal}
                      max={maxVal}
                      step={stepVal}
                      value={Number.isFinite(activeVal) ? Math.min(maxVal, Math.max(minVal, activeVal)) : def.threshold}
                      onChange={(e) => {
                        const next = e.target.value;
                        setDraftValues((prev) => ({ ...prev, [priorityId]: next }));
                        const parsed = Number(next);
                        if (Number.isFinite(parsed) && parsed >= 0) {
                          updateCustomIndexThreshold(priorityId, parsed);
                        }
                      }}
                      className="flex-1 accent-cyan-400 cursor-pointer"
                    />
                    <input
                      type="number"
                      aria-label={`${def.symbol} custom trigger limit value`}
                      step="any"
                      min="0"
                      value={draftValues[priorityId] ?? String(live.threshold)}
                      onChange={(e) =>
                        setDraftValues((prev) => ({ ...prev, [priorityId]: e.target.value }))
                      }
                      className="w-28 px-2 py-1 rounded bg-gray-900 border border-gray-700 text-xs text-gray-100 tabular-nums focus:border-cyan-400 focus:outline-hidden"
                    />
                    <button
                      type="button"
                      onClick={() => handleApplySingle(priorityId)}
                      className="px-2.5 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-white text-[10px] font-bold cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-gray-400">
                    <span>
                      Presets:
                    </span>
                    <div className="flex items-center gap-1.5">
                      {(priorityId === 'p_doom'
                        ? [
                            { label: 'Strict', value: 0.0000003 },
                            { label: 'Standard', value: def.threshold },
                            { label: 'Advisory', value: 0.0000025 },
                          ]
                        : [
                            { label: 'Strict', value: 0.025 },
                            { label: 'Standard', value: def.threshold },
                            { label: 'Advisory', value: 0.075 },
                          ]
                      ).map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setDraftValues((prev) => ({
                              ...prev,
                              [priorityId]: String(preset.value),
                            }));
                            updateCustomIndexThreshold(priorityId, preset.value);
                            setSaveNotice(`Applied ${preset.label} preset for ${def.symbol} (${preset.value})`);
                            setTimeout(() => setSaveNotice(null), 3500);
                          }}
                          className="px-2 py-0.5 rounded border border-gray-700 bg-gray-900 hover:bg-gray-800 text-gray-200 cursor-pointer"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {RISK_INDICES_DATA.map((defaultItem) => {
              const liveItem =
                liveRiskIndices.find((l) => l.id === defaultItem.id) || defaultItem;
              const currentDraft = draftValues[defaultItem.id] ?? String(liveItem.threshold);
              const effectiveCeiling = liveItem.threshold * thresholdSensitivity;
              const isBreached = liveItem.status === 'CRITICAL';
              const isElevated = liveItem.status === 'ELEVATED';

              return (
                <div
                  key={defaultItem.id}
                  className={`p-3 rounded-xl border font-mono text-xs space-y-2.5 transition-all ${
                    isBreached
                      ? 'bg-rose-950/35 border-rose-600/80 shadow-md shadow-rose-950/30'
                      : isElevated
                      ? 'bg-amber-950/25 border-amber-700/70'
                      : 'bg-gray-950 border-gray-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-bold text-gray-100 text-xs block">
                        {defaultItem.symbol}
                      </span>
                      <span className="text-[10px] text-gray-400 font-sans line-clamp-1">
                        {defaultItem.name}
                      </span>
                    </div>
                    <StatusBadge status={liveItem.status} size="sm" />
                  </div>

                  {/* Live vs Default Info */}
                  <div className="grid grid-cols-2 gap-2 p-2 rounded-lg bg-gray-900 border border-gray-800/80 text-[10px]">
                    <div>
                      <span className="text-gray-400 block">Live Telemetry:</span>
                      <strong
                        className={
                          isBreached
                            ? 'text-rose-400'
                            : isElevated
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                        }
                      >
                        {liveItem.currentValue < 0.0001 && liveItem.currentValue > 0
                          ? liveItem.currentValue.toExponential(2)
                          : liveItem.currentValue}
                      </strong>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Statutory Default:</span>
                      <strong className="text-indigo-300">
                        {defaultItem.threshold < 0.0001 && defaultItem.threshold > 0
                          ? defaultItem.threshold.toExponential(2)
                          : defaultItem.threshold}
                      </strong>
                    </div>
                  </div>

                  {/* Custom Safety Threshold Input */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 flex items-center justify-between">
                      <span>Custom Safety Ceiling:</span>
                      <span className="text-cyan-300">
                        Eff:{' '}
                        {effectiveCeiling < 0.0001 && effectiveCeiling > 0
                          ? effectiveCeiling.toExponential(2)
                          : effectiveCeiling.toFixed(4)}
                      </span>
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={currentDraft}
                        onChange={(e) =>
                          setDraftValues((prev) => ({
                            ...prev,
                            [defaultItem.id]: e.target.value
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-gray-900 border border-gray-700 text-xs font-mono text-gray-100 focus:outline-hidden focus:border-indigo-500"
                      />
                      <button
                        onClick={() => handleApplySingle(defaultItem.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-mono font-bold shrink-0 cursor-pointer"
                      >
                        Set
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer Bar */}
          <div className="pt-2 border-t border-gray-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            <span className="text-gray-400 text-[11px]">
              Setting any threshold at or below an index&apos;s live value immediately triggers a real-time CRITICAL alert toast and shifts the dashboard posture.
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleResetDefaults}
                className="px-3 py-1.5 rounded-lg bg-gray-950 hover:bg-gray-800 text-gray-300 border border-gray-700 text-xs font-mono cursor-pointer"
              >
                Reset All to Defaults
              </button>
              <button
                onClick={handleApplyAll}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Apply All Threshold Changes</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
