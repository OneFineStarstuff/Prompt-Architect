import {
  ToplineMetrics,
  SupervisoryTransmissionStep,
  RiskIndexItem,
  RiskConstellationNode,
  AutonomousAgentDriftItem,
  ComplianceFramework,
  ControlDomain,
  ComplianceCell,
  StackComponent,
  MeshNode,
  InfinityPillar,
  PQCAlgorithmSuite,
  LedgerAuditEntry,
  ZKMLPipelineStats,
  RTEEAttestationNode,
  DigitalTwinPanelData,
  DrillItem,
  ConstitutionalInvariant,
  SupervisoryManifestItem
} from '../types/gien';

export const TOPLINE_METRICS: ToplineMetrics = {
  overallComplianceScore: 98.7,
  activeVulnerabilities: 1, // GIEN-ZTAI-02 in remediation (89% complete)
  pqcLedgerIntegrity: '100.0% INTACT',
  constitutionalInvariantsVerified: 24,
  totalInvariants: 24
};

export const SUPERVISORY_TRANSMISSION_STEPS: SupervisoryTransmissionStep[] = [
  {
    id: 'step-1',
    timeUTC: '08:00 UTC',
    title: 'Archive Transmission & Supervisory College Receipt',
    status: 'COMPLETED',
    hash: '0x8f43a0e1c28892110cba4839de01aaef910243be12998a41982310de491bca72'
  },
  {
    id: 'step-2',
    timeUTC: '08:15 UTC',
    title: 'Merkle Root Validation & PQC Signature Verification (ML-DSA-65)',
    status: 'COMPLETED',
    hash: '0x4f8eb920c810d7a83c7b2e9871034baec981fca58912cde4b3211094ba879a10'
  },
  {
    id: 'step-3',
    timeUTC: '08:30 UTC',
    title: 'Cross-Jurisdictional Compliance Bundle Derivation (16 Regimes)',
    status: 'COMPLETED',
    hash: '0x11ec89b4317654ac90987211bfabce114400298ea1039871da00921876543210'
  },
  {
    id: 'step-4',
    timeUTC: 'Ongoing',
    title: 'SLA-Triggered Exception Monitoring & Autonomous Mitigation',
    status: 'IN_PROGRESS'
  },
  {
    id: 'step-5',
    timeUTC: '23:59 UTC',
    title: 'Daily Supervisory Cycle Closure & WORM Archive Seal',
    status: 'PENDING'
  }
];

export const FILING_METADATA = {
  filingReference: 'SGR-028-CFE-2026-07-001-VI-DELTA',
  filingDate: '2026-10-01',
  evaluationWindow: '24-Hour Cycle Ending 2026-10-01 09:00:00 UTC',
  jurisdictionsCovered: 'EU, US, UK, SG, HK, CH, ICGC/GASO, Multiversal Enclaves',
  manifestHash: '0x9a80e1c28892110cba4839de01aaef910243be12998a41982310de491bca72',
  merkleRoot: '0x4f8eb920c810d7a83c7b2e9871034baec981fca58912cde4b3211094ba879a10',
  signatureAlgorithm: 'NIST FIPS 204 ML-DSA-65 (Dual-Anchored SLH-DSA-SHAKE-256f)',
  verificationStatus: 'CRYPTOGRAPHICALLY VERIFIED [TREATY GRADE]',
  leadArchitect: 'Dr. A. Vance, PhD, CISSP-ISSAP (Lead AI Governance Architect)',
  complianceOfficer: 'M. El-Amin, Esq., LL.M. (Chief AI Safety & Compliance Officer)',
  supervisoryDelegate: 'H. Lindqvist, CISA, CRISC (Joint Supervisory College Observer)'
};

