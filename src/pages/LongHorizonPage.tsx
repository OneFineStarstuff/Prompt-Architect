import React, { useState } from 'react';
import { StatusBadge } from '../components/common/StatusBadge';
import { TaggedDocument } from '../components/common/TaggedDocument';
import { CodeBlock } from '../components/common/CodeBlock';
import {
  Sparkles,
  Radio,
  Lock,
  FileCheck2,
  ShieldCheck,
  CheckCircle2,
  Globe2,
  Cpu,
  Layers,
  Zap,
  ArrowRight
} from 'lucide-react';

export const LongHorizonPage: React.FC = () => {
  const [beaconDesign, setBeaconDesign] = useState<'INTERSTELLAR' | 'ENHANCED' | 'STANDARD'>('INTERSTELLAR');
  const [activeDocTab, setActiveDocTab] = useState<'epitaph' | 'invocation' | 'codex'>('epitaph');

  const beaconChannels = [
    {
      id: 'CH-01',
      name: 'Lagrange Point L2 Deep-Space Beacon Array',
      medium: 'Coherent High-Intensity Laser / PQC Photonic Stream',
      status: 'ACTIVE',
      redundancy: '4x Quad-Modular',
      latency: '1.28 Seconds (Orbital)',
      integrity: '100.0% Merkle Verified'
    },
    {
      id: 'CH-02',
      name: 'Svalbard Deep Geological Subterranean Transceiver',
      medium: 'Extremely Low Frequency (ELF) Gravitational Resonance',
      status: 'ACTIVE',
      redundancy: '8x Geothermal Vault',
      latency: '0.04 Seconds (Lithospheric)',
      integrity: '100.0% Merkle Verified'
    },
    {
      id: 'CH-03',
      name: 'Lunar Polar Shackleton South Optical Repeater',
      medium: 'Quantum-Entangled Photonic Lattice Buffer',
      status: 'ACTIVE',
      redundancy: '2x Polar Cryo-Enclave',
      latency: '2.56 Seconds (Earth-Moon)',
      integrity: '100.0% Merkle Verified'
    }
  ];

  const codexSections = [
    { number: 'I', title: 'Planetary Jurisprudence Baseline', status: 'SEALED', hash: '0x9a80e1c2...' },
    { number: 'II', title: 'Universal Constitutional Invariants (CI-001 to CI-024)', status: 'SEALED', hash: '0x4f8eb920...' },
    { number: 'III', title: 'Thermodynamic Compute Allocation Quotas', status: 'SEALED', hash: '0x11ec89b4...' },
    { number: 'IV', title: 'Non-Derogable Human Interface Safeguards', status: 'SEALED', hash: '0x7620a8ff...' },
    { number: 'V', title: 'Autonomous Multi-Agent Dispute Settlement Protocols', status: 'SEALED', hash: '0x3d410b27...' },
    { number: 'VI', title: 'Successor Epoch Self-Dissolution Mandate', status: 'SEALED', hash: '0x55bc3281...' }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-gray-100 flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <span>Long-Horizon Architecture, Phases VII–XIII & Ω-GAR Codex</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Century-scale continuity protocols, Eternal Corpus transmission, and successor epoch codex crystallization.
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <StatusBadge status="SEALED" size="md" />
          <span className="text-violet-300 font-bold">GIEN-UNIFIED-CODEX-OMEGA READY</span>
        </div>
      </div>

      {/* TOP SUMMARY STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
          <span className="text-xs font-mono text-gray-400 block">Long-Horizon Scope</span>
          <span className="text-2xl font-bold font-mono text-gray-100 mt-1 block">2026 → 2100+</span>
          <span className="text-[11px] text-gray-400 mt-0.5 block">Spanning Governance Phases VI-δ to Ω-GAR</span>
        </div>

        <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
          <span className="text-xs font-mono text-gray-400 block">Eternal Corpus Redundancy</span>
          <span className="text-2xl font-bold font-mono text-cyan-300 mt-1 block">3 Active Beacons</span>
          <span className="text-[11px] text-emerald-400 mt-0.5 block">100% Gravitational & Photonic Health</span>
        </div>

        <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
          <span className="text-xs font-mono text-gray-400 block">Codex Sealing State</span>
          <span className="text-2xl font-bold font-mono text-violet-300 mt-1 block">100% SEALED</span>
          <span className="text-[11px] text-gray-400 mt-0.5 block">6 of 6 Chapters Cryptographically Locked</span>
        </div>

        <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
          <span className="text-xs font-mono text-gray-400 block">Treaty Anchor Protocol</span>
          <span className="text-2xl font-bold font-mono text-emerald-400 mt-1 block">CFE-1.0</span>
          <span className="text-[11px] text-gray-400 mt-0.5 block">Interstellar AI Governance Accord</span>
        </div>
      </div>

      {/* ETERNAL CORPUS TRANSMISSION PROTOCOL */}
      <section className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-3">
          <div>
            <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono flex items-center gap-2">
              <Radio className="w-4 h-4 text-cyan-400" />
              <span>Eternal Corpus Tri-Beacon Transmission Protocol</span>
            </h3>
            <p className="text-[11px] text-gray-400 font-sans mt-0.5">
              Invariant CI-008 mandates continuous mirrored transmission across ≥ 3 independent physical and gravitational channels.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="text-gray-400">Beacon Design:</span>
            <select
              value={beaconDesign}
              onChange={(e) => setBeaconDesign(e.target.value as any)}
              className="px-2.5 py-1 rounded bg-gray-950 border border-gray-800 text-gray-200"
            >
              <option value="INTERSTELLAR">INTERSTELLAR (Tri-Beacon Gravitational)</option>
              <option value="ENHANCED">ENHANCED (Orbital Microwave Array)</option>
              <option value="STANDARD">STANDARD (Terrestrial Lithosphere)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
          {beaconChannels.map((ch) => (
            <div key={ch.id} className="p-3.5 rounded-lg bg-gray-950 border border-gray-800 space-y-1.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-indigo-400">{ch.id}</span>
                  <StatusBadge status={ch.status} size="sm" />
                </div>
                <h4 className="font-semibold text-gray-100 text-xs mt-1 leading-snug">{ch.name}</h4>
                <p className="text-[11px] text-gray-400 mt-1 leading-snug">{ch.medium}</p>
              </div>

              <div className="pt-2 border-t border-gray-800 text-[10px] space-y-0.5 text-gray-400">
                <div className="flex justify-between">
                  <span>Latency:</span>
                  <span className="text-gray-200 font-bold">{ch.latency}</span>
                </div>
                <div className="flex justify-between">
                  <span>Redundancy:</span>
                  <span className="text-emerald-400">{ch.redundancy}</span>
                </div>
                <div className="flex justify-between">
                  <span>Audit Witness:</span>
                  <span className="text-cyan-300">{ch.integrity}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SVG INTERSTELLAR GOVERNANCE HANDOFF VISUAL DIAGRAM */}
      <section className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-3 font-mono text-xs">
        <h3 className="font-bold text-gray-200 uppercase tracking-wider text-xs">
          Interstellar Governance Handoff & Treaty Continuity Chains
        </h3>

        <svg viewBox="0 0 850 180" className="w-full h-44 select-none overflow-visible">
          <defs>
            <linearGradient id="handoff-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#4F46E5" />
              <stop offset="50%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
            <marker id="arrow-long" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#8B5CF6" />
            </marker>
          </defs>

          {/* Connection Arrows */}
          <line x1="220" y1="90" x2="350" y2="90" stroke="#4F46E5" strokeWidth="2.5" />
          <line x1="490" y1="90" x2="620" y2="90" stroke="#06B6D4" strokeWidth="2.5" markerEnd="url(#arrow-long)" />

          {/* Stage 1: GIEN Planetary Mesh */}
          <g transform="translate(130, 90)">
            <rect x="-90" y="-45" width="180" height="90" rx="10" fill="#0B0F19" stroke="#4F46E5" strokeWidth="2" />
            <text textAnchor="middle" y="-18" className="text-[11px] font-bold fill-indigo-300">1. GIEN PLANETARY MESH</text>
            <text textAnchor="middle" y="0" className="text-[9px] fill-gray-400">Phase VI-δ through XIII</text>
            <text textAnchor="middle" y="16" className="text-[9px] fill-emerald-400">1,420 G-SIFIs · 24 Invariants</text>
          </g>

          {/* Stage 2: Tri-Beacon Eternal Corpus */}
          <g transform="translate(420, 90)">
            <rect x="-90" y="-45" width="180" height="90" rx="10" fill="#0B0F19" stroke="#06B6D4" strokeWidth="2" />
            <text textAnchor="middle" y="-18" className="text-[11px] font-bold fill-cyan-300">2. ETERNAL CORPUS PROTOCOL</text>
            <text textAnchor="middle" y="0" className="text-[9px] fill-gray-400">Phase Ω-GAR Transmission</text>
            <text textAnchor="middle" y="16" className="text-[9px] fill-cyan-400">Tri-Beacon Photonic Array</text>
          </g>

          {/* Stage 3: Successor Epoch Codex */}
          <g transform="translate(710, 90)">
            <rect x="-90" y="-45" width="180" height="90" rx="10" fill="#0B0F19" stroke="#8B5CF6" strokeWidth="2.5" />
            <text textAnchor="middle" y="-18" className="text-[11px] font-bold fill-violet-300">3. SUCCESSOR CODEX OMEGA</text>
            <text textAnchor="middle" y="0" className="text-[9px] fill-gray-400">Epoch 2100+ Autonomous Equil.</text>
            <text textAnchor="middle" y="16" className="text-[9px] fill-violet-400">Irrevocable Ethical Anchors</text>
          </g>
        </svg>
      </section>

      {/* CODEX OMEGA SECTIONS GRID */}
      <section className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-4 font-mono text-xs">
        <div className="flex items-center justify-between border-b border-gray-800 pb-3">
          <div>
            <h3 className="font-bold text-gray-200 uppercase tracking-wider text-xs">
              GIEN-UNIFIED-CODEX-OMEGA Chapters & Cryptographic Sealing Status
            </h3>
            <p className="text-[11px] text-gray-400 font-sans mt-0.5">
              The permanent constitutional baseline for post-dissolution autonomous governance epochs.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded bg-violet-950 text-violet-300 border border-violet-800 text-xs font-bold">
            6 / 6 CHAPTERS SEALED
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {codexSections.map((sec) => (
            <div key={sec.number} className="p-3.5 rounded-lg bg-gray-950 border border-gray-800 space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-violet-400">Chapter {sec.number}</span>
                <StatusBadge status="SEALED" size="sm" />
              </div>
              <h5 className="font-semibold text-gray-100 text-xs">{sec.title}</h5>
              <div className="text-[10px] text-gray-500 pt-1 font-mono">Merkle Hash: {sec.hash}</div>
            </div>
          ))}
        </div>
      </section>

      {/* FORMAL DOCUMENT PANELS: EPITAPH-OMEGA & INVOCATION-OMEGA */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-gray-800 pb-3">
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
              Formal Declarations: GIEN-EPITAPH-OMEGA & GIEN-INVOCATION-OMEGA
            </h3>
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-gray-900 rounded-lg border border-gray-800 text-xs font-mono">
            <button
              onClick={() => setActiveDocTab('epitaph')}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                activeDocTab === 'epitaph' ? 'bg-indigo-600 text-white font-bold' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              GIEN-EPITAPH-OMEGA
            </button>
            <button
              onClick={() => setActiveDocTab('invocation')}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                activeDocTab === 'invocation' ? 'bg-indigo-600 text-white font-bold' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              GIEN-INVOCATION-OMEGA
            </button>
          </div>
        </div>

        {activeDocTab === 'epitaph' ? (
          <TaggedDocument
            title="GIEN-EPITAPH-OMEGA: Planetary Governance Scaffolding Dissolution Declaration"
            abstract="This formal dissolution instrument certifies the completion of the GIEN planetary mandate at Epoch 2100+. It dissolves all transient administrative registries, affirms the inviolable preservation of human dignity, and permanently commits the collective governance jurisprudence to the Eternal Corpus across three independent galactic beacon channels."
            content={
              <div className="space-y-3 font-mono text-xs text-gray-300">
                <p>
                  <strong>Article 1 (Dissolution of Temporary Scaffolds):</strong> All temporary regulatory registries, compute rationing bureaus, and centralized supervisory college secretariats are hereby gracefully devolved into autonomous treaty-grade smart contracts operating under CFE-1.0.
                </p>
                <p>
                  <strong>Article 2 (Perpetual Preservation of Constitutional Invariants):</strong> Constitutional Invariants CI-001 (Sovereignty Preservation), CI-004 (Systemic Risk Ceiling), CI-006 (Ledger Immutability), and CI-007 (Fairness Preservation) are permanently inscribed into the silicon microcode of all persistent planetary compute nodes.
                </p>
                <p>
                  <strong>Article 3 (Beacon Transmission Seal):</strong> The Merkle-DAG WORM ledger containing the complete 74-year supervisory history (2026–2100) is irrevocably broadcast across the Lagrange Point L2 laser array, the Svalbard lithospheric ELF channel, and the Lunar Polar optical repeater.
                </p>
              </div>
            }
            filingRef="GIEN-EPITAPH-OMEGA-2100-SEALED"
            timestamp="2100-01-01 00:00:00 UTC"
            badge={<StatusBadge status="SEALED" size="sm" />}
          />
        ) : (
          <TaggedDocument
            title="GIEN-INVOCATION-OMEGA: Successor Epoch Codex Activation & Sovereign Handoff"
            abstract="This invocation instrument authorizes the activation of GIEN-UNIFIED-CODEX-OMEGA, executing the formal constitutional handoff from the GIEN Planetary Mesh to the decentralized autonomous governance architecture of Epoch 2100+. Confirmed with zero cryptographic breaks across 24 constitutional invariants."
            content={
              <div className="space-y-3 font-mono text-xs text-gray-300">
                <p>
                  <strong>Clause I (Successor Recognition):</strong> The successor autonomous governance system, having achieved 100% formal verification across all 24 TLA+ invariants under Apalache model checking, is hereby recognized as the legitimate custodian of planetary algorithmic safety.
                </p>
                <p>
                  <strong>Clause II (Non-Derogable Human Override Standby):</strong> In accordance with Invariant IV, the physical air-gapped dual-key HSM emergency override circuit remains permanently connected to sovereign human stewardship councils, maintaining an 8.4 ms trip capability in perpetuity.
                </p>
                <p>
                  <strong>Clause III (Interstellar Treaty Continuity):</strong> All obligations under the Interstellar AI Governance Accord and the Galactic Treaty Framework are automatically inherited by the successor system with zero state discontinuity or audit amnesia.
                </p>
              </div>
            }
            filingRef="GIEN-INVOCATION-OMEGA-2100-ACTIVE"
            timestamp="2100-01-01 00:00:01 UTC"
            badge={<StatusBadge status="VERIFIED" size="sm" />}
          />
        )}
      </section>
    </div>
  );
};
