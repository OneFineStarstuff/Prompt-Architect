
import React, { useState } from 'react';
import { StatusBadge } from '../components/ui/StatusBadge';
import { systemicRiskIndices } from '../data/mockData';
import { Activity, AlertTriangle, ShieldCheck, LineChart, CircleDot } from 'lucide-react';
import { PDoomScatterplot } from '../components/ui/PDoomScatterplot';
import { PDoomTrendLineChart } from '../components/ui/PDoomTrendLineChart';
import { RiskForecaster } from '../components/ui/RiskForecaster';
import { useToast } from '../components/ui/Toast';
import { AudibleAlertSystem } from '../components/ui/AudibleAlertSystem';
import { BusinessUnitThresholdConfig } from '../components/ui/BusinessUnitThresholdConfig';
import { GlobalStatusOverview } from '../components/ui/GlobalStatusOverview';
import { SystemicIndexTrendChart } from '../components/ui/SystemicIndexTrendChart';
import { SystemicThresholdAlertSystem } from '../components/ui/SystemicThresholdAlertSystem';
import { D3SystemicIndexChart } from '../components/ui/D3SystemicIndexChart';
import { PromptDriftAlertSystem } from '../components/ui/PromptDriftAlertSystem';
import { AlertHistory } from '../components/ui/AlertHistory';
import { WebSocketTelemetryMonitor } from '../components/ui/WebSocketTelemetryMonitor';

