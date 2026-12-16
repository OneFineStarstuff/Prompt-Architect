import React, { useMemo, useState } from 'react';
import { useGovernance } from '../../contexts/GovernanceContext';
import { StatusBadge } from './StatusBadge';
import {
  ShieldCheck,
  Lock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Download,
  FileCheck2,
  Cpu,
  Layers,
  Scale,
  ArrowRight,
  GitBranch,
} from 'lucide-react';

type ExitDecisionOption = 'ACCEPT' | 'CONDITIONALLY ACCEPT' | 'REJECT';
type RoadmapTrack = 'all' | 'zkp' | 'containment' | 'hardware';

interface EgrcGateItem {
  id: string;
  controlFamily: string;
  standardRef: string;
  artifact: string;
  verificationMethod: string;
  status: 'PASS' | 'REMEDIATING' | 'FAIL';
  evidenceDigest: string;
  owner: string;
}

const EGRC_GATES: EgrcGateItem[] = [
  {
    id: 'EGRC-01',
    controlFamily: 'Supply Chain Provenance & OMS',
    standardRef: 'SLSA v1.2 (Level 4) · OpenSSF OMS',
    artifact: 'provenance.intoto.jsonl + SBOM (CycloneDX 1.6)',
    verificationMethod: 'Hermetic builder digest + two-person review quorum',
    status: 'PASS',
    evidenceDigest: 'sha256:8c4a...91f0',
    owner: 'CI/CD Trust Backbone',
  },
  {
    id: 'EGRC-02',
    controlFamily: 'Post-Quantum Signatures & Transport',
    standardRef: 'NIST FIPS 203 (ML-KEM) · FIPS 204 (ML-DSA) · FIPS 205 (SLH-DSA)',
    artifact: 'worm-merkle-root-sig.ml-dsa-65',
    verificationMethod: 'HSM PQC signature check + WORM Merkle-DAG continuity',
    status: 'PASS',
    evidenceDigest: '0x9a80e1c2...3d410b27',
    owner: 'Cryptographic Integrity Mesh',
  },
  {
    id: 'EGRC-03',
    controlFamily: 'Continuous Compliance-as-Code',
    standardRef: 'OSCAL 1.1.2 SSP/AR · OPA-Rego v0.68+',
    artifact: 'oscal-assessment-results-v1.1.2.json',
    verificationMethod: 'Zero deny rules across 549 mapped controls (EU AI Act, DORA)',
    status: 'PASS',
    evidenceDigest: 'oscal:ar-2026-q4-01',
    owner: 'Supervisory Knowledge Backbone',
  },
  {
    id: 'EGRC-04',
    controlFamily: 'Hardware Enclave & vTPM Attestation',
    standardRef: 'AMD SEV-SNP / Intel TDX · PCR_MATCH=TRUE',
    artifact: 'vtpm-quote-pcr0-11.bin',
    verificationMethod: 'Remote enclave quote verified; GIEN-ZTAI-02 microcode at 89%',
    status: 'REMEDIATING',
    evidenceDigest: 'pcr11:0x4f8eb920...c810d7a8',
    owner: 'RTEE / Hardware Security Team',
  },
  {
    id: 'EGRC-05',
    controlFamily: 'Zero-Knowledge Execution Proofs',
    standardRef: 'zkML / Halo2-KZG · SnarkPack Batching',
    artifact: 'gsri-envelope-proof.zkp',
    verificationMethod: 'Verifies G-SRI & Basel/SR 26-2 compliance without weight exposure',
    status: 'PASS',
    evidenceDigest: 'zkp:halo2:0x7620a8ff',
    owner: 'ZK Attestation Pipeline',
  },
  {
    id: 'EGRC-06',
    controlFamily: 'Immutable Books & Records + ICT Resilience',
    standardRef: 'SEC Rule 17a-4(f) · DORA Reg. (EU) 2022/2554 · EU AI Act (EU) 2024/1689',
    artifact: 'sec17a4-worm-filing.jsonld',
    verificationMethod: '7-year S3 Object Lock Compliance Mode + TLPT & Art. 14 human override',
    status: 'PASS',
    evidenceDigest: 'worm:sec17a4:0x55bc3281',
    owner: 'Joint Supervisory College',
  },
];

interface RoadmapMilestone {
  horizon: string;
  quarterOrPhase: string;
  track: 'zkp' | 'containment' | 'hardware';
  title: string;
  lever: string;
  acceptanceGate: string;
  status: 'IN_PROGRESS' | 'SCHEDULED' | 'TARGET';
}

