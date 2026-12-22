import React, { useState } from 'react';
import {
  Download,
  BookOpen,
  CheckCircle2,
  Layers,
  Shield,
  Cpu,
  FileCode2,
  RefreshCw,
  AlertOctagon,
} from 'lucide-react';

const MASTER_SPEC_TITLE =
  'Sentinel / Omni-Sentinel AI Governance Platform v2.4 — 2026–2035 Reference Architecture, Monitoring Loops & Critical Review';

const MASTER_SPEC_ABSTRACT =
  'Master engineering specification and implementation roadmap for Sentinel v2.4 covering AGI/ASI containment, systemic risk telemetry (S_sys, G-SRI, p(doom)), the Enterprise AI Agent Interoperability Protocol (EAIP) and Executive Cognitive Orchestrator oversight, DORA/EU AI Act/NIST AI RMF/ISO 42001 alignment, OSCAL 1.2.3 tooling, ZKP verification, pqc_worm_logger.py S3 Object Lock audit pipelines, continuously looping monitoring/alerting tasks, and an in-depth critical review of current application weaknesses and next priorities.';

const SECTIONS = [
  {
    id: 'telemetry',
    title: '1. Systemic Risk Telemetry & Containment (S_sys, G-SRI, p(doom))',
    icon: Shield,
    summary:
      'Live coupling between frontier model deployment gates and normalized composite risk indices across ExecutiveSummary and SystemicRiskTelemetry.',
    points: [
      'S_sys (0.00–1.00): Aggregate systemic contagion index weighting capability jumps, multi-agent correlation, and unmitigated audit drift.',
      'G-SRI (Global Systemic Risk Index): Rolling weighted signal linking PromptArchitect safety scores, red-team failure rates, and external threat feeds.',
      'p(doom) Tail-Risk Bound: Monte Carlo percentile tracker (p50/p95/p99) triggering containment throttles and HITL kill-switches.',
      'Cross-dashboard state propagates live from PromptArchitect via GovernanceContext into RiskIndicesPage and SubmissionPackagesPage.',
    ],
  },
  {
    id: 'eaip',
    title: '2. EAIP Protocol & Executive Cognitive Orchestrator Oversight',
    icon: Layers,
    summary:
      'Defines interoperable agent-to-agent standards, schemas, authentication, safety handshakes, trust verification, and supervisory governance.',
    points: [
      'Transport & Schema: Signed JSON-LD / Protobuf envelopes carrying trace_id, sender_did, risk_tier, policy_hash, and revocation_ttl.',
      'Authentication & Attestation: Mutual mTLS + hardware TEE/TPM PCR_MATCH quote validation before opening peer channels.',
      'Safety Handshake: Pre-execution OPA Rego invariant check confirming human sponsor attribution and bounded tool permissions.',
      'Executive Cognitive Orchestrator: Supervisory meta-agent enforcing quorum sign-off, cross-agent circuit breakers, and replay audit tokens.',
    ],
  },
  {
    id: 'compliance',
    title: '3. Regulatory Alignment, OSCAL 1.2.3 & ZKP Pipelines',
    icon: FileCode2,
    summary:
      'Automates crosswalk traceability across EU AI Act (Art. 14), DORA (Art. 9), NIST AI RMF 1.0, ISO/IEC 42001, and SEC 17a-4 retention locks.',
    points: [
      'One-click OSCAL 1.2.3 bundle export sealed with SHA-256 digests and ECDSA signatures for regulator submissions.',
      'ZKP regulatory circuits prove threshold compliance (e.g., S_sys < 0.28, valid PCR quote) without exposing model weights or PII.',
      'pqc_worm_logger.py appends hash-chained records with hybrid post-quantum signatures (ML-DSA / Ed25519) into S3 Object Lock WORM storage.',
      'PromptArchitect combines CoT Builder, Dynamic Templates, Linter, Golden Suite (52+ inputs), Semantic Diff, and signed JSON/PDF bundles.',
    ],
  },
  {
    id: 'roadmap',
    title: '4. Phased Engineering Roadmap (2026–2035)',
    icon: Cpu,
    summary:
      'Decade-long milestone plan uniting WebSocket telemetry dashboards, Monte Carlo stress testers, and sovereign oversight readiness.',
    points: [
      '2026–2027 (Horizon I — Foundation): Production OSCAL 1.2.3 automation, EU AI Act & DORA live crosswalks, TEE quotes, PromptArchitect v2.4.',
      '2028–2030 (Horizon II — Autonomous Interop): Full EAIP federation, real-time ZKP regulatory reporting, PQC WORM cutover.',
      '2031–2033 (Horizon III — Frontier Containment): Hardware capability throttles, cross-border treaty telemetry exchanges, multi-lab circuit breakers.',
      '2034–2035 (Horizon IV — Ω-GAR Sovereign Era): Continuous formal verification of executive agent fleets and immutable generational vaults.',
    ],
  },
];

