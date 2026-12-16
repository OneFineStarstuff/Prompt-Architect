export interface VoiceAnnotation {
  id: string;
  timestamp: number;
  durationSeconds: number;
  transcript: string;
  author: string;
  category: 'Safety Review' | 'Clarity Feedback' | 'Statutory Compliance' | 'General';
  audioBlobUrl?: string;
}

export interface Persona {
  id: string;
  name: string;
  description: string;
  tone: string;
  principles?: string;
  vocabulary?: string;
  tags?: string[];
  examplePrompts?: string[];
  colorTheme?: string;
  avatarUrl?: string;
  avatarSvg?: string;
  avatarPrompt?: string;
}

export type PromptTemplateCategory =
  | 'Content Creation'
  | 'Coding Assistance'
  | 'Customer Service'
  | 'Creative Writing'
  | 'Technical Documentation'
  | 'Code Generation'
  | 'Data Analysis'
  | 'AI Governance & Safety'
  | 'Marketing & Outreach'
  | 'Executive Leadership';

export interface PromptVersion {
  id: string;
  content: string;
  timestamp: number;
  description: string;
  tags?: string[];
  safetyTier?: string;
  businessUnit?: string;
  modelCompatibility?: string;
  safetyScore?: number;
  ragContextFiles?: string[];
  branch?: string;
  commitHash?: string;
  parentCommitHash?: string;
  author?: string;
  refinementNote?: string;
  responseConsistencyScore?: number;
  driftPercentage?: number;
  voiceAnnotations?: VoiceAnnotation[];
}

export interface PromptBranch {
  name: string;
  description?: string;
  baseCommitHash?: string;
  createdAt: number;
  isDefault?: boolean;
}

export interface RAGDocument {
  id: string;
  name: string;
  category: 'NIST' | 'OPA_REGO' | 'ISO' | 'EU_AI_ACT' | 'IASOS_AAP1' | 'EAIP' | 'CUSTOM';
  description: string;
  summary: string;
  contentSnippet: string;
  tokenCount: number;
  sha256Hash: string;
  version: string;
  lastUpdated: string;
  linkedByDefault?: boolean;
}

export interface TestCase {
  id: string;
  name: string;
  variableValues: Record<string, string>;
  expectedOutput: string;
  expectedConditionType?: "Contains" | "Regex" | "AI Evaluation";
  lastRunResult?: 'pass' | 'fail' | null;
  lastRunOutput?: string;
  tags?: string[];
}

export interface ChainStep {
  templateId: string;
  outputToVariable: string;
  personaId?: string;
  conditionVariable?: string;
  conditionPattern?: string;
}

export interface VariableValidation {
  type: 'text' | 'number' | 'email' | 'date' | 'phone' | 'longtext' | 'boolean' | 'enum' | 'image';
  regex?: string;
  regexError?: string;
  options?: string[]; // for enum
  scope?: 'global' | 'local';
  required?: boolean;
  defaultValue?: string;
  maxLength?: number;
  min?: number;
  max?: number;
  colorTheme?: string;
}

export interface Snippet {
  id: string;
  name: string;
  content: string;
  tags?: string[];
}

export interface PromptTemplate {
  id: string;
  name: string;
  category: string;
  description?: string;
  tags?: string[];
  safetyTier?: string;
  businessUnit?: string;
  modelCompatibility?: string;
  versions: PromptVersion[];
  currentVersionId: string;
  draftContent?: string;
  variableLinks?: Record<string, string | { type: 'api', url: string, path: string } | { type: 'template', templateId: string, variable: string }>;
  variableDescriptions?: Record<string, string>;
  variableValidations?: Record<string, VariableValidation>;
  testCases?: TestCase[];
  savedVariables?: Record<string, string>;
  userId?: string;
  ownerId?: string;
  shareAccess?: 'read' | 'edit';
  sharedVersionId?: string;
  isChain?: boolean;
  isFavorite?: boolean;
  chainSteps?: ChainStep[];
  refinementExamples?: { promptInput: string; refinedOutput: string }[];
  project?: string;
  sensitivity?: 'low' | 'medium' | 'high' | 'critical';
  jurisdictions?: string[];
  tlaInvariants?: string[];
  opaPolicies?: string[];
  oscalControls?: string[];
}

export type UserRole = 'Administrator' | 'Prompt Engineer' | 'End User';

export interface Suggestion {
  id: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  content: string;
  proposedContent?: string;
  proposedVariables?: string[];
  baseVersionId?: string;
  timestamp: number;
  status: 'pending' | 'accepted' | 'rejected';
  type?: 'content_edit' | 'variable_change' | 'general';
}

export interface CollabComment {
  id: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  text: string;
  timestamp: number;
}

export interface InlineAnnotationReply {
  id: string;
  authorName: string;
  authorRole?: string;
  text: string;
  timestamp: number;
}

