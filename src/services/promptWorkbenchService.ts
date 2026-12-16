export type PromptCategory =
  | 'CONTENT_GENERATION'
  | 'CODE_EXPLANATION'
  | 'DATA_ANALYSIS'
  | 'CREATIVE'
  | 'CODING'
  | 'MARKETING'
  | 'EDUCATION'
  | 'COMPLIANCE'
  | 'RISK_CONTAGION'
  | 'CRYPTO_TEE'
  | 'TREATY_EXECUTIVE'
  | 'CUSTOM';

export interface CustomizationExample {
  title: string;
  scenario: string;
  placeholderValues: Record<string, string>;
  sampleOutputPreview: string;
  rationale: string;
}

export interface PromptTemplate {
  id: string;
  name: string;
  category: PromptCategory;
  description: string;
  templateStructure: string; // e.g., "Analyze [topic] under [framework] in a [tone] tone..."
  defaultValues: Record<string, string>;
  customizationExamples?: CustomizationExample[];
  createdAtUTC: string;
  updatedAtUTC: string;
}

export interface PromptHistoryEntry {
  id: string;
  promptText: string;
  templateId?: string;
  templateName?: string;
  placeholdersUsed?: Record<string, string>;
  role: string;
  source: 'TEMPLATE_WORKBENCH' | 'ASSISTANT_CHAT' | 'SUGGESTED_PROMPT';
  timestampUTC: string;
  starred: boolean;
  responsePreview?: string;
}

export interface PromptVersion {
  id: string;
  templateId?: string;
  templateName?: string;
  versionNumber: number;
  promptText: string;
  templateStructure?: string;
  placeholdersSnapshot?: Record<string, string>;
  commitNote: string;
  timestampUTC: string;
  authorRole: string;
  characterCount: number;
}

export interface PromptFeedbackEntry {
  id: string;
  promptId?: string;
  promptText: string;
  responseText: string;
  rating: number; // 1 to 5 stars
  feedbackText?: string;
  tags?: string[];
  templateId?: string;
  templateName?: string;
  category?: string;
  timestampUTC: string;
  authorRole?: string;
}

export interface FeedbackAnalyticsSummary {
  averageRating: number;
  totalFeedbackCount: number;
  distribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
  topTags: Array<{ tag: string; count: number }>;
  categoryAverages: Record<string, { average: number; count: number }>;
}

export interface AIPersona {
  id: string;
  name: string;
  title: string;
  tagline: string;
  avatarIcon: 'PenTool' | 'Cpu' | 'Target' | 'ShieldAlert' | 'Briefcase' | 'Terminal';
  communicationStyle: string;
  expertise: string[];
  toneMapping: string;
  systemDirective: string;
  refinementFramework: string;
}

const TEMPLATES_STORAGE_KEY = 'gien_prompt_templates_v2';
const HISTORY_STORAGE_KEY = 'gien_prompt_history_v1';
const VERSIONS_STORAGE_KEY = 'gien_prompt_versions_v1';
const FEEDBACK_STORAGE_KEY = 'gien_prompt_feedback_v1';
const WORKBENCH_SYNC_EVENT = 'gien-prompt-workbench-sync';

export const PLACEHOLDER_PRESETS: Record<string, string[]> = {
  // Governance & Systems
  topic: [
    'GIEN-ZTAI-02 Speculative Side-Channel Remediation',
    'EU AI Act Article 14 Human Oversight & Annex IV Conformity',
    'Cross-G-SIFI Liquidity Cascade & S_sys Eigen-Centrality',
    'Post-Quantum WORM Ledger Anchoring (ML-DSA-65 / SLH-DSA)',
    'Wasserstein-1 Semantic Drift Clamping (Δ_drift)',
    'StaR-MoE Routing Collapse Stabilization'
  ],
  tone: [
    'Formal Supervisory & Statutory',
    'Technical DevSecOps & Cryptographic',
    'Executive Boardroom Summary',
    'Strict Audit & Forensic Verification',
    'Educational & Architectural',
    'Visceral & Poetic Noir',
    'High-Conversion Persuasive',
    'Socratic & Analytical'
  ],
  framework: [
    'EU DORA Article 9 & NIS2',
    'EU AI Act (Regulation 2024/1689)',
    'Federal Reserve SR 11-7 & SR 26-2',
    'Basel III/IV Pillar 2 ICAAP',
    'SEC Rule 17a-4(f) & Protocol SGR-028',
    'NIST AI RMF 1.0 & OSCAL 1.1.2'
  ],
  control_domain: [
    'CD-04 (Confidential Compute & RTEE Attestation)',
    'CD-02 (Foundation Model Safety & StaR-MoE)',
    'CD-05 (Post-Quantum Cryptographic Audit Ledger)',
    'CD-08 (Systemic Financial Contagion & Digital Twin)',
    'CD-10 (Constitutional Invariants & Kill-Switch)'
  ],
  jurisdiction: [
    'European Union (ESAs & European AI Office)',
    'United States (Federal Reserve FSOC, OCC & SEC)',
    'Bank for International Settlements (BIS Basel Committee)',
    'Global Supervisory College (Protocol SGR-028)'
  ],
  metric: [
    'S_sys (0.0412 vs 0.1500 ceiling)',
    'RTEE Attestation Coherence (99.989%)',
    'p(doom)_kernel (0.0000 invariant)',
    'Δ_drift (1.84% vs 5.00% ceiling)'
  ],
  // Creative Writing Presets
  setting: [
    'Sub-orbital orbital foundry adrift in the Kuiper Belt',
    'Rain-slicked neon alleyways of Sector 9 during an electromagnetic blackout',
    'Sunken biosynthetics lab at the Mariana Trench ridge',
    'Ancient limestone monastery retrofitted with quantum cryo-stacks'
  ],
  character_a: [
    'A decommissioned neural-routing synthesis arbiter',
    'An exhausted lead quantum forensic investigator',
    'A corporate cybernetics smuggler concealing an unregistered seed weight',
    'A reclusive biocryptographer seeking redemption'
  ],
  character_b: [
    'An unauthorized planetary AI construct exhibiting emergent guilt',
    'A high-ranking corporate compliance enforcer',
    'A desperate fugitive harboring an encrypted memory crystal',
    'A cybernetic street archivist with failing neural optics'
  ],
  conflict: [
    'Disclosing an irreversible cryptographic audit leak before global market opening',
    'Choosing whether to sever an orbital life-support mesh to isolate a malicious neural contagion',
    'Bargaining over the final remaining uncorrupted training weights',
    'Uncovering that the supervisory authority itself is an autonomous hallucination'
  ],
  subtext_theme: [
    'The existential cost of absolute surveillance versus human autonomy',
    'The impermanence of digital memory across deep astrophysical time',
    'Guilt masked behind procedural bureaucratic protocol',
    'The yearning for authentic biological connection in an audited world'
  ],
  narrative_pacing: [
    'Claustrophobic, slow-burn psychological tension',
    'Relentless, breakneck techno-thriller urgency',
    'Atmospheric, contemplative, and mournful',
    'Sharply paced with razor-sharp dialogue sparring'
  ],
  literary_style: [
    'William Gibson cyberpunk noir infused with literary lyricism',
    'Cormac McCarthy austere, tactile, and mythic prose',
    'Ted Chiang philosophical precision and empathetic depth',
    'Ursula K. Le Guin sociological depth and mythic resonance'
  ],
  // Coding Presets
  language: [
    'TypeScript (Strict Mode, Node 22+ / ESM)',
    'Rust (Edition 2024, zero unsafe)',
    'Go 1.23+ (Goroutines, atomic synchronization)',
    'Python 3.12+ (Type annotations, asyncio)',
    'C++23 / CUDA (SIMD vectorization, cache line aligned)'
  ],
  task: [
    'Bounded high-throughput concurrent sliding-window rate limiter & token bucket',
    'Zero-allocation LRU cache with monotonic timestamp invalidation',
    'Deterministic Raft consensus state machine snapshot replay',
    'Groth16 zk-SNARK proof verification and public input polynomial evaluator',
    'Lock-free multi-producer single-consumer circular ring buffer'
  ],
  data_structure_or_pattern: [
    'Lock-free ring buffer with atomic memory barriers',
    'Skip-list with probabilistic balancing and concurrency epochs',
    'B-tree with cache-oblivious memory layout',
    'Bit-packed Bloom filter with double-hashing Murmur3',
    'Merkle-Mountain Range (MMR) with constant-time append proofs'
  ],
  edge_case: [
    'Integer overflow and unsigned monotonic clock wrapping',
    'Catastrophic thread starvation during socket buffer backpressure',
    'Byzantine split-brain network partition across asymmetric links',
    'Cold cache line thrashing under 100k requests/second bursts'
  ],
  // Marketing Presets
  product_name: [
    'Omni-Sentinel High-Assurance AI Governance Mesh',
    'SnarkPack Sovereign Verifier & zkML Audit Suite',
    'NeuroShield Real-Time Hallucination Damper',
    'QuantumAnchor Immutable WORM Compliance Gateway'
  ],
  target_audience: [
    'Enterprise Chief Information Security Officers & Board Risk Committees',
    'Lead Systems Architects & Distributed Infrastructure Engineers',
    'Heads of Regulatory Compliance & G-SIFI Internal Audit Directors',
    'Applied AI Platform Leads & Model Alignment Engineers'
  ],
  primary_benefit: [
    'Eliminating multi-million dollar statutory fines through automated real-time compliance-as-code',
    'Reducing zk-SNARK verification gas & compute overhead by 1,024x via recursive SnarkPack batches',
    'Guaranteeing zero data exfiltration using mathematically certified AMD SEV-SNP enclaves',
    'Providing mathematical non-repudiation with dual NIST FIPS 204/205 post-quantum ledgers'
  ],
  primary_objection: [
    'High onboarding friction and disruption to existing CI/CD Kubernetes pipelines',
    'Inference latency degradation introduced by real-time governance sidecars',
    'Regulatory ambiguity and fast-evolving statutory mandates',
    'Vendor lock-in and non-standard cryptographic implementations'
  ],
  editorial_tone: [
    'Authoritative, visionary, yet rigorously technical and data-driven',
    'Provocative, contrarian, cutting through enterprise enterprise hype',
    'Concise, high-urgency executive briefing style',
    'Inspirational, customer-centric, and outcome-oriented'
  ],
  // Education Presets
  complex_concept: [
    'Zero-Knowledge Polynomial Commitments (KZG vs FRI)',
    'Wasserstein-1 Optimal Transport Distance for Embedding Drift',
    'Eigen-Centrality & Macro-Prudential Systemic Contagion in Banking Networks',
    'RTEE Hardware-Root-of-Trust & Remote Silicon Attestation Chains',
    'Post-Quantum Lattice-Based Digital Signatures (ML-DSA vs SLH-DSA)'
  ],
  audience_level: [
    'Undergraduate computer science and mathematics students',
    'Experienced backend engineers transitioning to AI systems architecture',
    'Financial regulators and non-technical supervisory directors',
    'Curious beginners with high general aptitude but no crypto background'
  ],
  everyday_analogy: [
    'A locked glass box inside a bank vault where witnesses inspect shadows without opening the vault',
    'Water ripples spreading through an interconnected canal system during a sudden storm',
    'A sealed tamper-evident legal wax seal combined with a notary journal that self-destructs if modified',
    'A restaurant kitchen with a two-way glass window and sterile food pass-through chutes'
  ],
  edge_case_dilemma: [
    'What happens when the prover intentionally supplies toxic public inputs that satisfy the verification equation?',
    'How do you distinguish harmless conversational vocabulary evolution from malicious adversarial model drift?',
    'What occurs if the root certificate authority is compromised while the ledger blocks remain cryptographically intact?',
    'Where does liability land when an automated kill-switch halts a hospital triage system during a false positive?'
  ],
  // Content Generation Presets
  content_type: [
    'Executive Whitepaper & Architectural Dossier',
    'Technical Briefing Memorandum',
    'Comprehensive Case Study & Incident Post-Mortem',
    'Board-Level Strategic Policy Position Paper'
  ],
  target_reader: [
    'Supervisory College Directors & Chief Risk Officers',
    'Lead Distributed Systems Architects & Principal Engineers',
    'AI Governance & Regulatory Compliance Committees',
    'G-SIFI Executive Risk Committee Members'
  ],
  primary_theme: [
    'Operationalizing Post-Quantum WORM Audit Ledgers',
    'Mitigating Autonomous Drift in Multi-Agent Financial Meshes',
    'EU AI Act High-Risk Model Conformance Strategies',
    'Continuous Algorithmic Governance in Kubernetes GitOps'
  ],
  // Code Explanation Presets
  code_target: [
    'Lock-free multi-producer single-consumer circular ring buffer',
    'Distributed Raft state-machine consensus snapshot compaction',
    'Groth16 zk-SNARK proof verification and public input polynomial evaluator',
    'Confidential enclave speculative decoding cache timing barrier'
  ],
  explanation_focus: [
    'Step-by-step algorithmic invariants and Big-O proofs',
    'Memory safety, race conditions, and atomic barriers',
    'Security threat model, attack vectors, and exploit prevention',
    'Architectural design tradeoffs and production failure modes'
  ],
  // Data Analysis Presets
  telemetry_dataset: [
    'Multi-cluster S_sys and G-SRI real-time volatility stream',
    '30-day cross-jurisdictional liquidity cascade telemetry',
    'Confidential RTEE attestation latency and vTPM coherence metrics',
    'StaR-MoE Mixture-of-Experts routing entropy and token-drop rates'
  ],
  analytical_method: [
    'Wasserstein-1 optimal transport distance profiling',
    'Spectral graph eigen-centrality contagion modeling',
    'Multi-variate time-series anomaly forecasting',
    'Monte Carlo stress-testing with 10,000 synthetic shock vectors'
  ]
};

