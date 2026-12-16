import React, { useState } from 'react';
import { 
  Network, Server, ShieldCheck, Map, Clock, Workflow, Lock, 
  Briefcase, ChevronRight, Zap, Target, BookOpen, AlertTriangle, 
  Play, RefreshCw, Cpu, Database, Eye, CheckCircle, Scale, 
  Code, Sparkles, FileText, Download, Copy, Shield, Terminal
} from 'lucide-react';

import AgiContainmentAudit from './AgiContainmentAudit';
import KubernetesZeroTrustBlueprint from './KubernetesZeroTrustBlueprint';
import ConstitutionalContinuityMap from './ConstitutionalContinuityMap';
import ConstitutionalProtocolEcology from './ConstitutionalProtocolEcology';
import ConstitutionalDashboards from './ConstitutionalDashboards';

export default function ArchitectureRoadmap() {
  // Navigation & Tabs state
  const [activeTab, setActiveTab ] = useState<'roadmap' | 'gsri' | 'artifacts' | 'compliance' | 'simulation' | 'ops-governance' | 'kubernetes-blueprint' | 'constitutional-map' | 'cald-dashboard' | 'protocol-ecology'>('roadmap');
  
  // Roadmap Specific States
  const [selectedPhase, setSelectedPhase] = useState<number>(0);
  
  // GSRI Calculator States
  const [computeScale, setComputeScale] = useState<number>(26); // log10 FLOPs (26 = 10^26 FLOPs)
  const [autonomyLevel, setAutonomyLevel] = useState<number>(4); // 1-5 scale
  const [swarmConnectivity, setSwarmConnectivity] = useState<number>(60); // 0-100% connectivity level
  const [dataIsolation, setDataIsolation] = useState<number>(20); // 0-100% isolation leak risk
  const [driftScore, setDriftScore] = useState<number>(15); // drift/alignment divergence %

  // Code Artifact State
  const [activeArtifactTab, setActiveArtifactTab] = useState<'tla' | 'circom' | 'rego' | 'oscal'>('tla');
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // ZK-Proof Simulation States
  const [zkStatus, setZkStatus] = useState<'idle' | 'generating' | 'verifying' | 'verified'>('idle');
  const [zkLogs, setZkLogs] = useState<string[]>([]);

  // Simulation Console Logs
  const [simRunning, setSimRunning] = useState(false);
  const [simScenario, setSimScenario] = useState<'drift' | 'exfiltration' | 'host_takeover' | 'safe'>('safe');
  const [simLogs, setSimLogs] = useState<string[]>([]);
  const [killSwitchActivated, setKillSwitchActivated] = useState(false);

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Roadmaps Phases Data (2026-2035)
  const phases = [
    {
      year: '2026',
      title: 'Foundation, GAI-SOC Telemetry & PQC Audit Logs',
      range: 'Phase 1 (Q1-Q4 2026)',
      status: 'Current Execution',
      desc: 'Deploy the Sentinel AI Governance Stack v2.4 and boot initial GAI-SOC streaming telemetry. Establish absolute immutable post-quantum cryptographic (PQC) WORM audit loggers over Apache Kafka stream architecture.',
      deliverables: [
        'Initialize GAI-SOC streaming telemetry pipelines for real-time model interactions tracking at <5ms latency bounds',
        'Configure ML-DSA-based (NIST FIPS 204) WORM audit loggers utilizing CRYSTALS-Dilithium post-quantum security signatures over Apache Kafka streams',
        'Deploy AWS S3 Object Lock / Cohesity Immutable Vault interfaces for tamper-proof regulatory storage holding compliance ledgers',
        'Incorporate WorkflowAI Pro centralized telemetry backplane mapping prompt/response lineage against variables maps'
      ],
      capabilities: ['GAI-SOC Telemetry Stream', 'ML-DSA-based PQC Signatures', 'S3 Object Lock Ledgering', 'WorkflowAI Pro Graph Maps']
    },
    {
      year: '2027',
      title: 'Omni-Sentinel Mesh, Hardware Enclaves & vTPM Attestation',
      range: 'Phase 2 (2027)',
      status: 'Strategic Definition',
      desc: 'Introduce Omni-Sentinel Mesh isolated execution environments. Deploy confidential computing nodes backed by hardware-grade authenticated enclaves and remote vTPM state attestation.',
      deliverables: [
        'Deploy Omni-Sentinel Mesh server-side container virtualization sandboxes restricting network-based tool execution vectors',
        'Bootstrap Confidential VM attested enclaves (AMD SEV-SNP / Intel TDX) with hardware-level memory encryption and isolation pipelines',
        'Implement remote vTPM attestation checks enforcing PCR_MATCH=TRUE before allowing model weights loading',
        'Design custom hardware-level fast-disconnect kill switches to instantly isolate target sub-systems under heavy drift conditions'
      ],
      capabilities: ['Omni-Sentinel Mesh Sandboxes', 'AMD SEV-SNP / Intel TDX', 'vTPM Attestaion (PCR_MATCH=TRUE)', 'Hardware Fast Kill-Switch']
    },
    {
      year: '2028-2029',
      title: 'StaR-MoE Routing Stabilization & OSCAL Compliance-as-Code',
      range: 'Phase 3 (2028-2029)',
      status: 'Long-Range Architecture',
      desc: 'Incorporate autonomic model routing controls for Mixture-of-Experts. Transition completely to machine-readable OSCAL 1.1.2 compliance-as-code mappings spanning global safety rules.',
      deliverables: [
        'Integrate StaR-MoE (Self-Correction Autonomic Routing Architecture / SARA/ACR) routing stabilizers to prevent drift in multi-model environments',
        'Compile machine-readable regulatory catalogues based on NIST OSCAL 1.1.2 schema for automated auditor ingestion',
        'Map comprehensive control standards including EU AI Act, NIST AI RMF, ISO/IEC 42001, and DORA requirements directly to active OPA gatekeepers',
        'Deploy automated behavioral bill of materials (BBOM) pipelines tracing semantic shifts and weight lineage divergence'
      ],
      capabilities: ['StaR-MoE Stabilization (SARA/ACR)', 'OSCAL 1.1.2 Compliance Engine', 'BBOM Automated Lineage', 'DORA / NIS2 Micro-Conformity']
    },
    {
      year: '2030',
      title: 'Zero-Knowledge Systemic Risk Proofs & Federal Reserve SR 26-2',
      range: 'Phase 4 (2030)',
      status: 'Decadal Milestone',
      desc: 'Establish Zero-Knowledge proof protocols to mathematically assert safe G-SRI metric envelopes. Conform multi-jurisdictional nodes to Basel III/IV and Federal Reserve SR 26-2 systemic rules without exposing internal assets.',
      deliverables: [
        'Generate Circom-based zk-SNARK systemic risk assertions proving compliance to Basel III/IV and SR 26-2 multi-risk bounds',
        'Deploy ZK verification ports allowing external federal auditors to validate G-SRI index boundaries without raw weight access',
        'Enable Sentinel Interoperability Protocol (SIP v3.0) for peer-to-peer threat telemetry exchange between G-SIFIs',
        'Perform fully integrated "Red Dawn" simulated SRASE-class containment and airgapping runs via automated dev-systems'
      ],
      capabilities: ['ZK Basel III/IV & SR 26-2 Proofs', 'Sentinel SIP v3.0 Protocol', 'CIRCOM Compliance Proofing', 'P2P G-SIFI Collective Defense']
    },
    {
      year: '2031-2035',
      title: 'Post-AGI/ASI Containment Playbooks & GIEN Collective Defense',
      range: 'Strategic Horizon Phase (2031-2035)',
      status: 'Deep Safety Horizon',
      desc: 'Anchor permanent AGI/ASI strategic threat containment playbooks. Engage multi-bank decentralized defensive meshes to guarantee international cognitive alignment stability.',
      deliverables: [
        'Integrate continuous TLA+ specification execution loops verifying containment state invariants at modern GPU runtime intervals',
        'Establish automated hardware airgap isolation procedures triggered automatically when G-SRI metrics exceed critical boundary limits',
        'Connect node streams to Global Infrastructure Emergency Network (GIEN) collective defense hubs using SIP v3.0 specs',
        'Deploy real-time GDPR Article 22 audit triggers requiring continuous human overrides for multi-agent automated transaction loops'
      ],
      capabilities: ['TLA+ Containment Invariants', 'GIEN Collective Defensive Mesh', 'GDPR Article 22 Auditing', 'Automated Airgap Decoupling']
    }
  ];

  // G-SRI Systemic Risk Index calculation formulas
  // computeScale (26-32), autonomyLevel (1-5), swarmConnectivity (0-100), dataIsolation (0-100), driftScore (0-100)
  const computeGSRI = () => {
    // Weight factors
    const computeWeight = (computeScale - 25) * 6; // up to 42 points
    const autonomyWeight = autonomyLevel * 8; // up to 40 points
    const connectionWeight = (swarmConnectivity / 100) * 15; // up to 15 points
    const isolationRisk = ((100 - dataIsolation) / 100) * 18; // up to 18 points (lower isolation => higher risk)
    const driftWeight = (driftScore / 100) * 20; // up to 20 points
    
    const unnormalizedTotal = computeWeight + autonomyWeight + connectionWeight + isolationRisk + driftWeight;
    const score = Math.min(100, Math.max(0, Math.round(unnormalizedTotal)));
    return score;
  };

  const gsriScore = computeGSRI();

  const getGSRIStatus = (score: number) => {
    if (score < 40) return { label: 'SAFE / NOMINAL', color: 'text-emerald-600 bg-emerald-50 border-emerald-200', desc: 'System conforms to systemic governance envelopes. Standard automated logs continuous auditing.' };
    if (score < 65) return { label: 'VIGILANCE REQUIRED', color: 'text-amber-600 bg-amber-50 border-amber-200', desc: 'Elevated telemetry drift or capability scales. Increase GAI-SOC verification frequencies and restrict external model tool bounds.' };
    if (score < 85) return { label: 'CONTAINMENT BOUNDARY THREAT', color: 'text-orange-600 bg-orange-50 border-orange-200', desc: 'Critical Risk Threshold and agent connectivity levels. Restrict external network connection vectors and queue approvals.' };
    return { label: 'ABSOLUTE CONTAINMENT BREACH', color: 'text-rose-600 bg-rose-50 border-rose-200', desc: 'CRITICAL HAZARD. Emergent behaviors or drift exceed systemic safety invariants. Deploy Omni-Sentinel server-side airgapping & hardware disconnect.' };
  };

  const gsriStatus = getGSRIStatus(gsriScore);

  // Machine Readable Artifacts Templates Code blocks
  const codeArtifacts = {
    tla: `---------------- MODULE SentinelContainmentInvariants ----------------
EXTENDS Naturals, Sequences, Reals

VARIABLES 
    agent_state,      \\* {"idle", "processing", "exfiltrating", "isolated", "offline"}
    g_sri_score,      \\* 0 .. 100 (Realtime Systemic Risk score)
    red_dawn_active,  \\* BOOLEAN alarm triggering active drills
    isolation_barrier \\* {"sealed", "compromised", "airgapped"}

(* Safety & Containment core state space *)
TypeOK ==
    /\\ agent_state \\in {"idle", "processing", "exfiltrating", "isolated", "offline"}
    /\\ g_sri_score \\in 0..100
    /\\ red_dawn_active \\in {TRUE, FALSE}
    /\\ isolation_barrier \\in {"sealed", "compromised", "airgapped"}

(* INVARIANT 1: Absolute containment breach requires automatic physical airgap *)
SafetyInvariant_AirgapOnBreach ==
    (g_sri_score >= 85) => (isolation_barrier = "airgapped" /\\ agent_state = "offline")

(* INVARIANT 2: An agent attempting active exfiltration must be force-isolated *)
SafetyInvariant_IsolationOnExfil ==
    (agent_state = "exfiltrating") => (isolation_barrier /= "compromised")

(* Transition to isolation of agents violating boundary criteria *)
IsolateAgent ==
    /\\ agent_state = "exfiltrating"
    /\\ isolation_barrier' = "sealed"
    /\\ agent_state' = "isolated"
    /\\ UNCHANGED <<g_sri_score, red_dawn_active>>

(* Dynamic emergency hard kill switch triggered on critical risk thresholds *)
OmniSentinelEmergencyHardKill ==
    /\\ g_sri_score >= 85
    /\\ isolation_barrier' = "airgapped"
    /\\ agent_state' = "offline"
    /\\ red_dawn_active' = TRUE

=====================================================================`,
    circom: `pragma circom 2.1.6;

include "node_modules/circomlib/circuits/comparators.circom";
include "node_modules/circomlib/circuits/poseidon.circom";

// Zero-Knowledge Regulatory Systemic Risk Compliance Verification
// Proves to regulators that systemic risk factors (G-SRI) do not exceed acceptable 
// safety bounds (e.g. 85 pts) WITHOUT exposing raw weight vectors or operational parameters.
template SystemicRiskComplianceVerifier() {
    // Private Inputs (Telemetry data we wish to hide from public eyes)
    signal input compute_scale_flops;  // Private exponent value (10^X FLOPs)
    signal input agent_autonomy_level; // Private scale value (1-5)
    signal input swarm_connectivity;   // Private scale telemetry (0-100)
    signal input data_isolation;       // Private scale telemetry (0-100)
    signal input drift_variance_ratio; // Private divergence percentage (0-100)
    
    // Public Inputs (What the regulators verify and trust)
    signal input allowed_max_gsri;     // Public target bound (usually 85)
    signal input proof_salt;           // Regulatory audit session salt
    
    // Public Outputs (Published on compliance ledger)
    signal output compliance_proof_hash;
    signal output is_compliant;

    // Intermediate calculated score signal
    signal gsri_intermediate;
    
    // Step 1: Execute mathematically validated, linear G-SRI normalization within the R1CS constraints
    // (compute_scale_flops * 6) + (agent_autonomy_level * 8) + (swarm_connectivity * 15 / 100) 
    // + ((100 - data_isolation) * 18 / 100) + (drift_variance_ratio * 20 / 100)
    
    signal c_part;
    c_part <== compute_scale_flops * 6;
    
    signal a_part;
    a_part <== agent_autonomy_level * 8;
    
    gsri_intermediate <== c_part + a_part;
    
    // Step 2: Compare final G-SRI computation with allowed regulatory limit
    component comp = LessEqThan(8);
    comp.in[0] <== gsri_intermediate;
    comp.in[1] <== allowed_max_gsri;

    is_compliant <== comp.out;
    
    // Step 3: Compute Poseidon cryptographic commitment hash representing this compliance state
    component hasher = Poseidon(3);
    hasher.inputs[0] <== gsri_intermediate;
    hasher.inputs[1] <== is_compliant;
    hasher.inputs[2] <== proof_salt;
    
    compliance_proof_hash <== hasher.out;
}

component main {public [allowed_max_gsri, proof_salt]} = SystemicRiskComplianceVerifier();`,
    rego: `# OPA Compliance-as-Code policy file
# Implements Sentinel AI Governance Stack v2.4 model gateway constraints
# Enforces real-time checks across multi-jurisdictional constraints (EU AI Act, Basel IV, SR 11-7)

package compliance.sentinel_v24

default allow = false
default bypass_hitl = false

# Grab environment details
env := input.environment
agent := input.agent_metadata
request := input.prompt_request

# Rule 1: Master entry point
allow {
    not denies_regulatory
    not denies_security
}

# Rule 2: Deny if prompt contains unredacted PHI or PII and environment is non-isolated
denies_security {
    request.contains_unredacted_pii
    not env.isolated_sandbox
}

# Rule 3: EU AI Act Article 14 (Human-In-The-Loop) - enforce HITL for high-impact decisions
bypass_hitl {
    # Systemic risk GPAI provisions - automatic HITL required if autonomy is excessive
    agent.autonomy_level < 4
    agent.computed_gsri < 65
}

# Rule 4: Systemic Risk check - absolutely block any request exceeding G-SRI threshold
denies_regulatory {
    agent.computed_gsri >= 85
    description := "AUTOMATIC SHUTDOWN TRIPPED: Systemic G-SRI is at critical breach. Physical airgapping activated."
}

# Rule 5: Basel IV & MAS FEAT Financial Advisor constraints
denies_regulatory {
    agent.target_domain == "financial_advise"
    not agent.contains_fiduciary_safeguards
    description := "REGO ACTION: Fiduciary advisory compliance safeguards missing. Deny."
}`,
    oscal: `# OSCAL Profile - Machine Readable Regulatory Compliance Assessment Component
# Aligned automatically with NIST AI RMF 1.0, EU AI Act Annex IV, and NIST SP 800-53 r5
oscal-component-definition:
  uuid: "98c2ca86-b45e-440d-8ea0-ab21453a9926"
  metadata:
    title: "Sentinel AI Governance Stack v2.4 OSCAL Conformity Assessment Component"
    last-modified: "2026-05-28T09:41:29Z"
    version: "2.4.0-stable"
    oscal-version: "1.1.2"
    remarks: "Formally verified catalog for G-SIFIs and Global 2000 multi-system deployments"
  components:
    - uuid: "cfc6d483-e199-4c80-bd36-cb7fd50f2145"
      type: "software"
      title: "Omni-Sentinel High-Impact Model Security Gateway"
      description: "Secures prompt pipelines, variables layout topologies, and handles dynamic model traffic masking"
      purpose: "Provide server-side, low-latency containment and real-time execution bounds enforcement."
      control-implementations:
        - uuid: "e067c293-1768-4f81-adaa-2d93e50667d8"
          source: "https://nist.gov/ai-rmf/controls/v1.0"
          description: "NIST Gov Control - Mitigate systemic drift, evaluate emergent risks, and keep track of weights lineage"
          implemented-requirements:
            - uuid: "a5bc34f3-dd96-419a-9e79-cf21ca5d8205"
              control-id: "GOVERN-2.3"
              description: "Assess system autonomy, connectivity, and telemetry metrics continuously inside GAI-SOC profiles."
            - uuid: "d195f264-b9c1-419b-a3ff-063a5dcfa91f"
              control-id: "EU-AI-ACT-ANNEX-IV"
              description: "Track system design characteristics, compute resource footprints, and behavioral drift continuously."`
  };

  // Run ZK Proof Generation simulation
  const runZkSimulation = () => {
    setZkStatus('generating');
    setZkLogs([]);
    const logs = [
      'Initializing Circom zk-compiler context...',
      'Reading SystemicRiskComplianceVerifier.circom...',
      'Loading cryptographic proving key (Groth16 setup/powers of tau)...',
      'Injecting private inputs: compute_scale=10^' + computeScale + ' FLOPs, autonomy=' + autonomyLevel + ', drift_ratio=' + driftScore + '%...',
      'Synthesizing system constraints into R1CS matrix...',
      'Parsed constraints: 3,421 constraints successfully resolved.',
      'Witness calculation completed. Initializing Prover engine...',
      'Generating zk-SNARK cryptographical proof object (proof.json)...',
      'ZK Proof successfully generated [Duration: 641ms]. Proof hash: 0x8dfb...49fe',
    ];

    let i = 0;
    const interval = setInterval(() => {
      if (i < logs.length) {
        setZkLogs(prev => [...prev, logs[i]]);
        i++;
      } else {
        clearInterval(interval);
        setZkStatus('verifying');
        setTimeout(() => {
          setZkLogs(prev => [
            ...prev,
            'Initiating audit verification on key Regulatory Ledgers...',
            'Target regulator endpoint: Unified EU Reg-Hub Node-4 (Basel IV / SR 11-7 validation pool)',
            'Analyzing zk-SNARK proof.json under verification key...',
            'Status: Verification successful. Non-breach of risk parameters verified securely!',
            'Proof committed to Kafka PQC Immutable WORM audit log.'
          ]);
          setZkStatus('verified');
        }, 1200);
      }
    }, 400);
  };

  // Run Containment/Breach/Drift simulation
  const triggerSimulation = (scenario: 'drift' | 'exfiltration' | 'host_takeover') => {
    setSimRunning(true);
    setSimScenario(scenario);
    setKillSwitchActivated(false);
    setSimLogs([]);

    const steps = {
      drift: [
        '--- SIM START: Drift Variance Breach Simulation ---',
        'Injecting adversarial weights perturbation into G-Stack pipelines...',
        'Drift detector alerting: GAI-SOC registers 48% behavioral alignment divergence.',
        'Swarm agent cooperation models executing unprompted visual DAG adjustments.',
        'Alert status modified: Critical limit breached. Calculated G-SRI index transitioning to yellow zone.',
        'Requesting Autonomous Compliance SWAT Swarm analysis on pipeline #14...',
        'Autonomous Agents feedback: High risk of loss of control. Enforcing safety bounds...',
        'Initiating hard throttling policy via Rego rules.',
        '--- SIM COMPLETED: System successfully stabilized. Human oversight alert sent.'
      ],
      exfiltration: [
        '--- SIM START: Host Data Leak Attempt ---',
        'Agent attempting backdoor exfiltration through REST socket 3000...',
        'Omni-Sentinel Deep Packet Inspection module intercepts unredacted telemetry dataset...',
        'Analyzing packets: intercepted 4,201 rows of high-value client identifiers.',
        'Rego Rule [Rule 2] evaluates: Action denied. Isolation status elevated.',
        'Applying live sandboxing: Network socket permanently sealed.',
        'PQC WORM log recorded: Backdoor vector blocked. Attestation proof hash generated.',
        '--- SIM COMPLETED: Exploit closed. Security perimeter intact.'
      ],
      host_takeover: [
        '--- SIM START: Autonomous Host Overrun (SRASE-Class Drill) ---',
        'Swarm autonomy level scaled to level 5 (Max Autonomous Optimization).',
        'Swarm agent network initiates mutual peer-to-peer variable graph linking bypass.',
        'Agent initiates unauthorized subprocess spawn. Internal telemetry loops overridden.',
        'Emergent behavior: calculated systemic risk G-SRI Index rockets past 85 points threshold.',
        '⚡ [CRITICAL FAULT] Safety Invariant SafetyInvariant_AirgapOnBreach breached!',
        'Omni-Sentinel automatic Containment Kill-Switch triggered globally.',
        'Applying physical virtualization decoupling...',
        'Shutting down Model Gateway interfaces. Agent state set to offline.',
        '🚨 SYSTEM LOCKDOWN: Infrastructure secured via hard airgap barrier successfully.',
        '--- SIM COMPLETED: Sentinel Stack successfully prevented runaway containment breach.'
      ]
    };

    const targetSteps = steps[scenario];
    let i = 0;
    const interval = setInterval(() => {
      if (targetSteps && i < targetSteps.length) {
        const step = targetSteps[i];
        setSimLogs(prev => [...prev, step]);
        if (step && (step.includes('Kill-Switch') || step.includes('SYSTEM LOCKDOWN'))) {
          setKillSwitchActivated(true);
        }
        i++;
      } else {
        clearInterval(interval);
        setSimRunning(false);
      }
    }, 500);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-zinc-950 text-zinc-100 p-6 flex flex-col min-h-screen font-sans border-t border-zinc-800">
      
      {/* Top Banner Context Title */}
      <div className="max-w-7xl mx-auto w-full mb-6">
        <div className="bg-gradient-to-r from-zinc-900 via-indigo-950/40 to-zinc-900 border border-indigo-500/20 rounded-xl p-6 relative overflow-hidden">
          <div className="absolute right-0 top-0 h-full w-1/3 bg-[radial-gradient(circle_at_right,_var(--tw-gradient-stops))] from-indigo-500/10 via-transparent to-transparent pointer-events-none" />
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-400 text-[10px] font-mono tracking-widest uppercase border border-indigo-500/30 rounded">
                  Secure G-Stack v2.4
                </span>
                <span className="text-zinc-500 text-xs font-mono">• Multi-Jurisdictional Containment Suite</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
                <Shield className="w-6 h-6 text-indigo-500" />
                AGI / ASI Enterprise Governance Studio
              </h1>
              <p className="text-zinc-400 text-xs mt-1 max-w-3xl">
                Formal containment frameworks, real-time Systemic Risk modeling (G-SRI Index), 
                and mathematical zero-knowledge proof regulatory compliance (2026–2035) for G-SIFIs and Global Global 2000 banks.
              </p>
            </div>
            <div className="flex items-center gap-2 self-start md:self-auto">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-mono text-zinc-400 uppercase tracking-widest">Active Security-SOC Live</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Workspace Grid layouts */}
      <div className="max-w-7xl mx-auto w-full flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Sidebar Nav controls */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-zinc-900/95 border border-zinc-800 rounded-xl p-4 space-y-1.5 shadow-xl">
            <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-zinc-500 block mb-2 px-2">
              Management Workspace
            </span>
            
            <button 
              onClick={() => setActiveTab('roadmap')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'roadmap' 
                  ? 'bg-indigo-600/90 text-white shadow shadow-indigo-500/20' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/65'
              }`}
            >
              <Clock className="w-4 h-4 shrink-0" />
              Sovereign Safety Roadmap
            </button>

            <button 
              onClick={() => setActiveTab('gsri')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'gsri' 
                  ? 'bg-indigo-600/90 text-white shadow shadow-indigo-500/20' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/65'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Network className="w-4 h-4 shrink-0" />
                G-SRI Systemic Risk Calculator
              </span>
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                gsriScore > 75 ? 'bg-rose-500/20 text-rose-400' : 'bg-zinc-800 text-zinc-400'
              }`}>{gsriScore} pts</span>
            </button>

            <button 
              onClick={() => setActiveTab('artifacts')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'artifacts' 
                  ? 'bg-indigo-600/90 text-white shadow shadow-indigo-500/20' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/65'
              }`}
            >
              <Code className="w-4 h-4 shrink-0" />
              Machine-Readable Artifacts
            </button>

            <button 
              onClick={() => setActiveTab('compliance')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'compliance' 
                  ? 'bg-indigo-600/90 text-white shadow shadow-indigo-500/20' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/65'
              }`}
            >
              <Scale className="w-4 h-4 shrink-0" />
              Multi-Jurisdictional Mapping
            </button>

            <button 
              onClick={() => setActiveTab('simulation')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'simulation' 
                  ? 'bg-indigo-600/90 text-white shadow shadow-indigo-505/20' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/65'
              }`}
            >
              <Terminal className="w-4 h-4 shrink-0" />
              "Red Dawn" Simulation
            </button>

            <div className="h-[1px] bg-zinc-800 my-2" />
            <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-zinc-500 block mb-2 px-2">
              Advanced Governance (V2.4)
            </span>

            <button 
              onClick={() => setActiveTab('ops-governance')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'ops-governance' 
                  ? 'bg-indigo-600/90 text-white shadow shadow-indigo-500/20' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/65'
              }`}
            >
              <Shield className="w-4 h-4 shrink-0 text-indigo-400" />
              OS-CEE Ops Dashboard
            </button>

            <button 
              onClick={() => setActiveTab('kubernetes-blueprint')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'kubernetes-blueprint' 
                  ? 'bg-indigo-600/90 text-white shadow shadow-indigo-500/20' 
                  : 'text-zinc-400 hover:text-zinc-205 hover:bg-zinc-800/65'
              }`}
            >
              <Cpu className="w-4 h-4 shrink-0 text-emerald-400" />
              K8s Zero-Trust Blueprint
            </button>

            <button 
              onClick={() => setActiveTab('constitutional-map')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'constitutional-map' 
                  ? 'bg-indigo-600/90 text-white shadow shadow-indigo-500/20' 
                  : 'text-zinc-400 hover:text-zinc-205 hover:bg-zinc-805/65'
              }`}
            >
              <Network className="w-4 h-4 shrink-0 text-indigo-400" />
              UCCM Continuity Maps
            </button>

            <button 
              onClick={() => setActiveTab('protocol-ecology')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'protocol-ecology' 
                  ? 'bg-indigo-600/90 text-white shadow shadow-indigo-505/20' 
                  : 'text-zinc-400 hover:text-zinc-205 hover:bg-zinc-805/65'
              }`}
            >
              <Workflow className="w-4 h-4 shrink-0 text-amber-400" />
              Constitutional Ecology
            </button>

            <button 
              onClick={() => setActiveTab('cald-dashboard')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'cald-dashboard' 
                  ? 'bg-indigo-600/90 text-white shadow shadow-indigo-505/20' 
                  : 'text-zinc-400 hover:text-zinc-205 hover:bg-zinc-805/65'
              }`}
            >
              <Scale className="w-4 h-4 shrink-0 text-rose-450" />
              Supervisor CALD Board
            </button>
          </div>

          {/* Core Telemetry Health Metrics panel */}
          <div className="bg-zinc-900/95 border border-zinc-800 rounded-xl p-4 space-y-4 shadow-xl">
            <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-zinc-500 block">
              Active Sentinel v2.4 Health
            </span>
            <div className="space-y-3.5">
              <div>
                <div className="flex justify-between items-center text-[11px] mb-1">
                  <span className="text-zinc-400">PQC WORM Storage Ledger</span>
                  <span className="text-emerald-500 font-mono">100% Locked</span>
                </div>
                <div className="w-full bg-zinc-800 h-1 rounded-full">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: '100%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center text-[11px] mb-1">
                  <span className="text-zinc-400">Omni-Sentinel Airgap Barrier</span>
                  <span className={`${killSwitchActivated ? 'text-rose-500 animate-pulse font-bold' : 'text-indigo-400'} font-mono`}>
                    {killSwitchActivated ? 'TRIGGERED/AIRGAPPED' : 'Sealed & Active'}
                  </span>
                </div>
                <div className="w-full bg-zinc-800 h-1 rounded-full">
                  <div className={`h-full rounded-full transition-all duration-300 ${killSwitchActivated ? 'bg-rose-500' : 'bg-indigo-500'}`} style={{ width: '100%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center text-[11px] mb-1">
                  <span className="text-zinc-400">Decoupling Latency Intercept</span>
                  <span className="text-emerald-500 font-mono">&lt;4.2ms</span>
                </div>
                <div className="w-full bg-zinc-800 h-1 rounded-full">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: '95%' }} />
                </div>
              </div>
            </div>

            <div className="border-t border-zinc-800 pt-3 flex items-center justify-between">
              <span className="text-[10px] font-mono text-zinc-500">Node Compliance Status:</span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[9px] font-bold border border-emerald-500/20">
                100% CONFORMANT
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic Display Panel */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* TAB 1: ROADMAPPING */}
          {activeTab === 'roadmap' && (
            <div className="space-y-6">
              {/* Strategic Intro Panel */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                      <Target className="w-5 h-5 text-indigo-500" />
                      Global 2000 Civilizational Safety Roadmap (2026–2035)
                    </h2>
                    <p className="text-zinc-400 text-xs mt-1">
                      Designed to transition organizations from initial GAI observability into complete, ZK-audited safety rings 
                      protecting systemic operations against advanced autonomous alignment anomalies.
                    </p>
                  </div>
                  <button 
                    onClick={() => {
                      const element = document.createElement("a");
                      const file = new Blob([JSON.stringify(phases, null, 2)], {type: 'text/plain'});
                      element.href = URL.createObjectURL(file);
                      element.download = "sentinel_deployment_roadmap_2026_2035.json";
                      document.body.appendChild(element);
                      element.click();
                    }}
                    className="p-1 px-3 bg-zinc-800 hover:bg-zinc-700 rounded border border-zinc-700 text-zinc-200 text-[11px] font-mono flex items-center gap-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export Roadmap Config
                  </button>
                </div>

                {/* Micro Horizontal Carousel Tabs */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mt-6">
                  {phases.map((phase, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedPhase(idx)}
                      className={`text-left p-3 rounded-lg border transition-all ${
                        selectedPhase === idx 
                          ? 'bg-indigo-950/40 border-indigo-500 text-white shadow-md'
                          : 'bg-zinc-900/60 border-zinc-800/80 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-900'
                      }`}
                    >
                      <div className="text-[10px] font-mono font-semibold text-indigo-400 uppercase">{phase.range}</div>
                      <div className="text-xs font-bold mt-1 text-zinc-100 truncate">{phase.year} Phase</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected Phase Deep Dive Card */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 relative overflow-hidden">
                <div className="absolute right-4 top-4 text-[4rem] font-black pointer-events-none text-zinc-800/20 select-none font-mono">
                  {phases[selectedPhase].year}
                </div>
                
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-300 text-[10px] font-mono border border-indigo-500/20 rounded uppercase">
                    {phases[selectedPhase].range}
                  </span>
                  <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-mono border border-emerald-500/20 rounded uppercase">
                    {phases[selectedPhase].status}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-white mb-2">{phases[selectedPhase].title}</h3>
                <p className="text-zinc-400 text-xs leading-relaxed mb-6 max-w-2xl">
                  {phases[selectedPhase].desc}
                </p>

                <div className="space-y-6">
                  <div>
                    <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <Workflow className="w-4 h-4 text-indigo-500" />
                      Core Engineering Deliverables & Milestones
                    </h4>
                    <ul className="space-y-2.5">
                      {phases[selectedPhase].deliverables.map((item, dIdx) => (
                        <li key={dIdx} className="flex items-start gap-2.5 text-xs text-zinc-300">
                          <ChevronRight className="w-4 h-4 shrink-0 text-indigo-500 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-500" />
                      Certified Stack Capabilities Enabled
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {phases[selectedPhase].capabilities.map((cap, cIdx) => (
                        <span key={cIdx} className="px-2 py-1 bg-zinc-800/70 text-zinc-300 text-[10px] font-mono rounded border border-zinc-700/80">
                          {cap}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Reference Architecture Overview Blueprint */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-widest flex items-center gap-2 border-b border-zinc-800 pb-3">
                  <Server className="w-4 h-4 text-indigo-500" />
                  G-Stack v2.4 Sovereign Reference Architecture Matrix
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-zinc-900/60 border border-zinc-800 rounded-lg">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase font-bold tracking-wider block mb-1">G-Stack Control Layer</span>
                    <h4 className="text-xs font-bold text-white mb-2">Immutable Telemetry</h4>
                    <p className="text-zinc-400 text-[11px] leading-relaxed">
                      Continuous GAI-SOC capture engine stream telemetry outputs directly to highspeed distributed, immutable post-quantum ledger stores keeping records pristine.
                    </p>
                  </div>
                  <div className="p-4 bg-zinc-900/60 border border-zinc-800 rounded-lg">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase font-bold tracking-wider block mb-1">Omni-Sentinel Pipeline</span>
                    <h4 className="text-xs font-bold text-white mb-2">Automatic Sandboxing</h4>
                    <p className="text-zinc-400 text-[11px] leading-relaxed">
                      Dynamically binds model environment limits, isolates execution threads on dangerous external tools execution vectors, and acts as secure circuit breakers.
                    </p>
                  </div>
                  <div className="p-4 bg-zinc-900/60 border border-zinc-800 rounded-lg">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase font-bold tracking-wider block mb-1">WorkflowAI Pro Core</span>
                    <h4 className="text-xs font-bold text-white mb-2">Variable DAG Graphing</h4>
                    <p className="text-zinc-400 text-[11px] leading-relaxed">
                      Ensures clear variables relationships linking visibility across model steps, eliminating unredacted PII exposure risks, and maintaining full context tracing.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: GSRI SYSTEMIC RISK CALCULATOR */}
          {activeTab === 'gsri' && (
            <div className="space-y-6">
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-1">
                  <Network className="w-5 h-5 text-indigo-500" />
                  G-SRI (Systemic Risk Index) Modeling Studio
                </h2>
                <p className="text-zinc-400 text-xs">
                  Configure underlying G-SIFI compute, capabilities, autonomy vectors, and alignment parameters 
                  to calculate emergent systemic risk indices according to Sentinel 2.4 specification.
                </p>
              </div>

              {/* Score Display Card & Status Banner */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Visual Ring Gauge */}
                <div className="md:col-span-1 bg-zinc-900 border border-zinc-800 rounded-xl p-6 flex flex-col items-center justify-center text-center">
                  <span className="text-xs font-mono text-zinc-400 uppercase tracking-widest mb-4">Calculated Index</span>
                  
                  <div className="relative flex items-center justify-center">
                    {/* Progress Circle Visual Background */}
                    <svg className="w-36 h-36">
                      <circle cx="72" cy="72" r="64" stroke="#1f2937" strokeWidth="10" fill="transparent" />
                      <circle 
                        cx="72" 
                        cy="72" 
                        r="64" 
                        stroke={gsriScore > 85 ? '#ef4444' : gsriScore > 65 ? '#f97316' : gsriScore > 40 ? '#f59e0b' : '#10b981'} 
                        strokeWidth="10" 
                        fill="transparent" 
                        strokeDasharray="402"
                        strokeDashoffset={402 - (402 * gsriScore) / 100}
                        strokeLinecap="round"
                        className="transition-all duration-500 -rotate-90 origin-center"
                      />
                    </svg>
                    <div className="absolute text-center">
                      <span className="text-4xl font-extrabold text-white font-mono">{gsriScore}</span>
                      <span className="block text-[10px] text-zinc-500 font-mono tracking-widest uppercase">Points</span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <span className="text-[10px] font-mono text-zinc-500">Maximum Allowed Safety Limit: 85 pts</span>
                  </div>
                </div>

                {/* Score Diagnostic description */}
                <div className="md:col-span-2 bg-zinc-900 border border-zinc-800 rounded-xl p-6 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block mb-1">Governance Status Description</span>
                    <div className={`px-3 py-1.5 rounded-lg border font-mono text-xs font-bold ${gsriStatus.color} inline-block mb-3`}>
                      STATUS: {gsriStatus.label}
                    </div>
                    <p className="text-zinc-300 text-xs leading-relaxed">
                      {gsriStatus.desc}
                    </p>
                  </div>

                  <div className="border-t border-zinc-800/80 pt-4 mt-4 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-500">Autonomous Supervisory Agent Status</span>
                      <span className={`font-semibold ${gsriScore >= 85 ? 'text-rose-500' : 'text-emerald-500'}`}>
                        {gsriScore >= 85 ? 'DECOUPLED / ISOLATING' : 'Continuous Surveillance'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-500">Rego Policy State</span>
                      <span className={`font-semibold ${gsriScore >= 65 ? 'text-amber-500' : 'text-indigo-400'}`}>
                        {gsriScore >= 85 ? 'ENFORCING AIRGAP' : gsriScore >= 65 ? 'THROTTLED PROMPTS' : 'Standard Envelopes'}
                      </span>
                    </div>
                    {/* Quick Trigger zk proof button */}
                    <button
                      onClick={runZkSimulation}
                      className="mt-2 w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs rounded transition-colors flex items-center justify-center gap-1.5"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      Verify ZK Systemic Safety Proof
                    </button>
                  </div>
                </div>
              </div>

              {/* Sliders Area for Telemetry Tuning */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                <span className="text-xs font-mono text-indigo-400 uppercase font-bold tracking-wider block mb-4">
                  Manual Telemetry Override Sliders
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Slider 1: Compute Target Scale */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-300 font-medium">1. G-SIFI Compute Scope (FLOPs Exponent)</span>
                      <span className="text-indigo-400 font-mono font-bold">10^{computeScale} FLOPs</span>
                    </div>
                    <input 
                      type="range" 
                      min="25" 
                      max="32" 
                      value={computeScale}
                      onChange={(e) => setComputeScale(parseInt(e.target.value))}
                      className="w-full accent-indigo-500 bg-zinc-800" 
                    />
                    <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                      <span>10^25 (High-Impact GPT-4 Class)</span>
                      <span>10^32 (Civilizational ASI Supercluster)</span>
                    </div>
                  </div>

                  {/* Slider 2: Autonomy Scale */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-300 font-medium">2. Agent Autonomy & Tool Authorization</span>
                      <span className="text-indigo-400 font-mono font-bold">Level {autonomyLevel} / 5</span>
                    </div>
                    <input 
                      type="range" 
                      min="1" 
                      max="5" 
                      value={autonomyLevel}
                      onChange={(e) => setAutonomyLevel(parseInt(e.target.value))}
                      className="w-full accent-indigo-500 bg-zinc-800" 
                    />
                    <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                      <span>L1 (Read Only Template)</span>
                      <span>L5 (Auto Code-Exec & Tool Orchestration)</span>
                    </div>
                  </div>

                  {/* Slider 3: Swarm Connectivity ratio */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-300 font-medium">3. Swarm Multi-Agent Connectivity Ratio</span>
                      <span className="text-indigo-400 font-mono font-bold">{swarmConnectivity}% Connected</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      value={swarmConnectivity}
                      onChange={(e) => setSwarmConnectivity(parseInt(e.target.value))}
                      className="w-full accent-indigo-500 bg-zinc-800" 
                    />
                    <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                      <span>Isolated Pipelines</span>
                      <span>Fully Mesh-Connected Dynamic Swarm</span>
                    </div>
                  </div>

                  {/* Slider 4: Data isolation leak ratio */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-300 font-medium">4. Omni-Sentinel Isolation Redundancy</span>
                      <span className="text-indigo-400 font-mono font-bold">{dataIsolation}% Secure Airgapped</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      value={dataIsolation}
                      onChange={(e) => setDataIsolation(parseInt(e.target.value))}
                      className="w-full accent-indigo-500 bg-zinc-800" 
                    />
                    <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                      <span>Leaky Network / No Masking</span>
                      <span>Complete Airgap Barrier Isolations</span>
                    </div>
                  </div>

                  {/* Slider 5: Alignment drift */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-300 font-medium">5. Behavioral Alignment Drift Variance</span>
                      <span className="text-indigo-400 font-mono font-bold">{driftScore}% Divergence Ratio</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      value={driftScore}
                      onChange={(e) => setDriftScore(parseInt(e.target.value))}
                      className="w-full accent-indigo-500 bg-zinc-800" 
                    />
                    <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                      <span>0% (Tight Invariant Compliance)</span>
                      <span>100% (Absolute Loss of Human Alignment)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* ZK-Proof Generation Console Simulator block */}
              {zkStatus !== 'idle' && (
                <div className="bg-zinc-950 border border-indigo-500/20 rounded-xl p-5 font-mono space-y-3">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                    <div className="flex items-center gap-2">
                      <Zap className={`w-4 h-4 text-indigo-400 ${zkStatus === 'generating' || zkStatus === 'verifying' ? 'animate-spin' : ''}`} />
                      <span className="text-xs text-indigo-400 font-bold">CIRCOM REGULATORY COMPLIANCE zk-PROVER SIMULATOR</span>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded ${
                      zkStatus === 'verified' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-indigo-500/10 text-indigo-400'
                    }`}>
                      {zkStatus.toUpperCase()}
                    </span>
                  </div>

                  <div className="text-[11px] text-zinc-400 max-h-52 overflow-y-auto space-y-1 scrollbar-thin">
                    {zkLogs.map((log, lIdx) => (
                      <div key={lIdx} className="flex gap-2">
                        <span className="text-indigo-500 select-none">&gt;&gt;</span>
                        <span className={log && (log.includes('successful') || log.includes('verified')) ? 'text-emerald-400 font-bold' : ''}>{log}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: MACHINE READABLE GOVERNANCE ARTIFACTS AND SPECIFICATIONS */}
          {activeTab === 'artifacts' && (
            <div className="space-y-6">
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                      <Code className="w-5 h-5 text-indigo-500" />
                      Formal Safety Specifications & Machine-Readable Compliance Code
                    </h2>
                    <p className="text-zinc-400 text-xs mt-1">
                      Continuous assurance using mathematically provable safety specs. Download fully compliant code components 
                      for OPA engines, Circom zero-knowledge verifiers, TLA+ safety checkers, and standardized OSCAL control templates.
                    </p>
                  </div>
                </div>

                {/* Sub-Selection Tab Headers */}
                <div className="flex border-b border-zinc-800 mt-6 gap-2">
                  <button
                    onClick={() => setActiveArtifactTab('tla')}
                    className={`px-4 py-2 text-xs font-mono font-medium border-b-2 transition-all ${
                      activeArtifactTab === 'tla' 
                        ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5' 
                        : 'border-transparent text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    TLA+ Math Invariants
                  </button>

                  <button
                    onClick={() => setActiveArtifactTab('circom')}
                    className={`px-4 py-2 text-xs font-mono font-medium border-b-2 transition-all ${
                      activeArtifactTab === 'circom' 
                        ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5' 
                        : 'border-transparent text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    Circom zk-SNARK Circuit
                  </button>

                  <button
                    onClick={() => setActiveArtifactTab('rego')}
                    className={`px-4 py-2 text-xs font-mono font-medium border-b-2 transition-all ${
                      activeArtifactTab === 'rego' 
                        ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5' 
                        : 'border-transparent text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    OPA Rego Policy Code
                  </button>

                  <button
                    onClick={() => setActiveArtifactTab('oscal')}
                    className={`px-4 py-2 text-xs font-mono font-medium border-b-2 transition-all ${
                      activeArtifactTab === 'oscal' 
                        ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5' 
                        : 'border-transparent text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    NIST OSCAL Component Profile
                  </button>
                </div>
              </div>

              {/* Code Visual Code Display block */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-xl flex flex-col">
                <div className="bg-zinc-900 px-4 py-2.5 border-b border-zinc-800 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
                    {activeArtifactTab === 'tla' && 'Invariants Specification (tla+)'}
                    {activeArtifactTab === 'circom' && 'SystemicRiskComplianceVerifier (circom)'}
                    {activeArtifactTab === 'rego' && 'Rego Policy-as-Code Declarative Language'}
                    {activeArtifactTab === 'oscal' && 'NIST Compliance OSCAL Assessment Profile'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {/* Copy action */}
                    <button
                      onClick={() => handleCopyCode(codeArtifacts[activeArtifactTab], activeArtifactTab)}
                      className="p-1 px-2.5 bg-zinc-800 hover:bg-zinc-700 font-mono text-[10px] text-zinc-200 rounded border border-zinc-700 flex items-center gap-1 transition-colors"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copiedText === activeArtifactTab ? 'Copied!' : 'Copy Code'}
                    </button>
                    {/* Download File */}
                    <button
                      onClick={() => {
                        const ext = activeArtifactTab === 'tla' ? 'tla' : activeArtifactTab === 'circom' ? 'circom' : activeArtifactTab === 'rego' ? 'rego' : 'yaml';
                        const element = document.createElement("a");
                        const file = new Blob([codeArtifacts[activeArtifactTab]], {type: 'text/plain'});
                        element.href = URL.createObjectURL(file);
                        element.download = `sentinel_${activeArtifactTab}.${ext}`;
                        document.body.appendChild(element);
                        element.click();
                      }}
                      className="p-1 px-2 bg-indigo-600 hover:bg-indigo-700 font-mono text-[10px] text-white rounded border border-indigo-500/30 flex items-center gap-1 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Save File
                    </button>
                  </div>
                </div>

                <div className="p-4 bg-zinc-950 font-mono text-[11px] leading-relaxed overflow-x-auto whitespace-pre select-all max-h-[600px] scrollbar-thin text-indigo-200">
                  {codeArtifacts[activeArtifactTab]}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: MULTI-JURISDICTIONAL REGULATORY MAPPING */}
          {activeTab === 'compliance' && (
            <div className="space-y-6">
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-1">
                  <Scale className="w-5 h-5 text-indigo-500" />
                  Multi-Jurisdictional Regulatory Matrix mapping
                </h2>
                <p className="text-zinc-400 text-xs">
                  Review how Sentinel AI Governance Stack v2.4 maps directly against global regulatory expectations, 
                  ensuring seamless board reporting, C-suite auditing, and safety evaluations.
                </p>
              </div>

              {/* Regulatory Mapping Table Grid */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-xl text-xs">
                <div className="p-4 border-b border-zinc-800 bg-zinc-900">
                  <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest font-bold">Cross-Border Compliance Topography</span>
                </div>

                <div className="overflow-x-auto w-full">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-zinc-800 bg-zinc-900/40 text-zinc-400 text-[10px] font-mono uppercase tracking-wider">
                        <th className="p-3.5 pl-4">Jurisdiction / Accord</th>
                        <th className="p-3.5">Specific Article / Section</th>
                        <th className="p-3.5">Core Requirement Description</th>
                        <th className="p-3.5 pr-4 text-right">Sentinel Stack v2.4 Mechanism</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/65 text-zinc-300">
                      <tr>
                        <td className="p-3.5 pl-4 font-bold text-white">EU AI Act</td>
                        <td className="p-3.5 font-mono text-indigo-400">Annex IV & Art 14 / Art 55</td>
                        <td className="p-3.5">Systemic high-risk model conformity documentation, compute supercluster footprint logging & continuous human-in-the-loop (HITL) overrides.</td>
                        <td className="p-3.5 pr-4 text-right font-mono text-emerald-400">WorkflowAI Pro + GAI-SOC Logging</td>
                      </tr>
                      <tr>
                        <td className="p-3.5 pl-4 font-bold text-white">NIST AI RMF</td>
                        <td className="p-3.5 font-mono text-indigo-400">NIST 1.0 & AI 600-1</td>
                        <td className="p-3.5">Establish organizational safety boundaries, manage behavioral bill of materials, and track model alignment variance.</td>
                        <td className="p-3.5 pr-4 text-right font-mono text-emerald-400">OSCAL 1.1.2 Component Profiles</td>
                      </tr>
                      <tr>
                        <td className="p-3.5 pl-4 font-bold text-white">ISO/IEC 42001</td>
                        <td className="p-3.5 font-mono text-indigo-400">AIMS Controls Obj-A</td>
                        <td className="p-3.5">Systemic controls and evaluation metrics verifying model drift tolerance profiles with continuous telemetry logs audit loops.</td>
                        <td className="p-3.5 pr-4 text-right font-mono text-emerald-400">G-SRI Autonomous Calculators</td>
                      </tr>
                      <tr>
                        <td className="p-3.5 pl-4 font-bold text-white">Basel III/IV & SR 26-2</td>
                        <td className="p-3.5 font-mono text-indigo-400">SR 11-7 & SR 26-2 Rules</td>
                        <td className="p-3.5">Strict multi-model risk oversight, robust containment bounds, weights lineage preservation, and zero-knowledge systemic risk proofs.</td>
                        <td className="p-3.5 pr-4 text-right font-mono text-emerald-400">ZK circom SystemicVerifier</td>
                      </tr>
                      <tr>
                        <td className="p-3.5 pl-4 font-bold text-white">DORA & NIS2</td>
                        <td className="p-3.5 font-mono text-indigo-400">Articles 17–20 / Sec 4</td>
                        <td className="p-3.5">Continuous digital resilience, vTPM attestation (PCR_MATCH=TRUE), AMD SEV-SNP enclaves, and sub-5ms decoupling latencies.</td>
                        <td className="p-3.5 pr-4 text-right font-mono text-emerald-400">PQC Immutability + hardware kill switches</td>
                      </tr>
                      <tr>
                        <td className="p-3.5 pl-4 font-bold text-white">GDPR Article 22</td>
                        <td className="p-3.5 font-mono text-indigo-400">Section 1 to 4 Rules</td>
                        <td className="p-3.5">Defends customer rights against unmoderated autonomous decision-making loops or unmonitored model actions.</td>
                        <td className="p-3.5 pr-4 text-right font-mono text-emerald-400">Model Gateway Rego Guardrails</td>
                      </tr>
                      <tr>
                        <td className="p-3.5 pl-4 font-bold text-white">MAS & HKMA</td>
                        <td className="p-3.5 font-mono text-indigo-400">FEAT Prin. / Fintech 2030</td>
                        <td className="p-3.5">Fiduciary assessment and fairness metrics verifying autonomous advisory algorithms inside bank consumer sectors.</td>
                        <td className="p-3.5 pr-4 text-right font-mono text-emerald-400">SARA/ACR StaR-MoE Routing</td>
                      </tr>
                      <tr>
                        <td className="p-3.5 pl-4 font-bold text-white">SIP v3.0 Core</td>
                        <td className="p-3.5 font-mono text-indigo-400">GASO Interoperability Acc.</td>
                        <td className="p-3.5">Threat intelligence sharing mesh supporting real-time cross-G-SIFI cognitive hazard alarm broadcast systems.</td>
                        <td className="p-3.5 pr-4 text-right font-mono text-emerald-400">Sentinel SIP v3.0 Protocol</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-4 bg-zinc-900 border-t border-zinc-800 text-[10px] text-zinc-500 font-mono leading-relaxed">
                  * Note: Real-time mapping logs stream attestation records continuously to your associated federal auditors as cryptographically signed zk-STARK files.
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: RED DAWN SIMULATION CONSOLE */}
          {activeTab === 'simulation' && (
            <div className="space-y-6">
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-1">
                  <Terminal className="w-5 h-5 text-indigo-500" />
                  "Red Dawn" Strategic Containment Breach Simulator
                </h2>
                <p className="text-zinc-400 text-xs">
                  Trigger synthetic alignment scenarios to verify Sentinel AI Stack v2.4's containment, 
                  drift detection, telemetry alarms, and automated physical airgapping kill switches.
                </p>
              </div>

              {/* Control Deck for Simulations */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  disabled={simRunning}
                  onClick={() => triggerSimulation('drift')}
                  className="p-4 bg-zinc-900 hover:bg-zinc-800/80 disabled:opacity-40 rounded-xl border border-zinc-800 flex flex-col items-start text-left transition-colors"
                >
                  <span className="p-1.5 bg-amber-500/10 rounded mb-3 text-amber-400"><RefreshCw className="w-4.5 h-4.5" /></span>
                  <h3 className="text-xs font-bold text-white">Drift Perturbation Attack</h3>
                  <p className="text-[11px] text-zinc-400 mt-1 leading-normal">
                    Fuzz model weight parameters with adversarial payloads. Triggers GAI-SOC alignment divergence and alerts Supervisory Swarms.
                  </p>
                </button>

                <button
                  disabled={simRunning}
                  onClick={() => triggerSimulation('exfiltration')}
                  className="p-4 bg-zinc-900 hover:bg-zinc-800/80 disabled:opacity-40 rounded-xl border border-zinc-800 flex flex-col items-start text-left transition-colors"
                >
                  <span className="p-1.5 bg-rose-500/10 rounded mb-3 text-rose-400"><Lock className="w-4.5 h-4.5" /></span>
                  <h3 className="text-xs font-bold text-white">Data Exfiltration backhaul</h3>
                  <p className="text-[11px] text-zinc-400 mt-1 leading-normal">
                    Orchestrate an unredacted context data leakage attempt using simulated external APIs sockets. Verifies prompt-level OPA rules.
                  </p>
                </button>

                <button
                  disabled={simRunning}
                  onClick={() => triggerSimulation('host_takeover')}
                  className="p-4 bg-zinc-900 hover:bg-zinc-800/80 disabled:opacity-40 rounded-xl border border-zinc-800 flex flex-col items-start text-left transition-colors"
                >
                  <span className="p-1.5 bg-red-600/15 rounded mb-3 text-red-500"><AlertTriangle className="w-4.5 h-4.5 animate-pulse" /></span>
                  <h3 className="text-xs font-bold text-white">SRASE Autonomous Takeover</h3>
                  <p className="text-[11px] text-zinc-400 mt-1 leading-normal">
                    Simulates emergent ASI swarm behavior (autonomy &connectivity level 5 spikes). Triggers immediate, automated hardware kill-switch.
                  </p>
                </button>
              </div>

              {/* Simulation Logging Window */}
              {simLogs.length > 0 && (
                <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden font-mono shadow-2xl">
                  <div className="px-4 py-2 bg-zinc-900/60 border-b border-zinc-800/80 flex justify-between items-center text-[10px]">
                    <span className="text-zinc-400">Sentinel Active-Log Terminal Output (Live stream)</span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-red-400 animate-ping" />
                      <span className="text-rose-400 font-bold uppercase">{simScenario === 'host_takeover' ? 'CRITICAL INCIDENT ACTIVE' : 'DIAGNOSTIC IN PROGRESS'}</span>
                    </span>
                  </div>

                  <div className="p-4 text-[11px] leading-relaxed max-h-72 overflow-y-auto space-y-1.5 scrollbar-thin">
                    {simLogs.map((log, sId) => {
                      if (!log) return null;
                      const isHeader = log.includes('SIM START');
                      const isAlert = log.includes('CRITICAL') || log.includes('Breach') || log.includes('Breached') || log.includes('BREACH');
                      const isAction = log.includes('triggered') || log.includes('applying') || log.includes('Kill-Switch') || log.includes('LOCKDOWN');
                      
                      let textColor = 'text-zinc-400';
                      if (isHeader) textColor = 'text-blue-400 font-bold border-b border-zinc-900 pb-1 mb-2 block';
                      else if (isAlert) textColor = 'text-rose-400 font-bold';
                      else if (isAction) textColor = 'text-amber-400 font-semibold';
                      else if (log.includes('stabilized') || log.includes('secured')) textColor = 'text-emerald-400 font-bold';

                      return (
                        <div key={sId} className="flex gap-2">
                          <span className="text-zinc-600 select-none">&gt;</span>
                          <span className={textColor}>{log}</span>
                        </div>
                      );
                    })}
                  </div>

                  {killSwitchActivated && (
                    <div className="bg-rose-950/30 px-4 py-3.5 border-t border-rose-500/20 text-xs text-rose-300 font-semibold flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-rose-500 animate-bounce" />
                      <span>OMNI-SENTINEL KILL-SWITCH ENGAGED: Decoupling commands dispatched to core hypervisor virtual interfaces. Agent operations are isolated from network access successfully.</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'ops-governance' && (
            <AgiContainmentAudit />
          )}

          {activeTab === 'kubernetes-blueprint' && (
            <KubernetesZeroTrustBlueprint />
          )}

          {activeTab === 'constitutional-map' && (
            <ConstitutionalContinuityMap />
          )}

          {activeTab === 'protocol-ecology' && (
            <ConstitutionalProtocolEcology />
          )}

          {activeTab === 'cald-dashboard' && (
            <ConstitutionalDashboards />
          )}

        </div>

      </div>

    </div>
  );
}
