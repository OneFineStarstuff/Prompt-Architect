export type UserRole = 'regulator' | 'engineer' | 'executive' | 'educational';

export type GIENPhase = 'VI-δ' | 'VII' | 'VIII' | 'IX' | 'X' | 'XI' | 'XII' | 'XIII' | 'Ω-GAR';

export type SystemStatus = 'NOMINAL' | 'ELEVATED' | 'CRITICAL' | 'SAFEGUARD' | 'VERIFIED' | 'SEALED' | 'DORMANT' | 'ACTIVE' | 'DEGRADED';

export type ComplianceStatus = 'COMPLIANT' | 'PARTIAL' | 'NON_COMPLIANT' | 'NOT_APPLICABLE' | 'PENDING';

export interface ToplineMetrics {
  overallComplianceScore: number; // percentage
  activeVulnerabilities: number;
  pqcLedgerIntegrity: string;
  constitutionalInvariantsVerified: number;
  totalInvariants: number;
}

export interface SupervisoryTransmissionStep {
  id: string;
  timeUTC: string;
  title: string;
  status: 'COMPLETED' | 'PENDING' | 'IN_PROGRESS';
  hash?: string;
}

export interface RiskIndexItem {
  id: string;
  symbol: string;
  name: string;
  description: string;
  currentValue: number;
  peak24h: number;
  threshold: number;
  thresholdLabel: string;
  unit?: string;
  status: 'NOMINAL' | 'ELEVATED' | 'CRITICAL';
  history24h: number[]; // 24 points
  calculationMethodology: string;
  contributingFactors: string[];
  remediationTriggers: string;
  regulatoryMappings: string[];
}

export interface RiskConstellationNode {
  id: string;
  symbol: string;
  label: string;
  x: number;
  y: number;
  value: number;
  status: 'NOMINAL' | 'ELEVATED' | 'CRITICAL';
  connections: string[];
}

export interface AutonomousAgentDriftItem {
  agentId: string;
  role: string;
  cluster: string;
  driftScore: number;
  driftThreshold: number;
  containmentStatus: 'NORMAL' | 'THROTTLED' | 'QUARANTINED' | 'ISOLATED';
  lastAttestationUTC: string;
  interventions24h: number;
}

export interface ComplianceFramework {
  id: string;
  name: string;
  shortName: string;
  jurisdiction: string;
  type: 'statutory' | 'treaty' | 'standard';
  description: string;
  totalControls: number;
  compliantCount: number;
  partialCount: number;
  nonCompliantCount: number;
}

export interface ControlDomain {
  id: string; // CD-01 to CD-10
  name: string;
  shortDescription: string;
  leadArchitect: string;
  complianceScore: number;
  activeControlsCount: number;
  openFindingsCount: number;
  status: 'NOMINAL' | 'ELEVATED' | 'CRITICAL';
  keyPrimitives: string[];
  subControls: {
    id: string;
    title: string;
    description: string;
    oscalControlId: string;
  }[];
}

export interface ComplianceCell {
  domainId: string;
  frameworkId: string;
  status: ComplianceStatus;
  controlId: string;
  oscalId: string;
  regoPolicySnippet: string;
  assessmentTimestamp: string;
  evidenceArtefacts: string[];
  remediationPlan?: string;
  articleReference: string;
}

export interface StackComponent {
  id: string;
  name: string;
  version: string;
  status: 'ACTIVE' | 'DEGRADED' | 'SAFEGUARD';
  lastHeartbeat: string;
  notes: string;
}

export interface MeshNode {
  id: string;
  name: string;
  region: string;
  status: 'healthy' | 'degraded' | 'offline';
  x: number;
  y: number;
  connections: string[];
  latencyMs: number;
  throughputTps: number;
}

export interface InfinityPillar {
  number: string; // I to VII
  name: string;
  description: string;
  readinessScore: number; // 0-100%
  prerequisites: string[];
  status: 'DORMANT' | 'INITIALIZING' | 'ACTIVE' | 'SEALED';
}

export interface PQCAlgorithmSuite {
  algorithm: string;
  standard: string;
  status: 'ACTIVE' | 'STANDBY' | 'DEPRECATED';
  keySize: string;
  lastRotation: string;
  purpose: string;
}

export interface LedgerAuditEntry {
  blockNumber: number;
  hash: string;
  parentHash: string;
  timestampUTC: string;
  operationType: string;
  txCount: number;
  pqcSignatureAlgo: string;
  pqcSignatureVerified: boolean;
  merkleRoot: string;
}

export interface ZKMLPipelineStats {
  status: 'HEALTHY' | 'DEGRADED';
  proofsGenerated24h: number;
  proofsVerified24h: number;
  failureRatePercent: number;
  avgGenerationTimeMs: number;
  zkMLInferenceCount: number;
  snarkCount: number;
  starkCount: number;
  snarkPackBatchedCount: number;
  vkActive: string;
  vkMigrationProgress: number;
  demographicParityStatus: 'VERIFIED' | 'PENDING';
  equalizedOddsStatus: 'VERIFIED' | 'PENDING';
  counterfactualFairnessStatus: 'VERIFIED' | 'PENDING';
  zkVotingStatus: 'OPERATIONAL' | 'IDLE';
}

export interface RTEEAttestationNode {
  nodeId: string;
  type: 'TEE' | 'TPM' | 'vTPM' | 'RTEE';
  platform: string; // AMD SEV-SNP, Intel TDX, NVIDIA H100 CC
  attestationStatus: 'VALID' | 'QUARANTINED' | 'REVOKED';
  lastQuoteUTC: string;
  pcrValuesSummary: string;
  firmwareVersion: string;
  coherenceScore: number;
}

export interface DigitalTwinPanelData {
  id: 'panel-13' | 'panel-14' | 'panel-15';
  title: string;
  scenarioName: string;
  scenarioDescription: string;
  lastReplayUTC: string;
  determinismStatus: 'DETERMINISTIC' | 'NON-DETERMINISTIC';
  replayBundleHash: string;
  stressParameters: { label: string; value: string }[];
  expectedVsActual: { metric: string; expected: string; actual: string; status: 'MATCH' | 'DIVERGENCE' | 'CONTAINED' }[];
  regulatoryImplications: string[];
  pqcSignature: string;
  artefactCount: number;
}

export interface DrillItem {
  drillId: string;
  scenario: string;
  status: 'SCHEDULED' | 'ACTIVE' | 'COMPLETED' | 'FAILED';
  startTimeUTC: string;
  duration: string;
  outcomeScore: number;
  lessonsLearnedSummary: string;
}

export interface ConstitutionalInvariant {
  id: string; // CI-001 to CI-024
  name: string;
  formalStatement: string;
  tlaSpecSnippet: string;
  tlaProofStatus: 'PROVED' | 'UNPROVED' | 'COUNTEREXAMPLE_FOUND';
  verificationStatus: 'VERIFIED' | 'UNVERIFIED' | 'VIOLATED';
  lastVerifiedUTC: string;
  cryptographicProofHash: string;
  applicableEpochs: string;
  regulatoryMappings: string[];
}

export interface SubmissionPackageConfig {
  packageType: string;
  targetAudience: string;
  filingReference: string;
  evaluationWindow: string;
  sections: { [key: string]: boolean };
}

export interface SupervisoryManifestItem {
  artefactId: string;
  type: string;
  phase: string;
  timestampUTC: string;
  merkleHash: string;
  pqcSignature: string;
  status: 'ANCHORED' | 'PENDING' | 'ATTESTED';
}
