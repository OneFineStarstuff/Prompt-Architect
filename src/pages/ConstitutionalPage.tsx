import React, { useState } from 'react';
import {
  CONSTITUTIONAL_INVARIANTS_LIST,
  GIEN_PHASES_DATA,
  INFINITY_PILLARS
} from '../data/gienData';
import { ConstitutionalInvariant } from '../types/gien';
import { StatusBadge } from '../components/common/StatusBadge';
import { CodeBlock } from '../components/common/CodeBlock';
import { ProgressBar } from '../components/common/ProgressBar';
import { GovernancePolicyDiffViewer } from '../components/common/GovernancePolicyDiffViewer';
import { FirestoreAuditLogPanel } from '../components/common/FirestoreAuditLogPanel';
import {
  RegulatoryTermTooltip,
  AutoHighlightRegulatoryTerms
} from '../components/common/RegulatoryTermTooltip';
import {
  FileCheck2,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Scale,
  Calendar,
  Globe2,
  ExternalLink
} from 'lucide-react';

export const ConstitutionalPage: React.FC = () => {
  const [selectedInvariant, setSelectedInvariant] = useState<ConstitutionalInvariant | null>(
    CONSTITUTIONAL_INVARIANTS_LIST[0]
  );
  const [expandedId, setExpandedId] = useState<string | null>('CI-001');

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-gray-100 flex items-center gap-2.5">
            <Scale className="w-5 h-5 text-indigo-400" />
            <span>Constitutional Invariants & Planetary Treaty Framework</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Treaty-grade formal invariants under{' '}
            <RegulatoryTermTooltip term="CFE-1.0">CFE-1.0</RegulatoryTermTooltip> and Protocol{' '}
            <RegulatoryTermTooltip term="SGR-028">SGR-028</RegulatoryTermTooltip> verified via TLA+ and Apalache model checking.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <StatusBadge status="VERIFIED" size="md" />
          <span className="text-xs font-mono text-cyan-300 font-bold">24 / 24 INVARIANTS PROVED</span>
        </div>
      </div>

      {/* TOP SUMMARY STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
          <span className="text-xs font-mono text-gray-400 block">Total Constitutional Invariants</span>
          <span className="text-2xl font-bold font-mono text-gray-100 mt-1 block">24 Invariants</span>
          <span className="text-[11px] text-emerald-400 mt-0.5 block">100% Formally Verified (Zero Violations)</span>
        </div>

        <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
          <span className="text-xs font-mono text-gray-400 block">Formal Proof Assistant</span>
          <span className="text-2xl font-bold font-mono text-indigo-300 mt-1 block">TLA+ / Apalache</span>
          <span className="text-[11px] text-gray-400 mt-0.5 block">Bounded model checking depth: 120 steps</span>
        </div>

        <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
          <span className="text-xs font-mono text-gray-400 block">Treaty Signatory Consensus</span>
          <span className="text-2xl font-bold font-mono text-cyan-300 mt-1 block">100.0% Quorum</span>
          <span className="text-[11px] text-gray-400 mt-0.5 block">Supervisory College Unanimous Ratification</span>
        </div>

        <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
          <span className="text-xs font-mono text-gray-400 block">Supervisory Protocol Anchor</span>
          <span className="text-2xl font-bold font-mono text-emerald-400 mt-1 block">SGR-028</span>
          <span className="text-[11px] text-gray-400 mt-0.5 block">Filing: SGR-028-CFE-2026-07-001</span>
        </div>
      </div>

      {/* GOVERNANCE EPOCH VISUAL SVG TIMELINE (2026 -> 2100+) */}
      <section className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-4 font-mono text-xs">
        <div className="flex items-center justify-between border-b border-gray-800 pb-2">
          <div>
            <h3 className="font-bold text-gray-200 uppercase tracking-wider text-xs flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-400" />
              <span>Governance Epoch Timeline (2026 → 2035 → 2100+ → Post-Ω-GAR)</span>
            </h3>
            <span className="text-[11px] text-gray-400 font-sans">
              Strategic evolutionary phases from planetary consolidation to eternal corpus preservation.
            </span>
          </div>
          <span className="text-indigo-400">Phase VI-δ Active</span>
        </div>

        <svg viewBox="0 0 850 140" className="w-full h-36 select-none overflow-visible">
          {/* Main Axis Line */}
          <line x1="50" y1="70" x2="800" y2="70" stroke="#374151" strokeWidth="3" strokeLinecap="round" />

          {/* Phase Epoch Blocks */}
          {[
            { phase: 'VI-δ', years: '2026–2028', label: 'Planetary Mesh', x: 80, active: true },
            { phase: 'VII', years: '2028–2032', label: 'Galactic Mesh', x: 200 },
            { phase: 'VIII', years: '2032–2038', label: 'Interstellar Treaty', x: 320 },
            { phase: 'IX–X', years: '2038–2055', label: 'Autonomous Era', x: 440 },
            { phase: 'XI–XII', years: '2055–2075', label: 'Eternal Corpus', x: 560 },
            { phase: 'XIII', years: '2075–2081', label: 'Pre-Dissolution', x: 670 },
            { phase: 'Ω-GAR', years: '2081–2100+', label: 'Dissolution Arc', x: 770, sealed: true }
          ].map((item, idx) => (
            <g key={idx} transform={`translate(${item.x}, 70)`}>
              {/* Connector Pin */}
              <circle
                r={item.active ? 8 : 6}
                fill={item.active ? '#10B981' : item.sealed ? '#8B5CF6' : '#1F2937'}
                stroke={item.active ? '#34D399' : item.sealed ? '#A78BFA' : '#4B5563'}
                strokeWidth="2"
              />

              {/* Tag Above */}
              <rect
                x="-40"
                y="-45"
                width="80"
                height="28"
                rx="6"
                fill="#0B0F19"
                stroke={item.active ? '#10B981' : '#374151'}
                strokeWidth={item.active ? 1.5 : 1}
              />
              <text textAnchor="middle" y="-32" className="text-[10px] font-mono font-bold fill-gray-100">
                Phase {item.phase}
              </text>
              <text textAnchor="middle" y="-20" className="text-[8px] font-mono fill-gray-400">
                {item.years}
              </text>

              {/* Label Below */}
              <text textAnchor="middle" y="24" className="text-[9px] font-mono font-semibold fill-gray-300">
                {item.label}
              </text>
            </g>
          ))}
        </svg>
      </section>

      {/* LONG-HORIZON ARCHITECTURE HORIZONTAL SCROLL CARDS */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-mono uppercase tracking-wider text-gray-400">
            Governance Phases VI-δ through XIII & Phase Ω-GAR
          </h3>
          <span className="text-xs font-mono text-gray-400">Scroll horizontally to explore all epochs →</span>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-4 pt-1">
          {GIEN_PHASES_DATA.map((phase) => (
            <div
              key={phase.id}
              className="min-w-[280px] max-w-[280px] p-4 rounded-xl bg-gray-900 border border-gray-800 shrink-0 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono font-bold text-xs text-indigo-400">Phase {phase.id}</span>
                  <StatusBadge status={phase.status.split(' ')[0]} size="sm" />
                </div>
                <h4 className="text-sm font-bold text-gray-100">{phase.title}</h4>
                <p className="text-xs text-gray-400 mt-1 leading-snug line-clamp-3">
                  {phase.objectives}
                </p>
              </div>

              <div className="mt-4 pt-2 border-t border-gray-800 text-[10px] font-mono text-gray-400 space-y-1">
                <div>Invariants: <span className="text-gray-300">{phase.invariants}</span></div>
                <div className="truncate">Treaties: <span className="text-indigo-300">{phase.treaties}</span></div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CONSTITUTIONAL INVARIANTS EXPANDABLE LIST */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-mono uppercase tracking-wider text-gray-400">
            Constitutional Invariants CI-001 through CI-024 (Formal Specifications)
          </h2>
          <span className="text-xs font-mono text-emerald-400">100% Invariants Active & Proved</span>
        </div>

        <div className="space-y-3">
          {CONSTITUTIONAL_INVARIANTS_LIST.map((inv) => {
            const isExpanded = expandedId === inv.id;
            return (
              <div
                key={inv.id}
                className="rounded-xl border border-gray-800 bg-gray-900/80 overflow-hidden transition-all"
              >
                <div
                  onClick={() => toggleExpand(inv.id)}
                  className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-850/60 select-none transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-mono font-bold text-xs">
                      {inv.id}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-gray-100">{inv.name}</h4>
                      <p className="text-xs text-gray-400 line-clamp-1 mt-0.5">{inv.formalStatement}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <StatusBadge status={inv.verificationStatus} size="sm" />
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-gray-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-gray-400" />
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-5 pb-5 pt-2 border-t border-gray-800 space-y-4 text-xs font-sans">
                    <div className="p-3 rounded-lg bg-gray-950 border border-gray-800 text-gray-200 leading-relaxed font-mono">
                      <strong>Formal Statement:</strong> {inv.formalStatement}
                    </div>

                    <div className="space-y-1.5 font-mono">
                      <div className="flex items-center justify-between text-[11px] text-gray-400">
                        <span>TLA+ Formal Specification Snippet (Apalache Model Checked):</span>
                        <span className="text-emerald-400 font-bold">STATUS: PROVED ✓</span>
                      </div>
                      <CodeBlock code={inv.tlaSpecSnippet} language="tla" filename={`${inv.id.toLowerCase()}.tla`} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-[11px] text-gray-300">
                      <div className="p-2.5 rounded bg-gray-950 border border-gray-800">
                        <span className="text-gray-400 block text-[10px]">Proof Hash:</span>
                        <span className="text-emerald-400 truncate block mt-0.5" title={inv.cryptographicProofHash}>
                          {inv.cryptographicProofHash.substring(0, 16)}...
                        </span>
                      </div>
                      <div className="p-2.5 rounded bg-gray-950 border border-gray-800">
                        <span className="text-gray-400 block text-[10px]">Applicable Epochs:</span>
                        <span className="text-gray-200 block mt-0.5">{inv.applicableEpochs}</span>
                      </div>
                      <div className="p-2.5 rounded bg-gray-950 border border-gray-800">
                        <span className="text-gray-400 block text-[10px]">Statutory Mappings:</span>
                        <span className="text-indigo-300 block mt-0.5">
                          <AutoHighlightRegulatoryTerms text={inv.regulatoryMappings.join(' · ')} />
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* SIDE-BY-SIDE CONSTITUTIONAL INVARIANT & GOVERNANCE POLICY DIFF VIEWER */}
      <GovernancePolicyDiffViewer />

      {/* PERSISTENT FIRESTORE AUDIT LOG */}
      <FirestoreAuditLogPanel />

      {/* TREATY FRAMEWORK ARCHITECTURE SUMMARY */}
      <section className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-4">
        <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
          Planetary & Interstellar Treaty Framework Architecture
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
          <div className="p-3.5 rounded-lg bg-gray-950 border border-gray-800 space-y-1">
            <span className="text-indigo-400 font-bold text-sm block">CFE-1.0 Framework</span>
            <span className="text-gray-300 block">Constitutional Foundation Epoch 1.0</span>
            <p className="text-[11px] text-gray-400 font-sans mt-1">
              Ratified 2026-07-01 across 42 supervisory jurisdictions establishing non-derogable human safeguards.
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-gray-950 border border-gray-800 space-y-1">
            <span className="text-emerald-400 font-bold text-sm block">Protocol SGR-028</span>
            <span className="text-gray-300 block">Supervisory College Submission Standard</span>
            <p className="text-[11px] text-gray-400 font-sans mt-1">
              Automated 24-hour transmission protocol, post-quantum WORM verification, and Merkle root sealing.
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-gray-950 border border-gray-800 space-y-1">
            <span className="text-cyan-300 font-bold text-sm block">ICGC/GASO Accords</span>
            <span className="text-gray-300 block">Planetary Algorithmic Safety Compact</span>
            <p className="text-[11px] text-gray-400 font-sans mt-1">
              Binding planetary quotas, thermodynamic compute caps, and mutual confidential compute recognition.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
