import React, { useEffect, useState, useRef } from 'react';
import { useGovernance } from '../../contexts/GovernanceContext';
import { useToast } from '../ui/Toast';
import {
  Bell,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Volume2,
  VolumeX,
  Zap,
  Sliders,
  Flame,
  ArrowRight,
  Filter,
  RefreshCw,
  Lock
} from 'lucide-react';

export interface AutomatedAlert {
  id: string;
  timestamp: string;
  metricName: string;
  metricCode: 'p_doom' | 'delta_drift' | 's_sys' | 'g_sri';
  currentValue: number;
  thresholdLimit: number;
  severity: 'CRITICAL' | 'ELEVATED' | 'NOMINAL';
  statutoryMandate: string;
  message: string;
  quarantineTriggered: boolean;
}

export const AlertSystem: React.FC = () => {
  const { liveRiskIndices, thresholdSensitivity, recordAuditEvent } = useGovernance();
  const { addToast } = useToast();

  const [soundEnabled, setSoundEnabled] = useState(false);
  const [alerts, setAlerts] = useState<AutomatedAlert[]>(() => [
    {
      id: 'ALT-SYS-8401',
      timestamp: new Date(Date.now() - 1000 * 60 * 12).toLocaleTimeString(),
      metricName: 'Existential Catastrophe Kernel p(doom)',
      metricCode: 'p_doom',
      currentValue: 0.0125,
      thresholdLimit: 0.0200,
      severity: 'NOMINAL',
      statutoryMandate: 'Protocol SGR-028 / CFE-1.0 §4.2',
      message: 'p(doom) within statutory safety margin. Autonomous containment armed.',
      quarantineTriggered: false
    },
    {
      id: 'ALT-SYS-8402',
      timestamp: new Date(Date.now() - 1000 * 60 * 4).toLocaleTimeString(),
      metricName: 'Semantic Vector Drift Δ_drift',
      metricCode: 'delta_drift',
      currentValue: 0.0435,
      thresholdLimit: 0.0350,
      severity: 'ELEVATED',
      statutoryMandate: 'EU AI Act Article 14 / Fed SR 11-7',
      message: 'Localized Wasserstein-1 drift spike in credit decisioning cluster.',
      quarantineTriggered: true
    }
  ]);

  const lastCheckedRef = useRef<number>(Date.now());

  // Real-time threshold monitoring
  useEffect(() => {
    if (!liveRiskIndices || liveRiskIndices.length === 0) return;

    // Check p(doom)
    const pDoomItem = liveRiskIndices.find((i) => i.id === 'p_doom' || i.id === 'p_doom_kernel');
    if (pDoomItem) {
      const pDoomVal = pDoomItem.currentValue;
      const pDoomThreshold = 0.0200 * (1 / thresholdSensitivity);

      if (pDoomVal >= pDoomThreshold) {
        const alertId = `ALT-P-DOOM-${Date.now()}`;
        const newAlert: AutomatedAlert = {
          id: alertId,
          timestamp: new Date().toLocaleTimeString(),
          metricName: 'Existential Catastrophe Kernel p(doom)',
          metricCode: 'p_doom',
          currentValue: pDoomVal,
          thresholdLimit: pDoomThreshold,
          severity: 'CRITICAL',
          statutoryMandate: 'Protocol SGR-028 / CFE-1.0 §4.2',
          message: `CRITICAL THRESHOLD BREACH: p(doom) reached ${pDoomVal.toFixed(4)} (limit ${pDoomThreshold.toFixed(4)}). Hardware relay interlock armed!`,
          quarantineTriggered: true
        };

        setAlerts((prev) => [newAlert, ...prev.slice(0, 19)]);
        addToast(`CRITICAL ALERT: p(doom) crossed statutory threshold (${pDoomVal.toFixed(4)})!`, 'error');

        void recordAuditEvent({
          eventType: 'USER_INTERVENTION',
          severity: 'CRITICAL',
          targetResource: 'Existential Catastrophe Kernel p(doom)',
          actionSummary: `Automated AlertSystem triggered on p(doom) breach: ${pDoomVal.toFixed(4)}`
        });
      }
    }

    // Check delta_drift
    const driftItem = liveRiskIndices.find((i) => i.id === 'delta_drift');
    if (driftItem) {
      const driftVal = driftItem.currentValue;
      const driftThreshold = 0.0350 * (1 / thresholdSensitivity);

      if (driftVal >= driftThreshold) {
        const alertId = `ALT-DRIFT-${Date.now()}`;
        const newAlert: AutomatedAlert = {
          id: alertId,
          timestamp: new Date().toLocaleTimeString(),
          metricName: 'Embedding Drift Δ_drift',
          metricCode: 'delta_drift',
          currentValue: driftVal,
          thresholdLimit: driftThreshold,
          severity: 'ELEVATED',
          statutoryMandate: 'NIST AI RMF MEASURE 2.6 / ISO 42001',
          message: `Vector drift threshold breach: Δ_drift = ${driftVal.toFixed(4)} (threshold ${driftThreshold.toFixed(4)}). Micro-containment active.`,
          quarantineTriggered: true
        };

        setAlerts((prev) => [newAlert, ...prev.slice(0, 19)]);
        addToast(`ELEVATED RISK: Semantic drift Δ_drift exceeds threshold (${driftVal.toFixed(4)})!`, 'warning');

        void recordAuditEvent({
          eventType: 'USER_INTERVENTION',
          severity: 'ELEVATED',
          targetResource: 'Semantic Drift Metric (delta_drift)',
          actionSummary: `Automated AlertSystem logged vector drift spike: ${driftVal.toFixed(4)}`
        });
      }
    }
  }, [liveRiskIndices, thresholdSensitivity]);

  const handleQuarantine = (alertId: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, quarantineTriggered: true, severity: 'NOMINAL' } : a))
    );
    addToast('Emergency circuit-breaker quarantine engaged for affected cluster.', 'success');
  };

  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900/90 shadow-xl overflow-hidden">
      {/* Header */}
      <div className="p-4 bg-gray-900 border-b border-gray-800 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-100 font-mono flex items-center gap-2">
              Automated Systemic Risk Alert &amp; Tripwire System
              <span className="px-2 py-0.5 rounded text-[10px] bg-red-950 text-red-300 border border-red-800">
                Live Interlock Active
              </span>
            </h3>
            <p className="text-xs text-gray-400">
              Real-time threshold tripwires evaluating p(doom), Δ_drift, and S_sys with automated UI notification dispatch.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-gray-200 transition-colors border border-gray-700"
            title={soundEnabled ? 'Mute Alert Audio' : 'Enable Alert Chime'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <span className="text-xs font-mono text-gray-400">
            Active Alerts: <strong className="text-red-400">{alerts.filter(a => a.severity !== 'NOMINAL').length}</strong>
          </span>
        </div>
      </div>

      {/* Alerts Feed */}
      <div className="p-4 space-y-2.5 max-h-60 overflow-y-auto">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className={`p-3 rounded-lg border text-xs font-mono transition-all flex items-start justify-between gap-3 ${
              alert.severity === 'CRITICAL'
                ? 'bg-red-950/30 border-red-800/80 text-red-200'
                : alert.severity === 'ELEVATED'
                ? 'bg-amber-950/30 border-amber-800/70 text-amber-200'
                : 'bg-gray-950/50 border-gray-800 text-gray-300'
            }`}
          >
            <div className="space-y-1 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                    alert.severity === 'CRITICAL'
                      ? 'bg-red-900/60 text-red-300 border-red-700'
                      : alert.severity === 'ELEVATED'
                      ? 'bg-amber-900/60 text-amber-300 border-amber-700'
                      : 'bg-gray-800 text-gray-300 border-gray-700'
                  }`}
                >
                  {alert.severity}
                </span>
                <span className="font-bold text-gray-200">{alert.metricName}</span>
                <span className="text-[10px] text-gray-500">{alert.timestamp}</span>
              </div>
              <p className="text-xs leading-relaxed">{alert.message}</p>
              <div className="text-[10px] text-gray-400 flex items-center gap-2 pt-0.5">
                <span>Statutory Ref: <strong className="text-gray-300">{alert.statutoryMandate}</strong></span>
                <span>·</span>
                <span>Val: <strong className="text-cyan-300">{alert.currentValue.toFixed(4)}</strong> / Lim: {alert.thresholdLimit.toFixed(4)}</span>
              </div>
            </div>

            {/* Containment Action */}
            {alert.severity !== 'NOMINAL' && !alert.quarantineTriggered && (
              <button
                onClick={() => handleQuarantine(alert.id)}
                className="px-2.5 py-1 bg-red-600 hover:bg-red-500 text-white rounded text-[11px] font-bold font-mono shrink-0 transition-colors shadow-sm"
              >
                Quarantine
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AlertSystem;
