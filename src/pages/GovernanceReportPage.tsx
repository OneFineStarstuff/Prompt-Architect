import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  BookOpen,
  Download,
  FileText,
  Layers,
  Network,
  Activity,
  Sparkles,
  Scale,
  AlertTriangle,
  Cpu,
  Lock,
  GitBranch,
  RefreshCw,
  ArrowRight,
  Sliders,
  Code2,
  Copy,
  Check,
} from 'lucide-react';
import { exportFormalTechnicalReportPDF } from '../utils/reportExporter';
import {
  exportGovernanceReportDossierPDF,
  computeGovernanceReportDigest,
  RegulatorySignatureBlock,
} from '../utils/governanceReportPdfExporter';
import { CryptographicSealBadge } from '../components/ui/CryptographicSealBadge';
import { useToast } from '../components/ui/Toast';
import { useGovernance } from '../contexts/GovernanceContext';
import { ContinuousMonitoringLoopsPanel } from '../components/common/ContinuousMonitoringLoopsPanel';
import { PQCSpecificationPanel } from '../components/common/PQCSpecificationPanel';
import { DailyGienDossierPanel } from '../components/common/DailyGienDossierPanel';
import { TaggedDocument } from '../components/common/TaggedDocument';
import { ComplianceInteractionAuditPanel } from '../components/common/ComplianceInteractionAuditPanel';
import { logComplianceInteraction } from '../utils/complianceAuditLogger';

type ReportTab =
  | 'overview'
  | 'literature'
  | 'frameworks'
  | 'concerns'
  | 'csuite'
  | 'architecture'
  | 'pqc'
  | 'eaip'
  | 'cee-roadmap'
  | 'monitoring'
  | 'eu-ci-dossier';

interface StatutoryTraceRow {
  traceId: string;
  regime: string;
  enforceability: string;
  clauses: string;
  oscalMapping: string;
  retention: string;
  architectureAdaptation: string;
}

const STATUTORY_TRACEABILITY_MATRIX: StatutoryTraceRow[] = [
  {
    traceId: 'TR-EUAI-14',
    regime: 'EU AI Act (Reg. 2024/1689)',
    enforceability: 'Binding · 2025–2027 Staged',
    clauses: 'Art. 9 Risk Mgmt, Art. 12 Logging, Art. 14 Human Oversight, Art. 51–55 GPAI, Annex IV',
    oscalMapping: 'OSCAL v1.2.3 SSP AU-2, CM-3, CA-7',
    retention: '10 yrs post-market',
    architectureAdaptation: 'Dual-operator override (8.4 ms trip) + SnarkPack demographic parity proofs.',
  },
  {
    traceId: 'TR-DORA-09',
    regime: 'EU DORA (Reg. 2022/2554)',
    enforceability: 'Binding · Enforced Jan 2025',
    clauses: 'Art. 9 ICT Protection, Art. 17–19 Incident Reporting, Art. 26 TLPT Red-Teaming',
    oscalMapping: 'OSCAL v1.2.3 AR IR-4, CP-2, SI-7',
    retention: '5–7 yrs ICT logs',
    architectureAdaptation: 'OS-TASK-02 enclave isolation + Supervisory Digital Twin Panels 13–15 stress tests.',
  },
  {
    traceId: 'TR-NIS2-21',
    regime: 'EU NIS2 Directive (2022/2555)',
    enforceability: 'Binding · Transposed 2024–2026',
    clauses: 'Art. 21 Cybersecurity Risk Mgmt, Art. 23 Early Warning (24h / 72h Notice)',
    oscalMapping: 'OSCAL v1.2.3 SC-7, SI-4, IA-3',
    retention: '5 yrs incident dossier',
    architectureAdaptation: 'PCR_MATCH=TRUE SEV-SNP/TDX admission + 240 ms pod quarantine.',
  },
  {
    traceId: 'TR-GDPR-17',
    regime: 'EU GDPR (Reg. 2016/679)',
    enforceability: 'Binding · Active',
    clauses: 'Art. 17 Right to Erasure, Art. 22 Automated Decisions, Art. 35 DPIA',
    oscalMapping: 'OSCAL v1.2.3 PM-25, PT-3, SC-28',
    retention: 'Key-shred on erasure',
    architectureAdaptation: 'Zero raw PII in WORM; off-ledger crypto key-shredding preserves SEC 17a-4 integrity.',
  },
  {
    traceId: 'TR-NIST-600',
    regime: 'NIST AI RMF 1.0 & AI 600-1',
    enforceability: 'Federal Baseline / Procurement',
    clauses: 'GOVERN 1.2, MAP 1.1, MEASURE 2.6, MANAGE 4.1, GenAI CBRN & Provenance',
    oscalMapping: 'OSCAL v1.2.3 PL-2, RA-3, CA-7',
    retention: 'Continuous telemetry',
    architectureAdaptation: 'Simulated GIEN S_sys/G-SRI indices + PromptArchitect OPA-Rego safety gates.',
  },
  {
    traceId: 'TR-ISO-42001',
    regime: 'ISO/IEC 42001:2023 (AIMS)',
    enforceability: 'Certifiable AIMS Standard',
    clauses: 'Clauses 6–10 PDCA Cycle, Annex A.8 Control Objectives & AI Impact Assessment',
    oscalMapping: 'OSCAL v1.2.3 PM-1, CA-2, CM-2',
    retention: '3-yr audit cycle',
    architectureAdaptation: 'Control Domains CD-01–CD-10 wired directly into EGRC release sign-offs.',
  },
  {
    traceId: 'TR-SR26-2',
    regime: 'Fed SR 11-7 & SR 26-2 / OCC',
    enforceability: 'US Prudential Supervision',
    clauses: 'Model Inventory, Effective Challenge, GenAI Drift & Vendor Model Validation',
    oscalMapping: 'OSCAL v1.2.3 SA-9, CA-5, SI-2',
    retention: '7 yrs validation ledger',
    architectureAdaptation: 'PromptArchitect Version Diff Drawer + multi-model benchmark vector regression tests.',
  },
  {
    traceId: 'TR-BASEL-239',
    regime: 'Basel III/IV & BCBS 239',
    enforceability: 'Global G-SIFI Capital / Risk',
    clauses: 'Risk Data Aggregation, Operational Risk Resilience & Liquidity Contagion Caps',
    oscalMapping: 'OSCAL v1.2.3 SC-5, CP-9, AU-6',
    retention: '7 yrs supervisory data',
    architectureAdaptation: 'StaR-MoE entropy damping + Panel 13 Flash-Crash circuit breaker replay.',
  },
  {
    traceId: 'TR-FCRA-ECOA',
    regime: 'US FCRA & ECOA (Reg. B)',
    enforceability: 'Binding · US Fair Lending',
    clauses: 'Adverse Action Reason Codes, Non-Discrimination & Disparate Impact Testing',
    oscalMapping: 'OSCAL v1.2.3 AC-2, PT-2, CA-7',
    retention: '25 mos+ credit records',
    architectureAdaptation: 'SnarkPack ±2% demographic parity ZK attestations without leaking proprietary weights.',
  },
  {
    traceId: 'TR-MAS-FEAT',
    regime: 'MAS FEAT & HKMA Fintech 2030 AI²',
    enforceability: 'APAC Financial Supervisory',
    clauses: 'Fairness, Ethics, Accountability, Transparency & GenAI Risk Sandboxes',
    oscalMapping: 'OSCAL v1.2.3 PL-4, AU-3, SI-4',
    retention: '5–7 yrs audit log',
    architectureAdaptation: 'RAGHealthMonitor source attribution + EPISTEMIC_CI < 0.85 human escalation.',
  },
  {
    traceId: 'TR-FCA-SMCR',
    regime: 'UK FCA SM&CR & Consumer Duty',
    enforceability: 'Binding · UK Financial Conduct',
    clauses: 'Senior Manager Prescribed Responsibilities (SMF), Fair Value & Consumer Outcomes',
    oscalMapping: 'OSCAL v1.2.3 PS-6, AC-6, AU-10',
    retention: '6 yrs SMF evidence',
    architectureAdaptation: 'Cryptographically bound dual-operator ML-DSA-87 sign-off + C-Suite fiduciary audit.',
  },
  {
    traceId: 'TR-SEC-17A4',
    regime: 'SEC Rule 17a-4(f) & FINRA 4511',
    enforceability: 'Binding · US Broker-Dealer',
    clauses: 'Non-Rewritable, Non-Erasable WORM Media & Audit-Trail Alternative',
    oscalMapping: 'OSCAL v1.2.3 AU-9, AU-10, MP-4',
    retention: '6–10 yrs S3 Object Lock',
    architectureAdaptation: 'OS-TASK-03 pqc_worm_logger + AWS S3 Compliance Mode + Merkle-DAG lineage.',
  },
  {
    traceId: 'TR-ANSM-AI',
    regime: 'ANSM / EU MDR Clinical AI',
    enforceability: 'Medical / Regulated Safety',
    clauses: 'Locked Clinical Algorithm Boundaries, Change Control & Pharmacovigilance Trace',
    oscalMapping: 'OSCAL v1.2.3 CM-3, CM-5, SI-7',
    retention: '10–15 yrs device life',
    architectureAdaptation: 'Immutable version pinning + clinical RAG deterministic grounding checks.',
  },
  {
    traceId: 'TR-PQC-IR8547',
    regime: 'NIST FIPS 203–205, IR 8547, EO 14412, OMB M-26-15',
    enforceability: 'Federal & Regulated Crypto Migration',
    clauses: 'ML-KEM, ML-DSA, SLH-DSA, SP 800-227 Hybrid KEM, RFC 10024, CBOM Inventory',
    oscalMapping: 'OSCAL v1.2.3 SC-12, SC-13, AU-9',
    retention: '10 yrs PQC key lineage',
    architectureAdaptation: 'CycloneDX 1.6 CBOM + hybrid-to-pure migration gates across KMS & WORM.',
  },
];

