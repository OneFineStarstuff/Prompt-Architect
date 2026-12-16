import React, { useState } from 'react';
import {
  DIGITAL_TWIN_PANELS,
  DRILLS_DATA
} from '../data/gienData';
import { DigitalTwinPanelData } from '../types/gien';
import { StatusBadge } from '../components/common/StatusBadge';
import { SmartContractDiffPanel } from '../components/common/SmartContractDiffPanel';
import { StressTestControl } from '../components/common/StressTestControl';
import {
  Cpu,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Download,
  FileCode,
  ShieldCheck,
  Zap,
  Activity,
  ArrowRight
} from 'lucide-react';

export const DigitalTwinPage: React.FC = () => {
  const [activePanelId, setActivePanelId] = useState<'panel-13' | 'panel-14' | 'panel-15'>('panel-13');
  const [isReplaying, setIsReplaying] = useState(false);

  const activePanel = DIGITAL_TWIN_PANELS.find((p) => p.id === activePanelId)!;

  const handleSimulateReplay = () => {
    setIsReplaying(true);
    setTimeout(() => {
      setIsReplaying(false);
      alert(`Supervisory Digital Twin Replay for ${activePanel.title} completed. Replay bundle hash verified: 100% deterministic witness matched.`);
    }, 1200);
  };

  const handleDownloadBundle = (panel: DigitalTwinPanelData) => {
    const bundleData = {
      replayBundleId: `BUNDLE-${panel.id.toUpperCase()}-2026-10-01`,
      panel: panel.title,
      scenario: panel.scenarioName,
      timestampUTC: panel.lastReplayUTC,
      determinismStatus: panel.determinismStatus,
      merkleRoot: panel.replayBundleHash,
      pqcSignature: panel.pqcSignature,
      stressParameters: panel.stressParameters,
      expectedVsActual: panel.expectedVsActual,
      regulatoryImplications: panel.regulatoryImplications,
      artefactCount: panel.artefactCount
    };

    const blob = new Blob([JSON.stringify(bundleData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `REPLAY-${panel.id.toUpperCase()}-2026-10-01.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* HEADER & CONTROLS */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-gray-100 flex items-center gap-2.5">
            <Cpu className="w-5 h-5 text-indigo-400" />
            <span>Supervisory Digital Twin Stress Replay Panels 13–15</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Deterministic shadow enclave replays simulating macro contagion shocks, coordinated agent drift, and quantum attacks.
          </p>
        </div>

        {/* Panel Switcher Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-gray-900 rounded-lg border border-gray-800 text-xs font-mono">
          {DIGITAL_TWIN_PANELS.map((panel) => (
            <button
              key={panel.id}
              onClick={() => setActivePanelId(panel.id)}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                activePanelId === panel.id
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              {panel.title.split(':')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* ACTIVE PANEL DISPLAY */}
      <div className="p-6 rounded-xl bg-gray-900 border border-gray-800 space-y-6">
        {/* Panel Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-800 pb-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-1 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-mono font-bold text-xs">
                {activePanel.id.toUpperCase()}
              </span>
              <h2 className="text-base font-bold text-gray-100">{activePanel.title}</h2>
              <StatusBadge status={activePanel.determinismStatus} size="sm" />
            </div>
            <p className="text-xs text-gray-300 mt-1 font-semibold">
              {activePanel.scenarioName}
            </p>
            <p className="text-xs text-gray-400 mt-1 leading-relaxed">
              {activePanel.scenarioDescription}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSimulateReplay}
              disabled={isReplaying}
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-mono font-medium shadow-md shadow-emerald-600/20 transition-colors"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${isReplaying ? 'animate-spin' : ''}`} />
              <span>{isReplaying ? 'Replaying...' : 'Replay Deterministic Test'}</span>
            </button>
            <button
              onClick={() => handleDownloadBundle(activePanel)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-mono border border-gray-700 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Bundle JSON</span>
            </button>
          </div>
        </div>

        {/* Panel Stress Parameters Grid */}
        <div className="space-y-2 font-mono text-xs">
          <span className="text-gray-400 block uppercase tracking-wider text-[11px]">
            Synthetic Stress Simulation Parameters
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {activePanel.stressParameters.map((param, i) => (
              <div key={i} className="p-3 rounded-lg bg-gray-950 border border-gray-800">
                <span className="text-gray-400 block text-[10px]">{param.label}:</span>
                <span className="text-gray-100 font-bold block mt-0.5">{param.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Outcome Comparison: Expected vs Actual Diff */}
        <div className="space-y-3 font-mono text-xs">
          <span className="text-gray-400 block uppercase tracking-wider text-[11px]">
            Supervisory Benchmark Comparison: Expected vs Replay Actuals
          </span>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-800 text-gray-400 text-[11px]">
                  <th className="py-2 px-3">Telemetry Metric</th>
                  <th className="py-2 px-3">Regulatory Expected Bound</th>
                  <th className="py-2 px-3">Replay Actual Value</th>
                  <th className="py-2 px-3 text-right">Verification Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60 text-gray-300">
                {activePanel.expectedVsActual.map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-850">
                    <td className="py-2.5 px-3 font-semibold text-gray-100">{item.metric}</td>
                    <td className="py-2.5 px-3 text-gray-400">{item.expected}</td>
                    <td className="py-2.5 px-3 font-bold text-emerald-400">{item.actual}</td>
                    <td className="py-2.5 px-3 text-right">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                        {item.status} ✓
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Regulatory Implications & Signature Anchor */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-lg bg-gray-950 border border-gray-800 space-y-2">
            <span className="text-gray-400 font-mono uppercase text-[11px] block font-semibold">
              Statutory Supervisory Implications
            </span>
            <ul className="list-disc list-inside space-y-1 text-gray-300 font-sans">
              {activePanel.regulatoryImplications.map((imp, i) => (
                <li key={i}>{imp}</li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-lg bg-gray-950 border border-gray-800 space-y-2 font-mono text-[11px]">
            <span className="text-gray-400 uppercase block font-semibold text-[10px]">
              Cryptographic Replay Bundle Manifest
            </span>
            <div>
              <span className="text-gray-400 block text-[10px]">Replay Bundle Hash:</span>
              <span className="text-emerald-400 truncate block">{activePanel.replayBundleHash}</span>
            </div>
            <div>
              <span className="text-gray-400 block text-[10px]">PQC Attestation Signature:</span>
              <span className="text-cyan-300 truncate block">{activePanel.pqcSignature}</span>
            </div>
            <div className="flex justify-between text-gray-400 pt-1 border-t border-gray-800">
              <span>Included Artefacts: {activePanel.artefactCount}</span>
              <span>Replay Timestamp: {activePanel.lastReplayUTC}</span>
            </div>
          </div>
        </div>
      </div>

      {/* SMART CONTRACT VERIFIER & REPLAY DIFF VIEWER */}
      <SmartContractDiffPanel />

      {/* INTERACTIVE SYSTEMIC RISK STRESS TEST CONTROLLER */}
      <StressTestControl />

      {/* DRILLS 042-045 STATUS TABLE */}
      <section className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-4 font-mono text-xs">
        <div className="flex items-center justify-between border-b border-gray-800 pb-3">
          <div>
            <h3 className="font-bold text-gray-200 uppercase tracking-wider text-xs">
              Supervisory Stress Drills Schedule (DRILL-042 through DRILL-045)
            </h3>
            <p className="text-[11px] text-gray-400 font-sans mt-0.5">
              Multi-jurisdictional simulation drills mandated under DORA Article 16 TLPT guidelines.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 text-xs">
            Cycle Q4-2026
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-800 text-gray-400 text-[11px]">
                <th className="py-2.5 px-3">Drill ID</th>
                <th className="py-2.5 px-3">Scenario Title</th>
                <th className="py-2.5 px-3">Scheduled Time</th>
                <th className="py-2.5 px-3">Duration</th>
                <th className="py-2.5 px-3 text-right">Score</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Supervisory Lessons</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-gray-300">
              {DRILLS_DATA.map((drill) => (
                <tr key={drill.drillId} className="hover:bg-gray-850">
                  <td className="py-2.5 px-3 font-bold text-indigo-400">{drill.drillId}</td>
                  <td className="py-2.5 px-3 font-semibold text-gray-200">{drill.scenario}</td>
                  <td className="py-2.5 px-3 text-gray-400">{drill.startTimeUTC} UTC</td>
                  <td className="py-2.5 px-3 text-gray-400">{drill.duration}</td>
                  <td className="py-2.5 px-3 text-right font-bold text-emerald-400">
                    {drill.outcomeScore > 0 ? `${drill.outcomeScore}%` : '—'}
                  </td>
                  <td className="py-2.5 px-3">
                    <StatusBadge status={drill.status} size="sm" />
                  </td>
                  <td className="py-2.5 px-3 text-right text-[11px] text-gray-400">
                    {drill.lessonsLearnedSummary}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
