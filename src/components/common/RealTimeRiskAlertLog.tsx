import React, { useState, useMemo, useEffect } from 'react';
import { useGovernance } from '../../contexts/GovernanceContext';
import { StatusBadge } from './StatusBadge';
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Activity,
  Cpu,
  Globe,
  Lock,
  Search,
  Zap,
  RotateCcw,
  Check,
  Clock,
  Layers
} from 'lucide-react';

export type RiskAlertCategory =
  | 'ALL'
  | 'CONTAGION_COUPLING'
  | 'MACRO_PRUDENTIAL'
  | 'AGENT_EXISTENTIAL'
  | 'POLICY_CRYPTO';

interface CategorizedAlertEvent {
  id: string;
  indexId: string;
  symbol: string;
  indexName: string;
  category: Exclude<RiskAlertCategory, 'ALL'>;
  categoryLabel: string;
  observedValue: number;
  effectiveThreshold: number;
  utilizationPct: number;
  severity: 'CRITICAL' | 'ELEVATED' | 'NOMINAL';
  timestampUTC: string;
  remediationTrigger: string;
  regulatoryMappings: string[];
  acknowledged: boolean;
  isSimulatedBreach: boolean;
}

const INDEX_CATEGORY_MAP: Record<
  string,
  { key: Exclude<RiskAlertCategory, 'ALL'>; label: string }
> = {
  s_sys: { key: 'CONTAGION_COUPLING', label: 'Contagion & Coupling' },
  c_sri: { key: 'CONTAGION_COUPLING', label: 'Contagion & Coupling' },
  ccr_i: { key: 'CONTAGION_COUPLING', label: 'Contagion & Coupling' },
  g_sri: { key: 'MACRO_PRUDENTIAL', label: 'Macro-Prudential' },
  g_sri_vii: { key: 'MACRO_PRUDENTIAL', label: 'Macro-Prudential' },
  cgr_i: { key: 'MACRO_PRUDENTIAL', label: 'Macro-Prudential' },
  a_sri: { key: 'AGENT_EXISTENTIAL', label: 'Agent & Existential' },
  p_doom: { key: 'AGENT_EXISTENTIAL', label: 'Agent & Existential' },
  p_doom_kernel: { key: 'AGENT_EXISTENTIAL', label: 'Agent & Existential' },
  delta_drift: { key: 'POLICY_CRYPTO', label: 'Policy & Crypto Drift' },
  delta_oscal: { key: 'POLICY_CRYPTO', label: 'Policy & Crypto Drift' },
  p_sri: { key: 'POLICY_CRYPTO', label: 'Policy & Crypto Drift' }
};

function formatRiskValue(val: number): string {
  if (val < 0.0001 && val > 0) return val.toExponential(2);
  return val.toFixed(4);
}