const AUDIENCE_LAYERS = [
  {
    layer: 'Layer 1 · Executive Summary',
    audience: 'Board Risk Committee, CRO, CISO & SMFs',
    focus: 'Fiduciary accountability, catastrophic containment posture, penalties, and Horizon 2026–2035 decisions.',
    targetTab: 'overview' as ReportTab,
    secondaryTab: 'csuite' as ReportTab,
  },
  {
    layer: 'Layer 2 · Regulator Evidence',
    audience: 'EU AI Office, EBA/ESMA, Fed/OCC, SEC, FCA, MAS/HKMA, ANSM',
    focus: 'Article-level traceability IDs (TR-*), OSCAL v1.2.3 SSP/AR verification, PQC CBOM, and 6-loop OS-TASK runbook.',
    targetTab: 'frameworks' as ReportTab,
    secondaryTab: 'pqc' as ReportTab,
  },
  {
    layer: 'Layer 3 · Engineering & DevSecOps Appendix',
    audience: 'ML Security, SRE, Platform & Compliance-as-Code Engineers',
    focus: 'OPA-Rego gates, zkML SnarkPack, EAIP envelopes, RAG DevSecOps, and 2026–2035 React/TS/Vite + Firebase blueprint.',
    targetTab: 'cee-roadmap' as ReportTab,
    secondaryTab: 'monitoring' as ReportTab,
  },
];

const FRAMEWORK_CONFLICTS = [
  {
    id: 'CONF-01',
    conflict: 'GDPR Art. 17 Erasure vs. SEC 17a-4(f) / PQC WORM Immutability',
    tension:
      'GDPR mandates deletion of personal data upon request, whereas financial and safety regulations prohibit altering or deleting locked audit blocks.',
    adaptation:
      'Zero raw PII inside Merkle-DAG WORM payloads. Store SHA-384 blind pointers + off-ledger encrypted Vault keys; erasure executes cryptographic key-shredding without mutating WORM ledgers.',
    owner: 'CD-05 · PQC Audit Mesh',
  },
  {
    id: 'CONF-02',
    conflict: 'DORA Art. 9 Sub-Second Circuit Breakers vs. EU AI Act Art. 14 Human Oversight',
    tension:
      'Automated contagion containment requires millisecond cutoffs, whereas Art. 14 mandates meaningful human control over high-risk AI decisions.',
    adaptation:
      'Bounded fail-safe two-stage gate: hardware/seccomp circuit breaker executes fail-closed hold in 8.4 ms, while model re-enablement requires dual-operator human quorum sign-off.',
    owner: 'CD-04 · CD-07 · Emergency Override',
  },
  {
    id: 'CONF-03',
    conflict: 'EU AI Act Annex IV Model Transparency vs. Trade Secret & Weight Security',
    tension:
      'Supervisory disclosures require proof of training parity and hazard evaluation without exposing frontier weights or proprietary parameters.',
    adaptation:
      'Halo2-KZG + SnarkPack zkML execution proofs cryptographically attest demographic parity (±2%) and safety envelope adherence with zero parameter leakage.',
    owner: 'CD-03 · zk-Verified AI Controls',
  },
  {
    id: 'CONF-04',
    conflict: 'Cross-Border Compute Mobility vs. National Sovereign Telemetry (NIS2 / NIST)',
    tension:
      'Multi-region inference routing risks unattested hardware execution outside approved jurisdictional boundaries.',
    adaptation:
      'Mandatory hardware-rooted AMD SEV-SNP / Intel TDX quotes (PCR_MATCH=TRUE) bound to SPIFFE/SPIRE workload identities before weight decryption.',
    owner: 'CD-04 · RTEE Confidential Compute',
  },
];

const COMMUNICATION_PROTOCOL_TIERS = [
  {
    tier: 'Tier 1 · Local Enclave Hold',
    uncertaintyBand: 'EPISTEMIC_CI >= 0.90 · Anomaly Localized',
    channel: 'Automated SEC 17a-4 WORM Event + Internal SRE Quorum',
    protocol:
      'Quarantine unattested pod via PCR_MATCH=FALSE within 240 ms; suppress model promotion without public alarm while preserving forensic memory snapshot.',
  },
  {
    tier: 'Tier 2 · Joint Supervisory College Notice',
    uncertaintyBand: 'EPISTEMIC_CI 0.65–0.89 · Cross-Domain Drift',
    channel: 'OSCAL 1.1.2 Assessment Results + Encrypted College Portal',
    protocol:
      'Transmit signed OSCAL JSON-LD dossier (ML-DSA-87) to EBA, ESMA, AI Office, and Fed supervisors within 4 hours under DORA major ICT incident timelines.',
  },
  {
    tier: 'Tier 3 · Compute Regime Elevation',
    uncertaintyBand: 'S_sys > 0.0800 or Δ_drift > 3.0%',
    channel: 'Sentinel Control Plane Broadcast · 10,000 Hz Prover Sampling',
    protocol:
      'Drop inference serving allocation from 94.2% to 52.0%, mandate 100% full-trace zkML verification, and freeze PromptArchitect template promotions.',
  },
  {
    tier: 'Tier 4 · Extreme Uncertainty / Catastrophic Lock',
    uncertaintyBand: 'p(doom)_kernel > 0 or Uncontained Recursion',
    channel: 'Global Emergency Override (Ctrl+Shift+K) + Sovereign AI Safety Institutes',
    protocol:
      'Immediate weight-access revocation, network pipe severance, and structured hazard briefing balancing public disclosure with dual-use non-proliferation.',
  },
];

