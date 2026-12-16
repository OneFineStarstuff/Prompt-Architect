import React, { useState } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  ExternalLink,
  Copy,
  Check,
  GitBranch,
  Lock,
  FileCode2,
  Calendar,
  Activity,
} from 'lucide-react';
import { useToast } from '../ui/Toast';

interface DailyGienDossierPanelProps {
  computeMode: string;
  sSys: number;
  gSri: number;
  pDoomKernel: number;
  deltaOscal: number;
}

const STRATEGIC_MAXIM =
  'One decision. One quarter. One lever. Guard the Invariants. Honor the Quorum. Transmit the Proof. The future is verifiable. Let\'s get to work';

const OFFICIAL_EU_REFERENCES = [
  {
    code: 'Regulation (EU) 2024/1689 · EU AI Act',
    source: 'EUR-Lex Official Journal (OJ L, 2024/1689)',
    url: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj',
    milestones:
      'In force Aug 1, 2024 · Feb 2, 2025 Prohibited AI & Art. 4 AI Literacy · Aug 2, 2025 Art. 51–56 GPAI · Aug 2, 2026 General & Annex III High-Risk · Aug 2, 2027 Annex I Embedded AI.',
  },
  {
    code: 'Regulation (EU) 2022/2554 · EU DORA',
    source: 'EUR-Lex Official Journal (OJ L 333, 27.12.2022)',
    url: 'https://eur-lex.europa.eu/eli/reg/2022/2554/oj',
    milestones:
      'Enforced Jan 17, 2025 · Art. 5–16 ICT Risk Mgmt · Art. 17–23 Major ICT Incident Classification & Reporting · Art. 24–27 TLPT · Art. 28–44 ICT Third-Party Risk & ESAs RTS/ITS.',
  },
  {
    code: 'Directive (EU) 2022/2555 · NIS2 & Reg. 2016/679 · GDPR',
    source: 'EUR-Lex Official Portals',
    url: 'https://eur-lex.europa.eu/eli/dir/2022/2555/oj',
    milestones:
      'NIS2 Art. 21 Cybersecurity Risk & Art. 23 24h/72h Incident Notification · GDPR Art. 17 Erasure via off-ledger crypto key-shredding, Art. 22 Automated Decisions, Art. 35 DPIA.',
  },
];

const SIMULATED_INDEX_GRID = [
  { symbol: 'S_sys', label: 'Aggregate Systemic Risk', value: '0.0412', bound: '< 0.0800', state: 'NOMINAL' },
  { symbol: 'G-SRI', label: 'Global Socio-Risk Index', value: '0.0284', bound: '< 0.0500', state: 'NOMINAL' },
  { symbol: 'C-SRI', label: 'Compute-Concentration SRI', value: '0.0319', bound: '< 0.0600', state: 'NOMINAL' },
  { symbol: 'CGR-I', label: 'Cross-Border Contagion', value: '0.0195', bound: '< 0.0450', state: 'NOMINAL' },
  { symbol: 'CCR-I', label: 'Cloud / Model Correlated Risk', value: '0.0271', bound: '< 0.0500', state: 'NOMINAL' },
  { symbol: 'G-SRI-VII', label: 'Epoch-VII Sovereign Drift', value: '0.0148', bound: '< 0.0350', state: 'NOMINAL' },
  { symbol: 'A-SRI', label: 'Autonomous Agent Risk', value: '0.0362', bound: '< 0.0600', state: 'GUARDED' },
  { symbol: 'P-SRI', label: 'Policy & Prompt Drift SRI', value: '0.0220', bound: '< 0.0400', state: 'NOMINAL' },
  { symbol: 'p(doom)', label: 'Raw Unbounded Hazard Est.', value: '0.0014', bound: '< 0.0050', state: 'SIMULATED' },
  { symbol: 'p(doom)_kernel', label: 'Kernel-Locked Residual', value: '0.0000', bound: '=== 0.0000', state: 'LOCKED' },
  { symbol: 'Δ_drift', label: '24h Semantic Prompt Drift', value: '+0.42%', bound: '< 3.00%', state: 'PASS' },
  { symbol: 'Δ_OSCAL', label: 'OSCAL v1.2.3 Diff Delta', value: '0.0042', bound: '< 0.0200', state: 'PASS' },
];