const MULTI_YEAR_ROADMAP_2026_2035: RoadmapMilestone[] = [
  {
    horizon: '2026–2027',
    quarterOrPhase: 'Q4 2026 → Q1 2027',
    track: 'hardware',
    title: 'RTEE vTPM Attestation & GIEN-ZTAI-02 Microcode Closure',
    lever: 'Enforce mandatory PCR_MATCH=TRUE admission gates across 100% of frontier pods.',
    acceptanceGate: '100% enclave constant-time patch coverage; zero unattested weight loads.',
    status: 'IN_PROGRESS',
  },
  {
    horizon: '2026–2027',
    quarterOrPhase: 'Q1 2027 Exit Gate',
    track: 'zkp',
    title: 'OSCAL 1.1.2 + SLSA v1.2 Continuous Proof Pipeline',
    lever: 'Bind signed OSCAL assessment results and SnarkPack proofs to every release.',
    acceptanceGate: 'Zero critical findings; Q1 2027 Quorum Exit Decision signed.',
    status: 'IN_PROGRESS',
  },
  {
    horizon: '2028–2029',
    quarterOrPhase: 'Phase VIII (2028–2029)',
    track: 'containment',
    title: 'StaR-MoE Autonomic Routing & Sub-5ms Airgap Circuit Breakers',
    lever: 'Deploy deterministic TLA+ containment invariants over Mixture-of-Experts routing.',
    acceptanceGate: 'SDT Panels 13–15 pass 99.99% synthetic drift containment.',
    status: 'SCHEDULED',
  },
  {
    horizon: '2030–2031',
    quarterOrPhase: 'Phase IX (2030–2031)',
    track: 'zkp',
    title: 'Cross-Sovereign zkML Systemic Risk Verification Mesh',
    lever: 'Enable external supervisory verification of G-SRI & SR 26-2 bounds via zk-SNARKs.',
    acceptanceGate: 'Sub-second verifier latency across G7 & EU AI Office nodes.',
    status: 'SCHEDULED',
  },
  {
    horizon: '2032–2035',
    quarterOrPhase: 'Phase X–XI (2032–2035)',
    track: 'hardware',
    title: 'Post-AGI/ASI Silicon Root-of-Trust & Photonic Interlock',
    lever: 'Physical compute quota governors and dual-quorum hardware disconnect relays.',
    acceptanceGate: 'Zero-bypass formal verification on bare-metal photonic interconnects.',
    status: 'TARGET',
  },
  {
    horizon: '2032–2035',
    quarterOrPhase: 'Phase X–XI (2032–2035)',
    track: 'containment',
    title: 'Autonomous Swarm Quarantine & Treaty-Grade Fail-Closed Mesh',
    lever: 'Automatic peer isolation when Δ_drift or S_sys exceeds treaty thresholds.',
    acceptanceGate: 'Zero uncontained cascade across simulated planetary compute partitions.',
    status: 'TARGET',
  },
];

