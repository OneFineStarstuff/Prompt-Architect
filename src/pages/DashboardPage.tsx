import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useGovernance } from '../contexts/GovernanceContext';
import {
  TOPLINE_METRICS,
  SUPERVISORY_TRANSMISSION_STEPS,
  FILING_METADATA
} from '../data/gienData';
import { StatusBadge } from '../components/common/StatusBadge';
import { MetricCard } from '../components/common/MetricCard';
import { ExpandableSection } from '../components/common/ExpandableSection';
import { ProgressBar } from '../components/common/ProgressBar';
import { TaggedDocument } from '../components/common/TaggedDocument';
import { SupervisoryDictationPanel } from '../components/common/SupervisoryDictationPanel';
import { RealTimeRiskNotificationBar } from '../components/common/RealTimeRiskNotificationBar';
import { FirestoreAuditLogPanel } from '../components/common/FirestoreAuditLogPanel';
import { AuditTrailTimeline } from '../components/common/AuditTrailTimeline';
import { GovernancePolicyDiffViewer } from '../components/common/GovernancePolicyDiffViewer';
import { DashboardVerticalTimeline } from '../components/common/DashboardVerticalTimeline';
import { RteeInfrastructureAreaChart } from '../components/common/RteeInfrastructureAreaChart';
import { RteeFirestoreAttestationMonitor } from '../components/common/RteeFirestoreAttestationMonitor';
import { IndexedDbBriefingCacheBar } from '../components/common/IndexedDbBriefingCacheBar';
import { RAGHealthMonitor, RAGHealthMetrics } from '../components/common/RAGHealthMonitor';
import { RAGStressTest } from '../components/common/RAGStressTest';
import { SystemicRiskAlert } from '../components/common/SystemicRiskAlert';
import { StakeholderInfluenceMap } from '../components/common/StakeholderInfluenceMap';
import { ProofVerificationHub } from '../components/common/ProofVerificationHub';
import { EmergencyRiskAlertLog } from '../components/common/EmergencyRiskAlertLog';
import { ComplianceAuditTrail } from '../components/common/ComplianceAuditTrail';
import { RiskThresholdMonitor } from '../components/common/RiskThresholdMonitor';
import { RegulatoryComplianceHeatmap } from '../components/common/RegulatoryComplianceHeatmap';
import { RegulatoryRiskHeatmapRecharts } from '../components/common/RegulatoryRiskHeatmapRecharts';
import { SystemicRiskHeatmap } from '../components/common/SystemicRiskHeatmap';
import { ComplianceHeatmap } from '../components/common/ComplianceHeatmap';
import { RealTimeRiskAlertLog } from '../components/common/RealTimeRiskAlertLog';
import { AlertSystem } from '../components/common/AlertSystem';
import { GlobalComplianceHeatmap } from '../components/common/GlobalComplianceHeatmap';
import { FairnessHeatmap } from '../components/common/FairnessHeatmap';
import { LiveComplianceRiskHeatmap } from '../components/common/LiveComplianceRiskHeatmap';
import { WebSocketAuditLogStream } from '../components/common/WebSocketAuditLogStream';
import { RegulatoryAssistantPanel } from '../components/common/RegulatoryAssistantPanel';
import { GlobalRegulatoryNewsFeed } from '../components/common/GlobalRegulatoryNewsFeed';
import { ControlDomainForceGraph } from '../components/common/ControlDomainForceGraph';
import { GovernanceEntityGraph } from '../components/common/GovernanceEntityGraph';
import { D3SystemicRisk30DayLineChart } from '../components/common/D3SystemicRisk30DayLineChart';
import { SystemicRiskVelocityChart } from '../components/common/SystemicRiskVelocityChart';
import { RealTimeAudioTranscriptionPanel } from '../components/common/RealTimeAudioTranscriptionPanel';
import { PromptTemplatingAndHistoryPanel } from '../components/common/PromptTemplatingAndHistoryPanel';
import { GoogleCalendarOversightPanel } from '../components/common/GoogleCalendarOversightPanel';
import { GoogleContactsDirectoryPanel } from '../components/common/GoogleContactsDirectoryPanel';
import { GoogleDriveAndSheetsSyncPanel } from '../components/common/GoogleDriveAndSheetsSyncPanel';
import { OrganizationalContact } from '../services/googleWorkspaceService';
import {
  RegulatoryTermTooltip,
  AutoHighlightRegulatoryTerms
} from '../components/common/RegulatoryTermTooltip';
import { exportRegulatorDossierPDF } from '../utils/dossierPdfExporter';
import { exportSystemicRiskMetricsCSV } from '../utils/systemicRiskCsvExporter';
import {
  Activity,
  ShieldCheck,
  KeyRound,
  FileCheck2,
  Cpu,
  Compass,
  PackageCheck,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  ShieldAlert,
  Layers,
  Download,
  Sparkles,
  Mic
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const {
    role,
    computeMode,
    overallGovernancePosture,
    liveRiskIndices,
    customIndexThresholds,
    thresholdSensitivity,
    supervisoryNotes,
    auditLogs,
    breachedIndicesCount,
    setIsDictationModalOpen,
    recordAuditEvent
  } = useGovernance();
  const [pdfFeedback, setPdfFeedback] = useState<string | null>(null);
  const [isAssistantOpen, setIsAssistantOpen] = useState<boolean>(false);
  const [queuedPrompt, setQueuedPrompt] = useState<{
    text: string;
    nonce: number;
  } | null>(null);
  const [preselectedCalendarContact, setPreselectedCalendarContact] =
    useState<OrganizationalContact | null>(null);
  const [ragStressPatch, setRagStressPatch] = useState<Partial<RAGHealthMetrics> | null>(null);
  const [ragStressSummary, setRagStressSummary] = useState<string | null>(null);

  const resetRagStressBaseline = () => {
    setRagStressPatch({
      retrievalAccuracy: 98.4,
      hallucinationRate: 0.74,
      groundednessRatio: 99.26,
      p50LatencyMs: 44,
      p95LatencyMs: 112,
      p99LatencyMs: 238,
      unattributedClaims: 1,
      quarantinedChunks: 14,
      activeChunksIndexed: 1420800,
      lastSyncEpochUTC: new Date().toISOString().substring(11, 19) + ' UTC',
    });
    setRagStressSummary(null);
  };

  const handleDownloadDashboardReport = () => {
    const file = exportRegulatorDossierPDF({
      view: 'dashboard',
      role,
      liveIndices: liveRiskIndices,
      supervisoryNotes,
      auditLogs
    });
    setPdfFeedback(`Generated ${file} (<title>, <abstract>, <content>)`);
    setTimeout(() => setPdfFeedback(null), 4000);
    void recordAuditEvent({
      eventType: 'BRIEFING_ACCESS',
      severity: 'NOMINAL',
      targetResource: `/dashboard (${file})`,
      actionSummary: `Exported Supervisory Dashboard, Compliance Matrix, and ${auditLogs.length} Audit Log record(s) to formatted PDF with <title>, <abstract>, and <content> headers.`
    });
  };

  const handleDownloadSystemicRiskCSV = () => {
    const csvFile = exportSystemicRiskMetricsCSV({
      liveRiskIndices,
      customIndexThresholds,
      thresholdSensitivity,
      role,
      computeMode
    });
    setPdfFeedback(`Exported ${csvFile} (${liveRiskIndices.length} risk metrics)`);
    setTimeout(() => setPdfFeedback(null), 4000);
    void recordAuditEvent({
      eventType: 'BRIEFING_ACCESS',
      severity: 'NOMINAL',
      targetResource: `/dashboard (${csvFile})`,
      actionSummary: `Exported ${liveRiskIndices.length} Systemic Risk Index data metrics and threshold configurations to CSV (${csvFile}) for local regulatory analysis and auditing.`
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* GLOBAL ALERT / REGIME BANNER */}
      <div
        className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-4 transition-colors ${
          overallGovernancePosture === 'CRITICAL'
            ? 'bg-rose-950/40 border-rose-700'
            : overallGovernancePosture === 'ELEVATED'
            ? 'bg-amber-950/30 border-amber-700'
            : 'bg-gray-900 border-gray-800'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`p-2 rounded-lg border ${
              overallGovernancePosture === 'CRITICAL'
                ? 'bg-rose-950 text-rose-400 border-rose-700 animate-pulse'
                : overallGovernancePosture === 'ELEVATED'
                ? 'bg-amber-950 text-amber-400 border-amber-700'
                : 'bg-emerald-950 text-emerald-400 border-emerald-800/60'
            }`}
          >
            {overallGovernancePosture === 'NOMINAL' ? (
              <ShieldCheck className="w-5 h-5" />
            ) : (
              <ShieldAlert className="w-5 h-5" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-mono uppercase text-gray-400">Governance Posture:</span>
              <StatusBadge status={overallGovernancePosture} size="sm" />
              <span className="text-xs font-mono text-gray-400">·</span>
              <span className="text-xs font-mono text-indigo-300">
                Regime: {computeMode} (94.2% nominal compute)
              </span>
            </div>
            <p className="text-xs text-gray-300 mt-0.5">
              {breachedIndicesCount > 0
                ? `ALERT: ${breachedIndicesCount} systemic risk index threshold breach(es) active. Autonomous containment circuits engaged.`
                : 'All 1,420 G-SIFIs and 18,940 autonomous agent enclaves operating within treaty-grade constitutional invariants.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {pdfFeedback && (
            <span className="px-2.5 py-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-700 text-[11px] font-mono">
              ✓ {pdfFeedback}
            </span>
          )}
          <button
            onClick={() => setIsDictationModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            title="Record verbal governance observation or engineering summary directly into the briefing system via Web Speech API"
          >
            <Mic className="w-4 h-4" />
            <span>Dictate Observation</span>
          </button>

          <button
            onClick={() => setIsAssistantOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold shadow-md shadow-cyan-600/20 transition-all cursor-pointer"
            title="Open AI-powered Regulatory Assistant side-panel"
          >
            <Sparkles className="w-4 h-4" />
            <span>Regulatory Assistant</span>
          </button>

          <button
            onClick={handleDownloadSystemicRiskCSV}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 text-emerald-300 text-xs font-mono font-bold transition-all cursor-pointer"
            title="Export current systemic risk data metrics to CSV for local regulatory analysis and auditing"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Download CSV</span>
          </button>

          <button
            onClick={handleDownloadDashboardReport}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
            title="Generate regulator-ready PDF of the current dashboard view with <title>, <abstract>, and <content> headers"
          >
            <Download className="w-4 h-4" />
            <span>Download Report (PDF)</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-gray-400">Role View:</span>
            <span className="px-2.5 py-1 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 text-xs font-mono uppercase font-bold">
              {role}
            </span>
          </div>
        </div>
      </div>

      {/* REAL-TIME SYSTEMIC RISK THRESHOLD WATCHDOG & TOAST ALERT ENGINE */}
      <RealTimeRiskNotificationBar />

      {/* REAL-TIME FIRESTORE RTEE ATTESTATION LATENCY & vTPM COHERENCE WATCHDOG */}
      <RteeFirestoreAttestationMonitor />

      {/* INDEXEDDB PLANETARY MESH OFFLINE CACHE LAYER */}
      <IndexedDbBriefingCacheBar />

      {/* REAL-TIME INTERACTIVE COMPLIANCE RISK HEATMAP */}
      <LiveComplianceRiskHeatmap />

      {/* REAL-TIME WEBSOCKET AUDIT LOG STREAM */}
      <WebSocketAuditLogStream />

      {/* TIER 1: EXECUTIVE SUMMARY PANEL (ALWAYS VISIBLE) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-mono uppercase tracking-wider text-gray-400">
            Tier 1 — Supervisory Executive Summary & Filing Overview
          </h2>
          <span className="text-xs font-mono text-gray-400">Evaluation Window: 24h ending 09:00 UTC</span>
        </div>

        {/* Top-Line Metrics 4-Column Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            label="Overall Compliance Score"
            value={`${TOPLINE_METRICS.overallComplianceScore}%`}
            subValue="Across 20 Global Frameworks"
            status="COMPLIANT"
            trend="up"
            trendLabel="+0.4% from Q2"
            threshold="Min 95.0%"
            color="#10B981"
          />

          <MetricCard
            label="Active Vulnerabilities"
            value={TOPLINE_METRICS.activeVulnerabilities}
            subValue="GIEN-ZTAI-02 (89% Mitigated)"
            status="ELEVATED"
            trend="down"
            trendLabel="-3 this month"
            threshold="Target: 0 Critical"
            color="#F59E0B"
          />

          <MetricCard
            label="PQC Ledger Integrity"
            value="100.0%"
            subValue="846,000 WORM Blocks Verified"
            status="VERIFIED"
            trend="neutral"
            trendLabel="Zero Ledger Forks"
            threshold="SEC 17a-4 Compliant"
            color="#06B6D4"
          />

          <MetricCard
            label="Constitutional Invariants"
            value={`${TOPLINE_METRICS.constitutionalInvariantsVerified} / ${TOPLINE_METRICS.totalInvariants}`}
            subValue="CI-001 through CI-024"
            status="VERIFIED"
            trend="neutral"
            trendLabel="TLA+ Model Checked"
            threshold="CFE-1.0 Enforced"
            color="#10B981"
          />
        </div>

        {/* Tagged Document: XML-Styled <title>, <abstract>, <content> */}
        <TaggedDocument
          title="Daily Regulator-Ready DevSecOps, AI Governance, and Systemic-Risk Supervisory Brief: GIEN Phase VI-δ Mesh"
          abstract="This supervisory brief delivers the authoritative 24-hour evaluation for the Global Intelligent Ecosystem Network (GIEN) Phase VI-δ planetary governance mesh, evaluating 4,812,940,612 transactions across 1,420 G-SIFIs through 09:00 UTC, 2026-10-01. All macro-prudential systemic risk indices registered sustained nominal containment (S_sys = 0.0412, G-SRI = 0.0284, C-SRI = 0.0315). Zero-trust confidential hardware attestation density reached 99.989% across AMD SEV-SNP, Intel TDX, and NVIDIA H100 CC enclaves. Immutable audit ledger integrity is 100% verified under NIST FIPS 203 (ML-KEM) and FIPS 204 (ML-DSA) primitives. The single active finding, GIEN-ZTAI-02 (speculative decoding memory side channel), is 89% remediated via microcode constant-time masking with full completion projected for 2026-10-03."
          content={
            <div className="space-y-4 text-xs font-sans text-gray-300">
              <p>
                <strong>Supervisory Finding Summary:</strong> Operational equilibrium was maintained throughout the Tokyo-London market opening overlap with S_sys peaking at 0.0589 (comfortably below the 0.1500 statutory warning ceiling). zkML inference verification pipelines generated and validated 124,800 SnarkPack-aggregated proof batches with mean batch verification latency of 14.2 ms.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <div className="p-3 rounded-lg bg-gray-950 border border-gray-800 font-mono text-[11px] space-y-1">
                  <span className="text-gray-400 block font-semibold">Attestation & Cryptographic Status:</span>
                  <div>• Hardware TEE Attestation Coherence: <strong className="text-emerald-400">99.989%</strong></div>
                  <div>• Post-Quantum Signature Suite: <strong className="text-cyan-300">ML-DSA-87 + SLH-DSA</strong></div>
                  <div>• WORM Merkle Root: <span className="text-gray-400">0x4f8eb920c810d7a8...</span></div>
                </div>
                <div className="p-3 rounded-lg bg-gray-950 border border-gray-800 font-mono text-[11px] space-y-1">
                  <span className="text-gray-400 block font-semibold">Statutory Alignment Highlights:</span>
                  <div>• EU AI Act High-Risk & GPAI: <strong className="text-emerald-400">100.0% Compliant</strong></div>
                  <div>• Fed SR 11-7 & SR 26-2: <strong className="text-emerald-400">Validated Conceptual Soundness</strong></div>
                  <div>• Basel IV Pillar 2 ICAAP: <strong className="text-emerald-400">Capital Surcharge Neutral</strong></div>
                </div>
              </div>
            </div>
          }
          filingRef={FILING_METADATA.filingReference}
          timestamp="2026-10-01 09:00:00 UTC"
          badge={<StatusBadge status="TREATY_GRADE" size="sm" />}
        />

        {/* Supervisory College Transmission Status Row */}
        <div className="p-4 rounded-xl bg-gray-900 border border-gray-800 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-semibold text-gray-300 uppercase tracking-wider">
              Supervisory College Transmission Protocol Pipeline (
              <RegulatoryTermTooltip term="SGR-028">SGR-028</RegulatoryTermTooltip>)
            </span>
            <span className="text-gray-400">Next Transmission: 08:00 UTC (T+23h)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
            {SUPERVISORY_TRANSMISSION_STEPS.map((step) => (
              <div
                key={step.id}
                className="p-2.5 rounded-lg bg-gray-950 border border-gray-800 text-[11px] space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-gray-400 font-bold">{step.timeUTC}</span>
                  {step.status === 'COMPLETED' ? (
                    <span className="text-emerald-400 font-bold">✓</span>
                  ) : step.status === 'IN_PROGRESS' ? (
                    <span className="text-amber-400 font-bold animate-pulse">●</span>
                  ) : (
                    <span className="text-gray-400">○</span>
                  )}
                </div>
                <div className="text-gray-200 line-clamp-2 leading-snug">{step.title}</div>
                <div className="font-mono text-[10px] text-gray-400">
                  {step.status === 'COMPLETED' ? 'CONFIRMED' : step.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* D3.JS REAL-TIME SYSTEMIC RISK THREAT LEVEL GAUGE & ALERT RADAR */}
      <SystemicRiskAlert />

      {/* REAL-TIME RAG HEALTH, RETRIEVAL ACCURACY & HALLUCINATION MONITOR */}
      <RAGHealthMonitor
        metricsPatch={ragStressPatch}
        stressStatusSummary={ragStressSummary}
        onResetStressPatch={resetRagStressBaseline}
      />

      {/* SYNTHETIC ADVERSARIAL & LOW-QUALITY RAG STRESS TEST SUITE */}
      <RAGStressTest
        onMetricsUpdate={(patch, summary) => {
          setRagStressPatch(patch);
          setRagStressSummary(summary);
        }}
        onResetMetrics={resetRagStressBaseline}
      />

      {/* D3.JS 30-DAY SYSTEMIC RISK INDEX TREND LINE CHART */}
      <D3SystemicRisk30DayLineChart />

      {/* RECHARTS DYNAMIC SYSTEMIC RISK VELOCITY & VOLATILITY TRAJECTORY (GOOGLE SHEETS SYNC'D) */}
      <SystemicRiskVelocityChart />

      {/* GOOGLE CALENDAR OVERSIGHT BRIEFING SCHEDULER & GOVERNANCE LINKER */}
      <GoogleCalendarOversightPanel
        preselectedContact={preselectedCalendarContact}
        onClearPreselectedContact={() => setPreselectedCalendarContact(null)}
      />

      {/* GOOGLE CONTACTS & ORGANIZATIONAL DIRECTORY — COMPLIANCE & GOVERNANCE WORKFLOW HUB */}
      <GoogleContactsDirectoryPanel
        workflowContextLabel="Daily Supervisory Brief & Oversight Escalation"
        onSelectContactForMeeting={(contact) =>
          setPreselectedCalendarContact(contact)
        }
      />

      {/* GOOGLE DRIVE COMPLIANCE FILE PICKER & GOOGLE SHEETS SYSTEMIC RISK SYNC */}
      <GoogleDriveAndSheetsSyncPanel />

      {/* SUPERVISORY PROMPT TEMPLATING & PROMPT HISTORY WORKBENCH */}
      <PromptTemplatingAndHistoryPanel
        onExecutePrompt={(compiledPrompt) => {
          setQueuedPrompt({ text: compiledPrompt, nonce: Date.now() });
          setIsAssistantOpen(true);
        }}
      />

      {/* RISK THRESHOLD MONITOR WITH CUSTOM ALERT TOAST NOTIFICATIONS */}
      <RiskThresholdMonitor />

      {/* D3.JS REGULATORY STAKEHOLDER & GIEN INFLUENCE MAP */}
      <StakeholderInfluenceMap />

      {/* D3.JS PLANETARY & MULTIVERSAL GOVERNANCE ENTITY GRAPH */}
      <GovernanceEntityGraph />

      {/* AUTOMATED SYSTEMIC-RISK TRIPWIRE & ALERT SYSTEM */}
      <AlertSystem />

      {/* REAL-TIME CATEGORIZED SYSTEMIC RISK ALERT LOG */}
      <RealTimeRiskAlertLog />

      {/* COMPLIANCE HEATMAP (S_SYS & G-SRI ACROSS CONTROL DOMAINS CD-01..CD-10) */}
      <ComplianceHeatmap />

      {/* SYSTEMIC RISK HEATMAP (S_SYS, C-SRI, A-SRI ACROSS CD-01..CD-10) */}
      <SystemicRiskHeatmap />

      {/* RECHARTS REGULATORY RISK HEATMAP (CD-01..CD-10 VIOLATIONS ACROSS GLOBAL JURISDICTIONS) */}
      <RegulatoryRiskHeatmapRecharts />

      {/* D3.JS REGULATORY COMPLIANCE HEATMAP (ALL 18+ TREATY-GRADE FRAMEWORKS) */}
      <RegulatoryComplianceHeatmap />

      {/* D3.JS GLOBAL COMPLIANCE & SYSTEMIC RISK HEATMAP */}
      <GlobalComplianceHeatmap />

      {/* D3.JS FAIRNESS & SYSTEMIC RISK DISTRIBUTION HEATMAP (S_SYS INTEGRATED) */}
      <FairnessHeatmap />

      {/* ZK-SNARK PROOF VERIFICATION HUB FOR CROSS-JURISDICTIONAL COMPLIANCE */}
      <ProofVerificationHub />

      {/* EMERGENCY RISK ALERT AUDIT LOG WITH CSV EXPORT */}
      <EmergencyRiskAlertLog />

      {/* WORM REGULATORY COMPLIANCE AUDIT TRAIL */}
      <ComplianceAuditTrail />

      {/* GOOGLE SEARCH GROUNDED GLOBAL REGULATORY NEWS & TREATY INTELLIGENCE FEED */}
      <GlobalRegulatoryNewsFeed />

      {/* D3.JS FORCE-DIRECTED CONTROL DOMAIN TOPOLOGY & VULNERABILITY PROPAGATION */}
      <ControlDomainForceGraph />

      {/* RECHARTS AREA CHART: REAL-TIME RTEE COMPUTATIONAL LOAD & MEMORY DENSITY */}
      <RteeInfrastructureAreaChart />

      {/* VERTICAL TIMELINE: UPCOMING REGULATORY DEADLINES, AUDIT WINDOWS & EPOCH TRANSITIONS */}
      <DashboardVerticalTimeline />

      {/* REAL-TIME AUDIO TRANSCRIPTION SERVICE (WEB SPEECH API) — MEETING MINUTES & SUMMARIZATION */}
      <RealTimeAudioTranscriptionPanel />

      {/* WEB SPEECH API SUPERVISORY DICTATION & GOVERNANCE OBSERVATIONS */}
      <SupervisoryDictationPanel defaultPageFilter="all" />

      {/* FIRESTORE PERSISTENT SUPERVISORY AUDIT LOG */}
      <FirestoreAuditLogPanel />

      {/* INTERACTIVE AUDIT TRAIL & SYSTEMIC-RISK INTERVENTION TIMELINE WITH DEEP DRILL-DOWN */}
      <AuditTrailTimeline />

      {/* SIDE-BY-SIDE GOVERNANCE POLICY & CONSTITUTIONAL INVARIANT DIFF VIEWER */}
      <GovernancePolicyDiffViewer />

      {/* TIER 2: OPERATIONAL STATUS SUMMARY (EXPANDABLE ACCORDIONS) */}
      <section className="space-y-4">
        <h2 className="text-xs font-mono uppercase tracking-wider text-gray-400">
          Tier 2 — Operational Status & Vulnerability Remediation
        </h2>

        <div className="space-y-3">
          <ExpandableSection
            title="Sentinel AI Governance Stack v2.4 Status"
            subtitle="12 core runtime components, active model governance, and hardware attestation brokers"
            defaultExpanded={true}
            countBadge="12/12 ACTIVE"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-xs">
              <div className="p-3 rounded-lg bg-gray-950 border border-gray-800 space-y-1.5 font-mono">
                <span className="text-gray-400 block font-semibold">Governance Stack Health:</span>
                <div className="flex justify-between">
                  <span className="text-gray-400">Stack Status:</span>
                  <StatusBadge status="ACTIVE" size="sm" />
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Last Mesh Heartbeat:</span>
                  <span className="text-gray-200">2026-10-01 08:59:58 UTC</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Mean Drift Score (Δ_drift):</span>
                  <span className="text-emerald-400 font-bold">0.0184 (Max 0.0500)</span>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-gray-950 border border-gray-800 space-y-1.5 font-mono">
                <span className="text-gray-400 block font-semibold">Cryptographic Rotation:</span>
                <div className="flex justify-between">
                  <span className="text-gray-400">Verification Key (vk):</span>
                  <span className="text-indigo-300">vkFMv3 (Active)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">vkFMv2 Deprecation:</span>
                  <span className="text-emerald-400">98.4% Migrated</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Guardian Attestation:</span>
                  <span className="text-cyan-300 font-bold">ALIGNED (SGR-030)</span>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-gray-950 border border-gray-800 space-y-1.5 font-mono">
                <span className="text-gray-400 block font-semibold">Emergency Safeguard:</span>
                <div className="flex justify-between">
                  <span className="text-gray-400">Kill-Switch Circuit:</span>
                  <span className="text-emerald-400 font-bold">ARMED (HOT-STANDBY)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">On-Chain HSM Heartbeat:</span>
                  <span className="text-gray-400 truncate max-w-[120px]">0x9b4a1f88...</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Trip Actuation Time:</span>
                  <span className="text-gray-200">8.4 Milliseconds</span>
                </div>
              </div>
            </div>
          </ExpandableSection>

          <ExpandableSection
            title="Vulnerability Remediation: GIEN-ZTAI-02 (High Severity, CVSS 8.4)"
            subtitle="Speculative decoding cache-timing side-channel mitigation on shared confidential host memory"
            defaultExpanded={true}
            countBadge="89% RESOLVED"
          >
            <div className="space-y-3 pt-2 text-xs">
              <div className="p-3 rounded-lg bg-gray-950 border border-gray-800 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-semibold text-gray-200">Remediation Status: Active Microcode Rollout</span>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    Constant-time speculative verification masks deployed to 16,856 of 18,940 confidential node enclaves.
                  </p>
                </div>
                <div className="font-mono text-right">
                  <span className="text-emerald-400 font-bold">89.0% Complete</span>
                  <span className="text-gray-400 text-[10px] block">Est. Closure: 2026-10-03 12:00 UTC</span>
                </div>
              </div>

              <ProgressBar
                value={89}
                label="Node Enclave Microcode Patch Density"
                threshold={100}
                color="#10B981"
                height="md"
              />

              <div className="p-3 rounded-lg bg-gray-950 border border-gray-800 text-[11px] font-mono text-gray-300">
                <span className="text-gray-400 block font-semibold mb-1">Supervisory Twin Panel 14 Verification:</span>
                Differential cache timing tests confirm information leakage dropped from 1.4 bits/token to <strong className="text-emerald-400">0.00000 bits/token</strong> on patched sockets. Zero uncontained payload survivability.
              </div>
            </div>
          </ExpandableSection>

          <ExpandableSection
            title="Omni-Sentinel Mesh v4.0 & StaR-MoE Routing Stability"
            subtitle="Entropy-balanced Mixture-of-Experts routing across 128 distributed expert domains"
            defaultExpanded={false}
            countBadge="TOKEN-DROP: 0.004%"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 text-xs font-mono">
              <div className="p-3 rounded-lg bg-gray-950 border border-gray-800">
                <span className="text-gray-400 block text-[11px]">Router Entropy (H_route):</span>
                <span className="text-base font-bold text-gray-100">4.187 nats</span>
                <span className="text-gray-400 text-[10px] block mt-1">Nominal Target: 4.200 (99.69% balance)</span>
              </div>
              <div className="p-3 rounded-lg bg-gray-950 border border-gray-800">
                <span className="text-gray-400 block text-[11px]">Expert Imbalance Coefficient (C_v):</span>
                <span className="text-base font-bold text-emerald-400">0.041</span>
                <span className="text-gray-400 text-[10px] block mt-1">Reduced from 0.320 prior to stabilization</span>
              </div>
              <div className="p-3 rounded-lg bg-gray-950 border border-gray-800">
                <span className="text-gray-400 block text-[11px]">Token-Dropping Rate:</span>
                <span className="text-base font-bold text-cyan-300">0.004%</span>
                <span className="text-gray-400 text-[10px] block mt-1">Down from 2.140% (535x improvement)</span>
              </div>
            </div>
          </ExpandableSection>
        </div>
      </section>

      {/* TIER 3: TECHNICAL DEEP-DIVE NAVIGATION CARDS */}
      <section className="space-y-4">
        <h2 className="text-xs font-mono uppercase tracking-wider text-gray-400">
          Tier 3 — Supervisory Investigation Modules & Control Domains
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              to: '/risk-indices',
              title: 'Systemic Risk Telemetry',
              desc: 'Continuous tracking of S_sys, G-SRI, C-SRI, p(doom), and autonomous agent drift.',
              icon: Activity,
              badge: '12 INDICES'
            },
            {
              to: '/compliance',
              title: 'Compliance Matrix',
              desc: 'Full cross-jurisdictional compliance across 20 statutory and treaty regimes.',
              icon: ShieldCheck,
              badge: '20 REGIMES'
            },
            {
              to: '/cryptographic-integrity',
              title: 'Cryptographic Integrity',
              desc: 'NIST FIPS 203/204/205 PQC ledger, zkML prover health, and TEE attestation.',
              icon: KeyRound,
              badge: 'PQC + zkML'
            },
            {
              to: '/digital-twin',
              title: 'Digital Twin Panels',
              desc: 'Deterministic replay outcomes for Panels 13–15 and Drills 042–045.',
              icon: Cpu,
              badge: 'PANELS 13–15'
            },
            {
              to: '/control-domains',
              title: 'Control Domains 01–10',
              desc: 'Detailed status and sub-controls for GIEN foundational control domains CD-01 to CD-10.',
              icon: Sliders,
              badge: '10 DOMAINS'
            },
            {
              to: '/constitutional',
              title: 'Constitutional Invariants',
              desc: 'Treaty invariants CI-001 to CI-024 verified with TLA+ specifications.',
              icon: FileCheck2,
              badge: '24 INVARIANTS'
            },
            {
              to: '/scenario-planner',
              title: 'Scenario Planner',
              desc: 'Interactive simulator for phase transitions and the Ω-GAR dissolution arc.',
              icon: Compass,
              badge: 'SIMULATOR'
            },
            {
              to: '/submission-packages',
              title: 'Submission Packages',
              desc: 'Multi-step regulator-ready package builder with machine-readable OSCAL JSON.',
              icon: PackageCheck,
              badge: 'PACKAGE BUILDER'
            }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="group p-4 rounded-xl bg-gray-900 border border-gray-800 hover:border-indigo-600/60 hover:bg-gray-850 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2 rounded-lg bg-gray-800 text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-gray-800 text-gray-300 border border-gray-700">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-gray-100 group-hover:text-indigo-300 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-gray-400 mt-1 line-clamp-2 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-800 flex items-center justify-between text-xs font-mono text-indigo-400 group-hover:translate-x-0.5 transition-transform">
                  <span>Open Deep Dive</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FILING REFERENCE METADATA BLOCK */}
      <section className="p-5 rounded-xl bg-gray-900/90 border border-gray-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-800 pb-3">
          <div>
            <h3 className="text-xs font-semibold text-gray-200 uppercase tracking-wider font-mono">
              Statutory Supervisory Corpus Filing Manifest
            </h3>
            <span className="text-xs font-mono text-gray-400">
              Protocol SGR-028 Attestation Record (Filing: {FILING_METADATA.filingReference})
            </span>
          </div>
          <StatusBadge status="VERIFIED" size="sm" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
          <div className="p-2.5 rounded bg-gray-950 border border-gray-800">
            <span className="text-gray-400 block text-[10px]">Supervisory Manifest Hash:</span>
            <span className="text-gray-200 truncate block mt-0.5" title={FILING_METADATA.manifestHash}>
              {FILING_METADATA.manifestHash}
            </span>
          </div>
          <div className="p-2.5 rounded bg-gray-950 border border-gray-800">
            <span className="text-gray-400 block text-[10px]">WORM Merkle Root:</span>
            <span className="text-emerald-400 truncate block mt-0.5" title={FILING_METADATA.merkleRoot}>
              {FILING_METADATA.merkleRoot}
            </span>
          </div>
          <div className="p-2.5 rounded bg-gray-950 border border-gray-800">
            <span className="text-gray-400 block text-[10px]">Signature Algorithm:</span>
            <span className="text-cyan-300 block mt-0.5">{FILING_METADATA.signatureAlgorithm}</span>
          </div>
          <div className="p-2.5 rounded bg-gray-950 border border-gray-800">
            <span className="text-gray-400 block text-[10px]">Jurisdictional Scope:</span>
            <span className="text-gray-200 block mt-0.5">{FILING_METADATA.jurisdictionsCovered}</span>
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-gray-400">
          <div>Signatory: <strong className="text-gray-200">{FILING_METADATA.leadArchitect}</strong></div>
          <div>Auditor: <strong className="text-gray-200">{FILING_METADATA.supervisoryDelegate}</strong></div>
          <Link to="/submission-packages" className="text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1">
            <span>View Full Package & OSCAL Export</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </section>
      {/* AI-POWERED REGULATORY ASSISTANT SIDE-PANEL */}
      <RegulatoryAssistantPanel
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        selectedContextSummary="Daily Supervisory Brief (/dashboard) — 24h Evaluation Window ending 09:00 UTC"
        queuedPrompt={queuedPrompt}
      />
    </div>
  );
};