export interface InlineAnnotation {
  id: string;
  templateId?: string;
  templateName?: string;
  lineNumber: number;
  authorName: string;
  authorRole?: string;
  authorAvatar?: string;
  text: string;
  timestamp: number;
  status: 'open' | 'resolved';
  category: 'Security' | 'Constraint' | 'Clarity' | 'Variable' | 'General';
  replies?: InlineAnnotationReply[];
}

export interface ModelPricingConfig {
  id: string;
  name: string;
  provider: string;
  inputCostPer1M: number;
  outputCostPer1M: number;
  contextWindow: number;
  recommendedMaxOutput: number;
  tier: 'Flagship' | 'Fast / Lightweight' | 'Reasoning' | 'Open Weights';
  batchDiscountPercentage?: number;
}

export interface ZKPCommitment {
  proofType: string;
  merkleRoot: string;
  registryUri: string;
  verifiedAt: number;
}

export interface SystemicMetrics {
  gSriIndex: number;
  bbomDrift: number;
  activeCriticalAgents: number;
  lastZkProofTime: number;
}

export interface OSCALAssessment {
  id: string;
  timestamp: number;
  templateId: string;
  profileId: string;
  jurisdiction: string;
  complianceStatus: 'COMPLIANT' | 'MARGINAL' | 'BREACH_CONTAINED';
  systemicRiskIndex: number;
  findings: { controlId: string; description: string; riskScore: number }[];
  zkProofCommitment: ZKPCommitment;
}

export interface GenerationRecord {
  id: string;
  templateId?: string;
  templateName: string;
  promptContent: string;
  variables: Record<string, string>;
  result: string; // This is the generated prompt
  aiResponse?: string;
  personaId?: string;
  personaName?: string; // This is the AI's response
  timestamp: number;
  userId?: string;
  rating?: number;
  riskScore?: number;
  versionId?: string;
  output?: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'done' | 'blocked';
  dueDate?: number;
  priority: 'low' | 'medium' | 'high';
  dependencies?: string[];
  createdAt: number;
  updatedAt: number;
}

export type ExecutionModality = 'text' | 'image' | 'tts';

export interface ExecutionOptions {
  modality: ExecutionModality;
  model?: string;
  thinkingLevel?: 'high' | 'low' | 'minimal';
  useSearch?: boolean;
  aspectRatio?: string;
  imageSize?: string;
  voiceName?: string;
  activePersonaId?: string;
  temperature?: number;
  maxOutputTokens?: number;
  topP?: number;
  selectedTone?: 'formal' | 'casual' | 'humorous';
}

export interface PromptAnalysisResult {
  score?: number;
  ambiguityScore?: number;
  clarityIssues?: string[];
  suggestions?: { original: string; improved: string; reason: string }[];
}

export type ToastMessage = { id: string; message: string; type: 'success' | 'error' | 'warning' | 'info'; };

export interface Metric { name: string; value: number; change: string; status: 'NOMINAL' | 'ELEVATED' | 'DEGRADED'; threshold: string; }

export interface RecommendedAction { id: string; priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'; text: string; assignee: string; }

export interface GIENDomain { id: string; name: string; status: 'NOMINAL' | 'ELEVATED' | 'DEGRADED'; lastVerified: string; sparkline: number[]; dependencies?: string[]; }

export type GovernanceAuditEventType =
  | 'TEMPLATE_CREATED'
  | 'TEMPLATE_MODIFIED'
  | 'TEMPLATE_DELETED'
  | 'JURISDICTION_TAGGED'
  | 'VERSION_COMMITTED'
  | 'VERSION_RESTORED'
  | 'BRANCH_MERGED'
  | 'VOICE_REVIEW_ATTACHED'
  | 'REGULATORY_DEPLOYMENT'
  | 'POLICY_DRIFT_DETECTED';

export interface GovernanceAuditEntry {
  id: string;
  sequence: number;
  recordId: string;
  timestampUTC: string;
  retentionExpiresUTC: string;
  eventType: GovernanceAuditEventType;
  actor: string;
  targetId: string;
  targetName: string;
  jurisdictions: string[];
  summary: string;
  previousRecordHash: string;
  payloadSha256: string;
  wormStatus: 'SEALED_WORM_17A4';
  legalHold: boolean;
  metadata?: Record<string, string | number | boolean>;
}

export interface BenchmarkModelRunMetric {
  modelId: string;
  modelName: string;
  provider: string;
  latencyMs: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  totalCostUsd: number;
  complianceAdherencePct: number;
}

export interface BenchmarkRunSnapshot {
  id: string;
  templateId: string;
  templateName: string;
  timestamp: number;
  timestampISO: string;
  wallClockMs: number;
  totalTokens: number;
  totalCostUsd: number;
  avgLatencyMs: number;
  models: BenchmarkModelRunMetric[];
}