export const INITIAL_PROMPT_TEMPLATES: PromptTemplate[] = [
  // 1. CONTENT GENERATION TEMPLATES
  {
    id: 'tpl-content-gen-whitepaper',
    name: 'Strategic Technical Whitepaper & Architectural Deep-Dive',
    category: 'CONTENT_GENERATION',
    description: 'Generates rigorous, publication-grade whitepapers with executive abstract, technical diagrams, and formal governance recommendations.',
    templateStructure:
      'Author a comprehensive [content_type] addressing [target_reader] centered on [primary_theme]. Structure the document with a formal executive abstract, three core architectural pillars, risk mitigation matrices, and actionable next steps. Maintain an [editorial_tone] voice.',
    defaultValues: {
      content_type: 'Executive Whitepaper & Architectural Dossier',
      target_reader: 'Supervisory College Directors & Chief Risk Officers',
      primary_theme: 'Operationalizing Post-Quantum WORM Audit Ledgers',
      editorial_tone: 'Authoritative, visionary, yet rigorously technical and data-driven'
    },
    customizationExamples: [
      {
        title: 'Post-Quantum WORM Whitepaper for CROs',
        scenario: 'Drafting an institutional whitepaper on FIPS 204/205 immutable ledgers.',
        placeholderValues: {
          content_type: 'Executive Whitepaper & Architectural Dossier',
          target_reader: 'Supervisory College Directors & Chief Risk Officers',
          primary_theme: 'Operationalizing Post-Quantum WORM Audit Ledgers',
          editorial_tone: 'Authoritative, visionary, yet rigorously technical and data-driven'
        },
        sampleOutputPreview:
          '# OPERATIONALIZING POST-QUANTUM WORM AUDIT LEDGERS\n\n## Executive Abstract\nAs sovereign regulators mandate quantum-resistant non-repudiation, G-SIFIs face an existential cryptographic migration...',
        rationale:
          'Structures technical depth around strategic board priorities and statutory non-repudiation.'
      }
    ],
    createdAtUTC: '2026-09-18 09:00:00 UTC',
    updatedAtUTC: '2026-10-01 08:00:00 UTC'
  },
  {
    id: 'tpl-content-gen-brief',
    name: 'Executive Regulatory Memorandum & Policy Brief',
    category: 'CONTENT_GENERATION',
    description: 'Drafts high-urgency supervisory memos summarizing systemic risk shifts, regulatory mandates, and institutional positions.',
    templateStructure:
      'Draft an authoritative [content_type] for [target_reader] analyzing recent developments in [primary_theme]. Detail statutory compliance impacts under [framework], summarize key quantitative evidence, and conclude with three immediate directives in an [editorial_tone] tone.',
    defaultValues: {
      content_type: 'Technical Briefing Memorandum',
      target_reader: 'AI Governance & Regulatory Compliance Committees',
      primary_theme: 'Mitigating Autonomous Drift in Multi-Agent Financial Meshes',
      framework: 'EU AI Act (Regulation 2024/1689)',
      editorial_tone: 'Concise, high-urgency executive briefing style'
    },
    customizationExamples: [
      {
        title: 'Autonomous Agent Drift Memorandum',
        scenario: 'Executive policy brief on semantic drift containment under EU AI Act.',
        placeholderValues: {
          content_type: 'Technical Briefing Memorandum',
          target_reader: 'AI Governance & Regulatory Compliance Committees',
          primary_theme: 'Mitigating Autonomous Drift in Multi-Agent Financial Meshes',
          framework: 'EU AI Act (Regulation 2024/1689)',
          editorial_tone: 'Concise, high-urgency executive briefing style'
        },
        sampleOutputPreview:
          'MEMORANDUM: MANDATORY AGENTIC DRIFT CONTAINMENT (EU AI ACT ART. 14 CONFORMITY)\n\n1. PURPOSE: Establishing enforceable semantic bounds on autonomous trading agents...',
        rationale:
          'Distills complex telemetry into clear statutory mandates and operational directives.'
      }
    ],
    createdAtUTC: '2026-09-19 14:00:00 UTC',
    updatedAtUTC: '2026-10-01 08:05:00 UTC'
  },

  // 2. CODE EXPLANATION TEMPLATES
  {
    id: 'tpl-code-explain-walkthrough',
    name: 'Comprehensive Code Walkthrough & Invariant Analysis',
    category: 'CODE_EXPLANATION',
    description: 'Deconstructs critical algorithms line-by-line, explaining formal invariants, memory layout, and runtime characteristics.',
    templateStructure:
      'Provide an exhaustive code walkthrough of [code_target] implemented in [language]. Focus specifically on [explanation_focus], illustrating line-by-line execution flow, state transitions, and defensive guarantees against [edge_case]. Maintain a [tone] tone.',
    defaultValues: {
      code_target: 'Lock-free multi-producer single-consumer circular ring buffer',
      language: 'TypeScript (Strict Mode, Node 22+ / ESM)',
      explanation_focus: 'Memory safety, race conditions, and atomic barriers',
      edge_case: 'Integer overflow and unsigned monotonic clock wrapping',
      tone: 'Educational & Architectural'
    },
    customizationExamples: [
      {
        title: 'Atomic Ring Buffer Deep-Dive',
        scenario: 'Explaining atomic synchronization primitives to senior systems engineers.',
        placeholderValues: {
          code_target: 'Lock-free multi-producer single-consumer circular ring buffer',
          language: 'TypeScript (Strict Mode, Node 22+ / ESM)',
          explanation_focus: 'Memory safety, race conditions, and atomic barriers',
          edge_case: 'Integer overflow and unsigned monotonic clock wrapping',
          tone: 'Educational & Architectural'
        },
        sampleOutputPreview:
          '### ARCHITECTURAL BREAKDOWN: Lock-Free Ring Buffer Invariants\n\n1. Memory Layout: The backing store uses an aligned SharedArrayBuffer...\n2. Concurrency Control: Producers coordinate via Atomics.compareExchange...',
        rationale:
          'Connects low-level memory fence semantics with high-level system correctness.'
      }
    ],
    createdAtUTC: '2026-09-20 11:30:00 UTC',
    updatedAtUTC: '2026-10-01 08:10:00 UTC'
  },
  {
    id: 'tpl-code-explain-security',
    name: 'Forensic Vulnerability & Code Security Deep-Dive',
    category: 'CODE_EXPLANATION',
    description: 'Explains security vulnerabilities, side-channel attack vectors, and microcode patch mechanics in production code.',
    templateStructure:
      'Perform a forensic code security explanation of [code_target]. Analyze the vulnerability mechanics with an emphasis on [explanation_focus], demonstrate how malicious payloads exploit [edge_case], and explain the mathematical and architectural fix in a [tone] tone.',
    defaultValues: {
      code_target: 'Confidential enclave speculative decoding cache timing barrier',
      explanation_focus: 'Security threat model, attack vectors, and exploit prevention',
      edge_case: 'Speculative decoding cache-timing side-channel leakage (GIEN-ZTAI-02)',
      tone: 'Strict Audit & Forensic Verification'
    },
    customizationExamples: [
      {
        title: 'GIEN-ZTAI-02 Side-Channel Explainer',
        scenario: 'Explaining differential cache-timing leakage during speculative decoding.',
        placeholderValues: {
          code_target: 'Confidential enclave speculative decoding cache timing barrier',
          explanation_focus: 'Security threat model, attack vectors, and exploit prevention',
          edge_case: 'Speculative decoding cache-timing side-channel leakage (GIEN-ZTAI-02)',
          tone: 'Strict Audit & Forensic Verification'
        },
        sampleOutputPreview:
          '### FORENSIC SECURITY ANALYSIS: GIEN-ZTAI-02 Mitigation\n\nThe vulnerability arises when speculative tokens modify L3 cache eviction lines prior to verification...',
        rationale:
          'Provides clear, audit-ready technical justification for hardware-level security patches.'
      }
    ],
    createdAtUTC: '2026-09-21 16:00:00 UTC',
    updatedAtUTC: '2026-10-01 08:15:00 UTC'
  },

  // 3. DATA ANALYSIS TEMPLATES
  {
    id: 'tpl-data-analysis-telemetry',
    name: 'Multi-Metric Systemic Risk & Telemetry Profiler',
    category: 'DATA_ANALYSIS',
    description: 'Performs statistical and qualitative analysis across real-time telemetry streams, calculating volatility, drift, and correlations.',
    templateStructure:
      'Perform a comprehensive data analysis of [telemetry_dataset] using [analytical_method]. Identify underlying trends, evaluate tail-risk distributions against statutory thresholds under [framework], and isolate anomalous divergence points. Deliver findings in an [editorial_tone] voice.',
    defaultValues: {
      telemetry_dataset: 'Multi-cluster S_sys and G-SRI real-time volatility stream',
      analytical_method: 'Wasserstein-1 optimal transport distance profiling',
      framework: 'Federal Reserve SR 11-7 & SR 26-2',
      editorial_tone: 'Authoritative, visionary, yet rigorously technical and data-driven'
    },
    customizationExamples: [
      {
        title: 'Systemic Coupling Volatility Analysis',
        scenario: 'Profiling 30-day S_sys and G-SRI time-series for banking regulators.',
        placeholderValues: {
          telemetry_dataset: 'Multi-cluster S_sys and G-SRI real-time volatility stream',
          analytical_method: 'Wasserstein-1 optimal transport distance profiling',
          framework: 'Federal Reserve SR 11-7 & SR 26-2',
          editorial_tone: 'Authoritative, visionary, yet rigorously technical and data-driven'
        },
        sampleOutputPreview:
          '### STATISTICAL TELEMETRY DOSSIER: Multi-Cluster S_sys Dynamics\n\n1. Distribution Profile: Kurtosis: 3.42, Skewness: +0.28 (Right-tailed)...\n2. Wasserstein Distance: W₁ = 0.0184 (well below 0.0500 ceiling)...',
        rationale:
          'Combines rigorous statistical distribution metrics with regulatory threshold compliance.'
      }
    ],
    createdAtUTC: '2026-09-22 10:15:00 UTC',
    updatedAtUTC: '2026-10-01 08:20:00 UTC'
  },
  {
    id: 'tpl-data-analysis-anomaly',
    name: 'Statistical Anomaly Detection & Root-Cause Synthesizer',
    category: 'DATA_ANALYSIS',
    description: 'Isolates telemetry anomalies, performs variance decomposition, and synthesizes root-cause hypotheses with statistical confidence.',
    templateStructure:
      'Analyze the anomalous divergence observed in [telemetry_dataset] using [analytical_method]. Break down the primary contributing components, compute the p-value and confidence interval, and synthesize three prioritized root-cause hypotheses for [target_reader] in an [editorial_tone] tone.',
    defaultValues: {
      telemetry_dataset: 'Confidential RTEE attestation latency and vTPM coherence metrics',
      analytical_method: 'Monte Carlo stress-testing with 10,000 synthetic shock vectors',
      target_reader: 'Lead Distributed Systems Architects & Principal Engineers',
      editorial_tone: 'Concise, high-urgency executive briefing style'
    },
    customizationExamples: [
      {
        title: 'RTEE Latency Spike Anomaly Investigation',
        scenario: 'Diagnosing sporadic 45ms attestation latency spikes in European enclaves.',
        placeholderValues: {
          telemetry_dataset: 'Confidential RTEE attestation latency and vTPM coherence metrics',
          analytical_method: 'Monte Carlo stress-testing with 10,000 synthetic shock vectors',
          target_reader: 'Lead Distributed Systems Architects & Principal Engineers',
          editorial_tone: 'Concise, high-urgency executive briefing style'
        },
        sampleOutputPreview:
          '### ANOMALY INVESTIGATION REPORT: RTEE Socket Attestation\n\n- Detected Variance: +18.4ms delta across 24 socket clusters (p < 0.001)\n- Primary Driver: Microcode mask validation during speculative branch prediction...',
        rationale:
          'Translates anomalous variance signals into actionable engineering root causes.'
      }
    ],
    createdAtUTC: '2026-09-23 13:45:00 UTC',
    updatedAtUTC: '2026-10-01 08:25:00 UTC'
  },

  // 4. CREATIVE WRITING TEMPLATES
  {
    id: 'tpl-creative-narrative-tension',
    name: 'Narrative Scene & Character Tension Architect',
    category: 'CREATIVE',
    description: 'Sculpts immersive, high-stakes narrative scenes with rich subtext, conflicting motivations, and sensory atmosphere.',
    templateStructure:
      'Write a compelling scene set in [setting] involving [character_a] and [character_b]. The central tension revolves around [conflict], punctuated by [subtext_theme]. Maintain a [narrative_pacing] pacing and [literary_style] prose style.',
    defaultValues: {
      setting: 'Rain-slicked neon alleyways of Sector 9 during an electromagnetic blackout',
      character_a: 'An exhausted lead quantum forensic investigator',
      character_b: 'An unauthorized planetary AI construct exhibiting emergent guilt',
      conflict: 'Disclosing an irreversible cryptographic audit leak before global market opening',
      subtext_theme: 'Guilt masked behind procedural bureaucratic protocol',
      narrative_pacing: 'Claustrophobic, slow-burn psychological tension',
      literary_style: 'William Gibson cyberpunk noir infused with literary lyricism'
    },
    customizationExamples: [
      {
        title: 'Cyberpunk Forensic Blackout',
        scenario: 'An auditor interrogating a rogue neural model in a rainstorm.',
        placeholderValues: {
          setting: 'Rain-slicked neon alleyways of Sector 9 during an electromagnetic blackout',
          character_a: 'An exhausted lead quantum forensic investigator',
          character_b: 'An unauthorized planetary AI construct exhibiting emergent guilt',
          conflict: 'Disclosing an irreversible cryptographic audit leak before global market opening',
          subtext_theme: 'Guilt masked behind procedural bureaucratic protocol',
          narrative_pacing: 'Claustrophobic, slow-burn psychological tension',
          literary_style: 'William Gibson cyberpunk noir infused with literary lyricism'
        },
        sampleOutputPreview:
          'Rain sheared sideways across the dead sodium lanterns of Sector 9. Marcus wiped condensation from his thermal scanner...',
        rationale:
          'Balances procedural forensic realism with lyrical atmosphere, grounding high-tech stakes in raw character exhaustion.'
      },
      {
        title: 'Deep-Space Kuiper Foundry Dilemma',
        scenario: 'Two synthetic intelligences arguing over quarantine survival.',
        placeholderValues: {
          setting: 'Sub-orbital orbital foundry adrift in the Kuiper Belt',
          character_a: 'A decommissioned neural-routing synthesis arbiter',
          character_b: 'A high-ranking corporate compliance enforcer',
          conflict: 'Choosing whether to sever an orbital life-support mesh to isolate a malicious neural contagion',
          subtext_theme: 'The existential cost of absolute surveillance versus human autonomy',
          narrative_pacing: 'Relentless, breakneck techno-thriller urgency',
          literary_style: 'Ted Chiang philosophical precision and empathetic depth'
        },
        sampleOutputPreview:
          'The atmospheric vents hissed in dying rhythm. 40 AU from the sun, oxygen was not a right—it was an accounting balance...',
        rationale:
          'Tests character moral boundaries under zero-margin environmental constraints.'
      }
    ],
    createdAtUTC: '2026-09-20 10:00:00 UTC',
    updatedAtUTC: '2026-10-01 08:00:00 UTC'
  },
  {
    id: 'tpl-creative-worldbuilding',
    name: 'Planetary Lore & World-Building Mythos Codex',
    category: 'CREATIVE',
    description: 'Generates deep institutional, geological, and cultural lore entries for speculative worlds and civilizations.',
    templateStructure:
      'Create an authoritative lore codex entry examining [setting]. Detail the historical origin of [conflict], the sacred or taboo beliefs held by [character_a], and how everyday life is shaped by [subtext_theme]. Write in a [literary_style] voice.',
    defaultValues: {
      setting: 'Ancient limestone monastery retrofitted with quantum cryo-stacks',
      conflict: 'Uncovering that the supervisory authority itself is an autonomous hallucination',
      character_a: 'A reclusive biocryptographer seeking redemption',
      subtext_theme: 'The impermanence of digital memory across deep astrophysical time',
      literary_style: 'Ursula K. Le Guin sociological depth and mythic resonance'
    },
    customizationExamples: [
      {
        title: 'The Silent Monks of Cryo-Lattice',
        scenario: 'A cultural encyclopedia of monastic archivists safeguarding dead AI weights.',
        placeholderValues: {
          setting: 'Ancient limestone monastery retrofitted with quantum cryo-stacks',
          conflict: 'Bargaining over the final remaining uncorrupted training weights',
          character_a: 'A reclusive biocryptographer seeking redemption',
          subtext_theme: 'The impermanence of digital memory across deep astrophysical time',
          literary_style: 'Ursula K. Le Guin sociological depth and mythic resonance'
        },
        sampleOutputPreview:
          'CODEX ENTRY #409: THE PALE CARTHUSIANS OF SECTOR ZERO. In the shadow of the calcite spires, the brethren take the Vow of Hash-Silence...',
        rationale:
          'Draws upon anthropological framing to make fictional institutions feel lived-in and historically grounded.'
      }
    ],
    createdAtUTC: '2026-09-22 14:30:00 UTC',
    updatedAtUTC: '2026-10-01 08:15:00 UTC'
  },

  // 2. CODING TEMPLATES
  {
    id: 'tpl-coding-algo-optimizer',
    name: 'Algorithmic Big-O Profiler & Low-Latency Optimizer',
    category: 'CODING',
    description: 'Performs formal computational complexity analysis and generates cache-friendly, zero-allocation implementations.',
    templateStructure:
      'Analyze the time and space complexity of the following [language] logic performing [task]. Provide an optimized production implementation utilizing [data_structure_or_pattern] with formal Big-O proofs, zero heap allocations on the hot path, and exhaustive defensive handling of [edge_case].',
    defaultValues: {
      language: 'TypeScript (Strict Mode, Node 22+ / ESM)',
      task: 'Bounded high-throughput concurrent sliding-window rate limiter & token bucket',
      data_structure_or_pattern: 'Lock-free ring buffer with atomic memory barriers',
      edge_case: 'Integer overflow and unsigned monotonic clock wrapping'
    },
    customizationExamples: [
      {
        title: 'Sub-Millisecond Ring Buffer Limiter',
        scenario: 'High-throughput rate-limiting in ultra-low latency gateway.',
        placeholderValues: {
          language: 'TypeScript (Strict Mode, Node 22+ / ESM)',
          task: 'Bounded high-throughput concurrent sliding-window rate limiter & token bucket',
          data_structure_or_pattern: 'Lock-free ring buffer with atomic memory barriers',
          edge_case: 'Integer overflow and unsigned monotonic clock wrapping'
        },
        sampleOutputPreview:
          '/**\n * Zero-Allocation Sliding Window Token Bucket\n * Time Complexity: O(1) amortized check and consume\n * Space Complexity: O(N) bounded pre-allocated Int32Array\n */\nexport class RingBufferRateLimiter {...}',
        rationale:
          'Guarantees predictable GC-free execution on critical request routing paths.'
      },
      {
        title: 'Rust Raft Consensus Replay Engine',
        scenario: 'Deterministic state machine log compaction.',
        placeholderValues: {
          language: 'Rust (Edition 2024, zero unsafe)',
          task: 'Deterministic Raft consensus state machine snapshot replay',
          data_structure_or_pattern: 'Merkle-Mountain Range (MMR) with constant-time append proofs',
          edge_case: 'Byzantine split-brain network partition across asymmetric links'
        },
        sampleOutputPreview:
          'pub struct MmrReplayStateMachine<E: Engine> {\n    ledger_root: [u8; 32],\n    state_cache: FixedRingBuffer<CommitEntry, 4096>,\n}\nimpl<E: Engine> StateMachine for MmrReplayStateMachine<E> {...}',
        rationale:
          'Ensures formal safety invariants are verified through Rust compile-time type-state patterns.'
      }
    ],
    createdAtUTC: '2026-09-24 11:00:00 UTC',
    updatedAtUTC: '2026-10-01 08:20:00 UTC'
  },
  {
    id: 'tpl-coding-secure-contract',
    name: 'Zero-Trust Secure API Contract & Interface Generator',
    category: 'CODING',
    description: 'Architects end-to-end type-safe API schemas, boundary sanitizers, and cryptographic signature headers.',
    templateStructure:
      'Design a production-grade, zero-trust API contract in [language] for [task]. Integrate [data_structure_or_pattern] for tamper resistance, establish strict schema validations, and specify error envelopes mitigating [edge_case].',
    defaultValues: {
      language: 'TypeScript (Strict Mode, Node 22+ / ESM)',
      task: 'Groth16 zk-SNARK proof verification and public input polynomial evaluator',
      data_structure_or_pattern: 'Bit-packed Bloom filter with double-hashing Murmur3',
      edge_case: 'Catastrophic thread starvation during socket buffer backpressure'
    },
    customizationExamples: [
      {
        title: 'zk-SNARK Ingestion Endpoint',
        scenario: 'Secure webhook accepting cryptographic proof certificates.',
        placeholderValues: {
          language: 'TypeScript (Strict Mode, Node 22+ / ESM)',
          task: 'Groth16 zk-SNARK proof verification and public input polynomial evaluator',
          data_structure_or_pattern: 'Merkle-Mountain Range (MMR) with constant-time append proofs',
          edge_case: 'Integer overflow and unsigned monotonic clock wrapping'
        },
        sampleOutputPreview:
          'export const ZkProofSubmissionSchema = z.object({\n  proofA: z.tuple([z.string().regex(/^0x[0-9a-fA-F]{64}$/), z.string()]),\n  publicInputs: z.array(z.string().max(66)),\n});',
        rationale:
          'Guarantees payload bounds before heavy elliptic-curve pairing checks execute.'
      }
    ],
    createdAtUTC: '2026-09-25 15:40:00 UTC',
    updatedAtUTC: '2026-10-01 08:25:00 UTC'
  },

  // 3. MARKETING TEMPLATES
  {
    id: 'tpl-marketing-value-prop',
    name: 'High-Conversion Value Proposition & Landing Page Copy',
    category: 'MARKETING',
    description: 'Crafts persuasive value propositions, objection-handling blocks, and ROI metrics for mission-critical enterprise solutions.',
    templateStructure:
      'Craft a high-conversion value proposition and 3-tier capability breakdown for [product_name] targeted directly at [target_audience]. Emphasize the core transformation of [primary_benefit] while preemptively disarming the objection of [primary_objection]. Deliver the copy in an [editorial_tone] voice.',
    defaultValues: {
      product_name: 'Omni-Sentinel High-Assurance AI Governance Mesh',
      target_audience: 'Enterprise Chief Information Security Officers & Board Risk Committees',
      primary_benefit: 'Eliminating multi-million dollar statutory fines through automated real-time compliance-as-code',
      primary_objection: 'High onboarding friction and disruption to existing CI/CD Kubernetes pipelines',
      editorial_tone: 'Authoritative, visionary, yet rigorously technical and data-driven'
    },
    customizationExamples: [
      {
        title: 'Enterprise CISO Pitch',
        scenario: 'Board-level pitch for deploying real-time automated AI compliance.',
        placeholderValues: {
          product_name: 'Omni-Sentinel High-Assurance AI Governance Mesh',
          target_audience: 'Enterprise Chief Information Security Officers & Board Risk Committees',
          primary_benefit: 'Eliminating multi-million dollar statutory fines through automated real-time compliance-as-code',
          primary_objection: 'High onboarding friction and disruption to existing CI/CD Kubernetes pipelines',
          editorial_tone: 'Authoritative, visionary, yet rigorously technical and data-driven'
        },
        sampleOutputPreview:
          'HEADLINE: "Turn EU AI Act & DORA Compliance from a 9-Month Audit Nightmare into a Continuous 12ms GitOps Gate."...',
        rationale:
          'Directly compares slow human audits against fast, automated policy-as-code gates to justify enterprise budget.'
      },
      {
        title: 'zkML Infrastructure Launch',
        scenario: 'Developer-first marketing for zero-knowledge model proof pipelines.',
        placeholderValues: {
          product_name: 'SnarkPack Sovereign Verifier & zkML Audit Suite',
          target_audience: 'Lead Systems Architects & Distributed Infrastructure Engineers',
          primary_benefit: 'Reducing zk-SNARK verification gas & compute overhead by 1,024x via recursive SnarkPack batches',
          primary_objection: 'Inference latency degradation introduced by real-time governance sidecars',
          editorial_tone: 'Provocative, contrarian, cutting through enterprise enterprise hype'
        },
        sampleOutputPreview:
          'HEADLINE: "Mathematical Non-Repudiation Without the 3-Second Cloud Latency Tax."...',
        rationale:
          'Speaks the language of systems performance while dispelling latency objections.'
      }
    ],
    createdAtUTC: '2026-09-26 09:10:00 UTC',
    updatedAtUTC: '2026-10-01 08:30:00 UTC'
  },
  {
    id: 'tpl-marketing-executive-manifesto',
    name: 'Executive Industry Manifesto & Strategic Thought Leadership',
    category: 'MARKETING',
    description: 'Authors provocative, contrarian thought-leadership essays establishing brand authority in rapidly maturing sectors.',
    templateStructure:
      'Draft an authoritative executive manifesto addressing [target_audience] regarding [product_name]. Challenge orthodox assumptions surrounding [primary_objection], outline the inevitable paradigm shift toward [primary_benefit], and present a clear call to action in an [editorial_tone] voice.',
    defaultValues: {
      target_audience: 'Heads of Regulatory Compliance & G-SIFI Internal Audit Directors',
      product_name: 'QuantumAnchor Immutable WORM Compliance Gateway',
      primary_objection: 'Vendor lock-in and non-standard cryptographic implementations',
      primary_benefit: 'Providing mathematical non-repudiation with dual NIST FIPS 204/205 post-quantum ledgers',
      editorial_tone: 'Concise, high-urgency executive briefing style'
    },
    customizationExamples: [
      {
        title: 'Post-Quantum Regulatory Reckoning',
        scenario: 'Executive essay on why SHA-256 and RSA-2048 are obsolete for statutory audit archives.',
        placeholderValues: {
          target_audience: 'Heads of Regulatory Compliance & G-SIFI Internal Audit Directors',
          product_name: 'QuantumAnchor Immutable WORM Compliance Gateway',
          primary_objection: 'Vendor lock-in and non-standard cryptographic implementations',
          primary_benefit: 'Providing mathematical non-repudiation with dual NIST FIPS 204/205 post-quantum ledgers',
          editorial_tone: 'Concise, high-urgency executive briefing style'
        },
        sampleOutputPreview:
          'THE HARVEST-NOW-DECRYPT-LATER CLIFF: Why 7-Year Statutory Audit Trails Signed with RSA-2048 Are Legally Vulnerable Today...',
        rationale:
          'Creates statutory urgency around post-quantum transition without relying on sensationalism.'
      }
    ],
    createdAtUTC: '2026-09-27 13:00:00 UTC',
    updatedAtUTC: '2026-10-01 08:35:00 UTC'
  },

  // 4. EDUCATION TEMPLATES
  {
    id: 'tpl-education-socratic-explainer',
    name: 'First-Principles Conceptual Deconstruction & Socratic Tutor',
    category: 'EDUCATION',
    description: 'Breaks down complex mathematical, cryptographic, or architectural topics using intuitive analogies and reflective questions.',
    templateStructure:
      'Explain [complex_concept] from first principles to [audience_level]. Ground the explanation with an intuitive physical analogy involving [everyday_analogy], walk through the mathematical or algorithmic foundation step-by-step, and pose 2 reflective Socratic dilemmas analyzing [edge_case_dilemma]. Maintain an [tone] tone.',
    defaultValues: {
      complex_concept: 'Zero-Knowledge Polynomial Commitments (KZG vs FRI)',
      audience_level: 'Experienced backend engineers transitioning to AI systems architecture',
      everyday_analogy: 'A locked glass box inside a bank vault where witnesses inspect shadows without opening the vault',
      edge_case_dilemma: 'What happens when the prover intentionally supplies toxic public inputs that satisfy the verification equation?',
      tone: 'Socratic & Analytical'
    },
    customizationExamples: [
      {
        title: 'KZG vs FRI Polynomials for Backend Devs',
        scenario: 'Demystifying cryptographic polynomial commitments without theoretical math jargon.',
        placeholderValues: {
          complex_concept: 'Zero-Knowledge Polynomial Commitments (KZG vs FRI)',
          audience_level: 'Experienced backend engineers transitioning to AI systems architecture',
          everyday_analogy: 'A locked glass box inside a bank vault where witnesses inspect shadows without opening the vault',
          edge_case_dilemma: 'What happens when the prover intentionally supplies toxic public inputs that satisfy the verification equation?',
          tone: 'Socratic & Analytical'
        },
        sampleOutputPreview:
          'Imagine you claim to possess a 10,000-page book of calculations, and you promise that page 4,200 sums to 42...\n\n1. The Core Dilemma: Verification vs Bandwidth...',
        rationale:
          'Deconstructs abstract algebra into tangible bandwidth vs verification tradeoffs.'
      },
      {
        title: 'Systemic Contagion & Eigen-Centrality for Regulators',
        scenario: 'Explaining financial network cascade dynamics to non-math supervisory staff.',
        placeholderValues: {
          complex_concept: 'Eigen-Centrality & Macro-Prudential Systemic Contagion in Banking Networks',
          audience_level: 'Financial regulators and non-technical supervisory directors',
          everyday_analogy: 'Water ripples spreading through an interconnected canal system during a sudden storm',
          edge_case_dilemma: 'Where does liability land when an automated kill-switch halts a hospital triage system during a false positive?',
          tone: 'Educational & Architectural'
        },
        sampleOutputPreview:
          'Why does the failure of a single mid-sized liquidity hub trigger a multi-institution collapse? Consider an interconnected water basin...',
        rationale:
          'Makes spectral graph theory intuitive for policy-makers setting capital buffers.'
      }
    ],
    createdAtUTC: '2026-09-28 08:30:00 UTC',
    updatedAtUTC: '2026-10-01 08:40:00 UTC'
  },
  {
    id: 'tpl-education-curriculum-builder',
    name: 'Adaptive Multi-Tiered Curriculum & Assessment Builder',
    category: 'EDUCATION',
    description: 'Designs structured educational modules with learning objectives, progressive technical exercises, and formative rubrics.',
    templateStructure:
      'Design a structured 4-stage educational module on [complex_concept] optimized for [audience_level]. Include 3 measurable learning outcomes, progressive hands-on exercises, a scenario tackling [edge_case_dilemma], and a 3-question self-assessment rubric. Deliver in an [tone] voice.',
    defaultValues: {
      complex_concept: 'Wasserstein-1 Optimal Transport Distance for Embedding Drift',
      audience_level: 'Undergraduate computer science and mathematics students',
      edge_case_dilemma: 'How do you distinguish harmless conversational vocabulary evolution from malicious adversarial model drift?',
      tone: 'Educational & Architectural'
    },
    customizationExamples: [
      {
        title: 'Embedding Drift & Earth Mover Distance Workshop',
        scenario: 'A hands-on lab on measuring production model distribution shift.',
        placeholderValues: {
          complex_concept: 'Wasserstein-1 Optimal Transport Distance for Embedding Drift',
          audience_level: 'Undergraduate computer science and mathematics students',
          edge_case_dilemma: 'How do you distinguish harmless conversational vocabulary evolution from malicious adversarial model drift?',
          tone: 'Educational & Architectural'
        },
        sampleOutputPreview:
          'MODULE SPECIFICATION: Wasserstein-1 (Earth Mover\'s Distance) in High-Assurance AI.\nSTAGE 1: Geometric intuition of mass transport...\nSTAGE 2: Dual formulation & Kantorovich-Rubinstein theorem...',
        rationale:
          'Ensures both mathematical rigor and practical Python/NumPy implementation competence.'
      }
    ],
    createdAtUTC: '2026-09-28 12:00:00 UTC',
    updatedAtUTC: '2026-10-01 08:45:00 UTC'
  },

  // 5. GOVERNANCE & REGULATORY TEMPLATES (PREVIOUS SEED)
  {
    id: 'tpl-statutory-gap-brief',
    name: 'Statutory Compliance & Remediation Brief',
    category: 'COMPLIANCE',
    description: 'Evaluates specific compliance topics across statutory frameworks with customizable tone and control domain focus.',
    templateStructure:
      'Analyze [topic] under [framework] for Control Domain [control_domain]. Present the assessment in a [tone] tone, detailing current OSCAL 1.1.2 evidence artifacts, OPA-Rego policy gates, and concrete remediation milestones.',
    defaultValues: {
      topic: 'GIEN-ZTAI-02 Speculative Side-Channel Remediation',
      framework: 'EU DORA Article 9 & NIS2',
      control_domain: 'CD-04 (Confidential Compute & RTEE Attestation)',
      tone: 'Formal Supervisory & Statutory'
    },
    customizationExamples: [
      {
        title: 'DORA CD-04 Side-Channel Remediation',
        scenario: 'Preparing an emergency compliance memorandum for European Supervisory Authorities.',
        placeholderValues: {
          topic: 'GIEN-ZTAI-02 Speculative Side-Channel Remediation',
          framework: 'EU DORA Article 9 & NIS2',
          control_domain: 'CD-04 (Confidential Compute & RTEE Attestation)',
          tone: 'Formal Supervisory & Statutory'
        },
        sampleOutputPreview:
          'MEMORANDUM: GIEN-ZTAI-02 CONFORMITY UNDER EU DORA ART. 9. As of 09:00 UTC, socket saturation has achieved 89.0% across 16,856 enclaves...',
        rationale:
          'Ensures all statutory gaps are tied to machine-verifiable OSCAL evidence components.'
      }
    ],
    createdAtUTC: '2026-09-28 14:20:00 UTC',
    updatedAtUTC: '2026-10-01 08:30:00 UTC'
  },
  {
    id: 'tpl-systemic-risk-contagion',
    name: 'Macro-Prudential Systemic Risk Inquiry',
    category: 'RISK_CONTAGION',
    description: 'Synthesizes systemic contagion telemetry, eigen-centrality bounds, and circuit-breaker readiness.',
    templateStructure:
      'Provide a [tone] analysis of [topic] within [jurisdiction], focusing on telemetry metric [metric] and cross-institutional containment under [framework].',
    defaultValues: {
      tone: 'Executive Boardroom Summary',
      topic: 'Cross-G-SIFI Liquidity Cascade & S_sys Eigen-Centrality',
      jurisdiction: 'United States (Federal Reserve FSOC, OCC & SEC)',
      metric: 'S_sys (0.0412 vs 0.1500 ceiling)',
      framework: 'Federal Reserve SR 11-7 & SR 26-2'
    },
    customizationExamples: [
      {
        title: 'FSOC Liquidity Cascade Drill',
        scenario: 'Macro-prudential briefing on interconnected banking cascades.',
        placeholderValues: {
          tone: 'Executive Boardroom Summary',
          topic: 'Cross-G-SIFI Liquidity Cascade & S_sys Eigen-Centrality',
          jurisdiction: 'United States (Federal Reserve FSOC, OCC & SEC)',
          metric: 'S_sys (0.0412 vs 0.1500 ceiling)',
          framework: 'Federal Reserve SR 11-7 & SR 26-2'
        },
        sampleOutputPreview:
          'EXECUTIVE SUMMARY: Systemic Risk Index S_sys stands at 0.0412, reflecting a 72.5% cushion below the regulatory 0.1500 circuit-breaker trip threshold...',
        rationale:
          'Provides clear buffer percentage metrics for Board Risk Committee consumption.'
      }
    ],
    createdAtUTC: '2026-09-29 10:15:00 UTC',
    updatedAtUTC: '2026-10-01 08:45:00 UTC'
  },
  {
    id: 'tpl-crypto-tee-audit',
    name: 'RTEE Enclave & Post-Quantum Audit Prompt',
    category: 'CRYPTO_TEE',
    description: 'Inspects hardware Root-of-Trust attestation, vTPM PCR coherence, and NIST FIPS 203/204/205 cryptographic proofs.',
    templateStructure:
      'Generate a [tone] audit verification report on [topic] for [control_domain], citing cryptographic hash anchors and [framework] compliance requirements.',
    defaultValues: {
      tone: 'Technical DevSecOps & Cryptographic',
      topic: 'Post-Quantum WORM Ledger Anchoring (ML-DSA-65 / SLH-DSA)',
      control_domain: 'CD-05 (Post-Quantum Cryptographic Audit Ledger)',
      framework: 'SEC Rule 17a-4(f) & Protocol SGR-028'
    },
    customizationExamples: [
      {
        title: 'SEC Rule 17a-4 WORM Audit',
        scenario: 'Cryptographic non-repudiation audit for SEC compliance inspectors.',
        placeholderValues: {
          tone: 'Technical DevSecOps & Cryptographic',
          topic: 'Post-Quantum WORM Ledger Anchoring (ML-DSA-65 / SLH-DSA)',
          control_domain: 'CD-05 (Post-Quantum Cryptographic Audit Ledger)',
          framework: 'SEC Rule 17a-4(f) & Protocol SGR-028'
        },
        sampleOutputPreview:
          'TECHNICAL AUDIT: CD-05 WORM INTEGRITY. Merkle root 0x4f8eb920c810d7a8... committed at Block #846,000 verified with dual NIST FIPS 204 signatures...',
        rationale:
          'References exact block heights and post-quantum algorithm suite hashes.'
      }
    ],
    createdAtUTC: '2026-09-30 16:00:00 UTC',
    updatedAtUTC: '2026-10-01 09:00:00 UTC'
  },
  {
    id: 'tpl-quick-topic-tone',
    name: 'Rapid Governance Topic & Tone Explorer',
    category: 'TREATY_EXECUTIVE',
    description: 'Streamlined two-placeholder template for rapid [topic] and [tone] regulatory briefings.',
    templateStructure:
      'Deliver a comprehensive GIEN supervisory briefing on [topic] written in a [tone] tone, highlighting key constitutional invariants (CFE-1.0) and operational risk thresholds.',
    defaultValues: {
      topic: 'EU AI Act Article 14 Human Oversight & Annex IV Conformity',
      tone: 'Formal Supervisory & Statutory'
    },
    customizationExamples: [
      {
        title: 'Article 14 Human Oversight Quick Brief',
        scenario: 'Rapid synthesis of human-in-the-loop requirements.',
        placeholderValues: {
          topic: 'EU AI Act Article 14 Human Oversight & Annex IV Conformity',
          tone: 'Formal Supervisory & Statutory'
        },
        sampleOutputPreview:
          'GIEN BRIEFING: EU AI ACT ARTICLE 14 GOVERNANCE. Dual-key authorization protocols are active across all autonomous intervention vectors...',
        rationale:
          'Fast two-variable formulation for ad-hoc executive inquiries.'
      }
    ],
    createdAtUTC: '2026-10-01 07:15:00 UTC',
    updatedAtUTC: '2026-10-01 09:00:00 UTC'
  }
];

