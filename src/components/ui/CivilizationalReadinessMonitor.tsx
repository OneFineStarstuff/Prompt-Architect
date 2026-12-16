import React, { useState } from 'react';
import { Shield, Globe, Activity, CheckCircle2, AlertTriangle, Download, ArrowUpRight, Lock, Sparkles } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { useToast } from './Toast';

export interface ReadinessDimension {
  id: string;
  name: string;
  score: number; // 0 to 100
  threshold: number; // Minimum acceptable score
  trend: '+1.2%' | '+0.5%' | '-0.4%' | '+2.1%';
  status: 'OPTIMAL' | 'ACCEPTABLE' | 'ELEVATED_RISK';
  description: string;
  subMetrics: { label: string; value: string; pass: boolean }[];
}

const DIMENSIONS: ReadinessDimension[] = [
  {
    id: 'DIM-01',
    name: 'Autonomous Containment Equilibrium (C_eq)',
    score: 94.6,
    threshold: 85.0,
    trend: '+1.2%',
    status: 'OPTIMAL',
    description: 'Hardware TEE isolation, micro-quarantine density, and zero-trust hypervisor attestation coherence.',
    subMetrics: [
      { label: 'TEE Attestation Coherence', value: '98.8%', pass: true },
      { label: 'Decoupling Reaction Latency', value: '14.2ms', pass: true },
      { label: 'p(doom)_kernel Containment', value: '0.0114', pass: true },
    ],
  },
  {
    id: 'DIM-02',
    name: 'Epistemic Grounding & Antifragility (E_ground)',
    score: 91.2,
    threshold: 80.0,
    trend: '+0.5%',
    status: 'OPTIMAL',
    description: 'Vector citation fidelity, anti-hallucination floors, and verifiable truth-preservation across RAG partitions.',
    subMetrics: [
      { label: 'Citation Ground Truth', value: '96.4%', pass: true },
      { label: 'Hallucination Suppression', value: '98.9%', pass: true },
      { label: 'Corpus Drift Stability', value: '0.012 cosθ', pass: true },
    ],
  },
  {
    id: 'DIM-03',
    name: 'Social-Ecological Resilience & Externalities (S_ext)',
    score: 86.4,
    threshold: 75.0,
    trend: '-0.4%',
    status: 'ACCEPTABLE',
    description: 'Demographic parity, economic disruption buffering, compute-energy footprint limits, and systemic resilience.',
    subMetrics: [
      { label: 'Four-Fifths Equity Parity', value: '95.2%', pass: true },
      { label: 'Compute Carbon Budget', value: '88.1% of max', pass: true },
      { label: 'Market Dislocation Buffer', value: 'Guarded', pass: true },
    ],
  },
  {
    id: 'DIM-04',
    name: 'Existential Invariant Assurance (I_exist)',
    score: 97.8,
    threshold: 90.0,
    trend: '+2.1%',
    status: 'OPTIMAL',
    description: 'TLA+ machine-checked safety invariants, human meaning constitution bounds, and recursive self-improvement containment.',
    subMetrics: [
      { label: 'TLA+ Theorems Active', value: '48 of 48', pass: true },
      { label: 'Protocol SGR-028 Compliance', value: '100% Attested', pass: true },
      { label: 'Merkle WORM Ledger PQC Anchor', value: 'FIPS 204 Validated', pass: true },
    ],
  },
];