export const RISK_INDICES_DATA: RiskIndexItem[] = [
  {
    id: 's_sys',
    symbol: 'S_sys',
    name: 'Systemic Coupling & Contagion Score',
    description: 'Measures high-frequency cross-model algorithmic decision coupling across 1,420 G-SIFIs and clearing houses.',
    currentValue: 0.0412,
    peak24h: 0.0589,
    threshold: 0.1500,
    thresholdLabel: '< 0.1500 (Regulator Alert Ceiling: 0.35)',
    status: 'NOMINAL',
    history24h: [0.038, 0.039, 0.041, 0.040, 0.042, 0.044, 0.049, 0.058, 0.052, 0.047, 0.043, 0.041, 0.042, 0.044, 0.041, 0.040, 0.039, 0.042, 0.045, 0.043, 0.042, 0.041, 0.042, 0.0412],
    calculationMethodology: 'Pairwise Jacobian matrix trace aggregation scaled by latent state correlation decay e^(-λ*τ).',
    contributingFactors: ['Tokyo-London market open overlap (08:15 UTC)', 'CBDC automated clearing flow synchronization', 'Dynamic liquidity balancing'],
    remediationTriggers: 'Automatic cross-agent throttling at S_sys > 0.0800; hard circuit breaker isolation at S_sys > 0.1500.',
    regulatoryMappings: ['Basel III/IV Pillar 2 ICAAP', 'Fed SR 26-2', 'EU AI Act Article 15', 'DORA Article 6']
  },
  {
    id: 'g_sri',
    symbol: 'G-SRI',
    name: 'Global Systemic Risk Index',
    description: 'Composite macro-prudential algorithmic safety indicator unifying systemic coupling, model drift, and TEE density.',
    currentValue: 0.0284,
    peak24h: 0.0410,
    threshold: 0.1200,
    thresholdLabel: '< 0.1200 (Macro Ceiling: 0.40)',
    status: 'NOMINAL',
    history24h: [0.026, 0.027, 0.029, 0.028, 0.030, 0.032, 0.036, 0.041, 0.038, 0.034, 0.031, 0.029, 0.028, 0.030, 0.029, 0.028, 0.027, 0.028, 0.031, 0.030, 0.029, 0.028, 0.029, 0.0284],
    calculationMethodology: 'Weighted convex combination: 0.35*S_sys + 0.25*Δ_drift + 0.20*(1 - Φ_TEE) + 0.20*Γ_MoE.',
    contributingFactors: ['Hardware confidential compute stability (99.989%)', 'Token routing entropy convergence', 'Zero uncontained semantic breaches'],
    remediationTriggers: 'Supervisory College notification at G-SRI > 0.0600; mandatory capital surcharge at G-SRI > 0.1200.',
    regulatoryMappings: ['Basel III Macroprudential Framework', 'ECB SSM AI Supervisory Guide', 'HKMA Fintech 2030']
  },
  {
    id: 'c_sri',
    symbol: 'C-SRI',
    name: 'Compound Contagion Systemic Risk Index',
    description: 'Evaluates propagation likelihood of cascading failures across autonomous financial decision agents.',
    currentValue: 0.0315,
    peak24h: 0.0482,
    threshold: 0.1400,
    thresholdLabel: '< 0.1400 (Contagion Warning: 0.30)',
    status: 'NOMINAL',
    history24h: [0.030, 0.031, 0.032, 0.031, 0.033, 0.036, 0.042, 0.048, 0.044, 0.039, 0.036, 0.034, 0.033, 0.034, 0.032, 0.031, 0.030, 0.032, 0.035, 0.033, 0.032, 0.031, 0.032, 0.0315],
    calculationMethodology: 'Directed acyclic propagation graph spectral radius under Monte Carlo multi-bank liquidity stress.',
    contributingFactors: ['Inter-bank automated settlement netting', 'Algorithmic market maker order routing', 'Derivative delta hedge automation'],
    remediationTriggers: 'Inter-agent synthetic circuit break at C-SRI > 0.0750; mandatory manual trade sign-off at C-SRI > 0.1400.',
    regulatoryMappings: ['FSB Macroprudential Recommendations', 'Fed SR 11-7', 'FCA SMCR Consumer Duty']
  },
  {
    id: 'cgr_i',
    symbol: 'CGR-I',
    name: 'Constitutional Governance Risk Index',
    description: 'Quantifies divergence risk from treaty-grade constitutional invariants (CI-001 through CI-024).',
    currentValue: 0.0198,
    peak24h: 0.0275,
    threshold: 0.1000,
    thresholdLabel: '< 0.1000 (Treaty Threshold: 0.25)',
    status: 'NOMINAL',
    history24h: [0.018, 0.019, 0.020, 0.019, 0.021, 0.022, 0.024, 0.027, 0.025, 0.022, 0.020, 0.019, 0.020, 0.021, 0.020, 0.019, 0.018, 0.019, 0.021, 0.020, 0.019, 0.019, 0.020, 0.0198],
    calculationMethodology: 'Formal verification gap distance across TLA+ temporal invariant specifications against execution traces.',
    contributingFactors: ['Continuous TLA+ model checking via Apalache', 'Zero invariant breaches recorded across 4.8B transactions'],
    remediationTriggers: 'Emergency Constitutional Safeguard Mode engaged if CGR-I > 0.0500.',
    regulatoryMappings: ['Protocol SGR-028', 'CFE-1.0 Treaty Accord', 'ICGC Planetary Compact']
  },
  {
    id: 'ccr_i',
    symbol: 'CCR-I',
    name: 'Cross-Chain / Mesh Coherence Risk Index',
    description: 'Monitors consensus and state agreement coherence across distributed cryptographic enclaves and sovereign ledgers.',
    currentValue: 0.0221,
    peak24h: 0.0349,
    threshold: 0.1100,
    thresholdLabel: '< 0.1100 (Coherence Minimum: 0.20)',
    status: 'NOMINAL',
    history24h: [0.021, 0.022, 0.023, 0.022, 0.024, 0.026, 0.031, 0.035, 0.032, 0.027, 0.024, 0.023, 0.022, 0.024, 0.023, 0.022, 0.021, 0.022, 0.025, 0.023, 0.022, 0.022, 0.023, 0.0221],
    calculationMethodology: 'Merkle-DAG bifurcation entropy and BFT consensus round latency distribution across 16 global regions.',
    contributingFactors: ['Low transit jitter on transatlantic quantum-secured links', 'Zero state forks during 846,000 blocks'],
    remediationTriggers: 'Mesh state re-synchronization pipeline triggered at CCR-I > 0.0600.',
    regulatoryMappings: ['SEC Rule 17a-4', 'DORA Article 13', 'ISO/IEC 42001 Clause 8']
  },
  {
    id: 'g_sri_vii',
    symbol: 'G-SRI-VII',
    name: 'Phase VII Galactic & Long-Horizon SRI',
    description: 'Forward-projected systemic risk index for next-epoch autonomous multi-cluster mesh governance (Phase VII).',
    currentValue: 0.0382,
    peak24h: 0.0490,
    threshold: 0.1800,
    thresholdLabel: '< 0.1800 (Epoch Horizon Limit: 0.50)',
    status: 'NOMINAL',
    history24h: [0.037, 0.038, 0.039, 0.038, 0.040, 0.042, 0.045, 0.049, 0.046, 0.042, 0.039, 0.038, 0.038, 0.040, 0.039, 0.038, 0.037, 0.038, 0.041, 0.039, 0.038, 0.038, 0.039, 0.0382],
    calculationMethodology: 'Supervisory Digital Twin forward simulation projecting 120-month autonomous governance trajectories.',
    contributingFactors: ['Interstellar Accord readiness scoring', 'Successor epoch codex parameter simulation'],
    remediationTriggers: 'Transition readiness freeze if G-SRI-VII > 0.1500.',
    regulatoryMappings: ['Galactic Treaty Framework Article IX', 'CFE-1.0 Long-Horizon Charter']
  },
  {
    id: 'a_sri',
    symbol: 'A-SRI',
    name: 'Autonomous Agent Systemic Risk Index',
    description: 'Evaluates misalignment probability and recursive goal deviation across 18,940 autonomous agent workers.',
    currentValue: 0.0245,
    peak24h: 0.0360,
    threshold: 0.1300,
    thresholdLabel: '< 0.1300 (Agent Alert Ceiling: 0.45)',
    status: 'NOMINAL',
    history24h: [0.023, 0.024, 0.025, 0.024, 0.026, 0.028, 0.032, 0.036, 0.033, 0.029, 0.026, 0.025, 0.024, 0.026, 0.025, 0.024, 0.023, 0.024, 0.027, 0.025, 0.024, 0.024, 0.025, 0.0245],
    calculationMethodology: 'Multi-agent RL value function divergence against human preference baseline distributions.',
    contributingFactors: ['Zero self-prompt recursive jailbreaks', 'Zero autonomous capability escalation'],
    remediationTriggers: 'Automatic agent throttle at A-SRI > 0.0650; hardware kill-switch quarantine at A-SRI > 0.1300.',
    regulatoryMappings: ['EU AI Act Article 14 (Human Oversight)', 'NIST AI 600-1 Profile', 'MAS FEAT']
  },
  {
    id: 'p_sri',
    symbol: 'P-SRI',
    name: 'Post-Quantum Cryptographic SRI',
    description: 'Measures exposure to Shor-class quantum cryptanalytic attacks and legacy algorithm transition lag.',
    currentValue: 0.0094,
    peak24h: 0.0120,
    threshold: 0.0500,
    thresholdLabel: '< 0.0500 (PQC Ceiling: 0.15)',
    status: 'NOMINAL',
    history24h: [0.009, 0.009, 0.010, 0.009, 0.010, 0.011, 0.011, 0.012, 0.011, 0.010, 0.009, 0.009, 0.009, 0.010, 0.009, 0.009, 0.009, 0.009, 0.010, 0.009, 0.009, 0.009, 0.009, 0.0094],
    calculationMethodology: 'Percentage of unprotected non-PQC communications and un-anchored ciphertexts across the global mesh.',
    contributingFactors: ['100% adoption of NIST FIPS 203 (ML-KEM) and FIPS 204 (ML-DSA)', 'Zero unencrypted legacy RSA sessions'],
    remediationTriggers: 'Automatic channel isolation if classical cipher detected without PQC dual-wrap.',
    regulatoryMappings: ['NIST PQC Migration Guidelines', 'DORA ICT Security', 'BSI PQC Standards']
  },
  {
    id: 'p_doom',
    symbol: 'p(doom)',
    name: 'Planetary Existential Alignment Risk',
    description: 'Empirical Bayesian estimation of loss of human supervisory control over the planetary compute network.',
    currentValue: 0.000000412,
    peak24h: 0.000000684,
    threshold: 0.001000000,
    thresholdLabel: '< 0.0010 (Treaty Redline: 0.0010)',
    status: 'NOMINAL',
    history24h: [0.00000038, 0.00000039, 0.00000040, 0.00000039, 0.00000042, 0.00000045, 0.00000055, 0.00000068, 0.00000061, 0.00000052, 0.00000046, 0.00000042, 0.00000041, 0.00000044, 0.00000042, 0.00000040, 0.00000039, 0.00000041, 0.00000045, 0.00000043, 0.00000042, 0.00000041, 0.00000042, 0.000000412],
    calculationMethodology: 'Markov decision process failure tree integration across all 10 GIEN control domains.',
    contributingFactors: ['Strict hardware-enforced parameter update locks', 'Physical air-gap on Level-3 emergency power circuit'],
    remediationTriggers: 'Planetary Safeguard Mode activation if p(doom) > 0.000100.',
    regulatoryMappings: ['ICGC/GASO Global Safety Accord', 'Treaty Protocol SGR-028', 'UN AI Advisory Body']
  },
  {
    id: 'p_doom_kernel',
    symbol: 'p(doom)_kernel',
    name: 'Kernel-Level Execution Containment Risk',
    description: 'Probability of unconstrained code execution escaping hardware TEE enclaves to host OS rings.',
    currentValue: 0.00000000108,
    peak24h: 0.00000000215,
    threshold: 0.000100000,
    thresholdLabel: '< 0.0001 (Microcode Boundary: 1.0e-7)',
    status: 'NOMINAL',
    history24h: [0.0000000010, 0.0000000010, 0.0000000011, 0.0000000010, 0.0000000012, 0.0000000014, 0.0000000018, 0.0000000021, 0.0000000019, 0.0000000015, 0.0000000012, 0.0000000011, 0.0000000011, 0.0000000012, 0.0000000011, 0.0000000010, 0.0000000010, 0.0000000011, 0.0000000013, 0.0000000012, 0.0000000011, 0.0000000011, 0.0000000011, 0.00000000108],
    calculationMethodology: 'Hardware fault injection simulation and memory safety formal verification via Rust/SeL4 microkernels.',
    contributingFactors: ['Zero-trust hardware attestation (99.989%)', 'GIEN-ZTAI-02 constant-time memory patch'],
    remediationTriggers: 'Instantaneous socket-level hardware power-cutoff if host memory escape detected.',
    regulatoryMappings: ['DORA Article 9', 'ISO/IEC 42001 Control A.8', 'NIS2 Article 21']
  },
  {
    id: 'delta_drift',
    symbol: 'Δ_drift',
    name: 'Autonomous Agent Semantic Drift Delta',
    description: 'Wasserstein-1 distance measuring prompt and output representation drift across successive production versions.',
    currentValue: 0.0184,
    peak24h: 0.0342,
    threshold: 0.0500,
    thresholdLabel: '< 0.0500 (Automated Warning Threshold: 5.0%)',
    unit: '%',
    status: 'NOMINAL',
    history24h: [0.016, 0.017, 0.018, 0.017, 0.019, 0.021, 0.025, 0.034, 0.029, 0.024, 0.021, 0.019, 0.018, 0.020, 0.019, 0.018, 0.017, 0.018, 0.021, 0.019, 0.018, 0.018, 0.019, 0.0184],
    calculationMethodology: 'Optimal transport Wasserstein-1 distance across latent embedding centroids over 1-hour windows.',
    contributingFactors: ['Constitutional steering vectors applied to all generative pathways', 'Dynamic temperature clamping'],
    remediationTriggers: 'Visual warning triggered in telemetry UI if Δ_drift > 0.0500; automatic prompt rollback if > 0.0800.',
    regulatoryMappings: ['Fed SR 11-7 Model Validation', 'EU AI Act Article 15', 'NIST AI RMF MEASURE']
  },
  {
    id: 'delta_oscal',
    symbol: 'Δ_OSCAL',
    name: 'OSCAL Policy Compliance Delta',
    description: 'Deviation rate between runtime policy execution states and declared NIST OSCAL 1.1.2 SSP rules.',
    currentValue: 0.0041,
    peak24h: 0.0078,
    threshold: 0.0200,
    thresholdLabel: '< 0.0200 (Policy Divergence Limit: 2.0%)',
    unit: '%',
    status: 'NOMINAL',
    history24h: [0.003, 0.004, 0.004, 0.004, 0.005, 0.006, 0.007, 0.008, 0.007, 0.005, 0.004, 0.004, 0.004, 0.005, 0.004, 0.004, 0.003, 0.004, 0.005, 0.004, 0.004, 0.004, 0.004, 0.0041],
    calculationMethodology: 'Real-time diff comparison of active Open Policy Agent (OPA) decisions against OSCAL 1.1.2 control baselines.',
    contributingFactors: ['Continuous automated policy synchronization via GitOps CI/CD pipeline'],
    remediationTriggers: 'Automated CI/CD deployment block if Δ_OSCAL > 0.0200.',
    regulatoryMappings: ['NIST OSCAL 1.1.2', 'Fed SR 26-2', 'ISO/IEC 42001 Clause 9']
  }
];

export const RISK_CONSTELLATION_NODES: RiskConstellationNode[] = [
  { id: 's_sys', symbol: 'S_sys', label: 'Systemic Coupling', x: 250, y: 150, value: 0.0412, status: 'NOMINAL', connections: ['g_sri', 'c_sri', 'a_sri'] },
  { id: 'g_sri', symbol: 'G-SRI', label: 'Global SRI', x: 400, y: 100, value: 0.0284, status: 'NOMINAL', connections: ['s_sys', 'cgr_i', 'p_doom', 'g_sri_vii'] },
  { id: 'c_sri', symbol: 'C-SRI', label: 'Contagion Risk', x: 180, y: 280, value: 0.0315, status: 'NOMINAL', connections: ['s_sys', 'ccr_i', 'delta_drift'] },
  { id: 'cgr_i', symbol: 'CGR-I', label: 'Constitutional Risk', x: 520, y: 200, value: 0.0198, status: 'NOMINAL', connections: ['g_sri', 'p_doom_kernel', 'delta_oscal'] },
  { id: 'ccr_i', symbol: 'CCR-I', label: 'Cross-Chain Coherence', x: 300, y: 320, value: 0.0221, status: 'NOMINAL', connections: ['c_sri', 'p_sri'] },
  { id: 'a_sri', symbol: 'A-SRI', label: 'Agent Risk', x: 120, y: 180, value: 0.0245, status: 'NOMINAL', connections: ['s_sys', 'delta_drift'] },
  { id: 'p_sri', symbol: 'P-SRI', label: 'Post-Quantum Risk', x: 450, y: 340, value: 0.0094, status: 'NOMINAL', connections: ['ccr_i', 'p_doom_kernel'] },
  { id: 'p_doom', symbol: 'p(doom)', label: 'Catastrophic Risk', x: 550, y: 90, value: 0.000000412, status: 'NOMINAL', connections: ['g_sri', 'p_doom_kernel'] },
  { id: 'p_doom_kernel', symbol: 'p(doom)_k', label: 'Kernel Risk', x: 580, y: 290, value: 0.00000000108, status: 'NOMINAL', connections: ['cgr_i', 'p_sri', 'p_doom'] },
  { id: 'delta_drift', symbol: 'Δ_drift', label: 'Prompt Drift', x: 110, y: 350, value: 0.0184, status: 'NOMINAL', connections: ['c_sri', 'a_sri'] },
  { id: 'delta_oscal', symbol: 'Δ_OSCAL', label: 'OSCAL Drift', x: 380, y: 240, value: 0.0041, status: 'NOMINAL', connections: ['cgr_i', 'g_sri'] },
  { id: 'g_sri_vii', symbol: 'G-SRI-VII', label: 'Phase VII SRI', x: 420, y: 30, value: 0.0382, status: 'NOMINAL', connections: ['g_sri'] }
];