const CONTROL_DOMAINS_24H = [
  { id: 'CD-01', domain: 'Identity & Attestation Mesh', status: 'GREEN', evidence: 'PCR_MATCH=TRUE across 100% SEV-SNP / TDX pods' },
  { id: 'CD-02', domain: 'GIEN-ZTAI-02 Enclave Patching', status: 'AMBER', evidence: '89% → 96.4% microcode closure; remaining 3.6% isolated' },
  { id: 'CD-03', domain: 'zkML / Halo2-KZG & SnarkPack', status: 'GREEN', evidence: '1,024:1 batching · 14.2 ms verify · 99.98% proof liveness' },
  { id: 'CD-04', domain: 'StaR-MoE Routing Stability', status: 'GREEN', evidence: 'Router entropy damped at 0.31 nats; zero collapse events' },
  { id: 'CD-05', domain: 'PQC WORM & Merkle-DAG Ledger', status: 'GREEN', evidence: 'FIPS 203/204/205 active · S3 Object Lock Compliance verified' },
  { id: 'CD-06', domain: 'PromptArchitect & OPA-Rego Gates', status: 'GREEN', evidence: '0 unapproved drift bypasses · SHA-256 JSON archive active' },
  { id: 'CD-07', domain: 'Emergency Override & Quorum', status: 'GREEN', evidence: '8.4 ms kill-switch trip · dual-operator quorum intact' },
  { id: 'CD-08', domain: 'Digital Twin Panels 13–15', status: 'GREEN', evidence: 'Panel 13 flash-crash, Panel 14 sybil, Panel 15 PQC replay PASS' },
  { id: 'CD-09', domain: 'GitOps & K8s Zero-Trust', status: 'GREEN', evidence: 'Signed OCI digests · Kyverno / OPA admission zero violations' },
  { id: 'CD-10', domain: 'CFE-1.0 & Protocol SGR-028', status: 'GREEN', evidence: 'TLA+ CI-001..CI-024 verified · Transcript Registry synced' },
];

const GAP_REMEDIATION_QUARTERS = [
  {
    quarter: 'Q1 · Guard the Invariants',
    lever: 'CI Trust Backbone (Hard Blocking Gates)',
    owner: 'Platform SecOps Lead & Release Engineering',
    scope: 'Block merges unless tsc --noEmit, OPA-Rego prompt gates, OSCAL v1.2.3 SSP/AR schema validation, and crosswalk checks pass.',
    deliverable: '.github/workflows/sentinel-ci-trust-gate.yml + immutable SARIF + OSCAL AR artifacts',
  },
  {
    quarter: 'Q2 · Honor the Quorum',
    lever: 'Dual-Operator Quorum & EU AI Act Art. 14 Controls',
    owner: 'Chief AI Risk Officer & Model Validation Lead',
    scope: 'Enforce 2-person cryptographic approval for Tier-1 prompt promotions, GIEN-ZTAI-02 enclave closures, and DORA Art. 17 4h/24h classification.',
    deliverable: 'PromptArchitect Security Settings API rotation audit + EU AI Act Annex IV evidence pack',
  },
  {
    quarter: 'Q3 · Transmit the Proof',
    lever: 'Knowledge Backbone & Signed Telemetry Federation',
    owner: 'RAG Governance Architect & Regulatory Reporting Lead',
    scope: 'Unify RAGHealthMonitor attribution scores, PromptArchitect version diffs, and signed JSON-LD / OSCAL ZIP exports into automated DORA TLPT drills.',
    deliverable: 'Continuous RAG attribution ledger + automated supervisor-ready OSCAL ZIP transmission',
  },
  {
    quarter: 'Q4 · Verifiable Future',
    lever: 'Autonomous Continuous Assurance Loop (OS-TASK-01..06)',
    owner: 'Enterprise Compliance Engineering & Internal Audit',
    scope: 'Verify full-year compliance-as-code history against NIST AI RMF, ISO 42001, DORA, and EU AI Act 2026 high-risk readiness.',
    deliverable: 'Annual external audit package backed by SHA-256 / ML-DSA-87 hash-chained evidence',
  },
];

const CI_WORKFLOW_SNIPPET = `name: Sentinel CI Trust Gate (EU AI Act & DORA)
on: [pull_request, push]
jobs:
  trust-and-knowledge-backbone:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: npm ci
      - name: TypeScript & Build Verification
        run: npx tsc --noEmit && npm run build
      - name: Regulatory Crosswalk & OSCAL v1.2.3 Gate
        run: node scripts/validate-crosswalk.mjs
      - name: OPA-Rego Policy Gate (EU AI Act Art.12/14 & DORA Art.9)
        run: opa test policy/sentinel_prompt_gate.rego --v0-compatible`;