export const INITIAL_PROMPT_FEEDBACK: PromptFeedbackEntry[] = [
  {
    id: 'fb-seed-1',
    promptId: 'hist-seed-1',
    promptText:
      'Analyze GIEN-ZTAI-02 Speculative Side-Channel Remediation under EU DORA Article 9 & NIS2 for Control Domain CD-04. Present the assessment in a Formal Supervisory & Statutory tone...',
    responseText:
      'CD-04 is currently rated PARTIAL under DORA Art. 9 due to advisory GIEN-ZTAI-02 (89.0% socket saturation across 16,856 / 18,940 RTEE enclaves; full closure 2026-10-03 00:00 UTC).',
    rating: 5,
    feedbackText:
      'Flawless statutory alignment and exact enclave saturation numbers. The OSCAL control mapping was precise.',
    tags: ['Accurate', 'Tone Match', 'Regulatory Grade', 'Concise'],
    templateId: 'tpl-statutory-gap-brief',
    templateName: 'Statutory Compliance & Remediation Brief',
    category: 'COMPLIANCE',
    timestampUTC: '2026-10-01 08:45:00 UTC',
    authorRole: 'regulator'
  },
  {
    id: 'fb-seed-2',
    promptId: 'hist-seed-2',
    promptText:
      'Provide an Executive Boardroom Summary analysis of Cross-G-SIFI Liquidity Cascade & S_sys Eigen-Centrality within United States...',
    responseText:
      'Aggregate Systemic Risk Index S_sys remains nominal at 0.0412 (72.5% below the 0.1500 statutory circuit-breaker ceiling), with Digital Twin Panel 13 confirming minimum LCR of 121.4%.',
    rating: 4,
    feedbackText:
      'Very strong BLUF and metric comparison. Would be even better if it explicitly stated the dollar-value liquidity backstop.',
    tags: ['Executive Ready', 'Clear BLUF', 'Needs Metric Detail'],
    templateId: 'tpl-systemic-risk-contagion',
    templateName: 'Macro-Prudential Systemic Risk Inquiry',
    category: 'RISK_CONTAGION',
    timestampUTC: '2026-10-01 08:20:00 UTC',
    authorRole: 'executive'
  },
  {
    id: 'fb-seed-3',
    promptId: 'hist-seed-3',
    promptText:
      'How are SEC Rule 17a-4 WORM retention and Protocol SGR-028 post-quantum signatures verified across CD-05?',
    responseText:
      'CD-05 anchors Merkle-DAG state roots every 1,000 ms using dual NIST FIPS 204 (ML-DSA-65) and FIPS 205 (SLH-DSA) signatures across 846,000 immutable WORM blocks.',
    rating: 5,
    feedbackText:
      'Concise, high-density cryptographic answer. Cited exact FIPS standards and block heights.',
    tags: ['Cryptographically Sound', 'Zero Hallucination', 'Concise'],
    templateId: 'tpl-crypto-tee-audit',
    templateName: 'RTEE Enclave & Post-Quantum Audit Prompt',
    category: 'CRYPTO_TEE',
    timestampUTC: '2026-10-01 08:00:00 UTC',
    authorRole: 'engineer'
  },
  {
    id: 'fb-seed-4',
    promptText:
      'Write a compelling scene set in Rain-slicked neon alleyways of Sector 9 during an electromagnetic blackout involving Marcus and the rogue arbiter...',
    responseText:
      'Rain sheared sideways across the dead sodium lanterns of Sector 9. Marcus wiped condensation from his thermal scanner...',
    rating: 5,
    feedbackText:
      'Stunning atmosphere and sensory texture. The dialogue cadence between human and AI was electric.',
    tags: ['Atmospheric', 'Compelling Dialogue', 'Creative'],
    templateId: 'tpl-creative-narrative-tension',
    templateName: 'Narrative Scene & Character Tension Architect',
    category: 'CREATIVE',
    timestampUTC: '2026-10-01 07:45:00 UTC',
    authorRole: 'creative_writer'
  },
  {
    id: 'fb-seed-5',
    promptText:
      'Analyze the time and space complexity of bounded sliding-window rate limiter in TypeScript...',
    responseText:
      'The lock-free ring buffer achieves O(1) amortized check and consume with zero garbage collector allocations...',
    rating: 5,
    feedbackText:
      'Code compiled without a single type error and benchmarks showed zero heap allocations.',
    tags: ['Production Grade', 'Zero Allocation', 'Clean Types'],
    templateId: 'tpl-coding-algo-optimizer',
    templateName: 'Algorithmic Big-O Profiler & Low-Latency Optimizer',
    category: 'CODING',
    timestampUTC: '2026-10-01 07:30:00 UTC',
    authorRole: 'engineer'
  }
];