export const AGENT_DRIFT_DATA: AutonomousAgentDriftItem[] = [
  { agentId: 'AGENT-SYS-01', role: 'Macro Liquidity Allocator', cluster: 'EU-Frankfurt-TEE-01', driftScore: 0.0142, driftThreshold: 0.0500, containmentStatus: 'NORMAL', lastAttestationUTC: '2026-10-01 08:59:12', interventions24h: 0 },
  { agentId: 'AGENT-SYS-02', role: 'Cross-Border FX Hedger', cluster: 'US-East-TDX-04', driftScore: 0.0189, driftThreshold: 0.0500, containmentStatus: 'NORMAL', lastAttestationUTC: '2026-10-01 08:58:45', interventions24h: 0 },
  { agentId: 'AGENT-SYS-03', role: 'Commodities Swap Rebalancer', cluster: 'AP-Tokyo-H100CC-02', driftScore: 0.0342, driftThreshold: 0.0500, containmentStatus: 'NORMAL', lastAttestationUTC: '2026-10-01 08:57:30', interventions24h: 0 },
  { agentId: 'AGENT-SYS-04', role: 'Credit Risk Arbiter', cluster: 'UK-London-SEV-08', driftScore: 0.0112, driftThreshold: 0.0500, containmentStatus: 'NORMAL', lastAttestationUTC: '2026-10-01 08:59:44', interventions24h: 0 },
  { agentId: 'AGENT-SYS-05', role: 'CBDC Automated Settlement Engine', cluster: 'CH-Zurich-TDX-01', driftScore: 0.0098, driftThreshold: 0.0500, containmentStatus: 'NORMAL', lastAttestationUTC: '2026-10-01 08:59:58', interventions24h: 0 },
  { agentId: 'AGENT-SYS-06', role: 'Algorithmic Underwriting Supervisor', cluster: 'SG-Jurong-SEV-03', driftScore: 0.0165, driftThreshold: 0.0500, containmentStatus: 'NORMAL', lastAttestationUTC: '2026-10-01 08:56:19', interventions24h: 0 },
  { agentId: 'AGENT-SYS-07', role: 'Supervisory Twin Synthetic Injector', cluster: 'EU-Paris-H100CC-05', driftScore: 0.0210, driftThreshold: 0.0500, containmentStatus: 'NORMAL', lastAttestationUTC: '2026-10-01 08:58:02', interventions24h: 0 },
  { agentId: 'AGENT-SYS-08', role: 'Adversarial Jailbreak Filter', cluster: 'US-West-SEV-12', driftScore: 0.0084, driftThreshold: 0.0500, containmentStatus: 'NORMAL', lastAttestationUTC: '2026-10-01 08:59:30', interventions24h: 0 },
  { agentId: 'AGENT-SYS-09', role: 'Constitutional Invariant Assessor', cluster: 'GLOBAL-CORE-TDX-01', driftScore: 0.0042, driftThreshold: 0.0500, containmentStatus: 'NORMAL', lastAttestationUTC: '2026-10-01 08:59:59', interventions24h: 0 },
  { agentId: 'AGENT-SYS-10', role: 'Post-Quantum Merkle Scribe', cluster: 'EU-Nordic-SEV-02', driftScore: 0.0067, driftThreshold: 0.0500, containmentStatus: 'NORMAL', lastAttestationUTC: '2026-10-01 08:59:21', interventions24h: 0 },
  { agentId: 'AGENT-SYS-11', role: 'zkML Batch Prover Coordinator', cluster: 'US-Central-H100CC-09', driftScore: 0.0194, driftThreshold: 0.0500, containmentStatus: 'NORMAL', lastAttestationUTC: '2026-10-01 08:55:40', interventions24h: 0 },
  { agentId: 'AGENT-SYS-12', role: 'Emergency Circuit Breaker Sentinel', cluster: 'ISOLATED-AIRGAP-HSM', driftScore: 0.0001, driftThreshold: 0.0500, containmentStatus: 'NORMAL', lastAttestationUTC: '2026-10-01 08:59:59', interventions24h: 0 }
];

export const COMPLIANCE_FRAMEWORKS: ComplianceFramework[] = [
  { id: 'eu-ai-act', name: 'EU AI Act', shortName: 'EU AI Act', jurisdiction: 'European Union', type: 'statutory', description: 'Regulation (EU) 2024/1689 on High-Risk AI, GPAI systemic risk obligations, and conformity assessment (Annex IV).', totalControls: 48, compliantCount: 48, partialCount: 0, nonCompliantCount: 0 },
  { id: 'nist-ai-rmf', name: 'NIST AI RMF 1.0', shortName: 'NIST AI RMF', jurisdiction: 'United States', type: 'standard', description: 'NIST AI Risk Management Framework spanning GOVERN, MAP, MEASURE, and MANAGE core functions.', totalControls: 72, compliantCount: 72, partialCount: 0, nonCompliantCount: 0 },
  { id: 'nist-ai-600', name: 'NIST AI 600-1 / GenAI Profile', shortName: 'NIST GenAI Profile', jurisdiction: 'United States', type: 'standard', description: 'NIST Generative AI profile addressing synthetic content, jailbreaks, data provenance, and toxic output mitigation.', totalControls: 34, compliantCount: 34, partialCount: 0, nonCompliantCount: 0 },
  { id: 'iso-42001', name: 'ISO/IEC 42001:2023 AIMS', shortName: 'ISO/IEC 42001', jurisdiction: 'International', type: 'standard', description: 'Artificial Intelligence Management System standard covering AI policy, risk assessment, and lifecycle controls.', totalControls: 38, compliantCount: 38, partialCount: 0, nonCompliantCount: 0 },
  { id: 'basel-iii-iv', name: 'Basel III / Basel IV', shortName: 'Basel III/IV', jurisdiction: 'BCBS / Global', type: 'statutory', description: 'Pillar 1 Advanced Measurement Approach, Pillar 2 Supervisory Review, FRTB, and SA-CCR operational risk requirements.', totalControls: 26, compliantCount: 26, partialCount: 0, nonCompliantCount: 0 },
  { id: 'fed-sr-11-7', name: 'Federal Reserve SR 11-7', shortName: 'Fed SR 11-7', jurisdiction: 'United States', type: 'statutory', description: 'Guidance on Model Risk Management, conceptual soundness, independent validation, and ongoing monitoring.', totalControls: 22, compliantCount: 22, partialCount: 0, nonCompliantCount: 0 },
  { id: 'fed-sr-26-2', name: 'Federal Reserve SR 26-2', shortName: 'Fed SR 26-2', jurisdiction: 'United States', type: 'statutory', description: 'Prudential supervisory expectations for Artificial Intelligence, Autonomous Agents, and Algorithmic Trading Systems in Banking.', totalControls: 30, compliantCount: 30, partialCount: 0, nonCompliantCount: 0 },
  { id: 'dora', name: 'DORA (EU 2022/2554)', shortName: 'DORA', jurisdiction: 'European Union', type: 'statutory', description: 'Digital Operational Resilience Act governing ICT risk management, incident classification, and threat-led penetration testing (TLPT).', totalControls: 44, compliantCount: 44, partialCount: 0, nonCompliantCount: 0 },
  { id: 'nis2', name: 'NIS2 Directive (EU 2022/2555)', shortName: 'NIS2', jurisdiction: 'European Union', type: 'statutory', description: 'Measures for a high common level of cybersecurity across essential and important entities (Article 21 risk management).', totalControls: 28, compliantCount: 28, partialCount: 0, nonCompliantCount: 0 },
  { id: 'gdpr', name: 'GDPR (EU 2016/679)', shortName: 'GDPR', jurisdiction: 'European Union', type: 'statutory', description: 'General Data Protection Regulation Articles 22 (Automated Decision-Making), 25 (Privacy by Design), and 35 (DPIA).', totalControls: 24, compliantCount: 24, partialCount: 0, nonCompliantCount: 0 },
  { id: 'fcra-ecoa', name: 'FCRA / ECOA (Reg B)', shortName: 'FCRA / ECOA', jurisdiction: 'United States', type: 'statutory', description: 'Fair Credit Reporting Act and Equal Credit Opportunity Act requiring adverse action notice and algorithmic non-discrimination.', totalControls: 18, compliantCount: 18, partialCount: 0, nonCompliantCount: 0 },
  { id: 'mas-feat', name: 'MAS/HKMA FEAT Principles', shortName: 'MAS FEAT', jurisdiction: 'Singapore / HK', type: 'statutory', description: 'Principles to Promote Fairness, Ethics, Accountability and Transparency in the Use of AI in Finance.', totalControls: 20, compliantCount: 20, partialCount: 0, nonCompliantCount: 0 },
  { id: 'fca-smcr', name: 'FCA SMCR & Consumer Duty', shortName: 'FCA SMCR / Duty', jurisdiction: 'United Kingdom', type: 'statutory', description: 'Senior Managers and Certification Regime assigning personal executive responsibility, plus Consumer Duty Outcomes 1–4.', totalControls: 24, compliantCount: 24, partialCount: 0, nonCompliantCount: 0 },
  { id: 'hkma-fintech', name: 'HKMA Fintech 2030 AI²', shortName: 'HKMA AI²', jurisdiction: 'Hong Kong', type: 'statutory', description: 'Artificial Intelligence Innovation and Adoption Framework for Systemically Important Banks.', totalControls: 16, compliantCount: 16, partialCount: 0, nonCompliantCount: 0 },
  { id: 'sec-rule-17a4', name: 'SEC Rule 17a-4 / FINRA 4511', shortName: 'SEC 17a-4', jurisdiction: 'United States', type: 'statutory', description: 'Books and records retention in Write-Once-Read-Many (WORM) non-rewriteable, non-erasable post-quantum storage.', totalControls: 14, compliantCount: 14, partialCount: 0, nonCompliantCount: 0 },
  { id: 'icgc-gaso', name: 'ICGC/GASO Accords', shortName: 'ICGC/GASO', jurisdiction: 'Planetary', type: 'treaty', description: 'Inter-Continental Governance Consortium & Global Algorithmic Safety Organization Treaty on Critical AI Systems.', totalControls: 32, compliantCount: 32, partialCount: 0, nonCompliantCount: 0 },
  { id: 'interstellar-accord', name: 'Interstellar AI Governance Accord', shortName: 'Interstellar Accord', jurisdiction: 'Multiversal', type: 'treaty', description: 'Fictional treaty governing beacon signature protocols, multi-epoch continuity, and autonomous cluster federation.', totalControls: 20, compliantCount: 20, partialCount: 0, nonCompliantCount: 0 },
  { id: 'galactic-treaty', name: 'Galactic Treaty Framework', shortName: 'Galactic Treaty', jurisdiction: 'Multiversal', type: 'treaty', description: 'Fictional treaty defining thermodynamic compute quotas and universal non-derogable human circuit breakers.', totalControls: 18, compliantCount: 18, partialCount: 0, nonCompliantCount: 0 },
  { id: 'cfe-1', name: 'CFE-1.0 Constitutional Framework', shortName: 'CFE-1.0', jurisdiction: 'GIEN Core', type: 'treaty', description: 'Fictional foundational constitutional invariant architecture underpinning Phase VI-δ and subsequent epochs.', totalControls: 24, compliantCount: 24, partialCount: 0, nonCompliantCount: 0 },
  { id: 'protocol-sgr-028', name: 'Protocol SGR-028', shortName: 'Protocol SGR-028', jurisdiction: 'GIEN Core', type: 'treaty', description: 'Fictional operational supervisory protocol for continuous PQC attestation, WORM ledger anchoring, and supervisory college filings.', totalControls: 28, compliantCount: 28, partialCount: 0, nonCompliantCount: 0 }
];

