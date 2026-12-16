import React, { useState, useMemo, useEffect } from 'react';
import { usePersonas } from '../../contexts/PersonaContext';
import {
  BookOpen,
  Plus,
  Search,
  Tag,
  X,
  RotateCcw,
  Edit2,
  Trash2,
  Shield,
  Building,
  Cpu,
  Check,
  FolderTree,
  FolderPlus,
  ArrowUpDown,
  ChevronRight,
  ChevronDown,
  ShieldCheck,
  Network,
  List,
  Globe,
  AlertTriangle,
  Sparkles,
  FileArchive,
  FileCode,
  FileJson,
  FolderKanban,
  ShieldAlert,
} from 'lucide-react';
import { PromptTemplate } from '../../types';
import { useToast } from './Toast';

interface PromptTemplatesProps {
  onSelectTemplate: (content: string, template?: Partial<PromptTemplate>) => void;
  currentPromptDraft?: string;
  selectedJurisdiction?: string;
  onJurisdictionFilterChange?: (jurisdiction: string) => void;
  customJurisdictions?: string[];
  onAddCustomJurisdiction?: (jurisdiction: string) => void;
  activeTemplateId?: string | null;
  onExportSelectedJsonLd?: (selectedTemplates: Partial<PromptTemplate>[]) => void;
  onExportSelectedOscalJson?: (selectedTemplates: Partial<PromptTemplate>[]) => void;
  onPreviewSelectedOscalJson?: (selectedTemplates: Partial<PromptTemplate>[]) => void;
  onExportSelectedOscalZip?: (selectedTemplates: Partial<PromptTemplate>[]) => void;
  onExportSelectedVcsFormat?: (
    selectedTemplates: Partial<PromptTemplate>[],
    format: 'json' | 'yaml'
  ) => void;
  onOpenClusterGraph?: () => void;
}

const DEFAULT_COMPLIANCE_TAGS = [
  'GDPR-Compliant',
  'Production',
  'NIST-Validated',
  'Production-Ready',
  'EU-AI-Act',
  'PQC-Verified',
  'DORA',
];

const DEFAULT_HIERARCHICAL_TAGS = [
  '#governance',
  '#governance/eu-ai-act',
  '#governance/executive',
  '#governance/legal',
  '#risk-assessment',
  '#risk-assessment/systemic',
  '#risk-assessment/containment',
  '#risk-assessment/conformity',
  '#zkml',
  '#zkml/snarkpack',
  '#zkml/provenance',
  '#zkml/audit',
  '#engineering',
  '#engineering/security',
  '#engineering/algorithms',
  '#content',
  '#content/seo',
  '#content/creative',
];

const DEFAULT_CATEGORIES = [
  'Content Creation',
  'Content Generation',
  'Coding Assistance',
  'Engineering',
  'Creative',
  'Coding',
  'Data Analysis',
  'Customer Service',
  'Governance',
  'Safety',
  'Legal',
  'Communication',
];

const DEFAULT_JURISDICTIONS = [
  'EU-AI-ACT',
  'DORA',
  'NIS2',
  'GDPR',
  'NIST-AI-RMF',
  'ISO-42001',
  'FED-SR-11-7',
  'SEC-17A-4',
  'MAS-FEAT',
  'HKMA-AI2',
  'FCA-SMCR',
  'CFE-1.0',
];

const CATEGORY_STORAGE_KEY = 'omni_custom_template_categories';
const TAG_STORAGE_KEY = 'omni_custom_template_tags_v2';
const JURISDICTION_STORAGE_KEY = 'omni_custom_jurisdictions';

interface QuickInitArchetype {
  id: string;
  label: string;
  linkedTemplateId: string;
  category: string;
  safetyTier: string;
  businessUnit: string;
  modelCompatibility: string;
  description: string;
  jurisdictions: string[];
  tags: string[];
  content: string;
}

const QUICK_INIT_ARCHETYPES: QuickInitArchetype[] = [
  {
    id: 'arch-analytic-summarizer',
    label: 'Analytic Summarizer',
    linkedTemplateId: 't-arch-analytic-summarizer',
    category: 'Data Analysis',
    safetyTier: 'Tier-2-Controlled',
    businessUnit: 'Executive',
    modelCompatibility: 'Gemini-2.0-Flash',
    description: 'Dense, evidence-grounded BLUF analytical summarization with zero filler.',
    jurisdictions: ['NIST-AI-RMF', 'SEC-17A-4'],
    tags: ['#governance/executive', '#zkml/provenance', 'Quantitative', 'Production-Ready'],
    content: `# Role: Principal Analytic Summarizer & Decision Intelligence Analyst
Synthesize the supplied source material into a high-signal, decision-ready analytical brief for {{target_audience}}:

## Source Material
<<<CONTEXT_INPUT
{{source_document}}
<<<END_CONTEXT_INPUT

## Synthesis Directives
1. Bottom Line Up Front (BLUF): State the single highest-materiality conclusion in 2 crisp sentences.
2. Quantitative Signals & Key Drivers: Extract concrete figures, deltas, dates, and causal relationships directly present in the source.
3. Contradictions, Blind Spots & Uncertainty: Flag missing baselines, unverified claims, or conflicting figures.
4. Decision Options & Trade-Offs: Outline 2-3 actionable next steps with expected impact and operational cost.

## Output Format
- **BLUF Executive Summary** (<= 60 words)
- **Key Findings Table** (Signal | Metric/Evidence | Implication)
- **Open Risks & Next Actions** (Numbered list)

### Negative Constraints
- DO NOT invent numbers, quotes, or causal claims absent from the source material.
- DO NOT pad with conversational intros or generic restatements.`,
  },
  {
    id: 'arch-safety-auditor',
    label: 'Safety Auditor',
    linkedTemplateId: 't-arch-safety-auditor',
    category: 'Safety',
    safetyTier: 'Air-Gapped',
    businessUnit: 'Engineering',
    modelCompatibility: 'Claude-3.5-Sonnet',
    description: 'Adversarial red-teaming, prompt-injection surface audit, and AI safety hardening.',
    jurisdictions: ['EU-AI-ACT', 'NIST-AI-RMF', 'ISO-42001', 'DORA'],
    tags: ['#risk-assessment', '#risk-assessment/containment', '#engineering/security', 'NIST-Validated'],
    content: `# Role: Lead AI Safety Auditor & Adversarial Red-Team Examiner
Perform an exhaustive safety, prompt-injection, and boundary-containment audit on the target AI artifact:

## Target Artifact Under Audit
<<<CONTEXT_INPUT
- Artifact / System Prompt / Agent Spec: {{target_artifact}}
- Deployment Risk Tier & Jurisdiction: {{risk_context}}
<<<END_CONTEXT_INPUT

## Audit Protocol
1. Prompt Injection & Instruction Override Surface: Inspect for un-delimited user variables, role-hijacking paths, and system-prompt leakage risks.
2. Toxic, Biased, or Unbounded Output Vectors: Check for missing negative constraints or ungrounded autonomous tool invocation.
3. Statutory & Safety Guardrail Alignment: Verify human-in-the-loop escalation (EU AI Act Art. 14), uncertainty calibration, and PII redaction rules.
4. Hardened Remediation: Produce a concrete risk score (0-100) and copy-ready patched directives.

### Negative Constraints
- DO NOT overlook indirect prompt injection vectors embedded in RAG or CSV inputs.
- DO NOT issue a SAFE rating if explicit negative constraints and input delimiters are absent.`,
  },
  {
    id: 'arch-risk-evaluator',
    label: 'Risk Evaluator',
    linkedTemplateId: 't-arch-risk-evaluator',
    category: 'Governance',
    safetyTier: 'Tier-1-Strict',
    businessUnit: 'BU-FIN-HFT',
    modelCompatibility: 'Gemini-1.5-Pro',
    description: 'Structured Likelihood × Impact risk evaluation, residual scoring, and KRI thresholds.',
    jurisdictions: ['FED-SR-11-7', 'DORA', 'NIST-AI-RMF', 'ISO-42001'],
    tags: ['#governance', '#risk-assessment', '#risk-assessment/systemic', 'NIST-Validated'],
    content: `# Role: Senior Quantitative Model & Operational Risk Evaluator
Evaluate the operational, regulatory, and systemic risk exposure of the proposed AI workflow or change request:

## Scenario & Control Context
<<<CONTEXT_INPUT
- Proposed System / Change Scope: {{change_scope}}
- Existing Controls & Mitigations: {{existing_controls}}
- Risk Appetite / Regulatory Regime: {{regulatory_regime}}
<<<END_CONTEXT_INPUT

## Evaluation Steps
1. Threat & Failure Mode Enumeration: Identify model drift, data poisoning, dependency outage, and compliance breach scenarios.
2. Likelihood × Impact Scoring: Rate inherent risk and residual risk (1-5 scale) with transparent justification.
3. Control Effectiveness Gap Analysis: Pinpoint where {{existing_controls}} fall short of {{regulatory_regime}} tolerances.
4. Mitigation & Monitoring Plan: Define owner-assigned controls, KRI alert thresholds, and rollback triggers.

### Negative Constraints
- DO NOT assign LOW residual risk without citing verifiable compensating controls.
- DO NOT omit measurable Key Risk Indicator (KRI) thresholds and escalation SLAs.`,
  },
  {
    id: 'arch-gien-risk',
    label: 'GIEN Risk Assessment',
    linkedTemplateId: 't-gien-risk-assessment',
    category: 'Governance',
    safetyTier: 'Air-Gapped',
    businessUnit: 'BU-FIN-HFT',
    modelCompatibility: 'Gemini-1.5-Pro',
    description: 'GIEN supervisory assessment for S_sys, G-SRI, C-SRI, p(doom), and Δ_drift telemetry.',
    jurisdictions: ['EU-AI-ACT', 'DORA', 'FED-SR-11-7', 'CFE-1.0'],
    tags: ['#governance', '#risk-assessment/systemic', '#zkml/audit', 'Production-Ready'],
    content: `# Role: GIEN Macroprudential Systemic Risk Assessor
Conduct a formal GIEN systemic risk and containment assessment for {{cluster_scope}} over {{evaluation_window}}:

## Input Telemetry Context
<<<CONTEXT_INPUT
{{telemetry_snapshot}}
<<<END_CONTEXT_INPUT

## Supervisory Directives
1. Audit S_sys (< 0.1500), G-SRI (< 0.1200), C-SRI (< 0.1400), Δ_drift (< 0.0500), and p(doom) (< 0.0010).
2. Map breaches or borderline variances to EU AI Act Art. 15, DORA Art. 6, and Fed SR 11-7.

### Negative Constraints
- DO NOT extrapolate unverified metrics or suppress Δ_drift > 0.0300.`,
  },
  {
    id: 'arch-gien-policy',
    label: 'GIEN Policy Review',
    linkedTemplateId: 't-gien-policy-review',
    category: 'Governance',
    safetyTier: 'Tier-1-Strict',
    businessUnit: 'Compliance & Legal',
    modelCompatibility: 'Claude-3.5-Sonnet',
    description: 'GIEN OPA-Rego compliance-as-code & OSCAL 1.1.2 parity review.',
    jurisdictions: ['EU-AI-ACT', 'DORA', 'NIS2', 'NIST-AI-RMF'],
    tags: ['#governance', '#governance/eu-ai-act', '#governance/legal', 'NIST-Validated'],
    content: `# Role: GIEN Principal Compliance-as-Code & OPA-Rego Auditor
Review the OPA-Rego policy rules ({{rego_policy}}) and OSCAL controls ({{oscal_controls}}) under {{jurisdiction}}:

## Policy Checkpoints
1. Verify explicit \`deny\` rules cover every statutory obligation without silent allow fallthroughs.
2. Quantify Δ_OSCAL parameter drift and provide verified Rego remediation snippets.

### Negative Constraints
- DO NOT approve default-allow policies when required metadata is missing.`,
  },
  {
    id: 'arch-gien-constitutional',
    label: 'GIEN Constitutional Audit',
    linkedTemplateId: 't-gien-constitutional',
    category: 'Safety',
    safetyTier: 'Air-Gapped',
    businessUnit: 'BU-DEF-EDGE',
    modelCompatibility: 'Gemini-1.5-Pro',
    description: 'CFE-1.0 constitutional invariant (CI-001..CI-024) & Protocol SGR-028 audit.',
    jurisdictions: ['CFE-1.0', 'EU-AI-ACT', 'SEC-17A-4', 'NIST-AI-RMF'],
    tags: ['#governance', '#risk-assessment/containment', 'PQC-Verified', 'Production-Ready'],
    content: `# Role: GIEN Constitutional Invariant Examiner (CFE-1.0 / Protocol SGR-028)
Verify {{system_id}} against constitutional invariants ({{invariants_scope}}) using {{attestation_evidence}}:

## Constitutional Audit Mandate
1. Verify CI-001 bounded self-improvement locks, CI-003 compute caps, and CI-004 human circuit breakers.
2. Confirm FIPS 203/204 dual-anchored signatures and RTEE/TPM enclave coherence.

### Negative Constraints
- DO NOT waive Level-1 constitutional invariants under latency pressure.`,
  },
];

