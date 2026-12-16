import React, { useState } from 'react';
import {
  Users,
  Briefcase,
  ArrowRight,
  CheckCircle2,
  Layers,
} from 'lucide-react';
import { useToast } from './Toast';

interface TargetAudienceUseCasesProps {
  onApplyScenarioPrompt: (promptText: string, scenarioTitle: string) => void;
  onJumpToTab?: (tab: string) => void;
}

interface AudienceSegment {
  id: string;
  role: string;
  organizationProfile: string;
  coreNeed: string;
  primaryWorkflow: string;
}

interface UseCaseScenario {
  id: string;
  number: string;
  title: string;
  personaRole: string;
  category: 'AI Governance' | 'Coding Assistance' | 'Data Analysis' | 'Customer Service' | 'Content Creation' | 'FinOps & Model Ops';
  painPoint: string;
  architecturalPattern: string;
  measurableBenefit: string;
  recommendedTab: { label: string; tabId: string };
  starterPrompt: string;
}

const TARGET_AUDIENCE_SEGMENTS: AudienceSegment[] = [
  {
    id: 'aud-prompt-eng',
    role: 'AI / ML & Prompt Systems Engineers',
    organizationProfile: 'Platform AI Teams building production RAG & agent pipelines',
    coreNeed: 'Version control, regression diffing, token OpEx forecasting, and multi-model benchmarking before deployment.',
    primaryWorkflow: 'Author -> Diff -> Benchmark Suite -> CI/CD Export',
  },
  {
    id: 'aud-governance',
    role: 'Enterprise DevSecOps & AI Governance Leads',
    organizationProfile: 'Global Systemically Important Financial Institutions (G-SIFIs) & SaaS',
    coreNeed: 'Preventing policy drift against EU AI Act, NIST AI RMF, and OSCAL 1.1.2 controls across hundreds of shared prompts.',
    primaryWorkflow: 'OSCAL Drift Monitor -> Negative Constraints -> Regulator Export',
  },
  {
    id: 'aud-support-ops',
    role: 'Customer Experience & Support Operations Architects',
    organizationProfile: 'High-volume B2B SaaS & Enterprise Support Desks',
    coreNeed: 'De-escalating SLA tickets safely without hallucinated refunds, PII exposure, or off-policy commitments.',
    primaryWorkflow: 'Customer Service Templates -> Guardrail Fencing -> Batch Run',
  },
  {
    id: 'aud-content',
    role: 'Technical Product Marketers & Editorial Strategists',
    organizationProfile: 'Developer Tools, Cybersecurity & Enterprise Content Teams',
    coreNeed: 'Producing SEO-structured technical briefs cleanly while blocking generic AI clichés and unverified statistics.',
    primaryWorkflow: 'Content Creation Library -> Variable Injection -> Version Timeline',
  },
  {
    id: 'aud-data-risk',
    role: 'Quantitative Risk & Data Analysts',
    organizationProfile: 'Financial Compliance, Econometric Modeling & BI Teams',
    coreNeed: 'Reproducible exploratory analysis and time-series drift detection with strict provenance and zero fabricated metrics.',
    primaryWorkflow: 'Data Analysis Templates -> Semantic Clustering -> Audit Dossier',
  },
];