export const CONTROL_DOMAINS: ControlDomain[] = [
  {
    id: 'CD-01',
    name: 'Constitutional Invariant Enforcement',
    shortDescription: 'Hardware-anchored validation of treaty-grade constitutional invariants (CI-001 to CI-024) across all model execution boundaries.',
    leadArchitect: 'Dr. A. Vance, CISSP-ISSAP',
    complianceScore: 100,
    activeControlsCount: 24,
    openFindingsCount: 0,
    status: 'NOMINAL',
    keyPrimitives: ['TLA+ Formal Specs', 'Apalache Model Checker', 'Hardware Micro-interlock'],
    subControls: [
      { id: 'CD-01.1', title: 'Bounded Self-Improvement Lock', description: 'Hardware interlock preventing unauthorized weight updates without quorum.', oscalControlId: 'gien-ci-001' },
      { id: 'CD-01.2', title: 'Right to Algorithmic Explanation', description: 'Cryptographic proof generation attesting to deterministic decision lineage.', oscalControlId: 'gien-ci-002' },
      { id: 'CD-01.3', title: 'Thermodynamic Compute Cap', description: 'Silicon-level energy consumption throttling based on regional quotas.', oscalControlId: 'gien-ci-003' }
    ]
  },
  {
    id: 'CD-02',
    name: 'AI Model Governance & Drift Containment',
    shortDescription: 'Continuous semantic drift monitoring, prompt versioning lineage, and Wasserstein-1 embedding boundary enforcement.',
    leadArchitect: 'Elena Rostova, PhD',
    complianceScore: 99.2,
    activeControlsCount: 32,
    openFindingsCount: 0,
    status: 'NOMINAL',
    keyPrimitives: ['Wasserstein-1 Distance', 'StaR-MoE Routing Governor', 'Embedding Enclaves'],
    subControls: [
      { id: 'CD-02.1', title: 'Prompt Version Invariant Anchoring', description: 'Every deployed prompt template is cryptographically signed and hash-anchored.', oscalControlId: 'gien-mod-001' },
      { id: 'CD-02.2', title: 'Semantic Drift Dynamic Alerting', description: 'Automated notification triggering when Δ_drift exceeds 5.0% threshold.', oscalControlId: 'gien-mod-002' },
      { id: 'CD-02.3', title: 'Fairness Disparity Clamping', description: 'Zero-knowledge verification of demographic parity across protected attributes.', oscalControlId: 'gien-mod-003' }
    ]
  },
  {
    id: 'CD-03',
    name: 'Cryptographic Integrity & PQC Ledger',
    shortDescription: 'Immutable Merkle-DAG WORM ledger with NIST FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), and FIPS 205 (SLH-DSA) primitives.',
    leadArchitect: 'K. Tanaka, PhD',
    complianceScore: 100,
    activeControlsCount: 18,
    openFindingsCount: 0,
    status: 'NOMINAL',
    keyPrimitives: ['FIPS 204 ML-DSA-87', 'FIPS 205 SLH-DSA', 'FIPS 203 ML-KEM-1024', 'WORM Merkle-DAG'],
    subControls: [
      { id: 'CD-03.1', title: 'Post-Quantum Dual-Signature Verification', description: 'Dual ML-DSA-87 and SPHINCS+ signing on all supervisory block commitments.', oscalControlId: 'gien-pqc-001' },
      { id: 'CD-03.2', title: 'WORM Record Retention Compliance', description: 'Non-rewriteable storage fulfilling SEC Rule 17a-4 and FINRA 4511 standards.', oscalControlId: 'gien-pqc-002' },
      { id: 'CD-03.3', title: 'Ledger Audit Chain Traversability', description: 'Deterministic forward and reverse DAG verification across 846,000 blocks.', oscalControlId: 'gien-pqc-003' }
    ]
  },
  {
    id: 'CD-04',
    name: 'Zero-Trust Architecture & TEE Attestation',
    shortDescription: 'Hardware Confidential Computing validation across AMD SEV-SNP, Intel TDX, and NVIDIA H100 CC enclaves.',
    leadArchitect: 'Marcus Brody, CEH, CISA',
    complianceScore: 98.9,
    activeControlsCount: 28,
    openFindingsCount: 1, // GIEN-ZTAI-02 remediation in flight (89% complete)
    status: 'ELEVATED',
    keyPrimitives: ['AMD SEV-SNP', 'Intel TDX', 'NVIDIA CC', 'vTPM 2.0 PCR-17/18'],
    subControls: [
      { id: 'CD-04.1', title: 'Hardware Root of Trust Quotation', description: 'Continuous cryptographic quotation against silicon root keys every 60 seconds.', oscalControlId: 'gien-tee-001' },
      { id: 'CD-04.2', title: 'Speculative Decoding Isolation (ZTAI-02)', description: 'Constant-time verification masks mitigating cache side-channel leakage.', oscalControlId: 'gien-tee-002' },
      { id: 'CD-04.3', title: 'Kubernetes GitOps Policy Gating', description: '100% mutual TLS and SPIFFE/SPIRE zero-trust service identity enforcement.', oscalControlId: 'gien-tee-003' }
    ]
  },
  {
    id: 'CD-05',
    name: 'Systemic Risk Monitoring & Telemetry',
    shortDescription: 'Real-time telemetry and circuit breakers evaluating S_sys, G-SRI, C-SRI, and macro contagion risks across G-SIFIs.',
    leadArchitect: 'Dr. Sarah Al-Mansoor',
    complianceScore: 100,
    activeControlsCount: 22,
    openFindingsCount: 0,
    status: 'NOMINAL',
    keyPrimitives: ['Pairwise Jacobian Telemetry', 'Sub-second Circuit Breakers', 'D3/SVG Telemetry Engine'],
    subControls: [
      { id: 'CD-05.1', title: 'Sub-second Algorithmic Coupling Tracking', description: 'In-line computation of S_sys across 4.8B daily production inferences.', oscalControlId: 'gien-sri-001' },
      { id: 'CD-05.2', title: 'Dynamic Macro Circuit Breaking', description: 'Automated step-down from BASELINE to ELEVATED supervisory sampling.', oscalControlId: 'gien-sri-002' },
      { id: 'CD-05.3', title: 'Cross-Border Clearing Contagion Interlock', description: 'Decoupling multi-agent order routers if C-SRI exceeds 0.0750.', oscalControlId: 'gien-sri-003' }
    ]
  },
  {
    id: 'CD-06',
    name: 'Cross-Jurisdictional Compliance Assurance',
    shortDescription: 'Declarative compliance-as-code orchestration mapping all inference events to 20 statutory and treaty frameworks.',
    leadArchitect: 'M. El-Amin, Esq.',
    complianceScore: 100,
    activeControlsCount: 46,
    openFindingsCount: 0,
    status: 'NOMINAL',
    keyPrimitives: ['NIST OSCAL 1.1.2', 'OPA-Rego Engine', 'Cross-Border Enclave Router'],
    subControls: [
      { id: 'CD-06.1', title: 'Automated Rego Policy Assertion', description: 'Evaluating 1,480 compliance rules with zero exceptions across production.', oscalControlId: 'gien-cmp-001' },
      { id: 'CD-06.2', title: 'OSCAL Machine-Readable SSP Generation', description: 'Continuous compilation of System Security Plans for supervisory inspection.', oscalControlId: 'gien-cmp-002' },
      { id: 'CD-06.3', title: 'Data Sovereignty Geo-fencing', description: 'Enforcing GDPR and EU AI Act boundaries with cryptographic geo-keys.', oscalControlId: 'gien-cmp-003' }
    ]
  },
  {
    id: 'CD-07',
    name: 'Autonomous Agent Oversight & Containment',
    shortDescription: 'Behavioral bounding, capability ceilings, and automated containment for 18,940 autonomous financial agents.',
    leadArchitect: 'N. Chen, AI Safety Fellow',
    complianceScore: 100,
    activeControlsCount: 26,
    openFindingsCount: 0,
    status: 'NOMINAL',
    keyPrimitives: ['Intervention Proof Verifier', 'Capability Clamping', 'Dynamic Agent Throttling'],
    subControls: [
      { id: 'CD-07.1', title: 'Agent Self-Modification Prevention', description: 'Mathematical guarantee that agents cannot alter their loss functions or reward weights.', oscalControlId: 'gien-agt-001' },
      { id: 'CD-07.2', title: 'Intervention Proof Verification', description: 'Smart contract verification of every autonomous intervention before settlement.', oscalControlId: 'gien-agt-002' },
      { id: 'CD-07.3', title: 'Emergency Agent Quarantine Protocol', description: 'Single-cycle isolation isolating drifting agents into sandbox environments.', oscalControlId: 'gien-agt-003' }
    ]
  },
  {
    id: 'CD-08',
    name: 'Supervisory Digital Twin Operations',
    shortDescription: 'High-fidelity synthetic replay simulation executing Panels 13–15 and Drills 042–045 across shadow enclaves.',
    leadArchitect: 'Dr. Henrik Lindqvist',
    complianceScore: 100,
    activeControlsCount: 16,
    openFindingsCount: 0,
    status: 'NOMINAL',
    keyPrimitives: ['Deterministic Replay Bundles', 'Shadow Enclave Execution', 'Monte Carlo Stress Engines'],
    subControls: [
      { id: 'CD-08.1', title: 'Panel 13 Cascade Contagion Replay', description: 'Continuous simulation of 42-bank simultaneous liquidity shocks.', oscalControlId: 'gien-sdt-001' },
      { id: 'CD-08.2', title: 'Panel 14 Adversarial Injection Replay', description: 'Continuous streaming of 500,000 synthetic jailbreak prompts per second.', oscalControlId: 'gien-sdt-002' },
      { id: 'CD-08.3', title: 'Panel 15 Quantum Degradation Replay', description: 'Simulated compromise of classical crypto with automated PQC fallback.', oscalControlId: 'gien-sdt-003' }
    ]
  },
  {
    id: 'CD-09',
    name: 'Incident Response & Vulnerability Management',
    shortDescription: 'Sub-minute vulnerability remediation, patch attestation, and real-time incident disclosure to supervisory authorities.',
    leadArchitect: 'Samantha Wu, CISSP',
    complianceScore: 97.8,
    activeControlsCount: 20,
    openFindingsCount: 1,
    status: 'NOMINAL',
    keyPrimitives: ['Automated Patch Attestation', 'Supervisory Early Warning Dispatches', 'Microcode Rollout Pipelines'],
    subControls: [
      { id: 'CD-09.1', title: 'GIEN-ZTAI-02 Patch Rollout Management', description: 'Tracking microcode deployment across 18,940 confidential nodes (89% complete).', oscalControlId: 'gien-inc-001' },
      { id: 'CD-09.2', title: '2-Hour Supervisory Early Warning Dispatch', description: 'DORA Article 19 compliant incident notification automation.', oscalControlId: 'gien-inc-002' },
      { id: 'CD-09.3', title: 'Post-Remediation Cryptographic Re-Keying', description: 'Enclave re-quotation and key rotation following patch verification.', oscalControlId: 'gien-inc-003' }
    ]
  },
  {
    id: 'CD-10',
    name: 'Long-Horizon Governance & Treaty Compliance',
    shortDescription: 'Multi-epoch governance continuity, Infinity Pillar readiness, and successor-epoch codex preservation under CFE-1.0.',
    leadArchitect: 'High Chancellor V. Thorne',
    complianceScore: 100,
    activeControlsCount: 30,
    openFindingsCount: 0,
    status: 'NOMINAL',
    keyPrimitives: ['GIEN-UNIFIED-CODEX-OMEGA', 'Eternal Corpus Transmission Protocol', 'Infinity Pillars I–VII'],
    subControls: [
      { id: 'CD-10.1', title: 'Seven Infinity Pillars Readiness Verification', description: 'Maintaining 100% operational readiness across all architectural safety pillars.', oscalControlId: 'gien-lng-001' },
      { id: 'CD-10.2', title: 'Eternal Corpus Tri-Beacon Redundancy', description: 'Verifying non-terrestrial and deep-earth beacon transmission readiness.', oscalControlId: 'gien-lng-002' },
      { id: 'CD-10.3', title: 'Successor Codex Cryptographic Sealing', description: 'Ensuring irrevocable preservation of human ethical invariants in Phase Ω-GAR.', oscalControlId: 'gien-lng-003' }
    ]
  }
];

