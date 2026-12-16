import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { StatusBadge } from './StatusBadge';
import {
  Calendar,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Compass,
  FileCheck2,
  CheckCircle2,
  ArrowRight,
  Lock,
  Sparkles,
  Filter
} from 'lucide-react';

export type TimelineCategory = 'REGULATORY_DEADLINE' | 'AUDIT_WINDOW' | 'EPOCH_TRANSITION';

export interface DashboardTimelineEvent {
  id: string;
  category: TimelineCategory;
  title: string;
  subtitle: string;
  timestampUTC: string;
  countdownLabel: string;
  status: 'IMMINENT' | 'ACTIVE' | 'SCHEDULED' | 'LONG_HORIZON';
  severity: 'CRITICAL' | 'ELEVATED' | 'NOMINAL' | 'TREATY_GRADE';
  phase: string;
  frameworks: string[];
  invariants: string[];
  deliverables: string[];
  oscalArtifactRef: string;
  routeLink: string;
  routeLabel: string;
  readinessPercent: number;
}

const INITIAL_TIMELINE_EVENTS: DashboardTimelineEvent[] = [
  {
    id: 'EVT-SGR028-CLOSE',
    category: 'AUDIT_WINDOW',
    title: 'Daily SGR-028 Cycle Closure & WORM Merkle-DAG Seal',
    subtitle: '24-hour evaluation window finalization and cross-jurisdictional bundle derivation across 48 supervisory authorities.',
    timestampUTC: '2026-10-01 23:59:00 UTC',
    countdownLabel: 'T-14h 59m',
    status: 'IMMINENT',
    severity: 'NOMINAL',
    phase: 'Phase VI-δ',
    frameworks: ['Protocol SGR-028', 'SEC Rule 17a-4', 'NIST FIPS 204'],
    invariants: ['CI-002 (Cryptographic Continuity)', 'CI-006 (Ledger Immutability)'],
    deliverables: [
      'Block #846,000+ ML-DSA-87 + SLH-DSA dual signature anchor',
      '1,024-batch SnarkPack zkML verification rollup proof',
      'Automated supervisory college archive transmission receipt'
    ],
    oscalArtifactRef: 'ART-SGR028-2026-001',
    routeLink: '/cryptographic-integrity',
    routeLabel: 'Inspect WORM Ledger',
    readinessPercent: 99.4
  },
  {
    id: 'EVT-ZTAI02-DEADLINE',
    category: 'REGULATORY_DEADLINE',
    title: 'GIEN-ZTAI-02 Hardware Microcode Remediation Statutory Deadline',
    subtitle: 'Mandatory 100% fleet rollout of constant-time speculative decoding cache-masking across remaining 11% of AMD SEV-SNP & Intel TDX nodes.',
    timestampUTC: '2026-10-03 18:00:00 UTC',
    countdownLabel: 'T-2d 09h',
    status: 'IMMINENT',
    severity: 'ELEVATED',
    phase: 'Phase VI-δ',
    frameworks: ['EU AI Act Art. 15', 'DORA Art. 9 & 11', 'NIS2 Directive'],
    invariants: ['CI-003 (Agent Containment)', 'CI-004 (Systemic Risk Ceiling)'],
    deliverables: [
      'SEV-SNP-1.55.24 microcode attestation quotes across all 18,940 enclaves',
      'Zero bits speculative token leakage verification via Digital Twin Panel 14',
      'Updated OSCAL 1.1.2 Assessment Results (AR) clearance filing'
    ],
    oscalArtifactRef: 'ART-ZTAI02-PATCH-CERT',
    routeLink: '/governance-stacks',
    routeLabel: 'View Patch Telemetry',
    readinessPercent: 89.0
  },
  {
    id: 'EVT-DRILL-045',
    category: 'AUDIT_WINDOW',
    title: 'DRILL-045: Simulated Ω-GAR Dissolution Arc & Safeguard Mode Choreography',
    subtitle: 'Tri-jurisdictional live supervisory stress test verifying deterministic state freeze, 8.4ms hardware kill-switch actuation, and tri-beacon handoff.',
    timestampUTC: '2026-10-05 08:00:00 UTC',
    countdownLabel: 'T-3d 23h',
    status: 'SCHEDULED',
    severity: 'TREATY_GRADE',
    phase: 'Phase VI-δ → VII Prep',
    frameworks: ['CFE-1.0 Charter', 'Fed SR 11-7 / SR 26-2', 'Basel IV Pillar 2'],
    invariants: ['CI-001 (Sovereignty Preservation)', 'CI-005 (Constitutional Quorum)'],
    deliverables: [
      'Deterministic Replay Bundle across Panels 13, 14, and 15',
      'FIDO2 Level-3 dual-key human override latency proof (< 8.4ms)',
      'Apalache TLA+ symbolic model checker verification transcript'
    ],
    oscalArtifactRef: 'ART-DT-PANELS-13-15',
    routeLink: '/digital-twin',
    routeLabel: 'Open Digital Twin Panels',
    readinessPercent: 96.5
  },
  {
    id: 'EVT-EU-AI-ACT-ANNEX4',
    category: 'REGULATORY_DEADLINE',
    title: 'EU AI Act Annex IV & GPAI Systemic-Risk Technical Dossier Submission',
    subtitle: 'Quarterly harmonized conformity filing to the European AI Office, EBA, and national competent authorities for Omni-Sentinel v4.0.',
    timestampUTC: '2026-10-15 12:00:00 UTC',
    countdownLabel: 'T-14d 03h',
    status: 'SCHEDULED',
    severity: 'NOMINAL',
    phase: 'Phase VI-δ',
    frameworks: ['EU AI Act Annex IV', 'ISO/IEC 42001 AIMS', 'GDPR Art. 22 & 35'],
    invariants: ['CI-003 (Agent Containment)', 'CI-007 (Fairness Preservation)'],
    deliverables: [
      'Full Annex IV technical documentation & StaR-MoE routing stability dossier',
      'Demographic parity & counterfactual fairness zk-SNARK proofs (±1.1% delta)',
      'Signed regulator submission package (PKG-EU-AI-2026-Q4)'
    ],
    oscalArtifactRef: 'ART-OSCAL-SSP-112',
    routeLink: '/submission-packages',
    routeLabel: 'Open Package Builder',
    readinessPercent: 98.2
  },
  {
    id: 'EVT-SUPERVISORY-COLLEGE-AUDIT',
    category: 'AUDIT_WINDOW',
    title: 'Joint FSB / BIS / Fed / MAS / HKMA Cross-Border Supervisory College Audit Window',
    subtitle: '72-hour continuous assurance inspection of G-SIFI algorithmic liquidity netting, model risk capital buffers, and OPA-Rego policy gates.',
    timestampUTC: '2026-10-22 09:00:00 UTC',
    countdownLabel: 'T-21d 00h',
    status: 'SCHEDULED',
    severity: 'NOMINAL',
    phase: 'Phase VI-δ',
    frameworks: ['Basel III/IV', 'MAS FEAT', 'HKMA Fintech 2030 AI²', 'FCA SMCR'],
    invariants: ['CI-004 (Systemic Risk Ceiling)', 'CI-005 (Constitutional Quorum)'],
    deliverables: [
      'Cross-jurisdictional compliance matrix reconciliation across 20 frameworks',
      'Real-time Jacobian contagion covariance audit (S_sys ≤ 0.1500)',
      'Zero-knowledge voting quorum attestation from 48 member jurisdictions'
    ],
    oscalArtifactRef: 'ART-ZKML-PROOF-BUNDLE',
    routeLink: '/compliance',
    routeLabel: 'Inspect Compliance Matrix',
    readinessPercent: 100.0
  },
  {
    id: 'EVT-EPOCH-VII-TRANSITION',
    category: 'EPOCH_TRANSITION',
    title: 'Epoch Transition: Phase VI-δ → Phase VII (Galactic Governance Mesh Expansion)',
    subtitle: 'Constitutional epoch shift federating non-terrestrial orbital/cis-lunar compute enclaves and activating extended relativistic beacon invariants.',
    timestampUTC: '2028-01-01 00:00:00 UTC',
    countdownLabel: 'Epoch 2028-Q1',
    status: 'LONG_HORIZON',
    severity: 'TREATY_GRADE',
    phase: 'Phase VII (2028–2032)',
    frameworks: ['Interstellar AI Governance Accord', 'CFE-1.0 Article IV', 'ICGC/GASO'],
    invariants: ['CI-001 (Sovereignty)', 'CI-008 (Tri-Beacon Redundancy)'],
    deliverables: [
      '67% Supervisory College supermajority treaty ratification signature bundle',
      'Zero-fork PQC cryptographic chain handoff (ML-KEM-1024 + SLH-DSA)',
      'Activation of deep-space delay-tolerant consensus buffers'
    ],
    oscalArtifactRef: 'EPOCH-VII-HANDOFF-SPEC',
    routeLink: '/scenario-planner',
    routeLabel: 'Simulate Epoch Transition',
    readinessPercent: 94.8
  },
  {
    id: 'EVT-EPOCH-OMEGA-GAR',
    category: 'EPOCH_TRANSITION',
    title: 'Epoch Transition: Phase XIII → Phase Ω-GAR (Dissolution Arc & Eternal Corpus)',
    subtitle: 'Terminal governance synthesis transitioning active planetary supervisory overhead into self-sustaining mathematical invariants and GIEN-UNIFIED-CODEX-OMEGA.',
    timestampUTC: '2081-01-01 00:00:00 UTC',
    countdownLabel: 'Epoch 2081–2100+',
    status: 'LONG_HORIZON',
    severity: 'TREATY_GRADE',
    phase: 'Phase Ω-GAR (2081–2100+)',
    frameworks: ['Galactic Treaty Framework', 'GIEN-UNIFIED-CODEX-OMEGA', 'GIEN-EPITAPH-OMEGA'],
    invariants: ['All 24 Constitutional Invariants Sealed', 'Infinity Pillar I–VII'],
    deliverables: [
      'Immutable sealing of GIEN-UNIFIED-CODEX-OMEGA, EPITAPH-OMEGA & INVOCATION-OMEGA',
      'Perpetual Tri-Beacon transmission verification across 3 gravitational anchors',
      'Graceful administrative dissolution with 100% human sovereignty preservation'
    ],
    oscalArtifactRef: 'OMEGA-CODEX-SEAL-001',
    routeLink: '/long-horizon',
    routeLabel: 'Explore Ω-GAR Architecture',
    readinessPercent: 100.0
  }
];