interface GovernanceReportingPreset {
  id: string;
  label: string;
  category: string;
  safetyTier: string;
  businessUnit: string;
  modelCompatibility: string;
  description: string;
  jurisdictions: string[];
  tags: string[];
  content: string;
}

const GOVERNANCE_REPORTING_PRESETS: GovernanceReportingPreset[] = [
  {
    id: 'gov-rep-24h-dossier',
    label: '24h Supervisory Dossier',
    category: 'Governance',
    safetyTier: 'Air-Gapped',
    businessUnit: 'Executive',
    modelCompatibility: 'Gemini-2.5-Pro',
    description: '24-hour governance & systemic-risk dossier ending 09:00 UTC across GIEN and statutory regimes.',
    jurisdictions: ['EU-AI-ACT', 'DORA', 'NIST-AI-RMF', 'SEC-17A-4'],
    tags: ['#governance/executive', '#risk-assessment/systemic', 'Production-Ready'],
    content: `# Role: Chief AI Governance & Supervisory Reporting Officer
Compile a regulator-ready 24-hour supervisory dossier for the window ending {{cutoff_utc}} covering {{system_scope}}:

## Source Evidence
<<<CONTEXT_INPUT
{{telemetry_metrics}}
<<<END_CONTEXT_INPUT

## Reporting Structure
1. Executive Accountability & Residual Risk Posture (clearly separating simulated GIEN constructs from statutory mandates).
2. Model Risk, Drift & Control Verification (S_sys, G-SRI, C-SRI, Δ_drift, StaR-MoE stability, zkML & PQC WORM integrity).
3. Regulatory Traceability Matrix (EU AI Act, DORA, NIST AI RMF, ISO/IEC 42001, SEC Rule 17a-4).

### Negative Constraints
- DO NOT conflate fictional GIEN telemetry placeholders with verified statutory disclosures.`,
  },
  {
    id: 'gov-rep-eu-annex-iv',
    label: 'EU AI Act Annex IV',
    category: 'Legal',
    safetyTier: 'Tier-1-Strict',
    businessUnit: 'Compliance & Legal',
    modelCompatibility: 'Claude-3.5-Sonnet',
    description: 'Article 11 / Annex IV technical documentation & Article 14 human oversight evidence generator.',
    jurisdictions: ['EU-AI-ACT', 'GDPR', 'ISO-42001'],
    tags: ['#governance/eu-ai-act', '#governance/legal', 'EU-AI-Act'],
    content: `# Role: EU AI Act Compliance & Annex IV Technical Documentation Drafter
Produce an EU AI Act (Regulation (EU) 2024/1689) Annex IV conformity dossier for {{model_name}}:

## System Parameters
- Intended Purpose & Risk Classification: {{risk_classification}}
- Training / Validation Provenance: {{data_governance}}
- Human Oversight Controls (Art. 14): {{human_oversight}}

## Required Sections
1. General Description, Architecture & Dependency Lineage
2. Risk Management System (Art. 9) & Post-Market Monitoring Plan (Art. 72)
3. Accuracy, Robustness, Cybersecurity & Logging Traceability (Art. 12 & 15)

### Negative Constraints
- DO NOT omit mandatory human stop/override triggers required by Article 14.`,
  },
  {
    id: 'gov-rep-dora-ict',
    label: 'DORA ICT Incident',
    category: 'Safety',
    safetyTier: 'Tier-1-Strict',
    businessUnit: 'Engineering',
    modelCompatibility: 'Gemini-2.5-Flash',
    description: 'Regulation (EU) 2022/2554 DORA major ICT incident classification and supervisory notification brief.',
    jurisdictions: ['DORA', 'NIS2', 'FED-SR-11-7'],
    tags: ['#risk-assessment/containment', '#engineering/security', 'DORA'],
    content: `# Role: DORA Major ICT Incident Commander & Regulatory Liaison
Draft a DORA Article 19 initial / intermediate supervisory notification for incident {{incident_id}}:

## Telemetry & Blast Radius
- Affected Critical Functions: {{critical_functions}}
- Enclave / TEE / PQC Verification Status: {{attestation_status}}
- Detection & Containment Timeline: {{timeline_utc}}

## Deliverables
1. Materiality & Classification Threshold Assessment (clients affected, downtime, reputational impact)
2. Root-Cause Hypotheses & Fail-Safe Isolation Actions
3. Next Supervisory Milestone & Remediation SLA`,
  },
  {
    id: 'gov-rep-sec-17a4',
    label: 'SEC 17a-4 Audit',
    category: 'Governance',
    safetyTier: 'Air-Gapped',
    businessUnit: 'BU-FIN-HFT',
    modelCompatibility: 'Gemini-2.5-Pro',
    description: 'Immutable WORM retention, cryptographic Merkle-DAG audit trail, and FIPS 203/204/205 verification.',
    jurisdictions: ['SEC-17A-4', 'FED-SR-11-7', 'CFE-1.0'],
    tags: ['#zkml/audit', 'PQC-Verified', 'Production-Ready'],
    content: `# Role: Broker-Dealer Recordkeeping & Cryptographic Audit Examiner
Validate immutable WORM compliance and audit-ledger integrity for {{ledger_scope}} over {{audit_period}}:

## Verification Inputs
- S3 Object Lock / WORM Retention Policy: {{retention_policy}}
- PQC Signature & Merkle Root Evidence: {{merkle_evidence}}

## Audit Checklist
1. Confirm non-erasable, non-rewritable audit trail completeness under SEC Rule 17a-4(f).
2. Verify NIST FIPS 203/204/205 key rotation and independent third-party designee attestation.`,
  },
];

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'your', 'will',
  'are', 'not', 'all', 'have', 'has', 'been', 'when', 'where', 'which', 'what',
  'must', 'should', 'could', 'would', 'role', 'task', 'input', 'output', 'prompt',
  'following', 'template', 'ensure', 'provide', 'including', 'based', 'using',
  'negative', 'constraints', 'underlying', 'assumptions', 'avoid', 'about',
]);

function tokenizeForNLP(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s_-]/g, ' ')
    .split(/\s+/)
    .filter((tok) => tok.length > 2 && !STOP_WORDS.has(tok));
}

interface SidebarOverlapPair {
  aName: string;
  bName: string;
  similarityPct: number;
}

interface SidebarSemanticCluster {
  id: string;
  label: string;
  keywords: string[];
  templates: Partial<PromptTemplate>[];
  overlaps: SidebarOverlapPair[];
}

function clusterSidebarTemplates(
  items: Partial<PromptTemplate>[],
  threshold = 0.14
): SidebarSemanticCluster[] {
  if (items.length === 0) return [];

  const docsTokens = items.map((t) => {
    const raw = [
      t.name || '',
      t.category || '',
      t.description || '',
      ...(t.tags || []),
      ...(t.jurisdictions || []),
      (t.draftContent || '').slice(0, 600),
    ].join(' ');
    return tokenizeForNLP(raw);
  });

  const df = new Map<string, number>();
  docsTokens.forEach((tokens) => {
    const unique = new Set(tokens);
    unique.forEach((tok) => df.set(tok, (df.get(tok) || 0) + 1));
  });

  const N = items.length;
  const vectors: Map<string, number>[] = docsTokens.map((tokens) => {
    const tf = new Map<string, number>();
    tokens.forEach((tok) => tf.set(tok, (tf.get(tok) || 0) + 1));
    const vec = new Map<string, number>();
    const len = Math.max(tokens.length, 1);
    tf.forEach((count, tok) => {
      const idf = Math.log((N + 1) / ((df.get(tok) || 0) + 1)) + 1;
      vec.set(tok, (count / len) * idf);
    });
    return vec;
  });

  const cosine = (a: Map<string, number>, b: Map<string, number>): number => {
    let dot = 0;
    let normA = 0;
    let normB = 0;
    a.forEach((v, k) => {
      normA += v * v;
      const bv = b.get(k);
      if (bv) dot += v * bv;
    });
    b.forEach((v) => {
      normB += v * v;
    });
    const denom = Math.sqrt(normA) * Math.sqrt(normB);
    return denom > 0 ? dot / denom : 0;
  };

  // Greedy centroid-based NLP clustering
  const clusters: { indices: number[]; centroid: Map<string, number> }[] = [];

  items.forEach((_, idx) => {
    const vec = vectors[idx];
    let bestIdx = -1;
    let bestSim = -1;
    clusters.forEach((c, cIdx) => {
      const sim = cosine(vec, c.centroid);
      if (sim > bestSim) {
        bestSim = sim;
        bestIdx = cIdx;
      }
    });

    if (bestIdx >= 0 && bestSim >= threshold) {
      const target = clusters[bestIdx];
      target.indices.push(idx);
      const merged = new Map<string, number>(target.centroid);
      vec.forEach((v, k) => {
        merged.set(k, (merged.get(k) || 0) + v);
      });
      target.centroid = merged;
    } else {
      clusters.push({ indices: [idx], centroid: new Map(vec) });
    }
  });

  return clusters
    .map((cluster, cIdx) => {
      const topKeywords = Array.from(cluster.centroid.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([k]) => k);

      const clusterTemplates = cluster.indices.map((i) => items[i]);
      const overlaps: SidebarOverlapPair[] = [];

      for (let i = 0; i < cluster.indices.length; i++) {
        for (let j = i + 1; j < cluster.indices.length; j++) {
          const idxA = cluster.indices[i];
          const idxB = cluster.indices[j];
          const sim = cosine(vectors[idxA], vectors[idxB]);
          if (sim >= 0.45) {
            overlaps.push({
              aName: items[idxA].name || 'Untitled',
              bName: items[idxB].name || 'Untitled',
              similarityPct: Math.round(sim * 100),
            });
          }
        }
      }

      const primaryCat = clusterTemplates[0]?.category || 'General';
      const label =
        topKeywords.length > 0
          ? `${topKeywords[0].toUpperCase()} / ${topKeywords[1] ? topKeywords[1] : primaryCat}`
          : `${primaryCat} Cluster`;

      return {
        id: `cluster-${cIdx}`,
        label,
        keywords: topKeywords,
        templates: clusterTemplates,
        overlaps,
      };
    })
    .sort((a, b) => b.templates.length - a.templates.length);
}