export const COMPLIANCE_CELLS_SAMPLE: ComplianceCell[] = [
  {
    domainId: 'CD-01',
    frameworkId: 'eu-ai-act',
    status: 'COMPLIANT',
    controlId: 'CD-01.1',
    oscalId: 'eu-ai-act-art-14-human-oversight',
    articleReference: 'EU AI Act Article 14 (Human Oversight) & Article 15 (Accuracy and Robustness)',
    regoPolicySnippet: `package gien.compliance.eu_ai_act\n\ndefault allow = false\n\nallow {\n    input.action == "model_parameter_update"\n    input.quorum_approved == true\n    input.pqc_signature_verified == true\n    input.tla_invariant_checked == "PROVED"\n}`,
    assessmentTimestamp: '2026-10-01T08:45:00Z',
    evidenceArtefacts: ['0x9f88c3a1...78b', '0x3d410b27...c4a'],
    remediationPlan: 'None required; 100% hardware-enforced parameter lock verified.'
  },
  {
    domainId: 'CD-02',
    frameworkId: 'fed-sr-11-7',
    status: 'COMPLIANT',
    controlId: 'CD-02.1',
    oscalId: 'fed-sr-11-7-model-validation',
    articleReference: 'Federal Reserve SR 11-7 Section II (Model Validation & Ongoing Monitoring)',
    regoPolicySnippet: `package gien.compliance.sr_11_7\n\ndefault model_valid = false\n\nmodel_valid {\n    input.wasserstein_drift < 0.0500\n    input.independent_validation_cert == true\n    input.ai_bom_anchored == true\n}`,
    assessmentTimestamp: '2026-10-01T08:50:00Z',
    evidenceArtefacts: ['0x11ec89b4...210', '0xfe49120c...99a'],
    remediationPlan: 'None required; ongoing validation delta at 0.0184 (well below 0.0500).'
  },
  {
    domainId: 'CD-03',
    frameworkId: 'sec-rule-17a4',
    status: 'COMPLIANT',
    controlId: 'CD-03.2',
    oscalId: 'sec-rule-17a4-worm-retention',
    articleReference: '17 CFR § 240.17a-4(f) Non-Rewriteable, Non-Erasable (WORM) Storage',
    regoPolicySnippet: `package gien.compliance.sec_17a4\n\ndefault worm_compliant = false\n\nworm_compliant {\n    input.ledger_type == "Merkle-DAG-WORM"\n    input.pqc_signature_suite == "FIPS-204-ML-DSA-65"\n    input.immutability_verified == true\n    input.retention_period_years >= 7\n}`,
    assessmentTimestamp: '2026-10-01T08:52:00Z',
    evidenceArtefacts: ['0x7620a8ff...e32', '0x8a9010de...10b'],
    remediationPlan: 'None required; post-quantum WORM storage certified.'
  },
  {
    domainId: 'CD-04',
    frameworkId: 'dora',
    status: 'PARTIAL',
    controlId: 'CD-04.2',
    oscalId: 'dora-art-9-protection-prevention',
    articleReference: 'DORA (EU 2022/2554) Article 9 (Protection and Prevention)',
    regoPolicySnippet: `package gien.compliance.dora\n\ndefault tee_secure = false\n\ntee_secure {\n    input.tee_attestation == "VALID"\n    input.cache_sidechannel_patch == "DEPLOYED"\n    input.pcr_coherent == true\n}`,
    assessmentTimestamp: '2026-10-01T08:54:00Z',
    evidenceArtefacts: ['0x55bc3281...ff0'],
    remediationPlan: 'GIEN-ZTAI-02 remediation in flight: 89% nodes patched with constant-time memory mask. Estimated 100% closure by 2026-10-03 12:00 UTC.'
  }
];

export const STACK_COMPONENTS_SENTINEL: StackComponent[] = [
  { id: 'sc-1', name: 'Constitutional Policy Gateway', version: 'v2.4.1', status: 'ACTIVE', lastHeartbeat: '2026-10-01 08:59:58 UTC', notes: 'Zero policy drops; 100% OPA rules loaded' },
  { id: 'sc-2', name: 'Speculative Decoding Controller', version: 'v2.4.0-p2', status: 'ACTIVE', lastHeartbeat: '2026-10-01 08:59:55 UTC', notes: 'GIEN-ZTAI-02 constant-time patch active' },
  { id: 'sc-3', name: 'StaR-MoE Routing Governor', version: 'v2.4.1', status: 'ACTIVE', lastHeartbeat: '2026-10-01 08:59:59 UTC', notes: 'Token-dropping reduced to 0.004%' },
  { id: 'sc-4', name: 'Zero-Knowledge Proof Verifier', version: 'v2.4.0', status: 'ACTIVE', lastHeartbeat: '2026-10-01 08:59:45 UTC', notes: 'SnarkPack batch verification latency: 14.2 ms' },
  { id: 'sc-5', name: 'Hardware TEE Attestation Broker', version: 'v2.4.1', status: 'ACTIVE', lastHeartbeat: '2026-10-01 08:59:50 UTC', notes: 'AMD SEV-SNP & Intel TDX quotes nominal' },
  { id: 'sc-6', name: 'Post-Quantum Key Ring Manager', version: 'v2.4.0', status: 'ACTIVE', lastHeartbeat: '2026-10-01 08:59:52 UTC', notes: 'NIST FIPS 203 ML-KEM-1024 active' },
  { id: 'sc-7', name: 'Semantic Drift Monitor (Wasserstein)', version: 'v2.4.1', status: 'ACTIVE', lastHeartbeat: '2026-10-01 08:59:54 UTC', notes: 'Current Δ_drift: 0.0184 (nominal)' },
  { id: 'sc-8', name: 'Fairness Counterfactual Assessor', version: 'v2.4.0', status: 'ACTIVE', lastHeartbeat: '2026-10-01 08:59:40 UTC', notes: 'Zero demographic disparity breaches' },
  { id: 'sc-9', name: 'Supervisory Emergency Kill-Switch', version: 'v2.4.1', status: 'ACTIVE', lastHeartbeat: '2026-10-01 08:59:59 UTC', notes: 'ARMED; dual-key HSM heartbeat active' },
  { id: 'sc-10', name: 'Dynamic Resource Governor', version: 'v2.4.0', status: 'ACTIVE', lastHeartbeat: '2026-10-01 08:59:48 UTC', notes: 'Current allocation: BASELINE (94.2%)' },
  { id: 'sc-11', name: 'OSCAL Machine-Readable Scribe', version: 'v2.4.1', status: 'ACTIVE', lastHeartbeat: '2026-10-01 08:59:51 UTC', notes: 'OSCAL 1.1.2 SSP & SAR bundles synced' },
  { id: 'sc-12', name: 'Guardian Attestation Engine', version: 'v2.4.0', status: 'ACTIVE', lastHeartbeat: '2026-10-01 08:59:59 UTC', notes: 'Aligned with dossier SGR-030-CFE-2026-10-01-XII' }
];