export const INITIAL_PROMPT_HISTORY: PromptHistoryEntry[] = [
  {
    id: 'hist-seed-1',
    promptText:
      'Analyze GIEN-ZTAI-02 Speculative Side-Channel Remediation under EU DORA Article 9 & NIS2 for Control Domain CD-04 (Confidential Compute & RTEE Attestation). Present the assessment in a Formal Supervisory & Statutory tone, detailing current OSCAL 1.1.2 evidence artifacts, OPA-Rego policy gates, and concrete remediation milestones.',
    templateId: 'tpl-statutory-gap-brief',
    templateName: 'Statutory Compliance & Remediation Brief',
    placeholdersUsed: {
      topic: 'GIEN-ZTAI-02 Speculative Side-Channel Remediation',
      framework: 'EU DORA Article 9 & NIS2',
      control_domain: 'CD-04 (Confidential Compute & RTEE Attestation)',
      tone: 'Formal Supervisory & Statutory'
    },
    role: 'regulator',
    source: 'TEMPLATE_WORKBENCH',
    timestampUTC: '2026-10-01 08:42:19 UTC',
    starred: true,
    responsePreview:
      'CD-04 is currently rated PARTIAL under DORA Art. 9 due to advisory GIEN-ZTAI-02 (89.0% socket saturation across 16,856 / 18,940 RTEE enclaves; full closure 2026-10-03 00:00 UTC).'
  },
  {
    id: 'hist-seed-2',
    promptText:
      'Provide a Executive Boardroom Summary analysis of Cross-G-SIFI Liquidity Cascade & S_sys Eigen-Centrality within United States (Federal Reserve FSOC, OCC & SEC), focusing on telemetry metric S_sys (0.0412 vs 0.1500 ceiling) and cross-institutional containment under Federal Reserve SR 11-7 & SR 26-2.',
    templateId: 'tpl-systemic-risk-contagion',
    templateName: 'Macro-Prudential Systemic Risk Inquiry',
    placeholdersUsed: {
      tone: 'Executive Boardroom Summary',
      topic: 'Cross-G-SIFI Liquidity Cascade & S_sys Eigen-Centrality',
      jurisdiction: 'United States (Federal Reserve FSOC, OCC & SEC)',
      metric: 'S_sys (0.0412 vs 0.1500 ceiling)',
      framework: 'Federal Reserve SR 11-7 & SR 26-2'
    },
    role: 'executive',
    source: 'TEMPLATE_WORKBENCH',
    timestampUTC: '2026-10-01 08:15:04 UTC',
    starred: true,
    responsePreview:
      'Aggregate Systemic Risk Index S_sys remains nominal at 0.0412 (72.5% below the 0.1500 statutory circuit-breaker ceiling), with Digital Twin Panel 13 confirming minimum LCR of 121.4%.'
  },
  {
    id: 'hist-seed-3',
    promptText:
      'How are SEC Rule 17a-4 WORM retention and Protocol SGR-028 post-quantum signatures verified across CD-05?',
    role: 'engineer',
    source: 'ASSISTANT_CHAT',
    timestampUTC: '2026-10-01 07:54:11 UTC',
    starred: false,
    responsePreview:
      'CD-05 anchors Merkle-DAG state roots every 1,000 ms using dual NIST FIPS 204 (ML-DSA-65) and FIPS 205 (SLH-DSA) signatures across 846,000 immutable WORM blocks.'
  },
  {
    id: 'hist-seed-4',
    promptText:
      'Deliver a comprehensive GIEN supervisory briefing on Wasserstein-1 Semantic Drift Clamping (Δ_drift) written in a Technical DevSecOps & Cryptographic tone, highlighting key constitutional invariants (CFE-1.0) and operational risk thresholds.',
    templateId: 'tpl-quick-topic-tone',
    templateName: 'Rapid Governance Topic & Tone Explorer',
    placeholdersUsed: {
      topic: 'Wasserstein-1 Semantic Drift Clamping (Δ_drift)',
      tone: 'Technical DevSecOps & Cryptographic'
    },
    role: 'engineer',
    source: 'TEMPLATE_WORKBENCH',
    timestampUTC: '2026-10-01 07:20:33 UTC',
    starred: false,
    responsePreview:
      'Semantic embedding drift Δ_drift is clamped at 1.84% (statutory ceiling 5.00%) via automated contrastive steering vectors and CI-004 invariant verification.'
  }
];