const MONITORING_LOOPS = [
  {
    task: 'G-SRI Composite Poller',
    frequency: 'Every 5s (WS) / 30s (fallback)',
    source: 'telemetry_stream + PromptArchitect drift',
    config: 'amber > 0.08 · critical > 0.14',
    behavior: 'Emits threshold badge update, logs EWI entry, and surfaces containment banner on SystemicRiskTelemetry.',
  },
  {
    task: 'TEE / TPM PCR_MATCH Verifier',
    frequency: 'Every 60s + pre-deploy gate',
    source: 'Hardware attestation quote endpoint',
    config: 'Strict golden PCR0/PCR2 digest match',
    behavior: 'Blocks release promotion, invalidates node EAIP handshake token, and triggers immediate ops alert on mismatch.',
  },
  {
    task: 'pqc_worm_logger.py Lock Auditor',
    frequency: 'Every 15 min',
    source: 'S3 Object Lock WORM vault manifest',
    config: 'COMPLIANCE mode · 7-year retention',
    behavior: 'Re-hashes sequential chain pointers; raises SEC 17a-4 integrity alert if lock expiration shortens or hash diverges.',
  },
  {
    task: 'Prompt Drift Watcher (Δ_drift)',
    frequency: 'On every edit & hourly batch',
    source: 'SemanticDiffViewer + OPA Rego scanner',
    config: 'Warn when Δ_drift > 5% or OPA < 100%',
    behavior: 'Flags modified variable schemas/guardrails and requires human sign-off before promoting to main branch.',
  },
  {
    task: 'Socket.IO Node Quorum Heartbeat',
    frequency: 'Every 2s broadcast',
    source: 'server.ts io telemetry_stream',
    config: 'Mark offline after 3 missed ticks',
    behavior: 'Recalculates mesh health percentage and seamlessly falls back to local mesh simulation if transport drops.',
  },
];

const CRITICAL_REVIEW_QUESTIONS = [
  {
    area: 'State & Modularity',
    weakness: 'PromptArchitect.tsx exceeds 6,900 lines with deep local state, increasing maintenance friction and re-render cost.',
    question: 'Should PromptArchitect be split into route-scoped sub-modules backed by a unified Zustand/Context store?',
  },
  {
    area: 'Real vs Simulated Persistence',
    weakness: 'Most governance audit logs, golden suites, and WORM manifests rely on client-side localStorage rather than a durable server database.',
    question: 'Which compliance records (audit trail, versions, golden runs) must move first to Firestore or PostgreSQL with server-side signing?',
  },
  {
    area: 'Security & RBAC',
    weakness: 'Single-session persona switching does not enforce server-verified authentication or quorum approvals for main-branch merges.',
    question: 'How should multi-approver cryptographic sign-off and role-based access control gate production OSCAL exports?',
  },
  {
    area: 'Live Telemetry Grounding',
    weakness: 'Node CPU/memory metrics and Monte Carlo parameters are still simulated rather than ingested from real cluster exporters.',
    question: 'Which external telemetry feed (OpenTelemetry, Prometheus, or live enclave agent) should replace the simulated loop first?',
  },
  {
    area: 'UX Discoverability',
    weakness: 'Even with grouped tabs, 30+ sub-views inside one page create steep onboarding cognitive load for non-engineer auditors.',
    question: 'Would role-based workspace presets (Auditor View vs Prompt Engineer View) drastically simplify daily navigation?',
  },
];

function buildMarkdownDossier(): string {
  const sectionText = SECTIONS.map(
    (s) => `## ${s.title}\n\n${s.summary}\n\n${s.points.map((p) => `- ${p}`).join('\n')}`
  ).join('\n\n');

  const loopTable = MONITORING_LOOPS.map(
    (l) => `| ${l.task} | ${l.frequency} | ${l.source} | ${l.config} | ${l.behavior} |`
  ).join('\n');

  const reviewTable = CRITICAL_REVIEW_QUESTIONS.map(
    (r) => `| ${r.area} | ${r.weakness} | ${r.question} |`
  ).join('\n');

  return `<title>${MASTER_SPEC_TITLE}</title>\n\n<abstract>\n${MASTER_SPEC_ABSTRACT}\n</abstract>\n\n<content>\n${sectionText}\n\n## 5. Continuously Looping Monitoring & Alerting Tasks\n\n| Task | Frequency | Telemetry Source | Threshold / Config | Expected Behavior & Remediation |\n| --- | --- | --- | --- | --- |\n${loopTable}\n\n## 6. Critical Application Review & Probing Questions\n\n| Area | Observed Weakness / Bottleneck | Probing Question for Next Phase |\n| --- | --- | --- |\n${reviewTable}\n\n## 7. Cross-Dashboard Interaction Summary\n\n- **ExecutiveSummary**: Board-level KPI posture and risk digest.\n- **SystemicRiskTelemetry**: Live WebSocket supervisory stream, G-SRI/S_sys trends, EWI alerts.\n- **ScenarioPlannerPage**: Monte Carlo planetary systemic risk stress testing and policy propagation.\n- **ComplianceMatrixPage**: OSCAL 1.2.3 crosswalks across EU AI Act, DORA, NIST AI RMF, and ISO 42001.\n- **PromptArchitect**: Authoring (CoT Builder, Dynamic Templates, Wizard), Testing (Live Gemini Sandbox, Linter, Golden Suite), Governance (Risk Eval Runner, Roadmap), and signed exports.\n</content>\n`;
}