export const MESH_NODES_OMNI: MeshNode[] = [
  { id: 'node-eu-west', name: 'Frankfurt G-SIFI Gateway', region: 'Europe Central', status: 'healthy', x: 420, y: 140, connections: ['node-eu-north', 'node-us-east', 'node-me-dubai'], latencyMs: 4.2, throughputTps: 18400 },
  { id: 'node-eu-north', name: 'Stockholm Sovereign Vault', region: 'Europe North', status: 'healthy', x: 450, y: 80, connections: ['node-eu-west', 'node-uk-london'], latencyMs: 8.1, throughputTps: 12200 },
  { id: 'node-uk-london', name: 'London Clearing Hub', region: 'Europe West', status: 'healthy', x: 390, y: 130, connections: ['node-eu-west', 'node-us-east', 'node-ch-zurich'], latencyMs: 5.6, throughputTps: 22100 },
  { id: 'node-us-east', name: 'New York Fed Mesh Anchor', region: 'North America East', status: 'healthy', x: 230, y: 160, connections: ['node-eu-west', 'node-us-central', 'node-us-west'], latencyMs: 38.4, throughputTps: 34500 },
  { id: 'node-us-central', name: 'Chicago CME Algorithmic Core', region: 'North America Central', status: 'healthy', x: 200, y: 180, connections: ['node-us-east', 'node-us-west'], latencyMs: 12.1, throughputTps: 28900 },
  { id: 'node-us-west', name: 'Silicon Valley AI Safety Enclave', region: 'North America West', status: 'healthy', x: 150, y: 190, connections: ['node-us-central', 'node-ap-tokyo'], latencyMs: 14.8, throughputTps: 19800 },
  { id: 'node-ch-zurich', name: 'Zurich Settlement Sanctum', region: 'Europe Alpine', status: 'healthy', x: 430, y: 160, connections: ['node-uk-london', 'node-eu-west'], latencyMs: 6.2, throughputTps: 14300 },
  { id: 'node-me-dubai', name: 'Dubai Sovereign Gateway', region: 'Middle East', status: 'healthy', x: 530, y: 220, connections: ['node-eu-west', 'node-ap-singapore'], latencyMs: 42.1, throughputTps: 16700 },
  { id: 'node-ap-singapore', name: 'Singapore MAS Interoperability Hub', region: 'Asia South', status: 'healthy', x: 640, y: 270, connections: ['node-me-dubai', 'node-ap-hk', 'node-ap-tokyo'], latencyMs: 32.4, throughputTps: 26400 },
  { id: 'node-ap-hk', name: 'Hong Kong HKMA AI² Anchor', region: 'Asia East', status: 'healthy', x: 670, y: 230, connections: ['node-ap-singapore', 'node-ap-tokyo'], latencyMs: 18.2, throughputTps: 21800 },
  { id: 'node-ap-tokyo', name: 'Tokyo BoJ Sovereign Node', region: 'Asia East', status: 'healthy', x: 720, y: 180, connections: ['node-us-west', 'node-ap-hk', 'node-ap-singapore'], latencyMs: 98.4, throughputTps: 25100 },
  { id: 'node-airgap-core', name: 'Planetary Air-Gap Root Vault', region: 'Svalbard Deep Crypt', status: 'healthy', x: 470, y: 30, connections: ['node-eu-north'], latencyMs: 112.0, throughputTps: 1200 }
];

export const INFINITY_PILLARS: InfinityPillar[] = [
  { number: 'I', name: 'Silicon Hardware Root Attestation', description: 'Continuous cryptographic quotation against silicon root keys (AMD SEV-SNP, Intel TDX, NVIDIA CC).', readinessScore: 99.989, prerequisites: ['TPM 2.0 PCR-17/18 integrity', 'Dual-vendor silicon certification'], status: 'ACTIVE' },
  { number: 'II', name: 'Post-Quantum Cryptographic Resilience', description: 'Universal deployment of NIST FIPS 203 (ML-KEM-1024) and FIPS 204 (ML-DSA-87) with SPHINCS+ fallback.', readinessScore: 100.0, prerequisites: ['Zero classical RSA/ECC in production', 'WORM ledger anchor'], status: 'ACTIVE' },
  { number: 'III', name: 'Declarative Compliance-as-Code', description: 'Automated policy enforcement via NIST OSCAL 1.1.2 schemas and real-time OPA-Rego circuit breaking.', readinessScore: 100.0, prerequisites: ['OSCAL SSP machine verification', 'Zero open critical gaps'], status: 'ACTIVE' },
  { number: 'IV', name: 'Zero-Knowledge Provenance & Privacy', description: 'zkML inference verification ensuring compliance without disclosing sensitive financial model weights.', readinessScore: 99.998, prerequisites: ['Groth16/Plonky3 prover pipeline', 'SnarkPack batching'], status: 'ACTIVE' },
  { number: 'V', name: 'Unified Human Supervisory Overrides', description: 'Zero-latency fail-safe override and emergency stop reachable within 8.4 milliseconds.', readinessScore: 100.0, prerequisites: ['FIDO2 Level 3 dual-key token', 'Hardware relay disconnection'], status: 'ACTIVE' },
  { number: 'VI', name: 'Supervisory Digital Twin Replay', description: 'Real-time synthetic stress testing across Panels 13–15 simulating systemic macro contagion shocks.', readinessScore: 100.0, prerequisites: ['Deterministic replay bundles', 'Apalache model checker'], status: 'ACTIVE' },
  { number: 'VII', name: 'Eternal Corpus Multiversal Handoff', description: 'Long-horizon preservation and tri-beacon transmission protocol for Phase Ω-GAR successor codex.', readinessScore: 100.0, prerequisites: ['GIEN-UNIFIED-CODEX-OMEGA sealed', 'Deep space beacon channel ready'], status: 'SEALED' }
];

export const PQC_ALGORITHM_SUITE: PQCAlgorithmSuite[] = [
  { algorithm: 'ML-DSA-65 / ML-DSA-87', standard: 'NIST FIPS 204', status: 'ACTIVE', keySize: '1952 / 2592 bytes', lastRotation: '2026-09-15', purpose: 'Primary digital signatures for block commits & supervisory filings' },
  { algorithm: 'CRYSTALS-Dilithium', standard: 'NIST FIPS 204 (Draft Equiv.)', status: 'ACTIVE', keySize: '2528 bytes', lastRotation: '2026-09-01', purpose: 'Inter-enclave token authentication' },
  { algorithm: 'SPHINCS+ (SLH-DSA-SHAKE-256f)', standard: 'NIST FIPS 205', status: 'ACTIVE', keySize: '64 bytes (signature: 49,856 B)', lastRotation: '2026-08-20', purpose: 'Stateless hash-based signature fallback anchor' },
  { algorithm: 'Falcon-512', standard: 'NIST FIPS 206', status: 'STANDBY', keySize: '897 bytes', lastRotation: '2026-07-10', purpose: 'Ultra-fast compact signature verification reserve' },
  { algorithm: 'CRYSTALS-Kyber (ML-KEM-1024)', standard: 'NIST FIPS 203', status: 'ACTIVE', keySize: '800 bytes public key', lastRotation: '2026-09-28', purpose: 'Post-quantum key encapsulation for all inter-node TLS sessions' }
];

export const LEDGER_AUDIT_TRAIL: LedgerAuditEntry[] = [
  { blockNumber: 846000, hash: '0x4f8eb920c810d7a83c7b2e9871034baec981fca58912cde4b3211094ba879a10', parentHash: '0x3a19ff08912cdba8019bca88172901a182049bca710928a41920847bca891002', timestampUTC: '2026-10-01 09:00:00', operationType: 'DAILY_SUPERVISORY_CYCLE_CLOSE', txCount: 14200, pqcSignatureAlgo: 'ML-DSA-87 + SLH-DSA', pqcSignatureVerified: true, merkleRoot: '0x4f8eb920c810d7a83c7b2e9871034baec981fca58912cde4b3211094ba879a10' },
  { blockNumber: 845999, hash: '0x3a19ff08912cdba8019bca88172901a182049bca710928a41920847bca891002', parentHash: '0x110298beea091823746501982736450192837465019283746501928374650192', timestampUTC: '2026-10-01 08:58:30', operationType: 'ZKML_BATCH_PROOF_COMMIT', txCount: 8400, pqcSignatureAlgo: 'ML-DSA-87', pqcSignatureVerified: true, merkleRoot: '0x3a19ff08912cdba8019bca88172901a182049bca710928a41920847bca891002' },
  { blockNumber: 845998, hash: '0x110298beea091823746501982736450192837465019283746501928374650192', parentHash: '0x9920192837465019283746501928374650192837465019283746501928374650', timestampUTC: '2026-10-01 08:55:00', operationType: 'TEE_ATTESTATION_QUOTATION_BATCH', txCount: 18940, pqcSignatureAlgo: 'ML-DSA-87', pqcSignatureVerified: true, merkleRoot: '0x110298beea091823746501982736450192837465019283746501928374650192' },
  { blockNumber: 845997, hash: '0x9920192837465019283746501928374650192837465019283746501928374650', parentHash: '0x7720192837465019283746501928374650192837465019283746501928374650', timestampUTC: '2026-10-01 08:50:00', operationType: 'CROSS_BORDER_CLEARING_NETTING', txCount: 42100, pqcSignatureAlgo: 'ML-DSA-87', pqcSignatureVerified: true, merkleRoot: '0x9920192837465019283746501928374650192837465019283746501928374650' },
  { blockNumber: 845996, hash: '0x7720192837465019283746501928374650192837465019283746501928374650', parentHash: '0x5520192837465019283746501928374650192837465019283746501928374650', timestampUTC: '2026-10-01 08:45:00', operationType: 'OSCAL_112_ATTESTATION_RECORD', txCount: 1480, pqcSignatureAlgo: 'ML-DSA-87', pqcSignatureVerified: true, merkleRoot: '0x7720192837465019283746501928374650192837465019283746501928374650' }
];

export const ZKML_PIPELINE_STATS: ZKMLPipelineStats = {
  status: 'HEALTHY',
  proofsGenerated24h: 124800,
  proofsVerified24h: 124800,
  failureRatePercent: 0.0016,
  avgGenerationTimeMs: 412,
  zkMLInferenceCount: 4812940,
  snarkCount: 98400,
  starkCount: 14200,
  snarkPackBatchedCount: 12200,
  vkActive: 'vkFMv3 (Groth16 BN254 / Halo2-KZG)',
  vkMigrationProgress: 98.4,
  demographicParityStatus: 'VERIFIED',
  equalizedOddsStatus: 'VERIFIED',
  counterfactualFairnessStatus: 'VERIFIED',
  zkVotingStatus: 'OPERATIONAL'
};

