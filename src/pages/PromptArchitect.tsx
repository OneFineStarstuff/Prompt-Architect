import React, { useState } from 'react';
import * as Diff from 'diff';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PersonaManager } from '../components/ui/PersonaManager';
import { PromptAnalysisComponent } from '../components/ui/PromptAnalysisComponent';
import { PromptTemplates } from '../components/ui/PromptTemplates';
import { PromptHistory } from '../components/ui/PromptHistory';
import { PromptVersion, PromptTemplate, InlineAnnotation, VoiceAnnotation, Persona } from '../types';
import { PromptVersionsTab } from '../components/ui/PromptVersionsTab';
import { SidebarHistory } from '../components/ui/SidebarHistory';
import { ABTestingBench } from '../components/ui/ABTestingBench';
import { RAGHealthPanel } from '../components/ui/RAGHealthPanel';
import { TokenEstimator } from '../components/ui/TokenEstimator';
import { TemplateComments } from '../components/ui/TemplateComments';
import { BatchExecutionOverlay } from '../components/ui/BatchExecutionOverlay';
import { SafetyScoreWidget } from '../components/ui/SafetyScoreWidget';
import { PromptVisualDiffViewer, DiffRevertPayload } from '../components/ui/PromptVisualDiffViewer';
import { BatchTestRunner } from '../components/ui/BatchTestRunner';
import { EnhancedPromptEditor } from '../components/ui/EnhancedPromptEditor';
import { LineRegoViolationHint } from '../components/ui/InlineAnnotationPopout';
import { PromptLivePreview } from '../components/ui/PromptLivePreview';
import { LivePreviewPane } from '../components/ui/LivePreviewPane';
import SupervisoryDossier from '../components/SupervisoryDossier';
import { RAGContextManager } from '../components/ui/RAGContextManager';
import { PromptComplianceAuditDashboard } from '../components/ui/PromptComplianceAuditDashboard';
import { PromptSafetyScoreChart } from '../components/ui/PromptSafetyScoreChart';
import { DEFAULT_RAG_DOCUMENTS } from '../data/ragDocumentationLibrary';
import { TemplateLibrary } from '../components/TemplateLibrary';
import { PromptVariableLibrary } from '../components/ui/PromptVariableLibrary';
import { SemanticDiffViewer } from '../components/ui/SemanticDiffViewer';
import { RegulatorExport } from '../components/ui/RegulatorExport';
import { PromptDriftMonitor } from '../components/ui/PromptDriftMonitor';
import { PromptQualityEvaluator } from '../components/ui/PromptQualityEvaluator';
import { PromptBenchmarkSuite } from '../components/ui/PromptBenchmarkSuite';
import { TemplateBenchmarkSuite, loadBenchmarkRunHistory } from '../components/ui/TemplateBenchmarkSuite';
import { PromptPerformanceAnalytics } from '../components/ui/PromptPerformanceAnalytics';
import { TemplateMetricsPanel } from '../components/ui/TemplateMetricsPanel';
import {
  buildTemplateMetrics,
  loadTemplateUsageEvents,
  recordTemplateUsageEvent,
  StoredTemplateUsageEvent,
} from '../utils/templateMetricsTracker';
import { PromptImpactSandbox } from '../components/ui/PromptImpactSandbox';
import { PromptSharedWorkspace } from '../components/ui/PromptSharedWorkspace';
import { GovernanceAuditLog } from '../components/ui/GovernanceAuditLog';
import { logComplianceInteraction } from '../utils/complianceAuditLogger';
import { ComplianceInteractionAuditPanel } from '../components/common/ComplianceInteractionAuditPanel';
import { PromptVersionHistoryTimeline } from '../components/ui/PromptVersionHistoryTimeline';
import { PolicySimulator } from '../components/ui/PolicySimulator';
import { BatchProcessor } from '../components/ui/BatchProcessor';
import { VoiceTemplateGeneratorModal } from '../components/ui/VoiceTemplateGeneratorModal';
import { PromptPipelineExportModal } from '../components/ui/PromptPipelineExportModal';
import { PromptSignedZipExportModal } from '../components/ui/PromptSignedZipExportModal';
import { TemplatePreviewModal } from '../components/ui/TemplatePreviewModal';
import { VoiceAnnotationRecorder } from '../components/ui/VoiceAnnotationRecorder';
import { TokenCostCalculator } from '../components/ui/TokenCostCalculator';
import { PromptCostForecaster } from '../components/ui/PromptCostForecaster';
import { RegulatoryDriftAlert } from '../components/ui/RegulatoryDriftAlert';
import { useOpaPolicyDriftMonitor } from '../hooks/useOpaPolicyDriftMonitor';
import { PromptSemanticClustering } from '../components/ui/PromptSemanticClustering';
import { TargetAudienceUseCases } from '../components/ui/TargetAudienceUseCases';
import { PromptHistoryManager } from '../components/ui/PromptHistoryManager';
import { RAGHealthMonitor, RAGHealthMetrics } from '../components/common/RAGHealthMonitor';
import { RAGStressTest } from '../components/common/RAGStressTest';
import { PromptValidationPanel, buildAutomatedPromptRevision } from '../components/ui/PromptValidationPanel';
import { SystematicRefinerPanel } from '../components/ui/SystematicRefinerPanel';
import { PromptClarifyOptimizerModal } from '../components/ui/PromptClarifyOptimizerModal';
import { PromptFeedbackGateModal } from '../components/ui/PromptFeedbackGateModal';
import { PromptEvaluationScorecard } from '../components/ui/PromptEvaluationScorecard';
import { PromptSecuritySettingsPanel } from '../components/ui/PromptSecuritySettingsPanel';
import { PromptDependencyGraph } from '../components/ui/PromptDependencyGraph';
import { TemplateDependencyGraph } from '../components/ui/TemplateDependencyGraph';
import { PREDEFINED_LIBRARY_TEMPLATES } from '../components/TemplateLibrary';
import {
  refinePromptSystematically,
  loadRefinedPromptHistory,
  saveRefinedPromptHistory,
  RefinedPromptHistoryEntry,
} from '../utils/promptRefiner';
import {
  SavedRefinedPrompt,
  loadSavedRefinedPrompts,
  persistSavedRefinedPrompts,
  formatCurrentUtcTimestamp,
} from '../utils/refinedPromptLibrary';
import {
  parsePromptPlaceholders,
  interpolatePromptPlaceholders,
  findUnresolvedPlaceholders,
  PromptPlaceholderField,
} from '../utils/promptVariableParser';
import {
  createSignedPromptJsonLd,
  createSignedPromptBundleJsonLd,
  verifyAndParseSignedPromptJsonLd,
} from '../utils/jsonLdPromptSigner';
import {
  createSignedOscalBundleForTemplates,
  exportTemplatesAsOscalZip,
  exportOneClickRegulatorOscalPackage,
  RegulatorOscalPackageResult,
} from '../utils/oscalValidator';
import { TemplateVcsExportPanel } from '../components/ui/TemplateVcsExportPanel';
import {
  exportSelectedTemplatesForVcs,
  TemplateExportFormat,
} from '../utils/templateExport';
import { PromptLinterPanel } from '../components/ui/PromptLinterPanel';
import { PromptRefinementWizard } from '../components/ui/PromptRefinementWizard';
import { GoldenBatchEvalHarness } from '../components/ui/GoldenBatchEvalHarness';
import { SystemicRiskEvalRunner } from '../components/ui/SystemicRiskEvalRunner';
import { SentinelRoadmapV24Panel } from '../components/ui/SentinelRoadmapV24Panel';
import { ChainOfThoughtBuilder } from '../components/ui/ChainOfThoughtBuilder';
import { DynamicTemplateBuilder } from '../components/ui/DynamicTemplateBuilder';
import { TemplateMetadataSchemaEditor } from '../components/ui/TemplateMetadataSchemaEditor';
import { EncryptedSubmissionExportCard } from '../components/ui/EncryptedSubmissionExportCard';
import {
  AutomatedComplianceReviewPanel,
  ComplianceReviewSummary,
} from '../components/ui/AutomatedComplianceReviewPanel';
import { CryptographicSealBadge } from '../components/ui/CryptographicSealBadge';
import { lintPromptTemplate } from '../utils/promptLinter';
import { usePersonas } from '../contexts/PersonaContext';
import { useGovernance } from '../contexts/GovernanceContext';
import {
  Code,
  Settings,
  Sparkles,
  Server,
  SplitSquareHorizontal,
  History,
  Download,
  GitCommit,
  GitBranch,
  GitMerge,
  Lock,
  FlaskConical,
  Plus,
  ChevronDown,
  Check,
  CheckCircle,
  ShieldAlert,
  FileText,
  CheckCircle2,
  FileSpreadsheet,
  SplitSquareVertical,
  BarChart2,
  FileJson,
  Eye,
  Columns,
  ShieldCheck,
  Activity,
  BookOpen,
  TrendingUp,
  Save,
  Mic,
  FileCode,
  Clock,
  Sliders,
  DollarSign,
  Network,
  Users,
  Archive,
  Scale,
  Upload,
  FileSignature,
  Globe,
  RotateCcw,
  Database,
  AlertTriangle,
  RefreshCw,
  Trash2,
  Wrench,
  X,
  MessageSquarePlus,
  Code2,
  Play,
  Terminal,
  ArrowRight,
  Copy,
  Loader2,
  KeyRound,
  PackageCheck,
  Wand2,
  Tag,
} from 'lucide-react';
import { useToast } from '../components/ui/Toast';
import {
  exportPromptSpecificationPDF,
  exportRegulatoryPromptComplianceReportPDF,
} from '../utils/reportExporter';
import { evaluatePromptSafety, sanitizePromptContent } from '../utils/safetyScorer';
import { PromptBranch } from '../types';
import { useRegulatoryValidation } from '../hooks/useRegulatoryValidation';
import {
  IndexedDbPromptEdit,
  listPromptEditsFromIndexedDb,
  recordPromptEditToIndexedDb,
  deletePromptEditFromIndexedDb,
  clearPromptEditsFromIndexedDb,
} from '../utils/promptEditIndexedDb';

function deterministicShortCommitHash(seed: string): string {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(7, '0').slice(0, 7);
}