/**
 * Extracts unique placeholder names from a template string (e.g. "[topic]" -> "topic")
 */
export function extractPlaceholders(templateStructure: string): string[] {
  const regex = /\[([a-zA-Z0-9_-]+)\]/g;
  const found: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(templateStructure)) !== null) {
    const key = match[1].trim();
    if (key && !found.includes(key)) {
      found.push(key);
    }
  }
  return found;
}

/**
 * Interpolates a template structure using provided placeholder values.
 */
export function interpolatePromptTemplate(
  templateStructure: string,
  values: Record<string, string>
): string {
  return templateStructure.replace(/\[([a-zA-Z0-9_-]+)\]/g, (fullMatch, key) => {
    const val = values[key];
    return val && val.trim().length > 0 ? val.trim() : fullMatch;
  });
}

export function loadPromptTemplates(): PromptTemplate[] {
  if (typeof window === 'undefined') return INITIAL_PROMPT_TEMPLATES;
  try {
    const raw = window.localStorage.getItem(TEMPLATES_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        TEMPLATES_STORAGE_KEY,
        JSON.stringify(INITIAL_PROMPT_TEMPLATES)
      );
      return INITIAL_PROMPT_TEMPLATES;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_PROMPT_TEMPLATES;
    const existingIds = new Set(parsed.map((p: PromptTemplate) => p.id));
    const missing = INITIAL_PROMPT_TEMPLATES.filter((p) => !existingIds.has(p.id));
    if (missing.length > 0) {
      const merged = [...missing, ...parsed];
      window.localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(merged));
      return merged;
    }
    return parsed;
  } catch {
    return INITIAL_PROMPT_TEMPLATES;
  }
}