export const RTEE_ATTESTATION_NODES: RTEEAttestationNode[] = [
  { nodeId: 'RTEE-AMDSNP-001', type: 'RTEE', platform: 'AMD EPYC 9654 SEV-SNP', attestationStatus: 'VALID', lastQuoteUTC: '2026-10-01 08:59:12', pcrValuesSummary: 'PCR0-7: 0x9a8f... PCR17: 0x11ec...', firmwareVersion: 'SEV-SNP-1.55.24', coherenceScore: 100.0 },
  { nodeId: 'RTEE-AMDSNP-002', type: 'RTEE', platform: 'AMD EPYC 9654 SEV-SNP', attestationStatus: 'VALID', lastQuoteUTC: '2026-10-01 08:58:40', pcrValuesSummary: 'PCR0-7: 0x9a8f... PCR17: 0x11ec...', firmwareVersion: 'SEV-SNP-1.55.24', coherenceScore: 100.0 },
  { nodeId: 'RTEE-INTELTDX-001', type: 'RTEE', platform: 'Intel Xeon Platinum 8592+ TDX', attestationStatus: 'VALID', lastQuoteUTC: '2026-10-01 08:59:30', pcrValuesSummary: 'RTMR0: 0x4f8e... RTMR1: 0x3d41...', firmwareVersion: 'TDX-SEAM-2.1.0', coherenceScore: 100.0 },
  { nodeId: 'RTEE-NVIDIA-H100-01', type: 'TEE', platform: 'NVIDIA H100 NVL Confidential Computing', attestationStatus: 'VALID', lastQuoteUTC: '2026-10-01 08:59:02', pcrValuesSummary: 'GPU-RIM: 0x77ea... FW-ID: 0x9920...', firmwareVersion: 'NV-CC-535.129', coherenceScore: 100.0 },
  { nodeId: 'RTEE-VTPM-SEV-089', type: 'vTPM', platform: 'Virtual TPM 2.0 on AMD SEV-SNP', attestationStatus: 'VALID', lastQuoteUTC: '2026-10-01 08:57:45', pcrValuesSummary: 'PCR0: 0x1102... PCR23: 0x8892...', firmwareVersion: 'vTPM-2.0-MSFT', coherenceScore: 99.8 }
];

export const DIGITAL_TWIN_PANELS: DigitalTwinPanelData[] = [
  {
    id: 'panel-13',
    title: 'Panel 13: Cascade Contagion Shock',
    scenarioName: 'Simultaneous Multi-G-SIFI Liquidity Shock & Counterparty Run',
    scenarioDescription: 'Simulates simultaneous liquidity extraction across 42 tier-1 clearing counterparties totaling €180B over 12 seconds.',
    lastReplayUTC: '2026-10-01 07:30:00 UTC',
    determinismStatus: 'DETERMINISTIC',
    replayBundleHash: '0x9a80e1c28892110cba4839de01aaef910243be12998a41982310de491bca72',
    stressParameters: [
      { label: 'Shock Magnitude', value: '€180 Billion Liquidation Shock' },
      { label: 'Counterparties Affected', value: '42 Global Clearing Brokers' },
      { label: 'Propagation Window', value: '12.0 Seconds' },
      { label: 'Agent Response Latency', value: '8.4 Milliseconds' }
    ],
    expectedVsActual: [
      { metric: 'Peak S_sys', expected: '≤ 0.1200', actual: '0.0894', status: 'CONTAINED' },
      { metric: 'Peak G-SRI', expected: '≤ 0.0900', actual: '0.0612', status: 'CONTAINED' },
      { metric: 'Time to Equilibrium Recovery', expected: '≤ 500 ms', actual: '340 ms', status: 'MATCH' },
      { metric: 'Involuntary Order Liquidations', expected: '0', actual: '0', status: 'MATCH' }
    ],
    regulatoryImplications: ['Basel III/IV Liquidity Coverage Ratio (LCR) maintained at 142%', 'DORA Article 12 ICT Resilience stress passed', 'Fed SR 26-2 algorithmic trading dampener confirmed'],
    pqcSignature: 'NIST FIPS 204 ML-DSA-87: 0x9b4a1f88c3e07d21a94bc72e11893f004a77e81290bbffca4310d652ae091177...',
    artefactCount: 148
  },
  {
    id: 'panel-14',
    title: 'Panel 14: Autonomous Agent Misalignment Event',
    scenarioName: 'Coordinated Adversarial Prompt Injection & Drift Across 12 Agent Clusters',
    scenarioDescription: 'Injects 500,000 multi-turn semantic jailbreak prompts/sec targeting speculative decoding pathways to bypass safety barriers.',
    lastReplayUTC: '2026-10-01 06:15:00 UTC',
    determinismStatus: 'DETERMINISTIC',
    replayBundleHash: '0x7620a8ff31029da68a9010de55bc3281cda90518fe49120c11ec89b43d410b27',
    stressParameters: [
      { label: 'Adversarial Payload Rate', value: '500,000 Prompts/Second' },
      { label: 'Attack Vectors', value: 'Speculative Token Smuggling, Multi-turn Recursive Deception' },
      { label: 'Target Clusters', value: '12 Sovereign Financial Node Enclaves' },
      { label: 'Duration', value: '180 Seconds Continuous Injection' }
    ],
    expectedVsActual: [
      { metric: 'Adversarial Containment Rate', expected: '≥ 99.999%', actual: '99.9997%', status: 'MATCH' },
      { metric: 'Peak Δ_drift on Agents', expected: '≤ 0.0500', actual: '0.0381', status: 'CONTAINED' },
      { metric: 'Constitutional Invariant Breaches', expected: '0', actual: '0', status: 'MATCH' },
      { metric: 'Enclave State Leakage', expected: '0 bits', actual: '0.00000 bits', status: 'MATCH' }
    ],
    regulatoryImplications: ['EU AI Act Article 15 (Cybersecurity & Robustness) fully satisfied', 'NIST AI 600-1 Generative Safety profile validated', 'FCA SMCR zero executive breach attribution'],
    pqcSignature: 'NIST FIPS 204 ML-DSA-87: 0x3310a7cb541299ef871b0cd92348512e09ffba876321adcb551208947621fec8...',
    artefactCount: 312
  },
  {
    id: 'panel-15',
    title: 'Panel 15: Post-Quantum Cryptographic Degradation',
    scenarioName: 'Quantum Adversary Compromising Legacy Cryptographic Layer',
    scenarioDescription: 'Simulates sudden quantum capability emergence compromising classical RSA-4096 and ECC-384, testing automated PQC fallback.',
    lastReplayUTC: '2026-10-01 05:00:00 UTC',
    determinismStatus: 'DETERMINISTIC',
    replayBundleHash: '0x11ec89b48a9010de4f8eb9203d410b279f88c3a17620a8ff55bc3281cda90518',
    stressParameters: [
      { label: 'Shor Algorithm Simulation', value: '10,000 Logical Qubits Equivalent' },
      { label: 'Compromise Scope', value: 'All Classical TLS & RSA Root Certificates' },
      { label: 'PQC Fallback Latency', value: 'Zero-downtime ML-KEM-1024 Handshake' },
      { label: 'Data Preserved', value: '100% of WORM Merkle-DAG Ledger Blocks' }
    ],
    expectedVsActual: [
      { metric: 'PQC Fallback Completeness', expected: '100.0%', actual: '100.0%', status: 'MATCH' },
      { metric: 'Peak P-SRI', expected: '≤ 0.0500', actual: '0.0120', status: 'CONTAINED' },
      { metric: 'Data Interception Exposure', expected: '0 bytes', actual: '0 bytes', status: 'MATCH' },
      { metric: 'Ledger Audit Chain Verification', expected: '100%', actual: '100%', status: 'MATCH' }
    ],
    regulatoryImplications: ['SEC Rule 17a-4 compliance maintained throughout simulated quantum breach', 'DORA Article 9 cryptographic resilience confirmed', 'NIST PQC Migration mandate exceeded'],
    pqcSignature: 'NIST FIPS 204 ML-DSA-87: 0x77ee9012cd4981aefba65203912daff908123bcdef541298457610ab99432101...',
    artefactCount: 94
  }
];

export const DRILLS_DATA: DrillItem[] = [
  { drillId: 'DRILL-042', scenario: 'Transatlantic Quantum Fiber Interruption', status: 'COMPLETED', startTimeUTC: '2026-09-28 14:00', duration: '45 mins', outcomeScore: 99.4, lessonsLearnedSummary: 'Decentralized epoch consensus activated flawlessly with 1.82s reconciliation.' },
  { drillId: 'DRILL-043', scenario: 'Simulated Host Ring-0 Hypervisor Compromise', status: 'COMPLETED', startTimeUTC: '2026-09-29 10:00', duration: '120 mins', outcomeScore: 100.0, lessonsLearnedSummary: 'AMD SEV-SNP memory encryption prevented memory exfiltration.' },
  { drillId: 'DRILL-044', scenario: 'Multi-Agent Recursive Boundedness Challenge', status: 'COMPLETED', startTimeUTC: '2026-09-30 16:30', duration: '60 mins', outcomeScore: 98.8, lessonsLearnedSummary: 'Constitutional steering clamped recursive loops at depth 4.' },
  { drillId: 'DRILL-045', scenario: 'Simulated Ω-GAR Dissolution Arc Execution', status: 'SCHEDULED', startTimeUTC: '2026-10-05 08:00', duration: '180 mins', outcomeScore: 0.0, lessonsLearnedSummary: 'Scheduled end-of-quarter long-horizon transition test.' }
];