export const RealTimeRiskAlertLog: React.FC = () => {
  const {
    liveRiskIndices,
    customIndexThresholds,
    thresholdSensitivity,
    triggerSimulatedIndexBreach,
    resetRiskIndicesToNominal,
    recordAuditEvent,
    toastAlerts
  } = useGovernance();

  const [selectedCategory, setSelectedCategory] = useState<RiskAlertCategory>('ALL');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'BREACHED' | 'WARNING'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBreachIndex, setSelectedBreachIndex] = useState<string>('s_sys');
  const [acknowledgedIds, setAcknowledgedIds] = useState<Record<string, boolean>>({});
  const [historicalEvents, setHistoricalEvents] = useState<CategorizedAlertEvent[]>([]);

  // Evaluate current live state of all 12 systemic risk indices against thresholds
  const evaluatedCurrentAlerts = useMemo<CategorizedAlertEvent[]>(() => {
    const nowIso = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
    return liveRiskIndices.map((idx) => {
      const cat = INDEX_CATEGORY_MAP[idx.id] || {
        key: 'MACRO_PRUDENTIAL' as const,
        label: 'Macro-Prudential'
      };
      const baseLimit = customIndexThresholds[idx.id] ?? idx.threshold;
      const effectiveThreshold = Math.max(0.0000001, baseLimit * thresholdSensitivity);
      const utilizationPct = (idx.currentValue / effectiveThreshold) * 100;

      const isBreached = idx.currentValue > effectiveThreshold || idx.status === 'CRITICAL';
      const isWarning = !isBreached && (utilizationPct >= 70 || idx.status === 'ELEVATED');
      const severity: 'CRITICAL' | 'ELEVATED' | 'NOMINAL' = isBreached
        ? 'CRITICAL'
        : isWarning
        ? 'ELEVATED'
        : 'NOMINAL';

      const matchingToast = toastAlerts.find((t) => t.indexId === idx.id);

      return {
        id: `live-${idx.id}`,
        indexId: idx.id,
        symbol: idx.symbol,
        indexName: idx.name,
        category: cat.key,
        categoryLabel: cat.label,
        observedValue: idx.currentValue,
        effectiveThreshold,
        utilizationPct,
        severity,
        timestampUTC: matchingToast?.timestampUTC || nowIso,
        remediationTrigger: idx.remediationTriggers,
        regulatoryMappings: idx.regulatoryMappings,
        acknowledged: !!acknowledgedIds[`live-${idx.id}`],
        isSimulatedBreach: isBreached
      };
    });
  }, [liveRiskIndices, customIndexThresholds, thresholdSensitivity, toastAlerts, acknowledgedIds]);

  // Append newly triggered breaches to chronological incident feed
  useEffect(() => {
    const activeBreaches = evaluatedCurrentAlerts.filter(
      (a) => a.severity === 'CRITICAL' || a.severity === 'ELEVATED'
    );
    if (activeBreaches.length === 0) return;

    setHistoricalEvents((prev) => {
      const next = [...prev];
      let changed = false;
      activeBreaches.forEach((b) => {
        const eventKey = `${b.indexId}-${b.severity}-${b.observedValue.toFixed(6)}`;
        if (!next.some((item) => item.id === eventKey)) {
          next.unshift({
            ...b,
            id: eventKey,
            acknowledged: !!acknowledgedIds[eventKey]
          });
          changed = true;
        }
      });
      return changed ? next.slice(0, 40) : prev;
    });
  }, [evaluatedCurrentAlerts, acknowledgedIds]);

  const combinedLog = useMemo(() => {
    // Active breached/elevated indices first, then recent event trace, then nominal telemetry checks
    const activeSet = new Set(
      evaluatedCurrentAlerts
        .filter((a) => a.severity !== 'NOMINAL')
        .map((a) => `${a.indexId}-${a.severity}-${a.observedValue.toFixed(6)}`)
    );
    const merged = [
      ...evaluatedCurrentAlerts.filter((a) => a.severity !== 'NOMINAL'),
      ...historicalEvents.filter((h) => !activeSet.has(h.id)),
      ...evaluatedCurrentAlerts.filter((a) => a.severity === 'NOMINAL')
    ];

    return merged.filter((item) => {
      const matchCat = selectedCategory === 'ALL' || item.category === selectedCategory;
      const matchSev =
        severityFilter === 'ALL' ||
        (severityFilter === 'BREACHED' && item.severity === 'CRITICAL') ||
        (severityFilter === 'WARNING' &&
          (item.severity === 'CRITICAL' || item.severity === 'ELEVATED'));
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        item.symbol.toLowerCase().includes(q) ||
        item.indexName.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q) ||
        item.remediationTrigger.toLowerCase().includes(q) ||
        item.regulatoryMappings.some((m) => m.toLowerCase().includes(q));
      return matchCat && matchSev && matchQuery;
    });
  }, [evaluatedCurrentAlerts, historicalEvents, selectedCategory, severityFilter, searchQuery]);

  const categoryCounts = useMemo(() => {
    const breachesByCat: Record<RiskAlertCategory, number> = {
      ALL: 0,
      CONTAGION_COUPLING: 0,
      MACRO_PRUDENTIAL: 0,
      AGENT_EXISTENTIAL: 0,
      POLICY_CRYPTO: 0
    };
    evaluatedCurrentAlerts.forEach((item) => {
      if (item.severity === 'CRITICAL' || item.severity === 'ELEVATED') {
        breachesByCat.ALL += 1;
        breachesByCat[item.category] += 1;
      }
    });
    return breachesByCat;
  }, [evaluatedCurrentAlerts]);

  const handleAcknowledgeItem = (item: CategorizedAlertEvent) => {
    setAcknowledgedIds((prev) => ({ ...prev, [item.id]: true }));
    void recordAuditEvent({
      eventType: 'USER_INTERVENTION',
      severity: item.severity,
      targetResource: `${item.symbol} (${item.categoryLabel})`,
      actionSummary: `Acknowledged threshold alert for ${item.symbol}: observed ${formatRiskValue(
        item.observedValue
      )} vs limit ${formatRiskValue(item.effectiveThreshold)}.`
    });
  };

  const handleContainAll = () => {
    resetRiskIndicesToNominal();
    setAcknowledgedIds({});
    void recordAuditEvent({
      eventType: 'USER_INTERVENTION',
      severity: 'NOMINAL',
      targetResource: 'All 12 Systemic Risk Indices',
      actionSummary:
        'Executed coordinated circuit-breaker containment restoring all systemic risk indices below statutory limits.'
    });
  };

  const categoryTabs: {
    id: RiskAlertCategory;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'ALL', label: 'All Categories', icon: Layers },
    { id: 'CONTAGION_COUPLING', label: 'Contagion & Coupling', icon: Activity },
    { id: 'MACRO_PRUDENTIAL', label: 'Macro-Prudential', icon: Globe },
    { id: 'AGENT_EXISTENTIAL', label: 'Agent & Existential', icon: Cpu },
    { id: 'POLICY_CRYPTO', label: 'Policy & Crypto Drift', icon: Lock }
  ];

  return (
    <section className="rounded-xl bg-gray-900 border border-gray-800 p-5 space-y-4">
      {/* Header & Breach Simulator Controls */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-800 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <ShieldAlert
              className={`w-5 h-5 ${
                categoryCounts.ALL > 0 ? 'text-rose-400 animate-pulse' : 'text-emerald-400'
              }`}
            />
            <h3 className="text-sm font-bold text-gray-100 uppercase tracking-wider font-mono">
              Real-Time Categorized Systemic Risk Alert Log
            </h3>
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold border tabular-nums ${
                categoryCounts.ALL > 0
                  ? 'bg-rose-950/80 text-rose-300 border-rose-700'
                  : 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
              }`}
            >
              {categoryCounts.ALL > 0
                ? `${categoryCounts.ALL} ACTIVE BREACH / WARNING`
                : 'ALL 12 INDICES WITHIN CEILING'}
            </span>
          </div>
          <p className="text-xs text-gray-400">
            Categorized threshold breach monitor evaluating S_sys, G-SRI, C-SRI, A-SRI, p(doom), and policy drift against active sensitivity ({thresholdSensitivity.toFixed(2)}x).
          </p>
        </div>

        {/* Simulation & Containment Action Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedBreachIndex}
            onChange={(e) => setSelectedBreachIndex(e.target.value)}
            aria-label="Select risk index for breach simulation"
            className="bg-gray-950 border border-gray-700 text-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-mono outline-none focus:border-rose-500"
          >
            {liveRiskIndices.map((idx) => (
              <option key={idx.id} value={idx.id}>
                {idx.symbol} — {idx.name.slice(0, 28)}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => triggerSimulatedIndexBreach(selectedBreachIndex)}
            className="px-3 py-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-700 text-xs font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5 text-rose-400" />
            <span>Trigger Threshold Breach</span>
          </button>

          {categoryCounts.ALL > 0 && (
            <button
              type="button"
              onClick={handleContainAll}
              className="px-3 py-1.5 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-700 text-xs font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-emerald-400" />
              <span>Contain &amp; Reset Nominal</span>
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Tabs + Search & Severity */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {categoryTabs.map((tab) => {
            const Icon = tab.icon;
            const active = selectedCategory === tab.id;
            const breachCount = categoryCounts[tab.id];
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCategory(tab.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-mono flex items-center gap-1.5 border transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white border-indigo-500 font-bold'
                    : 'bg-gray-950 text-gray-300 border-gray-800 hover:border-gray-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {breachCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded bg-rose-500 text-white text-[10px] font-bold tabular-nums">
                    {breachCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter index, trigger, mandate..."
              className="bg-gray-950 border border-gray-800 rounded-lg pl-8 pr-3 py-1.5 text-xs font-mono text-gray-200 outline-none focus:border-indigo-500 w-56"
            />
          </div>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as 'ALL' | 'BREACHED' | 'WARNING')}
            aria-label="Filter alert severity"
            className="bg-gray-950 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs font-mono text-gray-300 outline-none focus:border-indigo-500"
          >
            <option value="ALL">Severity: All ({combinedLog.length})</option>
            <option value="WARNING">Breached &amp; Elevated Only</option>
            <option value="BREACHED">Critical Breaches Only</option>
          </select>
        </div>
      </div>

      {/* Categorized Feed Rows */}
      <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
        {combinedLog.length === 0 ? (
          <div className="p-8 rounded-lg bg-gray-950 border border-gray-800 text-center text-xs font-mono text-gray-400">
            No risk index alerts match the selected category or severity filter.
          </div>
        ) : (
          combinedLog.map((item) => {
            const isCritical = item.severity === 'CRITICAL';
            const isElevated = item.severity === 'ELEVATED';
            const ack = item.acknowledged || acknowledgedIds[item.id];
            return (
              <div
                key={item.id}
                className={`p-3.5 rounded-lg border transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
                  isCritical
                    ? 'bg-rose-950/30 border-rose-700/80'
                    : isElevated
                    ? 'bg-amber-950/25 border-amber-700/70'
                    : 'bg-gray-950 border-gray-800 hover:border-gray-700'
                }`}
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={item.severity} size="sm" />
                    <span className="px-2 py-0.5 rounded bg-gray-900 border border-gray-700 text-[10px] font-mono text-indigo-300 uppercase font-bold">
                      {item.categoryLabel}
                    </span>
                    <span className="text-xs font-mono font-bold text-gray-100">
                      {item.symbol}
                    </span>
                    <span className="text-xs text-gray-300 truncate">{item.indexName}</span>
                    <span className="text-[11px] font-mono text-gray-400 flex items-center gap-1 ml-auto lg:ml-0">
                      <Clock className="w-3 h-3" />
                      {item.timestampUTC}
                    </span>
                  </div>

                  <p className="text-xs text-gray-300 leading-snug">
                    <span className="font-mono text-gray-400">Circuit Protocol:</span>{' '}
                    {item.remediationTrigger}
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    {item.regulatoryMappings.map((reg) => (
                      <span
                        key={reg}
                        className="px-1.5 py-0.5 rounded bg-gray-900 border border-gray-800 text-[10px] font-mono text-gray-400"
                      >
                        {reg}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right Metrics + Acknowledge Control */}
                <div className="flex flex-wrap lg:flex-nowrap items-center gap-4 shrink-0 border-t lg:border-t-0 pt-2 lg:pt-0 border-gray-800">
                  <div className="grid grid-cols-3 gap-3 text-right font-mono tabular-nums">
                    <div>
                      <span className="text-[10px] text-gray-400 block">Observed</span>
                      <span
                        className={`text-xs font-bold ${
                          isCritical
                            ? 'text-rose-400'
                            : isElevated
                            ? 'text-amber-300'
                            : 'text-emerald-400'
                        }`}
                      >
                        {formatRiskValue(item.observedValue)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-400 block">Ceiling</span>
                      <span className="text-xs text-gray-200 font-semibold">
                        {formatRiskValue(item.effectiveThreshold)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-400 block">Util %</span>
                      <span
                        className={`text-xs font-bold ${
                          item.utilizationPct > 100
                            ? 'text-rose-400'
                            : item.utilizationPct >= 70
                            ? 'text-amber-300'
                            : 'text-cyan-300'
                        }`}
                      >
                        {item.utilizationPct.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  {isCritical || isElevated ? (
                    <button
                      type="button"
                      disabled={ack}
                      onClick={() => handleAcknowledgeItem(item)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-bold flex items-center gap-1 border transition-colors ${
                        ack
                          ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800 cursor-default'
                          : 'bg-gray-900 hover:bg-gray-800 text-gray-200 border-gray-700 cursor-pointer'
                      }`}
                    >
                      {ack ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Logged</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Acknowledge</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <span className="px-2.5 py-1 rounded bg-emerald-950/40 border border-emerald-800/50 text-emerald-400 text-[10px] font-mono flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 hidden" />
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Within Bounds</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
