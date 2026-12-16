import React, { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useGovernance } from '../../contexts/GovernanceContext';
import { usePersonas } from '../../contexts/PersonaContext';
import {
  CONTROL_DOMAINS,
  COMPLIANCE_FRAMEWORKS,
  FILING_METADATA,
  TOPLINE_METRICS,
  LEDGER_AUDIT_TRAIL
} from '../../data/gienData';

interface PageDossierMetadata {
  docCode: string;
  sectionTitle: string;
  regulatoryFocus: string[];
  abstractSummary: string;
}

const PAGE_DOSSIER_CATALOG: Record<string, PageDossierMetadata> = {
  '/dashboard': {
    docCode: 'GIEN-DOS-01-BRIEF',
    sectionTitle: 'Executive Supervisory Brief & Systemic Posture',
    regulatoryFocus: ['EU AI Act (Reg. 2024/1689)', 'DORA (Reg. 2022/2554)', 'GDPR', 'NIS2'],
    abstractSummary:
      'Conveys the 24-hour consolidated systemic-risk telemetry posture ending 09:00 UTC, regulatory compliance saturation across Control Domains CD-01 through CD-10, and real-time GIEN-ZTAI-02 remediation telemetry.'
  },
  '/risk-indices': {
    docCode: 'GIEN-DOS-02-TELEMETRY',
    sectionTitle: 'Systemic-Risk Telemetry & Drift Index Analysis',
    regulatoryFocus: ['EU AI Act Art. 15 & 55', 'DORA Art. 6', 'Basel III/IV', 'Fed SR 26-2'],
    abstractSummary:
      'Documents real-time index trajectories for S_sys, G-SRI, C-SRI, CGR-I, CCR-I, G-SRI-VII, A-SRI, P-SRI, p(doom), Δ_drift, and Δ_OSCAL against statutory macro-prudential thresholds.'
  },
  '/compliance': {
    docCode: 'GIEN-DOS-03-COMPLIANCE',
    sectionTitle: 'Cross-Jurisdictional Compliance Matrix & OSCAL 1.1.2 Validation',
    regulatoryFocus: ['EU AI Act', 'DORA', 'GDPR', 'NIS2', 'NIST AI RMF', 'ISO/IEC 42001'],
    abstractSummary:
      'Maps executable OPA-Rego policy gates and OSCAL 1.1.2 System Security Plan controls across core European Union directives and global financial/treaty frameworks.'
  },
  '/governance-stacks': {
    docCode: 'GIEN-DOS-04-STACKS',
    sectionTitle: 'Omni-Sentinel v2.4 & Aegis-ZK Governance Stack Topology',
    regulatoryFocus: ['DORA Art. 9', 'NIS2 Art. 21', 'EU AI Act Art. 14', 'ISO/IEC 42001'],
    abstractSummary:
      'Details runtime defense-in-depth enforcement across StaR-MoE safety-expert routing guards, eBPF service meshes, and FIDO2 Level-3 hardware circuit breakers.'
  },
  '/control-domains': {
    docCode: 'GIEN-DOS-05-DOMAINS',
    sectionTitle: 'GIEN Control Domains (CD-01–CD-10) & GIEN-ZTAI-02 Remediation',
    regulatoryFocus: ['DORA Art. 9', 'NIS2 Art. 21(2)(e)', 'EU AI Act Art. 10–15', 'GDPR Art. 32'],
    abstractSummary:
      'Audits compliance scores, active primitives, and sub-control remediation for all 10 GIEN control domains, highlighting constant-time KV-cache isolation progress for GIEN-ZTAI-02.'
  },
  '/cryptographic-integrity': {
    docCode: 'GIEN-DOS-06-PQC-ZK',
    sectionTitle: 'Post-Quantum WORM Merkle-DAG, zkML & RTEE Attestation Ledger',
    regulatoryFocus: ['NIST FIPS 203/204/205', 'SEC Rule 17a-4(f)', 'DORA Art. 12', 'GDPR Art. 32'],
    abstractSummary:
      'Substantiates immutable Merkle-DAG audit ledger integrity using ML-KEM-1024, ML-DSA-87, SLH-DSA, Groth16/STARK/SnarkPack zkML verification, and SEV-SNP/TDX/H100 CC quotes.'
  },
  '/digital-twin': {
    docCode: 'GIEN-DOS-07-DTWIN',
    sectionTitle: 'Supervisory Digital Twin Panels 13–15 Stress-Test Outcomes',
    regulatoryFocus: ['DORA Art. 24–27 (TLPT)', 'EU AI Act Art. 55', 'Basel III/IV', 'CFE-1.0'],
    abstractSummary:
      'Records stress-test telemetry across cross-G-SIFI liquidity cascades (Panel 13), adversarial prompt-injection swarms (Panel 14), and quantum harvest-now-decrypt-later shocks (Panel 15).'
  },
  '/scenario-planner': {
    docCode: 'GIEN-DOS-08-SCENARIO',
    sectionTitle: 'Counterfactual Policy Simulation & What-If Supervisory Sandbox',
    regulatoryFocus: ['EU AI Act Art. 9', 'Fed SR 11-7', 'DORA Art. 25', 'Protocol SGR-028'],
    abstractSummary:
      'Summarizes simulated OPA Rego parameter variations, phase-transition resilience curves, and counterfactual systemic-risk containment margins.'
  },
  '/constitutional': {
    docCode: 'GIEN-DOS-09-CONSTITUTION',
    sectionTitle: 'Treaty-Grade Constitutional Invariants & TLA+ Formal Proofs',
    regulatoryFocus: ['CFE-1.0', 'Protocol SGR-028', 'EU AI Act Art. 14', 'ICGC/GASO'],
    abstractSummary:
      'Verifies all 24 TLA+/Apalache constitutional invariants, Intervention Proof Verifier smart-contract commitments, and threshold zero-knowledge supervisory voting.'
  },
  '/prompt-architect': {
    docCode: 'GIEN-DOS-10-PROMPT-GOV',
    sectionTitle: 'Prompt Architect Governance, Jurisdiction Tagging & SEC 17a-4 Audit Trail',
    regulatoryFocus: ['EU AI Act Art. 11–13', 'DORA', 'NIS2', 'SEC Rule 17a-4'],
    abstractSummary:
      'Aggregates active prompt template specifications, regulatory jurisdiction bindings, signed JSON-LD supply-chain manifests, and tamper-evident SEC Rule 17a-4 audit records.'
  },
  '/submission-packages': {
    docCode: 'GIEN-DOS-11-FILINGS',
    sectionTitle: 'Supervisory College Submission Package & Annex IV Evidence Bundle',
    regulatoryFocus: ['EU AI Act Annex IV', 'DORA Art. 19', 'GDPR Art. 35', 'NIS2 Art. 23'],
    abstractSummary:
      'Consolidates formal supervisory college filing metadata, PQC-signed JSON-LD/OSCAL manifests, and cross-jurisdictional attestation receipts.'
  },
  '/long-horizon': {
    docCode: 'GIEN-DOS-12-HORIZON',
    sectionTitle: 'Long-Horizon GIEN Architecture Roadmap (2026–2035 & 2035–2100+)',
    regulatoryFocus: ['CFE-1.0', 'Protocol SGR-028', 'Interstellar Accord', 'Ω-GAR Architecture'],
    abstractSummary:
      'Outlines phased civilizational and multiversal governance transitions from Phase VI-δ through Ω-GAR asynchronous delay-tolerant Merkle-DAG consensus.'
  }
};