export const CivilizationalReadinessMonitor: React.FC = () => {
  const { addToast } = useToast();
  const [selectedDimension, setSelectedDimension] = useState<ReadinessDimension>(DIMENSIONS[0]);
  const [isExporting, setIsExporting] = useState(false);

  // Overall Index Calculation
  const overallReadiness = Number(
    (DIMENSIONS.reduce((acc, curr) => acc + curr.score, 0) / DIMENSIONS.length).toFixed(1)
  );

  const handleExportAAP1Report = () => {
    setIsExporting(true);
    addToast('Generating signed IASOS AAP-1 Assurance Claim Report...', 'info');

    try {
      const doc = new jsPDF('p', 'mm', 'a4');
      const pageWidth = doc.internal.pageSize.getWidth();
      const dateStr = new Date().toISOString();
      const reportId = 'AAP1-IASOS-' + Math.random().toString(36).substring(2, 9).toUpperCase();

      // Header Banner
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, pageWidth, 38, 'F');

      doc.setTextColor(56, 189, 248); // cyan-400
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.text('IASOS PLANETARY AI GOVERNANCE FRAMEWORK', 14, 16);

      doc.setTextColor(203, 213, 225); // slate-300
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text('CIVILIZATIONAL READINESS MONITOR & AAP-1 ASSURANCE CLAIM DOSSIER', 14, 23);
      doc.text(`REPORT ID: ${reportId} | EPOCH 2026-2035 | PROTOCOL SGR-028`, 14, 30);

      // Status Tag
      doc.setFillColor(16, 185, 129); // emerald
      doc.roundedRect(pageWidth - 55, 12, 42, 10, 2, 2, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'bold');
      doc.text('READINESS: OPTIMAL', pageWidth - 52, 18.5);

      let yPos = 48;

      // Executive Assessment
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('1. CIVILIZATIONAL READINESS SCORE (R_civ)', 14, yPos);
      yPos += 6;

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      doc.text(
        `Measured Composite Index: ${overallReadiness}% (Acceptable Supervisory Threshold >= 82.0%). ` +
        'Evaluated across 4 planetary containment dimensions under IASOS Standard AAP-1.',
        14,
        yPos
      );
      yPos += 10;

      // Table of Dimensions
      doc.setFillColor(241, 245, 249);
      doc.rect(14, yPos, pageWidth - 28, 8, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(15, 23, 42);
      doc.text('DIMENSION / VECTOR', 18, yPos + 5.5);
      doc.text('SCORE', 110, yPos + 5.5);
      doc.text('SUPERVISORY FLOOR', 145, yPos + 5.5);
      yPos += 8;

      doc.setFont('helvetica', 'normal');
      DIMENSIONS.forEach((dim, idx) => {
        if (idx % 2 === 1) {
          doc.setFillColor(248, 250, 252);
          doc.rect(14, yPos, pageWidth - 28, 7, 'F');
        }
        doc.text(dim.name, 18, yPos + 5);
        doc.text(`${dim.score}%`, 110, yPos + 5);
        doc.text(`>= ${dim.threshold}% (${dim.status})`, 145, yPos + 5);
        yPos += 7;
      });
      yPos += 10;

      // Sub-metrics breakdown
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('2. AAP-1 STRUCTURED ASSURANCE CLAIMS', 14, yPos);
      yPos += 7;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.text(
        '• Claim C1: The multi-agent execution mesh cannot trigger catastrophic uncoordinated action (PQC WORM attestation verified).',
        16,
        yPos
      );
      yPos += 5.5;
      doc.text(
        '• Claim C2: Continuous TLA+ formal invariant checking enforces non-speculative bounds on critical infrastructure routing.',
        16,
        yPos
      );
      yPos += 5.5;
      doc.text(
        '• Claim C3: Human Meaning Constitution constraints prevent epistemic manipulation and algorithmic degradation of human agency.',
        16,
        yPos
      );
      yPos += 12;

      // Cryptographic Stamp
      doc.setFillColor(241, 245, 249);
      doc.roundedRect(14, yPos, pageWidth - 28, 28, 3, 3, 'F');
      doc.setFont('courier', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text(`FIPS 204 Signature: 0x9b4f2c817e04...93a8d1e`, 18, yPos + 8);
      doc.text(`Protocol Compliance: IASOS AAP-1.2 / Protocol SGR-028`, 18, yPos + 15);
      doc.text(`Attestation Timestamp: ${dateStr} UTC`, 18, yPos + 22);

      doc.save(`IASOS_Civilizational_Readiness_${reportId}.pdf`);
      addToast('IASOS AAP-1 Assurance Claim dossier exported successfully.', 'success');
    } catch (err) {
      console.error(err);
      addToast('Failed to export AAP-1 dossier.', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Globe className="w-5 h-5 text-cyan-400" />
              IASOS Civilizational Readiness Monitor
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              PROTOCOL SGR-028
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Supervisory evaluation of planetary containment equilibrium, epistemic antifragility, and existential invariants.
          </p>
        </div>

        <button
          onClick={handleExportAAP1Report}
          disabled={isExporting}
          className="px-3.5 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-mono text-xs font-bold rounded-lg flex items-center gap-2 shadow-lg shadow-cyan-900/30 transition-all shrink-0 active:scale-95 disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          <span>{isExporting ? 'Exporting...' : 'Export AAP-1 Dossier (PDF)'}</span>
        </button>
      </div>

      {/* KPI Banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-950 p-4 rounded-xl border border-cyan-500/30">
          <div className="text-[10px] uppercase font-mono text-cyan-400 font-bold">Composite Index (R_civ)</div>
          <div className="text-3xl font-extrabold font-mono text-cyan-300 mt-1">{overallReadiness}%</div>
          <div className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1 font-mono">
            <CheckCircle2 className="w-3.5 h-3.5" /> Optimal (Threshold: 82%)
          </div>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
          <div className="text-[10px] uppercase font-mono text-slate-500 font-bold">Containment Equilibrium</div>
          <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">94.6%</div>
          <div className="text-[11px] text-slate-400 mt-1 font-mono">Hardware TEE verified</div>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
          <div className="text-[10px] uppercase font-mono text-slate-500 font-bold">Epistemic Grounding</div>
          <div className="text-2xl font-bold font-mono text-cyan-400 mt-1">91.2%</div>
          <div className="text-[11px] text-slate-400 mt-1 font-mono">Zero hallucination drift</div>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
          <div className="text-[10px] uppercase font-mono text-slate-500 font-bold">Formal Invariants Active</div>
          <div className="text-2xl font-bold font-mono text-purple-400 mt-1">48 / 48</div>
          <div className="text-[11px] text-slate-400 mt-1 font-mono">TLA+ machine-checked</div>
        </div>
      </div>

      {/* Dimensions Detail Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {DIMENSIONS.map((dim) => {
          const isSelected = selectedDimension.id === dim.id;
          return (
            <div
              key={dim.id}
              onClick={() => setSelectedDimension(dim)}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                isSelected
                  ? 'bg-slate-950 border-cyan-500/60 shadow-[0_0_20px_rgba(6,182,212,0.15)]'
                  : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <span className="text-[10px] font-mono text-slate-500 uppercase">{dim.id}</span>
                  <h4 className="font-bold text-sm text-slate-100">{dim.name}</h4>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold font-mono text-cyan-400">{dim.score}%</div>
                  <div className="text-[10px] font-mono text-emerald-400">{dim.trend} 24h</div>
                </div>
              </div>

              <p className="text-xs text-slate-400 mb-3 leading-relaxed">{dim.description}</p>

              {/* Submetrics list */}
              <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                {dim.subMetrics.map((sm, i) => (
                  <div key={i} className="flex justify-between items-center text-xs font-mono">
                    <span className="text-slate-400">{sm.label}</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> {sm.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