export const SentinelRoadmapV24Panel: React.FC = () => {
  const [downloaded, setDownloaded] = useState(false);

  const handleDownloadMarkdown = () => {
    const md = buildMarkdownDossier();
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sentinel-v2.4-master-spec-2026-2035.md';
    a.click();
    URL.revokeObjectURL(url);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 text-cyan-400">
              <BookOpen className="h-4 w-4" />
              <span className="font-mono text-[11px] uppercase tracking-wider">&lt;title&gt; Master Specification</span>
            </div>
            <h3 className="mt-1.5 text-base font-semibold text-white">{MASTER_SPEC_TITLE}</h3>
            <p className="mt-2 rounded-lg border border-slate-800 bg-slate-950/70 p-3 text-xs leading-relaxed text-slate-300">
              <span className="mr-1.5 font-mono text-[10px] text-cyan-400">&lt;abstract&gt;</span>
              {MASTER_SPEC_ABSTRACT}
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="flex shrink-0 items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400 cursor-pointer"
          >
            {downloaded ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
            {downloaded ? 'Downloaded' : 'Download Markdown'}
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {SECTIONS.map((sec) => {
          const Icon = sec.icon;
          return (
            <div key={sec.id} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-cyan-400" />
                <h4 className="text-xs font-semibold text-white">{sec.title}</h4>
              </div>
              <p className="mt-1.5 text-xs text-slate-400">{sec.summary}</p>
              <ul className="mt-3 space-y-1.5 text-xs text-slate-300">
                {sec.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-500/80" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Monitoring Loops Table */}
      <div className="overflow-auto rounded-xl border border-slate-800 bg-slate-900/60">
        <div className="flex items-center gap-2 border-b border-slate-800 px-4 py-2.5 text-xs font-semibold text-white">
          <RefreshCw className="h-3.5 w-3.5 text-emerald-400" />
          Continuously Looping Monitoring &amp; Alerting Tasks
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[11px] uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-3.5 py-2">Task</th>
              <th className="px-3.5 py-2">Frequency</th>
              <th className="px-3.5 py-2">Telemetry Source</th>
              <th className="px-3.5 py-2">Threshold / Config</th>
              <th className="px-3.5 py-2">Expected Behavior &amp; Remediation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {MONITORING_LOOPS.map((row) => (
              <tr key={row.task} className="hover:bg-slate-800/40">
                <td className="px-3.5 py-2.5 font-mono text-cyan-300 whitespace-nowrap">{row.task}</td>
                <td className="px-3.5 py-2.5 text-slate-300 whitespace-nowrap tabular-nums">{row.frequency}</td>
                <td className="px-3.5 py-2.5 text-slate-400">{row.source}</td>
                <td className="px-3.5 py-2.5 font-mono text-[11px] text-amber-300">{row.config}</td>
                <td className="px-3.5 py-2.5 text-slate-300">{row.behavior}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Critical Review & Probing Questions */}
      <div className="overflow-auto rounded-xl border border-amber-900/40 bg-slate-900/60">
        <div className="flex items-center gap-2 border-b border-amber-900/40 px-4 py-2.5 text-xs font-semibold text-amber-200">
          <AlertOctagon className="h-3.5 w-3.5 text-amber-400" />
          Critical Application Review &amp; Probing Questions
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-[11px] uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-3.5 py-2">Area</th>
              <th className="px-3.5 py-2">Observed Weakness / Bottleneck</th>
              <th className="px-3.5 py-2">Probing Question for Next Iteration</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {CRITICAL_REVIEW_QUESTIONS.map((q) => (
              <tr key={q.area} className="hover:bg-slate-800/40">
                <td className="px-3.5 py-2.5 font-semibold text-amber-300 whitespace-nowrap">{q.area}</td>
                <td className="px-3.5 py-2.5 text-slate-300">{q.weakness}</td>
                <td className="px-3.5 py-2.5 text-cyan-200">{q.question}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