export const PrintablePageDossierSummary: React.FC = () => {
  const location = useLocation();
  const {
    role,
    phase,
    evaluationWindow,
    liveRiskIndices,
    supervisoryNotes,
    auditLogs,
    overallGovernancePosture
  } = useGovernance();
  const { templates, governanceAuditLog } = usePersonas();

  const meta = useMemo<PageDossierMetadata>(() => {
    return (
      PAGE_DOSSIER_CATALOG[location.pathname] || {
        docCode: 'GIEN-DOS-GEN',
        sectionTitle: 'GIEN / Omni-Sentinel Supervisory Briefing Summary',
        regulatoryFocus: ['EU AI Act', 'DORA', 'GDPR', 'NIS2'],
        abstractSummary: 'Standardized printable regulatory summary dossier for the active supervisory module.'
      }
    );
  }, [location.pathname]);

  const pageNotes = useMemo(
    () => supervisoryNotes.filter((n) => n.pagePath === location.pathname || n.pagePath === 'all'),
    [supervisoryNotes, location.pathname]
  );

  const printedAtUTC = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
  const topRisks = liveRiskIndices.slice(0, 6);
  const recentAuditEntries = auditLogs.slice(0, 4);

  return (
    <section
      aria-label="Printable Physical Dossier Summary"
      className="print-only print-card rounded-none p-6 mb-6 text-slate-900 bg-white space-y-5 font-sans"
    >
      {/* Physical Dossier Masthead */}
      <div className="border-b-2 border-slate-900 pb-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-widest text-slate-600">
            GIEN Planetary Governance Mesh · Omni-Sentinel v2.4 · Physical Supervisory Dossier
          </p>
          <h1 className="text-xl font-bold text-slate-950 mt-1">{meta.sectionTitle}</h1>
          <p className="text-xs text-slate-700 mt-1 leading-relaxed max-w-2xl">{meta.abstractSummary}</p>
        </div>

        <div className="text-right font-mono text-[10px] text-slate-800 space-y-0.5 shrink-0 border border-slate-400 px-3 py-2">
          <div className="font-bold text-slate-950">{meta.docCode}</div>
          <div>Archive: {FILING_METADATA.filingReference}</div>
          <div>Epoch Phase: {phase} · Posture: {overallGovernancePosture}</div>
          <div>Perspective: {role.toUpperCase()}</div>
          <div>Window: {evaluationWindow}</div>
          <div>Generated: {printedAtUTC}</div>
        </div>
      </div>

      {/* Priority Statutory Perimeter */}
      <div className="border border-slate-300 px-3 py-2 text-[11px] font-mono text-slate-800 flex flex-wrap items-center justify-between gap-2 print-break-avoid">
        <span>
          <strong>Primary Regulatory Perimeter:</strong> {meta.regulatoryFocus.join(' · ')}
        </span>
        <span>
          <strong>Compliance Aggregate:</strong> {TOPLINE_METRICS.overallComplianceScore}% ({TOPLINE_METRICS.constitutionalInvariantsVerified}/{TOPLINE_METRICS.totalInvariants} TLA+ Invariants)
        </span>
      </div>

      {/* Live Systemic-Risk Snapshot Table */}
      <div className="print-break-avoid">
        <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900 mb-2">
          1. Systemic-Risk Telemetry Snapshot [SIMULATED PLACEHOLDER]
        </h2>
        <table className="w-full border-collapse border border-slate-400 text-[11px] font-mono">
          <thead>
            <tr className="bg-slate-100 text-slate-900">
              <th className="border border-slate-400 px-2 py-1 text-left">Index</th>
              <th className="border border-slate-400 px-2 py-1 text-left">Title</th>
              <th className="border border-slate-400 px-2 py-1 text-right">Current</th>
              <th className="border border-slate-400 px-2 py-1 text-right">24h Peak</th>
              <th className="border border-slate-400 px-2 py-1 text-left">Ceiling</th>
              <th className="border border-slate-400 px-2 py-1 text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            {topRisks.map((idx) => (
              <tr key={idx.id}>
                <td className="border border-slate-300 px-2 py-1 font-bold">{idx.symbol}</td>
                <td className="border border-slate-300 px-2 py-1">{idx.name}</td>
                <td className="border border-slate-300 px-2 py-1 text-right tabular-nums">
                  {typeof idx.currentValue === 'number' ? idx.currentValue.toPrecision(4) : idx.currentValue}
                </td>
                <td className="border border-slate-300 px-2 py-1 text-right tabular-nums">
                  {typeof idx.peak24h === 'number' ? idx.peak24h.toPrecision(4) : idx.peak24h}
                </td>
                <td className="border border-slate-300 px-2 py-1">{idx.thresholdLabel}</td>
                <td className="border border-slate-300 px-2 py-1 text-center font-bold">{idx.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Control Domains & Framework Posture Summary */}
      <div className="grid grid-cols-2 gap-4 print-break-avoid">
        <div>
          <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900 mb-2">
            2. GIEN Control Domains (CD-01–CD-10)
          </h2>
          <table className="w-full border-collapse border border-slate-400 text-[10px] font-mono">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-400 px-2 py-1 text-left">Domain</th>
                <th className="border border-slate-400 px-2 py-1 text-right">Score</th>
                <th className="border border-slate-400 px-2 py-1 text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {CONTROL_DOMAINS.map((cd) => (
                <tr key={cd.id}>
                  <td className="border border-slate-300 px-2 py-0.5">
                    {cd.id}: {cd.name}
                  </td>
                  <td className="border border-slate-300 px-2 py-0.5 text-right tabular-nums">
                    {cd.complianceScore}%
                  </td>
                  <td className="border border-slate-300 px-2 py-0.5 text-center font-bold">
                    {cd.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-3">
          <div>
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900 mb-2">
              3. Priority Statutory Frameworks ({COMPLIANCE_FRAMEWORKS.length} Active)
            </h2>
            <table className="w-full border-collapse border border-slate-400 text-[10px] font-mono">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-400 px-2 py-1 text-left">Framework</th>
                  <th className="border border-slate-400 px-2 py-1 text-right">Controls</th>
                </tr>
              </thead>
              <tbody>
                {COMPLIANCE_FRAMEWORKS.slice(0, 6).map((fw) => (
                  <tr key={fw.id}>
                    <td className="border border-slate-300 px-2 py-0.5">
                      {fw.shortName} ({fw.jurisdiction})
                    </td>
                    <td className="border border-slate-300 px-2 py-0.5 text-right tabular-nums">
                      {fw.compliantCount}/{fw.totalControls}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border border-slate-300 p-2 text-[10px] font-mono">
            <div className="font-bold text-slate-900 mb-1">
              Cryptographic &amp; Prompt Governance Ledger Seal
            </div>
            <div>Merkle Root: {FILING_METADATA.merkleRoot.slice(0, 34)}...</div>
            <div>Latest Block: #{LEDGER_AUDIT_TRAIL[0]?.blockNumber} ({LEDGER_AUDIT_TRAIL[0]?.pqcSignatureAlgo})</div>
            <div>
              Managed Templates: {templates.length} · SEC 17a-4 Audit Records: {governanceAuditLog.length}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Audit Entries & Page Notes */}
      <div className="print-break-avoid space-y-2">
        <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900">
          4. Recent Verified Audit Trail &amp; Supervisory Observations
        </h2>
        <div className="border border-slate-300 divide-y divide-slate-200 text-[10px] font-mono">
          {recentAuditEntries.map((entry) => (
            <div key={entry.id} className="px-2.5 py-1.5 flex items-start justify-between gap-3">
              <div>
                <strong>[{entry.eventType}]</strong> {entry.targetResource} — {entry.actionSummary}
              </div>
              <span className="shrink-0 text-slate-600">{entry.timestampUTC}</span>
            </div>
          ))}
          {pageNotes.slice(0, 3).map((note) => (
            <div key={note.id} className="px-2.5 py-1.5 bg-slate-50">
              <strong>[SUPERVISORY NOTE · {note.category}]</strong> {note.transcript}{' '}
              <span className="text-slate-600">({note.timestampUTC})</span>
            </div>
          ))}
        </div>
      </div>

      {/* Physical Wet-Ink / Digital Attestation Block */}
      <div className="grid grid-cols-3 gap-4 pt-3 border-t-2 border-slate-900 text-[10px] font-mono print-break-avoid">
        <div>
          <div className="font-bold text-slate-900">Lead AI Governance Architect</div>
          <div className="text-slate-700 mt-1">{FILING_METADATA.leadArchitect}</div>
          <div className="border-b border-slate-400 mt-5 mb-1" />
          <div className="text-slate-500">Signature / Hardware Token ID</div>
        </div>
        <div>
          <div className="font-bold text-slate-900">Chief AI Safety &amp; Compliance Officer</div>
          <div className="text-slate-700 mt-1">{FILING_METADATA.complianceOfficer}</div>
          <div className="border-b border-slate-400 mt-5 mb-1" />
          <div className="text-slate-500">Signature / WORM Archive Seal</div>
        </div>
        <div>
          <div className="font-bold text-slate-900">Joint Supervisory College Observer</div>
          <div className="text-slate-700 mt-1">{FILING_METADATA.supervisoryDelegate}</div>
          <div className="border-b border-slate-400 mt-5 mb-1" />
          <div className="text-slate-500">Countersignature &amp; UTC Timestamp</div>
        </div>
      </div>
    </section>
  );
};