const USE_CASE_SCENARIOS: UseCaseScenario[] = [
  {
    id: 'uc-01',
    number: '01',
    title: 'Regulated Financial & Compliance Briefing Without Policy Drift',
    personaRole: 'AI Governance & Model Risk Officer',
    category: 'AI Governance',
    painPoint: 'Manual system prompts frequently fall out of date when OSCAL, EU AI Act Art. 14, or NIST AI RMF rules evolve.',
    architecturalPattern: 'Negative constraint injection + real-time OSCAL Drift Monitor + immutable version history snapshots.',
    measurableBenefit: '100% deterministic audit trail & zero un-gated regulatory exceptions prior to production release.',
    recommendedTab: { label: 'Open Semantic Diff', tabId: 'diff' },
    starterPrompt: `# Role: Regulatory AI Safety Architect\nSynthesize Q4 systemic risk metrics for {{business_unit}} across {{jurisdiction}}.\n\n### Negative Constraints\n- DO NOT cite unverified compliance exemptions or fabricated metrics.\n- Flag high-uncertainty findings for human supervisory oversight under EU AI Act Article 14.\n\n### Underlying Assumptions\n- Telemetry originates from PQC WORM attested audit logs under Protocol SGR-028.`,
  },
  {
    id: 'uc-02',
    number: '02',
    title: 'Multi-Model Cost & Quality Optimization Prior to Traffic Rollout',
    personaRole: 'LLM Infrastructure & FinOps Lead',
    category: 'FinOps & Model Ops',
    painPoint: 'Deploying complex multi-variable templates directly on flagship models causes unexpected token spend spikes.',
    architecturalPattern: 'TokenCostCalculator complexity multiplier + side-by-side Prompt Benchmark Suite across 4+ LLMs.',
    measurableBenefit: 'Up to 68% lower monthly API spend while holding quality scores >= 90/100.',
    recommendedTab: { label: 'Open Benchmark Suite', tabId: 'benchmark' },
    starterPrompt: `# Role: Enterprise Inference Optimization Architect\nEvaluate {{workflow_payload}} and return a structured JSON triage packet with severity, rationale, and next action.\n\n### Negative Constraints\n- DO NOT exceed 350 output tokens.\n- DO NOT add conversational preamble outside valid JSON schema.`,
  },
  {
    id: 'uc-03',
    number: '03',
    title: 'Automated Security Code Review & Refactoring Guardrails',
    personaRole: 'Staff Security & Software Engineer',
    category: 'Coding Assistance',
    painPoint: 'Ad-hoc coding prompts suggest deprecated APIs, unsafe evals, or incomplete TypeScript any types.',
    architecturalPattern: 'Coding Assistance template with CWE/CVE citation mandates and Vitest/Jest edge-case verification.',
    measurableBenefit: '40% faster PR security triage with compile-ready, strictly typed diffs.',
    recommendedTab: { label: 'Open Cost Forecaster', tabId: 'cost' },
    starterPrompt: `# Role: Staff Security & TypeScript Architect\nReview {{code_snippet}} in {{runtime_env}} for injection risks, race conditions, and asymptotic bottlenecks.\n\n### Negative Constraints\n- DO NOT use TypeScript "any" types or placeholder comments.\n- Cite explicit CWE identifiers for every flagged security defect.`,
  },
  {
    id: 'uc-04',
    number: '04',
    title: 'Enterprise Customer Service SLA De-Escalation Under Strict Bounds',
    personaRole: 'VP Customer Operations',
    category: 'Customer Service',
    painPoint: 'Unconstrained support prompts leak internal stack traces or promise unauthorized contractual SLA credits.',
    architecturalPattern: 'Parameterized Customer Service escalation template with tier policy fencing & PII redaction.',
    measurableBenefit: '32% faster Tier-2 resolution time with zero unauthorized refund commitments.',
    recommendedTab: { label: 'Open Template Library', tabId: 'library' },
    starterPrompt: `# Role: Senior Customer Experience Escalation Lead\nDraft a transparent SLA response for {{customer_tier}} regarding {{issue_summary}}.\nConfirmed status: {{root_cause_status}}. Fix ETA: {{resolution_timeline}}.\n\n### Negative Constraints\n- DO NOT promise credits outside {{customer_tier}} policy.\n- DO NOT expose internal error traces or PII.`,
  },
  {
    id: 'uc-05',
    number: '05',
    title: 'Quantitative Time-Series & Statistical Anomaly Auditing',
    personaRole: 'Quantitative Data Scientist',
    category: 'Data Analysis',
    painPoint: 'LLMs conflate correlation with causation or hallucinate p-values when summarizing telemetry CSVs.',
    architecturalPattern: 'Data Analysis template enforcing executable Python/Pandas diagnostics and strict provenance labels.',
    measurableBenefit: 'Reproducible EDA scripts and Kolmogorov-Smirnov drift alerts in under 20 seconds.',
    recommendedTab: { label: 'Open Prompt Quality', tabId: 'quality' },
    starterPrompt: `# Role: Principal Quantitative Data Scientist\nAnalyze {{dataset_csv}} targeting metric {{target_metric}} across window {{time_window}}.\nOutput Summary Statistics, IQR outliers, and falsifiable hypotheses.\n\n### Negative Constraints\n- DO NOT invent p-values or correlations absent from the dataset.\n- Clearly separate correlation signals from causal claims.`,
  },
  {
    id: 'uc-06',
    number: '06',
    title: 'Consolidating Sprawl Across 50+ Organizational Prompt Templates',
    personaRole: 'AI Platform Catalog Manager',
    category: 'Content Creation',
    painPoint: 'Multiple teams create near-duplicate blog, email, and summary prompts with inconsistent tone and guardrails.',
    architecturalPattern: 'NLP Semantic Clustering map (TF-IDF + Cosine Similarity) to spot overlap and merge canonical templates.',
    measurableBenefit: 'Eliminates 35% redundant template maintenance and enforces unified brand voice.',
    recommendedTab: { label: 'Open Semantic Clusters', tabId: 'clusters' },
    starterPrompt: `# Role: Editorial Content Strategist\nProduce 5 blog post outlines on {{topic}} for {{audience}}.\n\n### Negative Constraints\n- DO NOT use generic AI filler or unverified claims.\n- Maintain strict provenance for any cited benchmarks.`,
  },
];