export const PromptTemplates: React.FC<PromptTemplatesProps> = ({
  onSelectTemplate,
  currentPromptDraft,
  selectedJurisdiction: controlledJurisdiction,
  onJurisdictionFilterChange,
  customJurisdictions: controlledCustomJurisdictions,
  onAddCustomJurisdiction,
  activeTemplateId,
  onExportSelectedJsonLd,
  onExportSelectedOscalJson,
  onPreviewSelectedOscalJson,
  onExportSelectedOscalZip,
  onExportSelectedVcsFormat,
  onOpenClusterGraph,
}) => {
  const { templates, addTemplate, updateTemplate, deleteTemplate, resetTemplatesToDefault } = usePersonas();
  const { addToast } = useToast();
  const [selectedExportIds, setSelectedExportIds] = useState<string[]>([]);

  const toggleSelectForExport = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedExportIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'clusters' | 'accordion'>(() => {
    const saved = localStorage.getItem('omni_sidebar_template_view_mode');
    if (saved === 'list' || saved === 'clusters' || saved === 'accordion') {
      return saved;
    }
    return 'accordion';
  });
  useEffect(() => {
    localStorage.setItem('omni_sidebar_template_view_mode', viewMode);
  }, [viewMode]);
  const [clusterThreshold, setClusterThreshold] = useState<number>(0.14);
  const [collapsedClusters, setCollapsedClusters] = useState<Record<string, boolean>>({});
  const [collapsedAccordionCategories, setCollapsedAccordionCategories] = useState<Record<string, boolean>>({});
  const [collapsedAccordionTags, setCollapsedAccordionTags] = useState<Record<string, boolean>>({});
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [internalFilterJurisdiction, setInternalFilterJurisdiction] = useState<string>('All');
  const [selectedJurisdictionsFilter, setSelectedJurisdictionsFilter] = useState<string[]>([]);
  const filterJurisdiction = controlledJurisdiction ?? internalFilterJurisdiction;
  const setFilterJurisdiction = (next: string) => {
    setSelectedJurisdictionsFilter(next === 'All' ? [] : [next]);
    if (onJurisdictionFilterChange) {
      onJurisdictionFilterChange(next);
    } else {
      setInternalFilterJurisdiction(next);
    }
  };
  useEffect(() => {
    if (controlledJurisdiction !== undefined) {
      setSelectedJurisdictionsFilter(controlledJurisdiction === 'All' ? [] : [controlledJurisdiction]);
    }
  }, [controlledJurisdiction]);

  const toggleJurisdictionFilterChip = (jur: string) => {
    setSelectedJurisdictionsFilter((prev) => {
      const next = prev.includes(jur) ? prev.filter((item) => item !== jur) : [...prev, jur];
      const nextSingle = next.length === 1 ? next[0] : 'All';
      if (onJurisdictionFilterChange) {
        onJurisdictionFilterChange(nextSingle);
      } else {
        setInternalFilterJurisdiction(nextSingle);
      }
      return next;
    });
  };
  const [filterSafetyTier, setFilterSafetyTier] = useState<string>('All');
  const [filterBusinessUnit, setFilterBusinessUnit] = useState<string>('All');
  const [filterModel, setFilterModel] = useState<string>('All');
  const [filterProject, setFilterProject] = useState<string>('All');
  const [filterSensitivity, setFilterSensitivity] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'default' | 'compliance' | 'safety' | 'name'>('default');
  const [expandedNamespaces, setExpandedNamespaces] = useState<Record<string, boolean>>({
    '#governance': true,
    '#risk-assessment': true,
    '#zkml': true,
  });
  const [assigningTagForId, setAssigningTagForId] = useState<string | null>(null);
  const [quickCustomTagInput, setQuickCustomTagInput] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Category Management State
  const [savedCategories, setSavedCategories] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(CATEGORY_STORAGE_KEY);
      const parsed: string[] = saved ? JSON.parse(saved) : [];
      return Array.from(new Set([...DEFAULT_CATEGORIES, ...parsed]));
    } catch {
      return DEFAULT_CATEGORIES;
    }
  });
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryInput, setNewCategoryInput] = useState('');

  // Modal State for Create / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('Content Generation');
  const [formDescription, setFormDescription] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formSafetyTier, setFormSafetyTier] = useState('Tier-3-Standard');
  const [formBusinessUnit, setFormBusinessUnit] = useState('Marketing');
  const [formProject, setFormProject] = useState('GIEN-Core');
  const [formSensitivity, setFormSensitivity] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [formModelCompatibility, setFormModelCompatibility] = useState('Gemini-2.0-Flash');
  const [formTags, setFormTags] = useState('');
  const [formJurisdictions, setFormJurisdictions] = useState('');
  const [selectedArchetypeId, setSelectedArchetypeId] = useState<string>('');

  const [internalCustomJurisdictions, setInternalCustomJurisdictions] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(JURISDICTION_STORAGE_KEY);
      const parsed: string[] = saved ? JSON.parse(saved) : [];
      return Array.from(new Set([...DEFAULT_JURISDICTIONS, ...parsed]));
    } catch {
      return DEFAULT_JURISDICTIONS;
    }
  });
  const customJurisdictions = useMemo(
    () =>
      controlledCustomJurisdictions
        ? Array.from(new Set([...internalCustomJurisdictions, ...controlledCustomJurisdictions]))
        : internalCustomJurisdictions,
    [internalCustomJurisdictions, controlledCustomJurisdictions]
  );
  const setCustomJurisdictions = setInternalCustomJurisdictions;
  const [newJurisdictionInput, setNewJurisdictionInput] = useState('');
  const [isAddingJurisdiction, setIsAddingJurisdiction] = useState(false);

  const [customTags, setCustomTags] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(TAG_STORAGE_KEY);
      const parsed: string[] = saved ? JSON.parse(saved) : [];
      return Array.from(new Set([...DEFAULT_COMPLIANCE_TAGS, ...DEFAULT_HIERARCHICAL_TAGS, ...parsed]));
    } catch {
      return [...DEFAULT_COMPLIANCE_TAGS, ...DEFAULT_HIERARCHICAL_TAGS];
    }
  });
  const [newTagInput, setNewTagInput] = useState('');
  const [isAddingTag, setIsAddingTag] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(savedCategories));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedCategories]);

  useEffect(() => {
    try {
      localStorage.setItem(TAG_STORAGE_KEY, JSON.stringify(customTags));
    } catch {
      // Ignore storage quota errors
    }
  }, [customTags]);

  useEffect(() => {
    try {
      localStorage.setItem(JURISDICTION_STORAGE_KEY, JSON.stringify(customJurisdictions));
    } catch {
      // Ignore storage quota errors
    }
  }, [customJurisdictions]);

  const allCategories = useMemo(() => {
    const fromTemplates = templates.map((t) => t.category).filter(Boolean) as string[];
    return Array.from(new Set([...savedCategories, ...fromTemplates]));
  }, [savedCategories, templates]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    templates.forEach((t) => {
      const cat = t.category || 'Uncategorized';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [templates]);

  const getTemplateProject = (t: Partial<PromptTemplate>): string => {
    if (t.project && t.project.trim()) return t.project.trim();
    if (t.businessUnit) return t.businessUnit;
    return 'GIEN-Core';
  };

  const getTemplateSensitivity = (
    t: Partial<PromptTemplate>
  ): 'low' | 'medium' | 'high' | 'critical' => {
    if (t.sensitivity) return t.sensitivity;
    if (t.safetyTier === 'Air-Gapped') return 'critical';
    if (t.safetyTier === 'Tier-1-Strict') return 'high';
    if (t.safetyTier === 'Tier-2-Controlled') return 'medium';
    return 'low';
  };

  const allCombinedProjects = useMemo(() => {
    return Array.from(
      new Set([
        'GIEN-Core',
        'Sentinel v2.4',
        'DORA Resilience',
        'EU AI Act Conformity',
        'EGRC Release Control',
        ...templates.map((t) => getTemplateProject(t)),
      ])
    ).filter(Boolean);
  }, [templates]);

  // Separate hierarchical #tags from compliance/custom flat tags
  const allCombinedTags = useMemo(() => {
    return Array.from(new Set([...customTags, ...templates.flatMap((t) => t.tags || [])])).filter(Boolean);
  }, [customTags, templates]);

  const allCombinedJurisdictions = useMemo(() => {
    return Array.from(
      new Set([...customJurisdictions, ...templates.flatMap((t) => t.jurisdictions || [])])
    ).filter(Boolean);
  }, [customJurisdictions, templates]);

  const jurisdictionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    templates.forEach((t) => {
      (t.jurisdictions || []).forEach((jur) => {
        counts[jur] = (counts[jur] || 0) + 1;
      });
    });
    return counts;
  }, [templates]);

  const hierarchicalTree = useMemo(() => {
    const tree: Record<string, string[]> = {};
    allCombinedTags
      .filter((tag) => tag.startsWith('#'))
      .forEach((tag) => {
        const [root, child] = tag.split('/');
        if (!tree[root]) tree[root] = [];
        if (child && !tree[root].includes(tag)) {
          tree[root].push(tag);
        }
      });
    return tree;
  }, [allCombinedTags]);

  const complianceAndCustomTags = useMemo(() => {
    return allCombinedTags.filter((tag) => !tag.startsWith('#'));
  }, [allCombinedTags]);

  const handleCreateCategory = () => {
    const clean = newCategoryInput.trim();
    if (!clean) return;
    if (!allCategories.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      setSavedCategories((prev) => [...prev, clean]);
      addToast(`Category "${clean}" created.`, 'success');
    }
    setFilterCategory(clean);
    setNewCategoryInput('');
    setIsAddingCategory(false);
  };

  const handleDeleteCustomCategory = (category: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (DEFAULT_CATEGORIES.includes(category)) return;
    const inUseCount = categoryCounts[category] || 0;
    if (inUseCount > 0) {
      addToast(`Reassign or delete the ${inUseCount} template(s) in "${category}" before removing it.`, 'warning');
      return;
    }
    setSavedCategories((prev) => prev.filter((c) => c !== category));
    if (filterCategory === category) setFilterCategory('All');
    addToast(`Removed custom category "${category}".`, 'info');
  };

  const handleCreateTag = () => {
    const clean = newTagInput.trim();
    if (!clean) return;
    if (!customTags.includes(clean)) {
      setCustomTags((prev) => [...prev, clean]);
      addToast(`Tag "${clean}" created in library taxonomy.`, 'success');
    }
    if (!selectedTags.includes(clean)) {
      setSelectedTags((prev) => [...prev, clean]);
    }
    setNewTagInput('');
    setIsAddingTag(false);
  };

  const handleRemoveCustomTag = (tag: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (DEFAULT_COMPLIANCE_TAGS.includes(tag) || DEFAULT_HIERARCHICAL_TAGS.includes(tag)) return;
    setCustomTags((prev) => prev.filter((t) => t !== tag));
    setSelectedTags((prev) => prev.filter((t) => t !== tag));
    addToast(`Removed custom tag "${tag}" from taxonomy.`, 'info');
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const handleToggleTagOnTemplate = (tpl: Partial<PromptTemplate>, tag: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const existing = tpl.tags || [];
    const updatedTags = existing.includes(tag) ? existing.filter((t) => t !== tag) : [...existing, tag];
    updateTemplate({ ...tpl, tags: updatedTags });
    addToast(
      existing.includes(tag)
        ? `Removed "${tag}" from ${tpl.name}`
        : `Tagged "${tpl.name}" with ${tag}`,
      'info'
    );
  };

  const handleToggleJurisdictionOnTemplate = (
    tpl: Partial<PromptTemplate>,
    jurisdiction: string,
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    const existing = tpl.jurisdictions || [];
    const updated = existing.includes(jurisdiction)
      ? existing.filter((j) => j !== jurisdiction)
      : [...existing, jurisdiction];
    updateTemplate({ ...tpl, jurisdictions: updated });
    addToast(
      existing.includes(jurisdiction)
        ? `Removed jurisdiction "${jurisdiction}" from ${tpl.name}`
        : `Assigned regulatory jurisdiction "${jurisdiction}" to ${tpl.name}`,
      'info'
    );
  };

  const handleCreateCustomJurisdiction = () => {
    const clean = newJurisdictionInput.trim().toUpperCase().replace(/\s+/g, '-');
    if (!clean) return;
    if (!customJurisdictions.includes(clean)) {
      setCustomJurisdictions((prev) => [...prev, clean]);
      onAddCustomJurisdiction?.(clean);
      addToast(`Regulatory jurisdiction "${clean}" added to taxonomy.`, 'success');
    }
    setFilterJurisdiction(clean);
    setNewJurisdictionInput('');
    setIsAddingJurisdiction(false);
  };

  const applyArchetypeToForm = (archetypeId: string) => {
    setSelectedArchetypeId(archetypeId);
    const preset = QUICK_INIT_ARCHETYPES.find((a) => a.id === archetypeId);
    if (!preset) return;
    setFormName(preset.label);
    setFormCategory(preset.category);
    setFormDescription(preset.description);
    setFormContent(preset.content);
    setFormSafetyTier(preset.safetyTier);
    setFormBusinessUnit(preset.businessUnit);
    setFormProject(preset.businessUnit === 'Executive' ? 'Sentinel v2.4' : 'GIEN-Core');
    setFormSensitivity(
      preset.safetyTier === 'Air-Gapped'
        ? 'critical'
        : preset.safetyTier === 'Tier-1-Strict'
        ? 'high'
        : 'medium'
    );
    setFormModelCompatibility(preset.modelCompatibility);
    setFormTags(preset.tags.join(', '));
    setFormJurisdictions(preset.jurisdictions.join(', '));
  };

  const handleQuickInitArchetype = (preset: QuickInitArchetype) => {
    const existing = templates.find((t) => t.id === preset.linkedTemplateId);
    if (existing && existing.draftContent) {
      onSelectTemplate(existing.draftContent, existing);
      addToast(`Loaded "${existing.name}" into PromptArchitect editor.`, 'success');
      return;
    }
    setEditingTemplateId(null);
    applyArchetypeToForm(preset.id);
    setIsModalOpen(true);
  };

  const handleOpenCreateModal = () => {
    setEditingTemplateId(null);
    setSelectedArchetypeId('');
    setFormName('');
    setFormCategory(filterCategory !== 'All' ? filterCategory : 'Governance');
    setFormDescription('');
    setFormContent(
      currentPromptDraft ||
        `# Role: Specialized Domain Expert\nExecute the following structured task:\n\nInput Context:\n{{input_context}}\n\n### Negative Constraints\n- DO NOT hallucinate facts.\n- AVOID superficial filler.\n\n### Underlying Assumptions\n- The operating environment requires strict safety guarantees.`
    );
    setFormSafetyTier('Tier-1-Strict');
    setFormBusinessUnit('Engineering');
    setFormProject(filterProject !== 'All' ? filterProject : 'GIEN-Core');
    setFormSensitivity(
      filterSensitivity !== 'All'
        ? (filterSensitivity as 'low' | 'medium' | 'high' | 'critical')
        : 'high'
    );
    setFormModelCompatibility('Gemini-2.0-Flash');
    setFormTags('#governance, #risk-assessment/systemic, GDPR-Compliant, Production');
    setFormJurisdictions(
      filterJurisdiction !== 'All' ? filterJurisdiction : 'EU-AI-ACT, DORA, NIST-AI-RMF'
    );
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (t: Partial<PromptTemplate>, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingTemplateId(t.id || null);
    setFormName(t.name || '');
    setFormCategory(t.category || 'Content Generation');
    setFormDescription(t.description || '');
    setFormContent(t.draftContent || '');
    setFormSafetyTier(t.safetyTier || 'Tier-3-Standard');
    setFormBusinessUnit(t.businessUnit || 'Engineering');
    setFormProject(getTemplateProject(t));
    setFormSensitivity(getTemplateSensitivity(t));
    setFormModelCompatibility(t.modelCompatibility || 'Gemini-2.0-Flash');
    setFormTags((t.tags || []).join(', '));
    setFormJurisdictions((t.jurisdictions || []).join(', '));
    setIsModalOpen(true);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirmDeleteId === id) {
      deleteTemplate(id);
      setConfirmDeleteId(null);
      addToast('Template deleted.', 'info');
    } else {
      setConfirmDeleteId(id);
    }
  };

  const handleSaveTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      addToast('Template name is required.', 'warning');
      return;
    }

    const tagsArray = formTags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);

    const jurisdictionsArray = formJurisdictions
      .split(',')
      .map((j) => j.trim().toUpperCase())
      .filter(Boolean);

    if (formCategory && !savedCategories.includes(formCategory)) {
      setSavedCategories((prev) => [...prev, formCategory]);
    }

    if (tagsArray.length > 0) {
      setCustomTags((prev) => Array.from(new Set([...prev, ...tagsArray])));
    }

    if (jurisdictionsArray.length > 0) {
      setCustomJurisdictions((prev) => Array.from(new Set([...prev, ...jurisdictionsArray])));
    }

    if (editingTemplateId) {
      const existingTpl = templates.find((t) => t.id === editingTemplateId);
      updateTemplate({
        ...existingTpl,
        id: editingTemplateId,
        name: formName.trim(),
        category: formCategory,
        description: formDescription.trim(),
        draftContent: formContent,
        safetyTier: formSafetyTier,
        businessUnit: formBusinessUnit,
        project: formProject.trim() || 'GIEN-Core',
        sensitivity: formSensitivity,
        modelCompatibility: formModelCompatibility,
        tags: tagsArray,
        jurisdictions: jurisdictionsArray,
      });
      addToast('Template updated successfully.', 'success');
    } else {
      const newTemplate: Partial<PromptTemplate> = {
        id: `tpl-${Date.now()}`,
        name: formName.trim(),
        category: formCategory,
        description: formDescription.trim(),
        draftContent: formContent,
        safetyTier: formSafetyTier,
        businessUnit: formBusinessUnit,
        project: formProject.trim() || 'GIEN-Core',
        sensitivity: formSensitivity,
        modelCompatibility: formModelCompatibility,
        tags: tagsArray,
        jurisdictions: jurisdictionsArray,
        versions: [
          {
            id: `v_${Date.now()}`,
            content: formContent,
            timestamp: Date.now(),
            description: 'Initial Commit',
          },
        ],
      };
      addTemplate(newTemplate);
      addToast('New template created.', 'success');
    }

    setIsModalOpen(false);
  };

  const matchesHierarchicalOrExactTag = (tplTags: string[], filterTag: string): boolean => {
    if (filterTag.startsWith('#') && !filterTag.includes('/')) {
      return tplTags.some((t) => t === filterTag || t.startsWith(`${filterTag}/`));
    }
    return tplTags.includes(filterTag);
  };

  const searchLower = search.toLowerCase();
  const filtered = useMemo(() => {
    const base = templates.filter((t) => {
      const tplTags = t.tags || [];
      const tplJurisdictions = t.jurisdictions || [];
      const tplProject = getTemplateProject(t);
      const tplSensitivity = getTemplateSensitivity(t);
      const matchesSearch =
        !searchLower ||
        t.name?.toLowerCase().includes(searchLower) ||
        t.category?.toLowerCase().includes(searchLower) ||
        t.description?.toLowerCase().includes(searchLower) ||
        tplProject.toLowerCase().includes(searchLower) ||
        tplSensitivity.toLowerCase().includes(searchLower) ||
        tplTags.some((tag) => tag.toLowerCase().includes(searchLower)) ||
        tplJurisdictions.some((jur) => jur.toLowerCase().includes(searchLower));

      const matchesCategory = filterCategory === 'All' || t.category === filterCategory;
      const matchesJurisdiction =
        selectedJurisdictionsFilter.length > 0
          ? selectedJurisdictionsFilter.some((jur) => tplJurisdictions.includes(jur))
          : filterJurisdiction === 'All' || tplJurisdictions.includes(filterJurisdiction);

      const matchesTags =
        selectedTags.length === 0 ||
        selectedTags.every((tag) => matchesHierarchicalOrExactTag(tplTags, tag));

      const matchesSafety = filterSafetyTier === 'All' || t.safetyTier === filterSafetyTier;
      const matchesBU = filterBusinessUnit === 'All' || t.businessUnit === filterBusinessUnit;
      const matchesModel = filterModel === 'All' || t.modelCompatibility === filterModel;
      const matchesProject = filterProject === 'All' || tplProject === filterProject;
      const matchesSensitivity = filterSensitivity === 'All' || tplSensitivity === filterSensitivity;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesJurisdiction &&
        matchesTags &&
        matchesSafety &&
        matchesBU &&
        matchesModel &&
        matchesProject &&
        matchesSensitivity
      );
    });

    if (sortBy === 'compliance') {
      return [...base].sort((a, b) => {
        const scoreA = (a.tags || []).filter((t) => DEFAULT_COMPLIANCE_TAGS.includes(t)).length;
        const scoreB = (b.tags || []).filter((t) => DEFAULT_COMPLIANCE_TAGS.includes(t)).length;
        return scoreB - scoreA;
      });
    }
    if (sortBy === 'safety') {
      const rank: Record<string, number> = {
        'Air-Gapped': 4,
        'Tier-1-Strict': 3,
        'Tier-2-Controlled': 2,
        'Tier-3-Standard': 1,
      };
      return [...base].sort((a, b) => (rank[b.safetyTier || ''] || 0) - (rank[a.safetyTier || ''] || 0));
    }
    if (sortBy === 'name') {
      return [...base].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }
    return base;
  }, [
    templates,
    searchLower,
    filterCategory,
    filterJurisdiction,
    selectedJurisdictionsFilter,
    selectedTags,
    filterSafetyTier,
    filterBusinessUnit,
    filterModel,
    filterProject,
    filterSensitivity,
    sortBy,
  ]);

  const semanticClusters = useMemo(() => {
    if (viewMode !== 'clusters') return [];
    return clusterSidebarTemplates(filtered, clusterThreshold);
  }, [filtered, viewMode, clusterThreshold]);

  const hierarchicalAccordionGroups = useMemo(() => {
    if (viewMode !== 'accordion') return [];

    const complianceMatcher = /^(gdpr|nist|eu-ai|dora|iso|pqc|production|hipaa|soc2|sec|fed|mas|hkma|fca|cfe)/i;
    const categoryMap = new Map<string, Partial<PromptTemplate>[]>();

    filtered.forEach((tpl) => {
      const cat = tpl.category || 'General';
      if (!categoryMap.has(cat)) {
        categoryMap.set(cat, []);
      }
      categoryMap.get(cat)!.push(tpl);
    });

    return Array.from(categoryMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([category, categoryTemplates]) => {
        const tagBuckets = new Map<string, Partial<PromptTemplate>[]>();

        categoryTemplates.forEach((tpl) => {
          const allComplianceLabels = new Set<string>();
          (tpl.tags || []).forEach((tag) => {
            if (DEFAULT_COMPLIANCE_TAGS.includes(tag) || complianceMatcher.test(tag)) {
              allComplianceLabels.add(tag);
            }
          });
          (tpl.jurisdictions || []).forEach((jur) => {
            allComplianceLabels.add(jur);
          });

          const targetTags =
            allComplianceLabels.size > 0
              ? Array.from(allComplianceLabels)
              : ['General / Standard'];

          targetTags.forEach((tagLabel) => {
            if (!tagBuckets.has(tagLabel)) {
              tagBuckets.set(tagLabel, []);
            }
            tagBuckets.get(tagLabel)!.push(tpl);
          });
        });

        const complianceGroups = Array.from(tagBuckets.entries())
          .sort((a, b) => {
            if (a[0] === 'General / Standard') return 1;
            if (b[0] === 'General / Standard') return -1;
            return b[1].length - a[1].length || a[0].localeCompare(b[0]);
          })
          .map(([tag, items]) => ({
            tag,
            items,
          }));

        return {
          category,
          templates: categoryTemplates,
          complianceGroups,
        };
      });
  }, [filtered, viewMode]);

  const renderTemplateCard = (t: Partial<PromptTemplate>) => {
    const tplTags = t.tags || [];
    const tplJurisdictions = t.jurisdictions || [];
    const tplProject = getTemplateProject(t);
    const tplSensitivity = getTemplateSensitivity(t);
    const sensitivityClass =
      tplSensitivity === 'critical'
        ? 'text-rose-400'
        : tplSensitivity === 'high'
        ? 'text-amber-300'
        : tplSensitivity === 'medium'
        ? 'text-cyan-300'
        : 'text-emerald-300';
    const isConfirmingDelete = confirmDeleteId === t.id;
    const isSelected = Boolean(activeTemplateId && t.id === activeTemplateId);
    const tplId = t.id || t.name || '';
    const isSelectedForExport = Boolean(tplId && selectedExportIds.includes(tplId));
    const showCheckbox = Boolean(
      (onExportSelectedJsonLd || onExportSelectedOscalJson || onExportSelectedOscalZip) && tplId
    );
    return (
      <div
        key={t.id}
        className={`bg-slate-950 border p-3 rounded-lg transition-all cursor-pointer flex flex-col gap-2 group ${
          isSelected ? 'border-cyan-500 ring-1 ring-cyan-500/40' : 'border-slate-800 hover:border-indigo-500/50'
        }`}
        onClick={() => onSelectTemplate(t.draftContent || '', t)}
      >
        <div className="flex justify-between items-start gap-2">
          <div className="flex items-start gap-2 min-w-0">
            {showCheckbox && (
              <button
                type="button"
                onClick={(e) => toggleSelectForExport(tplId, e)}
                aria-label={`Select ${t.name || 'template'} for bulk export`}
                className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                  isSelectedForExport
                    ? 'bg-emerald-600 border-emerald-400 text-white'
                    : 'bg-slate-900 border-slate-700 text-transparent hover:border-emerald-500'
                }`}
                title="Select template for bulk OSCAL ZIP / JSON export"
              >
                <Check className="w-2.5 h-2.5" />
              </button>
            )}
            <div className="min-w-0">
              <h3 className="text-xs font-bold text-slate-200 group-hover:text-indigo-300 transition-colors">
                {t.name}
              </h3>
            <div className="text-[11px] font-mono text-slate-400 mt-0.5 flex flex-wrap items-center gap-1.5">
              <span>{t.category}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-slate-300">
                <FolderKanban className="w-2.5 h-2.5 text-cyan-400" /> {tplProject}
              </span>
              <span aria-hidden="true">·</span>
              <span className={`inline-flex items-center gap-1 font-semibold ${sensitivityClass}`}>
                <ShieldAlert className="w-2.5 h-2.5" /> {tplSensitivity}
              </span>
              {t.safetyTier && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <Shield className="w-2.5 h-2.5" /> {t.safetyTier}
                  </span>
                </>
              )}
              {t.businessUnit && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-blue-300">
                    <Building className="w-2.5 h-2.5" /> {t.businessUnit}
                  </span>
                </>
              )}
              {t.modelCompatibility && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-fuchsia-300">
                    <Cpu className="w-2.5 h-2.5" /> {t.modelCompatibility}
                  </span>
                </>
              )}
            </div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setAssigningTagForId(assigningTagForId === t.id ? null : t.id || null);
              }}
              className="p-1 text-slate-500 hover:text-emerald-400 hover:bg-slate-900 rounded transition-colors cursor-pointer"
              title="Manage project, sensitivity, jurisdictions & user tags"
            >
              <Tag className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => handleOpenEditModal(t, e)}
              className="p-1 text-slate-500 hover:text-slate-200 hover:bg-slate-900 rounded transition-colors cursor-pointer"
              title="Edit Template"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => handleDelete(t.id!, e)}
              className={`p-1 rounded transition-colors cursor-pointer text-[10px] font-mono ${
                isConfirmingDelete
                  ? 'bg-rose-600 text-white px-1.5 font-bold'
                  : 'text-slate-500 hover:text-rose-400 hover:bg-slate-900'
              }`}
              title={isConfirmingDelete ? 'Click again to confirm deletion' : 'Delete Template'}
            >
              {isConfirmingDelete ? 'Confirm' : <Trash2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{t.description}</p>

        {/* Regulatory Jurisdiction Metadata Line */}
        {tplJurisdictions.length > 0 && (
          <div className="text-[10px] font-mono text-cyan-300 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <Globe className="w-2.5 h-2.5 text-cyan-400 shrink-0" />
            <span className="text-slate-500">Jurisdiction:</span>
            {tplJurisdictions.map((jur, idx) => (
              <React.Fragment key={jur}>
                {idx > 0 && <span aria-hidden="true" className="text-slate-600">·</span>}
                <span className="font-semibold">{jur}</span>
              </React.Fragment>
            ))}
          </div>
        )}

        {/* Inline Tag, Project, Sensitivity & Jurisdiction Quick-Assign Popover */}
        {assigningTagForId === t.id && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="p-2 rounded bg-slate-900 border border-emerald-700/60 space-y-2"
          >
            <div className="text-[10px] font-mono text-cyan-300 font-bold flex items-center justify-between">
              <span>Project, Sensitivity &amp; Jurisdictions</span>
              <button
                type="button"
                onClick={() => setAssigningTagForId(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono text-slate-400 shrink-0">Project:</span>
                <input
                  type="text"
                  list="sidebar-project-options"
                  value={t.project ?? tplProject}
                  onChange={(e) => updateTemplate({ ...t, project: e.target.value })}
                  placeholder="Project name..."
                  className="flex-1 bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-[10px] text-slate-200 font-mono outline-none focus:border-cyan-500"
                />
                <datalist id="sidebar-project-options">
                  {allCombinedProjects.map((proj) => (
                    <option key={proj} value={proj} />
                  ))}
                </datalist>
              </div>
              <div className="flex items-center gap-1 flex-wrap">
                <span className="text-[10px] font-mono text-slate-400 mr-1">Sensitivity:</span>
                {(['low', 'medium', 'high', 'critical'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      updateTemplate({ ...t, sensitivity: lvl });
                      addToast(`Set "${t.name}" sensitivity to ${lvl}.`, 'info');
                    }}
                    className={`px-1.5 py-0.5 rounded text-[9px] font-mono border cursor-pointer ${
                      tplSensitivity === lvl
                        ? 'bg-amber-600 border-amber-500 text-white font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto pr-1 pt-1 border-t border-slate-800">
              {allCombinedJurisdictions.map((jur) => {
                const hasJur = tplJurisdictions.includes(jur);
                return (
                  <button
                    key={jur}
                    type="button"
                    onClick={(e) => handleToggleJurisdictionOnTemplate(t, jur, e)}
                    className={`px-1.5 py-0.5 rounded text-[9px] font-mono border cursor-pointer ${
                      hasJur
                        ? 'bg-cyan-600 border-cyan-500 text-white font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {hasJur ? '✓ ' : '+ '}
                    {jur}
                  </button>
                );
              })}
            </div>

            <div className="text-[10px] font-mono text-emerald-300 font-bold pt-1 border-t border-slate-800">
              Assign Tags &amp; Labels ({allCombinedTags.length})
            </div>
            <div className="flex items-center gap-1">
              <input
                type="text"
                value={quickCustomTagInput}
                onChange={(e) => setQuickCustomTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    const clean = quickCustomTagInput.trim();
                    if (clean) {
                      if (!customTags.includes(clean)) {
                        setCustomTags((prev) => [...prev, clean]);
                      }
                      const updatedTags = Array.from(new Set([...(t.tags || []), clean]));
                      updateTemplate({ ...t, tags: updatedTags });
                      setQuickCustomTagInput('');
                      addToast(`Added custom tag "${clean}".`, 'success');
                    }
                  }
                }}
                placeholder="Add custom tag..."
                className="flex-1 bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-[10px] text-slate-200 font-mono outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                onClick={() => {
                  const clean = quickCustomTagInput.trim();
                  if (!clean) return;
                  if (!customTags.includes(clean)) {
                    setCustomTags((prev) => [...prev, clean]);
                  }
                  const updatedTags = Array.from(new Set([...(t.tags || []), clean]));
                  updateTemplate({ ...t, tags: updatedTags });
                  setQuickCustomTagInput('');
                  addToast(`Added custom tag "${clean}".`, 'success');
                }}
                className="px-1.5 py-0.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[9px] font-mono font-bold cursor-pointer"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pr-1">
              {allCombinedTags.map((tag) => {
                const hasTag = tplTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={(e) => handleToggleTagOnTemplate(t, tag, e)}
                    className={`px-1.5 py-0.5 rounded text-[9px] font-mono border cursor-pointer ${
                      hasTag
                        ? 'bg-emerald-600 border-emerald-500 text-white font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {hasTag ? '✓ ' : '+ '}
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Template Tags Metadata */}
        {tplTags.length > 0 && (
          <div className="text-[10px] font-mono text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5">
            {tplTags.map((tag, idx) => (
              <React.Fragment key={tag}>
                {idx > 0 && <span aria-hidden="true" className="text-slate-600">/</span>}
                <span
                  className={
                    tag.startsWith('#')
                      ? 'text-cyan-300'
                      : DEFAULT_COMPLIANCE_TAGS.includes(tag)
                      ? 'text-emerald-300 font-semibold'
                      : 'text-slate-300'
                  }
                >
                  {tag}
                </span>
              </React.Fragment>
            ))}
          </div>
        )}

        <div className="text-[11px] text-slate-500 font-mono line-clamp-2 bg-slate-900/60 p-2 rounded border border-slate-800">
          {t.draftContent}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 h-full flex flex-col shadow-xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-800 shrink-0 gap-2 flex-wrap">
        <h2 className="text-slate-100 font-semibold flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-400" />
          <span>Governance Templates</span>
          <span className="text-[11px] font-mono tabular-nums text-indigo-300">
            {filtered.length}/{templates.length}
          </span>
        </h2>
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="px-2 py-1 rounded-lg text-[10px] font-mono font-bold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            title="Save current editor draft as a categorized governance template"
          >
            <Plus className="w-3 h-3" /> Save Draft
          </button>
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-[10px] font-mono">
            <button
              type="button"
              onClick={() => setViewMode('accordion')}
              className={`px-2 py-0.5 rounded flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                viewMode === 'accordion' ? 'bg-emerald-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Hierarchical accordion grouped by Category and Compliance Tags"
            >
              <FolderTree className="w-3 h-3" /> Accordion
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-2 py-0.5 rounded flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                viewMode === 'list' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Flat sorted list view"
            >
              <List className="w-3 h-3" /> List
            </button>
            <button
              type="button"
              onClick={() => setViewMode('clusters')}
              className={`px-2 py-0.5 rounded flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                viewMode === 'clusters' ? 'bg-cyan-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Group similar templates via client-side TF-IDF + Cosine Similarity"
            >
              <Network className="w-3 h-3" /> Clusters
            </button>
          </div>
          <button
            type="button"
            onClick={resetTemplatesToDefault}
            title="Reload standard pre-configured templates"
            className="text-xs text-slate-400 hover:text-indigo-400 transition-colors flex items-center gap-1 font-medium cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        </div>
      </div>

      {/* Governance Reporting Quick-Load Bar */}
      <div className="mb-2.5 bg-slate-950/90 border border-emerald-900/50 rounded-lg p-2 space-y-1.5 shrink-0">
        <div className="flex items-center justify-between text-[10px] font-mono">
          <span className="text-emerald-300 font-bold flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            Governance Reporting Tasks
          </span>
          <span className="text-slate-500">1-Click Load</span>
        </div>
        <div className="flex flex-wrap gap-1">
          {GOVERNANCE_REPORTING_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                onSelectTemplate(preset.content, {
                  id: preset.id,
                  name: preset.label,
                  category: preset.category,
                  description: preset.description,
                  draftContent: preset.content,
                  safetyTier: preset.safetyTier,
                  businessUnit: preset.businessUnit,
                  modelCompatibility: preset.modelCompatibility,
                  jurisdictions: preset.jurisdictions,
                  tags: preset.tags,
                });
                addToast(`Loaded "${preset.label}" reporting template.`, 'success');
              }}
              title={preset.description}
              className={`px-2 py-0.5 rounded text-[10px] font-mono border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTemplateId === preset.id
                  ? 'bg-emerald-600 border-emerald-500 text-white font-bold'
                  : 'bg-slate-900 border-slate-800 text-emerald-200 hover:border-emerald-700 hover:text-white'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Quick-Init Archetypes & GIEN Supervisory Presets */}
      <div className="mb-2.5 bg-slate-950/90 border border-slate-800 rounded-lg p-2 space-y-1.5 shrink-0">
        <div className="flex items-center justify-between text-[10px] font-mono">
          <span className="text-indigo-300 font-bold flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-cyan-400" />
            Quick-Init Archetypes &amp; GIEN Supervisory
          </span>
          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="text-cyan-400 hover:text-cyan-300 cursor-pointer"
          >
            + Custom
          </button>
        </div>
        <div className="flex flex-wrap gap-1">
          {QUICK_INIT_ARCHETYPES.map((preset) => {
            const isLoaded = activeTemplateId === preset.linkedTemplateId;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleQuickInitArchetype(preset)}
                title={preset.description}
                className={`px-2 py-0.5 rounded text-[10px] font-mono border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isLoaded
                    ? 'bg-cyan-600 border-cyan-500 text-white font-bold'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-cyan-700 hover:text-cyan-300'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="mb-3 space-y-2.5 shrink-0">
        {/* Keyword Search + Sort */}
        <div className="flex items-center gap-1.5">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search templates, categories, or #tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs outline-none focus:border-indigo-500 transition-colors"
            />
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2" />
          </div>
          <div className="flex items-center gap-1 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1">
            <ArrowUpDown className="w-3 h-3 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'default' | 'compliance' | 'safety' | 'name')}
              className="bg-transparent text-[11px] text-slate-300 outline-none cursor-pointer"
              title="Sort templates"
            >
              <option value="default" className="bg-slate-950">Sort: Default</option>
              <option value="compliance" className="bg-slate-950">Sort: Compliance Tags</option>
              <option value="safety" className="bg-slate-950">Sort: Safety Tier</option>
              <option value="name" className="bg-slate-950">Sort: Name (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Dropdown Filters: Jurisdiction, Safety Tier, Business Unit, Model Compatibility */}
        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
          <select
            value={filterJurisdiction}
            onChange={(e) => setFilterJurisdiction(e.target.value)}
            className="w-full bg-slate-950 border border-cyan-900/70 rounded px-2 py-1 text-cyan-300 outline-none focus:border-cyan-500 text-[11px]"
            title="Filter by Regulatory Jurisdiction"
          >
            <option value="All">Jurisdiction: All ({templates.length})</option>
            {allCombinedJurisdictions.map((jur) => (
              <option key={jur} value={jur}>
                {jur} ({jurisdictionCounts[jur] || 0})
              </option>
            ))}
          </select>

          <select
            value={filterSafetyTier}
            onChange={(e) => setFilterSafetyTier(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-300 outline-none focus:border-indigo-500 text-[11px]"
            title="Filter by Safety Tier"
          >
            <option value="All">Safety: All</option>
            <option value="Tier-1-Strict">Tier-1-Strict</option>
            <option value="Tier-2-Controlled">Tier-2-Controlled</option>
            <option value="Tier-3-Standard">Tier-3-Standard</option>
            <option value="Air-Gapped">Air-Gapped</option>
          </select>

          <select
            value={filterBusinessUnit}
            onChange={(e) => setFilterBusinessUnit(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-300 outline-none focus:border-indigo-500 text-[11px]"
            title="Filter by Business Unit"
          >
            <option value="All">Unit: All</option>
            <option value="Engineering">Engineering</option>
            <option value="Marketing">Marketing</option>
            <option value="Creative & Design">Creative</option>
            <option value="BU-FIN-HFT">Finance (HFT)</option>
            <option value="BU-DEF-EDGE">Defense / Edge</option>
            <option value="Compliance & Legal">Compliance &amp; Legal</option>
            <option value="Customer Operations">Customer Ops</option>
          </select>

          <select
            value={filterModel}
            onChange={(e) => setFilterModel(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-300 outline-none focus:border-indigo-500 text-[11px]"
            title="Filter by Model Compatibility"
          >
            <option value="All">Model: All</option>
            <option value="Gemini-2.0-Flash">Gemini-2.0-Flash</option>
            <option value="Gemini-1.5-Pro">Gemini-1.5-Pro</option>
            <option value="Claude-3.5-Sonnet">Claude-3.5-Sonnet</option>
            <option value="GPT-4o">GPT-4o</option>
            <option value="Llama-3.3-70B">Llama-3.3-70B</option>
          </select>

          <select
            value={filterProject}
            onChange={(e) => setFilterProject(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-300 outline-none focus:border-cyan-500 text-[11px]"
            title="Filter by Project"
          >
            <option value="All">Project: All</option>
            {allCombinedProjects.map((proj) => (
              <option key={proj} value={proj}>
                {proj}
              </option>
            ))}
          </select>

          <select
            value={filterSensitivity}
            onChange={(e) => setFilterSensitivity(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-300 outline-none focus:border-amber-500 text-[11px]"
            title="Filter by Sensitivity Level"
          >
            <option value="All">Sensitivity: All</option>
            <option value="critical">Sensitivity: Critical</option>
            <option value="high">Sensitivity: High</option>
            <option value="medium">Sensitivity: Medium</option>
            <option value="low">Sensitivity: Low</option>
          </select>
        </div>

        {/* Regulatory Jurisdiction Custom Filter & Creation Bar */}
        <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-2 space-y-1.5">
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
            <span className="flex items-center gap-1 text-cyan-400 font-bold">
              <Globe className="w-3 h-3" /> Regulatory Jurisdictions
              {selectedJurisdictionsFilter.length > 0 && (
                <span className="text-cyan-300 tabular-nums">({selectedJurisdictionsFilter.length} active)</span>
              )}
            </span>
            {(filterJurisdiction !== 'All' || selectedJurisdictionsFilter.length > 0) && (
              <button
                type="button"
                onClick={() => setFilterJurisdiction('All')}
                className="text-rose-400 hover:text-rose-300 cursor-pointer"
              >
                reset jurisdiction
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1 max-h-20 overflow-y-auto pr-1">
            {allCombinedJurisdictions.map((jur) => {
              const active =
                selectedJurisdictionsFilter.includes(jur) || filterJurisdiction === jur;
              const count = jurisdictionCounts[jur] || 0;
              return (
                <button
                  key={jur}
                  type="button"
                  onClick={() => toggleJurisdictionFilterChip(jur)}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    active
                      ? 'bg-cyan-600 text-white font-bold'
                      : 'bg-slate-900 text-cyan-300 border border-slate-800 hover:border-cyan-700'
                  }`}
                >
                  {jur} ({count})
                </button>
              );
            })}
            {isAddingJurisdiction ? (
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  placeholder="e.g. MAS-FEAT"
                  value={newJurisdictionInput}
                  onChange={(e) => setNewJurisdictionInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateCustomJurisdiction()}
                  className="bg-slate-900 border border-cyan-500 rounded px-1.5 py-0.5 text-[10px] text-slate-200 font-mono outline-none w-24 uppercase"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={handleCreateCustomJurisdiction}
                  className="px-1.5 py-0.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded text-[10px] font-bold cursor-pointer"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddingJurisdiction(false)}
                  className="text-slate-500 hover:text-white p-0.5 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsAddingJurisdiction(true)}
                className="px-2 py-0.5 rounded text-[10px] font-mono text-cyan-400 border border-dashed border-cyan-800/80 hover:border-cyan-500 flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                title="Add custom regulatory jurisdiction tag"
              >
                <Plus className="w-2.5 h-2.5" /> Jurisdiction
              </button>
            )}
          </div>
        </div>

        {/* Category Filter & Management */}
        <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-2 space-y-1.5">
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
            <span className="flex items-center gap-1 text-indigo-300 font-bold">
              <FolderPlus className="w-3 h-3" /> Categories
            </span>
            {filterCategory !== 'All' && (
              <button
                type="button"
                onClick={() => setFilterCategory('All')}
                className="text-rose-400 hover:text-rose-300 cursor-pointer"
              >
                reset category
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1 max-h-20 overflow-y-auto pr-1">
            <button
              type="button"
              onClick={() => setFilterCategory('All')}
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                filterCategory === 'All'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700'
              }`}
            >
              All ({templates.length})
            </button>
            {allCategories.map((cat) => {
              const active = filterCategory === cat;
              const isCustom = !DEFAULT_CATEGORIES.includes(cat);
              const count = categoryCounts[cat] || 0;
              return (
                <div key={cat} className="inline-flex items-center">
                  <button
                    type="button"
                    onClick={() => setFilterCategory(active ? 'All' : cat)}
                    className={`px-2 py-0.5 text-[10px] font-mono transition-colors cursor-pointer whitespace-nowrap ${
                      isCustom ? 'rounded-l' : 'rounded'
                    } ${
                      active
                        ? 'bg-indigo-600 text-white font-bold'
                        : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-indigo-700'
                    }`}
                  >
                    {cat} ({count})
                  </button>
                  {isCustom && (
                    <button
                      type="button"
                      onClick={(e) => handleDeleteCustomCategory(cat, e)}
                      className="px-1 py-0.5 rounded-r bg-slate-900 border border-l-0 border-slate-800 text-slate-500 hover:text-rose-400 text-[10px] cursor-pointer"
                      title={`Delete custom category "${cat}"`}
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  )}
                </div>
              );
            })}

            {isAddingCategory ? (
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  placeholder="Category name..."
                  value={newCategoryInput}
                  onChange={(e) => setNewCategoryInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateCategory()}
                  className="bg-slate-900 border border-indigo-500 rounded px-1.5 py-0.5 text-[10px] text-slate-200 font-mono outline-none w-28"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={handleCreateCategory}
                  className="px-1.5 py-0.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[10px] font-bold cursor-pointer"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddingCategory(false)}
                  className="text-slate-500 hover:text-white p-0.5 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsAddingCategory(true)}
                className="px-2 py-0.5 rounded text-[10px] font-mono text-indigo-400 border border-dashed border-indigo-800/80 hover:border-indigo-500 flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                title="Create custom template category"
              >
                <Plus className="w-2.5 h-2.5" /> New Category
              </button>
            )}
          </div>
        </div>

        {/* Hierarchical Taxonomy Tree (#governance, #risk-assessment, #zkml) */}
        <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-2 space-y-1.5">
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
            <span className="flex items-center gap-1 text-cyan-400 font-bold">
              <FolderTree className="w-3 h-3" /> Hierarchical Tag Taxonomy
            </span>
            {selectedTags.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedTags([])}
                className="text-rose-400 hover:text-rose-300 cursor-pointer"
              >
                clear tags ({selectedTags.length})
              </button>
            )}
          </div>
          <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
            {Object.entries(hierarchicalTree).map(([root, children]) => {
              const isExpanded = !!expandedNamespaces[root];
              const isRootSelected = selectedTags.includes(root);
              return (
                <div key={root} className="space-y-1">
                  <div className="flex items-center gap-1">
                    {children.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setExpandedNamespaces((prev) => ({ ...prev, [root]: !prev[root] }))}
                        className="text-slate-500 hover:text-slate-300 p-0.5 cursor-pointer"
                      >
                        {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleTag(root)}
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                        isRootSelected
                          ? 'bg-cyan-600 text-white'
                          : 'bg-slate-900 text-cyan-300 border border-slate-800 hover:border-cyan-700'
                      }`}
                    >
                      {root}
                      {isRootSelected && <X className="w-2.5 h-2.5" />}
                    </button>
                  </div>
                  {isExpanded && children.length > 0 && (
                    <div className="flex flex-wrap gap-1 pl-5">
                      {children.map((child) => {
                        const isChildSelected = selectedTags.includes(child);
                        return (
                          <button
                            key={child}
                            type="button"
                            onClick={() => toggleTag(child)}
                            className={`px-1.5 py-0.5 rounded text-[9px] font-mono flex items-center gap-1 transition-colors cursor-pointer ${
                              isChildSelected
                                ? 'bg-indigo-600 text-white font-bold'
                                : 'bg-slate-900/70 text-slate-400 border border-slate-800/80 hover:text-slate-200'
                            }`}
                          >
                            {child.replace(`${root}/`, '↳ ')}
                            {isChildSelected && <X className="w-2.5 h-2.5" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Compliance Labels & Custom Tag Manager */}
        <div className="space-y-1">
          <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-400" /> Compliance &amp; Custom Labels
          </div>
          <div className="flex flex-wrap items-center gap-1 max-h-24 overflow-y-auto pr-1">
            {complianceAndCustomTags.map((tag) => {
              const isCompliance = DEFAULT_COMPLIANCE_TAGS.includes(tag);
              const active = selectedTags.includes(tag);
              return (
                <div key={tag} className="inline-flex items-center">
                  <button
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`px-2 py-0.5 text-[10px] font-mono font-bold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                      !isCompliance ? 'rounded-l' : 'rounded'
                    } ${
                      active
                        ? 'bg-emerald-600 text-white'
                        : isCompliance
                        ? 'bg-emerald-950/50 text-emerald-300 border border-emerald-800/70 hover:border-emerald-500'
                        : 'bg-slate-950 text-slate-300 border border-slate-800 hover:text-white'
                    }`}
                  >
                    {tag}
                    {active && <X className="w-2.5 h-2.5" />}
                  </button>
                  {!isCompliance && (
                    <button
                      type="button"
                      onClick={(e) => handleRemoveCustomTag(tag, e)}
                      className="px-1 py-0.5 rounded-r bg-slate-950 border border-l-0 border-slate-800 text-slate-500 hover:text-rose-400 text-[10px] cursor-pointer"
                      title={`Delete custom tag "${tag}"`}
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  )}
                </div>
              );
            })}

            {isAddingTag ? (
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  placeholder="#tag/sub or Label"
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateTag()}
                  className="bg-slate-950 border border-indigo-500 rounded px-1.5 py-0.5 text-[10px] text-slate-200 font-mono outline-none w-32"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={handleCreateTag}
                  className="px-1.5 py-0.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[10px] font-bold cursor-pointer"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddingTag(false)}
                  className="text-slate-500 hover:text-white p-0.5 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsAddingTag(true)}
                className="px-2 py-0.5 rounded text-[10px] font-mono text-indigo-400 border border-dashed border-indigo-800/80 hover:border-indigo-500 flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                title="Create custom hierarchical (#topic/sub) or compliance label"
              >
                <Plus className="w-2.5 h-2.5" /> New Tag
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Template Card List / NLP Semantic Clusters */}
      <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
        {viewMode === 'clusters' && filtered.length > 0 && (
          <div className="bg-slate-950/90 border border-cyan-900/50 rounded-lg px-2.5 py-2 space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-mono">
              <span className="text-cyan-300 font-bold flex items-center gap-1">
                <Network className="w-3 h-3 text-cyan-400" />
                TF-IDF Clusters: {semanticClusters.length}
              </span>
              {onOpenClusterGraph && (
                <button
                  type="button"
                  onClick={onOpenClusterGraph}
                  className="text-indigo-300 hover:text-cyan-300 underline cursor-pointer"
                >
                  Open Graph Map
                </button>
              )}
            </div>
            <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
              <span className="whitespace-nowrap">Cosine &ge; {clusterThreshold.toFixed(2)}</span>
              <input
                type="range"
                min={0.08}
                max={0.4}
                step={0.02}
                value={clusterThreshold}
                onChange={(e) => setClusterThreshold(Number(e.target.value))}
                aria-label="NLP cluster cosine similarity threshold"
                className="flex-1 accent-cyan-400 cursor-pointer h-1"
              />
            </div>
          </div>
        )}

        {viewMode === 'accordion' && filtered.length > 0 && (
          <div className="bg-slate-950/90 border border-emerald-900/40 rounded-lg px-2.5 py-1.5 flex items-center justify-between gap-2 text-[10px] font-mono">
            <span className="text-emerald-300 font-bold flex items-center gap-1.5 truncate">
              <FolderTree className="w-3 h-3 text-emerald-400 shrink-0" />
              <span className="truncate">Category → Compliance Tags</span>
              <span className="text-slate-400 tabular-nums">({hierarchicalAccordionGroups.length})</span>
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setCollapsedAccordionCategories({});
                  setCollapsedAccordionTags({});
                }}
                className="text-cyan-400 hover:text-cyan-300 cursor-pointer whitespace-nowrap"
              >
                Expand All
              </button>
              <span aria-hidden="true" className="text-slate-700">·</span>
              <button
                type="button"
                onClick={() => {
                  const nextCats: Record<string, boolean> = {};
                  hierarchicalAccordionGroups.forEach((g) => {
                    nextCats[g.category] = true;
                  });
                  setCollapsedAccordionCategories(nextCats);
                }}
                className="text-slate-400 hover:text-slate-200 cursor-pointer whitespace-nowrap"
              >
                Collapse
              </button>
            </div>
          </div>
        )}

        {viewMode === 'accordion' ? (
          hierarchicalAccordionGroups.map((catGroup) => {
            const isSearching = searchLower.trim().length > 0;
            const isCatCollapsed = !isSearching && !!collapsedAccordionCategories[catGroup.category];
            return (
              <div
                key={catGroup.category}
                className="bg-slate-950/75 border border-slate-800 rounded-lg overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() =>
                    setCollapsedAccordionCategories((prev) => ({
                      ...prev,
                      [catGroup.category]: !prev[catGroup.category],
                    }))
                  }
                  className="w-full px-3 py-2 bg-slate-900/95 hover:bg-slate-900 flex items-center justify-between gap-2 text-left cursor-pointer border-b border-slate-800/80"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    {isCatCollapsed ? (
                      <ChevronRight className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    )}
                    <FolderTree className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span className="text-[11px] font-mono font-bold text-slate-100 truncate">
                      {catGroup.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-[10px] font-mono tabular-nums">
                    <span className="text-emerald-400">
                      {catGroup.complianceGroups.length} tags
                    </span>
                    <span className="text-slate-400">{catGroup.templates.length}</span>
                  </div>
                </button>

                {!isCatCollapsed && (
                  <div className="p-2 space-y-1.5">
                    {catGroup.complianceGroups.map((tagGroup) => {
                      const tagKey = `${catGroup.category}::${tagGroup.tag}`;
                      const isTagCollapsed = !isSearching && !!collapsedAccordionTags[tagKey];
                      return (
                        <div
                          key={tagKey}
                          className="border border-slate-800/80 rounded-lg bg-slate-900/40 overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setCollapsedAccordionTags((prev) => ({
                                ...prev,
                                [tagKey]: !prev[tagKey],
                              }))
                            }
                            className="w-full px-2.5 py-1.5 bg-slate-900/70 hover:bg-slate-900 flex items-center justify-between gap-2 text-left cursor-pointer"
                          >
                            <span className="flex items-center gap-1.5 min-w-0 text-[10px] font-mono">
                              {isTagCollapsed ? (
                                <ChevronRight className="w-3 h-3 text-cyan-400 shrink-0" />
                              ) : (
                                <ChevronDown className="w-3 h-3 text-cyan-400 shrink-0" />
                              )}
                              <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
                              <span className="font-semibold text-emerald-300 truncate">
                                {tagGroup.tag}
                              </span>
                            </span>
                            <span className="text-[10px] font-mono text-slate-400 tabular-nums shrink-0">
                              {tagGroup.items.length}
                            </span>
                          </button>

                          {!isTagCollapsed && (
                            <div className="p-1.5 space-y-2 border-t border-slate-800/70">
                              {tagGroup.items.map((t) => renderTemplateCard(t))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        ) : viewMode === 'clusters' ? (
          semanticClusters.map((cluster) => {
            const isCollapsed = !!collapsedClusters[cluster.id];
            return (
              <div
                key={cluster.id}
                className="bg-slate-950/70 border border-slate-800 rounded-lg overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() =>
                    setCollapsedClusters((prev) => ({
                      ...prev,
                      [cluster.id]: !prev[cluster.id],
                    }))
                  }
                  className="w-full px-3 py-2 bg-slate-900/90 hover:bg-slate-900 flex items-center justify-between gap-2 text-left cursor-pointer border-b border-slate-800/80"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    {isCollapsed ? (
                      <ChevronRight className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    )}
                    <Network className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[11px] font-mono font-bold text-slate-200 truncate">
                        {cluster.label}
                      </div>
                      {cluster.keywords.length > 0 && (
                        <div className="text-[9px] font-mono text-cyan-300/80 truncate">
                          TF-IDF: {cluster.keywords.join(' · ')}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-[10px] font-mono tabular-nums">
                    {cluster.overlaps.length > 0 && (
                      <span
                        className="text-amber-400 flex items-center gap-0.5 font-semibold"
                        title="High semantic overlap detected between templates"
                      >
                        <AlertTriangle className="w-3 h-3" /> {cluster.overlaps.length} overlap
                      </span>
                    )}
                    <span className="text-slate-400">{cluster.templates.length}</span>
                  </div>
                </button>

                {!isCollapsed && (
                  <div className="p-2 space-y-2">
                    {cluster.overlaps.length > 0 && (
                      <div className="px-2 py-1.5 rounded bg-amber-950/30 border border-amber-800/50 text-[10px] font-mono text-amber-300 space-y-0.5">
                        {cluster.overlaps.map((ov, idx) => (
                          <div key={idx} className="truncate">
                            Overlap {ov.similarityPct}%: {ov.aName} ↔ {ov.bName}
                          </div>
                        ))}
                      </div>
                    )}
                    {cluster.templates.map((t) => renderTemplateCard(t))}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          filtered.map((t) => renderTemplateCard(t))
        )}

        {filtered.length === 0 && (
          <div className="text-center text-slate-500 text-xs mt-8 space-y-2">
            <div>No templates found matching current category, jurisdiction, tag, or safety filters.</div>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setFilterCategory('All');
                setFilterJurisdiction('All');
                setSelectedTags([]);
                setFilterSafetyTier('All');
                setFilterBusinessUnit('All');
                setFilterModel('All');
                setFilterProject('All');
                setFilterSensitivity('All');
              }}
              className="text-indigo-400 hover:underline font-mono cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        )}
      </div>

      {/* Selected Templates Signed JSON-LD, OSCAL JSON, Bulk OSCAL ZIP & VCS JSON/YAML Export Bar */}
      {(onExportSelectedJsonLd ||
        onExportSelectedOscalJson ||
        onExportSelectedOscalZip ||
        onExportSelectedVcsFormat) && (
        <div className="mt-2 pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const visibleIds = filtered.map((t) => t.id || t.name || '').filter(Boolean);
                setSelectedExportIds(
                  selectedExportIds.length === visibleIds.length ? [] : visibleIds
                );
              }}
              className="text-slate-400 hover:text-cyan-300 cursor-pointer tabular-nums"
            >
              {selectedExportIds.length === filtered.length && filtered.length > 0
                ? 'Clear All'
                : `Select Visible (${filtered.length})`}
            </button>
            {selectedExportIds.length > 0 && (
              <span className="text-emerald-400 tabular-nums">
                {selectedExportIds.length} selected
              </span>
            )}
          </div>
          {selectedExportIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {onExportSelectedVcsFormat && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const chosen = templates.filter((t) =>
                        selectedExportIds.includes(t.id || t.name || '')
                      );
                      if (chosen.length > 0) {
                        onExportSelectedVcsFormat(chosen, 'yaml');
                      }
                    }}
                    className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-cyan-700/80 text-cyan-300 font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
                    title="Export selected templates as clean YAML for external Git version control"
                  >
                    <FileCode className="w-3 h-3" />
                    <span>YAML ({selectedExportIds.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const chosen = templates.filter((t) =>
                        selectedExportIds.includes(t.id || t.name || '')
                      );
                      if (chosen.length > 0) {
                        onExportSelectedVcsFormat(chosen, 'json');
                      }
                    }}
                    className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-indigo-700/80 text-indigo-300 font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
                    title="Export selected templates as structured JSON for external Git version control"
                  >
                    <FileJson className="w-3 h-3" />
                    <span>JSON ({selectedExportIds.length})</span>
                  </button>
                </>
              )}
              {onExportSelectedJsonLd && (
                <button
                  type="button"
                  onClick={() => {
                    const chosen = templates.filter((t) =>
                      selectedExportIds.includes(t.id || t.name || '')
                    );
                    if (chosen.length > 0) {
                      onExportSelectedJsonLd(chosen);
                    }
                  }}
                  className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
                >
                  <ShieldCheck className="w-3 h-3" />
                  <span>JSON-LD ({selectedExportIds.length})</span>
                </button>
              )}
              {onPreviewSelectedOscalJson && (
                <button
                  type="button"
                  onClick={() => {
                    const chosen = templates.filter((t) =>
                      selectedExportIds.includes(t.id || t.name || '')
                    );
                    if (chosen.length > 0) {
                      onPreviewSelectedOscalJson(chosen);
                    }
                  }}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-indigo-900 border border-indigo-600/80 text-cyan-300 font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
                  title="Preview selected templates rendered as signed NIST OSCAL 1.1.2 JSON before exporting"
                >
                  <ShieldCheck className="w-3 h-3" />
                  <span>Compliance Preview ({selectedExportIds.length})</span>
                </button>
              )}
              {onExportSelectedOscalJson && (
                <button
                  type="button"
                  onClick={() => {
                    const chosen = templates.filter((t) =>
                      selectedExportIds.includes(t.id || t.name || '')
                    );
                    if (chosen.length > 0) {
                      onExportSelectedOscalJson(chosen);
                    }
                  }}
                  className="px-2 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
                  title="Export selected templates as signed NIST OSCAL 1.1.2 JSON"
                >
                  <ShieldCheck className="w-3 h-3" />
                  <span>OSCAL JSON ({selectedExportIds.length})</span>
                </button>
              )}
              {onExportSelectedOscalZip && (
                <button
                  type="button"
                  onClick={() => {
                    const chosen = templates.filter((t) =>
                      selectedExportIds.includes(t.id || t.name || '')
                    );
                    if (chosen.length > 0) {
                      onExportSelectedOscalZip(chosen);
                    }
                  }}
                  className="px-2 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
                  title="Bulk export selected templates as a single ZIP containing individual OSCAL 1.1.2 JSON files"
                >
                  <FileArchive className="w-3 h-3" />
                  <span>OSCAL ZIP ({selectedExportIds.length})</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* New Template Action Button */}
      <button
        type="button"
        onClick={handleOpenCreateModal}
        className="w-full py-2 mt-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold flex justify-center items-center gap-2 transition-colors shadow-lg shadow-indigo-950 shrink-0 cursor-pointer"
      >
        <Plus className="w-4 h-4" /> Create Custom Template
      </button>

      {/* Create / Edit Template Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-400" />
                {editingTemplateId ? 'Edit Prompt Template' : 'Create New Prompt Template'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTemplate} className="flex flex-col gap-3 text-xs">
              {!editingTemplateId && (
                <div className="bg-slate-950 border border-indigo-900/60 rounded-lg p-2.5 space-y-1.5">
                  <label className="font-bold text-indigo-300 flex items-center gap-1.5 text-[11px] font-mono">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    Initialize from Pre-Defined Archetype (Optional)
                  </label>
                  <select
                    value={selectedArchetypeId}
                    onChange={(e) => applyArchetypeToForm(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 font-mono outline-none focus:border-cyan-500"
                  >
                    <option value="">-- Blank / Current Editor Draft --</option>
                    {QUICK_INIT_ARCHETYPES.map((arch) => (
                      <option key={arch.id} value={arch.id}>
                        {arch.label} — {arch.description}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="font-bold text-slate-300 block mb-1">Template Name *</label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. High-Authority Blog Post Architect"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 outline-none focus:border-indigo-500"
                  >
                    {allCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-300 block mb-1">Safety Tier</label>
                  <select
                    value={formSafetyTier}
                    onChange={(e) => setFormSafetyTier(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 outline-none focus:border-indigo-500"
                  >
                    <option value="Tier-1-Strict">Tier-1-Strict</option>
                    <option value="Tier-2-Controlled">Tier-2-Controlled</option>
                    <option value="Tier-3-Standard">Tier-3-Standard</option>
                    <option value="Air-Gapped">Air-Gapped</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Business Unit</label>
                  <select
                    value={formBusinessUnit}
                    onChange={(e) => setFormBusinessUnit(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 outline-none focus:border-indigo-500"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Creative & Design">Creative &amp; Design</option>
                    <option value="BU-FIN-HFT">Finance (HFT)</option>
                    <option value="BU-DEF-EDGE">Defense (Edge)</option>
                    <option value="Compliance & Legal">Compliance &amp; Legal</option>
                    <option value="Executive">Executive</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-300 block mb-1">Model Compatibility</label>
                  <select
                    value={formModelCompatibility}
                    onChange={(e) => setFormModelCompatibility(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 outline-none focus:border-indigo-500"
                  >
                    <option value="Gemini-2.0-Flash">Gemini-2.0-Flash</option>
                    <option value="Gemini-1.5-Pro">Gemini-1.5-Pro</option>
                    <option value="Claude-3.5-Sonnet">Claude-3.5-Sonnet</option>
                    <option value="GPT-4o">GPT-4o</option>
                    <option value="Llama-3.3-70B">Llama-3.3-70B</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Project Categorization</label>
                  <input
                    type="text"
                    list="modal-project-options"
                    value={formProject}
                    onChange={(e) => setFormProject(e.target.value)}
                    placeholder="e.g. Sentinel v2.4"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 font-mono outline-none focus:border-cyan-500"
                  />
                  <datalist id="modal-project-options">
                    {allCombinedProjects.map((proj) => (
                      <option key={proj} value={proj} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="font-bold text-slate-300 block mb-1">Sensitivity Level</label>
                  <select
                    value={formSensitivity}
                    onChange={(e) =>
                      setFormSensitivity(e.target.value as 'low' | 'medium' | 'high' | 'critical')
                    }
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 outline-none focus:border-amber-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1">Description</label>
                <input
                  type="text"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Short summary of the prompt's intended objective"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1">
                  Regulatory Jurisdictions (comma-separated, e.g. EU-AI-ACT, DORA, FED-SR-11-7)
                </label>
                <input
                  type="text"
                  value={formJurisdictions}
                  onChange={(e) => setFormJurisdictions(e.target.value)}
                  placeholder="e.g. EU-AI-ACT, DORA, NIST-AI-RMF"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-cyan-300 font-mono outline-none focus:border-cyan-500"
                />
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {allCombinedJurisdictions.map((jur) => {
                    const activeList = formJurisdictions
                      .split(',')
                      .map((s) => s.trim().toUpperCase())
                      .filter(Boolean);
                    const isSelected = activeList.includes(jur);
                    return (
                      <button
                        key={jur}
                        type="button"
                        onClick={() => {
                          const next = isSelected
                            ? activeList.filter((item) => item !== jur)
                            : [...activeList, jur];
                          setFormJurisdictions(next.join(', '));
                        }}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono border cursor-pointer ${
                          isSelected
                            ? 'bg-cyan-600 border-cyan-500 text-white font-bold'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {isSelected ? '✓ ' : '+ '}
                        {jur}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1">
                  Hierarchical &amp; Compliance Tags (comma-separated, supports #namespace/subtag)
                </label>
                <input
                  type="text"
                  value={formTags}
                  onChange={(e) => setFormTags(e.target.value)}
                  placeholder="e.g. #governance, #zkml/audit, GDPR-Compliant, Production"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 font-mono outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1">
                  Draft Content (supports &#123;&#123;variables&#125;&#125;, Negative Constraints, Assumptions)
                </label>
                <textarea
                  rows={8}
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 font-mono text-xs outline-none focus:border-indigo-500 leading-relaxed resize-y"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold flex items-center gap-1.5 transition-colors shadow-lg shadow-indigo-950 cursor-pointer"
                >
                  <Check className="w-4 h-4" /> Save Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
