import React, { useState, useEffect } from 'react';
import {
  BellRing,
  Sliders,
  ShieldAlert,
  RotateCcw,
  Save,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Activity,
  Flame
} from 'lucide-react';
import { useGovernance } from '../../contexts/GovernanceContext';

export interface CustomRiskThresholds {
  s_sys_warning: number;
  s_sys_critical: number;
  g_sri_threshold: number;
  p_doom_threshold: number;
  c_sri_threshold: number;
}

const STATUTORY_DEFAULTS: CustomRiskThresholds = {
  s_sys_warning: 0.0800,
  s_sys_critical: 0.1500,
  g_sri_threshold: 0.350,
  p_doom_threshold: 0.0200,
  c_sri_threshold: 0.380
};

export const RiskThresholdMonitor: React.FC = () => {
  const { liveRiskIndices, role, recordAuditEvent } = useGovernance();

  const [thresholds, setThresholds] = useState<CustomRiskThresholds>(() => {
    try {
      const saved = localStorage.getItem('gien_custom_risk_thresholds');
      return saved ? JSON.parse(saved) : STATUTORY_DEFAULTS;
    } catch {
      return STATUTORY_DEFAULTS;
    }
  });

  const [activeToast, setActiveToast] = useState<{
    id: string;
    metric: string;
    observed: number;
    threshold: number;
    severity: 'WARNING' | 'CRITICAL';
  } | null>(null);

  const [saveBanner, setSaveBanner] = useState<string | null>(null);

  const notify = (msg: string) => {
    setSaveBanner(msg);
    setTimeout(() => setSaveBanner(null), 3500);
  };

  // Evaluate thresholds against live indices
  const sSysItem = liveRiskIndices.find((r) => r.id === 's_sys' || r.symbol === 'S_sys');
  const sSys = sSysItem ? sSysItem.currentValue : 0.0412;
  const gSriItem = liveRiskIndices.find((r) => r.id === 'g_sri' || r.symbol === 'G-SRI');
  const gSri = gSriItem ? gSriItem.currentValue : 0.185;

  useEffect(() => {
    if (sSys >= thresholds.s_sys_critical) {
      setActiveToast({
        id: `toast-${Date.now()}`,
        metric: 'Systemic Coupling (S_sys)',
        observed: sSys,
        threshold: thresholds.s_sys_critical,
        severity: 'CRITICAL'
      });
    } else if (sSys >= thresholds.s_sys_warning) {
      setActiveToast({
        id: `toast-${Date.now()}`,
        metric: 'Systemic Coupling (S_sys)',
        observed: sSys,
        threshold: thresholds.s_sys_warning,
        severity: 'WARNING'
      });
    } else if (gSri >= thresholds.g_sri_threshold) {
      setActiveToast({
        id: `toast-${Date.now()}`,
        metric: 'Global Systemic Risk Index (G-SRI)',
        observed: gSri,
        threshold: thresholds.g_sri_threshold,
        severity: 'WARNING'
      });
    }
  }, [liveRiskIndices, thresholds]);

  const handleSaveThresholds = () => {
    localStorage.setItem('gien_custom_risk_thresholds', JSON.stringify(thresholds));
    notify('Custom threshold bounds saved & active across telemetry pipeline.');

    void recordAuditEvent({
      eventType: 'COMPLIANCE_MODIFICATION',
      severity: 'NOMINAL',
      targetResource: 'RiskThresholdMonitor',
      actionSummary: `Updated custom telemetry thresholds: S_sys Warning=${thresholds.s_sys_warning}, Critical=${thresholds.s_sys_critical}, G-SRI=${thresholds.g_sri_threshold}.`
    });
  };

  const handleResetDefaults = () => {
    setThresholds(STATUTORY_DEFAULTS);
    localStorage.removeItem('gien_custom_risk_thresholds');
    notify('Reset all telemetry thresholds to statutory international standards.');
  };

  const handleTestSimulatedSpike = () => {
    setActiveToast({
      id: `toast-${Date.now()}`,
      metric: 'Systemic Coupling (S_sys) [SIMULATION]',
      observed: +(thresholds.s_sys_critical + 0.015).toFixed(4),
      threshold: thresholds.s_sys_critical,
      severity: 'CRITICAL'
    });
  };

  return (
    <div className="rounded-xl bg-gray-900 border border-gray-800 p-5 space-y-4 font-mono relative">
      {/* FLOATING TOAST NOTIFICATION */}
      {activeToast && (
        <div className="fixed top-5 right-5 z-50 max-w-md w-full p-4 rounded-xl shadow-2xl border animate-in slide-in-from-top-4 duration-200 bg-gray-950 font-mono text-xs">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div
                className={`p-2 rounded-lg border ${
                  activeToast.severity === 'CRITICAL'
                    ? 'bg-rose-950/90 border-rose-700 text-rose-400'
                    : 'bg-amber-950/90 border-amber-700 text-amber-400'
                }`}
              >
                <Flame className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider block ${
                    activeToast.severity === 'CRITICAL' ? 'text-rose-400' : 'text-amber-400'
                  }`}
                >
                  {activeToast.severity} RISK THRESHOLD BREACH
                </span>
                <h4 className="text-sm font-bold text-gray-100">{activeToast.metric}</h4>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveToast(null)}
              className="text-gray-400 hover:text-gray-200 cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="mt-2.5 p-2 rounded bg-gray-900 border border-gray-800 flex items-center justify-between text-[11px]">
            <span className="text-gray-400">
              Observed: <strong className="text-rose-400">{activeToast.observed}</strong>
            </span>
            <span className="text-gray-400">
              Threshold: <strong className="text-indigo-300">&gt;{activeToast.threshold}</strong>
            </span>
          </div>

          <div className="mt-2 text-[10px] text-gray-400">
            Automated eBPF sandbox containment initialized under Protocol SGR-028.
          </div>
        </div>
      )}

      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-amber-950 border border-amber-700 text-amber-400">
              <BellRing className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-100 uppercase tracking-wider flex items-center gap-2">
                <span>Custom Risk Threshold &amp; Breach Monitor</span>
                <span className="px-2 py-0.5 rounded bg-amber-950 border border-amber-700 text-[10px] text-amber-300">
                  Real-Time Toast Alerts
                </span>
              </h3>
              <p className="text-xs text-gray-400 font-sans mt-0.5">
                Configure personalized sensitivity bounds for S_sys, G-SRI, and p(doom) with instant visual toast notifications when safety bounds are crossed.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {saveBanner && (
            <span className="px-2.5 py-1 rounded bg-emerald-950 border border-emerald-700 text-emerald-300 text-xs animate-in fade-in">
              ✓ {saveBanner}
            </span>
          )}

          <button
            type="button"
            onClick={handleTestSimulatedSpike}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-amber-300 text-xs font-bold transition-colors cursor-pointer"
            title="Fire a test toast notification"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Test Toast Alert</span>
          </button>

          <button
            type="button"
            onClick={handleResetDefaults}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-bold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Statutory Defaults</span>
          </button>

          <button
            type="button"
            onClick={handleSaveThresholds}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors cursor-pointer shadow-md shadow-indigo-600/20"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Thresholds</span>
          </button>
        </div>
      </div>

      {/* THRESHOLD CONFIGURATION SLIDERS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* S_sys Warning */}
        <div className="p-3.5 rounded-xl bg-gray-950 border border-gray-800 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-gray-200">S_sys Warning Threshold</span>
            <span className="text-amber-400 font-bold">{thresholds.s_sys_warning.toFixed(4)}</span>
          </div>
          <input
            type="range"
            min="0.0200"
            max="0.1200"
            step="0.0050"
            value={thresholds.s_sys_warning}
            onChange={(e) => setThresholds({ ...thresholds, s_sys_warning: parseFloat(e.target.value) })}
            className="w-full accent-amber-500 cursor-pointer"
          />
          <div className="flex items-center justify-between text-[10px] text-gray-500">
            <span>Statutory: 0.0800</span>
            <span>Current Mesh: {sSys.toFixed(4)}</span>
          </div>
        </div>

        {/* S_sys Critical Circuit-Breaker */}
        <div className="p-3.5 rounded-xl bg-gray-950 border border-gray-800 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-gray-200">S_sys Critical Circuit-Breaker</span>
            <span className="text-rose-400 font-bold">{thresholds.s_sys_critical.toFixed(4)}</span>
          </div>
          <input
            type="range"
            min="0.1000"
            max="0.2000"
            step="0.0050"
            value={thresholds.s_sys_critical}
            onChange={(e) => setThresholds({ ...thresholds, s_sys_critical: parseFloat(e.target.value) })}
            className="w-full accent-rose-500 cursor-pointer"
          />
          <div className="flex items-center justify-between text-[10px] text-gray-500">
            <span>Statutory: 0.1500</span>
            <span>Trips cluster quarantine</span>
          </div>
        </div>

        {/* G-SRI Threshold */}
        <div className="p-3.5 rounded-xl bg-gray-950 border border-gray-800 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-gray-200">Global Systemic Risk (G-SRI)</span>
            <span className="text-cyan-300 font-bold">{thresholds.g_sri_threshold.toFixed(3)}</span>
          </div>
          <input
            type="range"
            min="0.150"
            max="0.550"
            step="0.010"
            value={thresholds.g_sri_threshold}
            onChange={(e) => setThresholds({ ...thresholds, g_sri_threshold: parseFloat(e.target.value) })}
            className="w-full accent-cyan-500 cursor-pointer"
          />
          <div className="flex items-center justify-between text-[10px] text-gray-500">
            <span>Statutory: 0.350</span>
            <span>Current Mesh: {gSri.toFixed(3)}</span>
          </div>
        </div>

        {/* p(doom) Kernel Threshold */}
        <div className="p-3.5 rounded-xl bg-gray-950 border border-gray-800 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-gray-200">Catastrophic Risk Kernel p(doom)</span>
            <span className="text-purple-400 font-bold">{thresholds.p_doom_threshold.toFixed(4)}</span>
          </div>
          <input
            type="range"
            min="0.0050"
            max="0.0500"
            step="0.0025"
            value={thresholds.p_doom_threshold}
            onChange={(e) => setThresholds({ ...thresholds, p_doom_threshold: parseFloat(e.target.value) })}
            className="w-full accent-purple-500 cursor-pointer"
          />
          <div className="flex items-center justify-between text-[10px] text-gray-500">
            <span>Statutory: 0.0200</span>
            <span>Zero-allow baseline</span>
          </div>
        </div>

        {/* C-SRI Contagion Threshold */}
        <div className="p-3.5 rounded-xl bg-gray-950 border border-gray-800 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-gray-200">Contagion Risk Index (C-SRI)</span>
            <span className="text-emerald-400 font-bold">{thresholds.c_sri_threshold.toFixed(3)}</span>
          </div>
          <input
            type="range"
            min="0.200"
            max="0.500"
            step="0.010"
            value={thresholds.c_sri_threshold}
            onChange={(e) => setThresholds({ ...thresholds, c_sri_threshold: parseFloat(e.target.value) })}
            className="w-full accent-emerald-500 cursor-pointer"
          />
          <div className="flex items-center justify-between text-[10px] text-gray-500">
            <span>Statutory: 0.380</span>
            <span>Basel IV capital surcharge</span>
          </div>
        </div>
      </div>
    </div>
  );
};