export const SystemicRiskTelemetry: React.FC = () => {
  const { addToast } = useToast();
  const [timelineView, setTimelineView] = useState<'line-trend' | 'event-scatter'>('line-trend');
  const pDoomMetric = systemicRiskIndices.find(idx => idx.name === 'p(doom)')?.value ?? 0.0114;

  const handleTriggerContainment = () => {
    addToast('CRITICAL ALERT: Systemic risk threshold exceeded. Auto-containment triggered on node ASA-12.', 'error');
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, shiftKey: true }));
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100 font-sans tracking-tight">Systemic Risk Telemetry</h1>
        <p className="text-sm text-slate-400 mt-1">Real-time indices, predictive forecasting, and continuous evaluation bounds</p>
      </div>

      {/* Real-Time S_sys and G-SRI Governance Tolerance Visual Alert System */}
      <SystemicThresholdAlertSystem onContainmentTriggered={handleTriggerContainment} />

      {/* Live WebSocket Supervisory Node Telemetry Stream Monitor */}
      <WebSocketTelemetryMonitor />

      {/* Automated Visual Warning System for Prompt Drift (Δ_drift > 5% Threshold) */}
      <PromptDriftAlertSystem />

      {/* Audible Alert System using Web Speech API */}
      <AudibleAlertSystem 
        currentPDoom={Number(pDoomMetric)} 
        criticalThreshold={0.040} 
        onContainmentTriggered={handleTriggerContainment} 
      />

      {/* Business Unit Custom p(doom) Thresholds & Audible Alarm Configuration Panel */}
      <BusinessUnitThresholdConfig />

      {/* D3.js 30-Day Historical Trend Charts for G-SRI and S_sys Indices */}
      <D3SystemicIndexChart />

      {/* Global Status Overview (Real-Time S_sys and G-SRI Charts) */}
      <GlobalStatusOverview />

      {/* Recharts Data Visualization: S_sys and G-SRI Trends vs Historical Prompt Performance */}
      <SystemicIndexTrendChart />

      {/* Interactive D3.js Historical Trend Line Chart for p(doom) & p(doom)_kernel */}
      <div className="space-y-4">
        <PDoomTrendLineChart />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Real-Time Scatterplot Event Feed */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div>
              <h2 className="text-slate-100 font-semibold text-lg flex items-center gap-2">
                <Activity className="w-5 h-5 text-cyan-400" /> Real-Time Telemetry Event Scatterplot
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Stochastic micro-event distribution with Web Speech API threshold voice warnings
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-mono text-slate-400 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
              <CircleDot className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
              <span>Streaming Event Ingress</span>
            </div>
          </div>
          <div className="h-[400px] border border-slate-800 rounded-lg overflow-hidden bg-slate-950">
            <PDoomScatterplot />
          </div>
        </div>

        {/* EWI */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h2 className="text-slate-100 font-semibold text-lg mb-4 flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-amber-400" /> Early Warning Indicators</h2>
          <div className="space-y-3">
            <div className="bg-amber-500/10 border border-amber-500/30 p-3 rounded-lg">
              <div className="flex justify-between items-start mb-1">
                <span className="text-xs font-bold text-amber-400">EWI-001</span>
                <StatusBadge status="AMBER" size="sm" />
              </div>
              <div className="text-sm text-slate-200">RTEE Attestation Density Below Threshold</div>
            </div>
            <div className="bg-amber-500/10 border border-amber-500/30 p-3 rounded-lg">
              <div className="flex justify-between items-start mb-1">
                <span className="text-xs font-bold text-amber-400">EWI-002</span>
                <StatusBadge status="AMBER" size="sm" />
              </div>
              <div className="text-sm text-slate-200">S_sys Sustained Above 0.800 for {'>'}4h</div>
            </div>
            <div className="bg-amber-500/10 border border-amber-500/30 p-3 rounded-lg">
              <div className="flex justify-between items-start mb-1">
                <span className="text-xs font-bold text-amber-400">EWI-003</span>
                <StatusBadge status="AMBER" size="sm" />
              </div>
              <div className="text-sm text-slate-200">GIEN-ZTAI-02 Remediation Lag</div>
            </div>
            <div className="bg-emerald-500/5 border border-emerald-500/20 p-3 rounded-lg opacity-60">
              <div className="flex justify-between items-start mb-1">
                <span className="text-xs font-bold text-emerald-500">EWI-004</span>
                <StatusBadge status="GREEN" size="sm" />
              </div>
              <div className="text-sm text-slate-400 line-through">zkML Proving Latency Spike (P99 {'>'} 2.1s)</div>
            </div>
          </div>
        </div>
      </div>

      {/* Predictive Modeling */}
      <RiskForecaster onTriggerContainment={handleTriggerContainment} />

      {/* Index Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950 border-b border-slate-800 text-xs uppercase font-bold text-slate-500">
              <tr>
                <th className="px-6 py-4">Index Name</th>
                <th className="px-6 py-4">Current Value</th>
                <th className="px-6 py-4">24h Change</th>
                <th className="px-6 py-4">Threshold</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Epoch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {systemicRiskIndices.map(idx => (
                <tr key={idx.name} className="hover:bg-slate-800/20">
                  <td className="px-6 py-3 font-semibold text-slate-200">{idx.name}</td>
                  <td className="px-6 py-3 font-mono text-cyan-400">{idx.value}</td>
                  <td className={`px-6 py-3 font-mono ${String(idx.change).startsWith('+') && idx.status !== 'NOMINAL' ? 'text-amber-400' : 'text-emerald-400'}`}>{idx.change}</td>
                  <td className="px-6 py-3 font-mono text-xs">{idx.threshold}</td>
                  <td className="px-6 py-3"><StatusBadge status={idx.status} size="sm" /></td>
                  <td className="px-6 py-3 font-mono text-xs text-slate-500">2026-09-02</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Compute Governance */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="text-slate-100 font-semibold text-lg mb-4">Compute Governance Allocation</h2>
        <div className="flex gap-4 items-center">
          <div className="flex-1 h-8 rounded-full overflow-hidden flex border border-slate-700">
            <div className="bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold font-mono" style={{ width: '68%' }}>BASELINE (68%)</div>
            <div className="bg-amber-500/20 text-amber-400 flex items-center justify-center text-xs font-bold font-mono" style={{ width: '32%' }}>ELEVATED (32%)</div>
          </div>
        </div>
        <div className="mt-4 text-xs text-slate-500 font-mono">
          [SYS-LOG] 2026-09-02T03:14:12Z - Auto-scaled ELEVATED mode +12% across EU-WEST and APAC-SOUTH due to DRILL-047 activation.
        </div>
      </div>

      {/* Systemic Risk Alert History & CSV Audit Exporter */}
      <AlertHistory />
    </div>
  );
};