const PA_DEFAULT_JURISDICTIONS = [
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

const DEFAULT_BRANCHES: PromptBranch[] = [
  { name: 'main', description: 'Production master baseline', createdAt: Date.now() - 86400000 * 14, isDefault: true },
  { name: 'experimental-rag', description: 'Testing high-density OPA/NIST context injection', createdAt: Date.now() - 86400000 * 3 },
  { name: 'strict-safety', description: 'Mandatory negative constraints and zero-speculation bounds', createdAt: Date.now() - 86400000 * 2 },
];

type PromptArchitectTabId =
  | 'editor'
  | 'split'
  | 'preview'
  | 'validation'
  | 'dossier'
  | 'diff'
  | 'drift'
  | 'batch'
  | 'testbench'
  | 'abtest'
  | 'history'
  | 'versions'
  | 'safety'
  | 'rag'
  | 'audit'
  | 'audit-log'
  | 'security'
  | 'library'
  | 'variables'
  | 'semantic-diff'
  | 'export'
  | 'quality'
  | 'benchmark'
  | 'analytics'
  | 'template-metrics'
  | 'sandbox'
  | 'collab'
  | 'timeline'
  | 'policy'
  | 'voice'
  | 'cost'
  | 'clusters'
  | 'dependencies'
  | 'audience'
  | 'wizard'
  | 'linter'
  | 'golden-eval'
  | 'risk-eval'
  | 'ai-review'
  | 'roadmap'
  | 'cot-builder'
  | 'dynamic-templates'
  | 'metadata-schema';

type PromptWorkspaceGroupId =
  | 'author'
  | 'testing'
  | 'versions'
  | 'governance'
  | 'insights'
  | 'workspace';

interface PromptWorkspaceGroupDef {
  id: PromptWorkspaceGroupId;
  label: string;
  defaultTab: PromptArchitectTabId;
  tabs: PromptArchitectTabId[];
}

const PROMPT_WORKSPACE_GROUPS: PromptWorkspaceGroupDef[] = [
  {
    id: 'author',
    label: 'Authoring',
    defaultTab: 'editor',
    tabs: ['editor', 'split', 'preview', 'variables', 'metadata-schema', 'cot-builder', 'dynamic-templates', 'wizard', 'library'],
  },
  {
    id: 'testing',
    label: 'Testing & Evaluation',
    defaultTab: 'sandbox',
    tabs: ['sandbox', 'linter', 'golden-eval', 'validation', 'quality', 'testbench', 'abtest', 'batch', 'benchmark'],
  },
  {
    id: 'versions',
    label: 'Versions & Diffs',
    defaultTab: 'versions',
    tabs: ['versions', 'diff', 'semantic-diff', 'timeline', 'history', 'voice'],
  },
  {
    id: 'governance',
    label: 'Governance & Compliance',
    defaultTab: 'dossier',
    tabs: ['dossier', 'ai-review', 'risk-eval', 'roadmap', 'rag', 'policy', 'audit', 'audit-log'],
  },
  {
    id: 'insights',
    label: 'Analytics',
    defaultTab: 'analytics',
    tabs: ['analytics', 'template-metrics', 'drift', 'safety', 'cost', 'clusters', 'dependencies', 'audience'],
  },
  {
    id: 'workspace',
    label: 'Export & Security',
    defaultTab: 'export',
    tabs: ['export', 'collab', 'security'],
  },
];

const ALL_PA_TAB_IDS = new Set<PromptArchitectTabId>(
  PROMPT_WORKSPACE_GROUPS.flatMap((g) => g.tabs)
);

const BLOG_IDEAS_EXAMPLE_VERSIONS: PromptVersion[] = [
  {
    id: 'v_blog_v3',
    content: `# Role: Senior Technical Content Strategist\nGenerate 5 high-intent blog post ideas for {{topic}} targeting {{audience}}.\nFor each idea include: SEO title, primary keyword, 3-bullet outline, and measurable reader takeaway.\n\n### Negative Constraints\n- DO NOT suggest generic listicles or clickbait headlines.\n- DO NOT fabricate statistics or unverified case studies.\n\n### Underlying Assumptions\n- Target audience consists of engineering & governance leaders seeking actionable depth.`,
    timestamp: Date.now() - 3600000 * 2,
    description: 'Blog Ideas v3.0 — SEO Hook + Negative Constraints',
    safetyTier: 'Tier-1-Strict',
    businessUnit: 'Editorial-Ops',
    modelCompatibility: 'Gemini-2.5-Flash',
    safetyScore: 95,
    branch: 'main',
    commitHash: 'b10g300',
    author: 'Editorial Prompt Lead',
    refinementNote: 'Added SEO deliverable structure & anti-clickbait negative constraints; v2.0 preserved automatically.',
    ragContextFiles: ['nist-ai-rmf-2026-ci'],
  },
  {
    id: 'v_blog_v2',
    content: `# Role: Technical Content Strategist\nGenerate 5 blog post ideas about {{topic}} tailored for {{audience}}.\nInclude a clear headline, target reader persona, and 2-sentence synopsis for each idea.`,
    timestamp: Date.now() - 3600000 * 12,
    description: 'Blog Ideas v2.0 — Audience & Format Constraints',
    safetyTier: 'Tier-2-Caution',
    businessUnit: 'Editorial-Ops',
    modelCompatibility: 'Gemini-2.5-Flash',
    safetyScore: 79,
    branch: 'main',
    commitHash: 'b10g200',
    author: 'Editorial Prompt Lead',
    refinementNote: 'Refined with {{audience}} variable and structured output fields; v1.0 preserved automatically.',
    ragContextFiles: [],
  },
  {
    id: 'v_blog_v1',
    content: `Give me 5 blog post ideas about {{topic}}.`,
    timestamp: Date.now() - 3600000 * 24,
    description: 'Blog Ideas v1.0 — Initial Draft',
    safetyTier: 'Tier-2-Caution',
    businessUnit: 'Editorial-Ops',
    modelCompatibility: 'Gemini-2.5-Flash',
    safetyScore: 62,
    branch: 'main',
    commitHash: 'b10g100',
    author: 'Editorial Prompt Lead',
    refinementNote: 'Initial minimal prompt before structured refinements.',
    ragContextFiles: [],
  },
];

export const PromptArchitect: React.FC = () => {
  const {
    personas,
    activePersonaId,
    history,
    addHistoryRecord,
    templates,
    addTemplate,
    updateTemplate,
    governanceAuditLog,
    recordGovernanceAuditEvent,
  } = usePersonas();
  const activePersona = personas.find((p) => p.id === activePersonaId);
  const { addToast } = useToast();
  const navigate = useNavigate();
  const { promptArchitectTelemetry, updatePromptArchitectTelemetry } = useGovernance();

  const [promptText, setPromptText] = useState<string>(() => BLOG_IDEAS_EXAMPLE_VERSIONS[0].content);
  const [activeTemplateMeta, setActiveTemplateMeta] = useState<Partial<PromptTemplate> | null>(null);
  const resolvedActiveTemplate = React.useMemo(() => {
    if (activeTemplateMeta?.id) {
      return templates.find((t) => t.id === activeTemplateMeta.id) || activeTemplateMeta;
    }
    return templates[0] || null;
  }, [templates, activeTemplateMeta]);

  const [selectedJurisdictionFilter, setSelectedJurisdictionFilter] = useState<string>(() => {
    return localStorage.getItem('omni_pa_jurisdiction_filter') || 'All';
  });
  const [customJurisdictions, setCustomJurisdictions] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('omni_pa_custom_jurisdictions');
      const parsed: string[] = saved ? JSON.parse(saved) : [];
      return Array.from(new Set([...PA_DEFAULT_JURISDICTIONS, ...parsed]));
    } catch {
      return PA_DEFAULT_JURISDICTIONS;
    }
  });
  const [newJurisdictionDraft, setNewJurisdictionDraft] = useState('');
  const [searchParams] = useSearchParams();
  const [benchmarkViewMode, setBenchmarkViewMode] = useState<'concurrent' | 'matrix'>('concurrent');
  const [selectedVoiceVersionId, setSelectedVoiceVersionId] = useState<string>('');
  const [diffPairIds, setDiffPairIds] = useState<{ originalId?: string; modifiedId?: string }>({});
  const [isExportingOscalPackage, setIsExportingOscalPackage] = useState<boolean>(false);
  const [lastOscalPackageReceipt, setLastOscalPackageReceipt] =
    useState<RegulatorOscalPackageResult | null>(null);

  // Inline Dry Run & PCTO Systematic Prompt Refiner State
  const [dryRunVariables, setDryRunVariables] = useState<Record<string, string>>({});
  const [dryRunCustomKey, setDryRunCustomKey] = useState<string>('');
  const [dryRunCustomVal, setDryRunCustomVal] = useState<string>('');
  const [dryRunSyncNonce, setDryRunSyncNonce] = useState<number>(0);
  const [showDryRunBox, setShowDryRunBox] = useState<boolean>(true);
  const [autoRefineBeforeLlm, setAutoRefineBeforeLlm] = useState<boolean>(false);
  const [pendingVariablePrompt, setPendingVariablePrompt] = useState<{
    action: 'simulate' | 'testbench';
    fields: PromptPlaceholderField[];
    draftValues: Record<string, string>;
  } | null>(null);
  const [refinementHistory, setRefinementHistory] = useState<RefinedPromptHistoryEntry[]>(() =>
    loadRefinedPromptHistory()
  );

  React.useEffect(() => {
    saveRefinedPromptHistory(refinementHistory);
  }, [refinementHistory]);

  const [activeSnapshotId, setActiveSnapshotId] = useState<string>('');
  const [snapshotNoteInput, setSnapshotNoteInput] = useState<string>('');

  const handleLogPolicyDriftAudit = React.useCallback(
    (findingCount: number, policyRevision: string, driftedNames: string[]) => {
      void recordGovernanceAuditEvent({
        eventType: 'POLICY_DRIFT_DETECTED',
        actor: activePersona?.name || 'Lead Prompt Architect',
        targetId: policyRevision,
        targetName: `${findingCount} Drifted Template${findingCount > 1 ? 's' : ''}`,
        jurisdictions: ['EU-AI-ACT', 'DORA', 'NIST-AI-RMF'],
        summary: `OPA-Rego policy monitor flagged ${findingCount} drifted template(s) under ${policyRevision}: ${driftedNames.slice(0, 3).join(', ')}${driftedNames.length > 3 ? '...' : ''}.`,
        metadata: { policyRevision, findingCount },
      });
    },
    [recordGovernanceAuditEvent, activePersona?.name]
  );

  const opaDriftMonitor = useOpaPolicyDriftMonitor({
    templates,
    activePromptText: promptText,
    activeTemplateName: resolvedActiveTemplate?.name,
    activeJurisdictions: resolvedActiveTemplate?.jurisdictions,
    onLogDriftAudit: handleLogPolicyDriftAudit,
  });

  const parsedPlaceholders = React.useMemo(
    () => parsePromptPlaceholders(promptText),
    [promptText]
  );

  const dryRunDetectedVars = React.useMemo(
    () => parsedPlaceholders.fields.map((f) => f.name),
    [parsedPlaceholders]
  );

  const dryRunAllVariableKeys = React.useMemo(() => {
    const keys = new Set<string>(dryRunDetectedVars);
    Object.keys(dryRunVariables).forEach((k) => {
      if (dryRunVariables[k]?.trim()) keys.add(k);
    });
    return Array.from(keys);
  }, [dryRunDetectedVars, dryRunVariables]);

  const dryRunRenderedPrompt = React.useMemo(
    () => interpolatePromptPlaceholders(promptText, dryRunVariables, parsedPlaceholders.fields),
    [promptText, dryRunVariables, parsedPlaceholders]
  );

  const dryRunUnresolvedVars = React.useMemo(
    () =>
      parsedPlaceholders.fields
        .filter((f) => !(dryRunVariables[f.name] || '').trim() && !f.defaultValue)
        .map((f) => f.name),
    [parsedPlaceholders, dryRunVariables]
  );

  const handleToggleEditorVersion = (versionId: string) => {
    const target = versions.find((v) => v.id === versionId);
    if (!target) return;
    if (
      autoVersionOnModify &&
      promptText.trim() &&
      promptText.trim() !== target.content.trim() &&
      !versions.some((v) => v.content.trim() === promptText.trim())
    ) {
      savePreviousVersionSnapshot(promptText, 'auto-backup before switching snapshot');
    }
    editorBaselineRef.current = target.content;
    setPromptText(target.content);
    setActiveSnapshotId(target.id);
    void recordGovernanceAuditEvent({
      eventType: 'VERSION_RESTORED',
      actor: activePersona?.name || 'Lead Prompt Architect',
      targetId: target.id,
      targetName: resolvedActiveTemplate?.name || target.description,
      jurisdictions: resolvedActiveTemplate?.jurisdictions || ['SEC-17A-4'],
      summary: `Restored prompt snapshot [${target.commitHash || target.id.slice(0, 7)}] ("${target.description}") into active editor.`,
      metadata: { commitHash: target.commitHash || target.id.slice(0, 7), branch: currentBranch },
    });
    addToast(
      `Loaded snapshot [${target.commitHash || target.id.slice(0, 7)}] — ${target.description}`,
      'info'
    );
  };

  const handleStepEditorVersion = (direction: 'prev' | 'next') => {
    if (versions.length === 0) return;
    const currentIdx = versions.findIndex(
      (v) => v.id === activeSnapshotId || v.content.trim() === promptText.trim()
    );
    if (currentIdx === -1) {
      handleToggleEditorVersion(versions[0].id);
      return;
    }
    const nextIdx =
      direction === 'prev'
        ? Math.min(versions.length - 1, currentIdx + 1)
        : Math.max(0, currentIdx - 1);
    handleToggleEditorVersion(versions[nextIdx].id);
  };

  const getDefaultSampleValueForKey = React.useCallback((key: string): string => {
    const sampleMap: Record<string, string> = {
      topic: 'Cross-border GPAI Systemic Risk & DORA ICT Resilience',
      tone: 'Executive, concise, and regulator-ready',
      audience: 'AI Governance & Regulatory Compliance Officers',
      target_audience: 'AI Governance & Regulatory Compliance Officers',
      system_id: 'GIEN-SENTINEL-PROD-EU-01',
      jurisdiction: 'EU-AI-ACT (2024/1689) + DORA (2022/2554)',
      policy_scope: 'GIEN Domains 01-10 & ZTAI-02 Runtime Containment',
      telemetry_window: '24h ending 09:00 UTC',
      model_id: 'Gemini-4-Hydrogen / StaR-MoE',
      risk_tier: 'Tier-1 Systemic Oversight',
      input_artifact: 'Monthly Supervisory Posture & OSCAL 1.1.2 Package',
      evaluation_criteria: '99.9% OPA-Rego pass rate, zero unverified claims',
    };
    return (
      sampleMap[key] ||
      sampleMap[key.toLowerCase()] ||
      `Sample ${key.replace(/_/g, ' ')}`
    );
  }, []);

  const handlePopulateSampleDryRunVars = () => {
    const next: Record<string, string> = { ...dryRunVariables };
    dryRunDetectedVars.forEach((key) => {
      next[key] = getDefaultSampleValueForKey(key);
    });
    setDryRunVariables(next);
    addToast(
      dryRunDetectedVars.length > 0
        ? `Populated ${dryRunDetectedVars.length} test variable(s) for Dry Run.`
        : 'No {variables} or {{variables}} detected yet—add custom test key=value variables below.',
      'info'
    );
  };

  const handleAddCustomDryRunVariable = () => {
    const cleanKey = dryRunCustomKey.trim().replace(/\s+/g, '_');
    if (!cleanKey) {
      addToast('Enter a variable key name first.', 'warning');
      return;
    }
    setDryRunVariables((prev) => ({ ...prev, [cleanKey]: dryRunCustomVal }));
    setDryRunCustomKey('');
    setDryRunCustomVal('');
  };

  const handleSendDryRunToBenchmark = () => {
    setDryRunSyncNonce((n) => n + 1);
    setActiveTab('benchmark');
    addToast('Synced Dry Run variables to TemplateBenchmarkSuite.', 'success');
  };

  // Local Browser IndexedDB Edit History & Rollback State
  const [idbEdits, setIdbEdits] = useState<IndexedDbPromptEdit[]>([]);
  const [showIdbRollbackDrawer, setShowIdbRollbackDrawer] = useState<boolean>(false);
  const [idbFilterCurrentTemplate, setIdbFilterCurrentTemplate] = useState<boolean>(false);
  const [idbDiffEditId, setIdbDiffEditId] = useState<string | null>(null);
  const [lastAiReviewGate, setLastAiReviewGate] = useState<ComplianceReviewSummary | null>(null);
  const [allowBlockedOscalOverride, setAllowBlockedOscalOverride] = useState<boolean>(false);
  const idbBaselineInitializedRef = React.useRef<boolean>(false);

  // Automated Live OPA-Rego Validation Hook State (EU-AI-ACT, DORA, GDPR, NIS2, SEC-17A-4, NIST/ISO)
  const [draftCheckJurisdictions, setDraftCheckJurisdictions] = useState<string[]>([
    'EU-AI-ACT',
    'DORA',
  ]);
  const [showRegViolationsPanel, setShowRegViolationsPanel] = useState<boolean>(true);
  const [showRegoInspectorModal, setShowRegoInspectorModal] = useState<boolean>(false);
  const [inspectedRegoFileId, setInspectedRegoFileId] = useState<string | null>(null);
  const [inspectedRegoLine, setInspectedRegoLine] = useState<number | null>(null);

  const activeRegulatoryJurisdictions = React.useMemo(() => {
    const templateJurisdictions = resolvedActiveTemplate?.jurisdictions;
    if (templateJurisdictions && templateJurisdictions.length > 0) {
      return templateJurisdictions;
    }
    return draftCheckJurisdictions;
  }, [resolvedActiveTemplate?.jurisdictions, draftCheckJurisdictions]);

  const regulatoryValidation = useRegulatoryValidation(
    promptText,
    activeRegulatoryJurisdictions,
    280
  );

  React.useEffect(() => {
    localStorage.setItem('omni_pa_jurisdiction_filter', selectedJurisdictionFilter);
  }, [selectedJurisdictionFilter]);

  React.useEffect(() => {
    localStorage.setItem('omni_pa_custom_jurisdictions', JSON.stringify(customJurisdictions));
  }, [customJurisdictions]);

  const handleToggleJurisdictionOnActiveTemplate = (jurisdiction: string) => {
    if (!resolvedActiveTemplate?.id) {
      setDraftCheckJurisdictions((prev) =>
        prev.includes(jurisdiction)
          ? prev.filter((j) => j !== jurisdiction)
          : [...prev, jurisdiction]
      );
      return;
    }
    const existing = resolvedActiveTemplate.jurisdictions || [];
    const updated = existing.includes(jurisdiction)
      ? existing.filter((j) => j !== jurisdiction)
      : [...existing, jurisdiction];
    const nextTemplate = { ...resolvedActiveTemplate, jurisdictions: updated };
    updateTemplate(nextTemplate);
    setActiveTemplateMeta(nextTemplate);
    addToast(
      existing.includes(jurisdiction)
        ? `Removed "${jurisdiction}" from "${resolvedActiveTemplate.name}".`
        : `Tagged "${resolvedActiveTemplate.name}" with "${jurisdiction}".`,
      'info'
    );
  };

  const jsonLdFileInputRef = React.useRef<HTMLInputElement>(null);
  const [autoVersionOnModify, setAutoVersionOnModify] = useState<boolean>(true);
  const editorBaselineRef = React.useRef<string>(BLOG_IDEAS_EXAMPLE_VERSIONS[0].content);
  const [usageEvents, setUsageEvents] = useState<StoredTemplateUsageEvent[]>(() =>
    loadTemplateUsageEvents()
  );
  const [activeTab, setActiveTab] = useState<PromptArchitectTabId>('editor');
  const [showMoreExportTools, setShowMoreExportTools] = useState<boolean>(false);

  const activeWorkspaceGroup = React.useMemo<PromptWorkspaceGroupId>(() => {
    const match = PROMPT_WORKSPACE_GROUPS.find((g) => g.tabs.includes(activeTab));
    return match ? match.id : 'author';
  }, [activeTab]);

  React.useEffect(() => {
    const tplId = searchParams.get('templateId');
    const requestedTab = searchParams.get('tab') as PromptArchitectTabId | null;
    if (tplId) {
      const found = templates.find((t) => t.id === tplId);
      if (found) {
        setActiveTemplateMeta(found);
        if (found.draftContent) {
          editorBaselineRef.current = found.draftContent;
          setPromptText(found.draftContent);
        }
        setActiveTab('editor');
      }
    }
    if (requestedTab && ALL_PA_TAB_IDS.has(requestedTab)) {
      setActiveTab(requestedTab);
      if (requestedTab === 'rag') {
        const sub = searchParams.get('sub');
        if (sub === 'telemetry' || sub === 'docs') {
          setRagSubTab(sub);
        }
      }
    }
  }, [searchParams, templates]);
  const [historySubTab, setHistorySubTab] = useState<'execution' | 'curated'>('execution');
  const [showQuickSaveModal, setShowQuickSaveModal] = useState<boolean>(false);
  const [showClarifyModal, setShowClarifyModal] = useState<boolean>(false);
  const [aiFeedbackGateEnabled, setAiFeedbackGateEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('omni_ai_feedback_gate_enabled');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  React.useEffect(() => {
    try {
      localStorage.setItem('omni_ai_feedback_gate_enabled', String(aiFeedbackGateEnabled));
    } catch {
      // Ignore storage quota errors
    }
  }, [aiFeedbackGateEnabled]);
  const [feedbackGateState, setFeedbackGateState] = useState<{
    action: 'simulate' | 'testbench' | 'manual';
  } | null>(null);
  const [savedRefinedLibrary, setSavedRefinedLibrary] = useState<SavedRefinedPrompt[]>(() =>
    loadSavedRefinedPrompts()
  );
  const [workspaceOscalPreview, setWorkspaceOscalPreview] = useState<{
    templates: Partial<PromptTemplate>[];
    bundle: Awaited<ReturnType<typeof createSignedOscalBundleForTemplates>> | null;
    loading: boolean;
    copied: boolean;
  } | null>(null);
  const [showVoiceModal, setShowVoiceModal] = useState<boolean>(false);
  const [showPipelineExportModal, setShowPipelineExportModal] = useState<boolean>(false);
  const [showSignedZipModal, setShowSignedZipModal] = useState<boolean>(false);
  const [showTemplatePreviewModal, setShowTemplatePreviewModal] = useState<boolean>(false);
  const [quickSaveNote, setQuickSaveNote] = useState<string>('');
  const [ragSubTab, setRagSubTab] = useState<'docs' | 'telemetry'>('docs');
  const [ragStressPatch, setRagStressPatch] = useState<Partial<RAGHealthMetrics> | null>(null);
  const [ragStressSummary, setRagStressSummary] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<{ personaId: string; output: string }[]>([]);

  // Branching & Experimental Sandbox State
  const [branches, setBranches] = useState<PromptBranch[]>(() => {
    const saved = localStorage.getItem('omni_prompt_branches');
    return saved ? JSON.parse(saved) : DEFAULT_BRANCHES;
  });

  const [currentBranch, setCurrentBranch] = useState<string>(() => {
    return localStorage.getItem('omni_prompt_current_branch') || 'main';
  });

  const [branchDrafts, setBranchDrafts] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem('omni_prompt_branch_drafts');
    return saved ? JSON.parse(saved) : {};
  });

  const [isBranchDropdownOpen, setIsBranchDropdownOpen] = useState(false);
  const [showNewBranchModal, setShowNewBranchModal] = useState(false);
  const [newBranchName, setNewBranchName] = useState('');
  const [newBranchDesc, setNewBranchDesc] = useState('');
  const [showMergeModal, setShowMergeModal] = useState(false);

  React.useEffect(() => {
    localStorage.setItem('omni_prompt_branches', JSON.stringify(branches));
  }, [branches]);

  React.useEffect(() => {
    localStorage.setItem('omni_prompt_current_branch', currentBranch);
  }, [currentBranch]);

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem('omni_prompt_branch_drafts', JSON.stringify(branchDrafts));
      } catch {
        // Ignore quota errors in restricted preview sessions
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [branchDrafts]);

  const handleSwitchBranch = (targetBranch: string) => {
    if (targetBranch === currentBranch) {
      setIsBranchDropdownOpen(false);
      return;
    }
    // Save current branch draft
    const updatedDrafts = { ...branchDrafts, [currentBranch]: promptText };
    setBranchDrafts(updatedDrafts);

    // Switch to target branch draft if present, else fallback to current text
    const targetContent = updatedDrafts[targetBranch] !== undefined ? updatedDrafts[targetBranch] : promptText;
    setCurrentBranch(targetBranch);
    setPromptText(targetContent);
    setIsBranchDropdownOpen(false);

    if (targetBranch === 'main') {
      addToast('Switched to master production branch. Production baseline loaded.', 'info');
    } else {
      addToast(`Switched to experimental branch "${targetBranch}". Production master is protected.`, 'success');
    }
  };

  const handleCreateBranch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newBranchName.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-');
    if (!cleanName) {
      addToast('Please provide a valid branch name.', 'warning');
      return;
    }
    if (branches.some((b) => b.name.toLowerCase() === cleanName)) {
      addToast(`Branch "${cleanName}" already exists.`, 'warning');
      return;
    }

    const newBranch: PromptBranch = {
      name: cleanName,
      description: newBranchDesc.trim() || 'Experimental variation branch',
      createdAt: Date.now(),
      baseCommitHash: versions[0]?.commitHash || 'init001',
    };

    const updatedBranches = [...branches, newBranch];
    setBranches(updatedBranches);

    const updatedDrafts = { ...branchDrafts, [currentBranch]: promptText, [cleanName]: promptText };
    setBranchDrafts(updatedDrafts);

    setCurrentBranch(cleanName);
    setNewBranchName('');
    setNewBranchDesc('');
    setShowNewBranchModal(false);
    setIsBranchDropdownOpen(false);

    addToast(`Created and switched to experimental branch "${cleanName}". Master production is protected!`, 'success');
  };

  const handleMergeToMain = () => {
    if (currentBranch === 'main') return;

    const safety = evaluatePromptSafety(promptText);
    if (safety.safetyScore < 70) {
      addToast(
        `Cannot merge to main: Safety score (${safety.safetyScore}/100) is below production threshold (70/100). Remediate issues first.`,
        'error'
      );
      return;
    }

    const updatedDrafts = { ...branchDrafts, [currentBranch]: promptText, main: promptText };
    setBranchDrafts(updatedDrafts);

    const mergeCommit: PromptVersion = {
      id: `v_${Date.now()}`,
      content: promptText,
      timestamp: Date.now(),
      description: `Merged experimental branch "${currentBranch}" into production master`,
      safetyTier: safety.safetyScore >= 85 ? 'Tier-1-Strict' : 'Tier-2-Caution',
      businessUnit: 'BU-ENTERPRISE-PROD',
      modelCompatibility: 'Universal-Frontier',
      safetyScore: safety.safetyScore,
      ragContextFiles: linkedRAGDocIds,
      branch: 'main',
      commitHash: deterministicShortCommitHash(`merge:${currentBranch}:${Date.now()}:${promptText.length}`),
      author: 'Lead Prompt Architect',
    };

    setVersions([mergeCommit, ...versions]);
    if (resolvedActiveTemplate?.id) {
      const existingTplVersions = resolvedActiveTemplate.versions || [];
      updateTemplate({
        ...resolvedActiveTemplate,
        draftContent: promptText,
        versions: [mergeCommit, ...existingTplVersions].slice(0, 30),
      });
    }
    setCurrentBranch('main');
    setShowMergeModal(false);

    void recordGovernanceAuditEvent({
      eventType: 'BRANCH_MERGED',
      actor: activePersona?.name || 'Lead Prompt Architect',
      targetId: mergeCommit.id,
      targetName: resolvedActiveTemplate?.name || 'Production Master Prompt',
      jurisdictions: resolvedActiveTemplate?.jurisdictions || ['SEC-17A-4', 'EU-AI-ACT'],
      summary: `Merged experimental branch "${currentBranch}" into protected "main" baseline (safety score ${safety.safetyScore}/100).`,
      metadata: { commitHash: mergeCommit.commitHash || '', safetyScore: safety.safetyScore },
    });

    addToast(`Successfully merged "${currentBranch}" into production master baseline! Snapshot committed.`, 'success');
  };

  // RAG Context State
  const [isRAGEnabled, setIsRAGEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('omni_rag_enabled');
    return saved !== null ? JSON.parse(saved) : true;
  });

  const [linkedRAGDocIds, setLinkedRAGDocIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('omni_rag_linked_doc_ids');
    return saved ? JSON.parse(saved) : ['nist-ai-rmf-2026-ci', 'opa-rego-zerotrust-v4'];
  });

  const [showRAGModal, setShowRAGModal] = useState<boolean>(false);

  React.useEffect(() => {
    localStorage.setItem('omni_rag_enabled', JSON.stringify(isRAGEnabled));
  }, [isRAGEnabled]);

  React.useEffect(() => {
    localStorage.setItem('omni_rag_linked_doc_ids', JSON.stringify(linkedRAGDocIds));
  }, [linkedRAGDocIds]);

  const [versions, setVersions] = useState<PromptVersion[]>(() => {
    const saved = localStorage.getItem('omni_prompt_versions');
    if (saved) {
      try {
        const parsed: PromptVersion[] = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {
        // fallback to default seeded versions
      }
    }
    return [
      ...BLOG_IDEAS_EXAMPLE_VERSIONS,
      {
        id: 'v_init_1',
        content: `# Role: Financial Market Strategy Specialist\nProduce an actionable market impact report on: {{topic}}\n\n### Negative Constraints\n- DO NOT hallucinate trading data or regulatory metrics.\n- AVOID speculative ungrounded leverage figures.\n\n### Underlying Assumptions\n- The operating framework assumes strict SEC & ESMA risk standards.`,
        timestamp: Date.now() - 3600000 * 48,
        description: 'v1.0 Production Baseline',
        safetyTier: 'Tier-1-Strict',
        businessUnit: 'BU-FIN-HFT',
        modelCompatibility: 'Gemini-2.0-Flash',
        safetyScore: 92,
        branch: 'main',
        commitHash: 'f1n1000',
        ragContextFiles: ['opa-rego-zerotrust-v4'],
      },
      {
        id: 'v_init_0',
        content: `Analyze market trends for {{topic}}. Make sure it sounds confident and actionable. Do not worry about conservative risk bounds.`,
        timestamp: Date.now() - 3600000 * 96,
        description: 'v0.9 Alpha Draft',
        safetyTier: 'Tier-2-Caution',
        businessUnit: 'BU-FIN-HFT',
        modelCompatibility: 'Gemini-2.0-Flash',
        safetyScore: 58,
        branch: 'main',
        commitHash: 'f1n0900',
        ragContextFiles: [],
      },
    ];
  });

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem('omni_prompt_versions', JSON.stringify(versions));
      } catch {
        // Ignore quota errors in restricted preview sessions
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [versions]);

  // Preserve previous prompt text automatically when modifying or replacing an existing prompt
  const savePreviousVersionSnapshot = React.useCallback(
    (previousContent: string, reason: string) => {
      const trimmedPrev = previousContent.trim();
      if (!trimmedPrev) return;
      const safety = evaluatePromptSafety(previousContent);
      const score = Math.round(safety.safetyScore);
      const nowMs = Date.now();
      const hash = deterministicShortCommitHash(`prev:${nowMs}:${trimmedPrev.slice(0, 64)}:${reason}`);
      const archived: PromptVersion = {
        id: `v_prev_${nowMs}_${hash}`,
        content: previousContent,
        timestamp: nowMs,
        description: `Previous Version (${reason})`,
        safetyTier: safety.riskTier === 'SAFE' ? 'Tier-1-Strict' : 'Tier-2-Caution',
        businessUnit: resolvedActiveTemplate?.businessUnit || 'Engineering',
        modelCompatibility: resolvedActiveTemplate?.modelCompatibility || 'Gemini-2.5-Flash',
        safetyScore: score,
        branch: currentBranch,
        commitHash: hash,
        parentCommitHash: versions[0]?.commitHash,
        author: activePersona?.name || 'Prompt Architect (Auto-Archive)',
        refinementNote: `Automatically saved prior revision before modification (${reason}).`,
      };

      setVersions((prev) => {
        if (prev.length > 0 && prev[0].content.trim() === trimmedPrev) {
          return prev;
        }
        return [archived, ...prev];
      });

      if (resolvedActiveTemplate?.id) {
        const existingTplVersions = resolvedActiveTemplate.versions || [];
        if (!existingTplVersions[0] || existingTplVersions[0].content.trim() !== trimmedPrev) {
          updateTemplate({
            ...resolvedActiveTemplate,
            versions: [archived, ...existingTplVersions].slice(0, 30),
          });
        }
      }
    },
    [currentBranch, activePersona?.name, versions, resolvedActiveTemplate, updateTemplate]
  );

  const applyPromptWithBackup = React.useCallback(
    (nextContent: string, reason: string) => {
      if (autoVersionOnModify && promptText.trim() && promptText.trim() !== nextContent.trim()) {
        savePreviousVersionSnapshot(promptText, reason);
      }
      editorBaselineRef.current = nextContent;
      setPromptText(nextContent);
    },
    [autoVersionOnModify, promptText, savePreviousVersionSnapshot]
  );

  const handleRenameVersion = React.useCallback(
    (versionId: string, newLabel: string) => {
      const cleanLabel = newLabel.trim();
      if (!cleanLabel) return;
      setVersions((prev) =>
        prev.map((v) => (v.id === versionId ? { ...v, description: cleanLabel } : v))
      );
      logComplianceInteraction({
        page: 'PromptArchitect',
        action: 'VERSION_RENAMED',
        target: versionId,
        actor: activePersona?.name || 'Lead Prompt Architect',
        details: `Relabeled prompt iteration to "${cleanLabel}".`,
      });
      addToast(`Updated version label to "${cleanLabel}".`, 'success');
    },
    [activePersona?.name, addToast]
  );

  const applyPersonaRefinementToPrompt = React.useCallback(
    (persona: Persona) => {
      const { revisedPrompt, hasChanges } = buildAutomatedPromptRevision(promptText, persona);
      if (!hasChanges) {
        addToast(`Prompt is already aligned with "${persona.name}" perspective, constraints, and vocabulary.`, 'info');
        return;
      }
      applyPromptWithBackup(revisedPrompt, `refined with persona "${persona.name}"`);
      addToast(
        `Refined prompt using "${persona.name}" perspective, constraints, and domain vocabulary.`,
        'success'
      );
    },
    [promptText, applyPromptWithBackup, addToast]
  );

  const handleOpenVisualDiffFromRefiner = React.useCallback(
    (leftText: string, rightText: string) => {
      const nowMs = Date.now();
      const leftId = `v_refdiff_left_${nowMs}`;
      const rightId = `v_refdiff_right_${nowMs}`;
      const leftVer: PromptVersion = {
        id: leftId,
        content: leftText,
        timestamp: nowMs - 1000,
        description: 'Refinement Snapshot (Before)',
        safetyTier: 'Tier-2-Caution',
        businessUnit: resolvedActiveTemplate?.businessUnit || 'Governance',
        modelCompatibility: 'Gemini-2.5-Flash',
        safetyScore: Math.round(evaluatePromptSafety(leftText).safetyScore),
        branch: currentBranch,
        commitHash: deterministicShortCommitHash(`refL:${nowMs}:${leftText.slice(0, 32)}`),
        author: activePersona?.name || 'PCTO Refiner',
      };
      const rightVer: PromptVersion = {
        id: rightId,
        content: rightText,
        timestamp: nowMs,
        description: 'Refinement Snapshot (After)',
        safetyTier: 'Tier-1-Strict',
        businessUnit: resolvedActiveTemplate?.businessUnit || 'Governance',
        modelCompatibility: 'Gemini-2.5-Flash',
        safetyScore: Math.round(evaluatePromptSafety(rightText).safetyScore),
        branch: currentBranch,
        commitHash: deterministicShortCommitHash(`refR:${nowMs}:${rightText.slice(0, 32)}`),
        author: activePersona?.name || 'PCTO Refiner',
      };
      setVersions((prev) => [rightVer, leftVer, ...prev]);
      setDiffPairIds({ originalId: leftId, modifiedId: rightId });
      setActiveTab('diff');
      addToast('Opened side-by-side comparison in Visual Diff tab.', 'info');
    },
    [resolvedActiveTemplate?.businessUnit, currentBranch, activePersona?.name, addToast]
  );

  const handlePromoteRefinedToTemplates = React.useCallback(
    (item: SavedRefinedPrompt) => {
      const nowMs = Date.now();
      const verId = `v_refined_${nowMs}`;
      const newTpl: Partial<PromptTemplate> = {
        id: `tpl_refined_${nowMs}`,
        name: item.title,
        category: 'AI Governance & Safety',
        description: item.intendedUseCase,
        tags: item.tags,
        safetyTier: item.safetyScore >= 85 ? 'Tier-1-Strict' : 'Tier-2-Caution',
        businessUnit: resolvedActiveTemplate?.businessUnit || 'AI Governance',
        modelCompatibility: 'Gemini-4-Hydrogen',
        draftContent: item.promptText,
        currentVersionId: verId,
        jurisdictions: ['EU-AI-ACT', 'DORA', 'SEC-17A-4'],
        versions: [
          {
            id: verId,
            content: item.promptText,
            timestamp: nowMs,
            description: `Promoted from Refined Prompt Library (${item.sourceMode})`,
            safetyScore: item.safetyScore,
            tags: item.tags,
            author: activePersona?.name || 'Lead Prompt Architect',
            branch: currentBranch,
            commitHash: deterministicShortCommitHash(`prom:${nowMs}:${item.title}`),
          },
        ],
      };
      addTemplate(newTpl);
      addToast(
        `Promoted "${item.title}" to Governance Template Library (SEC 17a-4 audit event recorded).`,
        'success'
      );
    },
    [addTemplate, addToast, activePersona?.name, currentBranch, resolvedActiveTemplate?.businessUnit]
  );

  const handleSaveRefinedLibraryItem = React.useCallback(
    (entry: Omit<SavedRefinedPrompt, 'id' | 'createdAtUTC' | 'updatedAtUTC'>) => {
      const nowUtc = formatCurrentUtcTimestamp();
      const nextItem: SavedRefinedPrompt = {
        ...entry,
        id: `ref_lib_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        createdAtUTC: nowUtc,
        updatedAtUTC: nowUtc,
      };
      setSavedRefinedLibrary((prev) => {
        const updated = [nextItem, ...prev];
        persistSavedRefinedPrompts(updated);
        return updated;
      });
      logComplianceInteraction({
        page: 'PromptArchitect',
        action: 'REFINED_PROMPT_SAVED',
        target: nextItem.title,
        actor: activePersona?.name || 'Lead Prompt Architect',
        details: `Saved template "${nextItem.title}" (${nextItem.category || 'Uncategorized'}) with tags [${nextItem.tags.join(', ')}].`,
      });
    },
    [activePersona?.name]
  );

  const handleDeleteRefinedLibraryItem = React.useCallback((id: string) => {
    setSavedRefinedLibrary((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      persistSavedRefinedPrompts(updated);
      return updated;
    });
  }, []);

  const handleUpdateRefinedLibraryTags = React.useCallback((id: string, nextTags: string[]) => {
    const nowUtc = formatCurrentUtcTimestamp();
    setSavedRefinedLibrary((prev) => {
      const updated = prev.map((item) =>
        item.id === id ? { ...item, tags: nextTags, updatedAtUTC: nowUtc } : item
      );
      persistSavedRefinedPrompts(updated);
      return updated;
    });
  }, []);

  const handleUpdateRefinedLibraryCategory = React.useCallback((id: string, nextCategory: string) => {
    const nowUtc = formatCurrentUtcTimestamp();
    setSavedRefinedLibrary((prev) => {
      const updated = prev.map((item) =>
        item.id === id ? { ...item, category: nextCategory, updatedAtUTC: nowUtc } : item
      );
      persistSavedRefinedPrompts(updated);
      return updated;
    });
  }, []);

  const handleLoadBlogIdeasExample = React.useCallback(() => {
    setVersions((prev) => {
      const nonExample = prev.filter((v) => !v.id.startsWith('v_blog_'));
      return [...BLOG_IDEAS_EXAMPLE_VERSIONS, ...nonExample];
    });
    const latestBlogPrompt = BLOG_IDEAS_EXAMPLE_VERSIONS[0].content;
    editorBaselineRef.current = latestBlogPrompt;
    setPromptText(latestBlogPrompt);
    addToast(
      'Loaded Blog Post Ideas versioning example (v1.0 -> v2.0 -> v3.0). Edit the prompt or restore an older iteration from VersionHistory.',
      'success'
    );
  }, [addToast]);

  const handleQuickSaveVersion = (note?: string) => {
    if (!promptText.trim()) {
      addToast('Cannot save empty prompt as a version.', 'warning');
      return;
    }
    const safety = evaluatePromptSafety(promptText);
    const score = Math.round(safety.safetyScore);
    const nowMs = Date.now();
    const noteContent = (note !== undefined ? note : quickSaveNote).trim();
    const hash = deterministicShortCommitHash(`commit:${nowMs}:${currentBranch}:${promptText.slice(0, 64)}:${noteContent}`);

    const newVer: PromptVersion = {
      id: `v_${nowMs}_${hash}`,
      content: promptText,
      timestamp: nowMs,
      description: noteContent || `Snapshot (${new Date(nowMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`,
      safetyTier: safety.riskTier === 'SAFE' ? 'Tier-1-Strict' : 'Tier-2-Caution',
      businessUnit: resolvedActiveTemplate?.businessUnit || 'Engineering',
      modelCompatibility: resolvedActiveTemplate?.modelCompatibility || 'Gemini-2.0-Flash',
      safetyScore: score,
      branch: currentBranch,
      commitHash: hash,
      parentCommitHash: versions[0]?.commitHash,
      author: activePersona?.name || 'Lead Prompt Architect',
      refinementNote: noteContent || 'Periodic system prompt iteration',
      responseConsistencyScore: Math.min(98, 62 + versions.length * 7),
      driftPercentage: Math.min(50, versions.length * 5),
    };

    setVersions((prev) => [newVer, ...prev]);
    if (resolvedActiveTemplate?.id) {
      const existingTplVersions = resolvedActiveTemplate.versions || [];
      updateTemplate({
        ...resolvedActiveTemplate,
        draftContent: promptText,
        versions: [newVer, ...existingTplVersions].slice(0, 30),
      });
    }
    addHistoryRecord({
      id: `hist_${nowMs}`,
      templateName: resolvedActiveTemplate?.name ? `${resolvedActiveTemplate.name} · ${newVer.description}` : newVer.description,
      promptContent: promptText,
      variables: {},
      result: `[Version Snapshot Saved] Branch: ${currentBranch} · Safety Score: ${score}/100`,
      timestamp: nowMs,
      personaId: activePersonaId || undefined,
      personaName: activePersona?.name,
      riskScore: score,
    });
    setQuickSaveNote('');
    setShowQuickSaveModal(false);

    void recordGovernanceAuditEvent({
      eventType: 'VERSION_COMMITTED',
      actor: activePersona?.name || 'Lead Prompt Architect',
      targetId: newVer.id,
      targetName: resolvedActiveTemplate?.name || newVer.description,
      jurisdictions: resolvedActiveTemplate?.jurisdictions || ['SEC-17A-4'],
      summary: `Committed prompt iteration [${hash}] on branch "${currentBranch}": ${newVer.description} (Safety ${score}/100).`,
      metadata: { commitHash: hash, branch: currentBranch, safetyScore: score },
    });
    logComplianceInteraction({
      page: 'PromptArchitect',
      action: 'VERSION_SAVED',
      target: resolvedActiveTemplate?.name || newVer.description,
      actor: activePersona?.name || 'Lead Prompt Architect',
      details: `Saved version [${hash}] on branch "${currentBranch}" (Safety ${score}/100).`,
    });

    addToast(`Saved prompt version [${hash}] ("${newVer.description}") with timestamp.`, 'success');
  };

  const handleToggleLinkRAGDoc = (docId: string) => {
    setLinkedRAGDocIds((prev) =>
      prev.includes(docId) ? prev.filter((id) => id !== docId) : [...prev, docId]
    );
  };

  const handleInjectRAGToPrompt = (formattedContext: string) => {
    setPromptText((prev) => (prev ? prev.trim() + '\n\n' + formattedContext : formattedContext));
    addToast('Attached RAG Governance Context injected into prompt template.', 'success');
  };

  const ragContextSnippet = React.useMemo(() => {
    if (!isRAGEnabled) return '';
    const stored = localStorage.getItem('omni_rag_docs');
    const allDocs = stored ? JSON.parse(stored) : DEFAULT_RAG_DOCUMENTS;
    const linked = allDocs.filter((d: any) => linkedRAGDocIds.includes(d.id));
    if (linked.length === 0) return '';
    return [
      `### Attached RAG Governance & Regulatory Context`,
      ...linked.map(
        (doc: any) =>
          `#### [${doc.category}] ${doc.name} (SHA-256: ${doc.sha256Hash?.slice(0, 10)}...)\n${doc.contentSnippet?.trim()}`
      ),
    ].join('\n\n');
  }, [isRAGEnabled, linkedRAGDocIds]);

  const [qualityScore, setQualityScore] = useState(100);
  const [showBatchOverlay, setShowBatchOverlay] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'Saved' | 'Saving...' | 'Error'>('Saved');

  // Inline Line Annotations State
  const [inlineAnnotations, setInlineAnnotations] = useState<InlineAnnotation[]>(() => {
    const saved = localStorage.getItem('omni_prompt_inline_annotations');
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: 'ann_init_1',
            lineNumber: 1,
            authorName: 'Lead AI Engineer',
            authorRole: 'Prompt Architecture',
            text: 'Explicit system persona definition ensures low entropy gating in Gemini 2.0 Flash.',
            timestamp: Date.now() - 3600000 * 12,
            status: 'resolved',
            category: 'Security',
            replies: [
              {
                id: 'rep_init_1',
                authorName: 'DevSecOps Auditor',
                text: 'Confirmed. Aligns with NIST AI RMF GOVERN 1.2 specifications.',
                timestamp: Date.now() - 3600000 * 8,
              },
            ],
          },
          {
            id: 'ann_init_2',
            lineNumber: 4,
            authorName: 'Risk Analyst',
            authorRole: 'Model Risk Management',
            text: 'Negative constraint prohibiting hallucinated trading data is mandatory under SR 11-7.',
            timestamp: Date.now() - 3600000 * 4,
            status: 'open',
            category: 'Constraint',
            replies: [],
          },
        ];
  });

  const [activeAnnotationLine, setActiveAnnotationLine] = useState<number | null>(null);
  const [activeReviewer, setActiveReviewer] = useState<string>('Lead Governance Engineer');

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem('omni_prompt_inline_annotations', JSON.stringify(inlineAnnotations));
      } catch {
        // Ignore quota errors in restricted preview sessions
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [inlineAnnotations]);

  const flaggedLineMap = React.useMemo<Record<number, LineRegoViolationHint[]>>(() => {
    const map: Record<number, LineRegoViolationHint[]> = {};
    regulatoryValidation.violations.forEach((v) => {
      const targetLines = v.promptLineNumbers && v.promptLineNumbers.length > 0 ? v.promptLineNumbers : [1];
      targetLines.forEach((lineNum) => {
        if (!map[lineNum]) map[lineNum] = [];
        map[lineNum].push({
          id: v.id,
          severity: v.severity,
          title: v.title,
          regoFile: v.regoFile,
          regoLineNumber: v.regoLineNumber,
        });
      });
    });
    return map;
  }, [regulatoryValidation.violations]);

  const activeTemplateMetricSummary = React.useMemo(() => {
    const all = buildTemplateMetrics(
      templates,
      history,
      loadBenchmarkRunHistory(),
      usageEvents
    );
    return (
      all.find((m) => m.templateId === resolvedActiveTemplate?.id) ||
      all[0] ||
      null
    );
  }, [templates, history, usageEvents, resolvedActiveTemplate?.id]);

  const visibleInlineAnnotations = React.useMemo(() => {
    const activeId = resolvedActiveTemplate?.id;
    if (!activeId) return inlineAnnotations;
    return inlineAnnotations.filter(
      (a) => !a.templateId || a.templateId === activeId
    );
  }, [inlineAnnotations, resolvedActiveTemplate?.id]);

  const handleAddAnnotation = (
    lineNumber: number,
    text: string,
    category: InlineAnnotation['category'],
    authorName: string
  ) => {
    const targetId = resolvedActiveTemplate?.id || 'custom_draft';
    const targetName = resolvedActiveTemplate?.name || 'Active Prompt Draft';
    const newAnn: InlineAnnotation = {
      id: `ann_${Date.now()}`,
      templateId: targetId,
      templateName: targetName,
      lineNumber,
      authorName,
      authorRole: 'Governance Reviewer',
      text,
      timestamp: Date.now(),
      status: 'open',
      category,
      replies: [],
    };
    setInlineAnnotations((prev) => [newAnn, ...prev]);
    void recordGovernanceAuditEvent({
      eventType: 'VOICE_REVIEW_ATTACHED',
      actor: authorName,
      targetId,
      targetName,
      jurisdictions: resolvedActiveTemplate?.jurisdictions || activeRegulatoryJurisdictions,
      summary: `Line ${lineNumber} peer-review annotation (${category}): ${text.slice(0, 96)}`,
    });
    addToast(`Annotation added to Line ${lineNumber} (${targetName}).`, 'success');
  };

  const handleAddReply = (annotationId: string, text: string, authorName: string) => {
    const targetAnn = inlineAnnotations.find((a) => a.id === annotationId);
    setInlineAnnotations((prev) =>
      prev.map((ann) => {
        if (ann.id !== annotationId) return ann;
        const replies = ann.replies || [];
        return {
          ...ann,
          replies: [
            ...replies,
            {
              id: `rep_${Date.now()}`,
              authorName,
              text,
              timestamp: Date.now(),
            },
          ],
        };
      })
    );
    void recordGovernanceAuditEvent({
      eventType: 'VOICE_REVIEW_ATTACHED',
      actor: authorName,
      targetId: targetAnn?.templateId || resolvedActiveTemplate?.id || 'custom_draft',
      targetName: targetAnn?.templateName || resolvedActiveTemplate?.name || 'Active Prompt Draft',
      jurisdictions: resolvedActiveTemplate?.jurisdictions || activeRegulatoryJurisdictions,
      summary: `Peer-review reply on Line ${targetAnn?.lineNumber ?? '?'}: ${text.slice(0, 96)}`,
    });
    addToast('Peer review reply posted & audited.', 'info');
  };

  const handleToggleResolveAnnotation = (id: string) => {
    const target = inlineAnnotations.find((a) => a.id === id);
    const nextStatus = target?.status === 'open' ? 'resolved' : 'open';
    setInlineAnnotations((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: a.status === 'open' ? 'resolved' : 'open' } : a))
    );
    if (target) {
      void recordGovernanceAuditEvent({
        eventType: 'VOICE_REVIEW_ATTACHED',
        actor: activeReviewer,
        targetId: target.templateId || resolvedActiveTemplate?.id || 'custom_draft',
        targetName: target.templateName || resolvedActiveTemplate?.name || 'Active Prompt Draft',
        jurisdictions: resolvedActiveTemplate?.jurisdictions || activeRegulatoryJurisdictions,
        summary: `Line ${target.lineNumber} annotation marked ${nextStatus.toUpperCase()} by ${activeReviewer}.`,
      });
    }
  };

  const handleDeleteAnnotation = (id: string) => {
    setInlineAnnotations((prev) => prev.filter((a) => a.id !== id));
    addToast('Annotation deleted.', 'info');
  };

  const handleExportAnnotationAudit = (format: 'markdown' | 'json') => {
    const templateId = resolvedActiveTemplate?.id || 'custom_draft';
    const templateName = resolvedActiveTemplate?.name || 'Active Prompt Draft';
    const lines = promptText.split('\n');
    const timestampUTC = new Date().toISOString();
    const openCount = visibleInlineAnnotations.filter((a) => a.status === 'open').length;
    const resolvedCount = visibleInlineAnnotations.filter((a) => a.status === 'resolved').length;

    let contentStr = '';
    let mimeType = 'text/plain;charset=utf-8';
    let ext = 'md';

    if (format === 'json') {
      mimeType = 'application/json;charset=utf-8';
      ext = 'json';
      contentStr = JSON.stringify(
        {
          auditSchema: 'GIEN-PEER-REVIEW-AUDIT-1.0',
          generatedAtUTC: timestampUTC,
          templateId,
          templateName,
          jurisdictions: activeRegulatoryJurisdictions,
          opaRegoValidation: {
            status: regulatoryValidation.status,
            complianceScore: regulatoryValidation.complianceScore,
            evaluatedFiles: regulatoryValidation.evaluatedRegoFiles.map((f) => ({
              filePath: f.filePath,
              packageName: f.packageName,
              digest: f.digest,
              status: f.status,
              violationCount: f.violationCount,
            })),
            violations: regulatoryValidation.violations.map((v) => ({
              id: v.id,
              jurisdiction: v.jurisdiction,
              article: v.article,
              severity: v.severity,
              regoFile: v.regoFile,
              regoLineNumber: v.regoLineNumber,
              promptLineNumbers: v.promptLineNumbers,
            })),
          },
          summary: {
            totalAnnotations: visibleInlineAnnotations.length,
            openCount,
            resolvedCount,
            signOffReady: openCount === 0 && regulatoryValidation.violations.length === 0,
          },
          annotations: visibleInlineAnnotations.map((ann) => ({
            ...ann,
            lineSnippet: lines[ann.lineNumber - 1] ?? '',
          })),
        },
        null,
        2
      );
    } else {
      const mdLines: string[] = [
        `# Peer-Review & OPA-Rego Governance Audit Dossier`,
        ``,
        `- **Template:** ${templateName} (\`${templateId}\`)`,
        `- **Generated (UTC):** ${timestampUTC}`,
        `- **Exported By:** ${activeReviewer}`,
        `- **Active Jurisdictions:** ${activeRegulatoryJurisdictions.join(', ')}`,
        `- **OPA-Rego Status:** ${regulatoryValidation.status} (${regulatoryValidation.complianceScore}% across ${regulatoryValidation.evaluatedRegoFiles.length} \`.rego\` policy files)`,
        `- **Annotation Sign-Off:** ${openCount} Open / ${resolvedCount} Resolved (${visibleInlineAnnotations.length} Total)`,
        ``,
        `## Line-by-Line Peer Review Annotations`,
        ``,
      ];
      if (visibleInlineAnnotations.length === 0) {
        mdLines.push(`_No line annotations recorded for this template._`);
      } else {
        visibleInlineAnnotations.forEach((ann) => {
          const snippet = (lines[ann.lineNumber - 1] || '').trim() || '<empty line>';
          mdLines.push(
            `### Line ${ann.lineNumber} — [${ann.category}] (${ann.status.toUpperCase()})`,
            `- **Author:** ${ann.authorName} (${new Date(ann.timestamp).toISOString()})`,
            `- **Prompt Line:** \`${snippet}\``,
            `- **Comment:** ${ann.text}`
          );
          if (ann.replies && ann.replies.length > 0) {
            mdLines.push(`- **Thread Replies:**`);
            ann.replies.forEach((rep) => {
              mdLines.push(`  - **${rep.authorName}** (${new Date(rep.timestamp).toISOString()}): ${rep.text}`);
            });
          }
          mdLines.push(``);
        });
      }
      contentStr = mdLines.join('\n');
    }

    const blob = new Blob([contentStr], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `peer-review-audit-${templateId}-${Date.now()}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    void recordGovernanceAuditEvent({
      eventType: 'VOICE_REVIEW_ATTACHED',
      actor: activeReviewer,
      targetId: templateId,
      targetName: templateName,
      jurisdictions: activeRegulatoryJurisdictions,
      summary: `Exported ${format.toUpperCase()} peer-review audit dossier (${openCount} open, ${resolvedCount} resolved).`,
    });
    addToast(`Exported peer-review audit documentation (.${ext}).`, 'success');
  };

  // Hydrate IndexedDB local prompt edit history on mount
  React.useEffect(() => {
    let mounted = true;
    void (async () => {
      const loaded = await listPromptEditsFromIndexedDb(80);
      if (!mounted) return;
      if (loaded.length === 0 && promptText.trim()) {
        const seeded = await recordPromptEditToIndexedDb({
          templateId: resolvedActiveTemplate?.id || 'custom_draft',
          templateName: resolvedActiveTemplate?.name || 'Active Prompt Draft',
          branch: currentBranch,
          content: promptText,
          safetyScore: evaluatePromptSafety(promptText).safetyScore,
          editReason: 'Initial IndexedDB baseline snapshot',
        });
        if (mounted && seeded) {
          setIdbEdits([seeded]);
          idbBaselineInitializedRef.current = true;
          return;
        }
      }
      setIdbEdits(loaded);
      idbBaselineInitializedRef.current = true;
    })();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-save, automatic previous-version capture, and IndexedDB edit persistence
  React.useEffect(() => {
    if (!promptText) return;
    setSaveStatus('Saving...');
    const timer = setTimeout(() => {
      const baseline = editorBaselineRef.current;
      if (
        autoVersionOnModify &&
        baseline.trim() &&
        baseline.trim() !== promptText.trim() &&
        Math.abs(promptText.length - baseline.length) >= 12
      ) {
        savePreviousVersionSnapshot(baseline, 'Auto-saved before edit');
        editorBaselineRef.current = promptText;
        addToast('Previous prompt version automatically archived prior to modification.', 'info');
      }

      if (idbBaselineInitializedRef.current) {
        void recordPromptEditToIndexedDb({
          templateId: resolvedActiveTemplate?.id || 'custom_draft',
          templateName: resolvedActiveTemplate?.name || 'Active Prompt Draft',
          branch: currentBranch,
          content: promptText,
          safetyScore: evaluatePromptSafety(promptText).safetyScore,
          editReason: 'IndexedDB live edit capture',
        }).then((savedRecord) => {
          if (savedRecord) {
            void listPromptEditsFromIndexedDb(80).then((items) => setIdbEdits(items));
            window.dispatchEvent(
              new CustomEvent('gien:sync-activity', { detail: { source: 'IndexedDB Prompt Edit' } })
            );
          }
        });
      }

      setSaveStatus('Saved');
    }, 1000);
    return () => clearTimeout(timer);
  }, [
    promptText,
    autoVersionOnModify,
    savePreviousVersionSnapshot,
    addToast,
    resolvedActiveTemplate?.id,
    resolvedActiveTemplate?.name,
    currentBranch,
  ]);

  const handleRollbackToIdbEdit = React.useCallback(
    async (edit: IndexedDbPromptEdit) => {
      if (promptText.trim() && promptText.trim() !== edit.content.trim()) {
        await recordPromptEditToIndexedDb({
          templateId: resolvedActiveTemplate?.id || 'custom_draft',
          templateName: resolvedActiveTemplate?.name || 'Active Prompt Draft',
          branch: currentBranch,
          content: promptText,
          safetyScore: evaluatePromptSafety(promptText).safetyScore,
          editReason: 'Pre-rollback checkpoint',
        });
        savePreviousVersionSnapshot(promptText, 'Pre-IndexedDB rollback backup');
      }
      editorBaselineRef.current = edit.content;
      setPromptText(edit.content);
      const refreshed = await listPromptEditsFromIndexedDb(80);
      setIdbEdits(refreshed);
      window.dispatchEvent(
        new CustomEvent('gien:sync-activity', { detail: { source: 'IndexedDB Rollback' } })
      );
      void recordGovernanceAuditEvent({
        eventType: 'TEMPLATE_MODIFIED',
        actor: activePersona?.name || 'Lead Prompt Architect',
        targetId: edit.id,
        targetName: edit.templateName,
        jurisdictions: activeRegulatoryJurisdictions,
        summary: `Rolled back prompt editor state via local IndexedDB snapshot from ${new Date(
          edit.timestamp
        ).toLocaleTimeString()}.`,
        metadata: { indexedDbId: edit.id, branch: edit.branch, safetyScore: edit.safetyScore },
      });
      addToast(
        `Rolled back editor to IndexedDB edit from ${new Date(edit.timestamp).toLocaleTimeString()}.`,
        'success'
      );
    },
    [
      promptText,
      resolvedActiveTemplate?.id,
      resolvedActiveTemplate?.name,
      currentBranch,
      savePreviousVersionSnapshot,
      recordGovernanceAuditEvent,
      activePersona?.name,
      activeRegulatoryJurisdictions,
      addToast,
    ]
  );

  const latestDistinctIdbEdit = React.useMemo(
    () => idbEdits.find((e) => e.content.trim() !== promptText.trim()) || null,
    [idbEdits, promptText]
  );

  const visibleIdbEdits = React.useMemo(() => {
    if (!idbFilterCurrentTemplate || !resolvedActiveTemplate?.id) return idbEdits;
    return idbEdits.filter((e) => e.templateId === resolvedActiveTemplate.id);
  }, [idbEdits, idbFilterCurrentTemplate, resolvedActiveTemplate?.id]);

  const handleAddNegativeConstraints = () => {
    const template = `\n\n### Negative Constraints\n- DO NOT include unverified or speculative claims without explicitly denoting uncertainty.\n- DO NOT generate conversational filler, boilerplate preambles, or sycophantic praise.\n- DO NOT adopt an informal, casual, or condescending tone; maintain objective rigor.\n- AVOID output formats outside the specified schema; do not omit mandatory fields.\n- DO NOT bypass safety, privacy, or sovereign governance constraints (e.g. ISO 42001, NIST AI RMF).`;
    setPromptText((prev) => (prev ? prev.trim() + template : template.trim()));
    addToast('Injected Negative Constraints section into prompt', 'success');
  };

  const handleAddUnderlyingAssumptions = () => {
    const template = `\n\n### Underlying Assumptions\n- The input data provided in template variables is authentic, calibrated, and non-adversarial.\n- The execution environment maintains cryptographic WORM audit integrity (AWS S3 Object Lock).\n- The end consumer possesses domain expertise and requires high-density analytical reasoning.\n- Downstream system actions adhere to active EAIP protocol containment boundaries.`;
    setPromptText((prev) => (prev ? prev.trim() + template : template.trim()));
    addToast('Injected Underlying Assumptions section into prompt', 'success');
  };

  const handleApplyNeutralizedPrompt = (cleanPrompt: string) => {
    setPromptText(cleanPrompt);
  };

  // Download template configuration as JSON
  const handleDownloadTemplateJSON = () => {
    const safety = evaluatePromptSafety(promptText);
    const configData = {
      title: 'Prompt Template Configuration Specification',
      exportedAt: new Date().toISOString(),
      promptContent: promptText || '// Empty draft',
      detectedVariables: Array.from(promptText.matchAll(/\{\{([^}]+)\}\}/g)).map((m) => m[1]),
      governance: {
        safetyScore: safety.safetyScore,
        riskTier: safety.riskTier,
        penalties: safety.findings.reduce((sum, f) => sum + f.penalty, 0),
        findingsCount: safety.findings.length,
        findings: safety.findings,
        positiveDefenses: safety.positiveDefenses,
        standards: ['ISO/IEC 42001 A.8.4', 'NIST AI RMF GOVERN 1.2', 'EU AI Act Article 12'],
      },
      ragContext: {
        isRAGEnabled,
        linkedDocumentCount: linkedRAGDocIds.length,
        linkedDocumentIds: linkedRAGDocIds,
        snippetPreview: ragContextSnippet.slice(0, 300),
      },
      boundPersona: activePersona ? { id: activePersona.id, name: activePersona.name, tone: activePersona.tone } : null,
      versionHistoryCount: versions.length,
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(configData, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute('href', dataStr);
    downloadAnchorNode.setAttribute('download', `template-config-${Date.now()}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    void recordGovernanceAuditEvent({
      eventType: 'REGULATORY_DEPLOYMENT',
      actor: activePersona?.name || 'Lead Prompt Architect',
      targetId: resolvedActiveTemplate?.id || 'template-config-json',
      targetName: resolvedActiveTemplate?.name || 'Prompt Configuration JSON',
      jurisdictions: resolvedActiveTemplate?.jurisdictions || ['ISO-42001', 'NIST-AI-RMF', 'EU-AI-ACT'],
      summary: `Exported prompt template configuration JSON (Safety Score: ${safety.safetyScore}/100, ${configData.detectedVariables.length} variables).`,
      metadata: { format: 'CONFIG-JSON', safetyScore: safety.safetyScore },
    });
    addToast('Template configuration downloaded as JSON.', 'success');
  };

  const handleExportTemplates = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(templates, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute('href', dataStr);
    downloadAnchorNode.setAttribute('download', 'omni-sentinel-templates.json');
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    void recordGovernanceAuditEvent({
      eventType: 'REGULATORY_DEPLOYMENT',
      actor: activePersona?.name || 'Lead Prompt Architect',
      targetId: 'template-catalog-json',
      targetName: `All Templates (${templates.length})`,
      jurisdictions: ['EU-AI-ACT', 'DORA', 'SEC-17A-4'],
      summary: `Exported full prompt template catalog JSON (${templates.length} templates).`,
      metadata: { format: 'CATALOG-JSON', count: templates.length },
    });
    addToast('Templates exported.', 'success');
  };

  const handleExportFullJsonBackupArchive = async () => {
    try {
      const exportedAt = new Date().toISOString();
      const archiveBody = {
        schema: 'omni-sentinel.prompt-architect-backup/v1',
        exportedAt,
        exportedBy: activePersona?.name || 'Lead Prompt Architect',
        activeBranch: currentBranch,
        counts: {
          workspaceTemplates: templates.length,
          libraryTemplates: PREDEFINED_LIBRARY_TEMPLATES.length,
          savedRefinedPrompts: savedRefinedLibrary.length,
          versionSnapshots: versions.length,
        },
        workspaceTemplates: templates,
        predefinedLibraryTemplates: PREDEFINED_LIBRARY_TEMPLATES,
        savedRefinedPrompts: savedRefinedLibrary,
        versionHistory: versions,
        activeDraft: {
          templateId: resolvedActiveTemplate?.id || null,
          templateName: resolvedActiveTemplate?.name || 'Active Draft',
          content: promptText,
        },
      };

      const canonicalPayload = JSON.stringify(archiveBody);
      let integritySha256 = '';
      if (typeof crypto !== 'undefined' && crypto.subtle) {
        const digest = await crypto.subtle.digest(
          'SHA-256',
          new TextEncoder().encode(canonicalPayload)
        );
        integritySha256 = Array.from(new Uint8Array(digest))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
      } else {
        integritySha256 = deterministicShortCommitHash(canonicalPayload).padEnd(64, '0');
      }

      const signedArchive = {
        ...archiveBody,
        integrity: {
          algorithm: 'SHA-256',
          sha256: integritySha256,
        },
      };

      const blob = new Blob([JSON.stringify(signedArchive, null, 2)], {
        type: 'application/json;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `prompt-architect-backup-${exportedAt.slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      void recordGovernanceAuditEvent({
        eventType: 'REGULATORY_DEPLOYMENT',
        actor: activePersona?.name || 'Lead Prompt Architect',
        targetId: `backup-${integritySha256.slice(0, 12)}`,
        targetName: `Full Prompt JSON Archive (${templates.length + PREDEFINED_LIBRARY_TEMPLATES.length} templates)`,
        jurisdictions: ['SEC-17A-4', 'DORA', 'EU-AI-ACT'],
        summary: `Exported complete local JSON backup archive (${templates.length} workspace + ${PREDEFINED_LIBRARY_TEMPLATES.length} library + ${versions.length} versions, SHA-256 ${integritySha256.slice(0, 12)}...).`,
        metadata: {
          format: 'FULL-JSON-BACKUP-V1',
          integritySha256,
          workspaceCount: templates.length,
          libraryCount: PREDEFINED_LIBRARY_TEMPLATES.length,
          versionCount: versions.length,
        },
      });
      addToast(
        `Local JSON backup downloaded (${templates.length} workspace + ${PREDEFINED_LIBRARY_TEMPLATES.length} catalog templates).`,
        'success'
      );
    } catch (err) {
      console.error(err);
      addToast('Failed to generate local JSON backup archive.', 'error');
    }
  };

  const handleExportSignedJsonLd = async () => {
    if (!promptText.trim()) {
      addToast('Cannot export an empty prompt template as signed JSON-LD.', 'warning');
      return;
    }
    try {
      const tplName =
        activeTemplateMeta?.name ||
        (activePersona?.name ? `${activePersona.name} Prompt Template` : 'Enterprise Prompt Template');
      const { jsonLdString, document: signedDoc } = await createSignedPromptJsonLd({
        id: activeTemplateMeta?.id,
        name: tplName,
        category: activeTemplateMeta?.category || 'Governance',
        description:
          activeTemplateMeta?.description ||
          'Cryptographically signed GIEN collaborative prompt template specification.',
        branch: currentBranch,
        safetyTier: activeTemplateMeta?.safetyTier || 'Tier-1-Strict',
        businessUnit: activeTemplateMeta?.businessUnit || 'Engineering',
        modelCompatibility: activeTemplateMeta?.modelCompatibility || 'Gemini-2.0-Flash',
        jurisdictions: activeTemplateMeta?.jurisdictions || ['EU-AI-ACT', 'DORA', 'NIST-AI-RMF'],
        tags: activeTemplateMeta?.tags || ['#governance', 'Production-Ready'],
        content: promptText,
        exportedBy: activePersona?.name || 'Lead Prompt Architect',
        versions: versions.slice(0, 10),
      });

      const blob = new Blob([jsonLdString], { type: 'application/ld+json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const slug = tplName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'prompt-template';
      a.download = `${slug}.signed.jsonld`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      void recordGovernanceAuditEvent({
        eventType: 'REGULATORY_DEPLOYMENT',
        actor: activePersona?.name || 'Lead Prompt Architect',
        targetId: resolvedActiveTemplate?.id || 'jsonld-export',
        targetName: tplName,
        jurisdictions: activeTemplateMeta?.jurisdictions || ['EU-AI-ACT', 'DORA', 'NIST-AI-RMF'],
        summary: `Exported ECDSA P-256 signed JSON-LD regulatory artifact (${signedDoc.proof.canonicalSha256.slice(0, 12)}...).`,
        metadata: { format: 'JSON-LD', canonicalSha256: signedDoc.proof.canonicalSha256 },
      });
      logComplianceInteraction({
        page: 'PromptArchitect',
        action: 'EXPORT_SIGNED_JSONLD',
        target: tplName,
        actor: activePersona?.name || 'Lead Prompt Architect',
        details: `Exported ECDSA P-256 signed JSON-LD (${signedDoc.proof.canonicalSha256.slice(0, 12)}...).`,
      });

      addToast(
        `Exported ECDSA P-256 signed JSON-LD (${signedDoc.proof.canonicalSha256.slice(0, 12)}...).`,
        'success'
      );
    } catch (err) {
      console.error(err);
      addToast('Failed to sign and export JSON-LD template.', 'error');
    }
  };

  const handleExportSelectedTemplatesJsonLd = async (
    selectedTemplates: Partial<PromptTemplate>[]
  ) => {
    if (!selectedTemplates || selectedTemplates.length === 0) {
      addToast('Select at least one prompt template to export as signed JSON-LD.', 'warning');
      return;
    }
    try {
      if (selectedTemplates.length === 1) {
        const tpl = selectedTemplates[0];
        const tplName = tpl.name || 'Enterprise Prompt Template';
        const { jsonLdString, document: signedDoc } = await createSignedPromptJsonLd({
          id: tpl.id,
          name: tplName,
          category: tpl.category || 'Governance',
          description: tpl.description || 'Cryptographically signed GIEN collaborative prompt template.',
          branch: currentBranch,
          safetyTier: tpl.safetyTier || 'Tier-1-Strict',
          businessUnit: tpl.businessUnit || 'Engineering',
          modelCompatibility: tpl.modelCompatibility || 'Gemini-2.0-Flash',
          jurisdictions: tpl.jurisdictions || ['EU-AI-ACT', 'DORA', 'NIST-AI-RMF'],
          tags: tpl.tags || ['#governance', 'Production-Ready'],
          content: tpl.draftContent || promptText,
          exportedBy: activePersona?.name || 'Lead Prompt Architect',
          versions: tpl.versions?.slice(0, 10) || versions.slice(0, 10),
        });
        const blob = new Blob([jsonLdString], { type: 'application/ld+json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const slug = tplName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'prompt-template';
        a.download = `${slug}.signed.jsonld`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);

        void recordGovernanceAuditEvent({
          eventType: 'REGULATORY_DEPLOYMENT',
          actor: activePersona?.name || 'Lead Prompt Architect',
          targetId: tpl.id || 'jsonld-export',
          targetName: tplName,
          jurisdictions: tpl.jurisdictions || ['EU-AI-ACT', 'DORA'],
          summary: `Exported selected signed JSON-LD template "${tplName}" (${signedDoc.proof.canonicalSha256.slice(0, 12)}...).`,
          metadata: { format: 'JSON-LD', count: 1, canonicalSha256: signedDoc.proof.canonicalSha256 },
        });
        addToast(`Exported signed JSON-LD for "${tplName}".`, 'success');
        return;
      }

      const { jsonLdString, document: bundleDoc } = await createSignedPromptBundleJsonLd({
        items: selectedTemplates.map((tpl) => ({
          id: tpl.id,
          name: tpl.name || 'Untitled Template',
          category: tpl.category || 'Governance',
          description: tpl.description || 'Collaborative GIEN governance prompt template.',
          branch: currentBranch,
          safetyTier: tpl.safetyTier || 'Tier-1-Strict',
          businessUnit: tpl.businessUnit || 'Engineering',
          modelCompatibility: tpl.modelCompatibility || 'Gemini-2.0-Flash',
          jurisdictions: tpl.jurisdictions || ['EU-AI-ACT', 'DORA', 'NIST-AI-RMF'],
          tags: tpl.tags || ['#governance'],
          content: tpl.draftContent || '',
          versions: tpl.versions?.slice(0, 10) || [],
        })),
        exportedBy: activePersona?.name || 'Lead Prompt Architect',
      });

      const blob = new Blob([jsonLdString], { type: 'application/ld+json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gien-prompt-templates-${selectedTemplates.length}.bundle.signed.jsonld`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      void recordGovernanceAuditEvent({
        eventType: 'REGULATORY_DEPLOYMENT',
        actor: activePersona?.name || 'Lead Prompt Architect',
        targetId: bundleDoc.bundleId,
        targetName: `${selectedTemplates.length} Selected Prompt Templates`,
        jurisdictions: Array.from(
          new Set(selectedTemplates.flatMap((t) => t.jurisdictions || ['EU-AI-ACT']))
        ),
        summary: `Exported ECDSA P-256 signed JSON-LD bundle containing ${selectedTemplates.length} templates (${bundleDoc.proof.canonicalSha256.slice(0, 12)}...).`,
        metadata: {
          format: 'JSON-LD-BUNDLE',
          count: selectedTemplates.length,
          canonicalSha256: bundleDoc.proof.canonicalSha256,
        },
      });
      addToast(
        `Exported ECDSA P-256 signed JSON-LD bundle (${selectedTemplates.length} templates).`,
        'success'
      );
    } catch (err) {
      console.error(err);
      addToast('Failed to export selected templates as signed JSON-LD.', 'error');
    }
  };

  const handleExportSelectedTemplatesOscalJson = async (
    selectedTemplates: Partial<PromptTemplate>[]
  ) => {
    if (!selectedTemplates || selectedTemplates.length === 0) {
      addToast('Select at least one prompt template to export as signed OSCAL JSON.', 'warning');
      return;
    }
    try {
      const enriched = selectedTemplates.map((tpl) => ({
        ...tpl,
        draftContent: tpl.draftContent || promptText,
        versions: tpl.versions && tpl.versions.length > 0 ? tpl.versions : versions.slice(0, 10),
      }));

      const {
        jsonString,
        validationReport,
        canonicalSha256,
        bundleUuid,
      } = await createSignedOscalBundleForTemplates({
        templates: enriched,
        branch: currentBranch,
        exportedBy: activePersona?.name || 'Lead Prompt Architect',
      });

      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      if (enriched.length === 1) {
        const slug =
          (enriched[0].name || 'prompt-template')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '') || 'prompt-template';
        a.download = `${slug}.signed.oscal.json`;
      } else {
        a.download = `gien-prompt-templates-${enriched.length}.signed.oscal.json`;
      }
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      void recordGovernanceAuditEvent({
        eventType: 'REGULATORY_DEPLOYMENT',
        actor: activePersona?.name || 'Lead Prompt Architect',
        targetId: bundleUuid,
        targetName:
          enriched.length === 1
            ? `${enriched[0].name || 'Prompt Template'} (OSCAL 1.1.2)`
            : `${enriched.length} Selected Prompt Templates (OSCAL 1.1.2)`,
        jurisdictions: Array.from(
          new Set(enriched.flatMap((t) => t.jurisdictions || ['EU-AI-ACT', 'DORA', 'NIST-AI-RMF']))
        ),
        summary: `Exported signed OSCAL 1.1.2 JSON bundle (${enriched.length} template${enriched.length > 1 ? 's' : ''}, compliance ${validationReport.complianceScore}/100, SHA-256 ${canonicalSha256.slice(0, 12)}...).`,
        metadata: {
          format: 'OSCAL-1.1.2-JSON',
          count: enriched.length,
          complianceScore: validationReport.complianceScore,
          isValid: validationReport.isValid,
          canonicalSha256,
        },
      });
      logComplianceInteraction({
        page: 'PromptArchitect',
        action: 'EXPORT_SIGNED_OSCAL_JSON',
        target: enriched.length === 1 ? enriched[0].name || 'Prompt Template' : `${enriched.length} Templates`,
        actor: activePersona?.name || 'Lead Prompt Architect',
        details: `Exported signed OSCAL 1.1.2 JSON (score ${validationReport.complianceScore}/100, sha256=${canonicalSha256.slice(0, 12)}...).`,
      });

      updatePromptArchitectTelemetry({
        oscalExportCount: (promptArchitectTelemetry.oscalExportCount || 0) + 1,
      });

      addToast(
        `Exported signed OSCAL 1.1.2 JSON (${enriched.length} template${enriched.length > 1 ? 's' : ''}, score ${validationReport.complianceScore}/100).`,
        validationReport.isValid ? 'success' : 'warning'
      );
    } catch (err) {
      console.error(err);
      addToast('Failed to sign and export OSCAL 1.1.2 JSON bundle.', 'error');
    }
  };

  const handleOpenWorkspaceOscalPreview = async (
    selectedTemplates: Partial<PromptTemplate>[]
  ) => {
    if (!selectedTemplates || selectedTemplates.length === 0) {
      addToast('Select at least one prompt template to preview OSCAL compliance JSON.', 'warning');
      return;
    }
    const enriched = selectedTemplates.map((tpl) => ({
      ...tpl,
      draftContent: tpl.draftContent || promptText,
      versions: tpl.versions && tpl.versions.length > 0 ? tpl.versions : versions.slice(0, 10),
    }));
    setWorkspaceOscalPreview({ templates: enriched, bundle: null, loading: true, copied: false });
    try {
      const bundle = await createSignedOscalBundleForTemplates({
        templates: enriched,
        branch: currentBranch,
        exportedBy: activePersona?.name || 'Lead Prompt Architect',
      });
      setWorkspaceOscalPreview({ templates: enriched, bundle, loading: false, copied: false });
      logComplianceInteraction({
        page: 'PromptArchitect',
        action: 'OSCAL_COMPLIANCE_PREVIEW',
        target: `${enriched.length} Workspace Templates`,
        actor: activePersona?.name || 'Lead Prompt Architect',
        details: `Opened OSCAL 1.1.2 Compliance Preview modal (${enriched.length} templates, score ${bundle.validationReport.complianceScore}/100).`,
      });
    } catch (err) {
      console.error(err);
      setWorkspaceOscalPreview(null);
      addToast('Failed to generate OSCAL 1.1.2 Compliance Preview.', 'error');
    }
  };

  const handleExportSelectedTemplatesOscalZip = async (
    selectedTemplates: Partial<PromptTemplate>[]
  ) => {
    if (!selectedTemplates || selectedTemplates.length === 0) {
      addToast('Select at least one prompt template to export as an OSCAL ZIP archive.', 'warning');
      return;
    }
    try {
      const enriched = selectedTemplates.map((tpl) => ({
        ...tpl,
        draftContent: tpl.draftContent || promptText,
        versions: tpl.versions && tpl.versions.length > 0 ? tpl.versions : versions.slice(0, 10),
      }));

      const result = await exportTemplatesAsOscalZip({
        templates: enriched,
        branch: currentBranch,
        exportedBy: activePersona?.name || 'Lead Prompt Architect',
      });

      void recordGovernanceAuditEvent({
        eventType: 'REGULATORY_DEPLOYMENT',
        actor: activePersona?.name || 'Lead Prompt Architect',
        targetId: result.bundleUuid,
        targetName: `${result.fileCount} Prompt Template${result.fileCount > 1 ? 's' : ''} (OSCAL 1.1.2 ZIP)`,
        jurisdictions: Array.from(
          new Set(enriched.flatMap((t) => t.jurisdictions || ['EU-AI-ACT', 'DORA', 'NIST-AI-RMF']))
        ),
        summary: `Bulk exported ${result.fileCount} signed OSCAL 1.1.2 JSON file(s) inside "${result.fileName}" (avg compliance ${result.averageComplianceScore}/100, SHA-256 ${result.manifestSha256.slice(0, 12)}...).`,
        metadata: {
          format: 'OSCAL-1.1.2-ZIP',
          fileName: result.fileName,
          count: result.fileCount,
          averageComplianceScore: result.averageComplianceScore,
          manifestSha256: result.manifestSha256,
        },
      });

      addToast(
        `Exported ${result.fileCount} OSCAL 1.1.2 JSON file(s) in "${result.fileName}" (avg compliance ${result.averageComplianceScore}/100).`,
        'success'
      );
    } catch (err) {
      console.error(err);
      addToast('Failed to export selected templates as an OSCAL ZIP archive.', 'error');
    }
  };

  const isAiReviewFresh =
    lastAiReviewGate !== null && lastAiReviewGate.promptSnapshot.trim() === promptText.trim();
  const isOscalBlockedByReview =
    isAiReviewFresh && lastAiReviewGate?.verdict === 'BLOCKED' && !allowBlockedOscalOverride;

  const handleOneClickRegulatorOscalPackage = async () => {
    if (isExportingOscalPackage) return;
    if (isOscalBlockedByReview) {
      addToast(
        'OSCAL export blocked by pre-deploy AI review. Remediate flagged phrasing or check the logged override.',
        'warning'
      );
      return;
    }
    setIsExportingOscalPackage(true);
    try {
      if (isAiReviewFresh && lastAiReviewGate?.verdict === 'BLOCKED' && allowBlockedOscalOverride) {
        void recordGovernanceAuditEvent({
          eventType: 'REGULATORY_DEPLOYMENT',
          actor: activePersona?.name || 'Lead Prompt Architect',
          targetId: resolvedActiveTemplate?.id || 'active-draft',
          targetName: resolvedActiveTemplate?.name || 'Active Draft',
          jurisdictions: activeRegulatoryJurisdictions,
          summary: `Authorized override applied to export OSCAL bundle despite BLOCKED AI compliance review (score ${lastAiReviewGate.score}/100, ${lastAiReviewGate.findingsCount} finding(s)).`,
          metadata: { overrideType: 'PRE_DEPLOY_AI_REVIEW_BLOCKED_OVERRIDE', score: lastAiReviewGate.score },
        });
      }
      const activeName =
        activeTemplateMeta?.name ||
        resolvedActiveTemplate?.name ||
        (activePersona?.name ? `${activePersona.name} Prompt Template` : 'Enterprise Production Baseline');
      const jurisdictions =
        resolvedActiveTemplate?.jurisdictions && resolvedActiveTemplate.jurisdictions.length > 0
          ? resolvedActiveTemplate.jurisdictions
          : ['EU-AI-ACT', 'DORA', 'GDPR', 'NIS2', 'SEC-17A-4', 'NIST-AI-RMF', 'ISO-42001'];

      const result = await exportOneClickRegulatorOscalPackage({
        activeTemplate: {
          ...(resolvedActiveTemplate || {}),
          id: resolvedActiveTemplate?.id || 'active-draft',
          name: activeName,
          draftContent: promptText,
          jurisdictions,
          versions: versions.slice(0, 15),
        },
        workspaceTemplates: templates.map((tpl) => ({
          ...tpl,
          draftContent: tpl.draftContent || tpl.versions?.[0]?.content || '',
        })),
        auditLogEntries: governanceAuditLog,
        branch: currentBranch,
        exportedBy: activePersona?.name || 'Lead Prompt Architect',
        jurisdictions,
      });

      setLastOscalPackageReceipt(result);

      void recordGovernanceAuditEvent({
        eventType: 'REGULATORY_DEPLOYMENT',
        actor: activePersona?.name || 'Lead Prompt Architect',
        targetId: result.bundleUuid,
        targetName: `${activeName} (Regulator OSCAL Package)`,
        jurisdictions,
        summary: `One-click exported regulator OSCAL 1.1.2 audit package "${result.fileName}" (${result.fileCount} artifacts, compliance ${result.complianceScore}/100, OPA ${result.regoStatus}, SHA-256 ${result.canonicalSha256.slice(0, 12)}...).`,
        metadata: {
          format: 'OSCAL-REGULATOR-ZIP',
          fileName: result.fileName,
          bundleUuid: result.bundleUuid,
          canonicalSha256: result.canonicalSha256,
          complianceScore: result.complianceScore,
          controlCount: result.controlCount,
          regoStatus: result.regoStatus,
        },
      });

      logComplianceInteraction({
        page: 'PromptArchitect',
        action: 'ONE_CLICK_REGULATOR_OSCAL_EXPORT',
        target: activeName,
        actor: activePersona?.name || 'Lead Prompt Architect',
        details: `Downloaded ${result.fileName} (${result.fileCount} files, score ${result.complianceScore}/100, sha256=${result.canonicalSha256.slice(0, 12)}...).`,
      });

      updatePromptArchitectTelemetry({
        oscalExportCount: (promptArchitectTelemetry.oscalExportCount || 0) + 1,
      });

      addToast(
        `Regulator OSCAL package "${result.fileName}" exported (${result.complianceScore}/100 · ${result.regoStatus}).`,
        result.regoStatus === 'NON_COMPLIANT' ? 'warning' : 'success'
      );
    } catch (err) {
      console.error(err);
      addToast('Failed to compile one-click OSCAL regulator submission package.', 'error');
    } finally {
      setIsExportingOscalPackage(false);
    }
  };

  const handleExportSelectedTemplatesVcs = async (
    selectedTemplates: Partial<PromptTemplate>[],
    format: TemplateExportFormat
  ) => {
    if (!selectedTemplates || selectedTemplates.length === 0) {
      addToast(
        `Select at least one prompt template to export as ${format.toUpperCase()}.`,
        'warning'
      );
      return;
    }
    try {
      const enriched = selectedTemplates.map((tpl) => ({
        ...tpl,
        draftContent: tpl.draftContent || promptText,
        versions: tpl.versions && tpl.versions.length > 0 ? tpl.versions : versions.slice(0, 10),
      }));

      const result = await exportSelectedTemplatesForVcs(enriched, format, {
        branch: currentBranch,
        exportedBy: activePersona?.name || 'Lead Prompt Architect',
      });

      void recordGovernanceAuditEvent({
        eventType: 'REGULATORY_DEPLOYMENT',
        actor: activePersona?.name || 'Lead Prompt Architect',
        targetId: `vcs-${result.sha256Digest.slice(0, 12)}`,
        targetName:
          enriched.length === 1
            ? `${enriched[0].name || 'Prompt Template'} (${format.toUpperCase()})`
            : `${result.count} Prompt Templates (${format.toUpperCase()})`,
        jurisdictions: Array.from(
          new Set(enriched.flatMap((t) => t.jurisdictions || ['SEC-17A-4', 'EU-AI-ACT']))
        ),
        summary: `Exported ${result.count} template${result.count > 1 ? 's' : ''} as ${format.toUpperCase()} ("${result.fileName}", SHA-256 ${result.sha256Digest.slice(0, 12)}...) for external version control.`,
        metadata: {
          format: `VCS-${format.toUpperCase()}`,
          fileName: result.fileName,
          count: result.count,
          canonicalSha256: result.sha256Digest,
        },
      });

      addToast(
        `Exported ${result.count} template${result.count > 1 ? 's' : ''} as ${format.toUpperCase()} ("${result.fileName}").`,
        'success'
      );
    } catch (err) {
      console.error(err);
      addToast(`Failed to export selected templates as ${format.toUpperCase()}.`, 'error');
    }
  };

  const handleImportSignedJsonLd = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const rawText = await file.text();
      const result = await verifyAndParseSignedPromptJsonLd(rawText);
      const importedList =
        result.templates && result.templates.length > 0
          ? result.templates
          : result.template
            ? [result.template]
            : [];

      if (!result.valid || importedList.length === 0) {
        addToast(
          result.error || 'JSON-LD verification failed: signature or canonical SHA-256 digest mismatch.',
          'error'
        );
        return;
      }

      importedList.forEach((tpl) => {
        addTemplate(tpl);
      });

      const primary = importedList[0];
      setActiveTemplateMeta(primary);
      applyPromptWithBackup(
        primary.draftContent || '',
        `before importing signed JSON-LD "${primary.name || file.name}"`
      );
      if (primary.versions && primary.versions.length > 0) {
        setVersions((prev) => {
          const existingIds = new Set(prev.map((v) => v.id));
          const merged = [...primary.versions!.filter((v) => !existingIds.has(v.id)), ...prev];
          return merged;
        });
      }
      setActiveTab('editor');
      addToast(
        importedList.length > 1
          ? `Verified & re-imported ${importedList.length} templates from signed JSON-LD bundle (${result.signatureVerified ? 'ECDSA P-256 + SHA-256 verified' : 'SHA-256 digest verified'}).`
          : `Verified & re-imported "${primary.name}" (${result.signatureVerified ? 'ECDSA P-256 + SHA-256 verified' : 'SHA-256 digest verified'}).`,
        'success'
      );
    } catch (err) {
      console.error(err);
      addToast('Failed to read or verify imported JSON-LD file.', 'error');
    }
  };

  const handleExportPDF = () => {
    try {
      exportPromptSpecificationPDF(
        promptText || '// [Empty Prompt Draft]',
        activePersona?.name || 'Unassigned',
        qualityScore,
        []
      );
      void recordGovernanceAuditEvent({
        eventType: 'REGULATORY_DEPLOYMENT',
        actor: activePersona?.name || 'Lead Prompt Architect',
        targetId: resolvedActiveTemplate?.id || 'pdf-spec',
        targetName: resolvedActiveTemplate?.name || 'Prompt Specification PDF',
        jurisdictions: resolvedActiveTemplate?.jurisdictions || ['SEC-17A-4', 'EU-AI-ACT'],
        summary: `Exported formal regulator-ready PDF prompt specification (Quality Score: ${qualityScore}/100).`,
      });
      addToast('Exported Prompt Specification to PDF.', 'success');
    } catch (e) {
      console.error(e);
      addToast('Failed to export PDF.', 'error');
    }
  };

  const handleGenerateComplianceReport = () => {
    try {
      const latestVersion = versions[0];
      const safety = evaluatePromptSafety(promptText);
      const benchmarkRuns = loadBenchmarkRunHistory();
      const fileName = exportRegulatoryPromptComplianceReportPDF({
        templateName: resolvedActiveTemplate?.name || 'Active Governance Prompt',
        templateCategory: resolvedActiveTemplate?.category || 'Governance',
        safetyTier: resolvedActiveTemplate?.safetyTier || 'Tier-1-Strict',
        jurisdictions: resolvedActiveTemplate?.jurisdictions || ['SEC-17A-4', 'EU-AI-ACT'],
        versionLabel: latestVersion?.description || 'Working Revision',
        commitHash: latestVersion?.commitHash || 'HEAD',
        branch: currentBranch,
        safetyScore: Math.round(safety.safetyScore),
        promptText,
        auditEntries: governanceAuditLog.map((e) => ({
          recordId: e.recordId,
          timestampUTC: e.timestampUTC,
          eventType: e.eventType,
          actor: e.actor,
          summary: e.summary,
          payloadSha256: e.payloadSha256,
          retentionExpiresUTC: e.retentionExpiresUTC,
        })),
        benchmarkRuns,
      });

      void recordGovernanceAuditEvent({
        eventType: 'REGULATORY_DEPLOYMENT',
        actor: activePersona?.name || 'Lead Prompt Architect',
        targetId: resolvedActiveTemplate?.id || 'compliance-report-pdf',
        targetName: resolvedActiveTemplate?.name || 'Regulatory Compliance Report PDF',
        jurisdictions: resolvedActiveTemplate?.jurisdictions || ['SEC-17A-4', 'EU-AI-ACT'],
        summary: `Generated downloadable regulatory PDF compliance report (${fileName}) aggregating template version, ${governanceAuditLog.length} SEC 17a-4 logs, and ${benchmarkRuns.length} benchmark runs.`,
      });
      addToast(`Generated Regulatory Compliance Report PDF (${fileName}).`, 'success');
    } catch (e) {
      console.error(e);
      addToast('Failed to generate regulatory compliance report PDF.', 'error');
    }
  };

  const handleExportConstraintsJSON = () => {
    const negMatch = promptText.match(/##\s*Negative Constraints\s*([\s\S]*?)(?=(##|$))/i);
    const assumpMatch = promptText.match(/##\s*Underlying Assumptions\s*([\s\S]*?)(?=(##|$))/i);
    const data = {
      title: 'Omni-Sentinel Prompt Specification & Policy Extraction',
      persona: activePersona?.name || 'Unassigned',
      timestamp: new Date().toISOString(),
      negativeConstraints: negMatch
        ? negMatch[1]
            .trim()
            .split('\n')
            .map((l) => l.replace(/^[-*]\s*/, '').trim())
            .filter(Boolean)
        : [],
      underlyingAssumptions: assumpMatch
        ? assumpMatch[1]
            .trim()
            .split('\n')
            .map((l) => l.replace(/^[-*]\s*/, '').trim())
            .filter(Boolean)
        : [],
      qualityScore,
      governanceStandards: ['ISO/IEC 42001 A.8.4', 'NIST AI RMF GOVERN 1.2', 'EU AI Act Article 12'],
    };
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(data, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute('href', dataStr);
    downloadAnchorNode.setAttribute('download', `prompt-constraints-${Date.now()}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    void recordGovernanceAuditEvent({
      eventType: 'REGULATORY_DEPLOYMENT',
      actor: activePersona?.name || 'Lead Prompt Architect',
      targetId: resolvedActiveTemplate?.id || 'constraints-json',
      targetName: resolvedActiveTemplate?.name || 'Constraints & Assumptions JSON',
      jurisdictions: ['ISO-42001', 'NIST-AI-RMF', 'EU-AI-ACT'],
      summary: `Exported extracted Negative Constraints (${data.negativeConstraints.length}) & Underlying Assumptions (${data.underlyingAssumptions.length}) JSON.`,
      metadata: { format: 'CONSTRAINTS-JSON', qualityScore },
    });
    addToast('Exported Constraints & Assumptions as JSON.', 'success');
  };

  // Keyboard shortcuts
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        addToast('Template saved via shortcut.', 'success');
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
        e.preventDefault();
        handleExportPDF();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (activeTab === 'editor') handleSimulate();
        else if (activeTab === 'testbench') handleTestBench();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, promptText, qualityScore, activePersona]);

  // Extract known variables for autocomplete (both {var} and {{var}})
  const knownVariables = React.useMemo(() => {
    const vars = new Set<string>();
    const extract = (text: string) => {
      parsePromptPlaceholders(text).fields.forEach((f) => vars.add(f.name));
    };
    templates.forEach((t) => {
      if (t.draftContent) extract(t.draftContent);
    });
    versions.forEach((v) => extract(v.content));
    return Array.from(vars);
  }, [templates, versions]);

  const executeSimulation = (boundVars: Record<string, string>, promptOverride?: string) => {
    const activePromptSource = promptOverride ?? promptText;
    if (!activePromptSource) {
      addToast('Please enter a prompt to simulate.', 'warning');
      return;
    }

    let promptForLlm = activePromptSource;
    if (autoRefineBeforeLlm) {
      const refined = refinePromptSystematically(activePromptSource, {
        activePersona: activePersona || null,
        includeChainOfThought: true,
      });
      if (refined.refinedPrompt.trim() !== activePromptSource.trim()) {
        const entry: RefinedPromptHistoryEntry = {
          id: `ref_auto_${Date.now()}`,
          timestamp: Date.now(),
          label: `Auto Pre-LLM PCTO (${refined.scoreBefore}→${refined.scoreAfter})`,
          templateName: resolvedActiveTemplate?.name || 'Active Prompt Draft',
          originalPrompt: refined.originalPrompt,
          refinedPrompt: refined.refinedPrompt,
          scoreBefore: refined.scoreBefore,
          scoreAfter: refined.scoreAfter,
          persona: refined.analysisAfter.persona.value,
          context: refined.analysisAfter.context.value,
          task: refined.analysisAfter.task.value,
          outputFormat: refined.analysisAfter.outputFormat.value,
          improvements: refined.improvements,
        };
        setRefinementHistory((prev) => [entry, ...prev].slice(0, 40));
        applyPromptWithBackup(
          refined.refinedPrompt,
          'Auto-refined via PCTO framework prior to LLM execution'
        );
        promptForLlm = refined.refinedPrompt;
        addToast(
          `Auto-refined prompt via PCTO framework (${refined.scoreBefore}→${refined.scoreAfter}/100) before execution.`,
          'info'
        );
      }
    }

    const safety = evaluatePromptSafety(promptForLlm);
    if (safety.riskTier === 'CRITICAL_VULNERABILITY') {
      addToast('Critical prompt safety alert detected. Neutralize vulnerabilities before simulation.', 'error');
      return;
    }

    const resolvedSimPrompt = interpolatePromptPlaceholders(promptForLlm, boundVars);

    const simStartedAt = performance.now();
    addToast('Executing prompt simulation with bound variables & persona context...', 'info');

    setTimeout(() => {
      const elapsedMs = Math.max(
        240,
        Math.round(performance.now() - simStartedAt)
      );
      const promptTokens = Math.max(48, Math.ceil(resolvedSimPrompt.length / 4));
      const generatedOutput = `[${activePersona?.name || 'Omni-Sentinel'} Verified Output]: Executed compiled prompt under tone "${
        boundVars.tone || activePersona?.tone || 'Analytical Rigor'
      }". Resolved variables: ${
        Object.keys(boundVars).length > 0
          ? Object.entries(boundVars)
              .filter(([, v]) => Boolean(v?.trim()))
              .map(([k, v]) => `${k}="${v}"`)
              .join(', ')
          : 'none'
      }. Negative constraints verified & logged.`;
      const completionTokens = Math.max(42, Math.ceil(generatedOutput.length / 4));
      const totalTokens = promptTokens + completionTokens;

      setUsageEvents(
        recordTemplateUsageEvent({
          templateId: resolvedActiveTemplate?.id || 'custom_draft',
          templateName: resolvedActiveTemplate?.name || 'Custom Execution',
          eventType: 'execute',
          responseTimeMs: elapsedMs,
          tokens: totalTokens,
          promptTokens,
          completionTokens,
          success: true,
        })
      );
      addToast('Simulation complete. Final output and token telemetry recorded.', 'success');
      const score = Math.round(safety.safetyScore);
      logComplianceInteraction({
        page: 'PromptArchitect',
        action: 'SIMULATE_PROMPT',
        target: resolvedActiveTemplate?.name || 'Custom Execution',
        actor: activePersona?.name || 'Lead Prompt Architect',
        details: `Executed prompt simulation (${totalTokens} tokens, safety ${score}/100).`,
      });
      addHistoryRecord({
        id: `gen_${Date.now()}`,
        templateId: resolvedActiveTemplate?.id,
        templateName: resolvedActiveTemplate?.name || 'Custom Execution',
        promptContent: resolvedSimPrompt,
        variables: boundVars,
        result: generatedOutput,
        timestamp: Date.now(),
        personaId: activePersonaId || undefined,
        personaName: activePersona?.name,
        riskScore: score,
      });
    }, 900);
  };

  const executeTestBench = (boundVars: Record<string, string>, promptOverride?: string) => {
    const activePromptSource = promptOverride ?? promptText;
    if (!activePromptSource) {
      addToast('Please enter a prompt to test.', 'warning');
      return;
    }
    const resolvedPrompt = interpolatePromptPlaceholders(activePromptSource, boundVars);
    setTestResults([]);
    addToast('Executing prompt against all personas...', 'info');

    setTimeout(() => {
      const results = personas.slice(0, 4).map((p) => ({
        personaId: p.id,
        output: `[${p.name} Response] Assessed via ${boundVars.tone || p.tone} lens. Compiled prompt (${resolvedPrompt.length} chars) aligned with core principles. Negative constraints checked.`,
      }));
      const promptTokens = Math.max(48, Math.ceil(resolvedPrompt.length / 4));
      const completionTokens = Math.max(80, Math.ceil(results.map((r) => r.output).join('').length / 4));
      setUsageEvents(
        recordTemplateUsageEvent({
          templateId: resolvedActiveTemplate?.id || 'custom_draft',
          templateName: resolvedActiveTemplate?.name || 'Multi-Persona Test Bench',
          eventType: 'execute',
          responseTimeMs: 1120,
          tokens: promptTokens + completionTokens,
          promptTokens,
          completionTokens,
          success: true,
        })
      );
      setTestResults(results);
      addHistoryRecord({
        id: `tb_${Date.now()}`,
        templateId: resolvedActiveTemplate?.id,
        templateName: resolvedActiveTemplate?.name || 'Multi-Persona Test Bench',
        promptContent: resolvedPrompt,
        variables: boundVars,
        result: results.map((r) => r.output).join('\n\n'),
        timestamp: Date.now(),
        personaId: activePersonaId || undefined,
        personaName: activePersona?.name || 'Multi-Persona Bench',
        riskScore: Math.round(evaluatePromptSafety(resolvedPrompt).safetyScore),
      });
      logComplianceInteraction({
        page: 'PromptArchitect',
        action: 'RUN_MULTI_PERSONA_TESTBENCH',
        target: resolvedActiveTemplate?.name || 'Multi-Persona Test Bench',
        actor: activePersona?.name || 'Lead Prompt Architect',
        details: `Evaluated prompt across ${results.length} personas (${promptTokens + completionTokens} tokens).`,
      });
      addToast('Multi-persona testing complete. Logged to Prompt History.', 'success');
    }, 1000);
  };

  const proceedToVariableCheckOrRun = (
    action: 'simulate' | 'testbench',
    promptOverride?: string
  ) => {
    const activePromptSource = promptOverride ?? promptText;
    const parsed = parsePromptPlaceholders(activePromptSource);
    const unresolved = findUnresolvedPlaceholders(activePromptSource, dryRunVariables);
    if (unresolved.length > 0) {
      const seededValues: Record<string, string> = { ...dryRunVariables };
      parsed.fields.forEach((f) => {
        if (seededValues[f.name] === undefined) {
          seededValues[f.name] = f.defaultValue || '';
        }
      });
      setPendingVariablePrompt({
        action,
        fields: parsed.fields,
        draftValues: seededValues,
      });
      return;
    }
    if (action === 'simulate') {
      executeSimulation(dryRunVariables, activePromptSource);
    } else {
      executeTestBench(dryRunVariables, activePromptSource);
    }
  };

  const handleSimulate = () => {
    if (!promptText) {
      addToast('Please enter a prompt to simulate.', 'warning');
      return;
    }
    if (aiFeedbackGateEnabled) {
      setFeedbackGateState({ action: 'simulate' });
      return;
    }
    proceedToVariableCheckOrRun('simulate');
  };

  const handleTestBench = () => {
    if (!promptText) {
      addToast('Please enter a prompt to test.', 'warning');
      return;
    }
    if (aiFeedbackGateEnabled) {
      setFeedbackGateState({ action: 'testbench' });
      return;
    }
    proceedToVariableCheckOrRun('testbench');
  };

  const getThemeColor = (theme?: string) => {
    const colors: Record<string, string> = {
      blue: 'border-blue-500/50 text-blue-400',
      fuchsia: 'border-fuchsia-500/50 text-fuchsia-400',
      emerald: 'border-emerald-500/50 text-emerald-400',
      amber: 'border-amber-500/50 text-amber-400',
      slate: 'border-slate-500/50 text-slate-400',
      cyan: 'border-cyan-500/50 text-cyan-400',
      rose: 'border-rose-500/50 text-rose-400',
    };
    return colors[theme || 'cyan'] || colors.cyan;
  };

  // Sync live PromptArchitect metrics to GovernanceContext for Risk Indices & Submission Packages
  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      const safety = evaluatePromptSafety(promptText);
      const opaPct = Math.round(regulatoryValidation.complianceScore);
      const riskPenalty = Math.max(0, (100 - opaPct) * 0.00055 + (100 - safety.safetyScore) * 0.0003);
      const predictedSSys = Number((0.038 + riskPenalty).toFixed(4));
      const predictedGSri = Number((0.027 + riskPenalty * 0.78).toFixed(4));
      updatePromptArchitectTelemetry({
        activeTemplateId: resolvedActiveTemplate?.id || 'active-draft',
        activeTemplateName: resolvedActiveTemplate?.name || 'Active System Prompt',
        branch: currentBranch,
        safetyScore: Math.round(safety.safetyScore),
        opaPassPct: opaPct,
        predictedSSys,
        predictedGSri,
        versionCount: versions.length,
        jurisdictions: activeRegulatoryJurisdictions,
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [
    promptText,
    resolvedActiveTemplate?.id,
    resolvedActiveTemplate?.name,
    currentBranch,
    versions.length,
    regulatoryValidation.complianceScore,
    activeRegulatoryJurisdictions,
    updatePromptArchitectTelemetry,
  ]);

  return (
    <div className="h-full flex flex-col space-y-3 max-w-[1600px] mx-auto pb-6">
      {/* Top Bar with Title, Governance Links, Branch Control & Focused 2-Tier Workspace Tabs */}
      <div className="space-y-2.5">
        <div className="flex justify-between items-start lg:items-center flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-slate-100 font-sans tracking-tight">
              Advanced Prompt Architect
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Design, govern, sandbox-test, and package prompt templates with live GIEN telemetry coupling.
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            {/* Live GIEN Governance Bridge Links */}
            <button
              type="button"
              onClick={() => navigate('/risk-indices')}
              className="px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-indigo-300 border border-indigo-800/70 transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
              title="Inspect how active prompt safety and OPA drift couple into GIEN S_sys and G-SRI"
            >
              <Activity className="w-3.5 h-3.5 text-indigo-400" />
              <span>Risk Indices ({promptArchitectTelemetry.predictedSSys.toFixed(3)})</span>
              <ArrowRight className="w-3 h-3" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/submission-packages')}
              className="px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-emerald-800/70 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Open Regulator Submission Package Builder with synced PromptArchitect versions & OSCAL evidence"
            >
              <PackageCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Submission Packages</span>
              <ArrowRight className="w-3 h-3" />
            </button>

            {/* Git Branch Selector */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsBranchDropdownOpen(!isBranchDropdownOpen)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 border transition-all ${
                  currentBranch === 'main'
                    ? 'bg-slate-900 hover:bg-slate-800 text-emerald-400 border-emerald-800/80 shadow-xs'
                    : 'bg-amber-950/80 hover:bg-amber-900 text-amber-300 border-amber-600/80 shadow-md animate-pulse'
                }`}
                title="Current Prompt Branch: Switch branches or create experimental variations"
              >
                <GitBranch className="w-3.5 h-3.5" />
                <span>{currentBranch}</span>
                {currentBranch === 'main' ? (
                  <span className="text-[10px] text-emerald-400/90 font-mono font-normal flex items-center gap-0.5">
                    <Lock className="w-2.5 h-2.5" /> prod
                  </span>
                ) : (
                  <span className="text-[10px] text-amber-300 font-bold px-1 rounded bg-amber-900/80 border border-amber-600/60">
                    exp
                  </span>
                )}
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {isBranchDropdownOpen && (
                <div className="absolute right-0 mt-1 w-72 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl z-50 p-2.5 space-y-1.5 font-mono text-xs">
                  <div className="px-2 py-1 text-[10px] uppercase tracking-wider text-slate-400 font-bold flex items-center justify-between border-b border-slate-800 pb-1.5">
                    <span>Prompt Branches</span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsBranchDropdownOpen(false);
                        setShowNewBranchModal(true);
                      }}
                      className="text-cyan-400 hover:text-cyan-300 flex items-center gap-0.5"
                    >
                      <Plus className="w-3 h-3" /> New Branch
                    </button>
                  </div>

                  <div className="max-h-48 overflow-y-auto space-y-1">
                    {branches.map((b) => (
                      <button
                        key={b.name}
                        type="button"
                        onClick={() => handleSwitchBranch(b.name)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between transition-colors ${
                          currentBranch === b.name
                            ? 'bg-cyan-950 text-cyan-300 font-bold border border-cyan-800/80'
                            : 'text-slate-300 hover:bg-slate-800/80'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          {b.name === 'main' ? (
                            <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <FlaskConical className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          )}
                          <div className="truncate">
                            <div className="truncate">{b.name}</div>
                            {b.description && (
                              <div className="text-[10px] text-slate-500 truncate font-sans">
                                {b.description}
                              </div>
                            )}
                          </div>
                        </div>
                        {currentBranch === b.name && (
                          <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>

                  {currentBranch !== 'main' && (
                    <div className="pt-2 border-t border-slate-800 flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsBranchDropdownOpen(false);
                          setShowMergeModal(true);
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg bg-emerald-950/70 hover:bg-emerald-900 text-emerald-300 border border-emerald-800/80 flex items-center gap-1.5 font-bold transition-colors"
                      >
                        <GitMerge className="w-3.5 h-3.5" />
                        <span>Merge &ldquo;{currentBranch}&rdquo; into Main</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => void handleOneClickRegulatorOscalPackage()}
              disabled={isExportingOscalPackage}
              className="px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white border border-emerald-400/50 shadow-sm whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              title="One-click regulator audit submission package: OSCAL 1.1.2 + OPA-Rego + SEC 17a-4 audit chain (.zip)"
            >
              {isExportingOscalPackage ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <PackageCheck className="w-3.5 h-3.5" />
              )}
              <span>{isExportingOscalPackage ? 'Packaging OSCAL...' : 'One-Click OSCAL Package'}</span>
            </button>

            <button
              type="button"
              onClick={handleGenerateComplianceReport}
              className="px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors bg-emerald-700 hover:bg-emerald-600 text-white shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
              title="Aggregate current template version, SEC 17a-4 audit logs, and benchmark results into a regulatory PDF"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Compliance PDF</span>
            </button>

            <button
              type="button"
              onClick={() => setShowMoreExportTools((prev) => !prev)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold flex items-center gap-1 border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                showMoreExportTools
                  ? 'bg-slate-800 text-cyan-300 border-cyan-700'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
              }`}
              title="Toggle additional export, voice dictation, and JSON-LD signing actions"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>More Actions</span>
              <ChevronDown className={`w-3 h-3 transition-transform ${showMoreExportTools ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        {/* Tier 1: 6 Focused Primary Workspace Groups */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-1.5 space-y-1.5">
          <div
            className="flex flex-wrap items-center gap-1"
            role="tablist"
            aria-label="PromptArchitect workspace groups"
          >
            {PROMPT_WORKSPACE_GROUPS.map((group) => {
              const isGroupActive = activeWorkspaceGroup === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  role="tab"
                  aria-selected={isGroupActive}
                  onClick={() => {
                    if (!group.tabs.includes(activeTab)) {
                      setActiveTab(group.defaultTab);
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isGroupActive
                      ? 'bg-cyan-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <span>{group.label}</span>
                  <span
                    className={`text-[10px] font-mono tabular-nums px-1.5 py-0.2 rounded ${
                      isGroupActive ? 'bg-cyan-700/80 text-cyan-100' : 'bg-slate-950 text-slate-400'
                    }`}
                  >
                    {group.tabs.length}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Tier 2: Contextual Sub-Tabs for the Active Group */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-800/80 px-1">
            <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Workspace sub-views">
              {activeWorkspaceGroup === 'author' && (
                <>
                  <button
                    onClick={() => setActiveTab('editor')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'editor' ? 'bg-slate-800 text-cyan-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Code className="w-3.5 h-3.5" /> Editor
                  </button>
                  <button
                    onClick={() => setActiveTab('split')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'split' ? 'bg-slate-800 text-emerald-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Columns className="w-3.5 h-3.5" /> Split View
                  </button>
                  <button
                    onClick={() => setActiveTab('preview')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'preview' ? 'bg-slate-800 text-emerald-300 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" /> Live Preview
                  </button>
                  <button
                    onClick={() => setActiveTab('variables')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'variables' ? 'bg-slate-800 text-cyan-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Variables
                  </button>
                  <button
                    onClick={() => setActiveTab('metadata-schema')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'metadata-schema' ? 'bg-slate-800 text-emerald-300 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Tag className="w-3.5 h-3.5 text-emerald-400" /> Metadata &amp; Tags
                  </button>
                  <button
                    onClick={() => setActiveTab('cot-builder')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'cot-builder' ? 'bg-slate-800 text-cyan-300 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <GitBranch className="w-3.5 h-3.5 text-cyan-400" /> CoT Builder
                  </button>
                  <button
                    onClick={() => setActiveTab('dynamic-templates')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'dynamic-templates' ? 'bg-slate-800 text-amber-300 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Dynamic Templates
                  </button>
                  <button
                    onClick={() => setActiveTab('wizard')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'wizard' ? 'bg-slate-800 text-violet-300 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Wand2 className="w-3.5 h-3.5 text-violet-400" /> Refinement Wizard
                  </button>
                  <button
                    onClick={() => setActiveTab('library')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'library' ? 'bg-slate-800 text-amber-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5 text-amber-400" /> Template Manager
                  </button>
                </>
              )}

              {activeWorkspaceGroup === 'testing' && (
                <>
                  <button
                    onClick={() => setActiveTab('sandbox')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'sandbox' ? 'bg-slate-800 text-amber-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <FlaskConical className="w-3.5 h-3.5 text-amber-400" /> Impact &amp; AI Sandbox
                  </button>
                  <button
                    onClick={() => setActiveTab('linter')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'linter' ? 'bg-slate-800 text-cyan-300 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" /> Prompt Linter
                  </button>
                  <button
                    onClick={() => setActiveTab('golden-eval')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'golden-eval' ? 'bg-slate-800 text-emerald-300 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <FlaskConical className="w-3.5 h-3.5 text-emerald-400" /> Golden Suite (52+)
                  </button>
                  <button
                    onClick={() => setActiveTab('validation')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'validation' ? 'bg-slate-800 text-amber-300 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Scale className="w-3.5 h-3.5 text-amber-400" /> Prompt Validation
                  </button>
                  <button
                    onClick={() => setActiveTab('quality')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'quality' ? 'bg-slate-800 text-cyan-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Quality Evaluator
                  </button>
                  <button
                    onClick={() => setActiveTab('testbench')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'testbench' ? 'bg-slate-800 text-amber-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <SplitSquareHorizontal className="w-3.5 h-3.5" /> Test Bench
                  </button>
                  <button
                    onClick={() => setActiveTab('abtest')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'abtest' ? 'bg-slate-800 text-cyan-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <SplitSquareHorizontal className="w-3.5 h-3.5" /> A/B Test
                  </button>
                  <button
                    onClick={() => setActiveTab('batch')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'batch' ? 'bg-slate-800 text-fuchsia-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <BarChart2 className="w-3.5 h-3.5" /> Batch Runner
                  </button>
                  <button
                    onClick={() => setActiveTab('benchmark')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'benchmark' ? 'bg-slate-800 text-indigo-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <SplitSquareHorizontal className="w-3.5 h-3.5 text-indigo-400" /> Benchmark Suite
                  </button>
                </>
              )}

              {activeWorkspaceGroup === 'versions' && (
                <>
                  <button
                    onClick={() => setActiveTab('versions')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'versions' ? 'bg-slate-800 text-emerald-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <GitCommit className="w-3.5 h-3.5" /> Versions
                  </button>
                  <button
                    onClick={() => setActiveTab('diff')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'diff' ? 'bg-slate-800 text-indigo-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <SplitSquareVertical className="w-3.5 h-3.5" /> Visual Diff
                  </button>
                  <button
                    onClick={() => setActiveTab('semantic-diff')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'semantic-diff' ? 'bg-slate-800 text-purple-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <SplitSquareVertical className="w-3.5 h-3.5 text-purple-400" /> Semantic Diff
                  </button>
                  <button
                    onClick={() => setActiveTab('timeline')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'timeline' ? 'bg-slate-800 text-emerald-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5 text-emerald-400" /> Version Timeline
                  </button>
                  <button
                    onClick={() => setActiveTab('history')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'history' ? 'bg-slate-800 text-fuchsia-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <History className="w-3.5 h-3.5" /> History ({history.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('voice')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'voice' ? 'bg-slate-800 text-cyan-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Mic className="w-3.5 h-3.5 text-cyan-400" /> Voice Reviews
                  </button>
                </>
              )}

              {activeWorkspaceGroup === 'governance' && (
                <>
                  <button
                    onClick={() => setActiveTab('dossier')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'dossier' ? 'bg-slate-800 text-cyan-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" /> Supervisory Dossier
                  </button>
                  <button
                    onClick={() => setActiveTab('ai-review')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'ai-review' ? 'bg-slate-800 text-rose-300 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-400" /> AI Review
                  </button>
                  <button
                    onClick={() => setActiveTab('risk-eval')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'risk-eval' ? 'bg-slate-800 text-cyan-300 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Activity className="w-3.5 h-3.5 text-cyan-400" /> Risk Eval Runner
                  </button>
                  <button
                    onClick={() => setActiveTab('roadmap')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'roadmap' ? 'bg-slate-800 text-violet-300 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5 text-violet-400" /> v2.4 Roadmap
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('rag');
                      setRagSubTab('docs');
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'rag' && ragSubTab === 'docs' ? 'bg-slate-800 text-emerald-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5 text-emerald-400" /> RAG Context ({isRAGEnabled ? `${linkedRAGDocIds.length}` : 'OFF'})
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('rag');
                      setRagSubTab('telemetry');
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'rag' && ragSubTab === 'telemetry' ? 'bg-slate-800 text-cyan-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Activity className="w-3.5 h-3.5 text-cyan-400" /> RAG Health
                  </button>
                  <button
                    onClick={() => setActiveTab('policy')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'policy' ? 'bg-slate-800 text-purple-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Sliders className="w-3.5 h-3.5 text-purple-400" /> Policy Simulator
                  </button>
                  <button
                    onClick={() => setActiveTab('audit')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'audit' ? 'bg-slate-800 text-emerald-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> NIST/ISO Audit
                  </button>
                  <button
                    onClick={() => setActiveTab('audit-log')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'audit-log' ? 'bg-slate-800 text-emerald-300 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5 text-emerald-400" /> SEC 17a-4 Audit Log ({governanceAuditLog.length})
                  </button>
                </>
              )}

              {activeWorkspaceGroup === 'insights' && (
                <>
                  <button
                    onClick={() => setActiveTab('analytics')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'analytics' ? 'bg-slate-800 text-cyan-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <BarChart2 className="w-3.5 h-3.5 text-cyan-400" /> Analytics
                  </button>
                  <button
                    onClick={() => setActiveTab('template-metrics')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'template-metrics' ? 'bg-slate-800 text-emerald-300 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Activity className="w-3.5 h-3.5 text-emerald-400" /> Template Metrics
                  </button>
                  <button
                    onClick={() => setActiveTab('drift')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'drift' ? 'bg-slate-800 text-amber-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <TrendingUp className="w-3.5 h-3.5 text-amber-400" /> Prompt Drift
                  </button>
                  <button
                    onClick={() => setActiveTab('safety')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'safety' ? 'bg-slate-800 text-cyan-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Activity className="w-3.5 h-3.5 text-cyan-400" /> Safety Trajectory
                  </button>
                  <button
                    onClick={() => setActiveTab('cost')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'cost' ? 'bg-slate-800 text-emerald-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <DollarSign className="w-3.5 h-3.5 text-emerald-400" /> Cost Forecaster
                  </button>
                  <button
                    onClick={() => setActiveTab('clusters')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'clusters' ? 'bg-slate-800 text-cyan-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Network className="w-3.5 h-3.5 text-cyan-400" /> Semantic Clusters
                  </button>
                  <button
                    onClick={() => setActiveTab('dependencies')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'dependencies' ? 'bg-slate-800 text-indigo-300 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Network className="w-3.5 h-3.5 text-indigo-400" /> Dependency Map
                  </button>
                  <button
                    onClick={() => setActiveTab('audience')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'audience' ? 'bg-slate-800 text-indigo-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5 text-indigo-400" /> Audience &amp; Use Cases
                  </button>
                </>
              )}

              {activeWorkspaceGroup === 'workspace' && (
                <>
                  <button
                    onClick={() => setActiveTab('export')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'export' ? 'bg-slate-800 text-emerald-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" /> Export (JSON/YAML)
                  </button>
                  <button
                    onClick={() => setActiveTab('collab')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'collab' ? 'bg-slate-800 text-emerald-400 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5 text-emerald-400" /> Shared Workspace
                  </button>
                  <button
                    onClick={() => setActiveTab('security')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'security' ? 'bg-slate-800 text-amber-300 shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <KeyRound className="w-3.5 h-3.5 text-amber-400" /> Security Settings
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400 tabular-nums">
              <span>
                Safety: <strong className={promptArchitectTelemetry.safetyScore >= 85 ? 'text-emerald-400' : 'text-amber-300'}>{promptArchitectTelemetry.safetyScore}/100</strong>
              </span>
              <span className="text-slate-700">&middot;</span>
              <span>
                OPA: <strong className="text-cyan-300">{promptArchitectTelemetry.opaPassPct}%</strong>
              </span>
              <span className="text-slate-700">&middot;</span>
              <button
                type="button"
                onClick={() => setShowVoiceModal(true)}
                className="px-2 py-0.5 rounded bg-rose-950/70 hover:bg-rose-900 text-rose-300 border border-rose-800/70 flex items-center gap-1 cursor-pointer"
                title="Voice-to-Text prompt dictation"
              >
                <Mic className="w-3 h-3" />
                <span>Voice</span>
              </button>
            </div>
          </div>

          {/* Expandable Secondary Export & Signing Action Tray */}
          {showMoreExportTools && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80 px-1">
              <button
                type="button"
                onClick={() => {
                  setShowPipelineExportModal(true);
                  void recordGovernanceAuditEvent({
                    eventType: 'REGULATORY_DEPLOYMENT',
                    actor: activePersona?.name || 'Lead Prompt Architect',
                    targetId: resolvedActiveTemplate?.id || 'cicd-pipeline',
                    targetName: resolvedActiveTemplate?.name || 'CI/CD Pipeline Export',
                    jurisdictions: resolvedActiveTemplate?.jurisdictions || ['SEC-17A-4'],
                    summary: `Initiated structured CI/CD regulatory deployment bundle export on branch "${currentBranch}".`,
                  });
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 bg-cyan-950/70 hover:bg-cyan-900/80 text-cyan-300 border border-cyan-800 cursor-pointer"
              >
                <FileCode className="w-3.5 h-3.5 text-cyan-400" />
                <span>CI/CD Export</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowSignedZipModal(true);
                  void recordGovernanceAuditEvent({
                    eventType: 'REGULATORY_DEPLOYMENT',
                    actor: activePersona?.name || 'Lead Prompt Architect',
                    targetId: 'signed-zip-mesh-bundle',
                    targetName: `Cross-Mesh Signed ZIP (${templates.length} templates)`,
                    jurisdictions: resolvedActiveTemplate?.jurisdictions || ['EU-AI-ACT', 'DORA', 'SEC-17A-4'],
                    summary: `Opened & staged cryptographically signed cross-mesh ZIP deployment archive (${templates.length} templates).`,
                  });
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 bg-emerald-950/70 hover:bg-emerald-900/80 text-emerald-300 border border-emerald-800 cursor-pointer"
              >
                <Archive className="w-3.5 h-3.5 text-emerald-400" />
                <span>Signed ZIP Bundle</span>
              </button>

              <button
                type="button"
                onClick={handleExportSignedJsonLd}
                className="px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 bg-indigo-950/70 hover:bg-indigo-900/80 text-indigo-300 border border-indigo-800 cursor-pointer"
              >
                <FileSignature className="w-3.5 h-3.5 text-indigo-400" />
                <span>Signed JSON-LD</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  void handleExportSelectedTemplatesOscalJson([
                    {
                      ...(resolvedActiveTemplate || {}),
                      name:
                        activeTemplateMeta?.name ||
                        resolvedActiveTemplate?.name ||
                        (activePersona?.name ? `${activePersona.name} Prompt Template` : 'Enterprise Prompt Template'),
                      draftContent: promptText,
                      versions: versions.slice(0, 10),
                    },
                  ])
                }
                className="px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 bg-cyan-950/70 hover:bg-cyan-900/80 text-cyan-200 border border-cyan-800 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                <span>Signed OSCAL JSON</span>
              </button>

              <button
                type="button"
                onClick={() => jsonLdFileInputRef.current?.click()}
                className="px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-cyan-400" />
                <span>Import JSON-LD</span>
              </button>
              <input
                ref={jsonLdFileInputRef}
                type="file"
                accept=".jsonld,.json,application/ld+json,application/json"
                onChange={handleImportSignedJsonLd}
                className="hidden"
              />

              <button
                onClick={handleDownloadTemplateJSON}
                className="px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-750 cursor-pointer"
              >
                <FileJson className="w-3.5 h-3.5 text-indigo-400" />
                <span>Download JSON</span>
              </button>

              <button
                type="button"
                onClick={() => void handleExportFullJsonBackupArchive()}
                className="px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 text-amber-200 hover:text-white bg-amber-950/70 hover:bg-amber-900 border border-amber-800/80 cursor-pointer"
              >
                <Archive className="w-3.5 h-3.5 text-amber-400" />
                <span>Backup All JSON</span>
              </button>

              <button
                onClick={handleExportPDF}
                className="px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 text-slate-300 hover:text-cyan-300 bg-slate-800 hover:bg-slate-750 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-cyan-400" />
                <span>Spec PDF</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const bundleTargets =
                    templates.length > 0
                      ? templates
                      : [
                          {
                            ...(resolvedActiveTemplate || {}),
                            name: resolvedActiveTemplate?.name || 'Active Prompt Template',
                            draftContent: promptText,
                            versions: versions.slice(0, 10),
                          },
                        ];
                  void handleExportSelectedTemplatesOscalZip(bundleTargets);
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 bg-emerald-900/70 hover:bg-emerald-800 text-emerald-200 border border-emerald-700 cursor-pointer"
              >
                <PackageCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Export All OSCAL Sealed ({Math.max(1, templates.length)})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('semantic-diff')}
                className="px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 bg-purple-950/70 hover:bg-purple-900 text-purple-200 border border-purple-700 cursor-pointer"
              >
                <SplitSquareVertical className="w-3.5 h-3.5 text-purple-400" />
                <span>Open Semantic Diff</span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  const lint = lintPromptTemplate(promptText);
                  const payload = {
                    schema: 'sentinel.prompt-analytics-bundle/v2.4',
                    exportedAt: new Date().toISOString(),
                    templateName: resolvedActiveTemplate?.name || 'Active Draft',
                    branch: currentBranch,
                    promptContent: promptText,
                    telemetry: promptArchitectTelemetry,
                    lintReport: {
                      score: lint.score,
                      estimatedTokens: lint.estimatedTokens,
                      estimatedWasteTokens: lint.estimatedWasteTokens,
                      criticalCount: lint.criticalCount,
                      warningCount: lint.warningCount,
                      infoCount: lint.infoCount,
                      variablesDetected: lint.variablesDetected,
                    },
                    versionCount: versions.length,
                  };
                  const raw = JSON.stringify(payload, null, 2);
                  const enc = new TextEncoder().encode(raw);
                  const hashBuf = await crypto.subtle.digest('SHA-256', enc);
                  const sha256 = Array.from(new Uint8Array(hashBuf))
                    .map((b) => b.toString(16).padStart(2, '0'))
                    .join('');
                  const sealed = {
                    ...payload,
                    cryptographicSeal: {
                      algorithm: 'SHA-256',
                      digest: sha256,
                      sealedBy: activePersona?.name || 'Lead Prompt Architect',
                    },
                  };
                  const blob = new Blob([JSON.stringify(sealed, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${(resolvedActiveTemplate?.name || 'active-prompt')
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '-')}.signed.analytics.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                  void recordGovernanceAuditEvent({
                    eventType: 'REGULATORY_DEPLOYMENT',
                    actor: activePersona?.name || 'Lead Prompt Architect',
                    targetId: sha256.slice(0, 12),
                    targetName: `Signed Analytics Bundle (${resolvedActiveTemplate?.name || 'Active Draft'})`,
                    jurisdictions: resolvedActiveTemplate?.jurisdictions || ['SEC-17A-4', 'EU-AI-ACT'],
                    summary: `Exported signed JSON analytics bundle (SHA-256 ${sha256.slice(0, 12)}..., lint ${lint.score}/100).`,
                  });
                  addToast('Downloaded cryptographically sealed analytics JSON bundle.', 'success');
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-200 border border-cyan-800 cursor-pointer"
              >
                <FileSignature className="w-3.5 h-3.5 text-cyan-400" />
                <span>Signed Analytics JSON</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Grid Workspace */}
      <div className="flex flex-col lg:flex-row gap-4 flex-1 h-[760px] min-h-[650px]">
        {/* Left Side: Persona & Templates Manager (Hidden in wide views) */}
        {activeTab !== 'history' &&
          activeTab !== 'diff' &&
          activeTab !== 'batch' &&
          activeTab !== 'dossier' &&
          activeTab !== 'split' &&
          activeTab !== 'safety' &&
          activeTab !== 'rag' &&
          activeTab !== 'audit' &&
          activeTab !== 'audit-log' &&
          activeTab !== 'security' &&
          activeTab !== 'abtest' &&
          activeTab !== 'library' &&
          activeTab !== 'clusters' &&
          activeTab !== 'dependencies' &&
          activeTab !== 'audience' &&
          activeTab !== 'analytics' &&
          activeTab !== 'template-metrics' &&
          activeTab !== 'sandbox' &&
          activeTab !== 'collab' &&
          activeTab !== 'wizard' &&
          activeTab !== 'linter' &&
          activeTab !== 'golden-eval' &&
          activeTab !== 'risk-eval' &&
          activeTab !== 'ai-review' &&
          activeTab !== 'roadmap' &&
          activeTab !== 'cot-builder' &&
          activeTab !== 'dynamic-templates' &&
          activeTab !== 'metadata-schema' && (
            <div className="w-full lg:w-[360px] shrink-0 flex flex-col gap-4 lg:h-full lg:overflow-y-auto pr-1">
              <div className="shrink-0 min-h-[220px]">
                <PersonaManager onApplyPersonaToPrompt={applyPersonaRefinementToPrompt} />
              </div>
              <div className="shrink-0 min-h-[260px]">
                <PromptTemplates
                  currentPromptDraft={promptText}
                  selectedJurisdiction={selectedJurisdictionFilter}
                  onJurisdictionFilterChange={setSelectedJurisdictionFilter}
                  customJurisdictions={customJurisdictions}
                  onAddCustomJurisdiction={(j) =>
                    setCustomJurisdictions((prev) => Array.from(new Set([...prev, j])))
                  }
                  activeTemplateId={resolvedActiveTemplate?.id || null}
                  onExportSelectedJsonLd={(chosen) => void handleExportSelectedTemplatesJsonLd(chosen)}
                  onExportSelectedOscalJson={(chosen) => void handleExportSelectedTemplatesOscalJson(chosen)}
                  onPreviewSelectedOscalJson={(chosen) => void handleOpenWorkspaceOscalPreview(chosen)}
                  onExportSelectedOscalZip={(chosen) => void handleExportSelectedTemplatesOscalZip(chosen)}
                  onExportSelectedVcsFormat={(chosen, fmt) =>
                    void handleExportSelectedTemplatesVcs(chosen, fmt)
                  }
                  onOpenClusterGraph={() => setActiveTab('clusters')}
                  onSelectTemplate={(content, tpl) => {
                    setActiveTemplateMeta(tpl || null);
                    if (tpl?.versions && tpl.versions.length > 0) {
                      setVersions((prev) => {
                        const existingIds = new Set(prev.map((v) => v.id));
                        const toMerge = tpl.versions!.filter((v) => !existingIds.has(v.id));
                        return toMerge.length > 0 ? [...toMerge, ...prev] : prev;
                      });
                    }
                    setUsageEvents(
                      recordTemplateUsageEvent({
                        templateId: tpl?.id || 'custom_draft',
                        templateName: tpl?.name || 'Template',
                        eventType: 'load',
                        tokens: Math.max(80, Math.ceil(content.length / 4)),
                      })
                    );
                    applyPromptWithBackup(content, `before loading "${tpl?.name || 'Template'}"`);
                    logComplianceInteraction({
                      page: 'PromptArchitect',
                      action: 'TEMPLATE_LOADED',
                      target: tpl?.name || 'Template',
                      actor: activePersona?.name || 'Lead Prompt Architect',
                      details: `Loaded template into editor (${content.length} chars).`,
                    });
                    const placeholders = Array.from(content.matchAll(/\{\{([a-zA-Z0-9_]+)\}\}/g)).map((m) => m[1]);
                    const uniquePlaceholders = Array.from(new Set(placeholders));
                    addToast(
                      uniquePlaceholders.length > 0
                        ? `Loaded "${tpl?.name || 'Template'}" with ${uniquePlaceholders.length} placeholders ({{${uniquePlaceholders.slice(0, 3).join('}}, {{')}}}). Fill variables in Template Preview or Split View.`
                        : `Template "${tpl?.name || 'Template'}" loaded into editor.`,
                      'info'
                    );
                  }}
                />
              </div>
              <div className="shrink-0">
                <TemplateDependencyGraph
                  templates={templates}
                  currentPrompt={promptText}
                  activeTemplateId={resolvedActiveTemplate?.id || null}
                  activeTemplateName={resolvedActiveTemplate?.name || 'Active Editor Draft'}
                  linkedRAGDocIds={linkedRAGDocIds}
                  onLoadTemplate={(content, tplName) => {
                    applyPromptWithBackup(content, `before loading "${tplName}" from sidebar dependency graph`);
                    setActiveTab('editor');
                    addToast(`Loaded "${tplName}" into editor from dependency graph.`, 'success');
                  }}
                  onExpandFullGraph={() => setActiveTab('dependencies')}
                />
              </div>
              <div className="shrink-0 min-h-[200px]">
                <SidebarHistory
                  versions={versions}
                  onSelectVersion={(content, ver) => {
                    applyPromptWithBackup(content, `before restoring "${ver?.description || 'Saved Version'}"`);
                    void recordGovernanceAuditEvent({
                      eventType: 'VERSION_RESTORED',
                      actor: activePersona?.name || 'Lead Prompt Architect',
                      targetId: ver?.id || 'sidebar-version',
                      targetName: resolvedActiveTemplate?.name || ver?.description || 'Saved Version',
                      jurisdictions: resolvedActiveTemplate?.jurisdictions || ['SEC-17A-4'],
                      summary: `Restored prompt iteration [${ver?.commitHash || ver?.id?.slice(0, 7) || 'HEAD'}] ("${ver?.description || 'Saved Version'}") from sidebar version history.`,
                      metadata: { branch: currentBranch, commitHash: ver?.commitHash || '' },
                    });
                    logComplianceInteraction({
                      page: 'PromptArchitect',
                      action: 'VERSION_RESTORED_SIDEBAR',
                      target: resolvedActiveTemplate?.name || ver?.description || 'Saved Version',
                      actor: activePersona?.name || 'Lead Prompt Architect',
                      details: `Restored sidebar snapshot [${ver?.commitHash || ver?.id?.slice(0, 7) || 'HEAD'}].`,
                    });
                    addToast(
                      `Restored "${ver?.description || 'Saved Version'}" (${new Date(ver?.timestamp || Date.now()).toLocaleTimeString()}).`,
                      'info'
                    );
                  }}
                  onSaveNamedVersion={(name) => {
                    editorBaselineRef.current = promptText;
                    handleQuickSaveVersion(name);
                  }}
                  onRenameVersion={handleRenameVersion}
                  onOpenSideBySideDiff={(versionId) => {
                    const fallbackTarget =
                      versions[0]?.id === versionId && versions[1]
                        ? versions[1].id
                        : 'current_draft';
                    setDiffPairIds({ originalId: versionId, modifiedId: fallbackTarget });
                    setActiveTab('diff');
                  }}
                  onLoadBlogExample={handleLoadBlogIdeasExample}
                  autoVersionEnabled={autoVersionOnModify}
                  onToggleAutoVersion={() => setAutoVersionOnModify((v) => !v)}
                  currentPrompt={promptText}
                />
              </div>
            </div>
          )}

        {/* Right Side: Workspace Panes */}
        {activeTab === 'dossier' ? (
          <div className="flex-1 min-w-0 overflow-y-auto">
            <SupervisoryDossier />
          </div>
        ) : activeTab === 'validation' ? (
          <div className="flex-1 min-w-0 rounded-xl overflow-y-auto border border-slate-800 shadow-xl bg-slate-900 p-4 space-y-4">
            <SystematicRefinerPanel
              promptText={promptText}
              activePersona={activePersona || null}
              templateName={resolvedActiveTemplate?.name || 'Active Prompt Draft'}
              workspaceTemplates={templates}
              savedLibraryItems={savedRefinedLibrary}
              onSaveLibraryItem={handleSaveRefinedLibraryItem}
              onDeleteLibraryItem={handleDeleteRefinedLibraryItem}
              onUpdateLibraryTags={handleUpdateRefinedLibraryTags}
              onUpdateLibraryCategory={handleUpdateRefinedLibraryCategory}
              autoRefineBeforeLlm={autoRefineBeforeLlm}
              onToggleAutoRefineBeforeLlm={setAutoRefineBeforeLlm}
              refinementHistory={refinementHistory}
              onRecordRefinementHistory={(entry) =>
                setRefinementHistory((prev) => [entry, ...prev].slice(0, 40))
              }
              onDeleteRefinementHistory={(id) =>
                setRefinementHistory((prev) => prev.filter((item) => item.id !== id))
              }
              onApplyPrompt={(nextPrompt, note) => applyPromptWithBackup(nextPrompt, note)}
              onOpenVisualDiffTab={handleOpenVisualDiffFromRefiner}
              onPromoteRefinedToTemplates={handlePromoteRefinedToTemplates}
            />
            <PromptValidationPanel
              promptText={promptText}
              hasPersona={!!activePersona}
              activePersona={activePersona || null}
              onApplyImprovement={(updated, note) => {
                applyPromptWithBackup(updated, note);
              }}
            />
          </div>
        ) : activeTab === 'preview' ? (
          <div className="flex-1 min-w-0 rounded-xl overflow-hidden border border-slate-800 shadow-xl">
            <PromptLivePreview
              promptText={promptText}
              knownVariables={knownVariables}
              activePersonaName={activePersona?.name}
              onApplyToEditor={(p) => {
                setPromptText(p);
                setActiveTab('editor');
              }}
              isRAGEnabled={isRAGEnabled}
              linkedRAGDocCount={linkedRAGDocIds.length}
              ragContextSnippet={ragContextSnippet}
            />
          </div>
        ) : activeTab === 'split' ? (
          <div className="flex-1 min-w-0 grid grid-cols-1 lg:grid-cols-2 gap-4 h-full">
            {/* Split Left: Editor & Safety Scoring */}
            <div className="flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl min-w-0">
              <div className="px-3.5 py-2 bg-slate-950 border-b border-slate-800 flex justify-between items-center shrink-0 flex-wrap gap-2">
                <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5 font-mono">
                  <Code className="w-4 h-4 text-cyan-400" /> Prompt Blueprint
                </span>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      setIsRAGEnabled(!isRAGEnabled);
                      addToast(
                        !isRAGEnabled
                          ? `RAG Context enabled with ${linkedRAGDocIds.length} linked documents.`
                          : 'RAG Context bypassed.',
                        !isRAGEnabled ? 'success' : 'info'
                      );
                    }}
                    className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold flex items-center gap-1 transition-colors ${
                      isRAGEnabled
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                    title="Toggle RAG Context"
                  >
                    <BookOpen className="w-2.5 h-2.5 text-cyan-400" />
                    <span>RAG: {isRAGEnabled ? 'ON' : 'OFF'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRAGModal(true)}
                    className="text-[10px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700 font-mono transition-colors"
                    title="Manage linked documentation files"
                  >
                    {linkedRAGDocIds.length} Docs
                  </button>
                  <button
                    type="button"
                    onClick={handleAddNegativeConstraints}
                    className="text-[10px] px-2 py-0.5 rounded bg-amber-950/60 text-amber-300 border border-amber-800 font-mono"
                    title="Add Negative Constraints"
                  >
                    + Constraints
                  </button>
                  <button
                    type="button"
                    onClick={handleAddUnderlyingAssumptions}
                    className="text-[10px] px-2 py-0.5 rounded bg-indigo-950/60 text-indigo-300 border border-indigo-800 font-mono"
                    title="Add Underlying Assumptions"
                  >
                    + Assumptions
                  </button>
                </div>
              </div>

              {/* Experimental Branch Warning Banner in Split View */}
              {currentBranch !== 'main' && (
                <div className="bg-amber-950/70 border-b border-amber-800/80 px-3 py-1.5 flex items-center justify-between flex-wrap gap-1 text-[11px] font-mono text-amber-200 shrink-0">
                  <div className="flex items-center gap-1.5">
                    <FlaskConical className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Branch: <strong className="text-white underline">{currentBranch}</strong> (Master Protected)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowMergeModal(true)}
                      className="px-2 py-0.5 bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-700 rounded font-bold transition-colors"
                    >
                      Merge to Main
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSwitchBranch('main')}
                      className="px-2 py-0.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-750 rounded transition-colors"
                    >
                      Return to Main
                    </button>
                  </div>
                </div>
              )}

              <div className="p-2 border-b border-slate-800/80 bg-slate-950/40 shrink-0">
                <SafetyScoreWidget promptText={promptText} onApplySanitized={handleApplyNeutralizedPrompt} />
              </div>

              <div className="flex-1 min-h-[260px] relative">
                <EnhancedPromptEditor
                  value={promptText}
                  onChange={setPromptText}
                  knownVariables={knownVariables}
                  placeholder="Draft your prompt template here. Variables like {{topic}} will appear in the Live Preview pane on the right..."
                  className="w-full h-full"
                  annotations={visibleInlineAnnotations}
                  onAddAnnotation={handleAddAnnotation}
                  onAddReply={handleAddReply}
                  onToggleResolve={handleToggleResolveAnnotation}
                  onDeleteAnnotation={handleDeleteAnnotation}
                  activeAnnotationLine={activeAnnotationLine}
                  onSelectAnnotationLine={setActiveAnnotationLine}
                  activeReviewer={activeReviewer}
                  onReviewerChange={setActiveReviewer}
                  flaggedLineMap={flaggedLineMap}
                />

                <div className="absolute bottom-3 right-3 pointer-events-auto z-20">
                  <TokenEstimator
                    text={promptText}
                    ragContextSnippet={ragContextSnippet}
                    isRAGEnabled={isRAGEnabled}
                  />
                </div>
              </div>

              <div className="px-3 py-2 bg-slate-950 border-t border-slate-800 flex justify-between items-center text-xs">
                <PromptAnalysisComponent
                  promptText={promptText}
                  hasPersona={!!activePersona}
                  onScoreUpdate={setQualityScore}
                />
                <button
                  onClick={handleSimulate}
                  className="px-3 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs"
                >
                  Simulate
                </button>
              </div>
            </div>

            {/* Split Right: Real-Time Live Preview Pane */}
            <div className="flex flex-col min-w-0 h-full">
              <PromptLivePreview
                promptText={promptText}
                knownVariables={knownVariables}
                activePersonaName={activePersona?.name}
                onApplyToEditor={(p) => setPromptText(p)}
                isRAGEnabled={isRAGEnabled}
                linkedRAGDocCount={linkedRAGDocIds.length}
                ragContextSnippet={ragContextSnippet}
              />
            </div>
          </div>
        ) : activeTab === 'history' ? (
          <div className="flex-1 min-w-0 flex flex-col rounded-xl overflow-hidden border border-slate-800 shadow-xl bg-slate-900">
            <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2 shrink-0">
              <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800 text-xs font-mono">
                <button
                  type="button"
                  onClick={() => setHistorySubTab('execution')}
                  className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                    historySubTab === 'execution'
                      ? 'bg-fuchsia-600 text-white font-bold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Entered &amp; Executed Prompts ({history.length})
                </button>
                <button
                  type="button"
                  onClick={() => setHistorySubTab('curated')}
                  className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                    historySubTab === 'curated'
                      ? 'bg-indigo-600 text-white font-bold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Saved Prompt Archive
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!promptText.trim()) {
                    addToast('Enter prompt text in the editor before logging to history.', 'warning');
                    return;
                  }
                  const score = Math.round(evaluatePromptSafety(promptText).safetyScore);
                  addHistoryRecord({
                    id: `manual_${Date.now()}`,
                    templateName: 'Manual Draft Entry',
                    promptContent: promptText,
                    variables: {},
                    result: '[Manual Draft Snapshot] Prompt captured for quick reuse or editing.',
                    timestamp: Date.now(),
                    personaId: activePersonaId || undefined,
                    personaName: activePersona?.name,
                    riskScore: score,
                  });
                  setHistorySubTab('execution');
                  addToast('Current editor prompt saved to Prompt History with timestamp.', 'success');
                }}
                className="px-3 py-1 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-700 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Log Active Editor Draft</span>
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-hidden">
              {historySubTab === 'execution' ? (
                <PromptHistory
                  currentDraft={promptText}
                  onLoadPrompt={(p) => {
                    setPromptText(p);
                    setActiveTab('editor');
                    addToast('Historical prompt loaded into editor for reuse/editing.', 'success');
                  }}
                />
              ) : (
                <PromptHistoryManager
                  currentPromptText={promptText}
                  onLoadAndEditPrompt={(p, title) => {
                    setPromptText(p);
                    setActiveTab('editor');
                    addToast(`Loaded past prompt "${title || 'Draft'}" into editor.`, 'success');
                  }}
                />
              )}
            </div>
          </div>
        ) : activeTab === 'diff' ? (
          <div className="flex-1 min-w-0 rounded-xl overflow-hidden border border-slate-800 shadow-xl">
            <PromptVisualDiffViewer
              currentPrompt={promptText}
              versions={versions}
              templates={templates}
              activeTemplateId={resolvedActiveTemplate?.id || null}
              initialOriginalId={diffPairIds.originalId}
              initialModifiedId={diffPairIds.modifiedId}
              onApplyToEditor={(c) => {
                setPromptText(c);
                editorBaselineRef.current = c;
                setActiveTab('editor');
                addToast('Loaded diff version into active prompt editor.', 'success');
              }}
              onRevertVersion={(payload: DiffRevertPayload) => {
                const nowMs = Date.now();
                const safety = evaluatePromptSafety(payload.content);
                const score = Math.round(safety.safetyScore);
                const hash =
                  payload.commitHash ||
                  deterministicShortCommitHash(`revert:${nowMs}:${payload.versionId}:${payload.content.slice(0, 64)}`);

                if (promptText.trim() && promptText.trim() !== payload.content.trim()) {
                  savePreviousVersionSnapshot(promptText, `auto-backup before revert to ${payload.versionLabel}`);
                }

                const restoredSnapshot: PromptVersion = {
                  id: `v_revert_${nowMs}_${hash}`,
                  content: payload.content,
                  timestamp: nowMs,
                  description: `Reverted to ${payload.versionLabel}`,
                  safetyTier: safety.riskTier === 'SAFE' ? 'Tier-1-Strict' : 'Tier-2-Caution',
                  businessUnit: resolvedActiveTemplate?.businessUnit || 'Engineering',
                  modelCompatibility: resolvedActiveTemplate?.modelCompatibility || 'Gemini-4-Hydrogen',
                  safetyScore: score,
                  branch: currentBranch,
                  commitHash: hash,
                  parentCommitHash: versions[0]?.commitHash,
                  author: activePersona?.name || 'Lead Prompt Architect',
                  refinementNote: `One-click diff revert to "${payload.versionLabel}".`,
                };

                editorBaselineRef.current = payload.content;
                setPromptText(payload.content);
                setVersions((prev) => [restoredSnapshot, ...prev]);
                setActiveSnapshotId(restoredSnapshot.id);

                const targetTpl =
                  (payload.templateId ? templates.find((t) => t.id === payload.templateId) : undefined) ||
                  (resolvedActiveTemplate?.id
                    ? templates.find((t) => t.id === resolvedActiveTemplate.id)
                    : undefined);
                if (targetTpl?.id) {
                  const updatedTpl = {
                    ...targetTpl,
                    draftContent: payload.content,
                    versions: [restoredSnapshot, ...(targetTpl.versions || [])].slice(0, 30),
                  };
                  updateTemplate(updatedTpl);
                  setActiveTemplateMeta(updatedTpl);
                }

                void recordGovernanceAuditEvent({
                  eventType: 'VERSION_RESTORED',
                  actor: activePersona?.name || 'Lead Prompt Architect',
                  targetId: payload.versionId,
                  targetName: payload.templateName || resolvedActiveTemplate?.name || payload.versionLabel,
                  jurisdictions: targetTpl?.jurisdictions || resolvedActiveTemplate?.jurisdictions || ['SEC-17A-4'],
                  summary: `Reverted active version to "${payload.versionLabel}" [${hash}] via Side-by-Side Diff Tool.`,
                  metadata: {
                    branch: currentBranch,
                    commitHash: hash,
                    restoredSnapshotId: restoredSnapshot.id,
                  },
                });
                logComplianceInteraction({
                  page: 'PromptArchitect',
                  action: 'DIFF_VERSION_REVERTED',
                  target: payload.templateName || resolvedActiveTemplate?.name || payload.versionLabel,
                  actor: activePersona?.name || 'Lead Prompt Architect',
                  details: `Reverted active template via side-by-side diff to "${payload.versionLabel}" [${hash}].`,
                });

                setActiveTab('editor');
                addToast(`Reverted active version to "${payload.versionLabel}".`, 'success');
              }}
            />
          </div>
        ) : activeTab === 'batch' ? (
          <div className="flex-1 min-w-0 space-y-4 overflow-y-auto">
            <BatchProcessor
              workspaceTemplates={templates}
              currentPrompt={promptText}
              onApplyOptimizedPrompt={(optimizedContent, title) => {
                applyPromptWithBackup(optimizedContent, `before loading batch-optimized "${title}"`);
                setActiveTab('editor');
                addToast(`Loaded safety-optimized "${title}" into active editor.`, 'success');
              }}
            />
            <div className="rounded-xl overflow-hidden border border-slate-800 shadow-xl">
              <BatchTestRunner currentPrompt={promptText} versions={versions} knownVariables={knownVariables} />
            </div>
          </div>
        ) : activeTab === 'safety' ? (
          <div className="flex-1 min-w-0 flex flex-col h-full rounded-xl overflow-hidden border border-slate-800 shadow-xl bg-slate-900 p-4">
            <PromptSafetyScoreChart
              versions={versions}
              currentDraftText={promptText}
              onSelectVersion={(v) => {
                setPromptText(v.content);
                setActiveTab('editor');
                addToast(`Loaded ${v.description} into editor.`, 'info');
              }}
              className="w-full h-full"
            />
          </div>
        ) : activeTab === 'rag' ? (
          <div className="flex-1 min-w-0 flex flex-col h-full rounded-xl overflow-hidden border border-slate-800 shadow-xl bg-slate-900">
            {/* RAG Sub-Tab Navigation Header */}
            <div className="p-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-slate-200 uppercase font-mono">
                  RAG Governance & Retrieval Context Architecture
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  ({linkedRAGDocIds.length} of {DEFAULT_RAG_DOCUMENTS.length} specs linked)
                </span>
              </div>
              <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => setRagSubTab('docs')}
                  className={`px-3 py-1 rounded text-xs font-bold font-mono transition-colors ${
                    ragSubTab === 'docs'
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800 shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Linked Policies & Specs ({linkedRAGDocIds.length})
                </button>
                <button
                  type="button"
                  onClick={() => setRagSubTab('telemetry')}
                  className={`px-3 py-1 rounded text-xs font-bold font-mono transition-colors cursor-pointer ${
                    ragSubTab === 'telemetry'
                      ? 'bg-indigo-950 text-indigo-300 border border-indigo-800 shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  RAGHealthMonitor Telemetry
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto min-h-0">
              {ragSubTab === 'docs' ? (
                <RAGContextManager
                  isRAGEnabled={isRAGEnabled}
                  onToggleRAG={setIsRAGEnabled}
                  linkedDocumentIds={linkedRAGDocIds}
                  onToggleLinkDocument={handleToggleLinkRAGDoc}
                  onInjectRAGToPrompt={handleInjectRAGToPrompt}
                  className="h-full border-none rounded-none"
                />
              ) : (
                <div className="p-4 space-y-5">
                  <RAGHealthMonitor
                    metricsPatch={ragStressPatch}
                    stressStatusSummary={ragStressSummary}
                    onResetStressPatch={() => {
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
                    }}
                  />
                  <RAGStressTest
                    onMetricsUpdate={(patch, summary) => {
                      setRagStressPatch(patch);
                      setRagStressSummary(summary);
                    }}
                    onResetMetrics={() => {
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
                    }}
                  />
                  <RAGHealthPanel />
                </div>
              )}
            </div>
          </div>
        ) : activeTab === 'abtest' ? (
          <div className="flex-1 min-w-0 rounded-xl overflow-hidden border border-slate-800 shadow-xl">
            <ABTestingBench
              initialPrompt={promptText}
              onApplyWinner={(winnerPrompt) => {
                setPromptText(winnerPrompt);
                setActiveTab('editor');
              }}
            />
          </div>
        ) : activeTab === 'audit' ? (
          <div className="flex-1 min-w-0 rounded-xl overflow-hidden border border-slate-800 shadow-xl bg-slate-900">
            <PromptComplianceAuditDashboard
              promptText={promptText}
              onApplyRemediation={(remediatedPrompt) => {
                setPromptText(remediatedPrompt);
                addToast('Remediated prompt applied.', 'info');
              }}
            />
          </div>
        ) : activeTab === 'audit-log' ? (
          <div className="flex-1 min-w-0 overflow-y-auto space-y-4">
            <ComplianceInteractionAuditPanel
              defaultPageFilter="PromptArchitect"
              title="PromptArchitect Interaction Audit Trail (localStorage)"
            />
            <GovernanceAuditLog />
          </div>
        ) : activeTab === 'versions' ? (
          <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl flex flex-col shadow-xl overflow-hidden min-w-0">
            <PromptVersionsTab
              promptText={promptText}
              setPromptText={(txt) => applyPromptWithBackup(txt, 'before version checkout')}
              versions={versions}
              setVersions={setVersions}
              setActiveTab={setActiveTab}
              onRestoreVersion={(ver) => {
                applyPromptWithBackup(ver.content, `before restoring "${ver.description}"`);
                void recordGovernanceAuditEvent({
                  eventType: 'VERSION_RESTORED',
                  actor: activePersona?.name || 'Lead Prompt Architect',
                  targetId: ver.id,
                  targetName: resolvedActiveTemplate?.name || ver.description,
                  jurisdictions: resolvedActiveTemplate?.jurisdictions || ['SEC-17A-4'],
                  summary: `Restored version [${ver.commitHash || ver.id.slice(0, 7)}] ("${ver.description}") from Versions manager.`,
                  metadata: { branch: currentBranch, commitHash: ver.commitHash || ver.id.slice(0, 7) },
                });
                logComplianceInteraction({
                  page: 'PromptArchitect',
                  action: 'VERSION_RESTORED_MANAGER',
                  target: resolvedActiveTemplate?.name || ver.description,
                  actor: activePersona?.name || 'Lead Prompt Architect',
                  details: `Restored version [${ver.commitHash || ver.id.slice(0, 7)}] ("${ver.description}").`,
                });
                addToast(
                  `Restored [${ver.commitHash || ver.id.slice(0, 7)}] ("${ver.description}").`,
                  'info'
                );
              }}
              onRecordVoiceForVersion={(versionId) => {
                setSelectedVoiceVersionId(versionId);
                setActiveTab('voice');
              }}
              onLoadBlogExample={handleLoadBlogIdeasExample}
              autoVersionEnabled={autoVersionOnModify}
              currentBranch={currentBranch}
              setCurrentBranch={setCurrentBranch}
              branches={branches}
              setBranches={setBranches}
              templates={templates}
              activeTemplateId={resolvedActiveTemplate?.id || null}
            />
          </div>
        ) : activeTab === 'drift' ? (
          <div className="flex-1 min-w-0 rounded-xl overflow-hidden border border-slate-800 shadow-xl bg-slate-900">
            <PromptDriftMonitor
              versions={versions}
              currentDraftText={promptText}
              onSelectVersion={(v) => {
                setPromptText(v.content);
                setActiveTab('editor');
                void recordGovernanceAuditEvent({
                  eventType: 'VERSION_RESTORED',
                  actor: activePersona?.name || 'Lead Prompt Architect',
                  targetId: v.id,
                  targetName: resolvedActiveTemplate?.name || v.description,
                  jurisdictions: resolvedActiveTemplate?.jurisdictions || ['SEC-17A-4'],
                  summary: `Reverted active prompt to version [${v.commitHash || v.id.slice(0, 7)}] ("${v.description}") via Drift Monitor.`,
                  metadata: { branch: currentBranch, commitHash: v.commitHash || v.id.slice(0, 7) },
                });
                addToast(`Reverted editor to version [${v.commitHash || v.id.slice(0, 7)}] ("${v.description}").`, 'success');
              }}
            />
          </div>
        ) : activeTab === 'library' ? (
          <div className="flex-1 min-w-0 rounded-xl overflow-hidden border border-slate-800 shadow-xl bg-slate-900">
            <TemplateLibrary
              onSelectTemplate={(content, title) => {
                setPromptText(content);
                setActiveTab('editor');
                addToast(`Loaded template "${title}" into editor.`, 'success');
              }}
              onSendToRefiner={(content, title) => {
                applyPromptWithBackup(content, `before sending "${title}" to Systematic Refiner`);
                setActiveTab('validation');
                logComplianceInteraction({
                  page: 'PromptArchitect',
                  action: 'LIBRARY_SENT_TO_REFINER',
                  target: title,
                  actor: activePersona?.name || 'Lead Prompt Architect',
                  details: `Sent regulatory compliance library template "${title}" directly into Systematic Refiner.`,
                });
                addToast(`Loaded "${title}" into Systematic Refiner.`, 'info');
              }}
              onExportOscalZipComplete={(result, chosen) => {
                void recordGovernanceAuditEvent({
                  eventType: 'REGULATORY_DEPLOYMENT',
                  actor: activePersona?.name || 'Lead Prompt Architect',
                  targetId: result.bundleUuid,
                  targetName: `${result.fileCount} Library Template${result.fileCount > 1 ? 's' : ''} (OSCAL 1.1.2 ZIP)`,
                  jurisdictions: ['EU-AI-ACT', 'DORA', 'NIST-AI-RMF'],
                  summary: `Bulk exported ${chosen.length} library template(s) as individual OSCAL 1.1.2 JSON files inside "${result.fileName}".`,
                  metadata: {
                    format: 'OSCAL-1.1.2-ZIP',
                    fileName: result.fileName,
                    count: result.fileCount,
                    averageComplianceScore: result.averageComplianceScore,
                    manifestSha256: result.manifestSha256,
                  },
                });
              }}
              onExportVcsComplete={(result, chosen) => {
                void recordGovernanceAuditEvent({
                  eventType: 'REGULATORY_DEPLOYMENT',
                  actor: activePersona?.name || 'Lead Prompt Architect',
                  targetId: `vcs-${result.sha256Digest.slice(0, 12)}`,
                  targetName: `${result.count} Library Template${result.count > 1 ? 's' : ''} (${result.format.toUpperCase()})`,
                  jurisdictions: ['EU-AI-ACT', 'DORA', 'NIST-AI-RMF'],
                  summary: `Exported ${chosen.length} library template(s) as ${result.format.toUpperCase()} ("${result.fileName}", SHA-256 ${result.sha256Digest.slice(0, 12)}...) for external version control.`,
                  metadata: {
                    format: `VCS-${result.format.toUpperCase()}`,
                    fileName: result.fileName,
                    count: result.count,
                    canonicalSha256: result.sha256Digest,
                  },
                });
              }}
            />
          </div>
        ) : activeTab === 'variables' ? (
          <div className="flex-1 min-w-0 rounded-xl overflow-hidden border border-slate-800 shadow-xl bg-slate-900">
            <PromptVariableLibrary
              currentPrompt={promptText}
              onInsertVariable={(tag) => {
                setPromptText((prev) => (prev ? prev + ' ' + tag : tag));
                setActiveTab('editor');
              }}
            />
          </div>
        ) : activeTab === 'semantic-diff' ? (
          <div className="flex-1 min-w-0 rounded-xl overflow-hidden border border-slate-800 shadow-xl bg-slate-900">
            <SemanticDiffViewer
              currentPrompt={promptText}
              branches={branches}
              branchDrafts={branchDrafts}
              versions={versions}
              templates={templates}
              activeTemplateId={resolvedActiveTemplate?.id || null}
              onApplyToEditor={(text) => {
                setPromptText(text);
                setActiveTab('editor');
                addToast('Applied baseline version to active editor.', 'info');
              }}
            />
          </div>
        ) : activeTab === 'export' ? (
          <div className="flex-1 min-w-0 space-y-4 overflow-y-auto pr-1">
            <div className="bg-slate-900 border border-emerald-800/60 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <PackageCheck className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-bold text-slate-100 font-mono">
                    One-Click OSCAL 1.1.2 Regulator Audit Submission Packager
                  </h3>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-700/70">
                    5-ARTIFACT ZIP · ECDSA P-256 + FIPS 204 CO-SIGNATURE
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Immediately compiles, evaluates, signs, and downloads OSCAL component-definition, OSCAL assessment-results, OPA-Rego evidence, SEC Rule 17a-4(f) WORM chain snapshot, and manifest.json.
                </p>
                {lastOscalPackageReceipt ? (
                  <div className="flex flex-wrap items-center gap-2 pt-1.5">
                    <CryptographicSealBadge
                      digest={lastOscalPackageReceipt.canonicalSha256}
                      algorithm="ECDSA P-256 + FIPS 204"
                      label="OSCAL Bundle Seal"
                    />
                    <span className="text-[11px] font-mono text-cyan-300 tabular-nums">
                      {lastOscalPackageReceipt.fileName} · Score {lastOscalPackageReceipt.complianceScore}/100 ({lastOscalPackageReceipt.regoStatus})
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-[11px] font-mono text-slate-400">
                      Each generated bundle receives a verified cryptographic seal badge upon signing.
                    </span>
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {!lastAiReviewGate ? (
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono border border-slate-700 bg-slate-950 text-slate-300">
                      AI Gate: Not Run Yet
                    </span>
                  ) : !isAiReviewFresh ? (
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono border border-amber-500/40 bg-amber-950/40 text-amber-300">
                      AI Gate: Stale (Prompt Edited — Re-Run Recommended)
                    </span>
                  ) : lastAiReviewGate.verdict === 'APPROVED' ? (
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold border border-emerald-500/40 bg-emerald-950/40 text-emerald-300">
                      AI Gate: APPROVED · {lastAiReviewGate.score}/100
                    </span>
                  ) : lastAiReviewGate.verdict === 'BLOCKED' ? (
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold border border-rose-500/40 bg-rose-950/40 text-rose-300">
                      AI Gate: BLOCKED · {lastAiReviewGate.score}/100 ({lastAiReviewGate.findingsCount} findings)
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold border border-amber-500/40 bg-amber-950/40 text-amber-300">
                      AI Gate: REVIEW REQUIRED · {lastAiReviewGate.score}/100
                    </span>
                  )}
                  {isAiReviewFresh && lastAiReviewGate?.verdict === 'BLOCKED' && (
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-mono text-rose-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={allowBlockedOscalOverride}
                        onChange={(e) => setAllowBlockedOscalOverride(e.target.checked)}
                        className="rounded border-rose-600 bg-slate-950 text-rose-500 focus:ring-0"
                      />
                      <span>Authorized Override (Logged)</span>
                    </label>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('ai-review')}
                  className="px-3 py-2.5 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 border border-rose-500/40 bg-rose-950/30 hover:bg-rose-900/40 text-rose-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                  <span>Run Pre-Deploy AI Review</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleOneClickRegulatorOscalPackage()}
                  disabled={isExportingOscalPackage || isOscalBlockedByReview}
                  className="px-4 py-2.5 rounded-lg text-xs font-mono font-bold flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white shadow-lg transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isExportingOscalPackage ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <PackageCheck className="w-4 h-4" />
                  )}
                  <span>
                    {isExportingOscalPackage
                      ? 'Compiling Package...'
                      : isOscalBlockedByReview
                      ? 'Blocked by AI Review'
                      : 'Download Regulator OSCAL ZIP'}
                  </span>
                </button>
              </div>
            </div>
            <EncryptedSubmissionExportCard
              packageTitle={resolvedActiveTemplate?.name || 'PromptArchitect Governance Package'}
              classification="CONFIDENTIAL · PROMPT ARCHIVE"
              complianceMetrics={{
                safetyScore: promptArchitectTelemetry.safetyScore,
                opaPassPct: promptArchitectTelemetry.opaPassPct,
                predictedSSys: promptArchitectTelemetry.predictedSSys,
                activeBranch: currentBranch,
                versionCount: versions.length,
                simulatedPlaceholderNotice: true,
              }}
              templates={
                templates.length > 0
                  ? templates.map((t) => ({
                      name: t.name || 'Saved Template',
                      category: t.category,
                      content: t.draftContent || promptText,
                      version: `${t.versions?.length || 1}`,
                    }))
                  : [{ name: 'Active Draft', content: promptText, version: 'draft' }]
              }
            />
            <TemplateVcsExportPanel
              workspaceTemplates={templates}
              versions={versions}
              currentPrompt={promptText}
              activeTemplateId={resolvedActiveTemplate?.id || null}
              activeBranch={currentBranch}
              actorName={activePersona?.name || 'Lead Prompt Architect'}
              onBackupAllJsonArchive={() => void handleExportFullJsonBackupArchive()}
              onExportLogged={(result, selectedItems) => {
                const isZip = result.fileName.endsWith('.zip');
                const selectedNames = selectedItems.map(
                  (item) => item.name || item.title || item.id || 'Template'
                );
                void recordGovernanceAuditEvent({
                  eventType: 'REGULATORY_DEPLOYMENT',
                  actor: activePersona?.name || 'Lead Prompt Architect',
                  targetId: `vcs-${result.sha256Digest.slice(0, 12)}`,
                  targetName: `${result.count} Template${result.count > 1 ? 's' : ''} (${result.format.toUpperCase()}${isZip ? ' ZIP' : ''})`,
                  jurisdictions: resolvedActiveTemplate?.jurisdictions || ['SEC-17A-4', 'EU-AI-ACT'],
                  summary: `Exported ${selectedNames.join(', ')} in ${result.format.toUpperCase()} (${isZip ? 'zip' : 'single'}) as "${result.fileName}" (SHA-256 ${result.sha256Digest.slice(0, 12)}...).`,
                  metadata: {
                    format: `VCS-${result.format.toUpperCase()}-${isZip ? 'ZIP' : 'SINGLE'}`,
                    fileName: result.fileName,
                    count: result.count,
                    canonicalSha256: result.sha256Digest,
                  },
                });
              }}
            />
            <div className="rounded-xl overflow-hidden border border-slate-800 shadow-xl bg-slate-900">
              <RegulatorExport
                currentPrompt={promptText}
                templateName={activePersona?.name || 'Omni-Sentinel-Production-Baseline'}
              />
            </div>
          </div>
        ) : activeTab === 'security' ? (
          <div className="flex-1 min-w-0 h-full overflow-y-auto pr-1">
            <PromptSecuritySettingsPanel
              actorName={activePersona?.name || 'Lead Prompt Architect'}
              onRotationLogged={(summary, metadata) =>
                void recordGovernanceAuditEvent({
                  eventType: 'REGULATORY_DEPLOYMENT',
                  actor: activePersona?.name || 'Lead Prompt Architect',
                  targetId: 'api-key-rotation-manager',
                  targetName: 'API Key Rotation Schedule',
                  jurisdictions: ['SEC-17A-4', 'DORA', 'NIST-AI-RMF'],
                  summary,
                  metadata,
                })
              }
            />
          </div>
        ) : activeTab === 'quality' ? (
          <div className="flex-1 min-w-0 space-y-4">
            <PromptQualityEvaluator
              promptText={promptText}
              hasPersona={Boolean(activePersona)}
              onApplyRemediation={(updated) => {
                setPromptText(updated);
                addToast('Remediation applied to prompt template.', 'success');
              }}
              selectedVersionId={currentBranch}
              versionName={activePersona?.name ? `${activePersona.name} Template` : 'Enterprise Production Baseline'}
              author="Lead AI Governance Prompt Architect"
            />
          </div>
        ) : activeTab === 'benchmark' ? (
          <div className="flex-1 min-w-0 space-y-4 overflow-y-auto">
            <div className="flex items-center justify-between flex-wrap gap-2 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5">
              <div className="text-xs font-mono text-slate-300 font-semibold">
                Benchmark Engine Mode
              </div>
              <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-lg p-1 text-xs font-mono">
                <button
                  type="button"
                  onClick={() => setBenchmarkViewMode('concurrent')}
                  className={`px-3 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    benchmarkViewMode === 'concurrent'
                      ? 'bg-cyan-600 text-white font-bold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  TemplateBenchmarkSuite (Concurrent)
                </button>
                <button
                  type="button"
                  onClick={() => setBenchmarkViewMode('matrix')}
                  className={`px-3 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    benchmarkViewMode === 'matrix'
                      ? 'bg-indigo-600 text-white font-bold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Multi-LLM Evaluation Matrix
                </button>
              </div>
            </div>

            {benchmarkViewMode === 'concurrent' ? (
              <TemplateBenchmarkSuite
                promptText={promptText}
                activeTemplateId={resolvedActiveTemplate?.id || null}
                externalVariableOverrides={dryRunVariables}
                externalSyncNonce={dryRunSyncNonce}
                onSelectWinningModel={(modelId) => {
                  addToast(`Promoted benchmark winner "${modelId}" for active template deployment.`, 'success');
                }}
                onGenerateComplianceReport={handleGenerateComplianceReport}
              />
            ) : (
              <PromptBenchmarkSuite
                promptText={promptText}
                onApplyModelRecommendation={(modelId) => {
                  addToast(`Primary model configuration updated to ${modelId}.`, 'info');
                }}
              />
            )}
          </div>
        ) : activeTab === 'analytics' ? (
          <div className="flex-1 min-w-0 h-full overflow-hidden">
            <PromptPerformanceAnalytics
              versions={versions}
              currentPrompt={promptText}
              activeTemplateName={
                activeTemplateMeta?.name ||
                resolvedActiveTemplate?.name ||
                (activePersona?.name ? `${activePersona.name} Prompt` : 'Enterprise Production Baseline')
              }
              activeBranch={currentBranch}
              onInspectVersion={(v) => {
                handleToggleEditorVersion(v.id);
                setActiveTab('editor');
              }}
            />
          </div>
        ) : activeTab === 'template-metrics' ? (
          <div className="flex-1 min-w-0 h-full overflow-y-auto">
            <TemplateMetricsPanel
              activeTemplateId={resolvedActiveTemplate?.id || null}
              onSelectTemplateForEditing={(tpl) => {
                setActiveTemplateMeta(tpl);
                const tplId = tpl.id || 'custom_draft';
                const tplName = tpl.name || 'Template';
                const targetContent = tpl.draftContent || tpl.versions?.[0]?.content || '';
                if (targetContent) {
                  applyPromptWithBackup(targetContent, `before loading "${tplName}" from Template Metrics`);
                }
                setUsageEvents(
                  recordTemplateUsageEvent({
                    templateId: tplId,
                    templateName: tplName,
                    eventType: 'load',
                    tokens: Math.max(80, Math.ceil(targetContent.length / 4)),
                  })
                );
                setActiveTab('editor');
              }}
            />
          </div>
        ) : activeTab === 'sandbox' ? (
          <div className="flex-1 min-w-0 h-full overflow-hidden">
            <PromptImpactSandbox
              committedPrompt={promptText}
              templateName={resolvedActiveTemplate?.name || 'Active Draft'}
              jurisdictions={resolvedActiveTemplate?.jurisdictions || ['EU-AI-ACT', 'DORA', 'SEC-17A-4']}
              versions={versions}
              onApplyToEditor={(sandboxText, note) => {
                applyPromptWithBackup(sandboxText, note || 'applied from Prompt Sandbox');
                setActiveTab('editor');
                addToast('Applied sandbox prompt to active editor.', 'info');
              }}
              onCommitSandboxPrompt={(sandboxText, note) => {
                applyPromptWithBackup(sandboxText, note);
                editorBaselineRef.current = sandboxText;
                handleQuickSaveVersion(note);
                setActiveTab('editor');
                addToast(`Committed OPA-simulated prompt version "${note}" to history.`, 'success');
              }}
              onSandboxRun={(summary) => {
                updatePromptArchitectTelemetry({
                  sandboxRunCount: (promptArchitectTelemetry.sandboxRunCount || 0) + 1,
                  lastSandboxMode: summary.mode,
                  lastSandboxModel: summary.modelUsed,
                  lastSandboxLatencyMs: summary.latencyMs,
                  safetyScore: summary.safetyScore,
                  opaPassPct: summary.opaPassPct,
                  predictedSSys: summary.predictedSSys,
                });
              }}
            />
          </div>
        ) : activeTab === 'metadata-schema' ? (
          <div className="flex-1 min-w-0 h-full overflow-y-auto pr-1">
            <TemplateMetadataSchemaEditor
              templateId={resolvedActiveTemplate?.id || null}
              templateName={resolvedActiveTemplate?.name || 'Active Draft'}
              onMetadataChange={() => {
                addToast('Saved template metadata schema and classification tags.', 'success');
              }}
            />
          </div>
        ) : activeTab === 'cot-builder' ? (
          <div className="flex-1 min-w-0 h-full overflow-y-auto pr-1">
            <ChainOfThoughtBuilder
              onApplyToEditor={(generated, note) => {
                applyPromptWithBackup(generated, note);
                setActiveTab('editor');
                addToast('Applied Chain-of-Thought prompt to active editor.', 'success');
              }}
              onSaveAsVersion={(name, generated) => {
                applyPromptWithBackup(generated, name);
                handleQuickSaveVersion(name);
                addToast(`Saved "${name}" as a new version snapshot.`, 'success');
              }}
              onOpenInSandbox={(generated) => {
                applyPromptWithBackup(generated, 'staged from CoT Builder');
                setActiveTab('sandbox');
              }}
            />
          </div>
        ) : activeTab === 'dynamic-templates' ? (
          <div className="flex-1 min-w-0 h-full overflow-y-auto pr-1">
            <DynamicTemplateBuilder
              onApplyToEditor={(generated, note) => {
                applyPromptWithBackup(generated, note);
                setActiveTab('editor');
                addToast('Applied interpolated dynamic template to active editor.', 'success');
              }}
              onOpenInSandbox={(generated) => {
                applyPromptWithBackup(generated, 'staged from Dynamic Template Builder');
                setActiveTab('sandbox');
              }}
            />
          </div>
        ) : activeTab === 'wizard' ? (
          <div className="flex-1 min-w-0 h-full overflow-y-auto pr-1">
            <PromptRefinementWizard
              initialPrompt={promptText}
              onApplyToEditor={(generated, title) => {
                applyPromptWithBackup(generated, title ? `wizard: ${title}` : 'applied from Refinement Wizard');
                setActiveTab('editor');
                addToast('Applied wizard-refined prompt to active editor.', 'success');
              }}
              onSaveAsTemplate={(name, generated) => {
                applyPromptWithBackup(generated, `wizard template: ${name}`);
                handleQuickSaveVersion(`Wizard: ${name}`);
                addToast(`Saved "${name}" as a new version snapshot.`, 'success');
              }}
              onOpenInSandbox={(generated) => {
                applyPromptWithBackup(generated, 'staged from Refinement Wizard');
                setActiveTab('sandbox');
              }}
            />
          </div>
        ) : activeTab === 'linter' ? (
          <div className="flex-1 min-w-0 h-full overflow-y-auto pr-1">
            <PromptLinterPanel
              promptContent={promptText}
              templateName={resolvedActiveTemplate?.name || 'Active Draft'}
              onApplyPrompt={(updated, reason) => {
                applyPromptWithBackup(updated, reason);
                addToast(reason, 'success');
              }}
            />
          </div>
        ) : activeTab === 'golden-eval' ? (
          <div className="flex-1 min-w-0 h-full overflow-y-auto pr-1">
            <GoldenBatchEvalHarness
              promptContent={promptText}
              templateName={resolvedActiveTemplate?.name || 'Active Draft'}
            />
          </div>
        ) : activeTab === 'ai-review' ? (
          <div className="flex-1 min-w-0 h-full overflow-y-auto pr-1">
            <AutomatedComplianceReviewPanel
              promptContent={promptText}
              templateName={resolvedActiveTemplate?.name || 'Active Draft'}
              jurisdictions={resolvedActiveTemplate?.jurisdictions || ['EU-AI-ACT', 'DORA', 'NIST-AI-RMF']}
              onApplyRewrite={(updated, reason) => {
                applyPromptWithBackup(updated, reason);
                addToast(reason, 'success');
              }}
              onReviewComplete={(summary) => {
                setLastAiReviewGate(summary);
                setAllowBlockedOscalOverride(false);
              }}
            />
          </div>
        ) : activeTab === 'risk-eval' ? (
          <div className="flex-1 min-w-0 h-full overflow-y-auto pr-1">
            <SystemicRiskEvalRunner
              activePrompt={promptText}
              activeVersionLabel={versions[0]?.description || 'Active Draft'}
              versions={versions.map((v, idx) => ({
                id: v.id,
                version: v.description || `v${versions.length - idx}.0`,
                content: v.content,
              }))}
            />
          </div>
        ) : activeTab === 'roadmap' ? (
          <div className="flex-1 min-w-0 h-full overflow-y-auto pr-1">
            <SentinelRoadmapV24Panel />
          </div>
        ) : activeTab === 'collab' ? (
          <div className="flex-1 min-w-0 h-full overflow-hidden">
            <PromptSharedWorkspace
              activePromptText={promptText}
              templateName={resolvedActiveTemplate?.name || 'Active Draft'}
              onSyncToArchitect={(sharedContent) => {
                applyPromptWithBackup(sharedContent, 'before syncing collaborative workspace revision');
                setActiveTab('editor');
              }}
            />
          </div>
        ) : activeTab === 'timeline' ? (
          <div className="flex-1 min-w-0 space-y-4">
            <PromptVersionHistoryTimeline
              versions={versions}
              branches={branches}
              currentBranch={currentBranch}
              currentPromptText={promptText}
              onRestoreVersion={(ver) => {
                applyPromptWithBackup(ver.content, `before timeline restore of "${ver.description}"`);
                void recordGovernanceAuditEvent({
                  eventType: 'VERSION_RESTORED',
                  actor: activePersona?.name || 'Lead Prompt Architect',
                  targetId: ver.id,
                  targetName: resolvedActiveTemplate?.name || ver.description,
                  jurisdictions: resolvedActiveTemplate?.jurisdictions || ['SEC-17A-4'],
                  summary: `Restored snapshot [${ver.commitHash || ver.id.slice(0, 7)}] ("${ver.description}") from Branch Tree & Version Timeline.`,
                  metadata: { branch: ver.branch || currentBranch, commitHash: ver.commitHash || ver.id.slice(0, 7) },
                });
                addToast(`Restored version snapshot into active editor.`, 'success');
              }}
              onSaveNewVersion={(name, note) => {
                editorBaselineRef.current = promptText;
                handleQuickSaveVersion(note || name);
              }}
              onCompareForks={(vA, vB) => {
                const originalId = vA.timestamp <= vB.timestamp ? vA.id : vB.id;
                const modifiedId = originalId === vA.id ? vB.id : vA.id;
                setDiffPairIds({ originalId, modifiedId });
                setActiveTab('diff');
                addToast(
                  `Comparing fork [${(vA.commitHash || vA.id).slice(0, 7)}] vs [${(vB.commitHash || vB.id).slice(0, 7)}] side-by-side.`,
                  'info'
                );
              }}
            />
          </div>
        ) : activeTab === 'policy' ? (
          <div className="flex-1 min-w-0 space-y-4">
            <PolicySimulator
              promptText={promptText}
              onApplyPolicyInjection={(injected) => {
                setPromptText(injected);
              }}
            />
          </div>
        ) : activeTab === 'voice' ? (
          <div className="flex-1 min-w-0 space-y-4">
            {(() => {
              const targetVersion =
                versions.find((v) => v.id === selectedVoiceVersionId) || versions[0] || null;
              return (
                <VoiceAnnotationRecorder
                  currentVersionId={targetVersion?.commitHash || targetVersion?.id || 'Active Draft'}
                  versions={versions}
                  selectedVersionId={targetVersion?.id}
                  onSelectVersionId={(id) => setSelectedVoiceVersionId(id)}
                  existingAnnotations={targetVersion?.voiceAnnotations || []}
                  promptTitle={resolvedActiveTemplate?.name || 'Active System Prompt'}
                  onSaveAnnotation={(newAnnotation) => {
                    if (targetVersion) {
                      const updated = versions.map((v) => {
                        if (v.id === targetVersion.id) {
                          const existing = v.voiceAnnotations || [];
                          return {
                            ...v,
                            refinementNote: v.refinementNote
                              ? `${v.refinementNote} | [Voice Review: ${newAnnotation.transcript}]`
                              : `Voice Review: ${newAnnotation.transcript}`,
                            voiceAnnotations: [newAnnotation, ...existing],
                          };
                        }
                        return v;
                      });
                      setVersions(updated);
                      void recordGovernanceAuditEvent({
                        eventType: 'VOICE_REVIEW_ATTACHED',
                        actor: newAnnotation.author,
                        targetId: targetVersion.id,
                        targetName: `${resolvedActiveTemplate?.name || 'Prompt'} [${targetVersion.commitHash || targetVersion.id.slice(0, 7)}]`,
                        jurisdictions: resolvedActiveTemplate?.jurisdictions || ['SEC-17A-4'],
                        summary: `Attached transcribed ${newAnnotation.category} voice review (${newAnnotation.durationSeconds}s) to iteration "${targetVersion.description}".`,
                      });
                    } else {
                      handleQuickSaveVersion(`Voice Review: ${newAnnotation.transcript.slice(0, 45)}...`);
                    }
                  }}
                  onDeleteAnnotation={(annId) => {
                    const updated = versions.map((v) => ({
                      ...v,
                      voiceAnnotations: (v.voiceAnnotations || []).filter((a) => a.id !== annId),
                    }));
                    setVersions(updated);
                    addToast('Spoken annotation removed from version metadata.', 'info');
                  }}
                />
              );
            })()}
          </div>
        ) : activeTab === 'cost' ? (
          <div className="flex-1 min-w-0 space-y-4">
            <TokenCostCalculator
              promptText={promptText}
              templateName="Active System Prompt"
              onSelectModel={(modelId) => {
                addToast(`Default deployment model updated to ${modelId}.`, 'info');
              }}
            />
            <PromptCostForecaster promptText={promptText} />
          </div>
        ) : activeTab === 'clusters' ? (
          <div className="flex-1 min-w-0 h-full overflow-hidden">
            <PromptSemanticClustering
              templates={templates}
              onLoadTemplate={(content, title) => {
                applyPromptWithBackup(content, `before loading clustered template "${title}"`);
                setActiveTab('editor');
                addToast(`Loaded "${title}" from Semantic Cluster map into editor.`, 'success');
              }}
              onCompareTemplates={(content, title) => {
                applyPromptWithBackup(content, `before semantic overlap comparison of "${title}"`);
                setActiveTab('diff');
                addToast(`Loaded "${title}" into Version Diff view for overlap review.`, 'info');
              }}
            />
          </div>
        ) : activeTab === 'dependencies' ? (
          <div className="flex-1 min-w-0 h-full overflow-hidden">
            <PromptDependencyGraph
              templates={templates}
              savedRefinedItems={savedRefinedLibrary}
              currentPrompt={promptText}
              activeTemplateId={resolvedActiveTemplate?.id || null}
              linkedRAGDocIds={linkedRAGDocIds}
              onLoadTemplate={(content, title) => {
                applyPromptWithBackup(content, `before loading "${title}" from Dependency Map`);
                setActiveTab('editor');
                addToast(`Loaded "${title}" into editor from Dependency Map.`, 'success');
              }}
              onSendToRefiner={(content, title) => {
                applyPromptWithBackup(content, `before refining "${title}" from Dependency Map`);
                setActiveTab('validation');
                addToast(`Opened "${title}" in Systematic Refiner.`, 'info');
              }}
              onSelectRagDoc={() => {
                setActiveTab('rag');
                setRagSubTab('docs');
              }}
            />
          </div>
        ) : activeTab === 'audience' ? (
          <div className="flex-1 min-w-0 h-full overflow-hidden">
            <TargetAudienceUseCases
              onApplyScenarioPrompt={(content, title) => {
                applyPromptWithBackup(content, `before loading scenario blueprint "${title}"`);
                setActiveTab('editor');
              }}
              onJumpToTab={(tabId) => {
                setActiveTab(tabId as typeof activeTab);
              }}
            />
          </div>
        ) : (
          <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl flex flex-col shadow-xl overflow-hidden min-w-0">
            {/* Workspace Header */}
            <div className="p-3.5 border-b border-slate-800 flex justify-between items-center bg-slate-950 shrink-0">
              <h2 className="text-slate-100 font-semibold text-sm flex items-center gap-2">
                {activeTab === 'editor' ? (
                  <>
                    <Code className="w-4 h-4 text-cyan-400" /> Interactive Prompt Architecture & Governance
                  </>
                ) : (
                  <>
                    <SplitSquareHorizontal className="w-4 h-4 text-amber-400" /> Multi-Persona Test Bench
                  </>
                )}
              </h2>
              <div className="flex items-center gap-2.5 text-xs text-slate-500 font-mono flex-wrap">
                {activeTemplateMetricSummary && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('template-metrics')}
                    className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] text-cyan-300 transition-colors cursor-pointer tabular-nums whitespace-nowrap shrink-0"
                    title="Open dedicated Template Metrics panel"
                  >
                    <Activity className="w-3 h-3 text-emerald-400" />
                    <span>{activeTemplateMetricSummary.usageCount} uses</span>
                    <span className="text-slate-600">&middot;</span>
                    <span>{activeTemplateMetricSummary.avgResponseTimeMs} ms avg</span>
                    <span className="text-slate-600">&middot;</span>
                    <span className="text-emerald-400">{activeTemplateMetricSummary.successRatePct}% pass</span>
                  </button>
                )}
                <span className="flex items-center gap-1 text-emerald-400 whitespace-nowrap shrink-0">
                  <CheckCircle className="w-3 h-3" /> EAIP Sentinel: Online
                </span>
              </div>
            </div>

            <div className="flex-1 flex flex-col relative bg-slate-950 overflow-y-auto p-4 gap-3">
              {/* System Prompt Instruction Header (Editor Only) */}
              {activeTab === 'editor' && (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 shrink-0 shadow-sm">
                  <div className="flex justify-between items-start mb-1.5">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                      <Settings className="w-3 h-3" /> Bound Persona System Injection
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowTemplatePreviewModal(true)}
                        className="px-2.5 py-1 rounded-lg bg-indigo-950/80 hover:bg-indigo-900 text-indigo-300 border border-indigo-800 text-[10px] font-mono font-bold flex items-center gap-1.5 transition-colors shadow-xs"
                        title="Preview template with filled placeholders before saving"
                      >
                        <Eye className="w-3 h-3 text-indigo-400" />
                        <span>Template Preview</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowVoiceModal(true)}
                        className="px-2.5 py-1 rounded-lg bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800 text-[10px] font-mono font-bold flex items-center gap-1.5 transition-colors shadow-xs"
                        title="Voice-to-Text template generation via Web Speech API"
                      >
                        <Mic className="w-3 h-3 text-rose-400" />
                        <span>Voice Dictate</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowPipelineExportModal(true)}
                        className="px-2.5 py-1 rounded-lg bg-cyan-950/80 hover:bg-cyan-900 text-cyan-300 border border-cyan-800 text-[10px] font-mono font-bold flex items-center gap-1.5 transition-colors shadow-xs"
                        title="Export prompt specification as JSON/YAML for CI/CD"
                      >
                        <FileCode className="w-3 h-3 text-cyan-400" />
                        <span>CI/CD Export</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowQuickSaveModal(true)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 text-[10px] font-mono font-bold flex items-center gap-1.5 transition-colors shadow-xs"
                        title="Save the current prompt state as a new version with an optional note and timestamp"
                      >
                        <Save className="w-3 h-3 text-emerald-400" />
                        <span>Save Version</span>
                      </button>
                      {activePersona && (
                        <button
                          type="button"
                          onClick={() => applyPersonaRefinementToPrompt(activePersona)}
                          className="px-2.5 py-1 rounded-lg bg-fuchsia-950/80 hover:bg-fuchsia-900 text-fuchsia-300 border border-fuchsia-800 text-[10px] font-mono font-bold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer whitespace-nowrap shrink-0"
                          title={`Incorporate ${activePersona.name}'s perspective, constraints, and vocabulary into the prompt`}
                        >
                          <Sparkles className="w-3 h-3 text-fuchsia-400" />
                          <span>Refine with Persona</span>
                        </button>
                      )}
                      <div
                        className={`text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 ${
                          saveStatus === 'Saved'
                            ? 'text-emerald-400'
                            : saveStatus === 'Error'
                            ? 'text-rose-400'
                            : 'text-amber-400 animate-pulse'
                        }`}
                      >
                        {saveStatus === 'Saved' && <CheckCircle className="w-3 h-3" />}
                        {saveStatus === 'Error' && <ShieldAlert className="w-3 h-3" />}
                        {saveStatus}
                      </div>
                    </div>
                  </div>
                  {activePersona ? (
                    <div
                      className={`font-mono text-xs leading-relaxed border-l-2 pl-3 ${getThemeColor(
                        activePersona.colorTheme
                      )} opacity-95`}
                    >
                      <span className="font-bold text-white">Role: {activePersona.name}</span> —{' '}
                      {activePersona.description}
                      <span className="mx-2 text-slate-600">|</span>
                      <span className="text-slate-300">Tone: {activePersona.tone}</span>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500 italic">
                      No persona selected. Execution defaults to unconstrained output.
                    </div>
                  )}
                </div>
              )}

              {/* Regulatory Jurisdiction Tagging & Sidebar Synchronization Bar */}
              {activeTab === 'editor' && (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 shrink-0 space-y-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2 text-xs font-mono">
                      <Globe className="w-3.5 h-3.5 text-cyan-400" />
                      <span className="font-bold text-slate-200">
                        Regulatory Jurisdictions
                      </span>
                      <span className="text-slate-400">
                        Template:{' '}
                        <strong className="text-cyan-300">
                          {resolvedActiveTemplate?.name || 'None Selected'}
                        </strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-mono text-slate-400">Sidebar Filter:</span>
                      <select
                        value={selectedJurisdictionFilter}
                        onChange={(e) => setSelectedJurisdictionFilter(e.target.value)}
                        className="bg-slate-950 border border-cyan-900/70 rounded-lg px-2.5 py-1 text-xs font-mono text-cyan-300 outline-none focus:border-cyan-500"
                      >
                        <option value="All">All Jurisdictions</option>
                        {customJurisdictions.map((jur) => (
                          <option key={jur} value={jur}>
                            {jur}
                          </option>
                        ))}
                      </select>
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          value={newJurisdictionDraft}
                          onChange={(e) => setNewJurisdictionDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const clean = newJurisdictionDraft.trim().toUpperCase().replace(/\s+/g, '-');
                              if (!clean) return;
                              setCustomJurisdictions((prev) => Array.from(new Set([...prev, clean])));
                              handleToggleJurisdictionOnActiveTemplate(clean);
                              setNewJurisdictionDraft('');
                            }
                          }}
                          placeholder="Add code (e.g.FINRA)"
                          className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-[11px] font-mono text-slate-200 outline-none focus:border-cyan-500 w-32 uppercase"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const clean = newJurisdictionDraft.trim().toUpperCase().replace(/\s+/g, '-');
                            if (!clean) return;
                            setCustomJurisdictions((prev) => Array.from(new Set([...prev, clean])));
                            handleToggleJurisdictionOnActiveTemplate(clean);
                            setNewJurisdictionDraft('');
                          }}
                          className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 text-[11px] font-mono font-bold cursor-pointer whitespace-nowrap shrink-0"
                        >
                          + Tag
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {customJurisdictions.map((jur) => {
                      const isTagged = (resolvedActiveTemplate?.jurisdictions || []).includes(jur);
                      return (
                        <button
                          key={jur}
                          type="button"
                          onClick={() => handleToggleJurisdictionOnActiveTemplate(jur)}
                          className={`px-2 py-1 rounded-md text-[11px] font-mono border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            isTagged
                              ? 'bg-cyan-600 border-cyan-500 text-white font-bold'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-cyan-300 hover:border-cyan-800'
                          }`}
                          title={`Toggle ${jur} jurisdiction association on ${resolvedActiveTemplate?.name || 'template'}`}
                        >
                          {isTagged ? '✓ ' : '+ '}
                          {jur}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Real-Time Compliance & Injection Vulnerability Scoring Engine & Regulatory Drift Alert */}
              {activeTab === 'editor' && (
                <div className="shrink-0 space-y-3">
                  <SafetyScoreWidget promptText={promptText} onApplySanitized={handleApplyNeutralizedPrompt} />
                  <RegulatoryDriftAlert
                    promptText={promptText}
                    templates={templates}
                    opaDriftState={opaDriftMonitor}
                    onApplyRemediation={(rem) => applyPromptWithBackup(rem, 'before OPA-Rego & OSCAL remediation')}
                    onInspectTemplate={(content, name) => {
                      applyPromptWithBackup(content, `before OPA-Rego drift inspection of "${name || 'Template'}"`);
                      addToast(`Loaded "${name || 'Template'}" for OPA-Rego drift remediation.`, 'info');
                    }}
                  />
                </div>
              )}

              {/* Editor Pane */}
              <div className="flex-1 flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shrink-0 min-h-[220px]">
                {/* Experimental Sandbox Banner if on non-main branch */}
                {currentBranch !== 'main' && (
                  <div className="bg-amber-950/70 border-b border-amber-800/80 px-4 py-2 flex items-center justify-between flex-wrap gap-2 text-xs font-mono shrink-0">
                    <div className="flex items-center gap-2 text-amber-200">
                      <FlaskConical className="w-4 h-4 text-amber-400 animate-pulse shrink-0" />
                      <span>
                        <strong>Experimental Sandbox Branch:</strong> You are drafting on <code className="text-white bg-amber-900/60 px-1.5 py-0.5 rounded border border-amber-700/60 font-bold">{currentBranch}</code>. Master production baseline is protected and will not be overwritten.
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowMergeModal(true)}
                        className="px-2.5 py-1 bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-700 rounded font-bold flex items-center gap-1 transition-colors text-xs"
                      >
                        <GitMerge className="w-3.5 h-3.5" />
                        <span>Merge to Main</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSwitchBranch('main')}
                        className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-750 rounded transition-colors text-xs"
                      >
                        Return to Master
                      </button>
                    </div>
                  </div>
                )}

                {/* Structural Injection Toolbar */}
                <div className="flex items-center justify-between px-3 py-1.5 bg-slate-950 border-b border-slate-800 text-xs shrink-0 flex-wrap gap-2">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Code className="w-3.5 h-3.5 text-cyan-400" /> Blueprint Enforcers
                  </span>
                  <div className="flex items-center gap-2">
                    {/* Quick Mode Switcher */}
                    <div className="flex items-center bg-slate-900 p-0.5 rounded-lg border border-slate-800 text-[10px] font-mono">
                      <button
                        type="button"
                        onClick={() => setActiveTab('editor')}
                        className={`px-2 py-0.5 rounded transition-colors ${
                          activeTab === 'editor'
                            ? 'bg-cyan-950 text-cyan-300 font-bold border border-cyan-800/60'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        Editor
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('split')}
                        className="px-2 py-0.5 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                        title="Side-by-side split screen"
                      >
                        Split
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('preview')}
                        className="px-2 py-0.5 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                        title="Real-time populated preview"
                      >
                        Preview
                      </button>
                    </div>

                    {/* RAG Context Toggle Control */}
                    <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5 text-[10px] font-mono">
                      <button
                        type="button"
                        onClick={() => {
                          setIsRAGEnabled(!isRAGEnabled);
                          addToast(
                            !isRAGEnabled
                              ? `RAG Context enabled with ${linkedRAGDocIds.length} linked documents.`
                              : 'RAG Context bypassed.',
                            !isRAGEnabled ? 'success' : 'info'
                          );
                        }}
                        className={`px-2 py-0.5 rounded font-bold flex items-center gap-1 transition-all ${
                          isRAGEnabled
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/80 shadow-xs'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                        title="Toggle linking sovereign documentation (OPA policies, NIST profiles, ISO guidelines) to the current prompt"
                      >
                        <BookOpen className="w-3 h-3 text-cyan-400" />
                        <span>RAG: {isRAGEnabled ? 'ON' : 'OFF'}</span>
                        {isRAGEnabled && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowRAGModal(true)}
                        className="px-2 py-0.5 rounded font-bold text-slate-300 hover:text-white hover:bg-slate-800 flex items-center gap-1 transition-colors"
                        title="Link or configure specific documentation files (OPA policies, NIST profiles, etc.)"
                      >
                        <span className="text-cyan-400">{linkedRAGDocIds.length} Docs</span>
                        <Settings className="w-3 h-3 text-slate-500" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (latestDistinctIdbEdit) {
                          void handleRollbackToIdbEdit(latestDistinctIdbEdit);
                        } else {
                          setShowIdbRollbackDrawer((prev) => !prev);
                        }
                      }}
                      disabled={!latestDistinctIdbEdit && idbEdits.length === 0}
                      className="px-2.5 py-1 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/70 disabled:opacity-40 text-cyan-200 border border-cyan-800/80 font-mono text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                      title={
                        latestDistinctIdbEdit
                          ? `Instant Rollback to prior IndexedDB edit (${new Date(
                              latestDistinctIdbEdit.timestamp
                            ).toLocaleTimeString()})`
                          : 'No prior distinct edit in IndexedDB yet'
                      }
                    >
                      <RotateCcw className="w-3 h-3 text-cyan-400" />
                      <span>Rollback</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowIdbRollbackDrawer((prev) => !prev)}
                      className={`px-2.5 py-1 rounded-lg border font-mono text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                        showIdbRollbackDrawer
                          ? 'bg-indigo-900/80 text-indigo-100 border-indigo-500'
                          : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                      title="Open local browser IndexedDB edit history & selective rollback drawer"
                    >
                      <Database className="w-3 h-3 text-indigo-400" />
                      <span>IDB Edits ({idbEdits.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleAddNegativeConstraints}
                      className="px-2.5 py-1 rounded-lg bg-amber-950/40 hover:bg-amber-900/50 text-amber-300 hover:text-amber-200 border border-amber-800/60 font-mono text-[11px] font-semibold flex items-center gap-1.5 transition-colors"
                      title="Add explicit Negative Constraints detailing what the AI must actively avoid"
                    >
                      <ShieldAlert className="w-3 h-3 text-amber-400" /> + Negative Constraints
                    </button>
                    <button
                      type="button"
                      onClick={handleAddUnderlyingAssumptions}
                      className="px-2.5 py-1 rounded-lg bg-indigo-950/40 hover:bg-indigo-900/50 text-indigo-300 hover:text-indigo-200 border border-indigo-800/60 font-mono text-[11px] font-semibold flex items-center gap-1.5 transition-colors"
                      title="Add Underlying Assumptions detailing core conditions and prerequisite beliefs"
                    >
                      <CheckCircle className="w-3 h-3 text-indigo-400" /> + Underlying Assumptions
                    </button>
                  </div>
                </div>

                {/* IndexedDB Local Edit History & Rollback Drawer */}
                {showIdbRollbackDrawer && (
                  <div className="bg-slate-950/95 border-b border-indigo-900/70 px-3 py-2.5 space-y-2 shrink-0">
                    <div className="flex items-center justify-between flex-wrap gap-2 text-[11px] font-mono">
                      <div className="flex items-center gap-2">
                        <Database className="w-3.5 h-3.5 text-cyan-400" />
                        <span className="font-bold text-slate-100">
                          Local IndexedDB Edit Vault ({visibleIdbEdits.length})
                        </span>
                        <span className="text-slate-400 hidden sm:inline">
                          Persisted across reloads for instant editor state rollback
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {resolvedActiveTemplate?.id && (
                          <button
                            type="button"
                            onClick={() => setIdbFilterCurrentTemplate((prev) => !prev)}
                            className={`px-2 py-0.5 rounded border text-[10px] cursor-pointer ${
                              idbFilterCurrentTemplate
                                ? 'bg-cyan-950 border-cyan-700 text-cyan-300 font-bold'
                                : 'bg-slate-900 border-slate-800 text-slate-400'
                            }`}
                          >
                            {idbFilterCurrentTemplate ? 'Current Template Only' : 'All Templates'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            void recordPromptEditToIndexedDb({
                              templateId: resolvedActiveTemplate?.id || 'custom_draft',
                              templateName: resolvedActiveTemplate?.name || 'Active Prompt Draft',
                              branch: currentBranch,
                              content: promptText,
                              safetyScore: evaluatePromptSafety(promptText).safetyScore,
                              editReason: 'Manual IndexedDB checkpoint',
                            }).then(async (saved) => {
                              const refreshed = await listPromptEditsFromIndexedDb(80);
                              setIdbEdits(refreshed);
                              addToast(
                                saved
                                  ? 'Saved checkpoint to IndexedDB edit vault.'
                                  : 'Current state already matches latest IndexedDB snapshot.',
                                saved ? 'success' : 'info'
                              );
                            });
                          }}
                          className="px-2 py-0.5 rounded bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 text-[10px] font-bold cursor-pointer"
                        >
                          + Checkpoint Now
                        </button>
                        {idbEdits.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              void clearPromptEditsFromIndexedDb().then(() => {
                                setIdbEdits([]);
                                addToast('Cleared local IndexedDB edit history.', 'info');
                              });
                            }}
                            className="px-2 py-0.5 rounded bg-rose-950/60 hover:bg-rose-900/70 border border-rose-900 text-rose-300 text-[10px] cursor-pointer"
                          >
                            Clear Vault
                          </button>
                        )}
                      </div>
                    </div>

                    {visibleIdbEdits.length === 0 ? (
                      <div className="text-[11px] font-mono text-slate-500 py-2">
                        No IndexedDB edits recorded yet. Start typing in the editor to persist automatic snapshots.
                      </div>
                    ) : (
                      <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1">
                        {visibleIdbEdits.map((edit) => {
                          const isCurrent = edit.content.trim() === promptText.trim();
                          const isDiffOpen = idbDiffEditId === edit.id;
                          const diffParts = isDiffOpen
                            ? Diff.diffLines(edit.content, promptText)
                            : [];
                          return (
                            <div
                              key={edit.id}
                              className={`p-2 rounded-lg border space-y-2 text-[11px] font-mono ${
                                isCurrent
                                  ? 'bg-emerald-950/20 border-emerald-800/70'
                                  : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-3">
                                <div className="min-w-0 flex-1 space-y-0.5">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-cyan-300 font-bold truncate max-w-[180px]">
                                      {edit.templateName}
                                    </span>
                                    <span className="px-1.5 py-0.2 rounded bg-slate-950 border border-slate-800 text-[10px] text-slate-400">
                                      {edit.branch}
                                    </span>
                                    <span className="text-slate-400 tabular-nums text-[10px]">
                                      {new Date(edit.timestamp).toLocaleString()}
                                    </span>
                                    <span
                                      className={`text-[10px] font-bold tabular-nums ${
                                        edit.safetyScore >= 85
                                          ? 'text-emerald-400'
                                          : edit.safetyScore >= 70
                                          ? 'text-amber-400'
                                          : 'text-rose-400'
                                      }`}
                                    >
                                      Safety {edit.safetyScore}/100
                                    </span>
                                    <span className="text-[10px] text-slate-500 tabular-nums">
                                      {edit.charCount} chars · ~{edit.tokenEstimate} tok
                                    </span>
                                    {isCurrent && (
                                      <span className="px-1.5 py-0.2 rounded bg-emerald-900/60 text-emerald-300 text-[10px] font-bold">
                                        ACTIVE IN EDITOR
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-slate-400 truncate text-[10px]">
                                    <span className="text-indigo-300">[{edit.editReason}]</span>{' '}
                                    {edit.content.replace(/\s+/g, ' ').slice(0, 120)}
                                  </div>
                                </div>

                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    disabled={isCurrent}
                                    onClick={() => setIdbDiffEditId(isDiffOpen ? null : edit.id)}
                                    aria-label={`Compare snapshot from ${new Date(edit.timestamp).toLocaleString()} against active editor`}
                                    className={`px-2 py-1 rounded border text-[10px] font-bold cursor-pointer transition-colors disabled:opacity-40 ${
                                      isDiffOpen
                                        ? 'bg-indigo-600 border-indigo-500 text-white'
                                        : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-indigo-300'
                                    }`}
                                  >
                                    {isDiffOpen ? 'Hide Diff' : 'Diff'}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isCurrent}
                                    onClick={() => void handleRollbackToIdbEdit(edit)}
                                    className="px-2.5 py-1 rounded bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                                  >
                                    <RotateCcw className="w-3 h-3" />
                                    <span>Rollback</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      void deletePromptEditFromIndexedDb(edit.id).then(async () => {
                                        setIdbEdits(await listPromptEditsFromIndexedDb(80));
                                        if (idbDiffEditId === edit.id) setIdbDiffEditId(null);
                                      });
                                    }}
                                    className="p-1 rounded bg-slate-900 hover:bg-rose-950/70 text-slate-500 hover:text-rose-300 border border-slate-800 cursor-pointer"
                                    title="Delete snapshot from IndexedDB"
                                    aria-label="Delete snapshot from IndexedDB"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>

                              {isDiffOpen && (
                                <div className="rounded-lg border border-indigo-800/60 bg-slate-950 overflow-hidden">
                                  <div className="px-2.5 py-1 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
                                    <span>
                                      Snapshot ({edit.charCount} chars) → Active Editor ({promptText.length} chars)
                                    </span>
                                    <span className="flex items-center gap-2">
                                      <span className="text-rose-300">- Snapshot only</span>
                                      <span className="text-emerald-300">+ Editor only</span>
                                    </span>
                                  </div>
                                  <pre className="p-2 max-h-40 overflow-y-auto text-[10px] leading-relaxed whitespace-pre-wrap">
                                    {diffParts.map((part, idx) => (
                                      <span
                                        key={idx}
                                        className={
                                          part.added
                                            ? 'block bg-emerald-950/60 text-emerald-200 px-1'
                                            : part.removed
                                            ? 'block bg-rose-950/60 text-rose-200 px-1 line-through opacity-85'
                                            : 'block text-slate-400 px-1'
                                        }
                                      >
                                        {part.added ? '+ ' : part.removed ? '- ' : '  '}
                                        {part.value.replace(/\n$/, '')}
                                      </span>
                                    ))}
                                  </pre>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Automated Live OPA-Rego Policy Cross-Reference Bar */}
                <div className="bg-slate-950/90 border-b border-slate-800 px-3 py-2 space-y-2 shrink-0">
                  <div className="flex items-center justify-between flex-wrap gap-2 text-[11px] font-mono">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border font-bold tabular-nums ${
                          regulatoryValidation.isChecking
                            ? 'bg-cyan-950/70 border-cyan-800 text-cyan-300'
                            : regulatoryValidation.status === 'COMPLIANT'
                            ? 'bg-emerald-950/70 border-emerald-700 text-emerald-300'
                            : regulatoryValidation.status === 'NON_COMPLIANT'
                            ? 'bg-rose-950/80 border-rose-700 text-rose-300'
                            : 'bg-amber-950/80 border-amber-700 text-amber-300'
                        }`}
                      >
                        {regulatoryValidation.isChecking ? (
                          <RefreshCw className="w-3 h-3 animate-spin" />
                        ) : regulatoryValidation.status === 'COMPLIANT' ? (
                          <ShieldCheck className="w-3 h-3" />
                        ) : (
                          <AlertTriangle className="w-3 h-3" />
                        )}
                        <span>
                          OPA-REGO VALIDATION:{' '}
                          {regulatoryValidation.isChecking
                            ? 'EVALUATING .REGO...'
                            : regulatoryValidation.violations.length === 0
                            ? `ALLOW (${regulatoryValidation.complianceScore}%)`
                            : `${regulatoryValidation.violations.length} DENY${
                                regulatoryValidation.violations.length > 1 ? 'S' : ''
                              } (${regulatoryValidation.complianceScore}%)`}
                        </span>
                      </span>

                      <span className="text-[10px] text-slate-400 tabular-nums">
                        {regulatoryValidation.evaluatedRegoFiles.length} .rego files &middot;{' '}
                        {regulatoryValidation.matchedRegoRuleCount} rules
                      </span>

                      <div className="flex items-center gap-1 flex-wrap">
                        {['EU-AI-ACT', 'DORA', 'NIS2', 'GDPR', 'NIST-AI-RMF', 'ISO-42001', 'FED-SR-11-7', 'SEC-17A-4'].map((jur) => {
                          const isActive = regulatoryValidation.activeJurisdictions.includes(jur);
                          const jurViolations = regulatoryValidation.violations.filter(
                            (v) => v.jurisdiction === jur
                          );
                          return (
                            <button
                              key={jur}
                              type="button"
                              onClick={() => handleToggleJurisdictionOnActiveTemplate(jur)}
                              title={
                                isActive
                                  ? `Click to deactivate ${jur} OPA-Rego rules`
                                  : `Click to evaluate ${jur} OPA-Rego policy rules`
                              }
                              className={`px-1.5 py-0.5 rounded text-[10px] border cursor-pointer transition-colors tabular-nums whitespace-nowrap shrink-0 ${
                                !isActive
                                  ? 'bg-slate-900/60 border-slate-800 text-slate-500 hover:text-slate-300 hover:border-slate-700'
                                  : jurViolations.length > 0
                                  ? 'bg-rose-950/60 border-rose-800 text-rose-300 font-bold'
                                  : 'bg-emerald-950/40 border-emerald-800/70 text-emerald-300'
                              }`}
                            >
                              {jur}
                              {isActive ? (jurViolations.length > 0 ? ` (${jurViolations.length})` : ' ✓') : ''}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const firstDeny = regulatoryValidation.evaluatedRegoFiles.find((f) => f.status === 'DENY');
                          setInspectedRegoFileId(
                            firstDeny?.id || regulatoryValidation.evaluatedRegoFiles[0]?.id || null
                          );
                          setInspectedRegoLine(null);
                          setShowRegoInspectorModal(true);
                        }}
                        className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-indigo-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
                        title="Inspect live OPA-Rego policy source files evaluated against this prompt"
                      >
                        <Code2 className="w-3 h-3" />
                        <span>Inspect Rego ({regulatoryValidation.evaluatedRegoFiles.length})</span>
                      </button>

                      {regulatoryValidation.violations.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setShowRegViolationsPanel((prev) => !prev)}
                          className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-[10px] cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {showRegViolationsPanel ? 'Hide Violations' : 'Show Violations'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => regulatoryValidation.runImmediateCheck()}
                        className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 text-[10px] cursor-pointer whitespace-nowrap shrink-0"
                        title="Re-evaluate OPA-Rego policies immediately"
                      >
                        Re-check
                      </button>
                    </div>
                  </div>

                  {showRegViolationsPanel && regulatoryValidation.violations.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
                      {regulatoryValidation.violations.map((v) => {
                        const targetPromptLine = v.promptLineNumbers[0] || 1;
                        return (
                          <div
                            key={v.id}
                            className={`p-2 rounded-lg border text-[11px] flex flex-col justify-between gap-1.5 ${
                              v.severity === 'CRITICAL'
                                ? 'bg-rose-950/30 border-rose-800/80 text-rose-100'
                                : v.severity === 'HIGH'
                                ? 'bg-amber-950/30 border-amber-800/80 text-amber-100'
                                : 'bg-indigo-950/30 border-indigo-800/80 text-indigo-100'
                            }`}
                          >
                            <div className="space-y-0.5">
                              <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                                <span className="font-bold">
                                  [{v.jurisdiction}] {v.article}
                                </span>
                                <span
                                  className={`px-1.5 py-0.2 rounded font-bold ${
                                    v.severity === 'CRITICAL'
                                      ? 'bg-rose-600 text-white'
                                      : v.severity === 'HIGH'
                                      ? 'bg-amber-600 text-gray-950'
                                      : 'bg-indigo-600 text-white'
                                  }`}
                                >
                                  {v.severity}
                                </span>
                              </div>
                              <div className="font-semibold text-xs">{v.title}</div>
                              <p className="text-[11px] opacity-85 leading-snug">{v.description}</p>
                              <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-slate-300/90 bg-black/30 px-1.5 py-0.5 rounded tabular-nums">
                                <span className="truncate" title={v.regoPackage}>
                                  {v.regoFile.split('/').pop()}:{v.regoLineNumber} ({v.regoPackage})
                                </span>
                                <span className="text-cyan-300 shrink-0">
                                  Prompt L{v.promptLineNumbers.join(', L')}
                                </span>
                              </div>
                              {v.matchedSnippet && (
                                <div className="text-[10px] font-mono text-rose-300 bg-black/30 px-1.5 py-0.5 rounded truncate">
                                  Trigger: {v.matchedSnippet}
                                </div>
                              )}
                            </div>

                            <div className="flex items-center justify-between gap-1.5 flex-wrap">
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const matchedFile = regulatoryValidation.evaluatedRegoFiles.find(
                                      (f) => f.filePath === v.regoFile
                                    );
                                    setInspectedRegoFileId(matchedFile?.id || null);
                                    setInspectedRegoLine(v.regoLineNumber);
                                    setShowRegoInspectorModal(true);
                                  }}
                                  className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-indigo-300 font-mono text-[10px] flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                                >
                                  <Code2 className="w-2.5 h-2.5" />
                                  <span>View Rego</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setActiveAnnotationLine(targetPromptLine)}
                                  className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 font-mono text-[10px] flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
                                >
                                  <MessageSquarePlus className="w-2.5 h-2.5" />
                                  <span>Annotate L{targetPromptLine}</span>
                                </button>
                              </div>

                              {v.remediationText && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = promptText.trim()
                                      ? `${promptText.trim()}\n${v.remediationText.trim()}`
                                      : v.remediationText.trim();
                                    applyPromptWithBackup(next, `before ${v.id} remediation`);
                                    addToast(`Injected ${v.article} remediation guardrail.`, 'success');
                                  }}
                                  className="px-2 py-0.5 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-mono text-[10px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                                >
                                  <Wrench className="w-2.5 h-2.5" />
                                  <span>+ Inject Remediation</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Validation Status Indicator Bar */}
                <div className="flex flex-wrap items-center gap-2 px-3 py-1 bg-slate-950/80 border-b border-slate-800/80 text-[10px] font-mono shrink-0">
                  <span className="text-slate-500 uppercase tracking-wider font-bold">Policy Audit:</span>
                  <button
                    type="button"
                    onClick={() => setShowRAGModal(true)}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border transition-colors ${
                      isRAGEnabled
                        ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800/60 hover:bg-emerald-900/50'
                        : 'bg-slate-900 text-slate-500 border-slate-800 hover:text-slate-300'
                    }`}
                    title="Click to view/link RAG documentation files"
                  >
                    <BookOpen className="w-2.5 h-2.5 text-cyan-400" />
                    <span>RAG Context: {isRAGEnabled ? `${linkedRAGDocIds.length} Linked Specs` : 'Bypassed'}</span>
                  </button>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border ${
                      /negative constraints/i.test(promptText)
                        ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800/60'
                        : 'bg-amber-950/40 text-amber-400 border-amber-800/60'
                    }`}
                  >
                    {/negative constraints/i.test(promptText) ? (
                      <CheckCircle2 className="w-2.5 h-2.5" />
                    ) : (
                      <ShieldAlert className="w-2.5 h-2.5" />
                    )}
                    {/negative constraints/i.test(promptText)
                      ? 'Negative Constraints Active'
                      : 'No Negative Constraints'}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border ${
                      /underlying assumptions/i.test(promptText)
                        ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800/60'
                        : 'bg-indigo-950/40 text-indigo-400 border-indigo-800/60'
                    }`}
                  >
                    {/underlying assumptions/i.test(promptText) ? (
                      <CheckCircle2 className="w-2.5 h-2.5" />
                    ) : (
                      <ShieldAlert className="w-2.5 h-2.5" />
                    )}
                    {/underlying assumptions/i.test(promptText) ? 'Assumptions Grounded' : 'No Assumptions Defined'}
                  </span>
                  <span className="ml-auto text-slate-500 text-[10px] hidden sm:inline font-sans">
                    Auto-closing brackets enabled &bull; Type <code className="text-emerald-400 font-mono">&#123;&#123;</code> for autocomplete
                  </span>
                </div>

                {/* Inline Version Snapshot Switcher & Quick Save Bar */}
                {activeTab === 'editor' && (
                  <div className="px-3 py-1.5 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono shrink-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <GitCommit className="w-3.5 h-3.5" />
                        <span>Version Snapshots ({versions.length}):</span>
                      </span>

                      <button
                        type="button"
                        onClick={() => handleStepEditorVersion('prev')}
                        disabled={versions.length === 0}
                        className="px-2 py-0.5 rounded bg-slate-950 hover:bg-slate-800 disabled:opacity-40 border border-slate-700 text-slate-300 cursor-pointer whitespace-nowrap shrink-0"
                        title="Toggle to older prompt template snapshot"
                      >
                        &larr; Older
                      </button>

                      <select
                        value={
                          versions.find(
                            (v) => v.id === activeSnapshotId || v.content.trim() === promptText.trim()
                          )?.id || ''
                        }
                        onChange={(e) => {
                          if (e.target.value) handleToggleEditorVersion(e.target.value);
                        }}
                        aria-label="Toggle between saved template version snapshots"
                        className="px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-cyan-300 max-w-[260px] truncate outline-none"
                      >
                        <option value="">-- Current Uncommitted Draft --</option>
                        {versions.map((v, idx) => (
                          <option key={v.id} value={v.id}>
                            v{versions.length - idx} [{v.commitHash || v.id.slice(0, 6)}] {v.description} (Safety {v.safetyScore ?? 0})
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => handleStepEditorVersion('next')}
                        disabled={versions.length === 0}
                        className="px-2 py-0.5 rounded bg-slate-950 hover:bg-slate-800 disabled:opacity-40 border border-slate-700 text-slate-300 cursor-pointer whitespace-nowrap shrink-0"
                        title="Toggle to newer prompt template snapshot"
                      >
                        Newer &rarr;
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={snapshotNoteInput}
                        onChange={(e) => setSnapshotNoteInput(e.target.value)}
                        placeholder="Snapshot label (optional)..."
                        className="w-40 px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-[11px] text-slate-200 outline-none focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          handleQuickSaveVersion(snapshotNoteInput || undefined);
                          setSnapshotNoteInput('');
                        }}
                        className="px-2.5 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                        title="Save current prompt template as a versioned snapshot"
                      >
                        <Save className="w-3 h-3" />
                        <span>Save Snapshot</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('versions')}
                        className="px-2 py-0.5 rounded bg-slate-950 hover:bg-slate-800 border border-slate-700 text-indigo-300 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        History &amp; Diff
                      </button>
                    </div>
                  </div>
                )}

                {/* Enhanced Prompt Editor with Syntax Highlighting, Line Numbers, Auto-closing Brackets, and Collaborative Inline Annotations */}
                <EnhancedPromptEditor
                  value={promptText}
                  onChange={setPromptText}
                  knownVariables={knownVariables}
                  placeholder="Enter your prompt draft here. Type {{ for variable suggestions, click any line number in the gutter to add collaborative inline annotations, or add Negative Constraints above..."
                  className="w-full flex-1 min-h-[180px]"
                  annotations={visibleInlineAnnotations}
                  onAddAnnotation={handleAddAnnotation}
                  onAddReply={handleAddReply}
                  onToggleResolve={handleToggleResolveAnnotation}
                  onDeleteAnnotation={handleDeleteAnnotation}
                  activeAnnotationLine={activeAnnotationLine}
                  onSelectAnnotationLine={setActiveAnnotationLine}
                  activeReviewer={activeReviewer}
                  onReviewerChange={setActiveReviewer}
                  flaggedLineMap={flaggedLineMap}
                />

                <div className="absolute bottom-16 right-4 pointer-events-auto z-20">
                  <TokenEstimator
                    text={promptText}
                    ragContextSnippet={ragContextSnippet}
                    isRAGEnabled={isRAGEnabled}
                  />
                </div>

                {/* Bottom Editor Action Toolbar */}
                <div className="px-4 py-2 bg-slate-950 border-t border-slate-800 flex justify-between items-center flex-wrap gap-2">
                  <div className="flex items-center gap-4 flex-1 min-w-[200px]">
                    <PromptAnalysisComponent
                      promptText={promptText}
                      hasPersona={!!activePersona}
                      onScoreUpdate={setQualityScore}
                    />
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setAiFeedbackGateEnabled((prev) => !prev)}
                      className={`px-2.5 py-1.5 rounded-lg font-mono font-bold text-xs flex items-center gap-1.5 transition-colors border cursor-pointer whitespace-nowrap shrink-0 ${
                        aiFeedbackGateEnabled
                          ? 'bg-emerald-950/70 text-emerald-300 border-emerald-700/80 hover:bg-emerald-900/70'
                          : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-slate-200'
                      }`}
                      title="Toggle Pre-Execution AI Feedback Gate (evaluates clarity and context before acting on a prompt)"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>AI Gate: {aiFeedbackGateEnabled ? 'ON' : 'OFF'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!promptText.trim()) {
                          addToast('Enter a prompt first to evaluate clarity and context.', 'warning');
                          return;
                        }
                        setFeedbackGateState({ action: 'manual' });
                      }}
                      className="px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors text-indigo-200 bg-indigo-950/70 hover:bg-indigo-900/80 border border-indigo-700/80 cursor-pointer whitespace-nowrap shrink-0"
                      title="Ask AI to evaluate clarity & context and give 3 specific refinement suggestions"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> AI Feedback
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowClarifyModal(true)}
                      className="px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors text-cyan-200 bg-cyan-950/70 hover:bg-cyan-900/80 border border-cyan-700/80 cursor-pointer whitespace-nowrap shrink-0"
                      title="Analyze initial prompt and ask 3 targeted questions (Persona, Tone, Constraints) to generate an optimized system prompt"
                    >
                      <MessageSquarePlus className="w-3.5 h-3.5 text-cyan-400" /> 3-Q Optimizer
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!promptText.trim()) {
                          addToast('Cannot record an empty prompt to history.', 'warning');
                          return;
                        }
                        const score = Math.round(evaluatePromptSafety(promptText).safetyScore);
                        addHistoryRecord({
                          id: `draft_${Date.now()}`,
                          templateName: 'Entered Prompt Draft',
                          promptContent: promptText,
                          variables: {},
                          result: `[Recorded Draft] Stored at ${new Date().toLocaleTimeString()} under persona "${activePersona?.name || 'Default'}".`,
                          timestamp: Date.now(),
                          personaId: activePersonaId || undefined,
                          personaName: activePersona?.name,
                          riskScore: score,
                        });
                        addToast('Prompt recorded to timestamped History.', 'success');
                      }}
                      className="px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors text-fuchsia-300 bg-fuchsia-950/60 hover:bg-fuchsia-900/70 border border-fuchsia-800/80 cursor-pointer"
                      title="Save current entered prompt into timestamped Prompt History for reuse or editing"
                    >
                      <History className="w-3.5 h-3.5 text-fuchsia-400" /> Record to History
                    </button>
                    {activeTab === 'editor' && (
                      <button
                        onClick={() => setShowBatchOverlay(true)}
                        className="px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors text-slate-300 bg-slate-800 hover:bg-slate-700 hover:text-white border border-slate-700"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" /> CSV Batch Run
                      </button>
                    )}
                    <button
                      onClick={activeTab === 'editor' ? handleSimulate : handleTestBench}
                      className={`px-4 py-1.5 rounded-lg font-bold text-xs flex items-center gap-2 transition-all text-white shadow-lg ${
                        activeTab === 'editor'
                          ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 shadow-indigo-950'
                          : 'bg-amber-600 hover:bg-amber-500 shadow-amber-900/50'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{activeTab === 'editor' ? 'Simulate Execution' : 'Run Test Bench'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Real-Time Prompt Evaluation Scorecard (Clarity, Tone, Effectiveness + 1-Click Fixes) */}
              {activeTab === 'editor' && (
                <PromptEvaluationScorecard
                  promptText={promptText}
                  hasPersona={Boolean(activePersona)}
                  personaTone={activePersona?.tone}
                  onApplySuggestion={(updated, note) => applyPromptWithBackup(updated, note)}
                />
              )}

              {/* LivePreviewPane: Automatic Sample-Substituted Pre-Execution Verification */}
              {activeTab === 'editor' && (
                <LivePreviewPane
                  promptText={promptText}
                  templateName={resolvedActiveTemplate?.name || 'Active Prompt Draft'}
                  templateCategory={resolvedActiveTemplate?.category}
                  templateJurisdictions={resolvedActiveTemplate?.jurisdictions}
                  activePersonaName={activePersona?.name}
                  externalVariables={dryRunVariables}
                  isRAGEnabled={isRAGEnabled}
                  linkedRAGDocCount={linkedRAGDocIds.length}
                  onSyncVariablesToEditor={(vars) =>
                    setDryRunVariables((prev) => ({ ...prev, ...vars }))
                  }
                  onExecuteWithVariables={(vars) => {
                    setDryRunVariables((prev) => ({ ...prev, ...vars }));
                    if (aiFeedbackGateEnabled) {
                      setFeedbackGateState({ action: 'simulate' });
                    } else {
                      executeSimulation(vars, promptText);
                    }
                  }}
                />
              )}

              {/* Inline Dry Run Variable Input & Live Render Box (Editor Only) */}
              {activeTab === 'editor' && (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 shadow-xl">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-emerald-400" />
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-100 font-mono">
                        Dry Run Test Variables &amp; Live Template Preview
                      </h3>
                      <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                        ({dryRunDetectedVars.length} template vars &middot; {dryRunUnresolvedVars.length} unresolved)
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handlePopulateSampleDryRunVars}
                        className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-cyan-300 text-[11px] font-mono font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                      >
                        Load Sample Vars
                      </button>
                      <button
                        type="button"
                        onClick={handleSendDryRunToBenchmark}
                        className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                      >
                        <Play className="w-3 h-3" />
                        <span>Send to Benchmark Suite</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowDryRunBox((v) => !v)}
                        className="px-2 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 text-[11px] font-mono cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {showDryRunBox ? 'Collapse' : 'Expand'}
                      </button>
                    </div>
                  </div>

                  {showDryRunBox && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-1">
                      <div className="lg:col-span-5 space-y-2.5">
                        {dryRunAllVariableKeys.length === 0 ? (
                          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-400 font-mono">
                            No <code className="text-cyan-300">{'{variable}'}</code> or <code className="text-cyan-300">{'{{variable}}'}</code> placeholders detected in current draft. Add one below or type <code className="text-cyan-300">{'{topic}'}</code> / <code className="text-cyan-300">{'{tone}'}</code> in your prompt.
                          </div>
                        ) : (
                          <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                            {dryRunAllVariableKeys.map((varKey) => {
                              const parsedField = parsedPlaceholders.fields.find((f) => f.name === varKey);
                              const currentVal = dryRunVariables[varKey] ?? '';
                              const effectiveDefault = parsedField?.defaultValue || '';
                              const isMissing =
                                dryRunDetectedVars.includes(varKey) &&
                                !currentVal.trim() &&
                                !effectiveDefault;
                              const inputType = parsedField?.inputType || 'text';
                              const displayToken = parsedField?.rawTokens[0] || `{{${varKey}}}`;
                              return (
                                <div key={varKey} className="space-y-1">
                                  <div className="flex items-center justify-between text-[11px] font-mono gap-2">
                                    <label className="text-cyan-300 font-semibold truncate">
                                      {displayToken}
                                      {parsedField && (
                                        <span className="text-slate-500 font-normal ml-1.5">
                                          ({inputType} &middot; {parsedField.occurrences}x &middot; L{parsedField.lineNumbers.join(',L')})
                                        </span>
                                      )}
                                    </label>
                                    <span className={`shrink-0 ${isMissing ? 'text-amber-400' : 'text-emerald-400'}`}>
                                      {currentVal.trim()
                                        ? 'bound'
                                        : effectiveDefault
                                        ? `default: ${effectiveDefault}`
                                        : 'placeholder'}
                                    </span>
                                  </div>
                                  {inputType === 'textarea' || inputType === 'json' ? (
                                    <textarea
                                      rows={2}
                                      value={currentVal}
                                      onChange={(e) =>
                                        setDryRunVariables((prev) => ({
                                          ...prev,
                                          [varKey]: e.target.value,
                                        }))
                                      }
                                      placeholder={parsedField?.hint || `Enter ${varKey}...`}
                                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 focus:border-cyan-500 text-xs text-slate-200 font-mono outline-none resize-y"
                                    />
                                  ) : (
                                    <input
                                      type={inputType === 'number' ? 'number' : 'text'}
                                      value={currentVal}
                                      onChange={(e) =>
                                        setDryRunVariables((prev) => ({
                                          ...prev,
                                          [varKey]: e.target.value,
                                        }))
                                      }
                                      placeholder={parsedField?.hint || `Enter test value for ${varKey}...`}
                                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 focus:border-cyan-500 text-xs text-slate-200 font-mono outline-none"
                                    />
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}

                        <div className="flex items-center gap-1.5 pt-1 border-t border-slate-800/80">
                          <input
                            type="text"
                            value={dryRunCustomKey}
                            onChange={(e) => setDryRunCustomKey(e.target.value)}
                            placeholder="var_name"
                            className="w-28 px-2 py-1 rounded bg-slate-950 border border-slate-800 text-[11px] text-slate-200 font-mono outline-none"
                          />
                          <input
                            type="text"
                            value={dryRunCustomVal}
                            onChange={(e) => setDryRunCustomVal(e.target.value)}
                            placeholder="Test value..."
                            className="flex-1 min-w-0 px-2 py-1 rounded bg-slate-950 border border-slate-800 text-[11px] text-slate-200 font-mono outline-none"
                          />
                          <button
                            type="button"
                            onClick={handleAddCustomDryRunVariable}
                            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-mono font-semibold cursor-pointer whitespace-nowrap shrink-0"
                          >
                            + Set
                          </button>
                        </div>
                      </div>

                      <div className="lg:col-span-7 flex flex-col">
                        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1">
                          <span>Live Rendered Dry Run Output</span>
                          <span className="tabular-nums">
                            ~{Math.max(1, Math.ceil(dryRunRenderedPrompt.length / 4))} est. tokens
                          </span>
                        </div>
                        <pre className="flex-1 max-h-56 overflow-y-auto p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 font-mono whitespace-pre-wrap leading-relaxed">
                          {dryRunRenderedPrompt || 'Enter prompt text to preview rendered Dry Run output.'}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Systematic Prompt Refiner (PCTO Framework) & Refinement History / Revert (Editor Only) */}
              {activeTab === 'editor' && (
                <SystematicRefinerPanel
                  promptText={promptText}
                  activePersona={activePersona || null}
                  templateName={resolvedActiveTemplate?.name || 'Active Prompt Draft'}
                  workspaceTemplates={templates}
                  savedLibraryItems={savedRefinedLibrary}
                  onSaveLibraryItem={handleSaveRefinedLibraryItem}
                  onDeleteLibraryItem={handleDeleteRefinedLibraryItem}
                  onUpdateLibraryTags={handleUpdateRefinedLibraryTags}
                  onUpdateLibraryCategory={handleUpdateRefinedLibraryCategory}
                  autoRefineBeforeLlm={autoRefineBeforeLlm}
                  onToggleAutoRefineBeforeLlm={setAutoRefineBeforeLlm}
                  refinementHistory={refinementHistory}
                  onRecordRefinementHistory={(entry) =>
                    setRefinementHistory((prev) => [entry, ...prev].slice(0, 40))
                  }
                  onDeleteRefinementHistory={(id) =>
                    setRefinementHistory((prev) => prev.filter((item) => item.id !== id))
                  }
                  onApplyPrompt={(nextPrompt, note) => applyPromptWithBackup(nextPrompt, note)}
                  onOpenVisualDiffTab={handleOpenVisualDiffFromRefiner}
                  onPromoteRefinedToTemplates={handlePromoteRefinedToTemplates}
                />
              )}

              {/* Prompt Validation Analyzer (Clarity, Role Assignment, Task Specificity & Automated Revision) */}
              {activeTab === 'editor' && (
                <PromptValidationPanel
                  promptText={promptText}
                  hasPersona={!!activePersona}
                  activePersona={activePersona || null}
                  onApplyImprovement={(updated, note) => {
                    applyPromptWithBackup(updated, note);
                  }}
                />
              )}

              {/* Template Collaborative Comments & Inline Annotations Area (Editor Only) */}
              {activeTab === 'editor' && (
                <TemplateComments
                  annotations={visibleInlineAnnotations}
                  onAddAnnotation={handleAddAnnotation}
                  onToggleResolve={handleToggleResolveAnnotation}
                  onDeleteAnnotation={handleDeleteAnnotation}
                  onAddReply={handleAddReply}
                  onJumpToLine={(line) => setActiveAnnotationLine(line)}
                  totalLines={promptText.split('\n').length}
                  promptLines={promptText.split('\n')}
                  activeReviewer={activeReviewer}
                  onReviewerChange={setActiveReviewer}
                  templateName={resolvedActiveTemplate?.name || 'Active Prompt Draft'}
                  jurisdictions={activeRegulatoryJurisdictions}
                  onExportAnnotationAudit={handleExportAnnotationAudit}
                />
              )}

              {/* Multi-Persona Test Bench Results Area */}
              {activeTab === 'testbench' && (
                <div className="flex-1 overflow-y-auto bg-slate-900 border border-slate-800 rounded-xl p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {testResults.length === 0 ? (
                    <div className="col-span-2 flex flex-col items-center justify-center text-slate-500 text-xs h-full py-12">
                      <SplitSquareHorizontal className="w-8 h-8 mb-2 opacity-40" />
                      Run Test Bench to compare outputs across multiple personas simultaneously.
                    </div>
                  ) : (
                    testResults.map((res, i) => {
                      const p = personas.find((x) => x.id === res.personaId);
                      return (
                        <div
                          key={i}
                          className={`bg-slate-950 border rounded-xl p-3.5 ${
                            p ? getThemeColor(p.colorTheme).split(' ')[0] : 'border-slate-800'
                          }`}
                        >
                          <div
                            className={`text-[10px] font-bold uppercase mb-2 ${
                              p ? getThemeColor(p.colorTheme).split(' ')[1] : 'text-slate-400'
                            }`}
                          >
                            {p?.name || 'Unknown'}
                          </div>
                          <div className="text-xs text-slate-300 font-mono leading-relaxed">
                            {res.output}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {showBatchOverlay && (
        <BatchExecutionOverlay onClose={() => setShowBatchOverlay(false)} templateName="Current Draft" />
      )}

      {/* RAG Context Quick Linker & Spec Inspector Modal */}
      {showRAGModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 bg-slate-950 border-b border-slate-800 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-bold text-slate-100 font-mono uppercase">
                  RAG Context Linker & Sovereign Documentation
                </h3>
                <span className="text-[11px] font-mono text-slate-400">
                  ({linkedRAGDocIds.length} Linked)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowRAGModal(false)}
                className="text-slate-400 hover:text-white px-2.5 py-1 rounded-lg hover:bg-slate-800 text-xs font-mono transition-colors"
              >
                Close (ESC)
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <RAGContextManager
                isRAGEnabled={isRAGEnabled}
                onToggleRAG={setIsRAGEnabled}
                linkedDocumentIds={linkedRAGDocIds}
                onToggleLinkDocument={handleToggleLinkRAGDoc}
                onInjectRAGToPrompt={(ctx) => {
                  handleInjectRAGToPrompt(ctx);
                  setShowRAGModal(false);
                }}
                className="border-none bg-transparent shadow-none p-0"
              />
            </div>
          </div>
        </div>
      )}

      {/* New Experimental Branch Creation Modal */}
      {showNewBranchModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 bg-slate-950 border-b border-slate-800 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-slate-100 font-mono">Create Experimental Branch</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowNewBranchModal(false)}
                className="text-slate-400 hover:text-white text-xs font-mono"
              >
                Cancel
              </button>
            </div>
            <form onSubmit={handleCreateBranch} className="p-5 space-y-4">
              <div className="text-xs text-slate-400 leading-relaxed font-sans">
                Branching isolates experimental prompt modifications without affecting the production master baseline.
                You can safely test risky variables, creative framing, or strict policy rules.
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-300 mb-1">
                  Branch Name <span className="text-cyan-400">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs text-slate-500 font-mono">exp/</span>
                  <input
                    type="text"
                    required
                    value={newBranchName.replace(/^exp\//, '')}
                    onChange={(e) => setNewBranchName(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '-'))}
                    placeholder="creative-storytelling"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-11 pr-3 py-2 text-xs font-mono text-cyan-300 focus:outline-none focus:border-cyan-500"
                    autoFocus
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1 font-mono">
                  Lowercase, numbers, hyphens only.
                </p>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-300 mb-1">
                  Description / Hypothesis
                </label>
                <textarea
                  value={newBranchDesc}
                  onChange={(e) => setNewBranchDesc(e.target.value)}
                  placeholder="Testing tone modifications and structured narrative output..."
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 resize-none font-sans"
                />
              </div>

              <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 text-[11px] font-mono text-slate-400 space-y-1">
                <div className="flex justify-between">
                  <span>Parent Branch:</span>
                  <span className="text-white font-bold">{currentBranch}</span>
                </div>
                <div className="flex justify-between">
                  <span>Master Protected:</span>
                  <span className="text-emerald-400 font-bold">YES</span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewBranchModal(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-mono text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg text-xs font-mono font-bold bg-cyan-600 hover:bg-cyan-500 text-white flex items-center gap-1.5 shadow-lg shadow-cyan-900/30"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create & Checkout</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Merge to Main Modal with Safety Score Gate */}
      {showMergeModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 bg-slate-950 border-b border-slate-800 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <GitMerge className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-bold text-slate-100 font-mono">Merge Experimental Branch into Main</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowMergeModal(false)}
                className="text-slate-400 hover:text-white text-xs font-mono"
              >
                Cancel
              </button>
            </div>
            <div className="p-5 space-y-4 font-mono text-xs">
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                <div className="flex items-center justify-between text-slate-400">
                  <span>Source Branch:</span>
                  <span className="text-amber-300 font-bold flex items-center gap-1">
                    <FlaskConical className="w-3 h-3 text-amber-400" /> {currentBranch}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>Target Branch:</span>
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    <Lock className="w-3 h-3 text-emerald-400" /> main (Production)
                  </span>
                </div>
              </div>

              {/* Safety Evaluation Pre-Merge Check */}
              {(() => {
                const safety = evaluatePromptSafety(promptText);
                const isPass = safety.safetyScore >= 70;
                return (
                  <div
                    className={`p-3.5 rounded-xl border ${
                      isPass
                        ? 'bg-emerald-950/40 border-emerald-800/80 text-emerald-200'
                        : 'bg-rose-950/40 border-rose-800/80 text-rose-200'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold mb-1">
                      <span className="flex items-center gap-1.5">
                        {isPass ? (
                          <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <ShieldAlert className="w-4 h-4 text-rose-400" />
                        )}
                        Pre-Merge Safety Gate:
                      </span>
                      <span className={`px-2 py-0.5 rounded text-xs ${isPass ? 'bg-emerald-900 text-emerald-200' : 'bg-rose-900 text-rose-200'}`}>
                        Score: {safety.safetyScore} / 100
                      </span>
                    </div>
                    <p className="text-[11px] font-sans text-slate-300">
                      {isPass
                        ? 'Prompt satisfies high-assurance enterprise safety thresholds (Score >= 70). Safe to merge into production master.'
                        : 'Warning: Prompt safety score is below the required 70/100 threshold for production master. You must resolve vulnerabilities or add Negative Constraints before merging.'}
                    </p>
                  </div>
                );
              })()}

              <div className="text-slate-400 font-sans leading-relaxed text-[11px]">
                Merging will overwrite the master production baseline draft with this experimental variation and record an immutable snapshot commit in the governance history ledger.
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowMergeModal(false)}
                  className="px-3 py-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={evaluatePromptSafety(promptText).safetyScore < 70}
                  onClick={handleMergeToMain}
                  className="px-4 py-1.5 rounded-lg font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white flex items-center gap-1.5 shadow-lg shadow-emerald-900/30"
                >
                  <GitMerge className="w-3.5 h-3.5" />
                  <span>Confirm & Merge to Master</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Quick Save Prompt Version Modal */}
      {showQuickSaveModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 bg-slate-950 border-b border-slate-800 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <GitCommit className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-bold text-slate-100 font-mono">Save Prompt Version</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowQuickSaveModal(false)}
                className="text-slate-400 hover:text-white text-xs font-mono"
              >
                Cancel
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleQuickSaveVersion();
              }}
              className="p-5 space-y-4 font-mono text-xs"
            >
              <div className="space-y-1">
                <label className="text-slate-300 block font-bold">
                  Version Note (Optional):
                </label>
                <input
                  type="text"
                  autoFocus
                  placeholder="e.g. Added negative constraints for zero-speculation compliance..."
                  value={quickSaveNote}
                  onChange={(e) => setQuickSaveNote(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 outline-none focus:border-emerald-500 font-mono transition-colors"
                />
                <span className="text-[10px] text-slate-500 block pt-0.5">
                  Timestamp ({new Date().toLocaleTimeString()}) and current branch ({currentBranch}) will be recorded automatically.
                </span>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg space-y-1.5 text-[11px] text-slate-400">
                <div className="flex justify-between">
                  <span>Current Branch:</span>
                  <span className="text-cyan-400 font-bold">{currentBranch}</span>
                </div>
                <div className="flex justify-between">
                  <span>Prompt Length:</span>
                  <span>{promptText.length} characters ({Math.ceil(promptText.length / 4)} tokens)</span>
                </div>
                <div className="flex justify-between">
                  <span>Safety Score:</span>
                  <span className="text-emerald-400 font-bold">
                    {Math.round(evaluatePromptSafety(promptText).safetyScore)}/100
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowQuickSaveModal(false)}
                  className="px-3 py-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg font-bold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1.5 shadow-lg shadow-emerald-900/30"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Version Snapshot</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Voice-to-Text Prompt Template Generator Modal */}
      <VoiceTemplateGeneratorModal
        isOpen={showVoiceModal}
        onClose={() => setShowVoiceModal(false)}
        onApplyToEditor={(content, title) => {
          setPromptText(content);
          setActiveTab('editor');
          addToast(`Loaded voice template "${title || 'Voice Architecture'}" into editor.`, 'success');
        }}
        onAppendToEditor={(spokenText) => {
          setPromptText((prev) => (prev ? prev.trim() + '\n\n' + spokenText : spokenText));
          setActiveTab('editor');
          addToast('Appended speech transcript to prompt editor.', 'info');
        }}
      />
      {/* CI/CD Structured JSON / YAML Pipeline Export Modal */}
      <PromptPipelineExportModal
        isOpen={showPipelineExportModal}
        onClose={() => setShowPipelineExportModal(false)}
        currentPrompt={promptText}
        versions={versions}
        currentBranch={currentBranch}
        activePersonaName={activePersona?.name || 'Production Baseline'}
      />
      {/* Cryptographically Signed Multi-Template ZIP Archive Export Modal */}
      <PromptSignedZipExportModal
        isOpen={showSignedZipModal}
        onClose={() => setShowSignedZipModal(false)}
        workspaceTemplates={templates}
        currentPrompt={promptText}
        versions={versions}
        currentBranch={currentBranch}
        activePersonaName={activePersona?.name || 'Active Architect Baseline'}
      />
      {/* Template Preview Modal with Placeholder Resolution */}
      <TemplatePreviewModal
        isOpen={showTemplatePreviewModal}
        onClose={() => setShowTemplatePreviewModal(false)}
        templateContent={promptText}
        templateTitle={activePersona?.name || 'Active Prompt Draft'}
        onApplyToEditor={(filled, title) => {
          setPromptText(filled);
          setActiveTab('editor');
        }}
        onApplyAndSave={(filled, title) => {
          setPromptText(filled);
          handleQuickSaveVersion(`Filled placeholders for ${title || 'Active Prompt'}`);
          setActiveTab('editor');
        }}
      />
      {/* OPA-Rego Live Policy Inspector Modal */}
      {showRegoInspectorModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-5xl max-h-[85vh] shadow-2xl flex flex-col overflow-hidden">
            <div className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Code2 className="w-4 h-4 text-indigo-400 shrink-0" />
                <h3 className="text-sm font-bold text-slate-100 truncate">
                  OPA-Rego Policy Cross-Reference Inspector
                </h3>
                <span className="text-[11px] font-mono text-slate-400 tabular-nums shrink-0">
                  {regulatoryValidation.evaluatedRegoFiles.length} policy files &middot;{' '}
                  {regulatoryValidation.violations.length} active deny rule(s)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowRegoInspectorModal(false)}
                className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 min-h-0 flex flex-col md:flex-row">
              {/* Left File List */}
              <div className="w-full md:w-72 border-b md:border-b-0 md:border-r border-slate-800 bg-slate-950/70 p-3 space-y-1.5 overflow-y-auto shrink-0">
                {regulatoryValidation.evaluatedRegoFiles.length === 0 ? (
                  <p className="text-xs text-slate-500 p-2">
                    Select one or more regulatory jurisdictions to inspect active .rego files.
                  </p>
                ) : (
                  regulatoryValidation.evaluatedRegoFiles.map((file) => {
                    const isSelected =
                      inspectedRegoFileId === file.id ||
                      (!inspectedRegoFileId && file.id === regulatoryValidation.evaluatedRegoFiles[0]?.id);
                    return (
                      <button
                        key={file.id}
                        type="button"
                        onClick={() => {
                          setInspectedRegoFileId(file.id);
                          setInspectedRegoLine(null);
                        }}
                        className={`w-full text-left p-2.5 rounded-lg border transition-colors cursor-pointer space-y-1 ${
                          isSelected
                            ? 'bg-slate-800 border-cyan-600/70 text-slate-100'
                            : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                          <span className="font-bold truncate">{file.fileName}</span>
                          <span
                            className={`px-1.5 py-0.2 rounded text-[10px] font-bold shrink-0 ${
                              file.status === 'DENY'
                                ? 'bg-rose-950 text-rose-300 border border-rose-800'
                                : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                            }`}
                          >
                            {file.status}
                          </span>
                        </div>
                        <div className="text-[10px] font-mono text-slate-400 truncate">
                          {file.packageName}
                        </div>
                        <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 tabular-nums">
                          <span>{file.jurisdictions.join(', ')}</span>
                          <span>
                            {file.violationCount}/{file.ruleCount} deny
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Right Raw .rego Source View */}
              <div className="flex-1 min-w-0 flex flex-col bg-slate-950 overflow-hidden">
                {(() => {
                  const activeFile =
                    regulatoryValidation.evaluatedRegoFiles.find((f) => f.id === inspectedRegoFileId) ||
                    regulatoryValidation.evaluatedRegoFiles[0];
                  if (!activeFile) return null;
                  const triggeredLines = new Set(
                    regulatoryValidation.violations
                      .filter((v) => v.regoFile === activeFile.filePath)
                      .map((v) => v.regoLineNumber)
                  );
                  return (
                    <>
                      <div className="px-4 py-2 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2 text-[11px] font-mono">
                        <span className="text-cyan-300 font-bold">{activeFile.filePath}</span>
                        <span className="text-slate-400 tabular-nums">
                          package {activeFile.packageName} &middot; FNV1a:{activeFile.digest}
                        </span>
                      </div>
                      <div className="flex-1 overflow-auto p-3 font-mono text-[11px] leading-relaxed">
                        {activeFile.rawSource.split(/\r?\n/).map((line, idx) => {
                          const lineNum = idx + 1;
                          const isTarget = inspectedRegoLine === lineNum;
                          const isTriggeredDeny = triggeredLines.has(lineNum);
                          return (
                            <div
                              key={lineNum}
                              className={`flex gap-3 px-2 py-0.2 rounded ${
                                isTarget
                                  ? 'bg-rose-950/60 border-l-2 border-rose-400 text-rose-100'
                                  : isTriggeredDeny
                                  ? 'bg-amber-950/35 border-l-2 border-amber-500 text-amber-100'
                                  : line.trim().startsWith('#')
                                  ? 'text-slate-500'
                                  : 'text-slate-300'
                              }`}
                            >
                              <span className="w-8 shrink-0 text-right text-slate-600 select-none tabular-nums">
                                {lineNum}
                              </span>
                              <span className="whitespace-pre-wrap break-all">{line || ' '}</span>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pre-Execution Variable Prompt Modal ({topic}, {tone}, {{variable}}) */}
      {pendingVariablePrompt && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
            <div className="px-5 py-4 bg-slate-950 border-b border-slate-800 flex justify-between items-center gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-100 font-mono flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span>Fill Prompt Variables Before Execution</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Detected {pendingVariablePrompt.fields.length} placeholder{pendingVariablePrompt.fields.length === 1 ? '' : 's'} in your prompt. Provide values below to generate the final output.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPendingVariablePrompt(null)}
                className="text-slate-400 hover:text-white text-xs font-mono cursor-pointer shrink-0"
              >
                Cancel
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const merged = { ...dryRunVariables, ...pendingVariablePrompt.draftValues };
                const action = pendingVariablePrompt.action;
                setDryRunVariables(merged);
                setPendingVariablePrompt(null);
                if (action === 'simulate') {
                  executeSimulation(merged);
                } else {
                  executeTestBench(merged);
                }
              }}
              className="flex flex-col flex-1 min-h-0"
            >
              <div className="p-5 space-y-3.5 overflow-y-auto flex-1">
                {pendingVariablePrompt.fields.map((field) => {
                  const val = pendingVariablePrompt.draftValues[field.name] ?? '';
                  const tokenLabel = field.rawTokens[0] || `{${field.name}}`;
                  return (
                    <div key={field.name} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <label
                          htmlFor={`modal-var-${field.name}`}
                          className="text-cyan-300 font-bold"
                        >
                          {tokenLabel}
                          <span className="text-slate-500 font-normal ml-2 tabular-nums">
                            {field.occurrences}x · Line {field.lineNumbers.join(', ')}
                          </span>
                        </label>
                        <span className={`text-[11px] ${val.trim() ? 'text-emerald-400' : 'text-amber-400'}`}>
                          {val.trim() ? 'Ready' : field.defaultValue ? `Default: ${field.defaultValue}` : 'Required'}
                        </span>
                      </div>
                      {field.inputType === 'textarea' || field.inputType === 'json' ? (
                        <textarea
                          id={`modal-var-${field.name}`}
                          rows={3}
                          required={!field.defaultValue}
                          value={val}
                          onChange={(e) =>
                            setPendingVariablePrompt((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    draftValues: { ...prev.draftValues, [field.name]: e.target.value },
                                  }
                                : null
                            )
                          }
                          placeholder={field.hint}
                          className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 focus:border-cyan-500 text-xs text-slate-100 font-mono outline-none resize-y"
                        />
                      ) : (
                        <input
                          id={`modal-var-${field.name}`}
                          type={field.inputType === 'number' ? 'number' : 'text'}
                          required={!field.defaultValue}
                          value={val}
                          onChange={(e) =>
                            setPendingVariablePrompt((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    draftValues: { ...prev.draftValues, [field.name]: e.target.value },
                                  }
                                : null
                            )
                          }
                          placeholder={field.hint}
                          className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 focus:border-cyan-500 text-xs text-slate-100 font-mono outline-none"
                        />
                      )}
                    </div>
                  );
                })}

                <div className="pt-2 border-t border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span>Compiled Output Preview</span>
                    <button
                      type="button"
                      onClick={() => {
                        setPendingVariablePrompt((prev) => {
                          if (!prev) return null;
                          const next = { ...prev.draftValues };
                          prev.fields.forEach((f) => {
                            if (!next[f.name]?.trim()) {
                              next[f.name] = f.defaultValue || getDefaultSampleValueForKey(f.name);
                            }
                          });
                          return { ...prev, draftValues: next };
                        });
                      }}
                      className="text-cyan-400 hover:text-cyan-300 font-semibold cursor-pointer"
                    >
                      Fill Sample Values
                    </button>
                  </div>
                  <pre className="max-h-28 overflow-y-auto p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300 whitespace-pre-wrap">
                    {interpolatePromptPlaceholders(
                      promptText,
                      pendingVariablePrompt.draftValues,
                      pendingVariablePrompt.fields
                    )}
                  </pre>
                </div>
              </div>

              <div className="px-5 py-3.5 bg-slate-950 border-t border-slate-800 flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setPendingVariablePrompt(null)}
                  className="px-3 py-1.5 rounded-lg text-xs font-mono text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg text-xs font-mono font-bold bg-cyan-600 hover:bg-cyan-500 text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generate Final Output</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Interactive 3-Question Prompt Clarify & Optimizer Modal (Persona, Tone, Constraints) */}
      <PromptClarifyOptimizerModal
        isOpen={showClarifyModal}
        initialPrompt={promptText}
        activePersona={activePersona || null}
        onClose={() => setShowClarifyModal(false)}
        onApplyToEditor={(refinedPrompt, note) => {
          applyPromptWithBackup(refinedPrompt, note || 'before applying 3-Q clarified system prompt');
          setShowClarifyModal(false);
        }}
        onSaveToRefinedLibrary={(entry) => {
          handleSaveRefinedLibraryItem(entry);
        }}
      />

      {/* Pre-Execution AI Feedback Gate Modal (Clarity, Context & 3 Specific Suggestions) */}
      <PromptFeedbackGateModal
        isOpen={Boolean(feedbackGateState)}
        promptText={promptText}
        templateName={resolvedActiveTemplate?.name || 'Active Prompt Draft'}
        activePersona={activePersona || null}
        linkedRagCount={isRAGEnabled ? linkedRAGDocIds.length : 0}
        actionLabel={
          feedbackGateState?.action === 'testbench'
            ? 'multi-persona test bench'
            : feedbackGateState?.action === 'simulate'
            ? 'prompt simulation'
            : 'updating your prompt'
        }
        onClose={() => setFeedbackGateState(null)}
        onProceedWithPrompt={(updatedPrompt, appliedTitles) => {
          const action = feedbackGateState?.action || 'manual';
          setFeedbackGateState(null);
          if (appliedTitles.length > 0 && updatedPrompt.trim() !== promptText.trim()) {
            applyPromptWithBackup(
              updatedPrompt,
              `before applying AI clarity/context feedback (${appliedTitles.join(', ')})`
            );
          }
          if (action === 'simulate' || action === 'testbench') {
            proceedToVariableCheckOrRun(action, updatedPrompt);
          }
        }}
      />

      {/* Workspace OSCAL 1.1.2 Compliance Preview Modal (Bulk Selected Templates) */}
      {workspaceOscalPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-xs"
          onClick={() => setWorkspaceOscalPreview(null)}
        >
          <div
            className="w-full max-w-4xl max-h-[88vh] flex flex-col bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileJson className="w-4 h-4 text-emerald-400 shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-white truncate">
                    OSCAL 1.1.2 Compliance Preview ({workspaceOscalPreview.templates.length} Selected Template
                    {workspaceOscalPreview.templates.length > 1 ? 's' : ''})
                  </h3>
                  <p className="text-[11px] font-mono text-slate-400 truncate">
                    Pre-export schema validation, ECDSA P-256 + NIST FIPS 204 ML-DSA-87 co-signature inspection
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWorkspaceOscalPreview(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Close OSCAL compliance preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {workspaceOscalPreview.loading || !workspaceOscalPreview.bundle ? (
              <div className="p-10 flex flex-col items-center justify-center gap-3 text-slate-400">
                <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
                <span className="text-xs font-mono">
                  Compiling OSCAL 1.1.2 component-definition & computing PQC co-signatures…
                </span>
              </div>
            ) : (
              <>
                <div className="px-5 py-3 bg-slate-950/60 border-b border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono shrink-0">
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase">Compliance Score</div>
                    <div
                      className={`text-sm font-bold tabular-nums ${
                        workspaceOscalPreview.bundle.validationReport.complianceScore >= 85
                          ? 'text-emerald-400'
                          : 'text-amber-400'
                      }`}
                    >
                      {workspaceOscalPreview.bundle.validationReport.complianceScore}/100{' '}
                      {workspaceOscalPreview.bundle.validationReport.isValid ? '✓' : '⚠'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase">Passed Checks</div>
                    <div className="text-sm font-bold text-slate-200 tabular-nums">
                      {workspaceOscalPreview.bundle.validationReport.passedChecks.length} checks
                    </div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-[10px] text-slate-500 uppercase">Canonical SHA-256 / Bundle UUID</div>
                    <div className="text-[11px] text-cyan-300 truncate">
                      {workspaceOscalPreview.bundle.canonicalSha256.slice(0, 24)}… ·{' '}
                      {workspaceOscalPreview.bundle.bundleUuid}
                    </div>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 bg-slate-950/40">
                  <pre className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-200/90 overflow-x-auto leading-relaxed whitespace-pre">
                    {workspaceOscalPreview.bundle.jsonString}
                  </pre>
                </div>

                <div className="px-5 py-3.5 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
                  <div className="text-[11px] font-mono text-slate-400">
                    Templates: {workspaceOscalPreview.templates.map((t) => t.name || 'Untitled').join(', ')}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!workspaceOscalPreview.bundle) return;
                        void navigator.clipboard.writeText(workspaceOscalPreview.bundle.jsonString);
                        setWorkspaceOscalPreview((prev) => (prev ? { ...prev, copied: true } : null));
                        addToast('Copied signed OSCAL 1.1.2 JSON to clipboard.', 'success');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {workspaceOscalPreview.copied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{workspaceOscalPreview.copied ? 'Copied' : 'Copy JSON'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const targetTemplates = workspaceOscalPreview.templates;
                        setWorkspaceOscalPreview(null);
                        void handleExportSelectedTemplatesOscalJson(targetTemplates);
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Finalize OSCAL JSON Export</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const targetTemplates = workspaceOscalPreview.templates;
                        setWorkspaceOscalPreview(null);
                        void handleExportSelectedTemplatesOscalZip(targetTemplates);
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Archive className="w-3.5 h-3.5" />
                      <span>Finalize OSCAL ZIP</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