export const DailyGienDossierPanel: React.FC<DailyGienDossierPanelProps> = ({
  computeMode,
  sSys,
  gSri,
  pDoomKernel,
  deltaOscal,
}) => {
  const { addToast } = useToast();
  const [copiedCi, setCopiedCi] = useState(false);

  const handleCopyCi = async () => {
    try {
      await navigator.clipboard.writeText(CI_WORKFLOW_SNIPPET);
      setCopiedCi(true);
      addToast('Copied CI Trust Backbone workflow YAML.', 'success');
      window.setTimeout(() => setCopiedCi(false), 1800);
    } catch {
      addToast('Clipboard permission denied.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner: Daily 24h Window & Explicit Fictional-vs-Real Boundary */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-400 font-bold flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" />
              <span>24-Hour Supervisory Evaluation Window · Ending 09:00 UTC</span>
            </div>
            <h2 className="text-lg font-bold text-slate-100">
              Daily GIEN / Sentinel v2.4 Governance Dossier &amp; Official EU AI Act · DORA Implementation Plan
            </h2>
            <p className="text-xs text-slate-400 max-w-4xl">
              Consolidates 24-hour systemic-risk telemetry placeholders, CFE-1.0 / Protocol SGR-028 formal invariant checks, and repository-grounded CI Trust &amp; Knowledge Backbone controls aligned to binding EU regulations.
            </p>
          </div>
          <div className="text-right font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
            <div>Compute Regime: <span className="text-cyan-300 font-bold">{computeMode}</span></div>
            <div>Window: <span className="text-emerald-300">T-24h → 09:00 UTC</span></div>
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-amber-950/25 border border-amber-800/50 text-xs text-amber-200 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong className="font-mono text-amber-300">FICTIONAL CONSTRUCTS &amp; SIMULATED TELEMETRY NOTICE:</strong>{' '}
            All GIEN metrics (<code className="font-mono text-cyan-300">S_sys</code>={sSys.toFixed(4)},{' '}
            <code className="font-mono text-cyan-300">G-SRI</code>={gSri.toFixed(4)},{' '}
            <code className="font-mono text-cyan-300">p(doom)_kernel</code>={pDoomKernel.toFixed(4)},{' '}
            <code className="font-mono text-cyan-300">Δ_OSCAL</code>={deltaOscal.toFixed(4)}), treaty models (<code className="font-mono text-cyan-300">CFE-1.0</code>, <code className="font-mono text-cyan-300">SGR-028</code>, <code className="font-mono text-cyan-300">Transcript Registry</code>, <code className="font-mono text-cyan-300">Intervention Proof Verifier</code>), and <code className="font-mono text-cyan-300">GIEN-ZTAI-02</code> remediation numbers below are <strong>simulated placeholders</strong> for architecture demonstration. Real-world legal duties follow exclusively the EUR-Lex statutory texts cited below.
          </div>
        </div>
      </div>

      {/* Authoritative Official EU Sources */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 font-mono">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Official EU Statutory Baselines (EU AI Act 2024/1689 &amp; DORA 2022/2554)</span>
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 text-xs">
          {OFFICIAL_EU_REFERENCES.map((ref) => (
            <div
              key={ref.code}
              className="p-4 rounded-lg bg-slate-950 border border-slate-800 flex flex-col justify-between gap-2"
            >
              <div className="space-y-1.5">
                <div className="font-mono font-bold text-cyan-300">{ref.code}</div>
                <div className="text-[11px] text-slate-400 font-mono">{ref.source}</div>
                <p className="text-slate-300 leading-relaxed">{ref.milestones}</p>
              </div>
              <a
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400 hover:text-emerald-300 pt-1"
              >
                <span>Inspect Official EUR-Lex Text</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* Simulated 24h Indices & Control Domains 01-10 */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-100 font-mono">
              Systemic &amp; Kernel Indices (24h Window · Simulated)
            </h3>
            <span className="text-[10px] font-mono text-amber-300">SIMULATED PLACEHOLDER</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs font-mono">
            {SIMULATED_INDEX_GRID.map((idx) => (
              <div
                key={idx.symbol}
                className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 space-y-0.5"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-cyan-300">{idx.symbol}</span>
                  <span className="text-[10px] text-emerald-400">{idx.state}</span>
                </div>
                <div className="text-base font-bold text-slate-100 tabular-nums">{idx.value}</div>
                <div className="text-[10px] text-slate-400 truncate" title={idx.label}>
                  {idx.label}
                </div>
                <div className="text-[10px] text-slate-500 tabular-nums">Bound {idx.bound}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-100 font-mono">
              GIEN Control Domains 01–10 &amp; CFE-1.0 / SGR-028 Status (Simulated)
            </h3>
            <span className="text-[10px] font-mono text-slate-400">OSCAL 1.2.3</span>
          </div>
          <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/80 border border-slate-800 rounded-lg bg-slate-950">
            {CONTROL_DOMAINS_24H.map((cd) => (
              <div key={cd.id} className="px-3 py-2 flex items-start justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <div className="font-mono font-bold text-slate-100">
                    {cd.id} · {cd.domain}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{cd.evidence}</div>
                </div>
                <span
                  className={`font-mono text-[10px] font-bold shrink-0 ${
                    cd.status === 'GREEN' ? 'text-emerald-400' : 'text-amber-300'
                  }`}
                >
                  {cd.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Constitutional Invariants, Deployment Update, & CI Trust Backbone */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 font-mono">
            <Lock className="w-4 h-4 text-indigo-400" />
            <span>CFE-1.0, Protocol SGR-028 &amp; 24h Deployment Status (Simulated)</span>
          </h3>
          <div className="space-y-2.5 text-xs text-slate-300 leading-relaxed">
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
              <div className="font-mono font-bold text-indigo-300">
                Formal Verification &amp; Treaty Smart Contracts [Fictional Construct]
              </div>
              <p className="mt-1 text-slate-400">
                <code className="text-slate-200">TLA+ / Apalache</code> bounded proof obligations CI-001..CI-024 verified;{' '}
                <code className="text-slate-200">Transcript Registry</code> anchored 1,440 epoch roots;{' '}
                <code className="text-slate-200">Intervention Proof Verifier</code> smart-contract quorum check and zero-knowledge voting tally confirmed zero unverified state transitions.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
              <div className="font-mono font-bold text-cyan-300 flex items-center gap-1.5">
                <GitBranch className="w-3.5 h-3.5" />
                <span>24h Repository &amp; Deployment Pulse (Vercel + GitHub · 09:00 UTC)</span>
              </div>
              <p className="mt-1 text-slate-400">
                Vite 6 + TypeScript production build green (<code className="text-emerald-400">tsc --noEmit</code> clean); regulatory crosswalk validator passes all EU AI Act, DORA, and NIST AI RMF control mappings; Vercel preview promotion gated behind OSCAL v1.2.3 &amp; SHA-256 backup verification.
              </p>
            </div>
          </div>
        </div>

        <div className="xl:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 font-mono">
              <FileCode2 className="w-4 h-4 text-cyan-400" />
              <span>CI Trust Backbone Gate (.github/workflows)</span>
            </h3>
            <button
              type="button"
              onClick={() => void handleCopyCi()}
              className="px-2.5 py-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-700 text-cyan-300 text-[11px] font-mono font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              {copiedCi ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedCi ? 'Copied' : 'Copy YAML'}</span>
            </button>
          </div>
          <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-cyan-200 overflow-x-auto leading-relaxed">
            <code>{CI_WORKFLOW_SNIPPET}</code>
          </pre>
        </div>
      </div>

      {/* Owner-Assigned Quarterly Rollout & Strategic Maxim */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 font-mono">
              <Calendar className="w-4 h-4 text-emerald-400" />
              <span>Owner-Assigned Quarterly Execution Plan (CI Trust + Knowledge Backbone)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Operationalizing continuous EU AI Act (2024/1689) and DORA (2022/2554) readiness without telemetry drift.
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-slate-950 border border-cyan-800/50 text-xs font-mono text-cyan-200 text-center">
          &ldquo;{STRATEGIC_MAXIM}&rdquo;
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {GAP_REMEDIATION_QUARTERS.map((q) => (
            <div
              key={q.quarter}
              className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2 flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <div className="font-mono font-bold text-emerald-300">{q.quarter}</div>
                <div className="font-semibold text-slate-100">{q.lever}</div>
                <div className="text-[11px] font-mono text-indigo-300">Owner: {q.owner}</div>
                <p className="text-slate-400 leading-relaxed">{q.scope}</p>
              </div>
              <div className="pt-2 border-t border-slate-800/80 text-[10px] font-mono text-cyan-300">
                Artifact: {q.deliverable}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