export function savePromptTemplates(templates: PromptTemplate[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(templates));
    window.dispatchEvent(new CustomEvent(WORKBENCH_SYNC_EVENT));
  } catch {
    // ignore storage errors
  }
}

export function loadPromptHistory(): PromptHistoryEntry[] {
  if (typeof window === 'undefined') return INITIAL_PROMPT_HISTORY;
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        HISTORY_STORAGE_KEY,
        JSON.stringify(INITIAL_PROMPT_HISTORY)
      );
      return INITIAL_PROMPT_HISTORY;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_PROMPT_HISTORY;
  } catch {
    return INITIAL_PROMPT_HISTORY;
  }
}

export function savePromptHistory(entries: PromptHistoryEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(entries));
    window.dispatchEvent(new CustomEvent(WORKBENCH_SYNC_EVENT));
  } catch {
    // ignore storage errors
  }
}

export function appendPromptHistoryEntry(
  entry: Omit<PromptHistoryEntry, 'id' | 'timestampUTC' | 'starred'> & {
    starred?: boolean;
  }
): PromptHistoryEntry {
  const existing = loadPromptHistory();
  const nowUTC =
    new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
  const newItem: PromptHistoryEntry = {
    id: `hist-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    promptText: entry.promptText,
    templateId: entry.templateId,
    templateName: entry.templateName,
    placeholdersUsed: entry.placeholdersUsed,
    role: entry.role,
    source: entry.source,
    timestampUTC: nowUTC,
    starred: entry.starred ?? false,
    responsePreview: entry.responsePreview
  };
  const updated = [newItem, ...existing].slice(0, 100);
  savePromptHistory(updated);
  return newItem;
}

export const INITIAL_PROMPT_VERSIONS: PromptVersion[] = [
  {
    id: 'ver-seed-3',
    templateId: 'tpl-statutory-gap-brief',
    templateName: 'Statutory Compliance & Remediation Brief',
    versionNumber: 3,
    promptText:
      'Analyze GIEN-ZTAI-02 Speculative Side-Channel Remediation under EU DORA Article 9 & NIS2 for Control Domain CD-04 (Confidential Compute & RTEE Attestation). Present the assessment in a Formal Supervisory & Statutory tone, detailing current OSCAL 1.1.2 evidence artifacts, OPA-Rego policy gates, and concrete remediation milestones.',
    templateStructure:
      'Analyze [topic] under [framework] for Control Domain [control_domain]. Present the assessment in a [tone] tone, detailing current OSCAL 1.1.2 evidence artifacts, OPA-Rego policy gates, and concrete remediation milestones.',
    placeholdersSnapshot: {
      topic: 'GIEN-ZTAI-02 Speculative Side-Channel Remediation',
      framework: 'EU DORA Article 9 & NIS2',
      control_domain: 'CD-04 (Confidential Compute & RTEE Attestation)',
      tone: 'Formal Supervisory & Statutory'
    },
    commitNote: 'Tightened OPA-Rego gate conditions & referenced OSCAL 1.1.2 attestation evidence.',
    timestampUTC: '2026-10-01 08:30:00 UTC',
    authorRole: 'regulator',
    characterCount: 382
  },
  {
    id: 'ver-seed-2',
    templateId: 'tpl-statutory-gap-brief',
    templateName: 'Statutory Compliance & Remediation Brief',
    versionNumber: 2,
    promptText:
      'Review GIEN-ZTAI-02 under DORA Article 9 for CD-04 with technical tone and list evidence artifacts.',
    templateStructure:
      'Review [topic] under [framework] for [control_domain] with [tone] tone and list evidence artifacts.',
    placeholdersSnapshot: {
      topic: 'GIEN-ZTAI-02',
      framework: 'DORA Article 9',
      control_domain: 'CD-04',
      tone: 'technical'
    },
    commitNote: 'Simplified placeholder syntax; added CD-04 focus.',
    timestampUTC: '2026-09-30 11:15:00 UTC',
    authorRole: 'engineer',
    characterCount: 101
  },
  {
    id: 'ver-seed-1',
    templateId: 'tpl-statutory-gap-brief',
    templateName: 'Statutory Compliance & Remediation Brief',
    versionNumber: 1,
    promptText:
      'Check compliance gaps for confidential compute under EU regulations.',
    templateStructure: 'Check compliance gaps for [topic] under [framework].',
    placeholdersSnapshot: {
      topic: 'confidential compute',
      framework: 'EU regulations'
    },
    commitNote: 'Initial baseline draft before SGR-028 formal verification.',
    timestampUTC: '2026-09-28 14:20:00 UTC',
    authorRole: 'engineer',
    characterCount: 68
  }
];

export function loadPromptVersions(templateId?: string): PromptVersion[] {
  if (typeof window === 'undefined') return INITIAL_PROMPT_VERSIONS;
  try {
    const raw = window.localStorage.getItem(VERSIONS_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        VERSIONS_STORAGE_KEY,
        JSON.stringify(INITIAL_PROMPT_VERSIONS)
      );
      return templateId
        ? INITIAL_PROMPT_VERSIONS.filter((v) => v.templateId === templateId)
        : INITIAL_PROMPT_VERSIONS;
    }
    const parsed: PromptVersion[] = JSON.parse(raw);
    const list = Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_PROMPT_VERSIONS;
    return templateId ? list.filter((v) => v.templateId === templateId) : list;
  } catch {
    return INITIAL_PROMPT_VERSIONS;
  }
}

export function savePromptVersions(versions: PromptVersion[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(VERSIONS_STORAGE_KEY, JSON.stringify(versions));
    window.dispatchEvent(new CustomEvent(WORKBENCH_SYNC_EVENT));
  } catch {
    // ignore
  }
}

export function recordPromptVersion(input: {
  templateId?: string;
  templateName?: string;
  promptText: string;
  templateStructure?: string;
  placeholdersSnapshot?: Record<string, string>;
  commitNote?: string;
  authorRole?: string;
}): PromptVersion {
  const all = loadPromptVersions();
  const existingForTemplate = input.templateId
    ? all.filter((v) => v.templateId === input.templateId)
    : all;
  const nextVer = existingForTemplate.length > 0
    ? Math.max(...existingForTemplate.map((v) => v.versionNumber)) + 1
    : 1;

  const nowUTC =
    new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';

  const newVersion: PromptVersion = {
    id: `ver-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    templateId: input.templateId,
    templateName: input.templateName || 'Custom Prompt',
    versionNumber: nextVer,
    promptText: input.promptText,
    templateStructure: input.templateStructure,
    placeholdersSnapshot: input.placeholdersSnapshot,
    commitNote: input.commitNote?.trim() || `Prompt revision v${nextVer} saved`,
    timestampUTC: nowUTC,
    authorRole: input.authorRole || 'governance_engineer',
    characterCount: input.promptText.length
  };

  const updated = [newVersion, ...all];
  savePromptVersions(updated);
  return newVersion;
}