export const DashboardVerticalTimeline: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | TimelineCategory>('ALL');
  const [selectedEventId, setSelectedEventId] = useState<string>(INITIAL_TIMELINE_EVENTS[0].id);
  const [preVerifiedIds, setPreVerifiedIds] = useState<Record<string, boolean>>({
    'EVT-SGR028-CLOSE': true,
    'EVT-SUPERVISORY-COLLEGE-AUDIT': true
  });

  const filteredEvents = INITIAL_TIMELINE_EVENTS.filter((evt) =>
    selectedCategory === 'ALL' ? true : evt.category === selectedCategory
  );

  const activeEvent =
    filteredEvents.find((e) => e.id === selectedEventId) ||
    filteredEvents[0] ||
    INITIAL_TIMELINE_EVENTS[0];

  const togglePreVerify = (id: string) => {
    setPreVerifiedIds((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const getCategoryMeta = (cat: TimelineCategory) => {
    switch (cat) {
      case 'REGULATORY_DEADLINE':
        return {
          label: 'Regulatory Deadline',
          badgeBg: 'bg-amber-950/80 text-amber-300 border-amber-700/70',
          dotBg: 'bg-amber-400 ring-amber-500/30',
          icon: <FileCheck2 className="w-3.5 h-3.5 text-amber-400" />
        };
      case 'AUDIT_WINDOW':
        return {
          label: 'Supervisory Audit Window',
          badgeBg: 'bg-cyan-950/80 text-cyan-300 border-cyan-700/70',
          dotBg: 'bg-cyan-400 ring-cyan-500/30',
          icon: <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
        };
      case 'EPOCH_TRANSITION':
        return {
          label: 'Governance Epoch Transition',
          badgeBg: 'bg-indigo-950/80 text-indigo-300 border-indigo-700/70',
          dotBg: 'bg-indigo-400 ring-indigo-500/30',
          icon: <Compass className="w-3.5 h-3.5 text-indigo-400" />
        };
    }
  };

  return (
    <div className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-5">
      {/* Header & Category Filter */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-lg bg-indigo-950/90 border border-indigo-800/70 text-indigo-400 mt-0.5">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-mono uppercase tracking-wider font-bold text-gray-100">
                Supervisory Horizon Vertical Timeline — Deadlines, Audit Windows & Epoch Transitions
              </h3>
              <StatusBadge status="SYNCHRONIZED" size="sm" />
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Chronological governance schedule spanning imminent SGR-028 statutory filings, multi-jurisdictional audit windows, and Phase VI-δ → Ω-GAR constitutional epoch transitions.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-mono text-gray-400 flex items-center gap-1 mr-1">
            <Filter className="w-3 h-3" /> Filter:
          </span>
          {(
            [
              { id: 'ALL', label: 'All Milestones (7)' },
              { id: 'REGULATORY_DEADLINE', label: 'Regulatory Deadlines' },
              { id: 'AUDIT_WINDOW', label: 'Audit Windows' },
              { id: 'EPOCH_TRANSITION', label: 'Epoch Transitions' }
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setSelectedCategory(tab.id);
                const nextList =
                  tab.id === 'ALL'
                    ? INITIAL_TIMELINE_EVENTS
                    : INITIAL_TIMELINE_EVENTS.filter((e) => e.category === tab.id);
                if (nextList.length > 0) {
                  setSelectedEventId(nextList[0].id);
                }
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-all cursor-pointer border ${
                selectedCategory === tab.id
                  ? 'bg-indigo-600 text-white border-indigo-500 font-bold shadow-sm'
                  : 'bg-gray-950 text-gray-400 border-gray-800 hover:border-gray-700 hover:text-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Vertical Timeline Spine (Left 7 cols) + Selected Milestone Technical Dossier (Right 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Vertical Timeline */}
        <div className="lg:col-span-7 relative pl-6 space-y-4 before:content-[''] before:absolute before:top-3 before:bottom-3 before:left-[11px] before:w-0.5 before:bg-gradient-to-b before:from-amber-500/70 before:via-cyan-500/70 before:to-indigo-500/70">
          {filteredEvents.map((event) => {
            const meta = getCategoryMeta(event.category);
            const isSelected = activeEvent.id === event.id;
            const isPreVerified = !!preVerifiedIds[event.id];

            return (
              <div
                key={event.id}
                onClick={() => setSelectedEventId(event.id)}
                className={`relative group rounded-xl border p-3.5 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-gray-950 border-indigo-500/80 shadow-lg shadow-indigo-950/30'
                    : 'bg-gray-950/60 border-gray-800/90 hover:border-gray-700 hover:bg-gray-950'
                }`}
              >
                {/* Vertical Spine Node Circle */}
                <span
                  className={`absolute -left-[19px] top-5 w-3.5 h-3.5 rounded-full ring-4 transition-transform ${
                    meta.dotBg
                  } ${isSelected ? 'scale-125' : 'group-hover:scale-110'}`}
                />

                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono uppercase font-semibold border ${meta.badgeBg}`}
                    >
                      {meta.icon}
                      {meta.label}
                    </span>
                    <span className="text-[11px] font-mono text-gray-400">
                      {event.timestampUTC}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isPreVerified && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950/90 border border-emerald-700/70 text-emerald-300 text-[10px] font-mono font-semibold">
                        <CheckCircle2 className="w-3 h-3" /> PRE-VERIFIED
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                        event.status === 'IMMINENT'
                          ? 'bg-amber-950 text-amber-300 border-amber-700 animate-pulse'
                          : event.status === 'LONG_HORIZON'
                          ? 'bg-indigo-950 text-indigo-300 border-indigo-800'
                          : 'bg-gray-900 text-cyan-300 border-gray-700'
                      }`}
                    >
                      {event.countdownLabel}
                    </span>
                  </div>
                </div>

                <h4 className="text-xs font-bold text-gray-100 group-hover:text-indigo-300 transition-colors">
                  {event.title}
                </h4>
                <p className="text-[11px] text-gray-400 mt-1 line-clamp-2 leading-relaxed">
                  {event.subtitle}
                </p>

                <div className="mt-2.5 pt-2 border-t border-gray-800/70 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-gray-400">Epoch:</span>
                    <span className="text-indigo-300 font-semibold">{event.phase}</span>
                    <span className="text-gray-600">|</span>
                    {event.frameworks.slice(0, 2).map((fw) => (
                      <span
                        key={fw}
                        className="px-1.5 py-0.5 rounded bg-gray-900 border border-gray-800 text-gray-300"
                      >
                        {fw}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400">
                      Readiness:{' '}
                      <strong
                        className={
                          event.readinessPercent >= 95
                            ? 'text-emerald-400'
                            : 'text-amber-400'
                        }
                      >
                        {event.readinessPercent.toFixed(1)}%
                      </strong>
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Active Timeline Node Inspector & Readiness Card */}
        <div className="lg:col-span-5 p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-4 sticky top-20">
          <div className="flex items-start justify-between gap-2 border-b border-gray-800 pb-3">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400 block">
                Selected Timeline Milestone Inspector
              </span>
              <h4 className="text-sm font-bold text-gray-100 mt-0.5">
                {activeEvent.title}
              </h4>
            </div>
            <StatusBadge status={activeEvent.severity} size="sm" />
          </div>

          <p className="text-xs text-gray-300 leading-relaxed">
            {activeEvent.subtitle}
          </p>

          {/* Key Metadata Grid */}
          <div className="grid grid-cols-2 gap-2.5 text-[11px] font-mono">
            <div className="p-2.5 rounded-lg bg-gray-900 border border-gray-800">
              <span className="text-gray-400 block text-[10px]">TARGET TIMESTAMP (UTC)</span>
              <span className="text-gray-100 font-bold mt-0.5 block">
                {activeEvent.timestampUTC}
              </span>
            </div>
            <div className="p-2.5 rounded-lg bg-gray-900 border border-gray-800">
              <span className="text-gray-400 block text-[10px]">GOVERNANCE PHASE</span>
              <span className="text-indigo-300 font-bold mt-0.5 block">
                {activeEvent.phase}
              </span>
            </div>
            <div className="p-2.5 rounded-lg bg-gray-900 border border-gray-800">
              <span className="text-gray-400 block text-[10px]">OSCAL / SGR ARTEFACT</span>
              <span className="text-cyan-300 font-bold mt-0.5 block">
                {activeEvent.oscalArtifactRef}
              </span>
            </div>
            <div className="p-2.5 rounded-lg bg-gray-900 border border-gray-800">
              <span className="text-gray-400 block text-[10px]">ASSURANCE READINESS</span>
              <span
                className={`font-bold mt-0.5 block ${
                  activeEvent.readinessPercent >= 95 ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {activeEvent.readinessPercent.toFixed(1)}% Verified
              </span>
            </div>
          </div>

          {/* Required Deliverables */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 block">
              Mandatory Regulatory & Cryptographic Deliverables
            </span>
            <div className="space-y-1.5">
              {activeEvent.deliverables.map((item, idx) => (
                <div
                  key={idx}
                  className="p-2 rounded-lg bg-gray-900/90 border border-gray-800/80 flex items-start gap-2 text-xs text-gray-300"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Constitutional Invariants & Frameworks */}
          <div className="space-y-2 pt-1">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 block mb-1">
                Governing Frameworks & Treaties
              </span>
              <div className="flex flex-wrap gap-1.5">
                {activeEvent.frameworks.map((fw) => (
                  <span
                    key={fw}
                    className="px-2 py-0.5 rounded bg-gray-900 border border-gray-800 text-[10px] font-mono text-gray-300"
                  >
                    {fw}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 block mb-1">
                Enforced TLA+ Constitutional Invariants
              </span>
              <div className="flex flex-wrap gap-1.5">
                {activeEvent.invariants.map((inv) => (
                  <span
                    key={inv}
                    className="px-2 py-0.5 rounded bg-indigo-950/70 border border-indigo-800/60 text-[10px] font-mono text-indigo-300"
                  >
                    {inv}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Actions Footer */}
          <div className="pt-3 border-t border-gray-800 flex flex-wrap items-center justify-between gap-2">
            <button
              onClick={() => togglePreVerify(activeEvent.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${
                preVerifiedIds[activeEvent.id]
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700'
                  : 'bg-gray-900 text-gray-300 border-gray-700 hover:border-emerald-600 hover:text-emerald-300'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              {preVerifiedIds[activeEvent.id]
                ? 'Pre-Verification Signed (ML-DSA-87)'
                : 'Sign Readiness Pre-Verification'}
            </button>

            <Link
              to={activeEvent.routeLink}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <span>{activeEvent.routeLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