const HORIZON_PROFILES = [
  {
    id: '2026',
    label: '2026 Baseline (Current Mesh)',
    containmentScore: 96,
    uncertaintyBand: '±4.2%',
    socioEconomicIndex: '0.0284 (NOMINAL)',
    catastrophicBound: '0.0000 (KERNEL LOCKED)',
    wormTarget: '14,200 TX / Block · 1,024:1 SnarkPack',
    focus: 'Close GIEN-ZTAI-02 microcode rollout (89% → 100%) and enforce PCR_MATCH=TRUE admission gates.',
  },
  {
    id: '2028',
    label: '2028 Frontier Agentic Scale',
    containmentScore: 98,
    uncertaintyBand: '±6.8%',
    socioEconomicIndex: '0.0410 (GUARDED)',
    catastrophicBound: '1.2e-6 (FORMAL TLA+ BOUND)',
    wormTarget: '1.2M Events/sec · Partitioned Hourly Merkle-DAG',
    focus: 'Federated EAIP capability tokens across cross-border G-SIFI agents and continuous SAE circuit monitoring.',
  },
  {
    id: '2031',
    label: '2031 Recursive Autonomy',
    containmentScore: 99,
    uncertaintyBand: '±9.5%',
    socioEconomicIndex: '0.0525 (MONITORED)',
    catastrophicBound: '< 1.0e-7 (MATHEMATICAL PROOF)',
    wormTarget: '12M Events/sec · Hardware HSM Recursive Rollups',
    focus: 'Zero-trust hardware enclave federation with formal weak-to-strong oversight debate proofs anchored to S3 WORM.',
  },
  {
    id: '2035',
    label: '2035 Sovereign Mesh Equilibrium',
    containmentScore: 99.9,
    uncertaintyBand: '±3.1%',
    socioEconomicIndex: '0.0190 (STABILIZED)',
    catastrophicBound: '0.0000 (INVARIANT PROVEN)',
    wormTarget: '100M Events/sec · Sharded PQC Treaty Ledgers',
    focus: 'Autonomous treaty compliance-as-code with real-time global compute ledger verification.',
  },
];