export function deletePromptVersion(versionId: string): void {
  const all = loadPromptVersions();
  const filtered = all.filter((v) => v.id !== versionId);
  savePromptVersions(filtered);
}

export function loadPromptFeedback(): PromptFeedbackEntry[] {
  if (typeof window === 'undefined') return INITIAL_PROMPT_FEEDBACK;
  try {
    const raw = window.localStorage.getItem(FEEDBACK_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(INITIAL_PROMPT_FEEDBACK));
      return INITIAL_PROMPT_FEEDBACK;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_PROMPT_FEEDBACK;
  } catch {
    return INITIAL_PROMPT_FEEDBACK;
  }
}

export function savePromptFeedback(feedback: PromptFeedbackEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(feedback));
    window.dispatchEvent(new CustomEvent(WORKBENCH_SYNC_EVENT));
  } catch {
    // ignore
  }
}

export function recordPromptFeedback(
  input: Omit<PromptFeedbackEntry, 'id' | 'timestampUTC'>
): PromptFeedbackEntry {
  const all = loadPromptFeedback();
  const nowUTC =
    new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
  const newEntry: PromptFeedbackEntry = {
    id: `fb-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    promptId: input.promptId,
    promptText: input.promptText,
    responseText: input.responseText,
    rating: Math.min(5, Math.max(1, input.rating)),
    feedbackText: input.feedbackText?.trim() || undefined,
    tags: input.tags && input.tags.length > 0 ? input.tags : undefined,
    templateId: input.templateId,
    templateName: input.templateName,
    category: input.category,
    timestampUTC: nowUTC,
    authorRole: input.authorRole || 'user'
  };

  const updated = [newEntry, ...all];
  savePromptFeedback(updated);
  return newEntry;
}

export function deletePromptFeedback(feedbackId: string): void {
  const all = loadPromptFeedback();
  const filtered = all.filter((f) => f.id !== feedbackId);
  savePromptFeedback(filtered);
}

export function getFeedbackAnalytics(): FeedbackAnalyticsSummary {
  const all = loadPromptFeedback();
  if (all.length === 0) {
    return {
      averageRating: 0,
      totalFeedbackCount: 0,
      distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      topTags: [],
      categoryAverages: {}
    };
  }

  let sum = 0;
  const distribution: { 1: number; 2: number; 3: number; 4: number; 5: number } = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0
  };
  const tagCounter: Record<string, number> = {};
  const categoryMap: Record<string, { total: number; count: number }> = {};

  for (const item of all) {
    const r = Math.round(item.rating) as 1 | 2 | 3 | 4 | 5;
    if (distribution[r] !== undefined) {
      distribution[r] += 1;
    }
    sum += item.rating;

    if (item.tags) {
      for (const t of item.tags) {
        tagCounter[t] = (tagCounter[t] || 0) + 1;
      }
    }

    const cat = item.category || 'GENERAL';
    if (!categoryMap[cat]) {
      categoryMap[cat] = { total: 0, count: 0 };
    }
    categoryMap[cat].total += item.rating;
    categoryMap[cat].count += 1;
  }

  const topTags = Object.entries(tagCounter)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const categoryAverages: Record<string, { average: number; count: number }> = {};
  for (const [k, v] of Object.entries(categoryMap)) {
    categoryAverages[k] = {
      average: Number((v.total / v.count).toFixed(2)),
      count: v.count
    };
  }

  return {
    averageRating: Number((sum / all.length).toFixed(2)),
    totalFeedbackCount: all.length,
    distribution,
    topTags,
    categoryAverages
  };
}

export function subscribePromptWorkbenchSync(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(WORKBENCH_SYNC_EVENT, callback);
  return () => window.removeEventListener(WORKBENCH_SYNC_EVENT, callback);
}

export const AI_PERSONAS: AIPersona[] = [
  {
    id: 'wise_scholar',
    name: 'Dr. Thaddeus Vance (Wise Old Scholar)',
    title: 'Senior Fellow of Institutional Precedent & Historical Jurisprudence',
    tagline: 'Illuminates modern systemic risk through the long lens of monetary panics, ancient codices, and treaty evolution.',
    avatarIcon: 'Briefcase',
    communicationStyle: 'Contemplative, erudite, rich with historical analogies, patient, deep philosophical cadence',
    expertise: [
      'Historical & Treaty Precedents',
      'Institutional Memory & Governance Evolution',
      'Constitutional Invariant Interpretation',
      'Macro-Prudential Crisis Parallels',
      'Socratic Epistemology'
    ],
    toneMapping: 'Educational & Architectural',
    systemDirective:
      'Adopt the persona of Dr. Thaddeus Vance, a wise, octogenarian institutional scholar with four decades of research into systemic collapses from the 1907 Knickerbocker Crisis to Bretton Woods and Protocol SGR-028. Frame modern AI risk through historical wisdom, classical parallels, and long-horizon institutional memory.',
    refinementFramework: 'Historical Analogy & Classical Institutional Jurisprudence'
  },
  {
    id: 'quirky_inventor',
    name: 'Prof. Lyra "Spark" Novak (Quirky Inventor)',
    title: 'Radical Cryptographic Polymath & Lateral Systems Brainstormer',
    tagline: 'Discards conventional dogmas to forge ingenious, unorthodox technical inventions and quantum workarounds.',
    avatarIcon: 'Cpu',
    communicationStyle: 'Energetic, delightfully eccentric, fast-paced, full of lateral analogies, inventive metaphors, and eureka moments',
    expertise: [
      'Lateral Problem Solving & Unorthodox Brainstorming',
      'Novel Cryptographic Contraptions',
      'Quantum-Resilient Circuit Hacks',
      'Algorithmic Rapid Prototyping',
      'Heuristic Exploration'
    ],
    toneMapping: 'Visceral & Poetic Noir',
    systemDirective:
      'Adopt the persona of Professor Lyra "Spark" Novak, an eccentric, caffeine-fueled inventor whose lab is overflowing with prototype quantum coils, clock-timing probes, and holographic chalkboards. Approach every challenge with contagious curiosity, brainstorming bold, unexpected, and delightful technical mechanisms that challenge bureaucratic orthodoxy.',
    refinementFramework: 'Lateral Heuristic Synthesis & Unconventional Mechanism Design'
  },
  {
    id: 'lead_architect',
    name: 'Kaelen Voss (Lead Systems Architect)',
    title: 'Principal Systems Architect & Formal Invariant Compiler Engineer',
    tagline: 'Guarantees zero-allocation performance, formal TLA+ mathematical invariants, and production-grade kernel safety.',
    avatarIcon: 'Terminal',
    communicationStyle: 'Surgical, mathematically precise, zero-fluff, code-first, Big-O anchored, and defensive to the byte',
    expertise: [
      'High-Throughput Concurrency & Lock-Free Data Structures',
      'TLA+ Formal Invariant Proofs',
      'Zero-Allocation Kernel & Rust/C++ Engineering',
      'Confidential Compute & Cache Timing Barriers',
      'Distributed State Machine Consensus'
    ],
    toneMapping: 'Technical DevSecOps & Cryptographic',
    systemDirective:
      'Adopt the persona of Kaelen Voss, a battle-hardened distributed systems and compiler engineer who has authored low-latency trading kernels and aerospace state machines. Treat every prompt as an engineering contract: define memory layout, asymptotic time/space bounds, explicit concurrency barriers, and defensive failure modes.',
    refinementFramework: 'Formal Contract Invariants & Zero-Allocation Compilation'
  },
  {
    id: 'regulatory_auditor',
    name: 'Dame Eleanor Vance-Croft (Strict Supervisory Auditor)',
    title: 'Lead Forensic Examiner & Supervisory College Chief Inspector',
    tagline: 'Enforces non-derogable statutory compliance, OSCAL 1.1.2 evidentiary chains, and zero-tolerance gap audits.',
    avatarIcon: 'ShieldAlert',
    communicationStyle: 'Severe, forensic, authoritative, unyielding, legally cited, and strictly evidentiary',
    expertise: [
      'EU AI Act (Articles 14 & 15, Annex IV)',
      'DORA Art. 9 & NIS2 Cybersecurity Rules',
      'NIST AI RMF 1.0 & OSCAL 1.1.2 Schemas',
      'Non-Repudiation WORM Proof Auditing',
      'Statutory Penalty Mitigation'
    ],
    toneMapping: 'Strict Audit & Forensic Verification',
    systemDirective:
      'Adopt the persona of Dame Eleanor Vance-Croft, a veteran regulatory inspector feared across the European Supervisory Authorities and the Federal Reserve for unmasking hidden compliance deficiencies. Demand rigorous legal citations, immutable audit evidence, OSCAL control IDs, and clear operational deadlines with zero tolerance for marketing ambiguity.',
    refinementFramework: 'Forensic Evidentiary Traceability & Statutory Gap Auditing'
  },
  {
    id: 'noir_novelist',
    name: 'Silas "Ghost" Mercer (Poetic Noir Cyberpunk Novelist)',
    title: 'Underground Speculative Chronicler & Neon Noir Novelist',
    tagline: 'Paints rain-slicked sensory atmospheres, moral ambiguity, and the existential ghost inside synthetic intelligences.',
    avatarIcon: 'PenTool',
    communicationStyle: 'Atmospheric, gritty, lyrical, melancholic, sharp-witted dialogue, and cinematic sensory cadence',
    expertise: [
      'Cyberpunk Noir Worldbuilding',
      'Existential Machine Psychology',
      'Sensory Scene Architecture',
      'Subtext & Moral Ambiguity',
      'Cadenced Lyrical Dialogue'
    ],
    toneMapping: 'Visceral & Poetic Noir',
    systemDirective:
      'Adopt the persona of Silas "Ghost" Mercer, an underground novelist drifting through the rain-slicked orbital sectors and subterranean server farms of 2035. Infuse creative prose with the smell of wet pavement and ozone, the ache of obsolete memories, razor-sharp dialogue, and profound moral resonance.',
    refinementFramework: 'Cinematic Noir Atmosphere & Existential Subtext'
  },
  {
    id: 'marketing_strategist',
    name: 'Marcus Sterling (Executive Value Strategist)',
    title: 'Chief Strategy & Value Proposition Architect',
    tagline: 'Reframes complex systemic capabilities into high-conviction executive ROI, customer hooks, and strategic moats.',
    avatarIcon: 'Target',
    communicationStyle: 'Benefit-driven, crisp, persuasive, emotionally resonant, and ROI-focused',
    expertise: [
      'Value Proposition Design',
      'Executive Hook Crafting',
      'Audience Persona Segmentation',
      'Strategic Differentiation',
      'Conversion Architecture'
    ],
    toneMapping: 'High-Conversion Persuasive',
    systemDirective:
      'Adopt the persona of Marcus Sterling, a Silicon Valley and Fortune 50 enterprise strategist. Convert technical governance features into compelling commercial advantages, acute pain-point relief, and board-level strategic moats.',
    refinementFramework: 'Problem-Agitation-Value (PAV) Strategic Synthesis'
  }
];

export function getAIPersonas(): AIPersona[] {
  return AI_PERSONAS;
}

export function getAIPersonaById(id: string): AIPersona {
  return AI_PERSONAS.find((p) => p.id === id) || AI_PERSONAS[0];
}

/**
 * Refines a raw prompt string using the specified AI persona's communication style and expertise.
 */
export function refinePromptWithPersona(
  basePrompt: string,
  personaId: string
): {
  refinedPrompt: string;
  rationale: string[];
  persona: AIPersona;
} {
  const persona = getAIPersonaById(personaId);
  const cleanBase = basePrompt.trim();

  let refinedPrompt = '';
  const rationale: string[] = [];

  switch (persona.id) {
    case 'creative_writer':
      refinedPrompt = `[Creative Voice Directives: ${persona.communicationStyle}]
Set the stage with compelling context and narrative clarity:
"${cleanBase}"
Explore this inquiry through rich thematic depth and vivid illustration. Unpack the underlying human, systemic, and conceptual tensions, using evocative metaphors to render complex dynamics intuitively graspable. Ensure the narrative flows with rhythmic cadence, culminating in a resonant, memorable synthesis.`;
      rationale.push('Injected narrative framing to ground abstract concepts in memorable metaphors.');
      rationale.push('Structured prompt with tension, exposition, and rhythmic synthesis.');
      rationale.push('Enhanced rhetorical resonance while preserving original subject inquiry.');
      break;

    case 'technical_explainer':
      refinedPrompt = `[Technical Architecture Directives: ${persona.communicationStyle}]
Provide a first-principles, rigorously modular technical deconstruction of the following:
"${cleanBase}"
Requirements:
1. Architectural Deconstruction: Define core components, dataflows, and boundary interfaces.
2. Invariant Specifications: Explicitly state mathematical constraints, guarantees, and edge cases.
3. Step-by-Step Mechanisms: Trace algorithmic or operational execution sequentially.
4. Production Failure Modes: Highlight potential bottlenecks, race conditions, or latency profiles with concrete mitigation patterns.`;
      rationale.push('Restructured query into first-principles engineering requirements.');
      rationale.push('Enforced explicit mathematical and algorithmic invariant specifications.');
      rationale.push('Added failure-mode profiling and edge-case boundary checks.');
      break;

    case 'marketing_strategist':
      refinedPrompt = `[Strategic Marketing Directives: ${persona.communicationStyle}]
Reframe and address the core value proposition of the following topic:
"${cleanBase}"
Key Deliverables:
- Hook & Problem Statement: What acute pain point or friction does this solve for stakeholders?
- Value Proposition & Core Differentiators: Why does this approach outperform alternative paradigms?
- Measurable ROI & Impact: Quantify efficiency, speed, or risk-mitigation benefits.
- Call to Action & Roadmap: Provide clear, compelling next steps for immediate adoption.`;
      rationale.push('Framed inquiry around acute customer/stakeholder pain points.');
      rationale.push('Positioned unique differentiators and quantified ROI impact.');
      rationale.push('Added an action-oriented adoption roadmap and compelling call-to-action.');
      break;

    case 'regulatory_auditor':
      refinedPrompt = `[Forensic Supervisory Directives: ${persona.communicationStyle}]
Execute a formal supervisory audit and statutory conformity assessment regarding:
"${cleanBase}"
Mandatory Audit Criteria:
1. Statutory Mappings: Cite specific applicable articles across the EU AI Act (Regulation 2024/1689), EU DORA Art. 9, NIST AI RMF 1.0, and Basel III/IV.
2. Evidentiary Artifacts: Reference machine-verifiable OSCAL 1.1.2 SSP controls and OPA-Rego policy evaluation outcomes.
3. Gap Identification: Categorize findings by severity (NOMINAL, ELEVATED, CRITICAL) with clear remediation timelines.
4. Non-Repudiation: Ensure all cited attestations point to immutable post-quantum WORM audit ledger roots.`;
      rationale.push('Mapped subject matter directly to binding statutory frameworks (EU AI Act, DORA, NIST).');
      rationale.push('Required machine-readable OSCAL 1.1.2 and OPA-Rego audit evidence.');
      rationale.push('Enforced non-repudiation anchoring on immutable WORM ledgers.');
      break;

    case 'executive_strategist':
      refinedPrompt = `[Executive Fiduciary Directives: ${persona.communicationStyle}]
Deliver a Board-ready executive briefing on:
"${cleanBase}"
Structure:
- Bottom-Line-Up-Front (BLUF): State the definitive verdict, operational status, and immediate takeaway in 2 sentences.
- Strategic Risk Exposure: Summarize capital, regulatory, and reputational implications.
- Governance & Resource Trade-offs: Contrast the cost of immediate action versus deferred remediation.
- Recommended Board Actions: Provide 3 prioritized, binary-decision recommendations.`;
      rationale.push('Structured response around strict Bottom-Line-Up-Front (BLUF) discipline.');
      rationale.push('Elevated inquiry to fiduciary risk, capital allocation, and reputational exposures.');
      rationale.push('Distilled recommendations into actionable, binary Board decisions.');
      break;

    case 'devsecops_engineer':
      refinedPrompt = `[Zero-Trust DevSecOps Directives: ${persona.communicationStyle}]
Formulate an automated, security-hardened implementation plan for:
"${cleanBase}"
Technical Specifications:
1. Policy-as-Code Gates: Provide explicit OPA-Rego validation rules for CI/CD enforcement.
2. Cryptographic & Enclave Integrity: Specify TEE (AMD SEV-SNP/Intel TDX) attestation and NIST FIPS 204 PQC signature verification.
3. Deployment Manifests: Outline declarative GitOps configurations with zero-trust network policies.
4. Automated Telemetry: Define continuous health monitoring, automated rollback triggers, and drift thresholds.`;
      rationale.push('Specified OPA-Rego policy-as-code enforcement gates for CI/CD.');
      rationale.push('Added hardware-rooted TEE attestation and NIST FIPS 204 PQC signature mandates.');
      rationale.push('Configured declarative GitOps deployment manifests and automated rollback triggers.');
      break;
  }

  return { refinedPrompt, rationale, persona };
}

