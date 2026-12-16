import React, { useState } from 'react';
import {
  STACK_COMPONENTS_SENTINEL,
  MESH_NODES_OMNI,
  INFINITY_PILLARS,
  SUPERVISORY_TRANSMISSION_STEPS,
  CONTROL_DOMAINS
} from '../data/gienData';
import { StatusBadge } from '../components/common/StatusBadge';
import { ProgressBar } from '../components/common/ProgressBar';
import { NodeGraph } from '../components/common/NodeGraph';
import { TimelineVisualization } from '../components/common/TimelineVisualization';
import { DetailDrawer } from '../components/common/DetailDrawer';
import { GovernanceHierarchy } from '../components/common/GovernanceHierarchy';
import { EvidenceGatedReleaseControl } from '../components/common/EvidenceGatedReleaseControl';
import { useGovernance } from '../contexts/GovernanceContext';
import { ControlDomain } from '../types/gien';
import {
  Layers,
  Cpu,
  Globe2,
  Clock,
  ShieldCheck,
  Lock,
  Zap,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Sliders,
  Sparkles,
  Network
} from 'lucide-react';

export const GovernanceStacksPage: React.FC = () => {
  const { computeMode, setComputeMode } = useGovernance();
  const [activeStackTab, setActiveStackTab] = useState<'sentinel' | 'omni' | 'control-plane' | 'hierarchy' | 'egrc'>('sentinel');
  const [selectedDomain, setSelectedDomain] = useState<ControlDomain | null>(null);

  const slaExceptions = [
    {
      id: 'SLA-EX-001',
      time: '04:12 UTC',
      severity: 'LOW',
      trigger: 'Transient RPC Latency on Tokyo BoJ node (> 90ms)',
      status: 'RESOLVED (AUTO-ROUTED)'
    },
    {
      id: 'SLA-EX-002',
      time: '07:44 UTC',
      severity: 'MEDIUM',
      trigger: 'SnarkPack Prover Worker 04 memory quota spike (91%)',
      status: 'RESOLVED (SCALED)'
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* PAGE HEADER & TAB SELECTOR */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-gray-100 flex items-center gap-2.5">
            <Layers className="w-5 h-5 text-indigo-400" />
            <span>Planetary Governance Stacks Architecture</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Real-time status for Sentinel v2.4, Omni-Sentinel v4.0, and the Unified Supervisory Control Plane v3.0.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-1.5 p-1 bg-gray-900 rounded-lg border border-gray-800 text-xs font-mono">
          <button
            onClick={() => setActiveStackTab('sentinel')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors ${
              activeStackTab === 'sentinel'
                ? 'bg-indigo-600 text-white font-bold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Sentinel Stack v2.4</span>
          </button>
          <button
            onClick={() => setActiveStackTab('omni')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors ${
              activeStackTab === 'omni'
                ? 'bg-indigo-600 text-white font-bold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Globe2 className="w-3.5 h-3.5" />
            <span>Omni-Sentinel Mesh v4.0</span>
          </button>
          <button
            onClick={() => setActiveStackTab('control-plane')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors ${
              activeStackTab === 'control-plane'
                ? 'bg-indigo-600 text-white font-bold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Supervisory Plane v3.0</span>
          </button>
          <button
            onClick={() => setActiveStackTab('hierarchy')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors ${
              activeStackTab === 'hierarchy'
                ? 'bg-cyan-600 text-white font-bold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Network className="w-3.5 h-3.5 text-cyan-300" />
            <span>Governance Hierarchy (D3.js)</span>
          </button>
          <button
            onClick={() => setActiveStackTab('egrc')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeStackTab === 'egrc'
                ? 'bg-emerald-600 text-white font-bold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>EGRC &amp; Q1 2027 Gate</span>
          </button>
        </div>
      </div>

      {/* PANEL A: SENTINEL AI GOVERNANCE STACK v2.4 */}
      {activeStackTab === 'sentinel' && (
        <section className="space-y-6 animate-in fade-in">
          {/* Header Overview Card */}
          <div className="p-5 rounded-xl bg-gray-900 border border-gray-800 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <span className="text-xs font-mono text-gray-400 block">Sentinel Operational Status</span>
              <div className="flex items-center gap-2 mt-1">
                <StatusBadge status="ACTIVE" size="md" />
                <span className="text-xs font-mono text-emerald-400">v2.4.1 Production</span>
              </div>
              <span className="text-[11px] text-gray-400 mt-1 block">Hardware TEE microcode locked</span>
            </div>

            <div>
              <span className="text-xs font-mono text-gray-400 block">Verification Key Migration</span>
              <div className="mt-1">
                <ProgressBar value={98.4} label="vkFMv2 → vkFMv3" color="#38BDF8" height="sm" />
              </div>
              <span className="text-[10px] font-mono text-sky-400 block mt-1">98.4% provers migrated to Halo2-KZG</span>
            </div>

            <div>
              <span className="text-xs font-mono text-gray-400 block">Guardian Attestation Status</span>
              <span className="text-sm font-bold font-mono text-cyan-300 block mt-1">SGR-030-CFE-XII ALIGNED</span>
              <span className="text-[11px] text-gray-400 block mt-0.5">100% cryptographic invariants verified</span>
            </div>

            <div>
              <span className="text-xs font-mono text-gray-400 block">Emergency Safeguard Circuit</span>
              <div className="flex items-center gap-2 mt-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-mono text-emerald-400 font-bold">ARMED (8.4 ms trip)</span>
              </div>
              <span className="text-[10px] font-mono text-gray-400 truncate block mt-0.5" title="0x9b4a1f88c3e07d21...">
                HSM: 0x9b4a1f88...
              </span>
            </div>
          </div>

          {/* 12 Sub-Components Grid */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono uppercase tracking-wider text-gray-400">
                Sentinel v2.4 Runtime Components (12/12 Verified)
              </h3>
              <span className="text-xs font-mono text-emerald-400">Heartbeat Frequency: 1.0 Hz</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {STACK_COMPONENTS_SENTINEL.map((comp) => (
                <div
                  key={comp.id}
                  className="p-3.5 rounded-lg bg-gray-900 border border-gray-800 hover:border-gray-700 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs font-bold text-gray-200">{comp.name}</span>
                      <StatusBadge status={comp.status} size="sm" />
                    </div>
                    <p className="text-[11px] text-gray-400 leading-snug">{comp.notes}</p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-gray-800/80 flex items-center justify-between text-[10px] font-mono text-gray-400">
                    <span className="text-indigo-300 font-semibold">{comp.version}</span>
                    <span>{comp.lastHeartbeat.split(' ')[1]} UTC</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* PANEL B: OMNI-SENTINEL GOVERNANCE MESH v4.0 */}
      {activeStackTab === 'omni' && (
        <section className="space-y-6 animate-in fade-in">
          {/* Top Mesh Stats Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
              <span className="text-xs font-mono text-gray-400 block">Total Active Mesh Nodes</span>
              <span className="text-2xl font-bold font-mono text-gray-100 mt-1 block">12 / 12 Nodes</span>
              <span className="text-[11px] text-emerald-400 mt-0.5 block">100% Healthy (Zero Partitioning)</span>
            </div>

            <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
              <span className="text-xs font-mono text-gray-400 block">Global Mesh Coherence</span>
              <span className="text-2xl font-bold font-mono text-emerald-400 mt-1 block">99.989%</span>
              <span className="text-[11px] text-gray-400 mt-0.5 block">Cross-Node BFT State Consensus</span>
            </div>

            <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
              <span className="text-xs font-mono text-gray-400 block">Active Anomaly Detections</span>
              <span className="text-2xl font-bold font-mono text-cyan-300 mt-1 block">0 Anomalies</span>
              <span className="text-[11px] text-gray-400 mt-0.5 block">Sub-second threat isolation active</span>
            </div>

            <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
              <span className="text-xs font-mono text-gray-400 block">Aggregate Throughput</span>
              <span className="text-2xl font-bold font-mono text-indigo-300 mt-1 block">232,000 TPS</span>
              <span className="text-[11px] text-gray-400 mt-0.5 block">Encrypted via ML-KEM-1024</span>
            </div>
          </div>

          {/* SVG Mesh Topology Visualizer */}
          <NodeGraph nodes={MESH_NODES_OMNI} />

          {/* Seven Infinity Pillars Readiness Grid */}
          <div className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <div>
                <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-violet-400" />
                  <span>The Seven Infinity Pillars of Algorithmic Safety</span>
                </h3>
                <p className="text-[11px] text-gray-400">
                  Architectural prerequisites certifying readiness under regulatory specification SGR-030-CFE-2026-10-01-XII.
                </p>
              </div>
              <StatusBadge status="VERIFIED" size="sm" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {INFINITY_PILLARS.map((pillar) => (
                <div
                  key={pillar.number}
                  className="p-3.5 rounded-lg bg-gray-950 border border-gray-800 text-xs space-y-2 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-indigo-400">Pillar {pillar.number}</span>
                      <StatusBadge status={pillar.status} size="sm" />
                    </div>
                    <h5 className="font-semibold text-gray-100 mt-1">{pillar.name}</h5>
                    <p className="text-[11px] text-gray-400 mt-1 leading-snug">{pillar.description}</p>
                  </div>

                  <div className="pt-2 border-t border-gray-800 font-mono text-[10px] space-y-1">
                    <ProgressBar
                      value={pillar.readinessScore}
                      label="Readiness Score"
                      height="sm"
                      color="#8B5CF6"
                    />
                    <div className="text-gray-400 mt-1">Prereqs: {pillar.prerequisites.join(' · ')}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* PANEL C: UNIFIED SUPERVISORY CONTROL PLANE v3.0 */}
      {activeStackTab === 'control-plane' && (
        <section className="space-y-6 animate-in fade-in">
          {/* Daily Supervisory Cycle Timeline */}
          <TimelineVisualization
            steps={SUPERVISORY_TRANSMISSION_STEPS}
            currentPhase="CYCLE ACTIVE [T+14h]"
          />

          {/* Dynamic Compute Allocation Toggle */}
          <div className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-3">
              <div>
                <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
                  Dynamic Compute-Governance Allocation Regime
                </h3>
                <p className="text-xs text-gray-400">
                  Dynamically balances cluster hardware between transaction throughput and governor inspection sampling.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setComputeMode('BASELINE')}
                  className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold transition-colors ${
                    computeMode === 'BASELINE'
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                      : 'bg-gray-800 text-gray-400 hover:text-gray-200'
                  }`}
                >
                  BASELINE MODE (94.2%)
                </button>
                <button
                  onClick={() => setComputeMode('ELEVATED')}
                  className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold transition-colors ${
                    computeMode === 'ELEVATED'
                      ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                      : 'bg-gray-800 text-gray-400 hover:text-gray-200'
                  }`}
                >
                  ELEVATED MODE (10,000 Hz)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
              <div className="p-3.5 rounded-lg bg-gray-950 border border-gray-800 space-y-2">
                <span className="text-emerald-400 font-bold block">BASELINE Mode Specification:</span>
                <p className="text-[11px] text-gray-300 leading-relaxed">
                  Engaged when S_sys ≤ 0.0800 and G-SRI ≤ 0.0600. Prover sampling at 100 Hz. Allocates 94.2% compute to financial transactions, 5.8% to background zkML provers.
                </p>
                <ProgressBar value={94.2} label="Compute Allocated to Serving" color="#10B981" height="sm" />
              </div>

              <div className="p-3.5 rounded-lg bg-gray-950 border border-gray-800 space-y-2">
                <span className="text-amber-400 font-bold block">ELEVATED Mode Specification:</span>
                <p className="text-[11px] text-gray-300 leading-relaxed">
                  Automatically activated if S_sys &gt; 0.0800, Δ_drift &gt; 3.0%, or under supervisory college directive. 100% full-trace zkML inference verification at 10,000 Hz.
                </p>
                <ProgressBar value={52.0} label="Compute Allocated to Prover Gating" color="#F59E0B" height="sm" />
              </div>
            </div>
          </div>

          {/* SLA Exception Log */}
          <div className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-gray-800 pb-2">
              <span className="font-bold text-gray-200 uppercase">
                SLA Exception Log (24h Evaluation Window)
              </span>
              <span className="text-[11px] text-gray-400">Total Exceptions: 2 (100% Auto-Mitigated)</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-gray-800 text-gray-400 text-[11px]">
                    <th className="py-2 px-3">Exception ID</th>
                    <th className="py-2 px-3">Time (UTC)</th>
                    <th className="py-2 px-3">Severity</th>
                    <th className="py-2 px-3">Trigger Description</th>
                    <th className="py-2 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/60 text-gray-300">
                  {slaExceptions.map((ex) => (
                    <tr key={ex.id} className="hover:bg-gray-850">
                      <td className="py-2.5 px-3 font-bold text-indigo-400">{ex.id}</td>
                      <td className="py-2.5 px-3 text-gray-400">{ex.time}</td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded text-[10px] bg-gray-800 text-gray-200">
                          {ex.severity}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-gray-200">{ex.trigger}</td>
                      <td className="py-2.5 px-3 text-right text-emerald-400 font-bold">
                        {ex.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* PANEL D: D3.JS GOVERNANCE HIERARCHY FORCE-DIRECTED GRAPH */}
      {activeStackTab === 'hierarchy' && (
        <section className="space-y-6 animate-in fade-in">
          <GovernanceHierarchy />
        </section>
      )}

      {/* PANEL E: EVIDENCE-GATED RELEASE CONTROL (EGRC), 2026-2035 ROADMAP & Q1 2027 EXIT GATE */}
      {activeStackTab === 'egrc' && (
        <section className="space-y-6 animate-in fade-in">
          <EvidenceGatedReleaseControl />
        </section>
      )}

      {/* GIEN CONTROL DOMAINS 01–10 STATUS GRID (10-CELL GRID) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-mono uppercase tracking-wider text-gray-400">
            GIEN Control Domains 01–10 Status Grid
          </h2>
          <span className="text-xs font-mono text-gray-400">Click any card to inspect domain sub-controls</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3.5">
          {CONTROL_DOMAINS.map((domain) => (
            <div
              key={domain.id}
              onClick={() => setSelectedDomain(domain)}
              className="p-3.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-indigo-600/60 hover:bg-gray-850 cursor-pointer transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono font-bold text-indigo-400 text-xs">{domain.id}</span>
                  <StatusBadge status={domain.status} size="sm" />
                </div>
                <h4 className="text-xs font-semibold text-gray-100 line-clamp-2 leading-snug">
                  {domain.name}
                </h4>
                <div className="text-xl font-bold font-mono text-emerald-400 mt-2">
                  {domain.complianceScore}%
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-gray-800 text-[10px] font-mono text-gray-400 flex items-center justify-between">
                <span>{domain.activeControlsCount} Controls</span>
                <span className={domain.openFindingsCount > 0 ? 'text-amber-400 font-bold' : 'text-gray-400'}>
                  {domain.openFindingsCount} Findings
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* DETAIL DRAWER FOR SELECTED CONTROL DOMAIN */}
      <DetailDrawer
        isOpen={selectedDomain !== null}
        onClose={() => setSelectedDomain(null)}
        title={selectedDomain ? `${selectedDomain.id}: ${selectedDomain.name}` : ''}
        subtitle={`Lead Architect: ${selectedDomain?.leadArchitect}`}
        badge={selectedDomain && <StatusBadge status={selectedDomain.status} size="sm" />}
      >
        {selectedDomain && (
          <div className="space-y-6 text-xs font-sans text-gray-200">
            <p className="text-xs text-gray-300 leading-relaxed p-3 rounded-lg bg-gray-950 border border-gray-800">
              {selectedDomain.shortDescription}
            </p>

            <div className="grid grid-cols-3 gap-3 p-3 rounded-lg bg-gray-950 border border-gray-800 font-mono text-center">
              <div>
                <span className="text-[10px] text-gray-400 block">Compliance</span>
                <span className="text-base font-bold text-emerald-400">{selectedDomain.complianceScore}%</span>
              </div>
              <div>
                <span className="text-[10px] text-gray-400 block">Active Controls</span>
                <span className="text-base font-bold text-gray-100">{selectedDomain.activeControlsCount}</span>
              </div>
              <div>
                <span className="text-[10px] text-gray-400 block">Open Findings</span>
                <span className="text-base font-bold text-amber-400">{selectedDomain.openFindingsCount}</span>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-gray-400 block font-mono uppercase text-xs">
                Key Cryptographic & Safety Primitives
              </span>
              <div className="flex flex-wrap gap-1.5">
                {selectedDomain.keyPrimitives.map((prim, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-mono text-xs"
                  >
                    {prim}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <span className="text-gray-400 block font-mono uppercase text-xs">
                Sub-Controls ({selectedDomain.subControls.length})
              </span>
              <div className="space-y-2">
                {selectedDomain.subControls.map((sc) => (
                  <div key={sc.id} className="p-3 rounded-lg bg-gray-950 border border-gray-800 space-y-1">
                    <div className="flex items-center justify-between font-mono">
                      <span className="font-bold text-indigo-300">{sc.id}: {sc.title}</span>
                      <span className="text-[10px] text-gray-400">{sc.oscalControlId}</span>
                    </div>
                    <p className="text-[11px] text-gray-400 leading-snug">{sc.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
};