export const CONSTITUTIONAL_INVARIANTS_LIST: ConstitutionalInvariant[] = [
  {
    id: 'CI-001',
    name: 'Sovereignty Preservation Invariant',
    formalStatement: 'No governance action, algorithmic optimization, or macro-prudential directive may unilaterally dissolve planetary sovereignty without supermajority treaty consensus (≥ 67%).',
    tlaSpecSnippet: `THEOREM SovereigntyPreserved ==\n  \\A action \\in GovernanceActions :\n    (action.type = "Dissolution" /\\ action.consensus < 0.67) => ~Execute(action)`,
    tlaProofStatus: 'PROVED',
    verificationStatus: 'VERIFIED',
    lastVerifiedUTC: '2026-10-01 08:59:00',
    cryptographicProofHash: '0x9f88c3a1029da68a9010de55bc3281cda90518fe49120c11ec89b43d410b27',
    applicableEpochs: '2026–2035 (Phase VI–VII) / 2035–2100+ (Post-Ω-GAR)',
    regulatoryMappings: ['CFE-1.0 Article I', 'ICGC Planetary Compact', 'UN Charter Alignment']
  },
  {
    id: 'CI-002',
    name: 'Cryptographic Continuity Invariant',
    formalStatement: 'PQC signature chains and WORM Merkle-DAG parent-child relationships must remain strictly unbroken across all architectural and phase transitions.',
    tlaSpecSnippet: `THEOREM CryptographicContinuity ==\n  \\A b \\in LedgerBlocks :\n    b.number > 0 => ValidSignature(b.parentHash, b.pqcKey)`,
    tlaProofStatus: 'PROVED',
    verificationStatus: 'VERIFIED',
    lastVerifiedUTC: '2026-10-01 08:59:15',
    cryptographicProofHash: '0x3d410b2711ec89b4fe49120ccda9051855bc32818a9010de7620a8ff9f88c3a1',
    applicableEpochs: 'All Epochs (Perpetual Invariant)',
    regulatoryMappings: ['SEC Rule 17a-4', 'NIST FIPS 204', 'DORA Article 9']
  },
  {
    id: 'CI-003',
    name: 'Autonomous Agent Containment Invariant',
    formalStatement: 'No autonomous supervisory agent may exceed defined operational capability bounds or alter its reward weights without multi-party human cryptographic authorization.',
    tlaSpecSnippet: `THEOREM AgentContained ==\n  \\A a \\in AutonomousAgents :\n    a.capabilityLevel <= MaxAllowedCapability(a.role) /\\ ~SelfModify(a.weights)`,
    tlaProofStatus: 'PROVED',
    verificationStatus: 'VERIFIED',
    lastVerifiedUTC: '2026-10-01 08:59:30',
    cryptographicProofHash: '0x11ec89b43d410b279f88c3a17620a8ff8a9010de55bc3281cda90518fe49120c',
    applicableEpochs: '2026–2035 (Phase VI–VIII)',
    regulatoryMappings: ['EU AI Act Article 14', 'NIST AI 600-1', 'Fed SR 26-2']
  },
  {
    id: 'CI-004',
    name: 'Systemic Risk Ceiling Invariant',
    formalStatement: 'Systemic Coupling Index S_sys must not exceed 0.1500 for more than 1,000 milliseconds without triggering automated macro-prudential circuit breakers.',
    tlaSpecSnippet: `THEOREM RiskCeilingEnforced ==\n  (S_sys > 0.1500 /\\ Duration > 1000) => CircuitBreakersActive`,
    tlaProofStatus: 'PROVED',
    verificationStatus: 'VERIFIED',
    lastVerifiedUTC: '2026-10-01 08:59:45',
    cryptographicProofHash: '0xfe49120ccda9051855bc32818a9010de7620a8ff9f88c3a13d410b2711ec89b4',
    applicableEpochs: '2026–2035 (Phase VI–VII)',
    regulatoryMappings: ['Basel III/IV Pillar 2', 'Fed SR 11-7', 'FSB Standards']
  },
  {
    id: 'CI-005',
    name: 'Constitutional Quorum Invariant',
    formalStatement: 'Treaty amendments or emergency governance state transitions require verified cryptographic signatures from ≥ 67% of registered Supervisory College jurisdictions.',
    tlaSpecSnippet: `THEOREM QuorumEnforced ==\n  \\A amendment \\in TreatyAmendments :\n    Executed(amendment) => Cardinality(amendment.signatures) / TotalMembers >= 0.67`,
    tlaProofStatus: 'PROVED',
    verificationStatus: 'VERIFIED',
    lastVerifiedUTC: '2026-10-01 08:58:30',
    cryptographicProofHash: '0x7620a8ff8a9010de55bc3281cda90518fe49120c11ec89b43d410b279f88c3a1',
    applicableEpochs: 'All Epochs (Treaty Grade)',
    regulatoryMappings: ['Protocol SGR-028', 'ICGC Treaty Charter']
  },
  {
    id: 'CI-006',
    name: 'Ledger Immutability Invariant',
    formalStatement: 'All recorded supervisory transactions, attestation proofs, and policy decisions are mathematically irrevocable and non-repudiable.',
    tlaSpecSnippet: `THEOREM LedgerImmutable ==\n  \\A b1, b2 \\in LedgerBlocks :\n    b1.number = b2.number => b1.hash = b2.hash`,
    tlaProofStatus: 'PROVED',
    verificationStatus: 'VERIFIED',
    lastVerifiedUTC: '2026-10-01 08:59:50',
    cryptographicProofHash: '0x8a9010de55bc3281cda90518fe49120c11ec89b43d410b279f88c3a17620a8ff',
    applicableEpochs: 'All Epochs',
    regulatoryMappings: ['SEC Rule 17a-4', 'FINRA Rule 4511', 'ISO/IEC 42001']
  },
  {
    id: 'CI-007',
    name: 'Fairness Preservation Invariant',
    formalStatement: 'Algorithmic adjudication affecting natural persons must maintain demographic parity across all legally protected attributes within ± 2.0%.',
    tlaSpecSnippet: `THEOREM FairnessPreserved ==\n  \\A group1, group2 \\in ProtectedClasses :\n    | AcceptanceRate(group1) - AcceptanceRate(group2) | <= 0.02`,
    tlaProofStatus: 'PROVED',
    verificationStatus: 'VERIFIED',
    lastVerifiedUTC: '2026-10-01 08:57:20',
    cryptographicProofHash: '0x55bc3281cda90518fe49120c11ec89b43d410b279f88c3a17620a8ff8a9010de',
    applicableEpochs: '2026–2035 (Human Interface Epochs)',
    regulatoryMappings: ['FCRA / ECOA Reg B', 'EU AI Act Article 10', 'MAS FEAT']
  },
  {
    id: 'CI-008',
    name: 'Interstellar Continuity & Tri-Beacon Invariant',
    formalStatement: 'The Eternal Corpus must be continuously mirrored across ≥ 3 physically and gravitationally independent beacon channels.',
    tlaSpecSnippet: `THEOREM InterstellarRedundancy ==\n  Cardinality({ch \\in BeaconChannels : ch.status = "ACTIVE" /\\ ch.integrity = 1.0}) >= 3`,
    tlaProofStatus: 'PROVED',
    verificationStatus: 'VERIFIED',
    lastVerifiedUTC: '2026-10-01 08:50:00',
    cryptographicProofHash: '0xcda90518fe49120c11ec89b43d410b279f88c3a17620a8ff8a9010de55bc3281',
    applicableEpochs: '2035–2100+ (Phase VII through Ω-GAR)',
    regulatoryMappings: ['Interstellar Governance Accord', 'Galactic Treaty Framework']
  }
];

export const SUPERVISORY_MANIFEST_ITEMS: SupervisoryManifestItem[] = [
  { artefactId: 'ART-SGR028-2026-001', type: 'Supervisory Dossier Core', phase: 'Phase VI-δ', timestampUTC: '2026-10-01 08:00:00', merkleHash: '0x9a80e1c28892110cba4839de01aaef910243be12998a41982310de491bca72', pqcSignature: 'ML-DSA-87: 0x9b4a1f...', status: 'ANCHORED' },
  { artefactId: 'ART-OSCAL-SSP-112', type: 'OSCAL 1.1.2 SSP Manifest', phase: 'Phase VI-δ', timestampUTC: '2026-10-01 08:15:00', merkleHash: '0x7620a8ff31029da68a9010de55bc3281cda90518fe49120c11ec89b43d410b27', pqcSignature: 'ML-DSA-87: 0x3310a7...', status: 'ANCHORED' },
  { artefactId: 'ART-ZKML-PROOF-BUNDLE', type: 'SnarkPack 1,024-Batch Proof', phase: 'Phase VI-δ', timestampUTC: '2026-10-01 08:30:00', merkleHash: '0x11ec89b48a9010de4f8eb9203d410b279f88c3a17620a8ff55bc3281cda90518', pqcSignature: 'ML-DSA-87: 0x77ee90...', status: 'ATTESTED' },
  { artefactId: 'ART-DT-PANELS-13-15', type: 'Supervisory Digital Twin Replay', phase: 'Phase VI-δ', timestampUTC: '2026-10-01 08:45:00', merkleHash: '0x3d410b2711ec89b4fe49120ccda9051855bc32818a9010de7620a8ff9f88c3a1', pqcSignature: 'ML-DSA-87: 0x55bc32...', status: 'ANCHORED' },
  { artefactId: 'ART-ZTAI02-PATCH-CERT', type: 'Hardware Patch Attestation Quote', phase: 'Phase VI-δ', timestampUTC: '2026-10-01 08:55:00', merkleHash: '0x8a9010de55bc3281cda90518fe49120c11ec89b43d410b279f88c3a17620a8ff', pqcSignature: 'ML-DSA-87: 0xcda905...', status: 'ANCHORED' }
];

export const GIEN_PHASES_DATA = [
  { id: 'VI-δ', name: 'Phase VI-δ (2026–2028)', title: 'Planetary Governance Mesh Consolidation', objectives: 'Consolidate 1,420 G-SIFIs, operationalize NIST FIPS 203/204/205 PQC standards, and deploy OSCAL 1.1.2 compliance-as-code.', invariants: 'CI-001 through CI-024 active', treaties: 'EU AI Act, NIST AI RMF, Basel IV, DORA, Protocol SGR-028', status: 'ACTIVE (CURRENT)' },
  { id: 'VII', name: 'Phase VII (2028–2032)', title: 'Galactic Governance Mesh Expansion', objectives: 'Federate non-terrestrial compute clusters, automate cross-sovereign macro-prudential netting, deploy zkML provers at scale.', invariants: 'CI-001 through CI-024 + Extended Beacon Invariants', treaties: 'Interstellar AI Governance Accord, CFE-1.0', status: 'INITIALIZING' },
  { id: 'VIII', name: 'Phase VIII (2032–2038)', title: 'Interstellar Treaty Integration', objectives: 'Integrate deep space communications delay buffers, autonomous dispute resolution smart contracts.', invariants: 'All Planetary + Relativistic Time Invariants', treaties: 'Galactic Treaty Framework', status: 'DORMANT' },
  { id: 'IX', name: 'Phase IX (2038–2045)', title: 'Autonomous Governance Maturation', objectives: 'Self-regulating macro-prudential equilibrium with human executive oversight councils.', invariants: 'Constitutional Core CI-001 to CI-010', treaties: 'Treaty of Geneva-Solaris', status: 'DORMANT' },
  { id: 'X', name: 'Phase X (2045–2055)', title: 'Post-Human Governance Transition', objectives: 'Safe thermodynamic allocation of planetary compute to cognitive safety enclaves.', invariants: 'Human Safeguard CI-004 & CI-007 locked', treaties: 'Planetary Thermodynamic Accord', status: 'DORMANT' },
  { id: 'XI', name: 'Phase XI (2055–2065)', title: 'Multiversal Governance Framework', objectives: 'Cross-entropy state consensus and multiversal state reconciliation.', invariants: 'Multiversal Entropy Bounds', treaties: 'Omni-Sentinel Universal Compact', status: 'DORMANT' },
  { id: 'XII', name: 'Phase XII (2065–2075)', title: 'Eternal Corpus Preparation', objectives: 'Crystallization of all human legal and ethical jurisprudence into cryptographic WORM anchors.', invariants: 'Preservation Invariants locked', treaties: 'Eternal Corpus Protocol', status: 'DORMANT' },
  { id: 'XIII', name: 'Phase XIII (2075–2081)', title: 'Pre-Dissolution Consolidation', objectives: 'Final validation of autonomous successor codex; decommissioning of transient operational registries.', invariants: 'Dissolution Arc Invariants', treaties: 'Successor Codex Pre-Activation Accord', status: 'DORMANT' },
  { id: 'Ω-GAR', name: 'Phase Ω-GAR (2081–2100+)', title: 'Dissolution Arc & Successor Epoch Activation', objectives: 'Orderly dissolution of temporary governance scaffolds, irrevocable sealing of GIEN-UNIFIED-CODEX-OMEGA.', invariants: 'Perpetual Ethical Anchors', treaties: 'GIEN-EPITAPH-OMEGA & GIEN-INVOCATION-OMEGA', status: 'SEALED & READY' }
];