export const TargetAudienceUseCases: React.FC<TargetAudienceUseCasesProps> = ({
  onApplyScenarioPrompt,
  onJumpToTab,
}) => {
  const { addToast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', 'AI Governance', 'FinOps & Model Ops', 'Coding Assistance', 'Customer Service', 'Data Analysis', 'Content Creation'];

  const visibleScenarios =
    selectedCategory === 'All'
      ? USE_CASE_SCENARIOS
      : USE_CASE_SCENARIOS.filter((s) => s.category === selectedCategory);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-6 overflow-y-auto h-full">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-950/80 border border-cyan-800/80 text-cyan-400">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100">
              Primary Target Audience &amp; Strategic Use Cases
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Core practitioner personas and six high-impact operational scenarios for the Advanced Prompt Architect &amp; Refiner.
            </p>
          </div>
        </div>
        <div className="text-xs font-mono text-slate-400 tabular-nums">
          {TARGET_AUDIENCE_SEGMENTS.length} Audience Profiles · {USE_CASE_SCENARIOS.length} Actionable Scenarios
        </div>
      </div>

      {/* Section 1: Primary Target Audience Matrix */}
      <section className="space-y-3">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
          <Briefcase className="w-4 h-4 text-emerald-400" />
          <span>01. Primary Target Audience Segments</span>
        </h3>

        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                <th className="py-2.5 px-3 font-semibold">Primary Persona</th>
                <th className="py-2.5 px-3 font-semibold">Organization Context</th>
                <th className="py-2.5 px-3 font-semibold">Core Operational Need</th>
                <th className="py-2.5 px-3 font-semibold">Workflow Chain</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-slate-300">
              {TARGET_AUDIENCE_SEGMENTS.map((seg) => (
                <tr key={seg.id} className="hover:bg-slate-900/60 transition-colors">
                  <td className="py-2.5 px-3 font-semibold text-slate-100 whitespace-nowrap">
                    {seg.role}
                  </td>
                  <td className="py-2.5 px-3 text-slate-400">{seg.organizationProfile}</td>
                  <td className="py-2.5 px-3 text-slate-300 leading-relaxed">{seg.coreNeed}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-cyan-300 whitespace-nowrap">
                    {seg.primaryWorkflow}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 2: 6 Distinct High-Value Use Cases */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span>02. Six High-Impact Operational Use Cases</span>
          </h3>

          <div className="flex flex-wrap items-center gap-1 bg-slate-950 border border-slate-800 p-1 rounded-lg">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-cyan-600 text-white font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {visibleScenarios.map((uc) => (
            <div
              key={uc.id}
              className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3 hover:border-slate-700 transition-colors"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                  <span className="text-cyan-300 font-bold">
                    {uc.number}. {uc.category}
                  </span>
                  <span>{uc.personaRole}</span>
                </div>

                <h4 className="text-sm font-bold text-slate-100">{uc.title}</h4>

                <div className="space-y-1.5 text-xs">
                  <p className="text-slate-400 leading-relaxed">
                    <strong className="text-slate-200">Pain Point:</strong> {uc.painPoint}
                  </p>
                  <p className="text-slate-400 leading-relaxed">
                    <strong className="text-slate-200">Architecture:</strong> {uc.architecturalPattern}
                  </p>
                  <p className="text-emerald-300 font-mono text-[11px] flex items-start gap-1.5 pt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>Outcome: {uc.measurableBenefit}</span>
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2 flex-wrap">
                {onJumpToTab && (
                  <button
                    type="button"
                    onClick={() => onJumpToTab(uc.recommendedTab.tabId)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-[11px] font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {uc.recommendedTab.label}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onApplyScenarioPrompt(uc.starterPrompt, uc.title);
                    addToast(`Loaded scenario blueprint "${uc.title}" into Prompt Editor.`, 'success');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ml-auto"
                >
                  <span>Load Scenario Prompt</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