export const GovernanceReportPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ReportTab>('overview');
  const [selectedHorizon, setSelectedHorizon] = useState<string>('2026');
  const [isExporting, setIsExporting] = useState(false);
  const [showTaggedDossier, setShowTaggedDossier] = useState(false);
  const [copiedTaggedXml, setCopiedTaggedXml] = useState(false);
  const [showPdfOptions, setShowPdfOptions] = useState(false);
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL · REGULATOR REVIEW');
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.12);
  const [lastPdfSeal, setLastPdfSeal] = useState<string | null>(null);
  const [signatureBlocks, setSignatureBlocks] = useState<RegulatorySignatureBlock[]>([
    {
      role: 'Lead AI Governance Architect',
      signerName: 'Dr. A. Vance, CISSP-ISSAP',
      organization: 'Sentinel Enterprise Mesh',
      jurisdiction: 'Global',
    },
    {
      role: 'Chief AI Safety & Compliance Officer',
      signerName: 'M. El-Amin, Esq.',
      organization: 'Regulatory Affairs Office',
      jurisdiction: 'EU AI Act / DORA',
    },
    {
      role: 'Supervisory College Joint Observer',
      signerName: 'H. Lindqvist, CISA',
      organization: 'Independent Audit College',
      jurisdiction: 'NIST / ISO 42001',
    },
  ]);
  const { addToast } = useToast();
  const { liveRiskIndices, computeMode } = useGovernance();

  const liveMetrics = useMemo(() => {
    const findVal = (id: string, fallback: number) =>
      liveRiskIndices.find((idx) => idx.id === id)?.currentValue ?? fallback;
    return {
      sSys: findVal('s_sys', 0.0412),
      gSri: findVal('g_sri', 0.0284),
      pDoomKernel: findVal('p_doom_kernel', 0),
      deltaOscal: findVal('delta_oscal', 0.0042),
    };
  }, [liveRiskIndices]);

  const activeHorizonProfile =
    HORIZON_PROFILES.find((h) => h.id === selectedHorizon) ?? HORIZON_PROFILES[0];

  const reportTitle = 'Navigating the Landscape of AI Safety and Global Governance';
  const reportAbstract =
    `Regulator-ready technical report and Sentinel/GIEN v2.4 Enterprise AI Reference Architecture covering ` +
    `high-assurance RAG observability, systemic-risk telemetry (S_sys=${liveMetrics.sSys.toFixed(4)}, ` +
    `G-SRI=${liveMetrics.gSri.toFixed(4)}, p(doom)_kernel=${liveMetrics.pDoomKernel.toFixed(4)}, Δ_OSCAL=${liveMetrics.deltaOscal.toFixed(4)}), ` +
    `20-regime cross-jurisdictional conformity (EU AI Act, DORA, NIST AI RMF, ISO 42001, Basel III/IV, Fed SR 11-7/26-2, SEC 17a-4), ` +
    `EAIP agent capability protocols, zkML SnarkPack proofs, and PQC Merkle-DAG WORM audit scalability (2026–2035).`;

  const reportTaggedContent = useMemo(
    () =>
      [
        '1. DEVSECOPS & HIGH-ASSURANCE RAG GOVERNANCE [PROD / VERIFIED]',
        '- PromptArchitect enforces versioned prompt governance, side-by-side animated token diffing, live Clarity/Tone/Effectiveness scorecards, automated cross-model cost/latency scoring, SHA-256 JSON archive backups, and API key rotation audit trails.',
        '- Cognitive Execution Environment (CEE) binds active learning (EPISTEMIC_CI < 0.85 human review) and bounded RLHF workflow recommendations to NIST FIPS 204 ML-DSA-87 WORM audit trails.',
        '',
        '2. 24H SYSTEMIC RISK TELEMETRY & AGI/ASI CONTAINMENT (ENDING 09:00 UTC) [FICTIONAL CONSTRUCT / SIMULATED PLACEHOLDERS]',
        `- Active Compute Regime: ${computeMode} | Aggregate S_sys: ${liveMetrics.sSys.toFixed(4)} | Global G-SRI: ${liveMetrics.gSri.toFixed(4)} | Kernel Catastrophic Bound p(doom)_kernel: ${liveMetrics.pDoomKernel.toFixed(4)} | Δ_OSCAL: ${liveMetrics.deltaOscal.toFixed(4)}.`,
        '- Enforces AMD SEV-SNP / Intel TDX PCR_MATCH=TRUE hardware admission gates, StaR-MoE router entropy damping, GIEN-ZTAI-02 enclave closure (89% -> 96.4%), 8.4 ms kill-switch override (Ctrl+Shift+K), and Digital Twin Panels 13–15 stress checks.',
        '',
        '3. TREATY & CONSTITUTIONAL VERIFICATION (CFE-1.0 & PROTOCOL SGR-028) [FICTIONAL CONSTRUCT]',
        '- Formal TLA+ / Apalache invariants (CI-001 through CI-024), Transcript Registry epoch anchoring, Intervention Proof Verifier smart-contract verification, and zero-knowledge quorum voting readiness.',
        '',
        '4. OFFICIAL EU AI ACT (REG. 2024/1689) & DORA (REG. 2022/2554) CI TRUST BACKBONE [REAL STATUTORY BASELINE]',
        '- Grounded in EUR-Lex OJ L 2024/1689 (2025 prohibited AI & GPAI, Aug 2026 general/Annex III application, 2027 Annex I) and DORA OJ L 333 Reg. 2022/2554 (enforced Jan 17, 2025: Art. 5–16 ICT Risk, Art. 17–23 Incident Reporting, Art. 24–27 TLPT).',
        `- Horizon Target (${activeHorizonProfile.label}): Containment ${activeHorizonProfile.containmentScore}% | Uncertainty ${activeHorizonProfile.uncertaintyBand} | WORM Throughput: ${activeHorizonProfile.wormTarget}.`,
        '- Quarterly Maxim: "One decision. One quarter. One lever. Guard the Invariants. Honor the Quorum. Transmit the Proof. The future is verifiable. Let\'s get to work"',
      ].join('\n'),
    [computeMode, liveMetrics, activeHorizonProfile]
  );

  const buildXmlTaggedDossier = () =>
    [
      `<title>${reportTitle}</title>`,
      `<abstract>\n${reportAbstract}\n</abstract>`,
      `<content>\n${reportTaggedContent}\n</content>`,
    ].join('\n\n');

  const handleCopyTaggedXml = async () => {
    try {
      await navigator.clipboard.writeText(buildXmlTaggedDossier());
      setCopiedTaggedXml(true);
      logComplianceInteraction({
        page: 'GovernanceReport',
        action: 'COPY_TAGGED_XML',
        target: reportTitle,
        actor: 'Report Viewer',
        details: 'Copied <title>/<abstract>/<content> dossier XML to clipboard.',
      });
      addToast('Copied <title>, <abstract>, <content> tagged dossier to clipboard.', 'success');
      window.setTimeout(() => setCopiedTaggedXml(false), 2000);
    } catch {
      addToast('Clipboard write permission denied.', 'error');
    }
  };

  const handleDownloadTaggedXml = () => {
    const blob = new Blob([buildXmlTaggedDossier()], { type: 'application/xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Navigating_the_Landscape_of_AI_Safety_and_Global_Governance.xml';
    a.click();
    URL.revokeObjectURL(url);
    logComplianceInteraction({
      page: 'GovernanceReport',
      action: 'DOWNLOAD_TAGGED_XML',
      target: 'Navigating_the_Landscape_of_AI_Safety_and_Global_Governance.xml',
      actor: 'Report Viewer',
      details: 'Exported tagged XML technical dossier.',
    });
    addToast('Downloaded <title>/<abstract>/<content> regulator-ready dossier (.xml).', 'success');
  };

  const handleDownloadPDF = async (fullDossier = true) => {
    setIsExporting(true);
    addToast('Generating watermarked regulator-ready technical dossier...', 'info');
    try {
      if (fullDossier) {
        const digest = await computeGovernanceReportDigest(
          `${activeTab}|${selectedHorizon}|${watermarkText}|${JSON.stringify(signatureBlocks)}`
        );
        const filename = exportGovernanceReportDossierPDF({
          includeAllDomains: true,
          selectedModule: activeTab,
          watermarkText,
          watermarkOpacity,
          signatureBlocks,
          canonicalDigest: digest,
        });
        setLastPdfSeal(digest);
        logComplianceInteraction({
          page: 'GovernanceReport',
          action: 'EXPORT_REGULATOR_DOSSIER_PDF',
          target: filename || activeTab,
          actor: signatureBlocks[0]?.signerName || 'Report Viewer',
          details: `Exported watermarked multi-page PDF dossier from tab "${activeTab}" (SHA-256 ${digest.slice(0, 12)}…).`,
        });
        addToast(
          'Watermarked regulator dossier PDF with signature blocks and SHA-256 seal exported.',
          'success'
        );
      } else {
        exportFormalTechnicalReportPDF();
        logComplianceInteraction({
          page: 'GovernanceReport',
          action: 'EXPORT_MODULE_SUMMARY_PDF',
          target: activeTab,
          actor: 'Report Viewer',
          details: `Exported concise technical report PDF from tab "${activeTab}".`,
        });
        addToast('Generated and downloaded formal technical report PDF', 'success');
      }
    } catch (err) {
      console.error(err);
      addToast('Failed to export PDF dossier', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const tabs: Array<{ id: ReportTab; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'overview', label: '1. Abstract & AGI Protocol', icon: FileText },
    { id: 'literature', label: '2. Alignment & SAEs', icon: Sparkles },
    { id: 'frameworks', label: '3. Frameworks & Traceability', icon: Scale },
    { id: 'concerns', label: '4. AGI/ASI Risk Scorer', icon: AlertTriangle },
    { id: 'csuite', label: '5. C-Suite & Fiduciary', icon: BookOpen },
    { id: 'architecture', label: '6. Sentinel v2.4 Stack', icon: Layers },
    { id: 'pqc', label: '7. PQC Spec & CBOM', icon: Lock },
    { id: 'eaip', label: '8. EAIP Standard', icon: Network },
    { id: 'cee-roadmap', label: '9. CEE & 2026–2035 Plan', icon: GitBranch },
    { id: 'monitoring', label: '10. OS-TASK-01..06 Runbook', icon: RefreshCw },
    { id: 'eu-ci-dossier', label: '11. 24h Dossier & EU 2024/1689 · DORA', icon: Shield },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Hero Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 lg:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs font-bold uppercase tracking-wider mb-2">
              <Shield className="w-4 h-4" /> Formal Technical Report &amp; Enterprise AI Reference Architecture
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold text-slate-100 font-sans tracking-tight">
              Navigating the Landscape of AI Safety and Global Governance
            </h1>
            <p className="text-sm text-slate-400 mt-2 max-w-3xl leading-relaxed">
              Sentinel/GIEN v2.4 Enterprise AI Reference Architecture &amp; 2026–2035 Regulator-Ready Dossier across EU AI Act (2024/1689), DORA (2022/2554), NIST AI RMF, ISO/IEC 42001, EAIP, zkML, and PQC WORM audit ledgers.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowTaggedDossier((prev) => !prev)}
              className={`px-3.5 py-2 rounded-lg font-bold text-xs flex items-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                showTaggedDossier
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'bg-slate-800 hover:bg-slate-700 text-indigo-200 border-slate-700'
              }`}
              title="Toggle regulator-ready <title>, <abstract>, <content> tagged view and XML export"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>{showTaggedDossier ? 'Hide Tagged Dossier' : 'View Tagged <title>/<abstract>/<content>'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowPdfOptions((prev) => !prev)}
              className={`px-3.5 py-2 rounded-lg font-bold text-xs flex items-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                showPdfOptions
                  ? 'bg-amber-600 border-amber-500 text-white'
                  : 'bg-slate-800 hover:bg-slate-700 text-amber-200 border-slate-700'
              }`}
              title="Configure custom diagonal PDF watermark and regulatory signature blocks"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Watermark &amp; Signatures</span>
            </button>
            <button
              type="button"
              onClick={() => void handleDownloadPDF(false)}
              disabled={isExporting}
              className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 border border-slate-700 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
              title="Download concise technical report summary"
            >
              <FileText className="w-3.5 h-3.5 text-cyan-400" />
              <span>Module Summary</span>
            </button>
            <button
              type="button"
              onClick={() => void handleDownloadPDF(true)}
              disabled={isExporting}
              className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
              title="Generate full multi-page regulator-ready technical dossier across all 10 GIEN Control Domains"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isExporting ? 'Generating Dossier...' : 'Export Regulator Dossier (PDF)'}</span>
            </button>
          </div>
        </div>

        {/* Custom PDF Watermark & Regulatory Signature Block Configurator */}
        {showPdfOptions && (
          <div className="mt-5 rounded-xl border border-amber-700/50 bg-slate-950/90 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-mono font-bold text-amber-300 uppercase tracking-wider">
                PDF Export Options — Custom Watermark &amp; Regulatory Signature Blocks
              </div>
              {lastPdfSeal && (
                <CryptographicSealBadge digest={lastPdfSeal} algorithm="SHA-256" label="Last PDF Seal" compact />
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="md:col-span-2 space-y-1">
                <label className="text-[11px] font-mono text-slate-400 block">
                  Diagonal Watermark Text (stamped across all pages)
                </label>
                <input
                  type="text"
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  placeholder="e.g., CONFIDENTIAL · EU AI ACT AUDIT"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono text-slate-100 focus:border-amber-400 focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-mono text-slate-400 flex items-center justify-between">
                  <span>Watermark Opacity</span>
                  <span className="text-cyan-300 tabular-nums">{Math.round(watermarkOpacity * 100)}%</span>
                </label>
                <input
                  type="range"
                  min={0.05}
                  max={0.25}
                  step={0.01}
                  value={watermarkOpacity}
                  onChange={(e) => setWatermarkOpacity(Number(e.target.value))}
                  className="w-full accent-amber-400 mt-1.5 cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {signatureBlocks.map((sig, idx) => (
                <div key={idx} className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5 space-y-1.5">
                  <div className="text-[10px] font-mono text-cyan-400 uppercase font-bold">
                    Signature Block #{idx + 1}
                  </div>
                  <input
                    type="text"
                    value={sig.signerName}
                    onChange={(e) =>
                      setSignatureBlocks((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, signerName: e.target.value } : item))
                      )
                    }
                    placeholder="Signer name"
                    className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-100"
                  />
                  <input
                    type="text"
                    value={sig.role}
                    onChange={(e) =>
                      setSignatureBlocks((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, role: e.target.value } : item))
                      )
                    }
                    placeholder="Role / Title"
                    className="w-full rounded border border-slate-800 bg-slate-950 px-2 py-1 text-[11px] text-slate-300"
                  />
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      value={sig.organization || ''}
                      onChange={(e) =>
                        setSignatureBlocks((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, organization: e.target.value } : item))
                        )
                      }
                      placeholder="Organization"
                      className="rounded border border-slate-800 bg-slate-950 px-2 py-1 text-[10px] text-slate-400"
                    />
                    <input
                      type="text"
                      value={sig.jurisdiction || ''}
                      onChange={(e) =>
                        setSignatureBlocks((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, jurisdiction: e.target.value } : item))
                        )
                      }
                      placeholder="Jurisdiction"
                      className="rounded border border-slate-800 bg-slate-950 px-2 py-1 text-[10px] text-slate-400"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-2 mt-6 pt-5 border-t border-slate-800">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  logComplianceInteraction({
                    page: 'GovernanceReport',
                    action: 'VIEW_REPORT_SECTION',
                    target: tab.label,
                    actor: 'Report Viewer',
                    details: `Switched report module to "${tab.id}".`,
                  });
                }}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40'
                    : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800 hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Three-Layer Audience Architecture & Fictional-vs-Real Boundary Banner */}
        <div className="mt-5 pt-4 border-t border-slate-800 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            {AUDIENCE_LAYERS.map((item) => (
              <div
                key={item.layer}
                className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="font-mono font-bold text-cyan-300">{item.layer}</div>
                  <div className="text-[11px] font-mono text-indigo-300 mt-0.5">{item.audience}</div>
                  <p className="text-slate-400 mt-1 leading-relaxed">{item.focus}</p>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab(item.targetTab)}
                    className="text-[11px] font-mono text-cyan-400 hover:text-cyan-300 cursor-pointer"
                  >
                    Open Primary →
                  </button>
                  <span className="text-slate-600">·</span>
                  <button
                    type="button"
                    onClick={() => setActiveTab(item.secondaryTab)}
                    className="text-[11px] font-mono text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    Deep Dive →
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-lg bg-amber-950/25 border border-amber-800/50 text-[11px] text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <strong className="font-mono text-amber-300">Epistemic &amp; Simulation Boundary:</strong>{' '}
              Fictional governance constructs (<code className="font-mono text-cyan-300">CFE-1.0</code>,{' '}
              <code className="font-mono text-cyan-300">SGR-028</code>,{' '}
              <code className="font-mono text-cyan-300">EAIP</code>,{' '}
              <code className="font-mono text-cyan-300">GIEN-ZTAI-02</code>,{' '}
              <code className="font-mono text-cyan-300">S_sys/G-SRI/p(doom)_kernel</code>,{' '}
              <code className="font-mono text-cyan-300">OS-TASK-01..06</code>) are strictly separated from binding real-world regulations; all runtime telemetry indices are <span className="font-mono underline">simulated placeholders</span>.
            </div>
          </div>
        </div>
      </div>

      {showTaggedDossier && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-xl bg-slate-900 border border-indigo-800/70 text-xs font-mono">
            <span className="text-indigo-300 font-bold">
              Regulator-Ready Tagged Format (&lt;title&gt;, &lt;abstract&gt;, &lt;content&gt;)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handleCopyTaggedXml()}
                className="px-3 py-1.5 rounded bg-slate-950 hover:bg-slate-800 border border-slate-700 text-emerald-300 font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedTaggedXml ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedTaggedXml ? 'Copied Tagged XML' : 'Copy Tagged XML'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadTaggedXml}
                className="px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .xml</span>
              </button>
            </div>
          </div>
          <TaggedDocument
            title={reportTitle}
            abstract={reportAbstract}
            content={reportTaggedContent}
            filingRef="SGR-028-CFE-2026-07-001"
            timestamp="2026-10-01 09:00 UTC"
          />
        </div>
      )}

      {/* Tab 1: Overview & Preliminary AGI/ASI Communication Protocol */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <h2 className="text-lg font-bold text-slate-100 mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-cyan-400" /> Executive Scope &amp; Preliminary AGI/ASI Framework
                </h2>
                <div className="text-sm text-slate-300 space-y-4 leading-relaxed font-sans">
                  <p>
                    As foundational AI architectures transition from bounded generative tools into autonomous, self-directing agent fleets, governance must shift from retrospective policy review to mathematically verifiable continuous containment grounded in hardware-rooted attestation (<code className="text-cyan-300 font-mono">PCR_MATCH=TRUE</code>) and post-quantum immutability.
                  </p>
                  <p>
                    Omni-Sentinel operationalizes the supervisory invariant triad—<em>Guard the Invariants, Honor the Quorum, Transmit the Proof</em>—binding runtime execution to 24 TLA+ Constitutional Invariants, OSCAL 1.1.2 controls, and SEC Rule 17a-4(f) ML-DSA-87 WORM audit ledgers.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-800">
                    <div className="p-4 rounded-lg bg-slate-950 border border-slate-800">
                      <span className="text-xs font-mono font-bold text-cyan-400 uppercase">Primary Containment</span>
                      <h4 className="text-sm font-bold text-slate-200 mt-1">Autonomous Agent Recursion Caps</h4>
                      <p className="text-xs text-slate-400 mt-1">
                        Scoped capability tokens and recursion depth ceilings enforced under EAIP v2.4 and seccomp micro-VMs.
                      </p>
                    </div>
                    <div className="p-4 rounded-lg bg-slate-950 border border-slate-800">
                      <span className="text-xs font-mono font-bold text-emerald-400 uppercase">Verification Standard</span>
                      <h4 className="text-sm font-bold text-slate-200 mt-1">NIST FIPS 203–205 WORM Ledgers</h4>
                      <p className="text-xs text-slate-400 mt-1">
                        Write-Once-Read-Many Merkle-DAG audit trails preserving forensic chain-of-custody for supervisory colleges.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Extreme Uncertainty Communication Protocol */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Scale className="w-5 h-5 text-indigo-400" /> Extreme-Uncertainty &amp; Existential Risk Communication Protocol
                </h3>
                <p className="text-xs text-slate-400">
                  Pre-committed disclosure and escalation rules governing how Omni-Sentinel operators communicate anomalies when epistemic uncertainty bounds (<span className="font-mono text-cyan-300">EPISTEMIC_CI</span>) widen.
                </p>
                <div className="space-y-3">
                  {COMMUNICATION_PROTOCOL_TIERS.map((item) => (
                    <div key={item.tier} className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                        <span className="font-bold text-cyan-300">{item.tier}</span>
                        <span className="text-amber-300 tabular-nums">{item.uncertaintyBand}</span>
                      </div>
                      <div className="text-[11px] font-mono text-indigo-300">Channel: {item.channel}</div>
                      <p className="text-xs text-slate-300">{item.protocol}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <h3 className="text-base font-bold text-slate-100 mb-4 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-emerald-400" /> Live Telemetry Snapshot
                </h3>
                <div className="space-y-3 font-mono tabular-nums">
                  <div className="flex justify-between items-center py-2 border-b border-slate-800">
                    <span className="text-xs text-slate-400 font-sans">Framework Standard</span>
                    <span className="text-xs font-bold text-cyan-400">CFE-1.0 / ISO 42001</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-800">
                    <span className="text-xs text-slate-400 font-sans">PQC Signature Scheme</span>
                    <span className="text-xs font-bold text-emerald-400">ML-DSA-87 (FIPS 204)</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-800">
                    <span className="text-xs text-slate-400 font-sans">Aggregate S_sys</span>
                    <span className="text-xs font-bold text-emerald-400">{liveMetrics.sSys.toFixed(4)} (NOMINAL)</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-800">
                    <span className="text-xs text-slate-400 font-sans">Global Risk G-SRI</span>
                    <span className="text-xs font-bold text-cyan-300">{liveMetrics.gSri.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-800">
                    <span className="text-xs text-slate-400 font-sans">Kernel Catastrophic Bound</span>
                    <span className="text-xs font-bold text-emerald-400">{liveMetrics.pDoomKernel.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-800">
                    <span className="text-xs text-slate-400 font-sans">OSCAL Drift Δ_OSCAL</span>
                    <span className="text-xs font-bold text-indigo-300">{liveMetrics.deltaOscal.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-800">
                    <span className="text-xs text-slate-400 font-sans">Compute Sampling Regime</span>
                    <span className="text-xs font-bold text-amber-300">{computeMode}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-xs text-slate-400 font-sans">Emergency Override Hook</span>
                    <span className="text-xs font-bold text-rose-400">Ctrl+Shift+K Ready</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Literature Review */}
      {activeTab === 'literature' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-slate-100">Technical Alignment &amp; Interpretability Literature Synthesis</h2>
            <p className="text-xs text-slate-400 mt-1">
              Evaluation of RLHF/Constitutional AI, sparse autoencoders, and formal scalable oversight techniques.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold font-mono text-cyan-400 uppercase tracking-wider">Methodology A</span>
                <h3 className="text-base font-bold text-slate-200 mt-1 mb-2">RLHF, RLAIF &amp; Constitutional AI</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Reinforcement learning provides behavioral steerability, yet remains vulnerable to reward hacking, sycophancy bias, and out-of-distribution goal misgeneralization unless constrained by runtime policy gates.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 font-mono">
                Adaptation: OPA-Rego + TLA+ hard constraints wrap RLHF policies.
              </div>
            </div>

            <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold font-mono text-indigo-400 uppercase tracking-wider">Methodology B</span>
                <h3 className="text-base font-bold text-slate-200 mt-1 mb-2">Mechanistic Interpretability &amp; SAEs</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Sparse Autoencoders decompose activation polysemanticity into human-legible features, exposing deceptive goal-masking or latent exfiltration circuits prior to downstream execution.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 font-mono">
                Adaptation: Activation anomaly vectors feed Δ_drift monitoring.
              </div>
            </div>

            <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold font-mono text-emerald-400 uppercase tracking-wider">Methodology C</span>
                <h3 className="text-base font-bold text-slate-200 mt-1 mb-2">Weak-to-Strong Debate &amp; zkML</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Adversarial verification decomposes complex reasoning into falsifiable claims while Halo2-KZG proofs attest compliance mathematically without leaking model weights.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 font-mono">
                Adaptation: SnarkPack 1,024:1 batches verified in 14.2 ms.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Frameworks Impact, Conflicts & Architectural Adaptations */}
      {activeTab === 'frameworks' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <Scale className="w-5 h-5 text-cyan-400" /> Layer 2 · Multi-Jurisdictional Traceability &amp; OSCAL v1.2.3 Conformity Matrix
              </h2>
              <span className="text-[11px] font-mono text-emerald-400">
                14 Statutory Regimes · Article-Level Traceability IDs &amp; Retention Mapping
              </span>
            </div>
            <div className="overflow-x-auto border border-slate-800 rounded-lg">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase font-mono text-[11px]">
                  <tr>
                    <th className="px-3.5 py-3">Trace ID</th>
                    <th className="px-3.5 py-3">Real Statutory Framework</th>
                    <th className="px-3.5 py-3">Enforceability</th>
                    <th className="px-3.5 py-3">Article-Level Clauses</th>
                    <th className="px-3.5 py-3">OSCAL v1.2.3 SSP/AR</th>
                    <th className="px-3.5 py-3">Retention</th>
                    <th className="px-3.5 py-3">Reference Adaptation (GIEN/Sentinel)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 bg-slate-950/40">
                  {STATUTORY_TRACEABILITY_MATRIX.map((row) => (
                    <tr key={row.traceId} className="hover:bg-slate-900/50">
                      <td className="px-3.5 py-3 font-mono font-bold text-cyan-300 whitespace-nowrap">{row.traceId}</td>
                      <td className="px-3.5 py-3 font-semibold text-slate-100">{row.regime}</td>
                      <td className="px-3.5 py-3 font-mono text-rose-300 whitespace-nowrap">{row.enforceability}</td>
                      <td className="px-3.5 py-3 text-slate-300">{row.clauses}</td>
                      <td className="px-3.5 py-3 font-mono text-indigo-300">{row.oscalMapping}</td>
                      <td className="px-3.5 py-3 font-mono text-emerald-300 whitespace-nowrap">{row.retention}</td>
                      <td className="px-3.5 py-3 text-slate-300">{row.architectureAdaptation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" /> Inter-Framework Regulatory Conflicts &amp; Architectural Resolutions
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {FRAMEWORK_CONFLICTS.map((item) => (
                <div key={item.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-amber-400 font-bold">{item.id}</span>
                    <span className="text-indigo-300">{item.owner}</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-100">{item.conflict}</h4>
                  <p className="text-xs text-slate-400">{item.tension}</p>
                  <div className="pt-2 border-t border-slate-800 text-xs text-emerald-300">
                    <span className="font-mono text-[10px] uppercase text-emerald-400 block">
                      Architectural Adaptation:
                    </span>
                    {item.adaptation}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Detailed AGI/ASI Risk Assessment & Longitudinal Scorer */}
      {activeTab === 'concerns' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-cyan-400" /> Longitudinal AGI/ASI Risk Scoring Methodology
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Inspect how Omni-Sentinel scores containment integrity, catastrophic criteria, epistemic uncertainty, and socio-economic impact across 2026–2035 horizons.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {HORIZON_PROFILES.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setSelectedHorizon(h.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                      selectedHorizon === h.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {h.id}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono tabular-nums">
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-[11px] text-slate-400 block">Containment Readiness</span>
                <span className="text-2xl font-bold text-emerald-400 mt-1 block">
                  {activeHorizonProfile.containmentScore}%
                </span>
                <span className="text-[10px] text-slate-500">Kernel seccomp + PCR_MATCH</span>
              </div>
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-[11px] text-slate-400 block">Catastrophic Risk Criterion</span>
                <span className="text-lg font-bold text-cyan-300 mt-1 block">
                  {activeHorizonProfile.catastrophicBound}
                </span>
                <span className="text-[10px] text-slate-500">p(doom)_kernel invariant bound</span>
              </div>
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-[11px] text-slate-400 block">Technical Uncertainty (CI)</span>
                <span className="text-2xl font-bold text-amber-300 mt-1 block">
                  {activeHorizonProfile.uncertaintyBand}
                </span>
                <span className="text-[10px] text-slate-500">SAE + OOD drift variance</span>
              </div>
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-[11px] text-slate-400 block">Socio-Economic Contagion</span>
                <span className="text-lg font-bold text-indigo-300 mt-1 block">
                  {activeHorizonProfile.socioEconomicIndex}
                </span>
                <span className="text-[10px] text-slate-500">G-SIFI &amp; labor shock coupling</span>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-1">
              <div className="font-mono text-cyan-300 font-bold">
                {activeHorizonProfile.label} · Target Ledger Throughput: {activeHorizonProfile.wormTarget}
              </div>
              <p className="text-slate-300">{activeHorizonProfile.focus}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <div className="text-rose-400 font-bold text-sm mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> Containment &amp; Deceptive Alignment
              </div>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Instrumental convergence, sandbox escape, and evaluations gaming tracked continuously via Wasserstein-1 <code className="font-mono text-cyan-300">Δ_drift</code> and kernel invariant proofs.
              </p>
              <div className="text-[11px] font-mono text-slate-400 bg-slate-950 p-2.5 rounded border border-slate-800">
                Current p(doom)_kernel: {liveMetrics.pDoomKernel.toFixed(4)}
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <div className="text-amber-400 font-bold text-sm mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> Dual-Use Proliferation &amp; CBRN
              </div>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Automated exploit synthesis or bio-design capability escalation blocked at EAIP token boundary via Negative Constraints and capability revocation.
              </p>
              <div className="text-[11px] font-mono text-slate-400 bg-slate-950 p-2.5 rounded border border-slate-800">
                Gate: EGRC Fail-Closed Capability Tokens
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <div className="text-cyan-400 font-bold text-sm mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> Socio-Economic &amp; Liquidity Cascade
              </div>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Synchronized algorithmic trading or systemic workforce disruption scored in real time via <code className="font-mono text-cyan-300">S_sys</code> and G-SIFI Digital Twin Panels 13–15.
              </p>
              <div className="text-[11px] font-mono text-slate-400 bg-slate-950 p-2.5 rounded border border-slate-800">
                Current S_sys: {liveMetrics.sSys.toFixed(4)} (&lt; 0.1500 ceiling)
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: C-Suite Dossier */}
      {activeTab === 'csuite' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Board of Directors &amp; C-Suite Fiduciary Briefing</h2>
              <p className="text-xs text-slate-400 mt-1">
                Fiduciary duties, EU AI Act turnover exposure, DORA executive accountability, and strategic quorum oversight.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleDownloadPDF(true)}
              className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Briefing Dossier</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-3">
              <h3 className="font-bold text-cyan-300 uppercase tracking-wider text-[11px]">Fiduciary Governance Mandates</h3>
              <ul className="space-y-2 text-slate-300 list-disc pl-4 marker:text-cyan-500">
                <li><strong>Continuous Risk Oversight:</strong> Direct board Risk Committee visibility into G-SRI, S_sys, and GIEN-ZTAI-02 enclave saturation.</li>
                <li><strong>Immutable Audit Trails:</strong> Mandatory S3 Object Lock Compliance Mode under SEC 17a-4(f) for autonomous decisions.</li>
                <li><strong>Kill-Switch Authority:</strong> Pre-delegated operator authority to trigger 8.4 ms model isolation without quorum delay.</li>
              </ul>
            </div>

            <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-3">
              <h3 className="font-bold text-amber-300 uppercase tracking-wider text-[11px]">Regulatory Liability &amp; Capital Exposure</h3>
              <ul className="space-y-2 text-slate-300 list-disc pl-4 marker:text-amber-500">
                <li><strong>EU AI Act Penalties:</strong> Up to €35M or 7% of global annual turnover for non-compliant prohibited/high-risk deployments.</li>
                <li><strong>DORA Executive Liability:</strong> Personal management-body accountability for unpatched critical ICT third-party concentration risks.</li>
                <li><strong>Evidence-Gated Releases:</strong> Mandatory Q1 2027 EGRC quorum gate blocking unverified weights from production inference.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Tab 6: Architecture */}
      {activeTab === 'architecture' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Layers className="w-5 h-5 text-cyan-400" /> Sentinel v2.4 &amp; Omni-Sentinel v4.0 Reference Stack
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
            <div className="p-4 rounded-lg bg-slate-950 border border-slate-800">
              <div className="text-cyan-400 font-bold uppercase mb-2">Layer 1: Cognitive Sandbox</div>
              <p className="text-slate-400 font-sans">AMD SEV-SNP / Intel TDX enclaves, seccomp filters, strict egress proxy, PCR_MATCH=TRUE admission.</p>
            </div>
            <div className="p-4 rounded-lg bg-slate-950 border border-slate-800">
              <div className="text-indigo-400 font-bold uppercase mb-2">Layer 2: Policy-as-Code</div>
              <p className="text-slate-400 font-sans">OPA-Rego v0.68+ rules compiled directly from OSCAL 1.1.2 matrices and PromptArchitect policy gates.</p>
            </div>
            <div className="p-4 rounded-lg bg-slate-950 border border-slate-800">
              <div className="text-emerald-400 font-bold uppercase mb-2">Layer 3: Cryptographic Ledger</div>
              <p className="text-slate-400 font-sans">NIST FIPS 204 (ML-DSA-87) + SLH-DSA signatures anchored into AWS S3 Object Lock WORM Merkle-DAG.</p>
            </div>
            <div className="p-4 rounded-lg bg-slate-950 border border-slate-800">
              <div className="text-rose-400 font-bold uppercase mb-2">Layer 4: Universal Kill-Switch</div>
              <p className="text-slate-400 font-sans">8.4 ms fail-closed interceptor severing network pipes and revoking enclave weight decryption keys.</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 7: Post-Quantum Cryptography Specification & CBOM */}
      {activeTab === 'pqc' && <PQCSpecificationPanel />}

      {/* Tab 8: EAIP */}
      {activeTab === 'eaip' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Network className="w-5 h-5 text-cyan-400" /> Enterprise AI Agent Interoperability Protocol (EAIP)
            </h2>
            <Link
              to="/eaip"
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <span>Open Live EAIP Topology</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <p className="text-xs text-slate-400">
            Capability-scoped agent communication envelope enforcing ML-DSA-87 sender authentication, recursion caps, and TLA+ invariant checks.
          </p>
          <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 font-mono text-xs text-cyan-300 overflow-x-auto">
            {`{
  "eaip_version": "2.4.0",
  "message_id": "eaip-msg-9921-alpha",
  "timestamp": "2026-10-01T09:00:00Z",
  "sender_agent": {
    "agent_id": "ASA-QUANT-NODE-01",
    "pqc_public_key": "ML-DSA-87:pk_4a9f...c2",
    "capability_token": "cap_read_market_data_only",
    "max_recursion_depth": 2
  },
  "recipient_agent": {
    "agent_id": "ASA-SETTLEMENT-SUPERVISOR",
    "pqc_public_key": "ML-DSA-87:pk_8b11...9f"
  },
  "payload_hash": "sha384:d41d8cd98f00b204e9800998ecf8427e...",
  "governance_attestation": {
    "cfe_version": "1.0",
    "tla_invariant_check": "VERIFIED_PASS",
    "pcr_match": true
  }
}`}
          </div>
        </div>
      )}

      {/* Tab 8: Cognitive Execution Environment (CEE) & 2026–2035 WORM Scalability */}
      {activeTab === 'cee-roadmap' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-indigo-400" /> Cognitive Execution Environment (CEE) Closed-Loop Governance
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  End-to-end orchestration connecting active learning curation, bounded RLHF workflow recommendations, PromptArchitect governance, and immutable WORM/zkML evidence.
                </p>
              </div>
              <Link
                to="/prompt-architect"
                className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <span>Open Prompt Architect</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                <div className="font-mono font-bold text-cyan-300">1. Active Learning Pipeline</div>
                <p className="text-slate-400 leading-relaxed">
                  Captures high-uncertainty edge cases (<span className="font-mono text-slate-200">EPISTEMIC_CI &lt; 0.85</span>), routes samples to human domain reviewers, and forbids autonomous self-fine-tuning without EGRC sign-off.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                <div className="font-mono font-bold text-indigo-300">2. Bounded RLHF Recommender</div>
                <p className="text-slate-400 leading-relaxed">
                  Recommends agent orchestration graphs (EAIP) weighted by demographic parity &amp; safety scores, suppressing high-reward paths that increase <span className="font-mono text-slate-200">Δ_drift</span>.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                <div className="font-mono font-bold text-emerald-300">3. PromptArchitect Governance</div>
                <p className="text-slate-400 leading-relaxed">
                  Enforces immutable version snapshots, bracket placeholder validation (<span className="font-mono text-slate-200">{'{topic}'}</span>), OPA-Rego drift checks, RAG groundedness telemetry, and one-click diff rollbacks.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                <div className="font-mono font-bold text-amber-300">4. WORM + OSCAL + zkML Anchor</div>
                <p className="text-slate-400 leading-relaxed">
                  Every prompt promotion and CEE decision generates an ML-DSA-87 signed SHA-384 event chained into AWS S3 Object Lock Compliance storage and OSCAL 1.1.2 Assessment Results.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-emerald-400" /> WORM Audit Scalability &amp; 2026–2035 Execution Tracks
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Sustaining SEC Rule 17a-4(f) immutability across millions of agent events via hierarchical Merkle-DAG rollups and SnarkPack batch compression.
                </p>
              </div>
              <Link
                to="/governance-stacks"
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <span>Inspect EGRC &amp; Roadmap Matrix</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                <span className="font-mono text-[10px] uppercase text-cyan-400 font-bold">
                  Track 1 · Containment Hardening
                </span>
                <p className="text-slate-300">
                  2026–2027 closes GIEN-ZTAI-02 enclave patching and mandatory <code className="font-mono text-emerald-400">PCR_MATCH=TRUE</code>; 2028–2035 enforces formal TLA+ Apalache proof invariants at capability boundaries.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                <span className="font-mono text-[10px] uppercase text-indigo-400 font-bold">
                  Track 2 · ZKP Regulatory Compliance
                </span>
                <p className="text-slate-300">
                  Halo2-KZG + SnarkPack (1,024:1) enables non-disclosing proof of EU AI Act Annex IV parity &amp; DORA stress adherence in 14.2 ms per verified batch.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                <span className="font-mono text-[10px] uppercase text-emerald-400 font-bold">
                  Track 3 · WORM S3 Object Lock Scaling
                </span>
                <p className="text-slate-300">
                  Partitioned shard trees roll high-frequency edge logs into 60-second ML-DSA-87 Merkle roots committed to 7–10 year S3 Compliance Mode locks without write contention.
                </p>
              </div>
            </div>
          </div>

          {/* 2026–2035 React / TypeScript / Vite + Firebase Full-Stack Implementation Plan */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Code2 className="w-4 h-4 text-cyan-400" /> Layer 3 · 2026–2035 Reference Architecture &amp; React / TypeScript / Vite + Firebase Plan
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Phased engineering roadmap integrating RAG DevSecOps, AGI/ASI containment, EAIP interoperability, zkML, OSCAL v1.2.3 SSP/Assessment Results, OPA-Rego gates, and explicit simulated/fictional UI panel labeling.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
                <div className="font-mono font-bold text-cyan-300">Phase I · 2026–2027 Foundation</div>
                <p className="text-slate-400 leading-relaxed">
                  Deploy React 19 + TypeScript + Vite 6 supervisory console backed by Firestore real-time state &amp; S3 WORM mirror; wire PromptArchitect OPA-Rego policy gates, RAGHealthMonitor, and OSCAL v1.2.3 SSP/AR JSON export.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
                <div className="font-mono font-bold text-indigo-300">Phase II · 2028–2029 Agentic Mesh</div>
                <p className="text-slate-400 leading-relaxed">
                  Roll out fictional EAIP v2.4 mutual-PQC capability tokens, hybrid-to-pure OMB M-26-15 PQC enforcement, and Firebase Security Rules RBAC across supervisory college observers with clear simulated vs. real labeling.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
                <div className="font-mono font-bold text-emerald-300">Phase III · 2030–2032 Proof Fabric</div>
                <p className="text-slate-400 leading-relaxed">
                  Transition completely off classical RSA/ECDSA per NIST IR 8547; scale recursive zkML SnarkPack provers and hardware enclave PCR_MATCH telemetry streaming to 10,000 Hz elevated containment sampling.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
                <div className="font-mono font-bold text-amber-300">Phase IV · 2033–2035 Sovereign Mesh</div>
                <p className="text-slate-400 leading-relaxed">
                  Continuous TLA+ Apalache invariant verification across multi-jurisdictional supervisory twins, sharded PQC Merkle-DAG ledgers (100M events/sec), and autonomous OSCAL v1.2.3 continuous compliance certification.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 9: Continuous Monitoring & Alerting Loops Blueprint */}
      {activeTab === 'monitoring' && (
        <div className="space-y-6">
          <ContinuousMonitoringLoopsPanel />
        </div>
      )}

      {/* Tab 11: 24h GIEN Dossier & Official EU AI Act (2024/1689) / DORA (2022/2554) CI Trust Plan */}
      {activeTab === 'eu-ci-dossier' && (
        <div className="space-y-6">
          <DailyGienDossierPanel
            computeMode={computeMode}
            sSys={liveMetrics.sSys}
            gSri={liveMetrics.gSri}
            pDoomKernel={liveMetrics.pDoomKernel}
            deltaOscal={liveMetrics.deltaOscal}
          />
        </div>
      )}

      {/* LocalStorage Compliance Interaction Audit Trail */}
      <ComplianceInteractionAuditPanel
        defaultPageFilter="GovernanceReport"
        title="Report &amp; Dossier Interaction Audit Trail (localStorage)"
      />
    </div>
  );
};