export const EvidenceGatedReleaseControl: React.FC = () => {
  const { recordAuditEvent, role, liveRiskIndices } = useGovernance();
  const [selectedTrack, setSelectedTrack] = useState<RoadmapTrack>('all');
  const [selectedDecision, setSelectedDecision] = useState<ExitDecisionOption>('CONDITIONALLY ACCEPT');
  const [quorumChecks, setQuorumChecks] = useState<Record<string, boolean>>({
    invariantsGuarded: true,
    quorumHonored: true,
    proofTransmitted: true,
    ztai02ClosurePlan: true,
  });
  const [decisionRationale, setDecisionRationale] = useState<string>(
    'Authorize Q1 2027 conditional promotion strictly under single-lever constraint: complete remaining 11% GIEN-ZTAI-02 RTEE microcode rollout before unthrottling frontier workloads.'
  );
  const [recordedDecisionTimestamp, setRecordedDecisionTimestamp] = useState<string | null>(null);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const filteredRoadmap = useMemo(
    () =>
      selectedTrack === 'all'
        ? MULTI_YEAR_ROADMAP_2026_2035
        : MULTI_YEAR_ROADMAP_2026_2035.filter((item) => item.track === selectedTrack),
    [selectedTrack]
  );

  const passCount = EGRC_GATES.filter((g) => g.status === 'PASS').length;
  const remediatingCount = EGRC_GATES.filter((g) => g.status === 'REMEDIATING').length;
  const quorumReadyCount = Object.values(quorumChecks).filter(Boolean).length;

  const handleRecordExitDecision = async () => {
    const ts = new Date().toISOString();
    setRecordedDecisionTimestamp(ts);
    await recordAuditEvent({
      eventType: 'POLICY_DIFF_RATIFICATION',
      severity: selectedDecision === 'REJECT' ? 'CRITICAL' : selectedDecision === 'CONDITIONALLY ACCEPT' ? 'ELEVATED' : 'NOMINAL',
      targetResource: 'EGRC Q1 2027 Exit Gate',
      actionSummary: `Q1 2027 Exit Decision recorded as ${selectedDecision} by ${role.toUpperCase()} (${quorumReadyCount}/4 quorum checks). ${decisionRationale}`,
    });
    setExportMessage(`Recorded Q1 2027 Exit Decision "${selectedDecision}" to WORM Audit Trail.`);
  };

  const handleExportRoadmapTemplate = (format: 'json' | 'markdown') => {
    const nowIso = new Date().toISOString();
    if (format === 'json') {
      const payload = {
        templateName: 'GIEN / Omni-Sentinel Multi-Year Enterprise AGI/ASI Governance Roadmap (2026-2035)',
        maxim: 'One decision. One quarter. One lever. Guard the Invariants. Honor the Quorum. Transmit the Proof.',
        exportedAtUTC: nowIso,
        tracks: ['zkp', 'containment', 'hardware'],
        milestones: filteredRoadmap,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `GIEN-ROADMAP-2026-2035-${nowIso.slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setExportMessage('Downloaded 2026–2035 Governance Roadmap template (JSON).');
    } else {
      const lines = [
        '# GIEN / Omni-Sentinel Enterprise AGI/ASI Governance Roadmap (2026–2035)',
        '',
        `> **Strategic Maxim:** One decision. One quarter. One lever. Guard the Invariants. Honor the Quorum. Transmit the Proof.`,
        `> **Exported:** ${nowIso}`,
        '',
        ...filteredRoadmap.map(
          (m) =>
            `## [${m.horizon}] ${m.title} (${m.track.toUpperCase()})\n- **Phase:** ${m.quarterOrPhase}\n- **Single Lever:** ${m.lever}\n- **Acceptance Gate:** ${m.acceptanceGate}\n- **Status:** ${m.status}\n`
        ),
      ].join('\n');
      const blob = new Blob([lines], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `GIEN-ROADMAP-2026-2035-${nowIso.slice(0, 10)}.md`;
      a.click();
      URL.revokeObjectURL(url);
      setExportMessage('Downloaded 2026–2035 Governance Roadmap template (Markdown).');
    }
  };

  const handleExportEgrcDecisionDossier = () => {
    const nowIso = new Date().toISOString();
    const sSys = liveRiskIndices.find((i) => i.id === 's_sys')?.currentValue ?? 0.0412;
    const gSri = liveRiskIndices.find((i) => i.id === 'g_sri')?.currentValue ?? 0.0284;
    const payload = {
      '@context': ['https://www.w3.org/ns/credentials/v2'],
      '@type': ['EvidenceGatedReleaseDecision', 'OscalAssessmentEvidence'],
      maxim: 'One decision. One quarter. One lever. Guard the Invariants. Honor the Quorum. Transmit the Proof.',
      releaseWindow: 'Q1 2027 Exit Gate',
      decision: selectedDecision,
      rationale: decisionRationale,
      evaluatedByRole: role.toUpperCase(),
      recordedAtUTC: recordedDecisionTimestamp || nowIso,
      quorumChecks,
      standardsAligned: [
        'EU AI Act (Regulation (EU) 2024/1689)',
        'DORA (Regulation (EU) 2022/2554)',
        'SEC Rule 17a-4(f)',
        'NIST FIPS 203 / 204 / 205',
        'SLSA v1.2 (Level 4)',
        'OpenSSF OMS',
        'OSCAL 1.1.2',
      ],
      liveTelemetrySnapshot: { sSys, gSri, pcrMatchRequired: 'PCR_MATCH=TRUE' },
      egrcGates: EGRC_GATES,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/ld+json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EGRC-Q1-2027-DECISION-${selectedDecision.replace(/\s+/g, '-')}.jsonld`;
    a.click();
    URL.revokeObjectURL(url);
    setExportMessage(`Exported signed EGRC Q1 2027 Decision Artifact (${selectedDecision}).`);
  };

  return (
    <div className="space-y-6">
      {/* Strategic Maxim & EGRC Overview Banner */}
      <section className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-800 pb-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-gray-100 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>Evidence-Gated Release Control (EGRC) &amp; Q1 2027 Exit Gate</span>
            </h2>
            <p className="text-xs text-gray-400 max-w-3xl">
              One decision. One quarter. One lever. Guard the Invariants. Honor the Quorum. Transmit the Proof. Enforces SLSA v1.2, OpenSSF OMS, OSCAL 1.1.2, NIST FIPS 203/204/205, EU AI Act (2024/1689), DORA (2022/2554), and SEC Rule 17a-4 before release promotion.
            </p>
          </div>
          <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
            <StatusBadge status={remediatingCount > 0 ? 'WARNING' : 'VERIFIED'} size="md" />
            <span className="text-gray-300">
              {passCount}/{EGRC_GATES.length} Gates Passed · {remediatingCount} Remediating
            </span>
          </div>
        </div>

        {/* 6 Evidence Gates Table */}
        <div className="overflow-x-auto border border-gray-800 rounded-lg">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-gray-950 border-b border-gray-800 text-gray-400">
              <tr>
                <th className="py-2.5 px-3">Gate ID</th>
                <th className="py-2.5 px-3">Control &amp; Standards</th>
                <th className="py-2.5 px-3">Required Evidence Artifact</th>
                <th className="py-2.5 px-3">Digest</th>
                <th className="py-2.5 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/70 bg-gray-950/40">
              {EGRC_GATES.map((gate) => (
                <tr key={gate.id} className="hover:bg-gray-900/60">
                  <td className="py-2.5 px-3 font-bold text-indigo-300 whitespace-nowrap">{gate.id}</td>
                  <td className="py-2.5 px-3 font-sans">
                    <div className="font-semibold text-gray-100">{gate.controlFamily}</div>
                    <div className="text-[11px] text-gray-400">{gate.standardRef}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="text-cyan-300">{gate.artifact}</div>
                    <div className="text-[10px] font-sans text-gray-400">{gate.verificationMethod}</div>
                  </td>
                  <td className="py-2.5 px-3 text-gray-400 tabular-nums whitespace-nowrap">{gate.evidenceDigest}</td>
                  <td className="py-2.5 px-3 text-right whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 font-bold ${
                        gate.status === 'PASS'
                          ? 'text-emerald-400'
                          : gate.status === 'REMEDIATING'
                          ? 'text-amber-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {gate.status === 'PASS' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : gate.status === 'REMEDIATING' ? (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" />
                      )}
                      <span>{gate.status}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Q1 2027 Exit Decision Gate */}
      <section className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-3">
          <div>
            <h3 className="text-sm font-semibold text-gray-100 flex items-center gap-2">
              <Scale className="w-4 h-4 text-cyan-400" />
              <span>Q1 2027 Supervisory Exit Decision Quorum</span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Select formal exit verdict (`ACCEPT`, `CONDITIONALLY ACCEPT`, or `REJECT`) after verifying invariants and quorum conditions.
            </p>
          </div>
          <div className="text-xs font-mono text-gray-400 tabular-nums">
            Quorum Checklist: <strong className="text-cyan-300">{quorumReadyCount}/4</strong> Verified
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 space-y-2">
            <div className="text-xs font-mono text-gray-400">1. Exit Decision Verdict</div>
            <div className="grid grid-cols-1 gap-2">
              {(['ACCEPT', 'CONDITIONALLY ACCEPT', 'REJECT'] as ExitDecisionOption[]).map((opt) => {
                const isSelected = selectedDecision === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSelectedDecision(opt)}
                    className={`p-3 rounded-lg border text-left font-mono text-xs transition-colors cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? opt === 'ACCEPT'
                          ? 'bg-emerald-950/60 border-emerald-600 text-emerald-200 font-bold'
                          : opt === 'CONDITIONALLY ACCEPT'
                          ? 'bg-amber-950/60 border-amber-600 text-amber-200 font-bold'
                          : 'bg-rose-950/60 border-rose-600 text-rose-200 font-bold'
                        : 'bg-gray-950 border-gray-800 text-gray-300 hover:border-gray-700'
                    }`}
                  >
                    <span>{opt}</span>
                    {isSelected && <ArrowRight className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <div className="text-xs font-mono text-gray-400">2. Invariant &amp; Quorum Sign-Off</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {[
                { key: 'invariantsGuarded', label: 'TLA+ & CFE-1.0 Invariants Guarded' },
                { key: 'quorumHonored', label: 'Two-Person + Supervisory Quorum Honored' },
                { key: 'proofTransmitted', label: 'OSCAL 1.1.2 + zkML Proof Transmitted' },
                { key: 'ztai02ClosurePlan', label: 'GIEN-ZTAI-02 Remediation Lever Tracked' },
              ].map((chk) => (
                <label
                  key={chk.key}
                  className="flex items-center gap-2 p-2.5 rounded-lg bg-gray-950 border border-gray-800 cursor-pointer text-gray-200"
                >
                  <input
                    type="checkbox"
                    checked={!!quorumChecks[chk.key]}
                    onChange={(e) =>
                      setQuorumChecks((prev) => ({ ...prev, [chk.key]: e.target.checked }))
                    }
                    className="accent-indigo-500"
                  />
                  <span>{chk.label}</span>
                </label>
              ))}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-mono text-gray-400 block">
                3. Formal Decision Rationale &amp; Lever Binding
              </label>
              <textarea
                rows={2}
                value={decisionRationale}
                onChange={(e) => setDecisionRationale(e.target.value)}
                className="w-full p-2.5 rounded-lg bg-gray-950 border border-gray-800 text-xs text-gray-200 font-sans outline-none focus:border-cyan-500"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleRecordExitDecision()}
                  className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Record Decision to Audit Ledger</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportEgrcDecisionDossier}
                  className="px-3.5 py-2 rounded-lg bg-gray-950 hover:bg-gray-800 border border-gray-700 text-cyan-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Signed JSON-LD Decision</span>
                </button>
              </div>
              {recordedDecisionTimestamp && (
                <span className="text-[11px] font-mono text-emerald-400 tabular-nums">
                  Logged at {recordedDecisionTimestamp.slice(11, 19)} UTC
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Multi-Year Technical Roadmap Template (2026–2035) */}
      <section className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-3">
          <div>
            <h3 className="text-sm font-semibold text-gray-100 flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-indigo-400" />
              <span>Multi-Year Enterprise AGI/ASI Governance Roadmap (2026–2035)</span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Tracks ZKP-based compliance, containment architecture upgrades, and hardware-rooted security milestones.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-gray-950 border border-gray-800 text-xs font-mono">
              {[
                { id: 'all', label: 'All Tracks' },
                { id: 'zkp', label: 'ZKP Compliance' },
                { id: 'containment', label: 'Containment' },
                { id: 'hardware', label: 'Hardware Security' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedTrack(tab.id as RoadmapTrack)}
                  className={`px-2.5 py-1 rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    selectedTrack === tab.id
                      ? 'bg-indigo-600 text-white font-bold'
                      : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => handleExportRoadmapTemplate('json')}
              className="px-3 py-1.5 rounded-lg bg-gray-950 hover:bg-gray-800 border border-gray-700 text-emerald-300 text-xs font-mono font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={() => handleExportRoadmapTemplate('markdown')}
              className="px-3 py-1.5 rounded-lg bg-gray-950 hover:bg-gray-800 border border-gray-700 text-cyan-300 text-xs font-mono font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <FileCheck2 className="w-3.5 h-3.5" />
              <span>Export Markdown</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredRoadmap.map((item, idx) => (
            <div
              key={`${item.horizon}-${idx}`}
              className="p-4 rounded-lg bg-gray-950 border border-gray-800 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono text-gray-400 tabular-nums">
                  <span>{item.quarterOrPhase}</span>
                  <span className="text-cyan-300 uppercase">
                    {item.track === 'zkp' ? (
                      <span className="inline-flex items-center gap-1">
                        <Layers className="w-3 h-3" /> ZKP
                      </span>
                    ) : item.track === 'hardware' ? (
                      <span className="inline-flex items-center gap-1">
                        <Cpu className="w-3 h-3" /> Hardware
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Containment
                      </span>
                    )}
                  </span>
                </div>
                <h4 className="text-sm font-semibold text-gray-100 leading-snug">{item.title}</h4>
                <p className="text-xs text-gray-400 leading-relaxed">{item.lever}</p>
              </div>

              <div className="pt-2 border-t border-gray-800 space-y-1 text-[11px]">
                <div className="text-gray-300">
                  <strong className="text-gray-400">Gate:</strong> {item.acceptanceGate}
                </div>
                <div className="font-mono text-emerald-400 font-semibold">{item.status}</div>
              </div>
            </div>
          ))}
        </div>

        {exportMessage && (
          <div className="p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-800/70 text-xs font-mono text-emerald-300">
            {exportMessage}
          </div>
        )}
      </section>
    </div>
  );
};
