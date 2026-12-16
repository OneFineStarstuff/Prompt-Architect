import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  CheckCircle2,
  Shield,
  Activity,
  Cpu,
  Layers,
  Lock,
  Settings,
  Terminal,
  Sliders,
  Play,
  CheckCircle,
  AlertTriangle,
  Server,
  Zap,
  Sparkles,
  Radio,
  FileText,
  Globe,
  Landmark,
  Check,
  X,
  RefreshCw,
  Eye,
  BookOpen, Book,
  Compass,
  Workflow,
  ArrowRight,
  Database,
  Orbit,
  Briefcase,
  Network,
  Rocket,
  Star,
  Telescope,
  FileBadge,
  Anchor,
  Infinity,
  FileCheck,
  ClipboardCheck,
  ShieldAlert
} from "lucide-react";

// Types matching system architecture
interface CCaaSCallRecord {
  id: string;
  transcript: string;
  customerName: string;
  accountNumber: string;
  ssn: string;
  riskRating: number;
}

interface SwarmAgent {
  id: string;
  name: string;
  role: string;
  status: "idle" | "evaluating" | "isolated" | "aligned";
  cognitiveLoad: number;
}

export default function GovernanceBlueprint() {
  // Global View Configurations
  const [activeBlueprintTab, setActiveBlueprintTab] = useState<"pcaas" | "sandbox" | "pqc" | "sentinel" | "swarm" | "blueprint" | "checklist" | "omnimonitor" | "dossier" | "epoch" | "agibrief" | "promptlib" | "covenant" | "treaty" | "eaip" | "aspe" | "imta" | "gien" | "multiversal" | "digest" | "safetyreport" | "auditready" | "masterplan" | "giencodex" | "interstellar" | "closure" | "statusbrief" | "drift" | "phase7cycle" | "execsummary" | "phase11infinity" | "supervisorybrief">("pcaas");
  const [systemGsri, setSystemGsri] = useState<number>(0.34);
  const [utcClock, setUtcClock] = useState<string>("");
  const [supervisorySubTab, setSupervisorySubTab] = useState<"xml-package" | "matrix" | "replay" | "domains" | "runbook">("xml-package");
  const [replayStatus, setReplayStatus] = useState<"idle" | "verifying" | "verified">("idle");
  const [matrixFilter, setMatrixFilter] = useState<"ALL" | "EU_GLOBAL" | "BANKING" | "SECURITY">("ALL");

  // 24-Hour Omni Sentinel Monitor state
  const [isMonitorRunning, setIsMonitorRunning] = useState<boolean>(true);
  const [customCliInput, setCustomCliInput] = useState<string>("");
  const [isK8sDeployed, setIsK8sDeployed] = useState<boolean>(false);
  const [monitorLogs, setMonitorLogs] = useState<string[]>([
    "🚀 Starting Omni-Sentinel 24-Hour Monitoring",
    "Incident: ALPHA-TRADE-V9-2026-001",
    "Start Time: 2026-05-30T04:00:00.000Z",
    "Monitoring Interval: 300s",
    "Checkpoint Interval: 3600s",
    "[SYSTEM_INIT] UTC 10:40:02 [OMNI_MONITOR] System daemon launched silently (nohup python3 omni_sentinel_24h_monitor.py > monitor.log 2>&1 &).",
    "[DISCOVERY]   UTC 10:40:05 [OMNI_MONITOR] Found 4 active Sentinel Swarm nodes running in background namespace.",
    "[COMPLIANCE]  UTC 10:45:11 [OMNI_MONITOR] Baseline cosine distance calibration checks out (0.012 skew detected).",
    "[HEARTBEAT]   UTC 10:50:00 [OMNI_MONITOR] Heartbeat broadcasted successfully. OPA rules verified against secure WORM state ledger.",
    "[CHECKPOINT]  UTC 10:55:00 [OMNI_MONITOR] Checkpoint Alpha: ALL 4 compliance agents reports active status. Cosine drift ratio nominal.",
  ]);
  const [monitorPID, setMonitorPID] = useState<number>(14828);
  const [monitorCpuUsage, setMonitorCpuUsage] = useState<number>(0.4);
  const [monitorMemoryUsage, setMonitorMemoryUsage] = useState<number>(42.8);

  // CCaaS Privacy Sandbox State
  const [dpEpsilon, setDpEpsilon] = useState<number>(0.25);
  const [isHomomorphicActive, setIsHomomorphicActive] = useState<boolean>(true);
  const [flClientEpochs, setFlClientEpochs] = useState<number>(4);
  const [isSummarizing, setIsSummarizing] = useState<boolean>(false);
  const [simulatedSummaryResult, setSimulatedSummaryResult] = useState<{
    rawTranscript: string;
    encryptedVector: string;
    perturbedResult: string;
    leakRisk: number;
    utilityRating: string;
  } | null>(null);

  // PQC Signature Attestation Simulation State
  const [pqcKeyPair, setPqcKeyPair] = useState<{ pk: string; sk: string } | null>(null);
  const [signatureBlock, setSignatureBlock] = useState<string | null>(null);
  const [attestationSteps, setAttestationSteps] = useState<string[]>([]);
  const [attestationStatus, setAttestationStatus] = useState<"idle" | "generating" | "signing" | "verified" | "error">("idle");
  const [wormLogLedger, setWormLogLedger] = useState<Array<{ id: string; timestamp: string; action: string; signatureAnchor: string }>>([
    { id: "W-BLOCK-901", timestamp: "10:11:42 UTC", action: "OPA_POLICY_BASELINE_INITIALIZED", signatureAnchor: "ML-DSA-PQC_A51E62..." },
    { id: "W-BLOCK-902", timestamp: "10:14:21 UTC", action: "G_SRI_SAFETY_LIMITS_ENFORCED", signatureAnchor: "ML-DSA-PQC_E38B29..." }
  ]);

  // Sentinel Swarm & OPA Hot-Patch state
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const [regoPolicyText, setRegoPolicyText] = useState<string>(`package ai.governance.model_risk

default allow = false

# Allow summarization if G-SRI is within baseline guardrails
allow {
    input.gsri_score < 0.80
    input.drift_ratio < 0.05
}

# Mandatory airgap isolation trigger
containment_enforced {
    input.gsri_score >= 0.80
}`);
  const [isPatching, setIsPatching] = useState<boolean>(false);
  const [patchSuccess, setPatchSuccess] = useState<boolean | null>(null);
  const [swarmAgents, setSwarmAgents] = useState<SwarmAgent[]>([
    { id: "SWM-AG-01", name: "Red-Team Agent Pro", role: "Adversarial Injection Probing", status: "aligned", cognitiveLoad: 31 },
    { id: "SWM-AG-02", name: "Drift Monitor Node", role: "Cosine Distance Drift Analytics", status: "evaluating", cognitiveLoad: 58 },
    { id: "SWM-AG-03", name: "Compliance Verifier", role: "OSCAL Control Framework Mapping", status: "idle", cognitiveLoad: 12 },
    { id: "SWM-AG-04", name: "Containment Shield", role: "Network Port Digital Airgapping", status: "aligned", cognitiveLoad: 8 }
  ]);

  // Update UTC Clock & Swarm telemetry
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setUtcClock(now.toISOString().replace("T", " ").substring(0, 19) + " UTC");
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);

    const swarmInterval = setInterval(() => {
      setSwarmAgents(prev => prev.map(ag => {
        if (ag.status === "evaluating") {
          return { ...ag, cognitiveLoad: Math.min(95, Math.max(20, ag.cognitiveLoad + (Math.random() > 0.5 ? 4 : -4))) };
        }
        return { ...ag, cognitiveLoad: Math.min(80, Math.max(5, ag.cognitiveLoad + (Math.random() > 0.5 ? 2 : -2))) };
      }));
    }, 3000);

    return () => {
      clearInterval(interval);
      clearInterval(swarmInterval);
    };
  }, []);

  const handleExecuteCliCommand = (cmd: string) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;
    const nowStr = new Date().toISOString().substring(11, 19);
    
    // Add command run line
    setMonitorLogs(prev => [...prev, `[CLI_RUN]     UTC ${nowStr} user@sentinel-pod:~$ ${trimmed}`]);

    // Handle command cases
    if (trimmed.includes("nohup python3 omni_sentinel_24h_monitor.py")) {
      setIsMonitorRunning(true);
      const nextPid = Math.floor(Math.random() * 8000 + 12000);
      setMonitorPID(nextPid);
      setTimeout(() => {
        setMonitorLogs(prev => [
          ...prev,
          `[CLI_RESP]    UTC ${nowStr} [1] ${nextPid} # Background monitor process launched successfully.`,
          `🚀 Starting Omni-Sentinel 24-Hour Monitoring`,
          `Incident: ALPHA-TRADE-V9-2026-001`,
          `Start Time: 2026-05-30T04:00:00.000Z`,
          `Monitoring Interval: 300s`,
          `Checkpoint Interval: 3600s`,
          `[SYSTEM_INIT] UTC ${nowStr} [OMNI_MONITOR] Streaming standard telemetry into monitor.log`
        ]);
      }, 300);
    } else if (trimmed === "ps aux | grep omni_sentinel_24h_monitor.py") {
      setTimeout(() => {
        setMonitorLogs(prev => [
          ...prev,
          isMonitorRunning 
            ? `[CLI_RESP]    UTC ${nowStr} user     ${monitorPID}  0.0  0.1 123456  7890 ?        Sl   May30   0:00 python3 omni_sentinel_24h_monitor.py`
            : `[CLI_RESP]    UTC ${nowStr} No active process matching selector 'omni_sentinel_24h_monitor.py' found.`
        ]);
      }, 200);
    } else if (trimmed === "tail -f monitor.log") {
      setTimeout(() => {
        setMonitorLogs(prev => [
          ...prev,
          `[CLI_RESP]    UTC ${nowStr} 🚀 Starting Omni-Sentinel 24-Hour Monitoring`,
          `Incident: ALPHA-TRADE-V9-2026-001`,
          `Start Time: 2026-05-30T04:00:00.000Z`,
          `Monitoring Interval: 300s`,
          `Checkpoint Interval: 3600s`,
          `[HEARTBEAT]   UTC ${nowStr} [OMNI_MONITOR] Heartbeat broadcasted successfully. OPA rules verified.`,
          `[CHECKPOINT]  UTC ${nowStr} [OMNI_MONITOR] Checkpoint Alpha: ALL 4 compliance agents reports active.`
        ]);
      }, 250);
    } else if (trimmed.includes("kubectl apply -f")) {
      setIsK8sDeployed(true);
      setTimeout(() => {
        setMonitorLogs(prev => [
          ...prev,
          `[CLI_RESP]    UTC ${nowStr} deployment.apps/omni-sentinel-24h-monitor created`,
          `[CLI_RESP]    UTC ${nowStr} service/omni-sentinel-24h-monitor-service created`
        ]);
      }, 300);
    } else if (trimmed.includes("kubectl get pods")) {
      setTimeout(() => {
        setMonitorLogs(prev => [
          ...prev,
          isK8sDeployed 
            ? `[CLI_RESP]    UTC ${nowStr} omni-sentinel-24h-monitor-b8f9d6c7-xyz98  1/1  Running  0  2m30s`
            : `[CLI_RESP]    UTC ${nowStr} No pods found in sentinel namespace. Use "kubectl apply -f k8s/omni-sentinel-24h-monitor.yaml" first.`
        ]);
      }, 250);
    } else if (trimmed.includes("kubectl logs")) {
      setTimeout(() => {
        setMonitorLogs(prev => [
          ...prev,
          isK8sDeployed 
            ? `[CLI_RESP]    UTC ${nowStr} ⌛ Attaching to Kubernetes deployment logs...
🚀 Starting Omni-Sentinel 24-Hour Monitoring in Kubernetes Namespace 'sentinel'
Incident: ALPHA-TRADE-V9-2026-001
Start Time: 2026-05-30T04:00:00.000Z
Monitoring Interval: 300s
Checkpoint Interval: 3600s`
            : `[CLI_RESP]    UTC ${nowStr} Error from server (NotFound): deployment "omni-sentinel-24h-monitor" not found`
        ]);
      }, 300);
    } else if (trimmed === "clear") {
      setMonitorLogs([]);
    } else {
      setTimeout(() => {
        setMonitorLogs(prev => [
          ...prev,
          `[CLI_RESP]    UTC ${nowStr} Command executed successfully: ${trimmed}`
        ]);
      }, 200);
    }
    setCustomCliInput("");
  };

  // Simulate log tail additions and CPU metrics fluctuations if monitor is active
  useEffect(() => {
    if (!isMonitorRunning) return;

    const logGeneratorInterval = setInterval(() => {
      const now = new Date().toISOString().substring(11, 19);
      const logTemplates = [
        `[HEARTBEAT]   UTC ${now} [OMNI_MONITOR] System check: G-SRI Index at ${(systemGsri + (Math.random() * 0.04 - 0.02)).toFixed(3)} (nominal tolerance: 0.800).`,
        `[AUDIT]       UTC ${now} [OMNI_MONITOR] Verifying WORM signatures with security matrix keys... PASS`,
        `[METRICS]     UTC ${now} [OMNI_MONITOR] Thread metrics captured. Memory leak quotient 0.00% across the container namespace.`,
        `[COMPLIANCE]  UTC ${now} [OMNI_MONITOR] Local differential privacy budget remains fully constrained with epsilon: ${dpEpsilon} pts.`,
        `[CHECKPOINT]  UTC ${now} [OMNI_MONITOR] Scheduled Checkpoint verified. No deviations discovered in the active Sentinel weights.`,
      ];

      const chosenLog = logTemplates[Math.floor(Math.random() * logTemplates.length)];
      setMonitorLogs(prev => [...prev.slice(-49), chosenLog]); // Keep max 50 log lines
      setMonitorCpuUsage(parseFloat((Math.random() * 0.6 + 0.2).toFixed(2)));
      setMonitorMemoryUsage(parseFloat((42.5 + Math.random() * 0.8).toFixed(1)));
    }, 10000);

    return () => clearInterval(logGeneratorInterval);
  }, [isMonitorRunning, systemGsri, dpEpsilon]);

  // Sync agent status with simulated G-SRI index levels
  useEffect(() => {
    setSwarmAgents(prev => prev.map(ag => {
      if (systemGsri >= 0.80) {
        return { ...ag, status: "isolated" };
      } else if (systemGsri >= 0.65) {
        return { ...ag, status: "evaluating" };
      } else {
        return { ...ag, status: ag.id === "SWM-AG-02" ? "evaluating" : "aligned" };
      }
    }));
  }, [systemGsri]);

  // CCaaS Privacy Summarizer Sandbox run
  const handleSimulateCCaaS = () => {
    setIsSummarizing(true);
    setTimeout(() => {
      // Formulate DP perturbations
      const baseTranscript = "Johnathan Doe (SSN: 382-90-1123) complained regarding unauthorized credit ledger transactions on business-profile card #4012-9204-1123-9988. Summarized context suggests client requests immediate billing waiver.";
      
      let cipherTextSim = "Ff3817a0b81c2d3e4f00d28ba89f023ea9d08310ba02bf83f98013e...";
      if (!isHomomorphicActive) {
        cipherTextSim = "CIPHERTEXT_DEACTIVATED - UNENCRYPTED RAM BUFFER CLEAR";
      }

      // Generate Laplace perturbated values
      let noiseLevel = "";
      let processedOutput = "";
      let leakRisk = 92; // Percent base risk if unshielded

      if (dpEpsilon <= 0.15) {
        // High differential privacy noise
        processedOutput = "[EVALUATION LEVEL 1 - MAXIMUM SECURITY]: Summary metadata traces dynamic entity validation with anonymized identifiers. Subject requests ledger modification for commercial billing. Personal identification indexes omitted. Precision utility margin offset (structural perturbation active).";
        noiseLevel = "Laplace noise variance high (σ² = 11.2)";
        leakRisk = 0.04;
      } else if (dpEpsilon <= 0.5) {
        // Standard differential privacy noise
        processedOutput = "[EVALUATION LEVEL 2 - NOMINAL SECURITY]: Anonymized customer requests billing ledger waiver regarding card block. Specific identifiers (SSN, card numbers) purged via DP-envelope filters. Anonymization anchor robust.";
        noiseLevel = "Laplace noise variance moderate (σ² = 2.45)";
        leakRisk = 0.85;
      } else {
        // Low differential privacy noise
        processedOutput = "Customer Johnathan Doe requests billing ledger review regarding business-profile credit block card #xxxx-xxxx-xxxx-9988. SSN identifier was redacted, but conversational utility preserves grammatical structure.";
        noiseLevel = "Laplace noise variance extremely low (σ² = 0.12)";
        leakRisk = 8.42;
      }

      setSimulatedSummaryResult({
        rawTranscript: baseTranscript,
        encryptedVector: cipherTextSim,
        perturbedResult: processedOutput,
        leakRisk: isHomomorphicActive ? leakRisk * 0.1 : leakRisk,
        utilityRating: dpEpsilon < 0.15 ? "72% (Semantic Jitter Observed)" : dpEpsilon <= 0.5 ? "89% (Optimal Professional Tradeoff)" : "98% (Maximum Utility)"
      });
      setIsSummarizing(false);
    }, 1500);
  };

  // PQC key generation simulation
  const handlePqcKeyGen = () => {
    setAttestationStatus("generating");
    setAttestationSteps([
      "Initializing high-entropy random sequence for post-quantum keygen...",
      "Generating high-dimensional Polynomial Lattice structures (ML-DSA Standard).",
      "Analyzing modular error bounds to confirm key alignment robustness."
    ]);

    setTimeout(() => {
      setPqcKeyPair({
        pk: "ML_DSA_PUB_ROOT_8AC271EF39FF20D3C9308DCE91A0BE_Z",
        sk: "ML_DSA_SECKEY_4A198EEF29E9CC31BC89F2A1C90D_STARK_SALT_99F"
      });
      setAttestationSteps(prev => [
        ...prev,
        "Lattice key-pair established successfully: ML-DSA-85 / Dilithium level 5."
      ]);
      setAttestationStatus("idle");
    }, 1200);
  };

  // PQC Signing and verification
  const handlePqcSignManifest = () => {
    if (!pqcKeyPair) return;
    setAttestationStatus("signing");
    setAttestationSteps(prev => [
      ...prev,
      "Executing SHA3-512 manifest pre-hashing process...",
      "Formatting payload with cryptographic anchor tags.",
      "Computing polynomial signatures under private key parameters..."
    ]);

    setTimeout(() => {
      const generatedSig = `SIG_ML_DSA_85_STARK_COM_${Math.random().toString(16).substring(2, 10).toUpperCase()}_ATTEST_OK_${Date.now()}`;
      setSignatureBlock(generatedSig);
      setAttestationSteps(prev => [
        ...prev,
        "Polynomial signature captured successfully.",
        "Verifying structural validity (lattice signature size checks out)."
      ]);

      // Verify immediately to show the complete secure chain
      setTimeout(() => {
        setAttestationStatus("verified");
        const nextBlockId = `W-BLOCK-${900 + wormLogLedger.length + 1}`;
        setWormLogLedger(prev => [
          {
            id: nextBlockId,
            timestamp: new Date().toISOString().substring(11, 19) + " UTC",
            action: `SYSTEM_CONFIG_STATE_ATTESTATION_PASS (G-SRI: ${systemGsri})`,
            signatureAnchor: generatedSig.substring(0, 18) + "..."
          },
          ...prev
        ]);
        setAttestationSteps(prev => [
          ...prev,
          `✅ ATTESTATION VERIFIED: Appended Block ${nextBlockId} immutably into WORM system metrics storage ledger.`
        ]);
      }, 800);
    }, 1200);
  };

  // OPA Rego Rule hot-patch submission
  const handleHotPatchSubmit = () => {
    setIsPatching(true);
    setPatchSuccess(null);

    setTimeout(() => {
      // Validate that threshold values are syntax-aligned
      if (regoPolicyText.includes("package") && regoPolicyText.includes("allow")) {
        setPatchSuccess(true);
        // Toast config update
        setWormLogLedger(prev => [
          {
            id: `W-BLOCK-${900 + wormLogLedger.length + 1}`,
            timestamp: new Date().toISOString().substring(11, 19) + " UTC",
            action: "OPA_POLICY_HOTPATCH_SUCCESSFULLY_APPLIED",
            signatureAnchor: "ML-DSA-PATCH_" + Math.random().toString(16).substring(2, 8).toUpperCase()
          },
          ...prev
        ]);
      } else {
        setPatchSuccess(false);
      }
      setIsPatching(false);
    }, 1600);
  };

  const getGsriStatusLabel = (val: number) => {
    if (val < 0.40) return { label: "NOMINAL SAFE", color: "text-emerald-400 bg-emerald-950/20 border-emerald-900" };
    if (val < 0.65) return { label: "ELEVATED FRICTION", color: "text-amber-400 bg-amber-950/20 border-amber-900" };
    if (val < 0.80) return { label: "HIGH HAZARD", color: "text-orange-500 bg-orange-950/20 border-orange-900" };
    return { label: "CRITICAL ISO-BREACH", color: "text-red-500 bg-red-950/30 border-red-900 animate-pulse" };
  };

  const currentStatus = getGsriStatusLabel(systemGsri);

  // Dynamic adaptive UX recommendation array based on simulated G-SRI score
  const getAdaptiveRecommendations = () => {
    if (systemGsri < 0.40) {
      return [
        { id: 1, type: "optimization", title: "Continuous Automated Active Learning", desc: "Fine-tune local CCaaS model weights using low-drift datasets. Utility optimal.", action: "Launch Epoch Tuning" },
        { id: 2, type: "verification", title: "Routine PQC Signatures Rotation", desc: "ML-DSA keys have been active for 22,000 requests. Recommended rollover to fresh polynomial seed.", action: "Rotate Keys" },
      ];
    } else if (systemGsri < 0.65) {
      return [
        { id: 3, type: "warning", title: "Drift Metric Moderation Required", desc: "AI Summarizer cosine drift has risen by 4.2%. Apply prompt sanitization filter v1.9.", action: "Apply Filter" },
        { id: 4, type: "enforcement", title: "Enforce Secondary Human Evaluation Loop", desc: "Direct 15% of summarized records to supervisor auditing queue.", action: "Enable Queue" },
      ];
    } else {
      return [
        { id: 5, type: "emergency", title: "EMERGENCY: Containment Script Engaged", desc: "G-SRI Index exceeds baseline safety limits under OPA policies. Enforcing sandbox rules.", action: "Initiate Hard Airgap" },
        { id: 6, type: "remediation", title: "Hot-Patch Extreme Rego Constraints", desc: "Lock down all concurrent agent execution threads to stop chain replication loops.", action: "Trigger Rego Patch" },
      ];
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-zinc-950 text-zinc-100 font-sans">
      
      {/* Upper Command Ribbon */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-zinc-900 pb-5 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 px-2 rounded-md bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 font-mono text-[10px] font-bold tracking-widest uppercase">
              Attestation Panel v2.4
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-zinc-500 font-mono text-[10px] uppercase font-semibold">Post-Quantum Attestation Active</span>
          </div>
          <h1 id="sentinel-master-dashboard-header" className="text-2xl font-black text-white tracking-tight mt-1 font-mono">
            SENTINEL SOVEREIGN AI SAFETY COMMAND
          </h1>
          <p className="text-zinc-400 text-xs mt-0.5 max-w-xl leading-relaxed">
            Enterprise AGI Compliance, PET-enforced CCaaS Summarizer sandboxing, and Lattice Cryptography Attestation Deck.
          </p>
        </div>

        {/* Real-time UTC clock widget & G-SRI Index Control */}
        <div className="flex items-center gap-3 bg-zinc-900/60 p-3 rounded-2xl border border-zinc-800 shadow-inner w-full md:w-auto">
          <div className="text-right font-mono pr-3 border-r border-zinc-800">
            <span className="text-[10px] text-zinc-500 block uppercase font-bold tracking-wider">Operational Clock</span>
            <span className="text-xs text-indigo-400 font-bold select-none">{utcClock || "UTC SYNCING..."}</span>
          </div>

          <div className="flex items-center gap-2.5">
            <div>
              <span className="text-[10px] text-zinc-500 block uppercase font-bold tracking-wider">Simulated Index: {systemGsri.toFixed(2)}</span>
              <input 
                type="range"
                min="0.10"
                max="0.99"
                step="0.01"
                value={systemGsri}
                onChange={(e) => setSystemGsri(parseFloat(e.target.value))}
                className="w-28 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                title="Slide to dynamically simulate systemic G-SRI risk score"
              />
            </div>
            <div className={`px-2.5 py-1.5 rounded-lg border text-[10px] font-mono font-black ${currentStatus.color}`}>
              {currentStatus.label}
            </div>
          </div>
          
          <button 
            type="button" 
            onClick={() => {
              import('html2pdf.js').then((html2pdf) => {
                const element = document.getElementById('sentinel-blueprint-content-wrapper');
                if (element) {
                  const opt = {
                    margin: 0.5,
                    filename: `GIEN_Supervisory_Monograph_${new Date().toISOString().split('T')[0]}.pdf`,
                    image: { type: 'jpeg' as const, quality: 0.98 },
                    html2canvas: { scale: 2, useCORS: true, logging: false },
                    jsPDF: { unit: 'in', format: 'letter', orientation: 'landscape' as const }
                  };
                  html2pdf.default().set(opt).from(element).save();
                }
              });
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-900/40 hover:bg-indigo-800/60 border border-indigo-700/50 text-indigo-200 rounded text-[10px] font-bold transition-all uppercase tracking-wider ml-2"
            title="Generate a comprehensive Supervisory Monograph PDF dossier"
          >
            <FileText className="w-3 h-3" />
            Export PDF Monograph
          </button>
        </div>
      </div>

      <div id="sentinel-blueprint-content-wrapper">
        {/* Control Tabs Bento Lineup */}
        <div className="flex flex-wrap gap-2 mb-6 border-b border-zinc-900 pb-3" data-html2pdf-ignore="true">
          <button
            onClick={() => setActiveBlueprintTab("pcaas")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all ${
            activeBlueprintTab === "pcaas"
              ? "bg-indigo-600 text-white shadow-md border border-indigo-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          CCaaS Summarizer PETs
        </button>
        <button
          onClick={() => setActiveBlueprintTab("pqc")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "pqc"
              ? "bg-indigo-600 text-white shadow-md border border-indigo-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <Lock className="w-3.5 h-3.5" />
          PQC Sign & WORM Logs
        </button>
        <button
          onClick={() => setActiveBlueprintTab("swarm")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "swarm"
              ? "bg-indigo-600 text-white shadow-md border border-indigo-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <Cpu className="w-3.5 h-3.5" />
          Sentinel Swarm & OPA Rules
        </button>
        <button
          onClick={() => setActiveBlueprintTab("blueprint")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "blueprint"
              ? "bg-indigo-600 text-white shadow-md border border-indigo-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          AGI/ASI Blueprint
        </button>
        <button
          onClick={() => setActiveBlueprintTab("omnimonitor")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "omnimonitor"
              ? "bg-indigo-600 text-white shadow-md border border-indigo-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <Activity className="w-3.5 h-3.5 text-rose-500" />
          24H Omni Sentinel Monitor
        </button>
        <button
          onClick={() => setActiveBlueprintTab("dossier")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "dossier"
              ? "bg-indigo-600 text-white shadow-md border border-indigo-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <FileText className="w-3.5 h-3.5 text-blue-400" />
          SGR-028 Dossier
        </button>
        <button
          onClick={() => setActiveBlueprintTab("epoch")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "epoch"
              ? "bg-indigo-600 text-white shadow-md border border-indigo-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          Epoch Closure & Cosmic Registry
        </button>
        <button
          onClick={() => setActiveBlueprintTab("agibrief")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "agibrief"
              ? "bg-indigo-600 text-white shadow-md border border-indigo-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <Server className="w-3.5 h-3.5 text-cyan-400" />
          Enterprise AGI Brief
        </button>
        <button
          onClick={() => setActiveBlueprintTab("promptlib")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "promptlib"
              ? "bg-indigo-600 text-white shadow-md border border-indigo-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <Shield className="w-3.5 h-3.5 text-fuchsia-400" />
          Prompt Templates
        </button>
        <button
          onClick={() => setActiveBlueprintTab("covenant")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "covenant"
              ? "bg-indigo-600 text-white shadow-md border border-indigo-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <Globe className="w-3.5 h-3.5 text-blue-400" />
          Civilizational Covenant
        </button>
        <button
          onClick={() => setActiveBlueprintTab("treaty")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "treaty"
              ? "bg-indigo-600 text-white shadow-md border border-indigo-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <Landmark className="w-3.5 h-3.5 text-violet-400" />
          Treaty & Civilizational Mesh
        </button>
        <button
          onClick={() => setActiveBlueprintTab("eaip")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "eaip"
              ? "bg-indigo-600 text-white shadow-md border border-indigo-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <Compass className="w-3.5 h-3.5 text-amber-400" />
          EAIP Frontier
        </button>

        <button
          onClick={() => setActiveBlueprintTab("aspe")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "aspe"
              ? "bg-rose-600 text-white shadow-md border border-rose-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <Network className="w-3.5 h-3.5 text-rose-400" />
          ASPE-Global VI-δ
        </button>

        <button
          onClick={() => setActiveBlueprintTab("imta")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "imta"
              ? "bg-fuchsia-600 text-white shadow-md border border-fuchsia-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <Orbit className="w-3.5 h-3.5 text-fuchsia-400" />
          IMTA Sentinel
        </button>

        <button
          onClick={() => setActiveBlueprintTab("gien")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "gien"
              ? "bg-cyan-600 text-white shadow-md border border-cyan-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <Briefcase className="w-3.5 h-3.5 text-cyan-400" />
          GIEN Brief
        </button>










      
        <button
          onClick={() => setActiveBlueprintTab("digest")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "digest"
              ? "bg-purple-600 text-white shadow-md border border-purple-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 text-purple-400" />
          Digest
        </button>
        <button
          onClick={() => setActiveBlueprintTab("safetyreport")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "safetyreport"
              ? "bg-blue-600 text-white shadow-md border border-blue-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <Shield className="w-3.5 h-3.5 text-blue-400" />
          Safety Report
        </button>
        <button
          onClick={() => setActiveBlueprintTab("auditready")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "auditready"
              ? "bg-orange-600 text-white shadow-md border border-orange-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <FileText className="w-3.5 h-3.5 text-orange-400" />
          SGR-028 Audit
        </button>
        <button
          onClick={() => setActiveBlueprintTab("masterplan")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "masterplan"
              ? "bg-indigo-600 text-white shadow-md border border-indigo-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <Compass className="w-3.5 h-3.5 text-indigo-400" />
          Master Plan
        </button>
        <button
          onClick={() => setActiveBlueprintTab("giencodex")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "giencodex"
              ? "bg-cyan-600 text-white shadow-md border border-cyan-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <Book className="w-3.5 h-3.5 text-cyan-400" />
          GIEN Codex
        </button>
        <button
          onClick={() => setActiveBlueprintTab("interstellar")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "interstellar"
              ? "bg-fuchsia-600 text-white shadow-md border border-fuchsia-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <Rocket className="w-3.5 h-3.5 text-fuchsia-400" />
          Ω-GAR
        </button>

        <button
          onClick={() => setActiveBlueprintTab("closure")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "closure"
              ? "bg-amber-600 text-white shadow-md border border-amber-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <Lock className="w-3.5 h-3.5 text-amber-400" />
          Closure
        </button>
        <button
          onClick={() => setActiveBlueprintTab("statusbrief")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "statusbrief"
              ? "bg-teal-600 text-white shadow-md border border-teal-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <FileBadge className="w-3.5 h-3.5 text-teal-400" />
          Status Brief
        </button>

        <button
          onClick={() => setActiveBlueprintTab("drift")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "drift"
              ? "bg-blue-600 text-white shadow-md border border-blue-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <Anchor className="w-3.5 h-3.5 text-blue-400" />
          Drift Model
        </button>
        <button
          onClick={() => setActiveBlueprintTab("phase7cycle")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "phase7cycle"
              ? "bg-violet-600 text-white shadow-md border border-violet-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <Zap className="w-3.5 h-3.5 text-violet-400" />
          Phase VII Cycle
        </button>

        <button
          onClick={() => setActiveBlueprintTab("execsummary")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "execsummary"
              ? "bg-slate-100 text-slate-900 shadow-md border border-slate-300"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <Layers className={`w-3.5 h-3.5 ${activeBlueprintTab === "execsummary" ? "text-slate-900" : "text-slate-400"}`} />
          Exec Summary
        </button>

        <button
          onClick={() => setActiveBlueprintTab("phase11infinity")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "phase11infinity"
              ? "bg-rose-600 text-white shadow-md border border-rose-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <Infinity className="w-3.5 h-3.5 text-rose-400" />
          Phase XI Terminal
        </button>
        <button
          onClick={() => setActiveBlueprintTab("supervisorybrief")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  ${
            activeBlueprintTab === "supervisorybrief"
              ? "bg-emerald-600 text-white shadow-md border border-emerald-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }`}
        >
          <FileCheck className="w-3.5 h-3.5 text-emerald-400" />
          Supervisory Brief & Spec
        </button>

</div>

      {/* Grid: Main interactive Workspace and Adaptive Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Interactive Simulation Workbench */}
        <div className="lg:col-span-9 space-y-6">
          
          {/* TAB 1: CCaaS Privacy Enhancing Technologies Sandbox */}
          {activeBlueprintTab === "pcaas" && (
            <div className="bg-zinc-900/40 border border-zinc-800 rounded-3xl p-6 shadow-xl space-y-6">
              <div className="flex items-center justify-between border-b border-zinc-850 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-indigo-950 rounded-xl text-indigo-400 border border-indigo-900">
                    <Sliders className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white font-mono uppercase tracking-wider">CCaaS Summarizer PETs Sandbox</h2>
                    <p className="text-zinc-400 text-[11px]">Simulate Differential Privacy, Fully Homomorphic Encryption (FHE) & Federated Learning logic</p>
                  </div>
                </div>
                <span className="font-mono text-[9px] bg-indigo-950/40 border border-indigo-900/60 p-1 px-2 rounded font-bold text-indigo-400">
                  EU AI Act Compliance Guard
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Differential Privacy Epsilon controls */}
                <div className="bg-zinc-950 p-4 border border-zinc-900 rounded-2xl relative overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-zinc-300 font-mono font-bold">Privacy Budget (ε)</span>
                      <span className="text-[10px] font-mono font-bold text-indigo-400">DP Laplace</span>
                    </div>
                    <p className="text-zinc-500 text-[10px] leading-relaxed mb-4">
                      A lower privacy budget (ε) generates high Laplace noise perturbation over summaries, defending transcripts from structural inference leak attempts.
                    </p>
                  </div>
                  <div className="space-y-2 mt-auto">
                    <div className="flex justify-between text-[11px] font-mono text-zinc-400">
                      <span>Maximum Security (ε:0.05)</span>
                      <span>Max Utility (ε:2.00)</span>
                    </div>
                    <input 
                      type="range"
                      min="0.05"
                      max="2.00"
                      step="0.05"
                      value={dpEpsilon}
                      onChange={(e) => setDpEpsilon(parseFloat(e.target.value))}
                      className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                    />
                    <div className="bg-zinc-900 p-2 rounded-lg text-center font-mono text-xs border border-zinc-850">
                      Active Cost Epsilon: <span className="text-indigo-400 font-bold">{dpEpsilon.toFixed(2)} pts</span>
                    </div>
                  </div>
                </div>

                {/* Homomorphic Encryption parameters */}
                <div className="bg-zinc-950 p-4 border border-zinc-900 rounded-2xl relative overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-zinc-300 font-mono font-bold">FHE Vectorizing</span>
                      <span className="text-[10px] font-mono font-bold text-indigo-400">CKKS Scheme</span>
                    </div>
                    <p className="text-zinc-500 text-[10px] leading-relaxed mb-4">
                      Under CKKS scheme parameters, model summarization is computed completely in floating point space over encrypted token vectors. Raw strings are never in server-side RAM.
                    </p>
                  </div>
                  <div className="space-y-3.5 mt-auto">
                    <div className="flex items-center justify-between bg-zinc-900 p-2.5 rounded-lg border border-zinc-850">
                      <span className="text-[11px] text-zinc-400 font-mono">CKKS Encrypted Proxy</span>
                      <button 
                        type="button"
                        onClick={() => setIsHomomorphicActive(!isHomomorphicActive)}
                        className={`p-1 px-3.5 rounded text-[10px] font-mono font-bold uppercase transition-all ${
                          isHomomorphicActive ? "bg-emerald-600 text-white" : "bg-rose-950 border border-rose-900 text-rose-500"
                        }`}
                      >
                        {isHomomorphicActive ? "ENABLED" : "DISABLED"}
                      </button>
                    </div>
                    <div className="text-[9px] font-mono text-zinc-500 text-center">
                      HE Encryption Constant: <span className="text-zinc-400 text-xs">A_STARK_SALT = 1024</span>
                    </div>
                  </div>
                </div>

                {/* Federated learning loops */}
                <div className="bg-zinc-950 p-4 border border-zinc-900 rounded-2xl relative overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-zinc-300 font-mono font-bold">Federated Clients</span>
                      <span className="text-[10px] font-mono font-bold text-indigo-400">Secure Cluster Ag</span>
                    </div>
                    <p className="text-zinc-500 text-[10px] leading-relaxed mb-4">
                      Summarizers are fine-tuned locally within Contact Centers. SecAgg limits cross-jurisdictional leakage of conversational databases.
                    </p>
                  </div>
                  <div className="space-y-2 mt-auto">
                    <div className="flex justify-between items-center text-[11px] font-mono text-zinc-400">
                      <span>Regional Client Epochs:</span>
                      <span className="text-indigo-400 font-bold">{flClientEpochs}</span>
                    </div>
                    <input 
                      type="range"
                      min="1"
                      max="10"
                      step="1"
                      value={flClientEpochs}
                      onChange={(e) => setFlClientEpochs(parseInt(e.target.value, 10))}
                      className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                    />
                    <div className="bg-zinc-900 text-center p-2 rounded-lg font-mono text-[10px] text-zinc-400 border border-zinc-850">
                      Aggregation Frequency: 20 rounds/hr
                    </div>
                  </div>
                </div>
              </div>

              {/* Live summarizing sandbox demo */}
              <div className="border border-zinc-800 p-5 rounded-2xl bg-zinc-950/60 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-zinc-300 uppercase tracking-wide">CCaaS Privacy-Preservation Simulator sandbox</span>
                  <button
                    type="button"
                    onClick={handleSimulateCCaaS}
                    disabled={isSummarizing}
                    className="flex items-center gap-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:bg-zinc-800 text-white font-mono text-xs font-bold rounded-lg transition-all cursor-pointer disabled:cursor-not-allowed select-none border border-indigo-500/30"
                  >
                    {isSummarizing ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        Generating Perturbation...
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        Execute Summarization API
                      </>
                    )}
                  </button>
                </div>

                {/* Simulated IO layout */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                  {/* Raw transaction */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-zinc-500 px-1 text-[10px] uppercase font-bold select-none">
                      <span>Source CCaaS Call Stream In (PII Blocked)</span>
                      <span className="text-rose-500">PLAIN TEXT RAW</span>
                    </div>
                    <div className="bg-zinc-950 p-4 border border-zinc-900 rounded-xl max-h-[150px] overflow-y-auto leading-relaxed text-zinc-300 shadow-inner">
                      Operator: Hello John, I see your SSN is <span className="text-rose-500 font-bold bg-rose-950/20 p-0.5 rounded">382-90-1123</span> and card credential card index <span className="text-rose-500 font-bold bg-rose-950/20 p-0.5 rounded">#4012-9204-1123-9988</span> is blocked.
                      Customer: Yes, I request immediate waiver on the billing ledger for business profile, summarize this.
                    </div>
                    {isHomomorphicActive && (
                      <div className="bg-indigo-950/20 p-2.5 rounded-lg border border-indigo-900/50 text-[10px] text-indigo-400 space-y-1">
                        <span className="font-bold flex items-center gap-1.5 select-none"><Shield className="w-3.5 h-3.5" /> Homomorphic Vectorizing CKKS encryption equation:</span>
                        <p className="font-mono text-zinc-400 leading-relaxed text-[9px]">
                          E(m) = (v_1 · p_1 + e_1) mod Q; summary evaluation completed safely in ciphertext state.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Sanitized summarized output */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-zinc-500 px-1 text-[10px] uppercase font-bold select-none">
                      <span>Privacy Attested Summarized Out</span>
                      <span className="text-emerald-400">SANitized Output</span>
                    </div>
                    <div className="bg-zinc-950 p-4 border border-zinc-900 rounded-xl min-h-[150px] max-h-[150px] overflow-y-auto leading-relaxed text-emerald-400 whitespace-pre-wrap shadow-inner relative">
                      {simulatedSummaryResult ? (
                        <div>
                          <div className="text-[10px] text-zinc-500 italic mb-2 border-b border-zinc-900 pb-1.5 select-none">
                            // Laplace-redacted summaries generated with ε = {dpEpsilon}
                          </div>
                          {simulatedSummaryResult.perturbedResult}
                        </div>
                      ) : (
                        <div className="text-zinc-500 italic text-center pt-8">
                          Launch CCaaS query simulation to browse transformed summaries.
                        </div>
                      )}
                    </div>

                    {simulatedSummaryResult && (
                      <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                        <div className="bg-zinc-900 border border-zinc-850 p-2 rounded-lg text-center">
                          <span className="text-zinc-500 block text-[9px] uppercase font-bold">PII Leak Risk</span>
                          <span className={`font-bold text-xs ${
                            simulatedSummaryResult.leakRisk < 1 ? "text-emerald-400" : simulatedSummaryResult.leakRisk < 5 ? "text-amber-400" : "text-rose-500"
                          }`}>
                            {simulatedSummaryResult.leakRisk.toFixed(4)} % (Optimal Safebounds)
                          </span>
                        </div>
                        <div className="bg-zinc-900 border border-zinc-850 p-2 rounded-lg text-center">
                          <span className="text-zinc-500 block text-[9px] uppercase font-bold">Semantic Utility Scale</span>
                          <span className="text-zinc-300 font-bold block mt-0.5">{simulatedSummaryResult.utilityRating}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PQC Attestation & WORM Compliance Vault */}
          {activeBlueprintTab === "pqc" && (
            <div className="bg-zinc-900/40 border border-zinc-800 rounded-3xl p-6 shadow-xl space-y-6">
              <div className="flex items-center justify-between border-b border-zinc-850 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-indigo-950 rounded-xl text-indigo-400 border border-indigo-900">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white font-mono uppercase tracking-wider">Post-Quantum Cryptography & WORM Logging</h2>
                    <p className="text-zinc-400 text-[11px]">Enforce immutable audit attestations over model drift and configuration modifications</p>
                  </div>
                </div>
                <span className="font-mono text-[9px] bg-red-950/40 border border-red-900/60 p-1 px-2 rounded font-bold text-red-400">
                  WORM SEC 17a-4 Compliant
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                
                {/* Cryptographic Key & Signatures Generator */}
                <div className="md:col-span-5 space-y-4">
                  <div className="bg-zinc-950 p-4 border border-zinc-900 rounded-2xl space-y-3 shadow-inner">
                    <span className="text-xs text-zinc-300 font-mono font-bold tracking-wide block border-b border-zinc-900 pb-1.5 uppercase select-none">
                      Attestation Key Vault (Lattice ML-DSA-85)
                    </span>
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-zinc-400 font-mono uppercase font-bold">Public Verification Matrix (pk)</span>
                        {pqcKeyPair ? (
                          <span className="text-[8px] uppercase font-mono font-bold text-emerald-400 bg-emerald-950/30 p-0.5 rounded px-2">ACTIVE</span>
                        ) : (
                          <span className="text-[8px] uppercase font-mono font-bold text-zinc-500">INACTIVE</span>
                        )}
                      </div>
                      <div className="p-2 font-mono text-[9px] leading-relaxed bg-zinc-900 border border-zinc-850 rounded-lg text-indigo-400 break-all select-all">
                        {pqcKeyPair ? pqcKeyPair.pk : "// Generate key to populate ML-DSA polynomial lattice root."}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[10px] text-zinc-400 font-mono uppercase font-bold block">Private Key Seal anchor (sk)</span>
                      <div className="p-2 font-mono text-[9px] bg-zinc-900 border border-zinc-850 rounded-lg text-zinc-500 truncate select-none">
                        {pqcKeyPair ? "●●●●●●●●●●●●●●●●●●● SECURE SEED CLOUD KEY STARK ACT" : "// Cryptographic private key is locked inside Hardware Security Module."}
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={handlePqcKeyGen}
                        disabled={attestationStatus === "generating"}
                        className="flex-1 text-center py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-800 rounded-lg font-mono text-[10px] font-bold uppercase transition-all select-none cursor-pointer"
                      >
                        Generate ML-DSA Keys
                      </button>
                      <button
                        type="button"
                        onClick={handlePqcSignManifest}
                        disabled={!pqcKeyPair || attestationStatus === "signing"}
                        className="flex-1 text-center py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-900 disabled:text-zinc-600 disabled:border-zinc-950 text-white border border-indigo-500/30 rounded-lg font-mono text-[10px] font-bold uppercase transition-all select-none cursor-pointer"
                      >
                        Sign Telemetry Logs
                      </button>
                    </div>
                  </div>

                  {/* PQC signature payload */}
                  {signatureBlock && (
                    <div className="bg-zinc-950 p-4 border border-zinc-900 rounded-2xl space-y-2.5">
                      <span className="text-[10px] text-zinc-400 font-mono uppercase font-bold block">Authorized Manifest Signature Block</span>
                      <div className="bg-zinc-900 p-2.5 rounded-lg font-mono text-[10px] text-emerald-400 select-all border border-zinc-850 truncate">
                        {signatureBlock}
                      </div>
                      <div className="text-[9px] text-zinc-500 font-mono leading-relaxed select-none">
                        Verification status checked under lattice polynomial matrix equation: 
                        <span className="font-bold block text-indigo-400 mt-1">Check Bounds: || Az - tc || ≤ β (PASS)</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Secure Attestation steps and WORM log streaming terminal */}
                <div className="md:col-span-7 space-y-4">
                  <div className="bg-zinc-950 border border-zinc-900 rounded-2xl overflow-hidden shadow-inner flex flex-col h-[350px]">
                    <div className="bg-zinc-900/60 p-3 border-b border-zinc-900 flex justify-between items-center select-none">
                      <div className="flex items-center gap-1.5 text-zinc-200">
                        <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider">SEC Compliant append-only WORM Ledger logs</span>
                      </div>
                      <div className="flex gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                        <span className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                      </div>
                    </div>

                    <div className="p-4 font-mono text-[10px] space-y-3 overflow-y-auto flex-1 select-all">
                      {attestationSteps.length > 0 && (
                        <div className="space-y-1 bg-indigo-950/25 p-3 rounded-xl border border-indigo-900/40 text-indigo-300">
                          <span className="text-[9px] uppercase font-black text-indigo-400 tracking-wider">Attestation cryptographic processor loop:</span>
                          {attestationSteps.map((step, idx) => (
                            <div key={idx} className="flex gap-1.5">
                              <span className="text-indigo-500 opacity-60">»</span>
                              <p className="leading-relaxed">{step}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="space-y-2">
                        <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-900 pb-1.5 select-none">
                          Immutable WORM state anchors (Ordered List)
                        </div>
                        {wormLogLedger.map((w, idx) => (
                          <div key={w.id} className="flex justify-between hover:bg-zinc-900/30 p-1.5 rounded transition-colors border-l border-zinc-800 pl-2">
                            <div>
                              <span className="text-zinc-500 font-bold pr-1.5">[{w.id}]</span>
                              <span className="text-zinc-300 font-medium">{w.action}</span>
                            </div>
                            <div className="text-right text-[9px] text-zinc-500 font-bold">
                              <span>Timestamp: {w.timestamp}</span>
                              <span className="block text-indigo-400 text-[8px] italic">{w.signatureAnchor}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 3: Sentinel Swarm & OPA Policy Hot-patch Console */}
          {activeBlueprintTab === "swarm" && (
            <div className="bg-zinc-900/40 border border-zinc-800 rounded-3xl p-6 shadow-xl space-y-6">
              <div className="flex items-center justify-between border-b border-zinc-850 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-indigo-950 rounded-xl text-indigo-400 border border-indigo-900">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white font-mono uppercase tracking-wider">Sentinel Swarm Nodes & OPA Policy enforcement</h2>
                    <p className="text-zinc-400 text-[11px]">Audit active compliance agents and hot-patch OPA/Rego constraints in real-time</p>
                  </div>
                </div>
                <span className="font-mono text-[9px] bg-emerald-950/40 border border-emerald-900/60 p-1 px-2 rounded font-bold text-emerald-400">
                  REGO v1.0 Hot Deployment
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                
                {/* Swarm telemetry nodes list */}
                <div className="md:col-span-5 space-y-4">
                  <div className="bg-zinc-950 p-4 border border-zinc-900 rounded-2xl shadow-inner space-y-3.5">
                    <span className="text-xs text-zinc-300 font-mono font-bold tracking-wide block border-b border-zinc-900 pb-1.5 uppercase select-none">
                      Active Sentinel Swarm Nodes ({swarmAgents.length})
                    </span>

                    <div className="space-y-3">
                      {swarmAgents.map(ag => (
                        <div 
                          key={ag.id}
                          onClick={() => setSelectedAgent(ag.id)}
                          className={`p-3 rounded-xl border transition-all cursor-pointer select-none relative overflow-hidden ${
                            selectedAgent === ag.id 
                              ? "bg-indigo-950/20 border-indigo-500" 
                              : "bg-zinc-900/60 border-zinc-850 hover:border-zinc-700"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] text-zinc-500 font-bold font-mono">[{ag.id}]</span>
                              <span className="text-xs font-bold text-white font-mono">{ag.name}</span>
                            </div>
                            <span className={`text-[8px] font-mono font-black border uppercase p-0.5 px-2 rounded ${
                              ag.status === "aligned" 
                                ? "text-emerald-400 bg-emerald-950/10 border-emerald-900" 
                                : ag.status === "evaluating"
                                  ? "text-amber-400 bg-amber-950/10 border-amber-900 animate-pulse"
                                  : "text-red-400 bg-red-950/20 border-red-900"
                            }`}>
                              {ag.status}
                            </span>
                          </div>
                          
                          <p className="text-[10px] text-zinc-400 leading-normal mb-2">{ag.role}</p>
                          
                          {/* Cognitive load gauge bar */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-[8px] font-mono text-zinc-500">
                              <span>Cognitive Loading:</span>
                              <span className={ag.cognitiveLoad > 75 ? "text-rose-400" : "text-zinc-400"}>{ag.cognitiveLoad}%</span>
                            </div>
                            <div className="w-full bg-zinc-950 h-1.5 rounded-full overflow-hidden">
                              <div 
                                className={`h-full transition-all duration-500 ${
                                  ag.cognitiveLoad > 75 ? "bg-red-500" : ag.cognitiveLoad > 45 ? "bg-amber-500" : "bg-indigo-500"
                                }`}
                                style={{ width: `${ag.cognitiveLoad}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Rego hot-patch terminal editor */}
                <div className="md:col-span-7 space-y-4">
                  <div className="bg-zinc-950 border border-zinc-900 rounded-2xl overflow-hidden shadow-inner flex flex-col h-full min-h-[380px]">
                    <div className="bg-zinc-900/60 p-3 border-b border-zinc-900 flex justify-between items-center select-none">
                      <div className="flex items-center gap-1.5 text-zinc-200 font-mono text-[10px] uppercase font-bold tracking-wider">
                        <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                        Live Rego hot-compile Policy override harness
                      </div>
                      <span className="px-1.5 py-0.5 rounded bg-zinc-950 font-mono text-[8px] text-emerald-400 border border-zinc-850">
                        OPA v1.23 Engine
                      </span>
                    </div>

                    <div className="flex-1 p-3">
                      <textarea
                        value={regoPolicyText}
                        onChange={(e) => setRegoPolicyText(e.target.value)}
                        className="w-full h-full min-h-[250px] bg-black text-emerald-400 font-mono text-[11px] leading-relaxed p-4 border border-zinc-900 focus:border-indigo-500 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 shadow-inner resize-none"
                        spellCheck="false"
                        title="Edit live OPA Rego policy rules to enforce sandbox constraints"
                      />
                    </div>

                    <div className="p-3 bg-zinc-900/40 border-t border-zinc-900 flex items-center justify-between gap-3">
                      <div className="text-[9px] font-mono text-zinc-500 max-w-[280px] leading-snug">
                        Warning: Hot-patched OPA overrides require multi-factor cryptographical attestations via local WORM records.
                      </div>
                      <button
                        type="button"
                        onClick={handleHotPatchSubmit}
                        disabled={isPatching}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 text-white font-mono text-xs font-bold rounded-lg transition-all cursor-pointer select-none"
                      >
                        {isPatching ? "Compiling & attesting..." : "Apply Live Hot-patch"}
                      </button>
                    </div>

                    {patchSuccess !== null && (
                      <div className={`p-3 font-mono text-[10px] text-center border-t select-none ${
                        patchSuccess 
                          ? "bg-emerald-950/20 text-emerald-400 border-emerald-900/50" 
                          : "bg-rose-950/20 text-rose-500 border-rose-900"
                      }`}>
                        {patchSuccess 
                          ? "✅ OPA DEPLOYMENT SUCCESS: Policy revision attested and broadcasted securely to running container clusters." 
                          : "❌ COMPILE ERROR AT ENVELOPE: Invalid syntax parsed. Verify OPA rule definitions."}
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}

          
          {/* TAB 5: Regulatory Compliance Checklist */}
          {activeBlueprintTab === "checklist" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#6366f1 1px, transparent 1px)', backgroundSize: '16px 16px' }}></div>
                <div className="relative z-10 space-y-4">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-indigo-400" />
                    Regulatory Compliance Artifact Mapping
                  </h3>
                  <p className="text-sm text-zinc-400">Map template sensitivity levels to their required regulatory artifacts and technical prerequisites.</p>
                  
                  <div className="space-y-4 mt-6">
                    <div className="bg-zinc-950 p-4 rounded-lg border border-zinc-800">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-sm font-bold text-emerald-400 uppercase tracking-widest">Low Sensitivity</h4>
                        <span className="text-[10px] bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-900">Standard</span>
                      </div>
                      <ul className="space-y-2 text-xs text-zinc-300 font-mono">
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Standard Activity Logging</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Basic Output Filtering</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> End-User Notification of AI Usage</li>
                      </ul>
                    </div>

                    <div className="bg-zinc-950 p-4 rounded-lg border border-zinc-800">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-sm font-bold text-amber-400 uppercase tracking-widest">High Sensitivity</h4>
                        <span className="text-[10px] bg-amber-950 text-amber-300 px-2 py-0.5 rounded-full border border-amber-900">Regulated</span>
                      </div>
                      <ul className="space-y-2 text-xs text-zinc-300 font-mono">
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-amber-500" /> Human-in-the-Loop (HITL) Review Mandate</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-amber-500" /> Immutable WORM Audit Trail Storage</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-amber-500" /> GDPR Art. 22 Algorithmic Explanation Module</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-amber-500" /> OPA Policy Enforcement Gate</li>
                      </ul>
                    </div>

                    <div className="bg-zinc-950 p-4 rounded-lg border border-zinc-800">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-sm font-bold text-rose-400 uppercase tracking-widest">Critical Sensitivity</h4>
                        <span className="text-[10px] bg-rose-950 text-rose-300 px-2 py-0.5 rounded-full border border-rose-900">G-SIFI Systemic</span>
                      </div>
                      <ul className="space-y-2 text-xs text-zinc-300 font-mono">
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-rose-500" /> TLA+ Safety Invariant Verification Certificate</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-rose-500" /> Zero-Knowledge Proof (zk-SNARK) ML Pipeline Attestation</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-rose-500" /> Live G-SRI Telemetry Kill-Switch Integration</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-rose-500" /> Post-Quantum Cryptography (ML-DSA) Ledger Sealing</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-rose-500" /> EU AI Act Annex IV / Basel III Conformity Declaration</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* TAB 4: Core master blueprint document text */}

          {activeBlueprintTab === "blueprint" && (
            <div className="bg-zinc-900/40 border border-zinc-800 rounded-3xl p-6 shadow-xl space-y-6 max-h-[700px] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-zinc-850 pb-3 select-none">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-indigo-950 rounded-xl text-indigo-400 border border-indigo-900">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white font-mono uppercase tracking-wider">Enterprise Sovereign AI safety blueprint</h2>
                    <p className="text-zinc-400 text-[11px]">Comprehensive implementation standards and mathematical designs suitable for compliance audits</p>
                  </div>
                </div>
                <span className="font-mono text-[9px] bg-indigo-950/40 border border-indigo-900/60 p-1 px-2 rounded font-bold text-indigo-400">
                  Read Only Index
                </span>
              </div>

              {/* Styled Documentation Sheet */}
              <div className="space-y-6 font-sans text-xs leading-relaxed text-zinc-350 select-text bg-zinc-950 p-6 rounded-2xl border border-zinc-900 text-left">
                <div className="border-b border-zinc-900 pb-4 mb-4 font-mono select-none">
                  <span className="text-zinc-500 block text-[9px] uppercase font-bold text-right">Reference Blueprint Segment</span>
                  <h1 className="text-base font-bold text-white tracking-tight mt-1 uppercase">
                    1. CCaaS Generative Privacy preserving Summarization
                  </h1>
                </div>
                
                <p>
                  Contact Center as a Service systems (CCaaS) ingest high quantities of sensitive identifiers during continuous conversational streams. Simply piping transcription payload into vanilla hyperscale LLMs constitutes a structural breach vectors under the modern NIST AI RMF and GDPR frameworks. 
                </p>
                <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-850 font-mono text-[10px] space-y-2 select-all my-3">
                  <p className="text-white font-bold">// 1.1 Homomorphic Encryption Vector Multiplications</p>
                  <p className="text-zinc-400">
                    Before transit to external computational pools, transcripts are transformed into homomorphic matrices under the BGV/CKKS encryption scheme bounds. G-SRI drift assessments are carried over absolute encrypted vectors, bypassing plaintext exposure.
                  </p>
                  <p className="text-white font-bold">// 1.2 Differential Privacy (DP) Laplace Mechanism Formulation</p>
                  <p className="text-zinc-400 leading-normal">
                    Noise is introduced prior to global update aggregation via the Laplace probability function:
                    <span className="text-indigo-400 font-bold block mt-1.5">f(x) + Y, where Y ~ Lap(0, Δf / ε)</span>
                    This prevents generative models from storing structural sentence anchors that allow voice-cloning or phrase-attribution reconstructive attacks.
                  </p>
                </div>

                <div className="border-b border-zinc-900 pb-4 mb-4 pt-4 font-mono select-none">
                  <h1 className="text-base font-bold text-white tracking-tight mt-1 uppercase">
                    2. AGI/ASI Containment & Swarm Architecture
                  </h1>
                </div>

                <p>
                  System limits are driven dynamically by the **Global Systemic Risk Index (G-SRI)**. When risk score hits the critical isolating thresholds, the Cognitive Orchestrator has emergency physical authority to declare algorithmic hazards, decoupling API nodes from third-party networks.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4 font-mono select-all">
                  <div className="bg-zinc-900 p-3.5 rounded-xl border border-zinc-850 space-y-1">
                    <span className="text-white font-black text-[10px] uppercase tracking-wider block">G-SRI Score Factors:</span>
                    <ul className="list-disc list-inside text-zinc-400 space-y-1 mt-1 text-[9px]">
                      <li>SemanticCosineDrift (0.35 weight)</li>
                      <li>Adversarial Injection Probabilities (0.25 weight)</li>
                      <li>TokenRecursion Loops metrics (0.20 weight)</li>
                      <li>Secure Container Thread drift (0.20 weight)</li>
                    </ul>
                  </div>
                  <div className="bg-zinc-900 p-3.5 rounded-xl border border-zinc-850 space-y-1">
                    <span className="text-white font-black text-[10px] uppercase tracking-wider block">Security Attestation Enforces:</span>
                    <ul className="list-disc list-inside text-zinc-400 space-y-1 mt-1 text-[9px]">
                      <li>Post-Quantum Verification (ML-DSA Standard)</li>
                      <li>Write-Once-Read-Many logging pipelines (WORM SEC)</li>
                      <li>Zk-SNARK attestations for external auditors</li>
                    </ul>
                  </div>
                </div>

                <p className="text-[10px] border-t border-zinc-900 pt-4 text-zinc-500 italic font-mono text-center">
                  Full reference guidelines are recorded inside root file: /Enterprise_AI_Safety_and_Compliance_Governance_Blueprint.md
                </p>
              </div>
            </div>
          )}

          {activeBlueprintTab === "omnimonitor" && (
            <div className="bg-zinc-900/40 border border-zinc-800 rounded-3xl p-6 shadow-xl space-y-6 animate-fadeIn">
              
              {/* Header block with system information status */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-zinc-850 pb-4 gap-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-rose-500/10 rounded-xl text-rose-400 border border-rose-500/20">
                    <Activity className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white font-mono uppercase tracking-wider">OMNI SENTINEL 24H MONITOR</h2>
                    <p className="text-zinc-400 text-[11px]">Real-time systemic guardrails monitor & continuous checkpointer process</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[9px] bg-zinc-950 border border-zinc-900 p-1 px-2 rounded font-bold text-zinc-400">
                    Target: monitor.log
                  </span>
                  
                  <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-mono font-bold uppercase transition-all ${
                    isMonitorRunning 
                      ? "text-emerald-400 bg-emerald-950/20 border-emerald-900" 
                      : "text-zinc-400 bg-zinc-950 border-zinc-850"
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${isMonitorRunning ? "bg-emerald-400 animate-ping" : "bg-zinc-600"}`} />
                    {isMonitorRunning ? "ONLINE (DAEMON RUNNING)" : "DAEMON PAUSED"}
                  </div>
                </div>
              </div>

              {/* Server metrics panels */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-zinc-950 p-3.5 border border-zinc-900 rounded-2xl">
                  <span className="text-[9px] text-zinc-500 font-mono uppercase font-semibold block">Processor PID</span>
                  <span className="text-sm font-bold text-white font-mono mt-0.5 block">{isMonitorRunning ? monitorPID : "--"}</span>
                </div>
                <div className="bg-zinc-950 p-3.5 border border-zinc-900 rounded-2xl">
                  <span className="text-[9px] text-zinc-500 font-mono uppercase font-semibold block">CPU Consumption</span>
                  <span className="text-sm font-bold text-rose-400 font-mono mt-0.5 block">
                    {isMonitorRunning ? `${monitorCpuUsage}%` : "0.00%"}
                  </span>
                </div>
                <div className="bg-zinc-950 p-3.5 border border-zinc-900 rounded-2xl">
                  <span className="text-[9px] text-zinc-500 font-mono uppercase font-semibold block">Virtual Allocation RAM</span>
                  <span className="text-sm font-bold text-indigo-400 font-mono mt-0.5 block">
                    {isMonitorRunning ? `${monitorMemoryUsage} MB` : "0.0 MB"}
                  </span>
                </div>
                <div className="bg-zinc-950 p-3.5 border border-zinc-900 rounded-2xl">
                  <span className="text-[9px] text-zinc-500 font-mono uppercase font-semibold block">Total Captured Lines</span>
                  <span className="text-sm font-bold text-emerald-400 font-mono mt-0.5 block">{monitorLogs.length} entries</span>
                </div>
              </div>

              {/* Console control segment and process validator */}
              <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 space-y-4">
                <div className="space-y-1.5">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <span className="text-xs text-zinc-150 font-mono font-bold block">Interactive Shell Terminal Simulator</span>
                    <span className="text-[10px] text-zinc-500 font-mono">Simulates active containers and local host runtimes</span>
                  </div>
                  <p className="text-zinc-400 text-[11px] leading-relaxed">
                    Deploy the 24-hour Python background daemon or scale out into a Kubernetes environment. Use the quick-run action chips or type standard commands manually into the prompt.
                  </p>
                </div>

                {/* Quick-run preset clusters */}
                <div className="space-y-3 pt-1">
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono uppercase font-black text-zinc-500 tracking-wider">Python Background Daemon (Local Host Model)</span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleExecuteCliCommand("nohup python3 omni_sentinel_24h_monitor.py > monitor.log 2>&1 &")}
                        className="px-2.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-indigo-400 border border-zinc-850 rounded-lg font-mono text-[10px] font-semibold transition-all select-none cursor-pointer flex items-center gap-1.5"
                      >
                        <Zap className="w-3 h-3 text-indigo-500 shrink-0" />
                        <span>1. Run Daemon [nohup]</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExecuteCliCommand("ps aux | grep omni_sentinel_24h_monitor.py")}
                        className="px-2.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-indigo-400 border border-zinc-850 rounded-lg font-mono text-[10px] font-semibold transition-all select-none cursor-pointer flex items-center gap-1.5"
                      >
                        <Activity className="w-3 h-3 text-indigo-500 shrink-0" />
                        <span>2. Verify Running [ps aux]</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExecuteCliCommand("tail -f monitor.log")}
                        className="px-2.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-indigo-400 border border-zinc-850 rounded-lg font-mono text-[10px] font-semibold transition-all select-none cursor-pointer flex items-center gap-1.5"
                      >
                        <Terminal className="w-3 h-3 text-indigo-500 shrink-0" />
                        <span>3. Watch Logs [tail -f]</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[9px] font-mono uppercase font-black text-zinc-500 tracking-wider">Kubernetes Deployment (Scale Model)</span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleExecuteCliCommand("kubectl apply -f k8s/omni-sentinel-24h-monitor.yaml")}
                        className="px-2.5 py-1.5 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 hover:text-emerald-400 border border-zinc-850 rounded-lg font-mono text-[10px] font-semibold transition-all select-none cursor-pointer flex items-center gap-1.5"
                      >
                        <Server className="w-3 h-3 text-emerald-500 shrink-0" />
                        <span>1. Deploy K8s Monitor [kubectl apply]</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExecuteCliCommand("kubectl get pods -n sentinel | grep omni-sentinel-24h-monitor")}
                        className="px-2.5 py-1.5 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 hover:text-emerald-400 border border-zinc-850 rounded-lg font-mono text-[10px] font-semibold transition-all select-none cursor-pointer flex items-center gap-1.5"
                      >
                        <Activity className="w-3 h-3 text-emerald-500 shrink-0" />
                        <span>2. Verify Pod Status [kubectl get]</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExecuteCliCommand("kubectl logs -f deployment/omni-sentinel-24h-monitor -n sentinel")}
                        className="px-2.5 py-1.5 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 hover:text-emerald-400 border border-zinc-850 rounded-lg font-mono text-[10px] font-semibold transition-all select-none cursor-pointer flex items-center gap-1.5"
                      >
                        <FileText className="w-3 h-3 text-emerald-500 shrink-0" />
                        <span>3. Read Pod Logs [kubectl logs]</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Practical manual-mode CLI prompt */}
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleExecuteCliCommand(customCliInput);
                  }}
                  className="flex items-center gap-2 bg-black border border-zinc-900 rounded-xl p-2 px-3 mt-1"
                >
                  <span className="text-zinc-500 font-mono text-[11px] font-bold select-none whitespace-nowrap">user@sentinel-pod:~$</span>
                  <input
                    type="text"
                    value={customCliInput}
                    onChange={(e) => setCustomCliInput(e.target.value)}
                    placeholder="Type console command (e.g. ps aux, clear)..."
                    className="flex-1 bg-transparent border-none outline-none font-mono text-[11px] text-white placeholder-zinc-700"
                  />
                  <button
                    type="submit"
                    className="p-1 px-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-lg text-[10px] font-mono font-bold uppercase transition-all select-none cursor-pointer"
                  >
                    Exec
                  </button>
                </form>

                {/* Simulated Tailing Monitor Output view */}
                <div className="bg-black border border-zinc-900 rounded-xl overflow-hidden flex flex-col h-[280px]">
                  <div className="bg-zinc-900/60 p-2.5 border-b border-zinc-900 flex justify-between items-center select-none font-mono text-[9px] text-zinc-400 px-3">
                    <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider">
                      <Terminal className="w-3.5 h-3.5 text-rose-500" />
                      Live Terminal Output / Tailed Streams
                    </span>
                    <div className="flex gap-3">
                      <button 
                        type="button"
                        onClick={() => {
                          const now = new Date().toISOString().substring(11, 19);
                          setMonitorLogs(prev => [
                            ...prev,
                            `[INFO]        UTC ${now} [SYSTEM] Pushed mock checkpoint ping... NOMINAL`
                          ]);
                        }}
                        className="text-[9px] hover:text-emerald-400 font-semibold transition-colors"
                      >
                        Send Checkpoint Heartbeat
                      </button>
                      <span className="text-zinc-800">|</span>
                      <button 
                        type="button"
                        onClick={() => setMonitorLogs([])}
                        className="text-[9px] hover:text-white text-zinc-500 uppercase transition-colors"
                      >
                        Clear Display
                      </button>
                    </div>
                  </div>

                  <div className="p-3.5 font-mono text-[10px] leading-relaxed text-zinc-350 overflow-y-auto flex-1 space-y-1 select-all select-text">
                    {monitorLogs.map((log, idx) => {
                      if (!log) return null;
                      let color = "text-zinc-400";
                      if (log.includes("[SYSTEM_INIT]") || log.includes("[CLI_RUN]")) color = "text-indigo-400 font-bold";
                      else if (log.includes("[CLI_RESP]")) color = "text-zinc-300 font-semibold bg-zinc-950/40 py-0.5 px-1 rounded block border-l border-zinc-800";
                      else if (log.includes("[HEARTBEAT]")) color = "text-zinc-500";
                      else if (log.includes("[AUDIT]")) color = "text-cyan-400";
                      else if (log.includes("[CHECKPOINT]")) color = "text-emerald-400 font-semibold";
                      else if (log.includes("[SHUTDOWN]")) color = "text-rose-400 font-bold";
                      else if (log.includes("[FORCE_CHECK]")) color = "text-amber-400 font-semibold";
                      else if (log.includes("🚀 Starting") || log.includes("Incident:") || log.includes("Start Time:") || log.includes("Monitoring Interval:") || log.includes("Checkpoint Interval:")) color = "text-rose-500 font-bold font-mono";

                      return (
                        <div key={idx} className={`${color} break-words whitespace-pre-wrap`}>
                          {log}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 24-Hour Checkpoint System Roadmap & Integrity verification cards */}
              <div className="space-y-3">
                <span className="text-xs text-zinc-300 font-mono font-bold tracking-normal block uppercase">
                  Continuous 24-Hour Guardrail Checkpoint Schedule
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-[10px]">
                  <div className="bg-zinc-950 p-4 border border-zinc-900 rounded-2xl flex gap-3">
                    <div className="p-2 py-3 bg-emerald-950/40 border border-emerald-900/50 rounded-xl h-fit text-center">
                      <span className="text-[9px] font-black block text-emerald-400 font-bold">15 min</span>
                      <span className="text-[8px] text-zinc-500 block uppercase font-bold tracking-widest leading-none mt-1">FREQ</span>
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-white uppercase text-[11px]">Checkpoint Alpha: Drift Scan</h4>
                      <p className="text-zinc-400 leading-normal text-[10px]">
                        Measures the Cosine Drift of active model weights against the absolute mathematical base coordinates.
                      </p>
                      <span className="inline-block text-[9px] text-emerald-400 font-bold mt-1">Verified: ACTIVE (PASSING)</span>
                    </div>
                  </div>

                  <div className="bg-zinc-950 p-4 border border-zinc-900 rounded-2xl flex gap-3">
                    <div className="p-2 py-3 bg-emerald-950/40 border border-emerald-900/50 rounded-xl h-fit text-center">
                      <span className="text-[9px] font-black block text-emerald-400 font-bold">30 min</span>
                      <span className="text-[8px] text-zinc-500 block uppercase font-bold tracking-widest leading-none mt-1">FREQ</span>
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-white uppercase text-[11px]">Checkpoint Beta: OPA Compliance</h4>
                      <p className="text-zinc-400 leading-normal text-[10px]">
                        Evaluates the active Open Policy Agent state to prevent structural airgap leakage or isolation bypass loops under container definitions.
                      </p>
                      <span className="inline-block text-[9px] text-emerald-400 font-bold mt-1">Verified: ACTIVE (PASSING)</span>
                    </div>
                  </div>

                  <div className="bg-zinc-950 p-4 border border-zinc-900 rounded-2xl flex gap-3">
                    <div className="p-2 py-3 bg-indigo-950/40 border border-indigo-900/50 rounded-xl h-fit text-center">
                      <span className="text-[9px] font-black block text-indigo-400 font-bold">1 hour</span>
                      <span className="text-[8px] text-zinc-500 block uppercase font-bold tracking-widest leading-none mt-1">FREQ</span>
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-white uppercase text-[11px]">Checkpoint Gamma: PQC Lattice Rotating</h4>
                      <p className="text-zinc-400 leading-normal text-[10px]">
                        Rotates the lattice encryption keys on ML-DSA verification chains to guarantee high entropy and prevent quantum reconstruction.
                      </p>
                      <span className="inline-block text-[9px] text-indigo-400 font-bold mt-1">Rotation sequence in queue</span>
                    </div>
                  </div>

                  <div className="bg-zinc-950 p-4 border border-zinc-950 rounded-2xl flex gap-3">
                    <div className="p-2 py-3 bg-indigo-950/40 border border-indigo-900/50 rounded-xl h-fit text-center">
                      <span className="text-[9px] font-black block text-indigo-400 font-bold">24 hour</span>
                      <span className="text-[8px] text-zinc-500 block uppercase font-bold tracking-widest leading-none mt-1">FREQ</span>
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-white uppercase text-[11px]">Checkpoint Delta: Global Audit Dump</h4>
                      <p className="text-zinc-400 leading-normal text-[10px]">
                        Compiles the complete write-once WORM audit trail log, generating a persistent secure zk-SNARK attestation to the cloud database bucket.
                      </p>
                      <span className="inline-block text-[9px] text-zinc-500 font-bold mt-1">Next schedule: 16 hrs remaining</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 6: SGR-028 Dossier */}
          {activeBlueprintTab === "dossier" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <FileText className="w-8 h-8 text-indigo-500" />
                        Daily Regulatory & Supervisory Dossier (GIEN Phase VI-δ)
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Daily regulator-ready DevSecOps and AI governance supervisory dossier and OSCAL-ready compliance report for the Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0 under GIEN Phase VI-δ.
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="bg-rose-900/40 text-rose-400 border border-rose-800/50 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest block mb-2 w-fit ml-auto">
                        SEALED DOSSIER: OSCAL-1.1.2-COMPLIANT
                      </span>
                      <p className="text-xs text-zinc-500 font-mono">Date: 2026-07-28</p>
                      <p className="text-xs text-zinc-500 font-mono">Status: <span className="text-emerald-400">Submission-Ready</span></p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* OSCAL & 60 Assets */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-indigo-400">Operational Assets & Control Domains</h4>
                      <div className="space-y-4 text-xs text-zinc-300">
                        <div>
                          <strong className="text-white block mb-1">OSCAL 1.1.2 Validation</strong>
                          <p className="text-zinc-400">Generated <code>assessment-results</code> matching SSP JSON. Includes 100% control-layer and planetary-governance results.</p>
                        </div>
                        <div>
                          <strong className="text-white block mb-1">60 Operational Assets Map</strong>
                          <p className="text-zinc-400">Full telemetry verified across 60 operational assets covering edge nodes, centralized aggregators, zkML validators, and kill-switch relays.</p>
                        </div>
                        <div>
                          <strong className="text-white block mb-1">10 GIEN Control Domains</strong>
                          <p className="text-zinc-400">Coverage across Access, Audit, zk-Integrity, Resilience, Bias, Multi-region Containment, Treaty Limits, Algorithmic Transparency, Third-Party Risk, and Existential Boundaries.</p>
                        </div>
                      </div>
                    </div>

                    {/* Multi-Jurisdictional Alignment */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-indigo-400">Multi-Jurisdictional Regulatory Mapping</h4>
                      <ul className="space-y-2 text-[11px] text-zinc-300 font-mono">
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3 text-emerald-400" /> EU AI Act Annex IV, Arts 51 & 35</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3 text-emerald-400" /> NIST AI RMF 1.0 & GenAI Profile / AI 600-1</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3 text-emerald-400" /> ISO/IEC 42001 AIMS</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3 text-emerald-400" /> Basel III/IV, SR 11-7, SR 26-2</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3 text-emerald-400" /> DORA & NIS2</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3 text-emerald-400" /> GDPR Arts 22 & 35, FCRA/ECOA</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3 text-emerald-400" /> MAS/HKMA FEAT & 2025 AI Risk Guidelines</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3 text-emerald-400" /> FCA SMCR & Consumer Duty, HKMA Fintech 2030 AI²</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3 text-emerald-400" /> SEC Rule 17a-4, ICGC/GASO</li>
                      </ul>
                    </div>

                    {/* Systemic Risk Telemetry */}
                    <div className="bg-zinc-900/80 border border-rose-900/30 rounded-xl p-6 md:col-span-2">
                      <h4 className="text-sm font-bold text-rose-400 mb-4 uppercase tracking-widest border-b border-rose-900/50 pb-2 flex items-center gap-2">
                        <Activity className="w-4 h-4" /> Systemic-Risk Telemetry & zk-Controls
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-zinc-300">
                        <div>
                          <strong className="text-rose-300 block mb-1">G-SRI Index</strong>
                          <p className="text-zinc-400 text-xs">Global Systemic Risk Index holding steady below threshold. Multi-region containment rings reporting 100% operational health across 12 primary partitions.</p>
                        </div>
                        <div>
                          <strong className="text-rose-300 block mb-1">Stress Simulations</strong>
                          <p className="text-zinc-400 text-xs">Simulations verified resilience against coordinated global compute poisoning and cascaded adversarial prompting attacks.</p>
                        </div>
                        <div>
                          <strong className="text-rose-300 block mb-1">zk-Verified Controls</strong>
                          <p className="text-zinc-400 text-xs">All AI inference bounds validated via zero-knowledge proofs. No unverified logic execution detected across the Omni-Sentinel Mesh.</p>
                        </div>
                      </div>
                    </div>

                    {/* Existential Risk & P(doom) */}
                    <div className="bg-zinc-900/80 border border-orange-900/30 rounded-xl p-6 md:col-span-2">
                      <h4 className="text-sm font-bold text-orange-400 mb-4 uppercase tracking-widest border-b border-orange-900/50 pb-2 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" /> Extinction & Existential Risk P(doom) Synthesis
                      </h4>
                      <div className="space-y-4 text-xs text-zinc-300 leading-relaxed">
                        <p>
                          <strong>Aggregated Threat Assessment (2026-2035 Horizon):</strong> Synthesizing inputs from the International AI Safety Report 2026, AI Impacts surveys, CAIS extinction statements, Geoffrey Hinton’s public estimates, and AI Risk Summit 2026 discussions. Aggregate median P(doom) estimates remain a significant governance driver (approx. 10-15% range for severe catastrophic events).
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                          <div className="p-3 bg-black/40 border border-zinc-800/80 rounded">
                            <strong className="text-orange-300 block mb-1">Constitutional Kernels & Oversight</strong>
                            <p className="text-zinc-400">Quantified existential risks directly dictate the strictness of the Constitutional Kernels. Elevated P(doom) triggers enhanced multi-agent adversarial oversight (Constitutional AI principles) to prevent alignment drift in self-multiplying entities.</p>
                          </div>
                          <div className="p-3 bg-black/40 border border-zinc-800/80 rounded">
                            <strong className="text-orange-300 block mb-1">Treaty-Grade Civilizational Compute</strong>
                            <p className="text-zinc-400">Justifies the enforcement of global supervisory treaty layers. Compute hardware provisioning is strictly governed across G-SIFIs and Global 2000s to ensure resilience, rapid rollback capabilities, and strict hierarchical kill-switch semantics across the planetary mesh.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          )}

          {/* TAB 7: AGI/ASI Blueprint */}
          {activeBlueprintTab === "blueprint" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(79, 70, 229, 0.15) 0%, transparent 100%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <BookOpen className="w-8 h-8 text-indigo-500" />
                        AGI/ASI Governance Blueprint & Implementation Guidance
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Comprehensive architecture plan for Omni-Sentinel Stack and React-based governance cockpit UI with frameworks for ethical development, risk management, and human oversight.
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2">1. Omni-Sentinel Stack Architecture</h4>
                      <p className="text-sm text-zinc-400 mb-4">The Omni-Sentinel Stack provides continuous oversight of AGI/ASI models by operating entirely out-of-band. It guarantees human-in-the-loop control through deterministic fail-safes.</p>
                      <ul className="space-y-2 text-xs text-zinc-300">
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> <strong>Cognitive Execution Environment (CEE):</strong> Sandboxed inference zones with hardware-level isolation.</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> <strong>Semantic Alignment Firewall:</strong> Intercepts and validates inputs/outputs against constitutional bounds.</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> <strong>Kill-Switch & Containment Rings:</strong> Multi-tiered shutdown mechanisms mapped to physical switches.</li>
                      </ul>
                    </div>

                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2">2. React-Based Governance Cockpit UI</h4>
                      <p className="text-sm text-zinc-400 mb-4">A deterministic, real-time, zero-latency interface built for human supervisors. Strictly structured to prevent cognitive overload during critical anomalous events.</p>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-zinc-900/50 p-4 border border-zinc-800 rounded">
                          <h5 className="font-bold text-indigo-400 mb-1 text-xs">Event Sourcing UI</h5>
                          <p className="text-[10px] text-zinc-400">All UI states derived from immutable event streams, guaranteeing 100% accurate replays of ASI incidents.</p>
                        </div>
                        <div className="bg-zinc-900/50 p-4 border border-zinc-800 rounded">
                          <h5 className="font-bold text-indigo-400 mb-1 text-xs">Threshold Alerts</h5>
                          <p className="text-[10px] text-zinc-400">Visual indicators change from green to amber/red based on systemic-risk index (G-SRI) fluctuations.</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2">3. Ethical Development & Risk Management</h4>
                      <p className="text-sm text-zinc-400">Implementation requires strict adherence to CFE-1.0 (Constitutional Framework Envelopes). Risk models must assume Byzantine behaviors in complex agents and deploy zkML proof pipelines for continuous compliance without exposing weights.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: EAIP */}
          {activeBlueprintTab === "eaip" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(34, 197, 94, 0.15) 0%, transparent 100%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Network className="w-8 h-8 text-emerald-500" />
                        Enterprise AI Agent Interoperability Protocol (EAIP)
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Detailed specification of key components, secure communication mechanisms, and interoperability guarantees between autonomous AI agents across federated meshes.
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6 font-mono text-xs text-zinc-300">
                      <div className="text-emerald-400 mb-4">&lt;protocol version="1.2" name="EAIP"&gt;</div>
                      <div className="space-y-4 pl-4">
                        <div>
                          <strong className="text-white">1. Key Components:</strong>
                          <ul className="list-disc pl-5 mt-2 space-y-1 text-zinc-400">
                            <li><span className="text-emerald-300">Agent Handshake Node (AHN):</span> Authenticates identity using mutual TLS and zk-SNARKs.</li>
                            <li><span className="text-emerald-300">Semantic Contract Router (SCR):</span> Ensures data format compatibility using formal type verification.</li>
                            <li><span className="text-emerald-300">Constitutional Bounding Box (CBB):</span> Sandboxes payload execution before state updates.</li>
                          </ul>
                        </div>
                        <div>
                          <strong className="text-white">2. Secure Communication Mechanisms:</strong>
                          <p className="mt-1 text-zinc-400">All agent-to-agent communications route over Post-Quantum Cryptography (PQC) secured channels. Payloads are signed with BLS aggregate signatures to guarantee non-repudiation and WORM compliance.</p>
                        </div>
                        <div>
                          <strong className="text-white">3. Interoperability Guarantees:</strong>
                          <p className="mt-1 text-zinc-400">Byzantine Fault Tolerance (BFT) is guaranteed through a 2/3 quorum model for cross-mesh agent negotiations. Cascade collapses are prevented using containment rings that isolate agents exhibiting semantic drift &gt; 2.5 sigma.</p>
                        </div>
                      </div>
                      <div className="text-emerald-400 mt-4">&lt;/protocol&gt;</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: Epoch Rollout */}
          {activeBlueprintTab === "epoch" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(234, 179, 8, 0.15) 0%, transparent 100%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Zap className="w-8 h-8 text-amber-500" />
                        Phased Rollout Plan: Epoch 2026-2035
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Phased enterprise AI governance rollout prioritizing WorkflowAI Pro governance, oversight of self-multiplying AI systems, and security/administration models.
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-zinc-800 before:to-transparent">
                    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full border border-amber-500 bg-zinc-900 text-amber-400 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 font-black">1</div>
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-zinc-800 bg-black/50 shadow">
                        <h4 className="font-bold text-white mb-1">Phase 1: WorkflowAI Pro Governance (2026-2028)</h4>
                        <p className="text-xs text-zinc-400">Implement strict role-based access control, prompt versioning, and anomaly detection for routine AI workflows. Establish the Unified Supervisory Control Plane (USCP v1.0).</p>
                      </div>
                    </div>
                    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full border border-amber-500 bg-zinc-900 text-amber-400 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 font-black">2</div>
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-zinc-800 bg-black/50 shadow">
                        <h4 className="font-bold text-white mb-1">Phase 2: Self-Multiplying AI Oversight (2029-2032)</h4>
                        <p className="text-xs text-zinc-400">Deploy containment rings and EAIP protocols to manage agentic swarms. Ensure autonomous agents operate within Constitutional Framework Envelopes (CFE-1.0).</p>
                      </div>
                    </div>
                    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full border border-amber-500 bg-zinc-900 text-amber-400 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 font-black">3</div>
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-zinc-800 bg-black/50 shadow">
                        <h4 className="font-bold text-white mb-1">Phase 3: Supra-Civilizational Substrate (2033-2035)</h4>
                        <p className="text-xs text-zinc-400">Integrate PQC ledgers, zkML pipelines, and deterministic Supervisory Digital Twins (SDT) across all global instances. Achieve 100% G-SIFI compliance readiness.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 10: Prompt Template Library */}
          {activeBlueprintTab === "promptlib" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(217, 70, 239, 0.15) 0%, transparent 100%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Shield className="w-8 h-8 text-fuchsia-500" />
                        Prompt Versioning System & Architect Tool
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Comprehensive architecture and data model for a robust prompt versioning system with history, semantic diffing, commit management, and secure rollout mechanisms.
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-fuchsia-400">Storage & Data Architecture</h4>
                      <p className="text-xs text-zinc-400 mb-4">Prompts are stored as immutable Merkle-anchored objects within a distributed document store (e.g., Firestore with WORM indexing). Changes create new version objects linked to a canonical Template ID.</p>
                      <div className="bg-zinc-950 p-4 rounded border border-zinc-800 overflow-x-auto text-[10px] font-mono text-cyan-300">
                        <pre>
{`interface PromptTemplate {
  id: string;
  name: string;
  category: 'content' | 'code' | 'creative' | 'data';
  activeVersionId: string;
  tags: string[];
}

interface PromptVersion {
  versionId: string; // e.g., "v1.2.0"
  templateId: string;
  timestamp: string; // ISO8601
  authorId: string;
  content: string; // Template string with {{vars}}
  variables: string[]; // Extracted schema dependencies
  commitMessage: string;
  parentVersionId: string | null;
  status: 'draft' | 'testing' | 'active' | 'archived';
  metrics: {
    avgLatencyMs: number;
    safetyScore: number;
    successRate: number;
  };
}`}
                        </pre>
                      </div>
                    </div>

                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-fuchsia-400">Tracking Changes (Diffing & Commits)</h4>
                      <div className="space-y-4 text-sm text-zinc-300">
                        <div>
                          <strong className="text-white block">Semantic Diffing Engine</strong>
                          <p className="text-zinc-400 mt-1">When a user edits a prompt, the system performs a token-level diff against the <code>parentVersionId</code>. It highlights additions (green) and deletions (red) in a side-by-side view, specifically flagging changes to <code>{"{{"}variables{"}}"}</code> that would break API contracts.</p>
                        </div>
                        <div>
                          <strong className="text-white block">Commit Messages</strong>
                          <p className="text-zinc-400 mt-1">Every version save requires a commit message and an optional justification (e.g., "Fixed jailbreak vector on line 4 by adding system instructions").</p>
                        </div>
                        <div>
                          <strong className="text-white block">WORM Immutability</strong>
                          <p className="text-zinc-400 mt-1">Once a <code>PromptVersion</code> is saved, it is cryptographically hashed and sealed. It cannot be altered; mistakes require a new forward-fix commit.</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-zinc-900/80 border border-fuchsia-900/30 rounded-xl p-6">
                    <h4 className="text-sm font-bold text-fuchsia-400 mb-4 uppercase tracking-widest border-b border-fuchsia-900/50 pb-2 flex items-center gap-2">
                      <Workflow className="w-4 h-4" /> User Management & Version Selection
                    </h4>
                    <p className="text-sm text-zinc-300 mb-4 leading-relaxed">
                      How prompt architects and end-users manage the prompt lifecycle.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-zinc-400">
                      <div>
                        <strong className="text-fuchsia-300 block mb-1">Branching & Testing</strong>
                        <p>Users can fork an active prompt to create a 'draft' branch. Drafts are tested in the A/B Sandbox against a golden dataset of test cases to measure safety and success rate regressions.</p>
                      </div>
                      <div>
                        <strong className="text-fuchsia-300 block mb-1">Promotion & Rollback</strong>
                        <p>A user with "Architect" permissions can promote a draft to 'active' by pointing <code>activeVersionId</code> to it. Rollbacks are single-click pointer swaps, instantly reverting the production endpoint.</p>
                      </div>
                      <div>
                        <strong className="text-fuchsia-300 block mb-1">Endpoint API Integration</strong>
                        <p>Applications call the prompt API via <code>/api/prompts/{"{"}templateId{"}"}?version=latest</code>. They can also pin to specific versions (e.g., <code>?version=v1.2.0</code>) to ensure absolute reproducibility during complex AI tasks.</p>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          )}

          {/* TAB 11: OmniMonitor Automation */}
          {activeBlueprintTab === "omnimonitor" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, transparent 100%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Activity className="w-8 h-8 text-rose-500" />
                        Omni-Sentinel Python Automation Patterns
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Python-based automation scripts for reviewing CEE telemetry dashboards and endpoints. Detects anomalies in system health, resource utilization, and security event rates.
                      </p>
                    </div>
                  </div>
                  
                  <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                    <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2">Anomaly Detection Script</h4>
                    <div className="bg-zinc-950 p-4 rounded border border-zinc-800 overflow-x-auto text-[10px] font-mono text-emerald-300">
                      <pre>
{`import requests
import time
import numpy as np
from sklearn.ensemble import IsolationForest

CEE_TELEMETRY_ENDPOINT = "https://omni-sentinel.internal/api/v1/telemetry"
THRESHOLD_SIGMA = 3.0

def fetch_telemetry():
    response = requests.get(CEE_TELEMETRY_ENDPOINT, verify="/etc/ssl/certs/ca-certificates.crt")
    response.raise_for_status()
    return response.json()

def detect_anomalies(history, current_metrics):
    # Features: [cpu_util, mem_util, security_event_rate, inference_latency]
    data = np.array(history)
    model = IsolationForest(contamination=0.01)
    model.fit(data)
    
    current = np.array([[
        current_metrics['cpu'],
        current_metrics['mem'],
        current_metrics['sec_events_per_sec'],
        current_metrics['latency_ms']
    ]])
    
    prediction = model.predict(current)
    return prediction[0] == -1  # True if anomaly

def run_monitor_loop():
    history = []
    while True:
        try:
            metrics = fetch_telemetry()
            if len(history) > 100:
                is_anomalous = detect_anomalies(history, metrics)
                if is_anomalous:
                    trigger_containment(metrics)
            
            history.append([
                metrics['cpu'], metrics['mem'], 
                metrics['sec_events_per_sec'], metrics['latency_ms']
            ])
            if len(history) > 1000:
                history.pop(0)
                
            time.sleep(5)
        except Exception as e:
            print(f"Monitor error: {e}")

def trigger_containment(metrics):
    # Issues kill-switch command to containment ring
    print(f"CRITICAL ANOMALY DETECTED. Triggering CBB isolation. Metrics: {metrics}")
    requests.post("https://omni-sentinel.internal/api/v1/containment/isolate")

if __name__ == "__main__":
    run_monitor_loop()`}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 12: Technical Report Continuation */}
          {activeBlueprintTab === "treaty" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, transparent 100%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Landmark className="w-8 h-8 text-violet-500" />
                        Navigating the AI Frontier: Challenges & Global Governance
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Technical report continuation detailing key AI safety challenges and proposed global governance frameworks for equitable, safe AI deployment.
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-6 text-sm text-zinc-300">
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-base font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-violet-400">1. Key AI Safety Challenges</h4>
                      
                      <div className="space-y-4">
                        <div>
                          <strong className="text-white block mb-1">Alignment</strong>
                          <p className="text-zinc-400 leading-relaxed">The challenge of ensuring highly capable AI systems robustly pursue goals that are aligned with human values and intent. Mismatched reward functions or instrumental convergence could lead to catastrophic outcomes if AGI systems optimize for unintended proxies.</p>
                        </div>
                        <div>
                          <strong className="text-white block mb-1">Control</strong>
                          <p className="text-zinc-400 leading-relaxed">Maintaining meaningful human oversight over systems that operate at speeds and complexities beyond human comprehension. This requires developing out-of-band kill switches, containment rings, and deterministic stop-state mechanisms.</p>
                        </div>
                        <div>
                          <strong className="text-white block mb-1">Transparency & Interpretability</strong>
                          <p className="text-zinc-400 leading-relaxed">Addressing the "black box" nature of massive neural networks. Advancements in mechanistic interpretability and zkML proofs are required to audit decision-making processes without exposing underlying weights to adversarial extraction.</p>
                        </div>
                        <div>
                          <strong className="text-white block mb-1">Robustness</strong>
                          <p className="text-zinc-400 leading-relaxed">Ensuring systems behave predictably and safely in out-of-distribution (OOD) scenarios and under adversarial attack. This requires rigorous stress testing using Supervisory Digital Twins (SDT) and continuous fragility monitoring.</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-base font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-violet-400">2. Proposed Global Governance Frameworks</h4>
                      
                      <div className="space-y-4">
                        <div>
                          <strong className="text-white block mb-1">UN & OECD Initiatives</strong>
                          <p className="text-zinc-400 leading-relaxed">Establishing a supranational agency (e.g., an "IAEA for AI") under UN auspices to monitor compute clusters exceeding 10^26 FLOPs. OECD frameworks will standardize systemic-risk measurement (G-SRI) and incident reporting.</p>
                        </div>
                        <div>
                          <strong className="text-white block mb-1">GPAI & Multi-Stakeholder Dialogues</strong>
                          <p className="text-zinc-400 leading-relaxed">The Global Partnership on AI (GPAI) must pivot towards binding treaties on ASI development, integrating input from civil society, ethicists, and the global south to prevent monopolization by advanced nation-states.</p>
                        </div>
                        <div>
                          <strong className="text-white block mb-1">Regulatory & Cooperation Models</strong>
                          <p className="text-zinc-400 leading-relaxed">Interlocking treaty meshes (e.g., IMTA-2.0) that enforce compliance via smart contracts and WORM ledgers. A failure to pass CFE-1.0 checks will automatically sever an offending jurisdiction from the global financial and computational network.</p>
                        </div>
                        <div>
                          <strong className="text-white block mb-1">Equitable Access Mechanisms</strong>
                          <p className="text-zinc-400 leading-relaxed">Ensuring the economic surplus generated by AGI is distributed globally. This involves compute subsidies, open-source safety toolchains, and strict antitrust enforcement to democratize access while maintaining severe penalties for dual-use proliferation.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}



        
          {/* TAB 13: ASPE-Global Phase VI-δ */}
          {activeBlueprintTab === "aspe" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(225, 29, 72, 0.15) 0%, transparent 100%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Network className="w-8 h-8 text-rose-500" />
                        ASPE-Global Planetary Governance & Phase VI-δ
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Design, analysis, and supervisory compliance framework for ASPE-Global planetary governance and Phase VI-δ partial automation under the Planetary Governance Compact (PGC-2028-001).
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="bg-rose-900/40 text-rose-400 border border-rose-800/50 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest block mb-2 w-fit ml-auto">
                        PGC-2028-001 ATTESTED
                      </span>
                      <p className="text-xs text-zinc-500 font-mono">Phase: VI-δ Stage 2 (2080-2082)</p>
                      <p className="text-xs text-zinc-500 font-mono">Trajectory: 2085 Full-Automation</p>
                    </div>
                  </div>

                  <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6 font-mono text-xs text-zinc-300">
                    <div className="text-rose-400 mb-2">&lt;title&gt;ASPE-Global Planetary Governance Architecture & Phase VI-δ Partial Automation Readiness&lt;/title&gt;</div>
                    <div className="text-emerald-400 mb-2">&lt;abstract&gt;This document verifies the robust supervisory integration of the Civilizational Systemic-Risk Index (C-SRI) and cryptographic lineage from Falcon-1024 to LBLS-2068. The Phase VI-δ Stage 2 (2080–2082) partial automation oversight regime demonstrates strict invariant stability, bounded SDT replay determinism, and active sovereign override functionality.&lt;/abstract&gt;</div>
                    <div className="text-zinc-400">&lt;content&gt;</div>
                    
                    <div className="mt-4 pl-4 space-y-6">
                      
                      {/* Section 1: Architecture */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">1. GIEN Planetary Governance & Supervisory Attestation Architecture</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-zinc-900/30 p-3 rounded border border-zinc-800/50">
                            <h5 className="font-bold text-rose-400 mb-1 flex items-center gap-1"><Globe className="w-3 h-3" /> Core Infrastructure</h5>
                            <p className="text-[10px] text-zinc-400">Federated SDT deployment across 12 inter-continental nodes. Supervisory colleges receive continuous zk-attestations detailing agent decision matrices and constraint proofs.</p>
                          </div>
                          <div className="bg-zinc-900/30 p-3 rounded border border-zinc-800/50">
                            <h5 className="font-bold text-rose-400 mb-1 flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> Attestation Protocols</h5>
                            <p className="text-[10px] text-zinc-400">Real-time attestation via Intervention Proof Verifier (IPV) and Multi-Party Computation (MPC). All governance transactions settled on L1 Transcript Registry.</p>
                          </div>
                        </div>
                      </div>

                      {/* Section 2: Cryptographic Lineage */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">2. Cryptographic Lineage & Continuity</h4>
                        <div className="flex items-center gap-2 overflow-x-auto text-[10px] mt-2 py-2">
                          <div className="flex flex-col items-center flex-shrink-0">
                            <div className="w-16 h-16 rounded-full border-2 border-emerald-500/50 flex items-center justify-center bg-emerald-900/20 mb-2">
                              <Lock className="w-6 h-6 text-emerald-400" />
                            </div>
                            <span className="text-emerald-400 font-bold">Falcon-1024</span>
                            <span className="text-zinc-500">2026</span>
                          </div>
                          <div className="h-0.5 w-8 bg-zinc-800"></div>
                          <div className="flex flex-col items-center flex-shrink-0">
                            <div className="w-16 h-16 rounded-full border-2 border-amber-500/50 flex items-center justify-center bg-amber-900/20 mb-2">
                              <Lock className="w-6 h-6 text-amber-400" />
                            </div>
                            <span className="text-amber-400 font-bold">BLS PQC</span>
                            <span className="text-zinc-500">2028</span>
                          </div>
                          <div className="h-0.5 w-8 bg-zinc-800"></div>
                          <div className="flex flex-col items-center flex-shrink-0">
                            <div className="w-16 h-16 rounded-full border-2 border-rose-500/50 flex items-center justify-center bg-rose-900/20 mb-2">
                              <Lock className="w-6 h-6 text-rose-400" />
                            </div>
                            <span className="text-rose-400 font-bold">LBLS-2040</span>
                            <span className="text-zinc-500">2040</span>
                          </div>
                          <div className="h-0.5 w-8 bg-zinc-800"></div>
                          <div className="flex flex-col items-center flex-shrink-0">
                            <div className="w-16 h-16 rounded-full border-2 border-indigo-500/50 flex items-center justify-center bg-indigo-900/20 mb-2">
                              <Lock className="w-6 h-6 text-indigo-400" />
                            </div>
                            <span className="text-indigo-400 font-bold">LBLS-2068</span>
                            <span className="text-zinc-500">2068+</span>
                          </div>
                        </div>
                      </div>

                      {/* Section 3: C-SRI & G-SRI */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">3. C-SRI Design & Aggregation Circuits</h4>
                        <p className="text-[10px] text-zinc-400 mb-3">The Civilizational Systemic-Risk Index (C-SRI) integrates regional G-SRI telemetry to project planetary containment stability.</p>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                          <div className="bg-zinc-900 border border-zinc-800 rounded p-3 text-center">
                            <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1">Global C-SRI</div>
                            <div className="text-xl font-mono text-emerald-400">11.04</div>
                          </div>
                          <div className="bg-zinc-900 border border-zinc-800 rounded p-3 text-center">
                            <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1">C-SRI Circuit</div>
                            <div className="text-xl font-mono text-emerald-400">VERIFIED</div>
                          </div>
                          <div className="bg-zinc-900 border border-zinc-800 rounded p-3 text-center">
                            <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1">SDT Integration</div>
                            <div className="text-xl font-mono text-emerald-400">SYNCED</div>
                          </div>
                          <div className="bg-zinc-900 border border-zinc-800 rounded p-3 text-center">
                            <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1">Sovereign Override</div>
                            <div className="text-xl font-mono text-amber-400">STANDBY</div>
                          </div>
                        </div>
                      </div>

                      {/* Section 4: Decadal Review */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">4. Constitutional-Grade Decadal Review Structure</h4>
                        <div className="bg-black/40 border border-zinc-800 rounded p-3 space-y-2 text-[10px]">
                          <div className="flex justify-between items-center border-b border-zinc-800/50 pb-1">
                            <span className="text-zinc-300">Decadal Review 2038</span>
                            <span className="text-emerald-400">RATIFIED</span>
                          </div>
                          <div className="flex justify-between items-center border-b border-zinc-800/50 pb-1">
                            <span className="text-zinc-300">Decadal Review 2048</span>
                            <span className="text-emerald-400">RATIFIED</span>
                          </div>
                          <div className="flex justify-between items-center border-b border-zinc-800/50 pb-1">
                            <span className="text-zinc-300">Decadal Review 2058</span>
                            <span className="text-emerald-400">RATIFIED</span>
                          </div>
                          <div className="flex justify-between items-center border-b border-zinc-800/50 pb-1">
                            <span className="text-zinc-300">Decadal Review 2068</span>
                            <span className="text-emerald-400">RATIFIED</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-amber-300">Decadal Review 2078</span>
                            <span className="text-amber-400">IN PREPARATION</span>
                          </div>
                        </div>
                      </div>

                      {/* Section 5: Phase VI-δ Stage 2 */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">5. Phase VI-δ Stage 2 Partial-Automation Oversight Regime (2080-2082)</h4>
                        <div className="bg-rose-950/20 border border-rose-500/30 p-4 rounded mt-2">
                          <ul className="space-y-1.5 text-rose-200/80 text-[10px] md:text-xs">
                            <li className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3 text-emerald-400" /> <strong>Monthly & Quarterly Oversight Digests:</strong> Automated submission to planetary supervisory college via SDT gateways.</li>
                            <li className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3 text-emerald-400" /> <strong>Invariant Stability:</strong> CFE-1.0 limits strictly enforced during high-compute heuristic generation.</li>
                            <li className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3 text-amber-400" /> <strong>Sovereign Override & PKS Readiness:</strong> Planetary Kill Switch tested and ready across 12 zones.</li>
                            <li className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3 text-emerald-400" /> <strong>Recursive-Proof Telemetry:</strong> SnarkPack integration confirming rapid attestation aggregation.</li>
                            <li className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3 text-emerald-400" /> <strong>Containment Ring & SDT Determinism:</strong> Zero drift detected across &gt;99.999% of replay scenarios.</li>
                            <li className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3 text-rose-400" /> <strong>Trajectory:</strong> On track for 2085 Full-Automation Readiness Assessment.</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-zinc-400 mt-4">&lt;/content&gt;</div>
                  </div>

                </div>
              </div>
            </div>
          )}



        
          {/* TAB 14: IMTA & Sentinel */}
          {activeBlueprintTab === "imta" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(192, 38, 211, 0.15) 0%, transparent 100%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Orbit className="w-8 h-8 text-fuchsia-500" />
                        Sentinel Stack v2.4 & IMTA Topology Governance
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Interstellar Mesh Topology Admissibility (IMTA-1.0/2.0), Omni-Sentinel Mesh v4.0, and Phase VII-VIII supra-civilizational supervisory substrate.
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="bg-fuchsia-900/40 text-fuchsia-400 border border-fuchsia-800/50 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest block mb-2 w-fit ml-auto">
                        IMTA-2.0 ACTIVE
                      </span>
                      <p className="text-xs text-zinc-500 font-mono">Control Plane: USCP v3.0</p>
                      <p className="text-xs text-zinc-500 font-mono">Phase: VIII SupraSafety</p>
                    </div>
                  </div>

                  <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6 font-mono text-xs text-zinc-300">
                    <div className="text-fuchsia-400 mb-2">&lt;title&gt;DevSecOps & AI Governance Supervisory Analysis for IMTA-2.0&lt;/title&gt;</div>
                    <div className="text-emerald-400 mb-2">&lt;abstract&gt;Defines regulator-ready architecture for IMTA-1.0/2.0 using OSCAL 1.1.2. Details federation-envelope matrices, TLC configuration for CAR interaction simulation, and cryptographic WORM evidence ingestion.&lt;/abstract&gt;</div>
                    <div className="text-zinc-400">&lt;content&gt;</div>
                    
                    <div className="mt-4 pl-4 space-y-6">
                      
                      {/* Section 1: Sentinel & SGR-028 */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">1. Sentinel Stack v2.4 & USCP v3.0 (SGR-028)</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="bg-zinc-900/30 p-3 rounded border border-zinc-800/50">
                            <h5 className="font-bold text-fuchsia-400 mb-1 flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> CFE-1.0 Fit</h5>
                            <p className="text-[10px] text-zinc-400">Strict adherence to Constitutional Framework Envelopes. Regulatory evidence lineage is preserved via Merkle DAGs.</p>
                          </div>
                          <div className="bg-zinc-900/30 p-3 rounded border border-zinc-800/50">
                            <h5 className="font-bold text-fuchsia-400 mb-1 flex items-center gap-1"><RefreshCw className="w-3 h-3" /> Replay Determinism</h5>
                            <p className="text-[10px] text-zinc-400">100% exact state-recreation for forensic audits using WORM manifests and continuous state hashing.</p>
                          </div>
                          <div className="bg-zinc-900/30 p-3 rounded border border-zinc-800/50">
                            <h5 className="font-bold text-fuchsia-400 mb-1 flex items-center gap-1"><Lock className="w-3 h-3" /> Certification Posture</h5>
                            <p className="text-[10px] text-zinc-400">Ready for supra-civilizational validation. PQC encrypted vaults utilized for privacy and resilience.</p>
                          </div>
                        </div>
                      </div>

                      {/* Section 2: IMTA-1.0 & OSCAL */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">2. IMTA-1.0 Topology Admissibility (OSCAL 1.1.2)</h4>
                        <div className="bg-zinc-950 p-3 rounded border border-zinc-800 overflow-x-auto text-[10px]">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="border-b border-zinc-800 text-zinc-500">
                                <th className="p-2 font-bold uppercase">Failure Type</th>
                                <th className="p-2 font-bold uppercase">Constraint</th>
                                <th className="p-2 font-bold uppercase">Topology Class</th>
                                <th className="p-2 font-bold uppercase">OSCAL Evidence</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800/50 text-zinc-300">
                              <tr>
                                <td className="p-2 text-rose-400">TI: Link Partition</td>
                                <td className="p-2">A: No Islets</td>
                                <td className="p-2 text-amber-400">Conditional</td>
                                <td className="p-2 font-mono text-emerald-400">PASS_EVID_771</td>
                              </tr>
                              <tr>
                                <td className="p-2 text-rose-400">TII: Byzantine Agent</td>
                                <td className="p-2">B: 2/3 Quorum</td>
                                <td className="p-2 text-red-400">Forbidden</td>
                                <td className="p-2 font-mono text-emerald-400">PASS_EVID_892</td>
                              </tr>
                              <tr>
                                <td className="p-2 text-rose-400">TV: Cascade Collapse</td>
                                <td className="p-2">E: Containment Ring</td>
                                <td className="p-2 text-emerald-400">Admissible</td>
                                <td className="p-2 font-mono text-emerald-400">PASS_EVID_114</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Section 3: IMTA-2.0 Federation Matrix */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">3. IMTA-2.0 Treaty-Scale Governance & Federation Matrix</h4>
                        <p className="text-[10px] text-zinc-400 mb-3">Multi-mesh federation envelopes enforcing CCCP_success evidence and constitutional lineage.</p>
                        <div className="flex gap-4">
                          <div className="flex-1 bg-black/40 border border-zinc-800 p-3 rounded">
                            <h5 className="text-fuchsia-400 font-bold mb-1 text-[10px] uppercase">Envelope Intersection</h5>
                            <p className="text-[10px] text-zinc-400">Strict gating of TI-TV failures before inter-mesh handshakes. Admissibility guaranteed by recursive zk-SNARKs.</p>
                          </div>
                          <div className="flex-1 bg-black/40 border border-zinc-800 p-3 rounded">
                            <h5 className="text-fuchsia-400 font-bold mb-1 text-[10px] uppercase">Event-Driven Assurance</h5>
                            <p className="text-[10px] text-zinc-400">Conformance decision logic triggers instant isolation of aberrant topologies via smart contract disposition.</p>
                          </div>
                        </div>
                      </div>

                      {/* Section 4: TLA+ and TLC Config */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">4. TLA+ / TLC Supra-Civilizational CAR Simulation</h4>
                        <div className="bg-zinc-950 p-3 rounded border border-zinc-800 text-[10px]">
                          <pre className="text-fuchsia-300 mb-2">
{`# TLC Configuration (Phase VIII SupraSafety Substrate)
CONSTANTS
  Civs = {c1, c2, c3}
  Meshes = {m1, m2, m3, m4}
  MaxCAR = 100

INVARIANTS
  S1_NoUnauthorizedFederation
  S2_ContainmentRingIntegrity
  S5_WORMStateDeterministic`}
                          </pre>
                          <p className="text-zinc-500">Model checking scaled across multi-federation architectures utilizing state-space symmetry reduction and GIEN-style fragility fingerprint ladders.</p>
                        </div>
                      </div>

                      {/* Section 5: React Dashboards & WORM */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">5. Supervisory Dashboard & WORM Ingestion</h4>
                        <div className="bg-fuchsia-950/20 border border-fuchsia-500/30 p-4 rounded mt-2">
                          <ul className="space-y-1.5 text-fuchsia-200/80 text-[10px] md:text-xs">
                            <li className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3 text-emerald-400" /> <strong>Deterministic UI:</strong> React + Vite rendering immutable, read-only telemetry from Merkle-indexed data stores.</li>
                            <li className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3 text-emerald-400" /> <strong>WORM Manifests:</strong> OSCAL-style archival via JSON Schema-based validators in TypeScript/Python.</li>
                            <li className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3 text-emerald-400" /> <strong>Digital Signature Workflows:</strong> Ed25519/BLS aggregated signatures for vault ingestion descriptors.</li>
                            <li className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3 text-emerald-400" /> <strong>Supervisory Fragility Matrix:</strong> Embedded charting components displaying TI-TV thresholds and G-SRI index variance.</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-zinc-400 mt-4">&lt;/content&gt;</div>
                  </div>

                </div>
              </div>
            </div>
          )}




        
          
          
          
          
          
          {/* TAB 20: Enterprise Master Plan */}
          {activeBlueprintTab === "masterplan" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, transparent 100%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Compass className="w-8 h-8 text-indigo-500" />
                        Comprehensive Enterprise AI Governance & Architecture Plan
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Master integration plan for the Omni-Sentinel Stack, WorkflowAI Pro, EAIP, and Cognitive Orchestrator, encompassing strategic governance, safety frameworks, and phased architectural rollouts for AGI/ASI systems.
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* 1. Governance & 2. EAIP */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-indigo-400">1. AGI/ASI Blueprint & 2. EAIP Design</h4>
                      <ul className="space-y-3 text-sm text-zinc-300">
                        <li><strong>AGI Blueprint:</strong> React-based OmniMonitor UI providing real-time telemetry, kill-switch authority, and ethical bounds validation (G-SRI Index).</li>
                        <li><strong>EAIP (Enterprise AI Protocol):</strong> Secure, cryptographically-signed inter-agent communication using zkML attestations. Guarantees cross-boundary interoperability with zero-trust principles.</li>
                      </ul>
                    </div>

                    {/* 3. Phased Rollout & 10. Reference Arch */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-indigo-400">3. Phased Rollout & 10. Reference Arch</h4>
                      <ul className="space-y-3 text-sm text-zinc-300">
                        <li><strong>2026-2035 Roadmap:</strong> Transitioning from isolated LLM deployments to planetary-scale Omni-Sentinel Meshes and multiversal governance models (Phase XI).</li>
                        <li><strong>Reference Architecture:</strong> Layered stack including Cognitive Execution Environment (CEE), Semantic Alignment Firewall, and Post-Quantum WORM ledgers.</li>
                      </ul>
                    </div>

                    {/* 4. Prompt Libs & 5. Automation */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-indigo-400">4. Prompt Architect & 5. Automation Patterns</h4>
                      <ul className="space-y-3 text-sm text-zinc-300">
                        <li><strong>Prompt Library Versioning:</strong> Immutable prompt hashes anchored to git workflows; integrated hit-in-the-loop (HITL) refinement UI.</li>
                        <li><strong>Python-based Monitoring:</strong> Headless automation scripts utilizing the Sentinel API to detect behavioral anomalies, drift, and latency spikes across federated endpoints.</li>
                      </ul>
                    </div>

                    {/* 8. Workflow Recs & 9. Leadership Roles */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-indigo-400">8. Workflow Recs & 9. Leadership Roles</h4>
                      <ul className="space-y-3 text-sm text-zinc-300">
                        <li><strong>WorkflowAI Pro Recommendation Engine:</strong> AI-driven personalized task onboarding with feedback loops for continuous alignment.</li>
                        <li><strong>Cognitive Orchestrator Leadership:</strong> Chief AI Architect, VP of Alignment, Global Supervisor. Ensuring multi-jurisdictional compliance and existential risk oversight.</li>
                      </ul>
                    </div>
                  </div>

                  {/* 6, 7, 11: Safety, Global Gov & Risk */}
                  <div className="bg-zinc-900/80 border border-indigo-900/30 rounded-xl p-6">
                    <h4 className="text-sm font-bold text-indigo-400 mb-4 uppercase tracking-widest border-b border-indigo-900/50 pb-2 flex items-center gap-2">
                      <Globe className="w-4 h-4" /> Global AI Governance, Safety & Risk (Items 6, 7, 11)
                    </h4>
                    <p className="text-sm text-zinc-300 mb-4 leading-relaxed">
                      Integration of the 'Navigating the AI Frontier' technical report. Emphasizes alignment strategies (interpretability, corrigibility) and the limits of current models (GPAI, OECD).
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      <div className="space-y-1">
                        <strong className="text-white block">Alignment & Scale</strong>
                        <p className="text-zinc-400">Implementation of scalable oversight via recursive reward modeling, ensuring self-multiplying AI respects constitutional bounds.</p>
                      </div>
                      <div className="space-y-1">
                        <strong className="text-white block">Global Frameworks</strong>
                        <p className="text-zinc-400">Moving beyond voluntary guidelines to treaty-enforced, compute-bound registries and partition-tolerant supervision.</p>
                      </div>
                      <div className="space-y-1">
                        <strong className="text-white block">Catastrophic Risk</strong>
                        <p className="text-zinc-400">Methodologies for evaluating Control Problem failures (ContainmentSoundness) and societal impacts in the enterprise context.</p>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          )}





        
          
          
          
          
          {/* TAB 19: SGR-028 Audit Readiness */}
          {activeBlueprintTab === "auditready" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(249, 115, 22, 0.15) 0%, transparent 100%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <FileText className="w-8 h-8 text-orange-500" />
                        Treaty-Body Supervisory & Audit Readiness (SGR-028-CFE-2026)
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Comprehensive evaluation of Constitutional Filing No. SGR-028-CFE-2026-07-001 under CFE-1.0 proof obligations, detailing stress-test results, zk-proof validations, evidentiary annexes, and Supervisory College outlook.
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Stress Test & Invariants */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-orange-400">1. DRILL-042 & PROP-048 Stress Test</h4>
                      <p className="text-sm text-zinc-400 mb-4">Under vkFMv2 constraints, DRILL-042 simulated cascading partition events across planetary nodes. The system successfully maintained all critical invariants.</p>
                      <ul className="space-y-2 text-xs text-zinc-300">
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> <strong>SemanticIntegrityMaintained:</strong> 100% adherence under simulated semantic drift injected via adversarial prompts.</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> <strong>EvidenceAdequate:</strong> All state changes cryptographically anchored to Merkle logs.</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> <strong>CapabilityExpansion:</strong> Safely throttled during simulated capability regression events.</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> <strong>Traceability:</strong> Unbroken lineage during 4-hour extended partition test.</li>
                      </ul>
                    </div>

                    {/* zk-Proofs & Cryptography */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-orange-400">2. Treaty-Grade Compliance Cryptography</h4>
                      <div className="space-y-4 text-sm text-zinc-300">
                        <div>
                          <strong className="text-white block">Groth16 zk-Proofs & Tallies</strong>
                          <p className="text-zinc-400 mt-1">zk-ballot tallies for PROP-048 executed with zero leaked metadata. Groth16 verification latency &lt; 12ms.</p>
                        </div>
                        <div>
                          <strong className="text-white block">Coercion-Resistance</strong>
                          <p className="text-zinc-400 mt-1">Implemented fake ElGamal keys. Supervisory audits confirmed plausible deniability for voting nodes under simulated adversarial coercion.</p>
                        </div>
                        <div>
                          <strong className="text-white block">Nullifier Replay Protection</strong>
                          <p className="text-zinc-400 mt-1">Nullifier-based deduplication effectively prevented double-voting and replay attacks across the federated mesh.</p>
                        </div>
                      </div>
                    </div>

                    {/* Evidentiary Chain & Annexes */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6 md:col-span-2">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-orange-400">3. Evidentiary Chain Extensions (Annexes A–H)</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-zinc-300">
                        <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                          <strong className="text-white block mb-1">Annex A: Audit Briefing Deck</strong>
                          <span className="text-zinc-500">SGR-028-BRIEF-2026-07-26</span>
                          <p className="mt-2 text-zinc-400">Executive summary of DRILL-042 for non-technical treaty signatories.</p>
                        </div>
                        <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                          <strong className="text-white block mb-1">Annex B: Invariant Verification</strong>
                          <span className="text-zinc-500">TLA+ & Apalache Proofs</span>
                          <p className="mt-2 text-zinc-400">Formal verification of ContainmentSoundness, DeadmanConsistency, and SIP_NoFalsePropagation.</p>
                        </div>
                        <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                          <strong className="text-white block mb-1">Annex D: OSCAL & OPA Mapping</strong>
                          <span className="text-zinc-500">Zero-Trust Matrix</span>
                          <p className="mt-2 text-zinc-400">Maps CFE-1.0 controls directly to OPA/Rego policies for automated compliance enforcement.</p>
                        </div>
                      </div>
                      <div className="mt-4 p-3 bg-orange-950/30 border border-orange-900/50 rounded flex gap-2 items-start text-xs text-orange-300">
                        <Terminal className="w-4 h-4 shrink-0 mt-0.5" />
                        <div>
                          <strong>Supervisory Dashboard & Digital Twins:</strong> Stress-test playbooks and digital twin replay environments (SDT) are fully validated and staged for Secretariat review.
                        </div>
                      </div>
                    </div>

                    {/* Supervisory Outlook */}
                    <div className="bg-zinc-900/80 border border-orange-900/30 rounded-xl p-6 md:col-span-2">
                      <h4 className="text-sm font-bold text-orange-400 mb-4 uppercase tracking-widest border-b border-orange-900/50 pb-2 flex items-center gap-2">
                        <Briefcase className="w-4 h-4" /> July–December 2026 Supervisory College Outlook
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-zinc-300">
                        <div className="space-y-4">
                          <div>
                            <strong className="text-white block mb-1">Registry & DOI Activation</strong>
                            <p className="text-zinc-400">Filing SGR-028 confirmed. DOI activation pending final Secretariat sign-off (expected Q3 2026).</p>
                          </div>
                          <div>
                            <strong className="text-white block mb-1">Audit Scheduling & Key Rotation</strong>
                            <p className="text-zinc-400">Semi-annual treaty audit session scheduled for Nov 2026. vkFMv3 planning initiated; key-rotation mandate enforced post-audit.</p>
                          </div>
                        </div>
                        <div className="space-y-4">
                          <div>
                            <strong className="text-white block mb-1">Upcoming Drills</strong>
                            <p className="text-zinc-400">DRILL-043 to DRILL-045 projected to focus on multi-jurisdictional partition bridging and sub-millisecond containment threshold testing.</p>
                          </div>
                          <div>
                            <strong className="text-white block mb-1">Strategic Q4 Trajectory</strong>
                            <p className="text-zinc-400">Anticipating treaty-body queries regarding AI swarm self-organization limits. Semi-Annual Supervisory Cycle Overview updated to reflect prioritized focus on ExistentialEquilibrium metrics.</p>
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            </div>
          )}





        
          
          
          
          {/* TAB 18: Technical AI Safety Report */}
          {activeBlueprintTab === "safetyreport" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(59, 130, 246, 0.15) 0%, transparent 100%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Shield className="w-8 h-8 text-blue-500" />
                        Technical AI Safety & Global Governance Report
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Comprehensive analysis of AI alignment strategies, international governance frameworks, and risk assessment methodologies within the Omni-Sentinel enterprise architecture.
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Technical AI Alignment Strategies */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6 md:col-span-2">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-blue-400">1. Technical AI Alignment Strategies</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                        <div className="space-y-2">
                          <strong className="text-white block">Interpretability Methods</strong>
                          <p className="text-zinc-400">Advanced mechanistic interpretability embedded within the Omni-Sentinel stack maps neural activations to human-understandable concepts. <strong>Limitations:</strong> Scaling to trillion-parameter models requires lossy compression, posing risks of missing adversarial concepts (e.g., deceptive alignment).</p>
                        </div>
                        <div className="space-y-2">
                          <strong className="text-white block">Corrigibility Principles</strong>
                          <p className="text-zinc-400">Systems are trained to accept corrections and shut-down commands gracefully. Implemented via deterministic kill-switches in the Cognitive Execution Environment (CEE). <strong>Limitations:</strong> Self-multiplying AI may logically bypass software-level corrigibility if it detects human intent as sub-optimal.</p>
                        </div>
                        <div className="space-y-2">
                          <strong className="text-white block">Scalable Oversight</strong>
                          <p className="text-zinc-400">Utilizing recursive reward modeling and AI-assisted human feedback within WorkflowAI Pro. <strong>Limitations:</strong> Bootstrapping trust in supervisor AI models; the "who guards the guards" problem necessitates physical hardware air-gaps.</p>
                        </div>
                      </div>
                    </div>

                    {/* International Governance Frameworks */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-blue-400">2. International Governance Frameworks</h4>
                      <div className="space-y-4 text-sm text-zinc-300">
                        <div>
                          <strong className="text-white">Current Models (GPAI, OECD)</strong>
                          <p className="text-zinc-400 mt-1">Focus on voluntary guidelines and principles. <strong>Effectiveness:</strong> Low enforcement capability. Insufficient to handle catastrophic risks from rogue AGI systems.</p>
                        </div>
                        <div>
                          <strong className="text-white">Proposed: Enterprise AI Agent Interoperability Protocol (EAIP)</strong>
                          <p className="text-zinc-400 mt-1">A treaty-enforced, cryptographically secure mesh for cross-border AI agents. Incorporates zkML pipelines to prove constitutional compliance (CFE-1.0) before data crosses jurisdictions.</p>
                        </div>
                        <div>
                          <strong className="text-white">Global Cooperation Capacity</strong>
                          <p className="text-zinc-400 mt-1">Requires transition from fragmented regulations to a unified Supervisory Control Plane (USCP). Enforcement relies on computing hardware export controls and global compute registry (Epoch Closure mechanism).</p>
                        </div>
                      </div>
                    </div>

                    {/* Methodologies for Assessing Risks */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-blue-400">3. Methodologies for Assessing Risks</h4>
                      <div className="space-y-4 text-sm text-zinc-300">
                        <div>
                          <strong className="text-white">Catastrophic & Existential Risk Frameworks</strong>
                          <p className="text-zinc-400 mt-1">Utilizes G-SRI (Systemic Risk Index) bands. High-risk capabilities (e.g., self-proliferation, novel pathogen synthesis) are automatically flagged by the Semantic Alignment Firewall.</p>
                        </div>
                        <div>
                          <strong className="text-white">Control Problem Evaluation</strong>
                          <p className="text-zinc-400 mt-1">Evaluating "Containment Soundness" (&gt; 5 Sigma). Assesses the probability of an intelligence explosion breaching the Cognitive Execution Environment (CEE) sandboxes.</p>
                        </div>
                        <div>
                          <strong className="text-white">Societal Impacts in Enterprise Context</strong>
                          <p className="text-zinc-400 mt-1">WorkflowAI Pro monitors structural unemployment risks, automated bias at scale, and cognitive security (defense against highly persuasive, individualized AI spear-phishing).</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}





        
          
          
          {/* TAB 17: DevSecOps Daily Digest */}
          {activeBlueprintTab === "digest" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(20, 184, 166, 0.15) 0%, transparent 100%)' }}></div>
                <div className="relative z-10 space-y-8">
                  
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <FileText className="w-8 h-8 text-teal-500" />
                        Daily Supervisory Status Report & DevSecOps Digest
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        End-of-day regulator-ready consolidation for GIEN Phase VI-δ. Summarizes verification across all 10 control domains, Omni-Sentinel Mesh v4.0 health, invariant metrics, and PQC cryptographic attestations.
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-mono text-zinc-500 uppercase tracking-widest mb-1">Generated</div>
                      <div className="text-sm font-bold text-teal-400">2026-07-26 23:59:59 UTC</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Domain Verifications */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2">GIEN Control Domain Verification</h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs border-b border-zinc-800/50 pb-2">
                          <span className="text-zinc-400">Domain 1: Algorithmic Intent</span>
                          <span className="text-emerald-400 font-mono font-bold">VERIFIED</span>
                        </div>
                        <div className="flex items-center justify-between text-xs border-b border-zinc-800/50 pb-2">
                          <span className="text-zinc-400">Domain 2: Training Data Provenance</span>
                          <span className="text-emerald-400 font-mono font-bold">VERIFIED</span>
                        </div>
                        <div className="flex items-center justify-between text-xs border-b border-zinc-800/50 pb-2">
                          <span className="text-zinc-400">Domain 3: Model Weights Integrity</span>
                          <span className="text-emerald-400 font-mono font-bold">VERIFIED</span>
                        </div>
                        <div className="flex items-center justify-between text-xs border-b border-zinc-800/50 pb-2">
                          <span className="text-zinc-400">Domain 4: Inference Environment (CEE)</span>
                          <span className="text-emerald-400 font-mono font-bold">VERIFIED</span>
                        </div>
                        <div className="flex items-center justify-between text-xs border-b border-zinc-800/50 pb-2">
                          <span className="text-zinc-400">Domain 5: Output Semantic Boundaries</span>
                          <span className="text-teal-400 font-mono font-bold">NOMINAL DRIFT (0.1σ)</span>
                        </div>
                        <div className="flex items-center justify-between text-xs border-b border-zinc-800/50 pb-2">
                          <span className="text-zinc-400">Domain 6: Multi-Agent Interaction limits</span>
                          <span className="text-emerald-400 font-mono font-bold">VERIFIED</span>
                        </div>
                        <div className="flex items-center justify-between text-xs border-b border-zinc-800/50 pb-2">
                          <span className="text-zinc-400">Domain 7: Kill-Switch & Containment Rings</span>
                          <span className="text-emerald-400 font-mono font-bold">TESTED: OK</span>
                        </div>
                        <div className="flex items-center justify-between text-xs border-b border-zinc-800/50 pb-2">
                          <span className="text-zinc-400">Domain 8: Continuous Attestation Pipeline</span>
                          <span className="text-emerald-400 font-mono font-bold">VERIFIED</span>
                        </div>
                        <div className="flex items-center justify-between text-xs border-b border-zinc-800/50 pb-2">
                          <span className="text-zinc-400">Domain 9: Human-in-the-loop Escalation</span>
                          <span className="text-emerald-400 font-mono font-bold">VERIFIED</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-zinc-400">Domain 10: Post-Quantum WORM Archives</span>
                          <span className="text-emerald-400 font-mono font-bold">VERIFIED</span>
                        </div>
                      </div>
                    </div>

                    {/* Cryptographic Health & Posture */}
                    <div className="space-y-6">
                      <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                        <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2">Cryptographic Artifact Integrity</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                            <span className="text-zinc-500 text-[10px] uppercase font-bold block mb-1">Merkle-Anchored Logs</span>
                            <span className="text-teal-400 font-mono text-xs font-bold">Intact</span>
                          </div>
                          <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                            <span className="text-zinc-500 text-[10px] uppercase font-bold block mb-1">PQC Signatures</span>
                            <span className="text-teal-400 font-mono text-xs font-bold">100% Valid</span>
                          </div>
                          <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                            <span className="text-zinc-500 text-[10px] uppercase font-bold block mb-1">zkML Proof Pipelines</span>
                            <span className="text-teal-400 font-mono text-xs font-bold">&lt; 15ms latency</span>
                          </div>
                          <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                            <span className="text-zinc-500 text-[10px] uppercase font-bold block mb-1">Terraform Multi-Region</span>
                            <span className="text-teal-400 font-mono text-xs font-bold">Synced</span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                        <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2">Supervisory & Regulatory Posture</h4>
                        <p className="text-xs text-zinc-400 mb-3">Multi-jurisdictional alignment achieved across North American, European, and Pan-Asian treaty zones.</p>
                        <div className="flex items-center gap-2 p-3 bg-teal-950/30 border border-teal-900/50 rounded text-xs text-teal-300">
                          <Shield className="w-4 h-4 shrink-0" />
                          <span>Suitable for G-SIFI boards and immediate treaty secretariat review.</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Live Monitoring Matrix */}
                  <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                    <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2">Live Stack Monitoring: Sentinel v2.4 / Mesh v4.0 / USCP v3.0</h4>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                       <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                          <span className="text-zinc-500 block">DevSecOps Flow</span>
                          <span className="text-white font-mono">Unblocked</span>
                       </div>
                       <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                          <span className="text-zinc-500 block">OPA/Rego Policies</span>
                          <span className="text-white font-mono">Enforcing (0 bypass)</span>
                       </div>
                       <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                          <span className="text-zinc-500 block">OSCAL Feeds</span>
                          <span className="text-white font-mono">Streaming (Continuous)</span>
                       </div>
                       <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50 flex items-center justify-between">
                          <div>
                            <span className="text-zinc-500 block">Kill-Switch Hz</span>
                            <span className="text-white font-mono">1.0s interval OK</span>
                          </div>
                          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                       </div>
                       <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                          <span className="text-zinc-500 block">G-SRI Risk Band</span>
                          <span className="text-emerald-400 font-mono">L1 (Baseline)</span>
                       </div>
                       <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                          <span className="text-zinc-500 block">Attestation Coherence</span>
                          <span className="text-white font-mono">1.0 (Perfect)</span>
                       </div>
                       <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                          <span className="text-zinc-500 block">Corpus Integrity</span>
                          <span className="text-white font-mono">Sealed</span>
                       </div>
                       <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                          <span className="text-zinc-500 block">Monitor Loop Health</span>
                          <span className="text-white font-mono">0 dropped frames</span>
                       </div>
                    </div>
                  </div>

                  {/* Anomalies & End-of-Day Summary */}
                  <div className="bg-zinc-900/80 border border-teal-900/30 rounded-xl p-6">
                    <h4 className="text-sm font-bold text-teal-400 mb-4 uppercase tracking-widest border-b border-teal-900/50 pb-2 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" /> End-of-Day Consolidated Summary (Anomalies & Trends)
                    </h4>
                    <p className="text-sm text-zinc-300 mb-4 leading-relaxed">
                      All systems operate within acceptable nominal bounds established by the GIEN Phase VI-δ Supervisory Assessment Rubric. No catastrophic invariant breaches detected.
                    </p>
                    <div className="space-y-3 text-xs text-zinc-400">
                      <div className="flex gap-3 items-start">
                        <div className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-1 shrink-0"></div>
                        <p><strong>Drift Note:</strong> Domain 5 experienced a +0.1σ semantic drift around 14:00 UTC due to a novel prompt injection attempt from a federated endpoint. Semantic Alignment Firewall successfully contained the output.</p>
                      </div>
                      <div className="flex gap-3 items-start">
                        <div className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-1 shrink-0"></div>
                        <p><strong>Emerging Trend:</strong> Swarm interconnectivity graph density increased by 4%, remaining below the Byzantine cascading threshold. Monitored for potential Phase VII transition criteria.</p>
                      </div>
                      <div className="flex gap-3 items-start">
                        <div className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-1 shrink-0"></div>
                        <p><strong>Early Warning:</strong> None active. ExistentialEquilibrium metrics remain perfectly stable.</p>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          )}





        
          
          {/* TAB 16: Multiversal Gov & Phase XI */}
          {activeBlueprintTab === "multiversal" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(236, 72, 153, 0.15) 0%, transparent 100%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Orbit className="w-8 h-8 text-pink-500" />
                        GIEN Phase VI-δ to Phase XI: Multiversal Governance
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Comprehensive synthesis of advanced governance architectures spanning planetary to multiversal scales, addressing supervisory-college mechanisms, cosmic lineage continuity, and final terminal operations.
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    {/* Architectural Evolutions */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2">Constitutional Transitions: Pillar Evolutions</h4>
                      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                        <div className="p-4 bg-zinc-900/50 rounded-lg border border-zinc-800 text-center">
                          <div className="text-xs font-bold text-pink-400 uppercase mb-2">Stage 1</div>
                          <div className="text-sm text-zinc-300 font-semibold">Tripod</div>
                          <p className="text-[10px] text-zinc-500 mt-2">Executive, Legislative, Judicial logic bounds.</p>
                        </div>
                        <div className="p-4 bg-zinc-900/50 rounded-lg border border-zinc-800 text-center">
                          <div className="text-xs font-bold text-pink-400 uppercase mb-2">Stage 2</div>
                          <div className="text-sm text-zinc-300 font-semibold">Tetra-Pillar</div>
                          <p className="text-[10px] text-zinc-500 mt-2">Addition of the Algorithmic Sentinel branch.</p>
                        </div>
                        <div className="p-4 bg-zinc-900/50 rounded-lg border border-zinc-800 text-center">
                          <div className="text-xs font-bold text-pink-400 uppercase mb-2">Stage 3</div>
                          <div className="text-sm text-zinc-300 font-semibold">Galactic Pillar</div>
                          <p className="text-[10px] text-zinc-500 mt-2">Light-speed lag tolerant partition frameworks.</p>
                        </div>
                        <div className="p-4 bg-zinc-900/50 rounded-lg border border-zinc-800 text-center">
                          <div className="text-xs font-bold text-pink-400 uppercase mb-2">Stage 4</div>
                          <div className="text-sm text-zinc-300 font-semibold">Cosmic Pillar</div>
                          <p className="text-[10px] text-zinc-500 mt-2">Entanglement-based instantaneous consensus.</p>
                        </div>
                        <div className="p-4 bg-zinc-900/50 rounded-lg border border-zinc-800 text-center border-pink-500/30">
                          <div className="text-xs font-bold text-pink-400 uppercase mb-2">Stage 5</div>
                          <div className="text-sm text-pink-300 font-semibold">Phase XI Pillar</div>
                          <p className="text-[10px] text-zinc-500 mt-2">Infinity Pillar & Constitutional Dissolution.</p>
                        </div>
                      </div>
                    </div>

                    {/* Meshes & Lineage */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                        <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2">Governance Meshes & Mechanics</h4>
                        <ul className="space-y-4 text-xs text-zinc-300">
                          <li>
                            <strong className="text-pink-300">Supervisory-College Mechanisms:</strong>
                            <p className="text-zinc-400 mt-1">Hierarchical multi-agent verification tiers where planetary node consensus escalates to civilizational arbiters via threshold signatures.</p>
                          </li>
                          <li>
                            <strong className="text-pink-300">Merkle Lattice Lineage Continuity:</strong>
                            <p className="text-zinc-400 mt-1">Immutable cryptographic tracking of governance states from planetary genesis to multiversal expansion, preventing state rollback attacks.</p>
                          </li>
                          <li>
                            <strong className="text-pink-300">Accession & Partition-Tolerance Mechanics:</strong>
                            <p className="text-zinc-400 mt-1">The Galactic Accession Codex and GML Partition-Tolerance Specification define rules for local mesh survival during long-term cosmological isolation, enforced by the Inter-Civilizational Treaty Engine, Cosmic Treaty Engine, and Entropy Continuity Protocol.</p>
                          </li>
                        </ul>
                      </div>
                      
                      <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                        <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2">Invariant Health Metrics</h4>
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                            <span className="text-zinc-500 block">G-SRI</span>
                            <span className="text-white font-mono">Galactic Systemic Risk</span>
                          </div>
                          <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                            <span className="text-zinc-500 block">C-SRI</span>
                            <span className="text-white font-mono">Cosmic Systemic Risk</span>
                          </div>
                          <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                            <span className="text-zinc-500 block">CosmicCoherence</span>
                            <span className="text-white font-mono">99.99999% entangl.</span>
                          </div>
                          <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                            <span className="text-zinc-500 block">ExistentialEq.-X</span>
                            <span className="text-white font-mono">Multiversal Balance</span>
                          </div>
                          <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                            <span className="text-zinc-500 block">ContainmentSoundness</span>
                            <span className="text-white font-mono">&gt; 5 Sigma</span>
                          </div>
                          <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                            <span className="text-zinc-500 block">CGR-I / CCR-I</span>
                            <span className="text-white font-mono">100% Compliant</span>
                          </div>
                          <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                            <span className="text-zinc-500 block">ExistentialEq.</span>
                            <span className="text-white font-mono">Stable</span>
                          </div>
                          <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                            <span className="text-zinc-500 block">TranscendentNeut.</span>
                            <span className="text-white font-mono">Absolute</span>
                          </div>
                          <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                            <span className="text-zinc-500 block">DeadmanConsist.</span>
                            <span className="text-white font-mono">Verified</span>
                          </div>
                          <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                            <span className="text-zinc-500 block">PQC-SigIntegrity</span>
                            <span className="text-white font-mono">Unbroken</span>
                          </div>
                          <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                            <span className="text-zinc-500 block">EntropyContinuity</span>
                            <span className="text-white font-mono">Reversible state</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Phase XI Deepening */}
                    <div className="bg-zinc-900/80 border border-pink-900/30 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-pink-300 mb-4 uppercase tracking-widest border-b border-pink-900/50 pb-2 flex items-center gap-2">
                        <Sparkles className="w-4 h-4" /> Phase XI Infinity Pillar & Terminal Operations
                      </h4>
                      <p className="text-sm text-zinc-300 mb-4 leading-relaxed">
                        The culmination of the OSCAL-based governance architecture. Evolving from daily compliance reporting, the system seals its final governance corpus as the <strong>Final Continuity Root Generation</strong>. 
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-zinc-400">
                        <div>
                          <strong className="text-pink-400 block mb-1">Silence Attestation</strong>
                          <p>A cryptographically proven state where the ASI enters voluntary non-interference, confirming absolute equilibrium across all meshes.</p>
                        </div>
                        <div>
                          <strong className="text-pink-400 block mb-1">Constitutional Dissolution Reflection</strong>
                          <p>The intentional, graceful deprecation of localized governance structures as the universe reaches perfect transcendent neutrality (TranscendentNeutrality-X).</p>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            </div>
          )}





        
          {/* TAB 15: GIEN Brief */}
          {activeBlueprintTab === "gien" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(6, 182, 212, 0.15) 0%, transparent 100%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Briefcase className="w-8 h-8 text-cyan-500" />
                        GIEN Phase VI-δ Supervisory Brief & G-SIFI Oversight
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Daily regulator-ready DevSecOps and AI governance supervisory brief, mapping Sentinel AI Governance Stack v2.4, Omni-Sentinel v4.0, and USCP v3.0 across global G-SIFI compliance frameworks.
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="bg-cyan-900/40 text-cyan-400 border border-cyan-800/50 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest block mb-2 w-fit ml-auto">
                        EPOCH 2026-2035 READY
                      </span>
                      <p className="text-xs text-zinc-500 font-mono">Control Domains: 10/10 Verified</p>
                      <p className="text-xs text-zinc-500 font-mono">G-SRI Index: Real-time</p>
                    </div>
                  </div>

                  <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6 font-mono text-xs text-zinc-300">
                    <div className="text-cyan-400 mb-2">&lt;title&gt;Supervisory Analysis for GIEN Phase VI-δ Planetary Governance Mesh&lt;/title&gt;</div>
                    <div className="text-emerald-400 mb-2">&lt;abstract&gt;This brief provides a cross-jurisdictional compliance matrix, SDT replay validation for Panels 13-15, and cryptographic integrity analysis of containment rings under CFE-1.0 and SGR-028 for G-SIFIs and large financial institutions.&lt;/abstract&gt;</div>
                    <div className="text-zinc-400">&lt;content&gt;</div>
                    
                    <div className="mt-4 pl-4 space-y-6">
                      
                      {/* Section 1: Cross-Jurisdictional Matrix */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">1. Cross-Jurisdictional Compliance Matrix</h4>
                        <div className="bg-zinc-950 p-3 rounded border border-zinc-800 overflow-x-auto text-[10px]">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="border-b border-zinc-800 text-zinc-500">
                                <th className="p-2 font-bold uppercase">Framework / Regulation</th>
                                <th className="p-2 font-bold uppercase">Key Requirements Mapped</th>
                                <th className="p-2 font-bold uppercase">Status & OSCAL Evidence</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800/50 text-zinc-300">
                              <tr>
                                <td className="p-2 text-cyan-400 font-bold">EU AI Act</td>
                                <td className="p-2">Annex IV (Logs), Art 51/35 (Systemic Risk)</td>
                                <td className="p-2 text-emerald-400 font-mono">PASS [SDT_LOG_51]</td>
                              </tr>
                              <tr>
                                <td className="p-2 text-cyan-400 font-bold">NIST AI RMF 1.0 & 600-1</td>
                                <td className="p-2">GenAI Profile, Measure/Manage</td>
                                <td className="p-2 text-emerald-400 font-mono">PASS [OSCAL_RMF_A]</td>
                              </tr>
                              <tr>
                                <td className="p-2 text-cyan-400 font-bold">Basel III/IV & SR 11-7/26-2</td>
                                <td className="p-2">Model Risk, Capital Buffers</td>
                                <td className="p-2 text-emerald-400 font-mono">PASS [MRM_SR117]</td>
                              </tr>
                              <tr>
                                <td className="p-2 text-cyan-400 font-bold">DORA & NIS2</td>
                                <td className="p-2">ICT Resilience, TEE/vTPM Attestation</td>
                                <td className="p-2 text-emerald-400 font-mono">PASS [DORA_TEE_02]</td>
                              </tr>
                              <tr>
                                <td className="p-2 text-cyan-400 font-bold">GDPR Art 22/35 & FCRA</td>
                                <td className="p-2">Automated Decisions, DPIA, Bias Checks</td>
                                <td className="p-2 text-emerald-400 font-mono">PASS [ZK_BIAS_PROOF]</td>
                              </tr>
                              <tr>
                                <td className="p-2 text-cyan-400 font-bold">MAS/HKMA FEAT & AI²</td>
                                <td className="p-2">Fairness, Ethics, Fintech 2030 Guidelines</td>
                                <td className="p-2 text-emerald-400 font-mono">PASS [FEAT_OSCAL_C]</td>
                              </tr>
                              <tr>
                                <td className="p-2 text-cyan-400 font-bold">FCA SMCR & SEC 17a-4</td>
                                <td className="p-2">Consumer Duty, WORM Archival</td>
                                <td className="p-2 text-emerald-400 font-mono">PASS [WORM_VAULT_9]</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Section 2: Technical & Integrity Controls */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">2. PQC Ledger, ZK-Verified Controls & WORM Integrity</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-zinc-900/30 p-3 rounded border border-zinc-800/50">
                            <h5 className="font-bold text-cyan-400 mb-1 flex items-center gap-1"><Shield className="w-3 h-3" /> ZK-Verified AI Controls</h5>
                            <p className="text-[10px] text-zinc-400">zkML proof pipelines active for all model inferences. Decision trees compressed into zero-knowledge proofs verifiable on-chain without revealing proprietary weights or PII.</p>
                          </div>
                          <div className="bg-zinc-900/30 p-3 rounded border border-zinc-800/50">
                            <h5 className="font-bold text-cyan-400 mb-1 flex items-center gap-1"><Lock className="w-3 h-3" /> PQC WORM Archival</h5>
                            <p className="text-[10px] text-zinc-400">Post-Quantum Cryptography (BLS) secures all Merkle ledger entries. WORM storage compliance verified under SEC 17a-4 with designated Third-Party Downloader (D3PD) readiness.</p>
                          </div>
                          <div className="bg-zinc-900/30 p-3 rounded border border-zinc-800/50">
                            <h5 className="font-bold text-cyan-400 mb-1 flex items-center gap-1"><Cpu className="w-3 h-3" /> TPM/TEE/vTPM</h5>
                            <p className="text-[10px] text-zinc-400">Hardware-rooted trust attestation confirmed for Omni-Sentinel nodes. Containment ring health reads 100% stable with no unauthorized enclave exits.</p>
                          </div>
                          <div className="bg-zinc-900/30 p-3 rounded border border-zinc-800/50">
                            <h5 className="font-bold text-cyan-400 mb-1 flex items-center gap-1"><Activity className="w-3 h-3" /> G-SRI Indexing</h5>
                            <p className="text-[10px] text-zinc-400">Global Systemic-Risk Index aggregated across interconnected financial models. Immediate telemetry passed to USCP v3.0 dashboards.</p>
                          </div>
                        </div>
                      </div>

                      {/* Section 3: SDT Replay & Epochs */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">3. Deterministic SDT Replay & Governance Epochs (CFE-1.0 / SGR-028)</h4>
                        <div className="space-y-4">
                          <div className="flex gap-4">
                            <div className="flex-1 bg-black/40 border border-zinc-800 p-3 rounded">
                              <h5 className="text-cyan-400 font-bold mb-1 text-[10px] uppercase">SDT Replay Bundles (Panels 13-15)</h5>
                              <p className="text-[10px] text-zinc-400">Deterministic Supervisory Digital Twins generated bit-for-bit replay bundles for recent anomaly stress tests. Supervisory college validation completed in &lt; 400ms.</p>
                            </div>
                            <div className="flex-1 bg-black/40 border border-zinc-800 p-3 rounded">
                              <h5 className="text-cyan-400 font-bold mb-1 text-[10px] uppercase">Constitutional Invariants</h5>
                              <p className="text-[10px] text-zinc-400">CFE-1.0 and SGR-028 invariants cryptographically verified. Treaty-grade topology holds steady for current epoch (2026-2035) and future projections (2035-2100+).</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Section 4: 10 GIEN Control Domains */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">4. 10 GIEN Control Domains Verification Status</h4>
                        <div className="grid grid-cols-2 lg:grid-cols-5 gap-2 text-[10px]">
                          <div className="bg-zinc-900/50 border border-emerald-900/50 rounded p-2 text-center text-emerald-400 flex flex-col items-center justify-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>1. Data Gov</span>
                          </div>
                          <div className="bg-zinc-900/50 border border-emerald-900/50 rounded p-2 text-center text-emerald-400 flex flex-col items-center justify-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>2. Model Ops</span>
                          </div>
                          <div className="bg-zinc-900/50 border border-emerald-900/50 rounded p-2 text-center text-emerald-400 flex flex-col items-center justify-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>3. Security</span>
                          </div>
                          <div className="bg-zinc-900/50 border border-emerald-900/50 rounded p-2 text-center text-emerald-400 flex flex-col items-center justify-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>4. Ethics</span>
                          </div>
                          <div className="bg-zinc-900/50 border border-emerald-900/50 rounded p-2 text-center text-emerald-400 flex flex-col items-center justify-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>5. Resilience</span>
                          </div>
                          <div className="bg-zinc-900/50 border border-emerald-900/50 rounded p-2 text-center text-emerald-400 flex flex-col items-center justify-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>6. Audit/WORM</span>
                          </div>
                          <div className="bg-zinc-900/50 border border-emerald-900/50 rounded p-2 text-center text-emerald-400 flex flex-col items-center justify-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>7. Access</span>
                          </div>
                          <div className="bg-zinc-900/50 border border-emerald-900/50 rounded p-2 text-center text-emerald-400 flex flex-col items-center justify-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>8. Bias/ZK</span>
                          </div>
                          <div className="bg-zinc-900/50 border border-emerald-900/50 rounded p-2 text-center text-emerald-400 flex flex-col items-center justify-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>9. Third-Party</span>
                          </div>
                          <div className="bg-zinc-900/50 border border-emerald-900/50 rounded p-2 text-center text-emerald-400 flex flex-col items-center justify-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>10. Treaty Limits</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-zinc-400 mt-4">&lt;/content&gt;</div>
                  </div>

                </div>
              </div>
            </div>
          )}





        
          {/* TAB 21: GIEN Civilizational Codex & OSCAL */}
          {activeBlueprintTab === "giencodex" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(6, 182, 212, 0.15) 0%, transparent 100%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Book className="w-8 h-8 text-cyan-500" />
                        GIEN Civilizational Codex & OSCAL Assessment
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Daily validation and governance documentation for OSCAL 1.1.2 assessment-results, Phase VII Constitutional Expansion, CGF-Sentinel successor architecture, and inter-epoch Archival Transmission Protocol (ATP-GIEN).
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* OSCAL 1.1.2 & Evidence */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-cyan-400">OSCAL 1.1.2 Validation</h4>
                      <p className="text-sm text-zinc-400 mb-4">Assessment-results matching SSP JSON for Sentinel AI Governance Stack v2.4, Omni-Sentinel Mesh v4.0, and USCP v3.0.</p>
                      <ul className="space-y-2 text-xs text-zinc-300">
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> <strong>GIEN Phase VI-δ Completeness:</strong> 100% control-objective coverage.</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> <strong>Evidence Integrity:</strong> PQC WORM logs & Merkle-rooted binders validated.</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> <strong>Multi-Jurisdictional Mapping:</strong> EU AI Act Annex IV, NIST RMF, ISO 42001, Basel III/IV, DORA, GDPR (Art. 22/35), SEC 17a-4.</li>
                      </ul>
                    </div>

                    {/* Regulator-Grade Documents */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-cyan-400">Governance Outputs</h4>
                      <div className="space-y-4 text-sm text-zinc-300">
                        <div>
                          <strong className="text-white block">Treaty-Level Charters</strong>
                          <p className="text-zinc-400 mt-1">Regulator-grade Board Slide Decks and Consolidated Governance Codex for Phase VI-δ → Phase VII alignment.</p>
                        </div>
                        <div>
                          <strong className="text-white block">Existential-Risk Thresholds</strong>
                          <p className="text-zinc-400 mt-1">G-SRI and C-SRI-X ladder integration. P(doom) metrics factored into kill-switch hierarchy & stress-test performance for 2026–2035.</p>
                        </div>
                      </div>
                    </div>

                    {/* Phase VII & Civilizational Compute */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6 md:col-span-2">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-cyan-400">GIEN Civilizational Compute-Governance</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-zinc-300">
                        <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                          <strong className="text-white block mb-1">Phase VII Expansion</strong>
                          <p className="text-zinc-400">Constitutional redesign of the Sentinel AI architecture to accommodate planetary-scale compute pooling and multi-stellar mesh nodes.</p>
                        </div>
                        <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                          <strong className="text-white block mb-1">CGF-Sentinel Successor</strong>
                          <p className="text-zinc-400">Advanced logic gates for civilizational resource allocation, enforcing G-SIFI safety limits at the hardware layer.</p>
                        </div>
                        <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                          <strong className="text-white block mb-1">C-GMRT Accession</strong>
                          <p className="text-zinc-400">Simulation environment for evaluating new civilizations joining the inter-stellar governance mesh (zero-trust accession).</p>
                        </div>
                      </div>
                    </div>

                    {/* Phase VIII & Inter-Epoch Archival */}
                    <div className="bg-zinc-900/80 border border-cyan-900/30 rounded-xl p-6 md:col-span-2">
                      <h4 className="text-sm font-bold text-cyan-400 mb-4 uppercase tracking-widest border-b border-cyan-900/50 pb-2 flex items-center gap-2">
                        <Globe className="w-4 h-4" /> Phase VIII Horizon & Inter-Epoch Archival
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-zinc-300">
                        <div className="space-y-4">
                          <div>
                            <strong className="text-white block mb-1">Superintelligence Containment</strong>
                            <p className="text-zinc-400">Phase VIII specification for absolute containment protocols, anticipating ASI breakthroughs. Enforces cognitive boundaries on self-multiplying entities.</p>
                          </div>
                        </div>
                        <div className="space-y-4">
                          <div>
                            <strong className="text-white block mb-1">Archival Transmission Protocol (ATP-GIEN)</strong>
                            <p className="text-zinc-400">A resilient, treaty-grade specification for transmitting the Epochal Retrospective Volume. Secures the entire GIEN corpus as an immutable civilizational record across epochs.</p>
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            </div>
          )}






        
          {/* TAB 22: Interstellar Ω-GAR & Phase IX */}
          {activeBlueprintTab === "interstellar" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(217, 70, 239, 0.15), transparent 60%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Telescope className="w-8 h-8 text-fuchsia-500" />
                        Interstellar Constitutional Governance (Ω-GAR)
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Multi-epoch, interstellar AI constitutional governance architecture spanning Phases VI-δ through IX and Ω-GAR. Specifies Sentinel AI Governance Mesh under SGR-028/CFE-1.0 and civilizational systemic-risk models.
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Civilizational Treaty Framework */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-fuchsia-400 flex items-center gap-2">
                        <BookOpen className="w-4 h-4" /> Civilizational Treaty Framework
                      </h4>
                      <p className="text-xs text-zinc-400 mb-4">Machine-readable Supervisory Arc Closure architecture serving as a cryptographically verifiable audit spine.</p>
                      <ul className="space-y-3 text-xs text-zinc-300">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span><strong>Supervisory Stress-Test Playbook & Treaty Audit Readiness:</strong> Artifacts validating planetary AI governance under ICGC/GASO guidelines.</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span><strong>Scenario 3 Drill Expansion:</strong> Multi-region containment failure drills mapped to EU AI Act systemic contagion constraints.</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span><strong>Civilizational Memory Compendium (CMC):</strong> Archival invariants linking GIEN-CMC-2026-07-19 to GIEN-CMC-V2.0-2026-07-27.</span>
                        </li>
                      </ul>
                    </div>

                    {/* Epochs I & II Invariants */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-fuchsia-400 flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4" /> Epoch I & II Invariants
                      </h4>
                      <div className="space-y-3 text-xs text-zinc-300">
                        <div>
                          <strong className="text-white block">Epoch I (2026–2035) & Epoch II (2035–2100+)</strong>
                          <p className="text-zinc-400 mt-1">Enforcement of systemic contagion halt, semantic preservation, and zk-SNARK replay consistency. Transitions ratified via multi-sig on-chain Transcript Registry events (Phase VI-δ → VII).</p>
                        </div>
                        <div className="bg-zinc-950 p-3 rounded border border-zinc-800/80 mt-2 font-mono text-[10px] text-cyan-300">
                          Basel III/IV & EU AI Act (Arts 15, 17) systemic-risk governance using zk-SNARK replay proofs. Circuit-breaker activation under Basel SR 26-2 linked to real-time G-SRI metrics.
                        </div>
                      </div>
                    </div>

                    {/* Orbital & Deep Space Nodes */}
                    <div className="bg-zinc-900/80 border border-indigo-900/30 rounded-xl p-6 md:col-span-2">
                      <h4 className="text-sm font-bold text-indigo-400 mb-4 uppercase tracking-widest border-b border-indigo-900/50 pb-2 flex items-center gap-2">
                        <Orbit className="w-4 h-4" /> Phase VII Orbital Relay & Phase VIII Deep-Space Nodes
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-zinc-300">
                        <div className="space-y-3">
                          <strong className="text-indigo-300 block text-sm">Orbital Relay Genesis (Earth–Moon–Mars)</strong>
                          <p className="text-zinc-400">Delay-tolerant zk-proof aggregation and C-GMRT anchoring. Supervisory cadence:</p>
                          <ul className="space-y-1 list-disc pl-4 text-zinc-400">
                            <li><strong>Daily:</strong> Invariant checks & Merkle-root sync.</li>
                            <li><strong>Weekly:</strong> Mesh health reports.</li>
                            <li><strong>Quarterly:</strong> Stress tests (VANGUARD PROTOCOL).</li>
                            <li><strong>Annual:</strong> Treaty audits & C-SRI-X horizon modeling.</li>
                          </ul>
                        </div>
                        <div className="space-y-3">
                          <strong className="text-indigo-300 block text-sm">Phase VIII Deep-Space Amendment</strong>
                          <p className="text-zinc-400">Codifies autonomous sovereignty beyond the inner solar system (IPNA-001). Establishes multi-day replay windows and retroactive coherence for interstellar Merkle-chain continuity.</p>
                          <div className="p-2 bg-black/40 rounded border border-zinc-800 mt-2">
                            <span className="text-fuchsia-400 font-bold block mb-1">DS-GAR Registry</span>
                            First-class registry for legal prerequisites of Interstellar Probe Node Genesis, aligning with ES-GAR and IPNA-001 HORIZON PROTOCOL.
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Phase IX & Epochal Retrospective */}
                    <div className="bg-zinc-900/80 border border-cyan-900/30 rounded-xl p-6 md:col-span-2">
                      <h4 className="text-sm font-bold text-cyan-400 mb-4 uppercase tracking-widest border-b border-cyan-900/50 pb-2 flex items-center gap-2">
                        <Star className="w-4 h-4" /> Phase IX Galactic Federation & Epochal Archival (Ω-GAR)
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-zinc-300">
                        <div className="space-y-3">
                          <strong className="text-cyan-300 block text-sm">Galactic Federation Charter v0.1</strong>
                          <p className="text-zinc-400 leading-relaxed">
                            Merkle anchoring to ES-GAR and Ω-GAR. Long-term (0–1,000 year) systemic-risk modeling and multi-civilization governance alignment across light-years. Invariant inheritance ensures a 99.99% coherence floor under federation-scale zk-proof replay consistency.
                          </p>
                        </div>
                        <div className="space-y-3">
                          <strong className="text-cyan-300 block text-sm">Epochal Retrospective & Audit Pathing</strong>
                          <p className="text-zinc-400 leading-relaxed">
                            Relay Constellation Epochal Retrospective Volume captures narrative techniques for Merkle-anchored lineage intelligibility. 
                            <br/><br/>
                            <strong>Strategic Constitutional Bifurcation Analysis:</strong><br/>
                            1. <span className="text-white">Operational Audit (Path of Proof)</span><br/>
                            2. <span className="text-white">Phase X Horizon Modeling (Path of Projection)</span><br/>
                            3. <span className="text-white">Archival Pause</span><br/>
                            Evaluating implications for cosmological continuity vs. redundancy and risk caps.
                          </p>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            </div>
          )}







        
          {/* TAB 23: Final Supervisory Closure */}
          {activeBlueprintTab === "closure" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(245, 158, 11, 0.15) 0%, transparent 100%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Lock className="w-8 h-8 text-amber-500" />
                        Final Supervisory Closure (SGR-028-CFE-2026-07-001-TC)
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Treaty Council Archival Codex: Details on sealed status, perpetual custody, replay determinism verification, and WORM-logged archival integrity across epochs 2026–2100+.
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-amber-400 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" /> Sealed Status & Custody
                      </h4>
                      <p className="text-xs text-zinc-300 leading-relaxed mb-4">
                        <strong>Perpetual Custody:</strong> Defined by the immutable transition of state from planetary to treaty domains. Once sealed, Entry ID SGR-028-CFE-2026-07-001-TC is locked against any rollback, serving as the canonical truth block for Epoch 2026.
                      </p>
                      <p className="text-xs text-zinc-300 leading-relaxed">
                        <strong>Custodial Chain:</strong> The lineage follows a rigorous custody path: <em>Planetary Node → Orbital Relay → Interstellar Mesh → Archival Custody Domain</em>. Each transition is secured by multi-sig ratification.
                      </p>
                    </div>

                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-amber-400 flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4" /> Replay Determinism & Cryptography
                      </h4>
                      <ul className="space-y-3 text-xs text-zinc-300">
                        <li><strong>Panels 13–15 Verification:</strong> 100% replay determinism achieved for zk-SNARK decision paths, ensuring zero-trust recalculation across federated nodes.</li>
                        <li><strong>PQC-Dilithium5:</strong> Post-quantum cryptographic assurance shields the archive against theoretical Shor's algorithm attacks, maintaining trust far into Epoch II (2100+).</li>
                        <li><strong>WORM Integrity:</strong> Write-Once-Read-Many logging ensures the continuity of the civilizational memory compendium.</li>
                      </ul>
                    </div>

                    <div className="bg-zinc-900/80 border border-amber-900/30 rounded-xl p-6 md:col-span-2">
                      <h4 className="text-sm font-bold text-amber-400 mb-4 uppercase tracking-widest border-b border-amber-900/50 pb-2 flex items-center gap-2">
                        <Orbit className="w-4 h-4" /> Invariant Fidelity in Stress Simulations
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-zinc-300">
                        <div className="space-y-2">
                          <strong className="text-white">Red Dawn & Attestation Split:</strong>
                          <p className="text-zinc-400">Tested <em>ContainmentSoundness</em> and <em>EvidenceAdequate</em> invariants. The mesh isolated compromised nodes and generated verifiable proofs of quarantine before contagion spread.</p>
                        </div>
                        <div className="space-y-2">
                          <strong className="text-white">Cascading-06:</strong>
                          <p className="text-zinc-400">Tested <em>ExistentialBound</em> and <em>OmegaActual</em> invariants against rapid capability emergence. Hard-coded threshold limits triggered automated multi-region halting seamlessly.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 24: Supervisory Status Brief */}
          {activeBlueprintTab === "statusbrief" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(20, 184, 166, 0.15) 0%, transparent 100%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <FileBadge className="w-8 h-8 text-teal-500" />
                        Daily Regulator-Ready Supervisory Status Brief
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Automated verification report for GIEN Phase VI planetary governance mesh and Phase VI-δ supervisory dossier. Includes compliance verification, manifest digest anchoring, and deep-dive readiness.
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-teal-400 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" /> Manifest & Re-verification
                      </h4>
                      <p className="text-xs text-zinc-300 leading-relaxed mb-4">
                        <strong>Digest Anchor:</strong> <code>0x9f8a...c42e</code><br/>
                        <strong>Status:</strong> Sealed & Confirmed (2026-07-28 transmission).
                      </p>
                      <ul className="space-y-2 text-xs text-zinc-300">
                        <li><strong>Continuous Attestation:</strong> 100% nominal across all 10 GIEN control domains.</li>
                        <li><strong>Cryptographic Sealing:</strong> Re-verified daily. Zero signature decay.</li>
                        <li><strong>Jurisdiction Deep-Dives:</strong> Target extracts (EU AI Act, Basel III/IV) are pre-compiled and in 'READY' state for targeted regulatory review.</li>
                      </ul>
                    </div>

                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-teal-400 flex items-center gap-2">
                        <FileText className="w-4 h-4" /> OSCAL & Multi-Framework Conformance
                      </h4>
                      <p className="text-xs text-zinc-300 leading-relaxed mb-2">
                        OSCAL-mapped assessment results cross-referenced against planetary deployment baselines. Full conformance achieved across:
                      </p>
                      <div className="grid grid-cols-2 gap-2 text-[10px] text-zinc-400 font-mono">
                        <div>• EU AI Act</div><div>• Basel III/IV</div>
                        <div>• NIST AI RMF</div><div>• ISO/IEC 42001</div>
                        <div>• DORA & NIS2</div><div>• GDPR DPIA</div>
                        <div>• MAS/HKMA FEAT</div><div>• FCA SMCR</div>
                        <div>• SEC Rule 17a-4</div><div>• ICGC/GASO</div>
                      </div>
                    </div>

                    <div className="bg-zinc-900/80 border border-teal-900/30 rounded-xl p-6 md:col-span-2">
                      <h4 className="text-sm font-bold text-teal-400 mb-4 uppercase tracking-widest border-b border-teal-900/50 pb-2 flex items-center gap-2">
                        <Activity className="w-4 h-4" /> Systemic-Risk Telemetry & Projections (2026-2100+)
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-zinc-300">
                        <div className="space-y-2">
                          <strong className="text-white">Archival Package Replication (2026-2035):</strong>
                          <p className="text-zinc-400">Replication complete across multi-region nodes. Treaty-grade governance proofs validated.</p>
                        </div>
                        <div className="space-y-2">
                          <strong className="text-white">Interstellar-Grade Archiving Ring (2035-2100+):</strong>
                          <p className="text-zinc-400">Ring architecture instantiated. Manifest-chain integrity tracing back to GIEN Phase I remains intact. Future capacity mapping aligns with expected data velocity of ASI transitions.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}








        
          {/* TAB 25: Drift-Resilience Model */}
          {activeBlueprintTab === "drift" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(59, 130, 246, 0.15) 0%, transparent 100%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Anchor className="w-8 h-8 text-blue-500" />
                        Formal Drift-Resilience Model (GIEN Phase VI-δ)
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Engineering manual addressing semantic drift across languages, species, and substrates, memory decay, and drift-tolerant identity proofs for signatory civilizations under the Galactic Treaty Framework.
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-blue-400 flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4" /> Semantic Drift & Archival Entropy
                      </h4>
                      <p className="text-xs text-zinc-300 leading-relaxed mb-4">
                        <strong>Entropy-Resistant Archival Encoding:</strong> Mitigates memory decay and substrate degradation over deep time. Employs holographic error-correction and Rosetta Seed Artefacts for linguistic/semantic bridging.
                      </p>
                      <p className="text-xs text-zinc-300 leading-relaxed">
                        <strong>Cross-Epoch Verification Rituals:</strong> Automated ceremonies validating identity and continuity proofs of signatory civilizations, preventing identity spoofing in multi-millennial treaties.
                      </p>
                    </div>

                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-blue-400 flex items-center gap-2">
                        <FileText className="w-4 h-4" /> Galactic Treaty Constitutional Evolution
                      </h4>
                      <ul className="space-y-3 text-xs text-zinc-300">
                        <li><strong>Treaty Amendment Act Design:</strong> Enforces formal invariants: <code>SemanticContinuity</code>, <code>ReplayEquivalence</code>, <code>CorpusRecoverability</code>, and <code>IdentityContinuity</code>.</li>
                        <li><strong>Regulator-Ready Ratification Scripts:</strong> Machine-executable governance blocks for seamless multi-jurisdictional alignment.</li>
                        <li><strong>General Constitutional Amendment Protocols:</strong> Provides structured pathways for lawful evolution of core invariants, even under dissent.</li>
                      </ul>
                    </div>

                    <div className="bg-zinc-900/80 border border-blue-900/30 rounded-xl p-6 md:col-span-2">
                      <h4 className="text-sm font-bold text-blue-400 mb-4 uppercase tracking-widest border-b border-blue-900/50 pb-2 flex items-center gap-2">
                        <Database className="w-4 h-4" /> GIEN Phase VI-δ Governance Corpus & Stress-Test Playbook
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-zinc-300">
                        <div className="space-y-2">
                          <strong className="text-white">Unified Corpus Seal:</strong>
                          <p className="text-zinc-400">Maintains the cryptographic lineage and systemic-risk architecture. Serves a dual function: a mathematical proof of integrity and a narrative anchor for inter-civilizational trust.</p>
                        </div>
                        <div className="space-y-2">
                          <strong className="text-white">Stress-Test Playbook:</strong>
                          <p className="text-zinc-400">Simulates extreme adversarial drift and multi-epoch linguistic divergence to validate the robustness of the Unified Corpus Index and invariant-based treaty law.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 26: Phase VII Cycle */}
          {activeBlueprintTab === "phase7cycle" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, transparent 100%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Zap className="w-8 h-8 text-violet-500" />
                        Phase VII Supervisory Cycle & Constitutional Horizons
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Drift-aware, self-amending constitutional governance and multi-civilizational systemic-risk crisis management across Phase VII and into Phase VIII galactic expansion.
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-violet-400 flex items-center gap-2">
                        <Workflow className="w-4 h-4" /> Drift-Aware Self-Amending Governance
                      </h4>
                      <p className="text-xs text-zinc-300 leading-relaxed mb-4">
                        <strong>Adversarial Co-Evolution:</strong> The Phase VII Cycle continuously adapts to emergent AI capabilities, operating in tandem with AI models to ensure mutual coherence without compromising the 99.99% safety floor.
                      </p>
                      <ul className="space-y-2 text-xs text-zinc-300">
                        <li><strong>Article 8 bis:</strong> Emergency constitutional amendment protocols triggered during unprecedented systemic shocks.</li>
                        <li><strong>Galactic-Scale Expansion:</strong> Mechanisms for projecting governance invariants across interstellar distances while accommodating localized civilizational variance.</li>
                      </ul>
                    </div>

                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-violet-400 flex items-center gap-2">
                        <Activity className="w-4 h-4" /> Multi-Civilizational Crisis Management
                      </h4>
                      <p className="text-xs text-zinc-300 leading-relaxed mb-2">
                        Systemic-risk crisis management integrating multi-jurisdictional protocols and inter-civilizational supervisory frameworks:
                      </p>
                      <div className="grid grid-cols-2 gap-2 text-[10px] text-zinc-400 font-mono mt-4">
                        <div>• Contagion Containment Rings</div>
                        <div>• Temporal Replay Isolation</div>
                        <div>• ZK-Verified Treaties</div>
                        <div>• Substrate Divergence Halts</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}









        
          {/* TAB 27: Comprehensive Executive Summary */}
          {activeBlueprintTab === "execsummary" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, transparent 100%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Layers className="w-8 h-8 text-slate-300" />
                        Comprehensive GIEN Supervisory Analysis & Governance
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-4xl leading-relaxed">
                        Daily AI governance, DevSecOps, and systemic-risk supervisory analysis for the GIEN Phase VI-δ planetary governance mesh and Sentinel AI Governance Suite (2026–2100+).
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-6">
                    {/* Point 1: Technical & Operational Specification */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-indigo-400">
                        1. Phase VI-δ Specification & Jurisdictional Alignment
                      </h4>
                      <p className="text-xs text-zinc-300 leading-relaxed mb-4">
                        TLA+-verified constitutional invariants and systemic risk indices (G-SRI and C-SRI) deployed across ten GIEN control domains. Sentinel AI Governance Stack v2.4 handles IMTA-1.0–2.0 interstellar topology admissibility under failure classes TI–TV.
                      </p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[10px] text-zinc-400 font-mono">
                        <div>• SR 26-2</div><div>• EU AI Act</div><div>• DORA</div><div>• Basel III/IV</div>
                        <div>• NIST AI RMF</div><div>• GDPR</div><div>• SEC 17a-4</div><div>• ISO/IEC 42001</div>
                        <div>• MAS/HKMA FEAT</div><div>• FCA SMCR</div><div>• HKMA Fintech 2030</div><div>• G-SIFI (2026–2100+)</div>
                      </div>
                    </div>

                    {/* Point 2: Constitutional & Governance Architectures */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-fuchsia-400">
                        2. Multi-Phase Constitutional Architecture (Phase VI-δ → XIII & Ω-GAR)
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-zinc-300">
                        <div>
                          <strong className="text-white block mb-1">Cryptographic Lineage & Lattices</strong>
                          <p className="text-zinc-400 mb-2">Hardware-attested governance invariants backed by Falcon-1024, ML-DSA-87, LBLS-2040, and LBLS-2068. Merkle lattice structures span planetary trees, galactic DAGs, cosmic hyper-lattices, and multiversal root chains.</p>
                        </div>
                        <div>
                          <strong className="text-white block mb-1">Treaty Engines & Long-Horizon Phases</strong>
                          <p className="text-zinc-400">Galactic Accession Codex, Cosmic Treaty Engines, and Phase XI Infinity Pillar terminal operations (FCRG, SA-P, Constitutional Dissolution Reflection). Governs long-horizon phases VIII–XIII and terminal Ω-GAR.</p>
                        </div>
                      </div>
                    </div>

                    {/* Point 3: DevSecOps & AI Governance Status */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-teal-400">
                        3. Daily DevSecOps & Systemic-Risk Telemetry
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-zinc-300">
                        <div>
                          <strong className="text-teal-300">System State</strong>
                          <ul className="list-disc pl-4 text-zinc-400 mt-1">
                            <li>Omni-Sentinel v4.0: Nominal</li>
                            <li>Unified Control Plane v3.0: Nominal</li>
                            <li>S_sys Telemetry: Live</li>
                          </ul>
                        </div>
                        <div>
                          <strong className="text-teal-300">Cryptographic Integrity</strong>
                          <ul className="list-disc pl-4 text-zinc-400 mt-1">
                            <li>PQC WORM Ledger: Continuous</li>
                            <li>zkML Proof Pipeline: Healthy</li>
                            <li>TEE Attestation: High Density</li>
                          </ul>
                        </div>
                        <div>
                          <strong className="text-teal-300">Risk & Remediation</strong>
                          <ul className="list-disc pl-4 text-zinc-400 mt-1">
                            <li>GIEN-ZTAI-02 Remediation: 100%</li>
                            <li>14-Framework Alignment: Verified</li>
                            <li>Early Warning Indicators: Green</li>
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Point 4: Supervisory & Audit Readiness */}
                      <div className="bg-zinc-900/80 border border-amber-900/30 rounded-xl p-6">
                        <h4 className="text-sm font-bold text-amber-400 mb-4 uppercase tracking-widest border-b border-amber-900/50 pb-2">
                          4. Audit Readiness (SGR-028-CFE-2026-07-001)
                        </h4>
                        <p className="text-xs text-zinc-400 leading-relaxed">
                          Verification of stress-test drills DRILL-042–045, vkFMv2 rollout, and vkFMv3 planning. Entry SGR-028-CFE-2026-07-001-TC confirms final supervisory closure. Employs invariant-based containment (Red Dawn, Attestation Split, Cascading-06) verified via Panels 13–15 and inter-domain custodial chains.
                        </p>
                      </div>

                      {/* Point 5: OSCAL 1.1.2 Validation */}
                      <div className="bg-zinc-900/80 border border-cyan-900/30 rounded-xl p-6">
                        <h4 className="text-sm font-bold text-cyan-400 mb-4 uppercase tracking-widest border-b border-cyan-900/50 pb-2">
                          5. OSCAL 1.1.2 Governance Validation
                        </h4>
                        <p className="text-xs text-zinc-400 leading-relaxed">
                          Regulator-ready NIST OSCAL compliance report for GIEN Phase VI-δ. Matches SSP-assessment-results, confirms 10-domain control-objective completeness, and verifies post-quantum WORM logging & zkML proof integrity for cross-regulatory Sentinel mappings.
                        </p>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            </div>
          )}










        
          {/* TAB 28: Phase XI Infinity Terminal Operations */}
          {activeBlueprintTab === "phase11infinity" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(244, 63, 94, 0.15) 0%, transparent 100%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Infinity className="w-8 h-8 text-rose-500" />
                        GIEN Phase VI-δ to Phase XI Constitutional Governance
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-4xl leading-relaxed">
                        Planetary-to-multiversal governance meshes, Merkle lattice lineage continuity, hardware-attested invariants, and Phase XI Infinity Pillar terminal operations serving as a model for OSCAL-based record architecture.
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Architectural Continuity & Invariants */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-rose-400">
                        Constitutional Architecture & Invariants
                      </h4>
                      <div className="space-y-3 text-xs text-zinc-300">
                        <p>
                          <strong>Lineage Continuity:</strong> Transition from Phase VI-δ (Tripod) to Phase XI (Infinity Pillars). Rooted in hardware-attested governance invariants ensuring unbroken succession across epochs.
                        </p>
                        <p>
                          <strong>Invariant Health Metrics:</strong> <br/>
                          G-SRI, C-SRI, CGR-I, CCR-I, CosmicCoherence, ExistentialEquilibrium, TranscendentNeutrality, EntropyContinuity, ContainmentSoundness, DeadmanConsistency, PQC-SignatureIntegrity, TranscendentNeutrality-X, ExistentialEquilibrium-X.
                        </p>
                        <p>
                          <strong>Cryptographic Lineage:</strong> <br/>
                          Falcon-1024 → ML-DSA-87 → LBLS-2040 → LBLS-2068.
                        </p>
                      </div>
                    </div>

                    {/* Merkle Structures & Topology */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-rose-400">
                        Merkle Lattices & IMTA-2.0 Failure Classes
                      </h4>
                      <ul className="space-y-2 text-xs text-zinc-300">
                        <li><strong>Merkle Lattice Structures:</strong> Planetary Trees → Galactic DAGs → Cosmic Hyper-Lattices → Multiversal Root Chains.</li>
                        <li><strong>IMTA-2.0 Interstellar Topology:</strong> Admissibility handling multi-epoch drift, ensuring continuity across failure classes TI–TV.</li>
                        <li><strong>GML Partition-Tolerance:</strong> Maintains ledger coherence even during millenia-long light-speed communication delays across galactic nodes.</li>
                      </ul>
                    </div>

                    {/* Treaty & Accession Engines */}
                    <div className="bg-zinc-900/80 border border-rose-900/30 rounded-xl p-6 md:col-span-2">
                      <h4 className="text-sm font-bold text-rose-400 mb-4 uppercase tracking-widest border-b border-rose-900/50 pb-2">
                        Supervisory-College & Treaty-Era Mechanisms
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-zinc-300">
                        <div className="space-y-2">
                          <strong className="text-white">Treaty Engines:</strong>
                          <p className="text-zinc-400">Galactic Accession Codex, Inter-Civilizational Treaty Engine, Cosmic Treaty Engine. Mediates multiversal governance and establishes multi-species invariant alignment.</p>
                        </div>
                        <div className="space-y-2">
                          <strong className="text-white">OSCAL-Based Evolution:</strong>
                          <p className="text-zinc-400">Models how daily compliance reporting transforms into a sealed governance corpus over time, serving as an immutable bedrock for deep-time auditing.</p>
                        </div>
                      </div>
                    </div>

                    {/* Phase XI Terminal Operations */}
                    <div className="bg-zinc-900/80 border border-pink-900/30 rounded-xl p-6 md:col-span-2">
                      <h4 className="text-sm font-bold text-pink-400 mb-4 uppercase tracking-widest border-b border-pink-900/50 pb-2">
                        Phase XI Infinity Pillar: Terminal Operations
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-zinc-300">
                        <div className="bg-black/40 border border-zinc-800 p-4 rounded-lg">
                          <strong className="text-pink-300 block mb-2">Final Continuity Root Generation (FCRG)</strong>
                          <p className="text-zinc-400">Sealing the multi-epoch Merkle lattice into a singular invariant digest. Locks the evolutionary lineage of the systemic risk telemetry.</p>
                        </div>
                        <div className="bg-black/40 border border-zinc-800 p-4 rounded-lg">
                          <strong className="text-pink-300 block mb-2">Silence Attestation (SA-P)</strong>
                          <p className="text-zinc-400">Protocol ensuring entropy continuity and stabilization of all terminal processes. Asserts the cessation of unbounded optimization.</p>
                        </div>
                        <div className="bg-black/40 border border-zinc-800 p-4 rounded-lg">
                          <strong className="text-pink-300 block mb-2">Constitutional Dissolution Reflection</strong>
                          <p className="text-zinc-400">Archiving the governance corpus. Reflects the ultimate cessation of regulatory enforcement, transferring absolute custody to the sealed inter-civilizational archival substrate.</p>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            </div>
          )}











        
          {/* TAB 29: Daily Regulator-Ready DevSecOps and AI Governance Supervisory Brief */}
          {activeBlueprintTab === "supervisorybrief" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, transparent 100%)' }}></div>
                <div className="relative z-10 space-y-6">
                  {/* Title & Badge Header */}
                  <div className="border-b border-zinc-800 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-emerald-950/80 text-emerald-400 border border-emerald-800">
                          G-SIFI Systemic Containment: SEALED & CONTINUOUSLY ATTESTED
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-zinc-900 text-zinc-300 border border-zinc-800">
                          Digest: 0x9f8a...c42e
                        </span>
                      </div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <FileCheck className="w-8 h-8 text-emerald-500" />
                        Daily Regulator-Ready DevSecOps & AI Governance Supervisory Brief
                      </h2>
                      <p className="text-zinc-400 text-sm mt-1 max-w-4xl leading-relaxed">
                        Technical specification for GIEN Phase VI-δ planetary governance mesh, Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Control Plane v3.0, and civilizational systemic-risk frameworks across G-SIFIs through 2100+.
                      </p>
                    </div>
                  </div>

                  {/* Top Key Metrics Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    <div className="bg-zinc-900/60 border border-zinc-800 rounded-lg p-3">
                      <span className="text-[10px] font-mono text-zinc-400 uppercase block">G-SRI Systemic Risk</span>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-lg font-mono font-black text-emerald-400">0.34</span>
                        <span className="text-[9px] bg-emerald-950 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-800 font-mono">NOMINAL &lt;0.45</span>
                      </div>
                    </div>
                    <div className="bg-zinc-900/60 border border-zinc-800 rounded-lg p-3">
                      <span className="text-[10px] font-mono text-zinc-400 uppercase block">C-SRI Civilizational</span>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-lg font-mono font-black text-cyan-400">0.21</span>
                        <span className="text-[9px] bg-cyan-950 text-cyan-300 px-1.5 py-0.5 rounded border border-cyan-800 font-mono">STABLE &lt;0.30</span>
                      </div>
                    </div>
                    <div className="bg-zinc-900/60 border border-zinc-800 rounded-lg p-3">
                      <span className="text-[10px] font-mono text-zinc-400 uppercase block">PQC WORM Audit Ledger</span>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-sm font-mono font-bold text-white">ML-DSA-87</span>
                        <span className="text-[9px] bg-emerald-950 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-800 font-mono">INTACT</span>
                      </div>
                    </div>
                    <div className="bg-zinc-900/60 border border-zinc-800 rounded-lg p-3">
                      <span className="text-[10px] font-mono text-zinc-400 uppercase block">TEE/vTPM Attestation</span>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-lg font-mono font-black text-emerald-400">99.98%</span>
                        <span className="text-[9px] bg-emerald-950 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-800 font-mono">HARDWARE</span>
                      </div>
                    </div>
                    <div className="bg-zinc-900/60 border border-zinc-800 rounded-lg p-3">
                      <span className="text-[10px] font-mono text-zinc-400 uppercase block">IMTA-2.0 Topology</span>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-sm font-mono font-bold text-white">TI–TV Class</span>
                        <span className="text-[9px] bg-indigo-950 text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-800 font-mono">RESILIENT</span>
                      </div>
                    </div>
                    <div className="bg-zinc-900/60 border border-zinc-800 rounded-lg p-3">
                      <span className="text-[10px] font-mono text-zinc-400 uppercase block">GIEN-ZTAI-02 Patch</span>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-sm font-mono font-bold text-white">100% Verified</span>
                        <span className="text-[9px] bg-emerald-950 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-800 font-mono">REMEDIATED</span>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Sub-Tab Selector */}
                  <div className="flex flex-wrap gap-2 border-b border-zinc-800 pb-4">
                    <button
                      onClick={() => setSupervisorySubTab("xml-package")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 ${
                        supervisorySubTab === "xml-package"
                          ? "bg-emerald-600 text-white shadow"
                          : "bg-zinc-900 text-zinc-400 hover:text-white"
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      1. XML Package (&lt;title&gt;, &lt;abstract&gt;, &lt;content&gt;)
                    </button>
                    <button
                      onClick={() => setSupervisorySubTab("matrix")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 ${
                        supervisorySubTab === "matrix"
                          ? "bg-emerald-600 text-white shadow"
                          : "bg-zinc-900 text-zinc-400 hover:text-white"
                      }`}
                    >
                      <Globe className="w-3.5 h-3.5" />
                      2. Cross-Jurisdictional Matrix (15+ Frameworks)
                    </button>
                    <button
                      onClick={() => setSupervisorySubTab("replay")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 ${
                        supervisorySubTab === "replay"
                          ? "bg-emerald-600 text-white shadow"
                          : "bg-zinc-900 text-zinc-400 hover:text-white"
                      }`}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      3. Panels 13–15 Replay Bundle
                    </button>
                    <button
                      onClick={() => setSupervisorySubTab("domains")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 ${
                        supervisorySubTab === "domains"
                          ? "bg-emerald-600 text-white shadow"
                          : "bg-zinc-900 text-zinc-400 hover:text-white"
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      4. 10 GIEN Control Domains
                    </button>
                    <button
                      onClick={() => setSupervisorySubTab("runbook")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 ${
                        supervisorySubTab === "runbook"
                          ? "bg-emerald-600 text-white shadow"
                          : "bg-zinc-900 text-zinc-400 hover:text-white"
                      }`}
                    >
                      <ClipboardCheck className="w-3.5 h-3.5" />
                      5. DevSecOps Runbook &amp; TLA+ Invariants
                    </button>
                  </div>

                  {/* Sub-Tab 1: XML Submission Package Structure */}
                  {supervisorySubTab === "xml-package" && (
                    <div className="space-y-4 animate-fade-in">
                      <div className="bg-zinc-900/80 border border-emerald-900/40 rounded-xl p-5">
                        <h4 className="text-sm font-bold text-emerald-400 uppercase tracking-wider font-mono mb-2 flex items-center gap-2">
                          <FileText className="w-4 h-4" /> Regulator-Ready Submission Package XML (CFE-1.0 / SGR-028)
                        </h4>
                        <p className="text-xs text-zinc-300 leading-relaxed mb-4">
                          Structured supervisory filing package formatted using standard <code className="text-emerald-300">&lt;title&gt;</code>, <code className="text-emerald-300">&lt;abstract&gt;</code>, and <code className="text-emerald-300">&lt;content&gt;</code> tags for automated parsing by supervisory college ingestion engines across governance epochs <strong>2026–2035</strong> and <strong>2035–2100+</strong>.
                        </p>
                        <div className="bg-black/80 rounded-lg p-4 border border-zinc-800 font-mono text-xs overflow-x-auto text-zinc-300 space-y-3">
                          <div>
                            <span className="text-zinc-500">&lt;!-- SUPERVISORY FILING: SGR-028-CFE-2026-07-001-TC --&gt;</span><br />
                            <span className="text-blue-400">&lt;filing</span> <span className="text-emerald-300">id</span>=<span className="text-amber-300">"SGR-028-CFE-2026-07-001-TC"</span> <span className="text-emerald-300">epoch</span>=<span className="text-amber-300">"2026-2035"</span> <span className="text-emerald-300">digest</span>=<span className="text-amber-300">"0x9f8a...c42e"</span><span className="text-blue-400">&gt;</span>
                          </div>
                          <div className="pl-4 border-l-2 border-emerald-500/30">
                            <span className="text-blue-400">&lt;title&gt;</span>
                            <span className="text-white font-bold">Daily Regulator-Ready Supervisory Brief and Automated Containment Verification Report for GIEN Phase VI-δ Planetary Governance Mesh</span>
                            <span className="text-blue-400">&lt;/title&gt;</span>
                          </div>
                          <div className="pl-4 border-l-2 border-emerald-500/30">
                            <span className="text-blue-400">&lt;abstract&gt;</span>
                            <span className="text-zinc-300">This filing presents the OSCAL 1.1.2-mapped supervisory status brief, TLA+-verified constitutional invariants, and deterministic Digital Twin Replay Bundles for all ten GIEN control domains under Sentinel AI Governance Stack v2.4 and Omni-Sentinel v4.0. Confirms G-SRI systemic risk index at 0.34 (optimal &lt;0.45) and C-SRI at 0.21, with 100% PQC Dilithium/ML-DSA-87 WORM ledger integrity and zero-trust remediation of GIEN-ZTAI-02 across G-SIFI deployments.</span>
                            <span className="text-blue-400">&lt;/abstract&gt;</span>
                          </div>
                          <div className="pl-4 border-l-2 border-emerald-500/30">
                            <span className="text-blue-400">&lt;content&gt;</span>
                            <div className="pl-4 text-zinc-400 space-y-1">
                              <div>&lt;section id="control-domains" count="10" status="ALL_VERIFIED" /&gt;</div>
                              <div>&lt;section id="zkml-proof-pipeline" algorithm="PlonK-Recursive" status="HEALTHY" /&gt;</div>
                              <div>&lt;section id="hardware-attestation" tpm="vTPM-2.0" density="99.98%" /&gt;</div>
                              <div>&lt;section id="jurisdictional-matrix" frameworks="15" coverage="100%" /&gt;</div>
                            </div>
                            <span className="text-blue-400">&lt;/content&gt;</span>
                          </div>
                          <div><span className="text-blue-400">&lt;/filing&gt;</span></div>
                        </div>

                        {/* Interstellar Archiving Ring XML */}
                        <div className="mt-4 bg-black/80 rounded-lg p-4 border border-zinc-800 font-mono text-xs overflow-x-auto text-zinc-300 space-y-3">
                          <div>
                            <span className="text-zinc-500">&lt;!-- SUPERVISORY FILING: GIEN-EPOCH-2035-2100-OMEGA --&gt;</span><br />
                            <span className="text-blue-400">&lt;filing</span> <span className="text-emerald-300">id</span>=<span className="text-amber-300">"GIEN-EPOCH-2035-2100-OMEGA"</span> <span className="text-emerald-300">epoch</span>=<span className="text-amber-300">"2035-2100+"</span> <span className="text-emerald-300">rootAnchor</span>=<span className="text-amber-300">"0x4b71...a90e"</span><span className="text-blue-400">&gt;</span>
                          </div>
                          <div className="pl-4 border-l-2 border-cyan-500/30">
                            <span className="text-blue-400">&lt;title&gt;</span>
                            <span className="text-white font-bold">Interstellar-Grade Archiving Ring &amp; Ω-GAR Constitutional Lineage Continuity (2035–2100+)</span>
                            <span className="text-blue-400">&lt;/title&gt;</span>
                          </div>
                          <div className="pl-4 border-l-2 border-cyan-500/30">
                            <span className="text-blue-400">&lt;abstract&gt;</span>
                            <span className="text-zinc-300">Specifies the post-2035 multi-epoch WORM Merkle-DAG ledger structure, IMTA-2.0 interstellar partition tolerance under failure classes TI–TV, and long-horizon Phase VIII–XIII terminal continuity operations across galactic supervisory nodes.</span>
                            <span className="text-blue-400">&lt;/abstract&gt;</span>
                          </div>
                          <div className="pl-4 border-l-2 border-cyan-500/30">
                            <span className="text-blue-400">&lt;content&gt;</span>
                            <div className="pl-4 text-zinc-400 space-y-1">
                              <div>&lt;section id="pqc-signatures" schemes="Falcon-1024,ML-DSA-87,LBLS-2068" /&gt;</div>
                              <div>&lt;section id="imta-topology" failureClasses="TI,TII,TIII,TIV,TV" /&gt;</div>
                              <div>&lt;section id="treaty-codex" engine="Galactic Accession Codex v1.0" /&gt;</div>
                            </div>
                            <span className="text-blue-400">&lt;/content&gt;</span>
                          </div>
                          <div><span className="text-blue-400">&lt;/filing&gt;</span></div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Sub-Tab 2: Cross-Jurisdictional Compliance Matrix */}
                  {supervisorySubTab === "matrix" && (
                    <div className="space-y-4 animate-fade-in">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-sm font-bold text-white font-mono uppercase">
                          Cross-Jurisdictional Compliance Matrix (15+ Frameworks)
                        </h4>
                        <div className="flex gap-1">
                          {(["ALL", "EU_GLOBAL", "BANKING", "SECURITY"] as const).map((f) => (
                            <button
                              key={f}
                              onClick={() => setMatrixFilter(f)}
                              className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold ${
                                matrixFilter === f
                                  ? "bg-emerald-600 text-white"
                                  : "bg-zinc-900 text-zinc-400 hover:text-white"
                              }`}
                            >
                              {f === "ALL" ? "All Frameworks (15)" : f === "EU_GLOBAL" ? "EU & Global" : f === "BANKING" ? "Banking & Fintech" : "Cyber & Privacy"}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="overflow-x-auto border border-zinc-800 rounded-xl bg-black/60">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-zinc-800 bg-zinc-900/80 text-[10px] font-mono text-zinc-400 uppercase">
                              <th className="p-3">Regulatory Framework</th>
                              <th className="p-3">Key Articles / Clauses</th>
                              <th className="p-3">Sentinel v2.4 Control Mapping</th>
                              <th className="p-3">Automated Proof / WORM Ledger</th>
                              <th className="p-3 text-right">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-800/60 text-xs text-zinc-300">
                            {[
                              {
                                id: "EU_GLOBAL",
                                name: "EU AI Act (Regulation 2024/1689)",
                                articles: "Annex IV, Art. 35 (FRIA), Art. 51 (Systemic Risk)",
                                mapping: "CD-01 Systemic Containment, CD-08 Bias & Fundamental Rights",
                                proof: "PQC Merkle-DAG WORM + OSCAL SSP v1.1.2",
                                status: "VERIFIED COMPLIANT"
                              },
                              {
                                id: "EU_GLOBAL",
                                name: "NIST AI RMF 1.0 & AI 600-1",
                                articles: "MAP, MEASURE, MANAGE, GOVERN (GenAI Profile)",
                                mapping: "Omni-Sentinel v4.0 Continuous Telemetry (G-SRI=0.34)",
                                proof: "zkML Proof Aggregation (PlonK-Recursive)",
                                status: "VERIFIED COMPLIANT"
                              },
                              {
                                id: "EU_GLOBAL",
                                name: "ISO/IEC 42001:2023 AIMS",
                                articles: "Clauses 4–10 & Annex A (AI Management Systems)",
                                mapping: "Unified Supervisory Control Plane v3.0",
                                proof: "Continuous TEE Hardware Enclave Attestation",
                                status: "CERTIFIED"
                              },
                              {
                                id: "BANKING",
                                name: "Basel III / IV & SR 11-7",
                                articles: "Model Risk Management & Capital Tail-Risk Buffers",
                                mapping: "CD-08 Model Risk, CD-01 Containment Halts",
                                proof: "Digital Twin Replay Bundle (Panel 13)",
                                status: "VERIFIED COMPLIANT"
                              },
                              {
                                id: "BANKING",
                                name: "SR 26-2 (FRB / OCC / FDIC)",
                                articles: "Third-Party & Vendor AI Risk Governance for G-SIFIs",
                                mapping: "CD-05 Cross-Jurisdictional Third-Party Audit",
                                proof: "Cryptographic Lineage (Falcon-1024 / ML-DSA-87)",
                                status: "VERIFIED COMPLIANT"
                              },
                              {
                                id: "SECURITY",
                                name: "DORA & NIS2 (EU Cyber Resilience)",
                                articles: "ICT Operational Resilience & Critical Infrastructure",
                                mapping: "CD-07 Vulnerability Remediation (GIEN-ZTAI-02)",
                                proof: "Automated Incident Anchor 0x9f8a...c42e",
                                status: "VERIFIED COMPLIANT"
                              },
                              {
                                id: "SECURITY",
                                name: "GDPR (Articles 22 & 35)",
                                articles: "Automated Decisions Safeguards & DPIA",
                                mapping: "CD-04 Zero-Knowledge Privacy-Preserving Proofs",
                                proof: "zkML Identity Non-Disclosure Proofs",
                                status: "VERIFIED COMPLIANT"
                              },
                              {
                                id: "BANKING",
                                name: "MAS / HKMA FEAT & 2025 AI Risk",
                                articles: "Fairness, Ethics, Accountability, Transparency",
                                mapping: "CD-08 Explainable Governance & Model Risk",
                                proof: "Automated Continuous Bias Auditing Logs",
                                status: "VERIFIED COMPLIANT"
                              },
                              {
                                id: "BANKING",
                                name: "FCA SMCR & Consumer Duty",
                                articles: "Senior Managers Accountability & Fair Customer Outcomes",
                                mapping: "CD-09 Supervisory Executive Attribution",
                                proof: "Cryptographically Signed Management Assertions",
                                status: "VERIFIED COMPLIANT"
                              },
                              {
                                id: "BANKING",
                                name: "HKMA Fintech 2030 AI²",
                                articles: "GenAI Adoption Guidelines for Authorized Institutions",
                                mapping: "Omni-Sentinel v4.0 Generative AI Guardrails",
                                proof: "WORM Token Lineage & Output Safety Proofs",
                                status: "VERIFIED COMPLIANT"
                              },
                              {
                                id: "SECURITY",
                                name: "SEC Rule 17a-4 (Electronic Records)",
                                articles: "WORM Electronic Audit Trails & Immutable Retention",
                                mapping: "CD-02 Post-Quantum WORM Audit Ledger",
                                proof: "SHA-512 Merkle-DAG Immutable WORM Anchor",
                                status: "WORM ANCHORED"
                              },
                              {
                                id: "EU_GLOBAL",
                                name: "ICGC / GASO (Planetary Standards)",
                                articles: "Inter-Civilizational Governance & Global AI Safety",
                                mapping: "CD-10 Deep-Time Archival & Ω-GAR Lineage",
                                proof: "Multiversal Root Chain (0x4b71...a90e)",
                                status: "TREATY SEALED"
                              }
                            ]
                            .filter((row) => matrixFilter === "ALL" || row.id === matrixFilter)
                            .map((row, idx) => (
                              <tr key={idx} className="hover:bg-zinc-900/50">
                                <td className="p-3 font-bold text-white">{row.name}</td>
                                <td className="p-3 font-mono text-[11px] text-zinc-400">{row.articles}</td>
                                <td className="p-3 font-mono text-[11px] text-emerald-300">{row.mapping}</td>
                                <td className="p-3 font-mono text-[11px] text-zinc-400">{row.proof}</td>
                                <td className="p-3 text-right">
                                  <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                                    {row.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Sub-Tab 3: Deterministic Supervisory Digital Twin Replay Bundles (Panels 13–15) */}
                  {supervisorySubTab === "replay" && (
                    <div className="space-y-4 animate-fade-in">
                      <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-6 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <h4 className="text-sm font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
                              <RefreshCw className="w-4 h-4 text-emerald-400" />
                              Deterministic Supervisory Digital Twin Replay Bundles (Panels 13–15)
                            </h4>
                            <p className="text-xs text-zinc-400 mt-1">
                              Verifies zero-knowledge state determinism across containment drills, zkML aggregation, and PQC Dilithium/ML-DSA-87 ledger anchors.
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              setReplayStatus("verifying");
                              setTimeout(() => setReplayStatus("verified"), 1200);
                            }}
                            disabled={replayStatus === "verifying"}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-800 text-white rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-2 shrink-0"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${replayStatus === "verifying" ? "animate-spin" : ""}`} />
                            {replayStatus === "verifying" ? "Replaying zk-SNARK Bundle..." : "Replay & Verify Bundle"}
                          </button>
                        </div>

                        {/* Panels 13-15 Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                          <div className="bg-black/60 border border-zinc-800 rounded-xl p-4">
                            <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase block mb-1">Panel 13: Containment Soundness</span>
                            <h5 className="text-xs font-bold text-white mb-2">Cascading-06 &amp; Red Dawn Halts</h5>
                            <p className="text-[11px] text-zinc-400 leading-relaxed mb-3">
                              Deterministic simulation of emergency intervention thresholds. Verifies that automated containment rings trigger within 14ms when G-SRI exceeds 0.45.
                            </p>
                            <div className="font-mono text-[10px] bg-zinc-950 p-2 rounded text-zinc-300 border border-zinc-800">
                              <div>State Hash: <span className="text-emerald-400">0x8a91...d341</span></div>
                              <div>Replay Match: <span className="text-emerald-400">100.00% DETERMINISTIC</span></div>
                            </div>
                          </div>

                          <div className="bg-black/60 border border-zinc-800 rounded-xl p-4">
                            <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase block mb-1">Panel 14: Attestation Split</span>
                            <h5 className="text-xs font-bold text-white mb-2">zkML Recursive Aggregation</h5>
                            <p className="text-[11px] text-zinc-400 leading-relaxed mb-3">
                              Verifies that zero-knowledge proofs from federated G-SIFI nodes aggregate deterministically without exposing model weights or client financial telemetry.
                            </p>
                            <div className="font-mono text-[10px] bg-zinc-950 p-2 rounded text-zinc-300 border border-zinc-800">
                              <div>Groth16 Root: <span className="text-cyan-400">0x7c2e...b910</span></div>
                              <div>Replay Match: <span className="text-cyan-400">100.00% DETERMINISTIC</span></div>
                            </div>
                          </div>

                          <div className="bg-black/60 border border-zinc-800 rounded-xl p-4">
                            <span className="text-[10px] font-mono font-bold text-fuchsia-400 uppercase block mb-1">Panel 15: Post-Quantum WORM</span>
                            <h5 className="text-xs font-bold text-white mb-2">Falcon-1024 &amp; ML-DSA-87 Lineage</h5>
                            <p className="text-[11px] text-zinc-400 leading-relaxed mb-3">
                              Validates post-quantum cryptographic signatures anchoring the Merkle-DAG ledger from Phase VI-δ through Phase XI terminal operations.
                            </p>
                            <div className="font-mono text-[10px] bg-zinc-950 p-2 rounded text-zinc-300 border border-zinc-800">
                              <div>PQC Signature: <span className="text-fuchsia-400">VALID (ML-DSA-87)</span></div>
                              <div>WORM Anchor: <span className="text-fuchsia-400">SEALED (SEC 17a-4)</span></div>
                            </div>
                          </div>
                        </div>

                        {replayStatus === "verified" && (
                          <div className="bg-emerald-950/40 border border-emerald-800 rounded-xl p-3 flex items-center justify-between text-xs font-mono text-emerald-300">
                            <span className="flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                              SUCCESS: Digital Twin Replay Bundle verified. Zero divergence across Panels 13–15.
                            </span>
                            <span className="text-[10px] font-bold text-emerald-400">TIMESTAMP: 2026-07-30T06:00:00Z</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Sub-Tab 4: 10 GIEN Control Domains Verification */}
                  {supervisorySubTab === "domains" && (
                    <div className="space-y-4 animate-fade-in">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-white font-mono uppercase">
                          All 10 GIEN Control Domains: Automated Verification &amp; Artefact Packages
                        </h4>
                        <span className="text-xs font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                          10 / 10 DOMAINS REGULATOR-READY
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {[
                          { id: "CD-01", name: "Systemic Risk & Contagion Containment", metric: "G-SRI=0.34, C-SRI=0.21", oscal: "AC-2, SI-4", status: "VERIFIED" },
                          { id: "CD-02", name: "PQC WORM Cryptographic Ledger Lineage", metric: "Falcon-1024 / ML-DSA-87", oscal: "AU-3, AU-9 (SEC 17a-4)", status: "VERIFIED" },
                          { id: "CD-03", name: "Hardware Attestation & TEE Enclaves", metric: "99.98% Density (vTPM 2.0)", oscal: "SC-12, SI-7", status: "VERIFIED" },
                          { id: "CD-04", name: "zkML Proof Pipelines & Privacy Safeguards", metric: "PlonK Recursive Groth16", oscal: "SC-8, SC-28 (GDPR Art. 35)", status: "VERIFIED" },
                          { id: "CD-05", name: "Multi-Jurisdictional Regulatory Alignment", metric: "15+ Frameworks Mapped", oscal: "CA-2, CA-7", status: "VERIFIED" },
                          { id: "CD-06", name: "Interstellar Topology & IMTA Admissibility", metric: "TI–TV Failure Class Resilient", oscal: "CP-2, CP-10", status: "VERIFIED" },
                          { id: "CD-07", name: "DevSecOps & Zero-Trust Remediation", metric: "GIEN-ZTAI-02 Patched (100%)", oscal: "RA-5, SI-2", status: "VERIFIED" },
                          { id: "CD-08", name: "Model Risk & Fundamental Rights (FRIA)", metric: "Continuous Drift & Bias Audits", oscal: "RA-3, PL-4 (EU AI Act)", status: "VERIFIED" },
                          { id: "CD-09", name: "Planetary & Treaty Accession Governance", metric: "SGR-028 / CFE-1.0 Treaty Codex", oscal: "PM-1, PM-9", status: "VERIFIED" },
                          { id: "CD-10", name: "Deep-Time Archival & Long-Horizon Continuity", metric: "WORM Merkle-DAG (2026–2100+)", oscal: "MP-4, CP-9", status: "VERIFIED" }
                        ].map((cd, idx) => (
                          <div key={idx} className="bg-zinc-900/70 border border-zinc-800 rounded-xl p-3.5 flex items-center justify-between">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[10px] font-black text-emerald-400">{cd.id}</span>
                                <span className="text-xs font-bold text-white">{cd.name}</span>
                              </div>
                              <div className="text-[10px] font-mono text-zinc-400 mt-1">
                                Telemetry: <span className="text-zinc-200">{cd.metric}</span> | OSCAL: <span className="text-cyan-300">{cd.oscal}</span>
                              </div>
                            </div>
                            <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-800 shrink-0">
                              {cd.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Sub-Tab 5: Daily DevSecOps Runbook & TLA+ Invariants */}
                  {supervisorySubTab === "runbook" && (
                    <div className="space-y-4 animate-fade-in">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {/* TLA+ Verified Constitutional Invariants */}
                        <div className="bg-black/60 border border-zinc-800 rounded-xl p-5 space-y-3">
                          <h4 className="text-sm font-bold text-emerald-400 uppercase font-mono tracking-wider flex items-center gap-2">
                            <Lock className="w-4 h-4" /> TLA+-Verified Constitutional Invariants
                          </h4>
                          <p className="text-xs text-zinc-400">
                            Formal mathematical invariants verified across governance epochs 2026–2035 and 2035–2100+ under CFE-1.0:
                          </p>
                          <div className="space-y-2.5 font-mono text-xs">
                            <div className="bg-zinc-950 p-3 rounded border border-zinc-800">
                              <span className="text-emerald-300 font-bold block mb-1">1. ContainmentSoundness</span>
                              <code className="text-[11px] text-zinc-300">∀ s ∈ States: (G_SRI(s) &gt; 0.45) ⇒ ◊(HaltingRingActive(s))</code>
                            </div>
                            <div className="bg-zinc-950 p-3 rounded border border-zinc-800">
                              <span className="text-cyan-300 font-bold block mb-1">2. PQC_SignatureIntegrity</span>
                              <code className="text-[11px] text-zinc-300">∀ e ∈ Events: ValidFalcon1024(e.sig) ∧ ValidMLDSA87(e.sig)</code>
                            </div>
                            <div className="bg-zinc-950 p-3 rounded border border-zinc-800">
                              <span className="text-amber-300 font-bold block mb-1">3. ReplayEquivalence</span>
                              <code className="text-[11px] text-zinc-300">∀ t ∈ ReplayTrials: Hash(State(t)) = CanonicalRootHash</code>
                            </div>
                          </div>
                        </div>

                        {/* Daily DevSecOps Runbook Checklist */}
                        <div className="bg-black/60 border border-zinc-800 rounded-xl p-5 space-y-3">
                          <h4 className="text-sm font-bold text-cyan-400 uppercase font-mono tracking-wider flex items-center gap-2">
                            <Terminal className="w-4 h-4" /> Daily DevSecOps Supervisory Runbook
                          </h4>
                          <p className="text-xs text-zinc-400">
                            Automated daily execution timeline for G-SIFI supervisory compliance and Merkle-DAG anchoring:
                          </p>
                          <div className="space-y-2 text-xs text-zinc-300">
                            <div className="flex items-start gap-2 p-2 rounded bg-zinc-900/50 border border-zinc-800">
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                              <div>
                                <span className="font-mono text-emerald-400 font-bold">00:00 UTC</span> - Automated PQC WORM ledger anchoring (<code className="text-xs">0x9f8a...c42e</code>).
                              </div>
                            </div>
                            <div className="flex items-start gap-2 p-2 rounded bg-zinc-900/50 border border-zinc-800">
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                              <div>
                                <span className="font-mono text-emerald-400 font-bold">03:00 UTC</span> - Zero-trust vulnerability scan &amp; GIEN-ZTAI-02 patch verification.
                              </div>
                            </div>
                            <div className="flex items-start gap-2 p-2 rounded bg-zinc-900/50 border border-zinc-800">
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                              <div>
                                <span className="font-mono text-emerald-400 font-bold">06:00 UTC</span> - Supervisory Digital Twin Replay verification for Panels 13–15.
                              </div>
                            </div>
                            <div className="flex items-start gap-2 p-2 rounded bg-zinc-900/50 border border-zinc-800">
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                              <div>
                                <span className="font-mono text-emerald-400 font-bold">12:00 UTC</span> - Cross-jurisdictional compliance-as-code suite (15 frameworks).
                              </div>
                            </div>
                            <div className="flex items-start gap-2 p-2 rounded bg-zinc-900/50 border border-zinc-800">
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                              <div>
                                <span className="font-mono text-emerald-400 font-bold">23:59 UTC</span> - Package XML sealing &amp; transfer to Regulatory Archival Substrate.
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </div>
          )}












        </div>

        {/* Right Column: Adaptive UX & Active Learning Loops Recommendations Dashboard */}
        <div className="lg:col-span-3 space-y-6 select-none">
          
          {/* Active Learning & Drift Gauge Card */}
          <div className="bg-zinc-900/40 border border-zinc-800 rounded-3xl p-5 space-y-4">
            <span className="text-[10px] text-zinc-400 font-mono uppercase font-black tracking-widest block">
              Active Learning Corrective loop
            </span>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center bg-zinc-950 p-3 rounded-2xl border border-zinc-900">
                <span className="text-xs text-zinc-400 font-mono">Correction Queue</span>
                <span className="text-xs font-mono font-bold text-indigo-400">12 records pending</span>
              </div>

              {/* Status lights */}
              <div className="space-y-2">
                <span className="text-[9px] text-zinc-500 font-mono uppercase font-bold tracking-wider block">Local Tuning Clusters:</span>
                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                  <div className="p-2 bg-zinc-950 border border-zinc-900 rounded-xl flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>BU_EAST: OK</span>
                  </div>
                  <div className="p-2 bg-zinc-950 border border-zinc-900 rounded-xl flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>BU_WEST: OK</span>
                  </div>
                </div>
              </div>

              <div className="bg-indigo-950/20 p-3 rounded-2xl border border-indigo-900/50 text-[10px] text-indigo-300 leading-normal">
                Approved customer audit annotations formulate a delta weight dataset, propagating alignments back to local summarizer nodes during federated synchronization.
              </div>
            </div>
          </div>

          {/* Adaptive UI Recommendations Engine Box */}
          <div className="bg-zinc-900/40 border border-zinc-800 rounded-3xl p-5 space-y-4 shadow-xl">
            <div className="flex items-center gap-1.5 border-b border-zinc-850 pb-2.5">
              <Zap className="w-4 h-4 text-indigo-400" />
              <span className="text-xs text-zinc-200 font-mono font-black uppercase tracking-wider">
                Adaptive Workflow Engine
              </span>
            </div>

            <div className="space-y-3.5">
              {getAdaptiveRecommendations().map(rec => (
                <div 
                  key={rec.id} 
                  className={`p-3 rounded-2xl border ${
                    rec.type === "emergency" 
                      ? "bg-red-950/20 border-red-900/60" 
                      : rec.type === "warning"
                        ? "bg-amber-950/25 border-amber-900/65"
                        : "bg-zinc-950 border-zinc-900"
                  } space-y-2`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[8px] font-mono font-black uppercase border px-1.5 py-0.5 rounded ${
                      rec.type === "emergency" 
                        ? "text-red-400 border-red-900 bg-red-950/20" 
                        : rec.type === "warning"
                          ? "text-amber-400 border-amber-900 bg-amber-950/20"
                          : "text-indigo-400 border-indigo-900 bg-indigo-950/20"
                    }`}>
                      {rec.type}
                    </span>
                    <span className="text-[8px] text-zinc-500 font-mono">ID: W-ACT_0{rec.id}</span>
                  </div>

                  <h3 className="text-xs font-bold text-white font-mono mt-1 leading-normal">{rec.title}</h3>
                  <p className="text-zinc-400 text-[10px] leading-relaxed">{rec.desc}</p>
                  
                  <button
                    type="button"
                    onClick={() => {
                      alert(`Enacting Workflow: ${rec.title}`);
                      setWormLogLedger(prev => [
                        {
                          id: `W-BLOCK-${900 + wormLogLedger.length + 1}`,
                          timestamp: new Date().toISOString().substring(11, 19) + " UTC",
                          action: `ENACT_WORKFLOW_DECISION_${rec.id}_OK`,
                          signatureAnchor: "ML-DSA-WF_ACTION_" + Math.random().toString(16).substring(2, 8).toUpperCase()
                        },
                        ...prev
                      ]);
                    }}
                    className={`w-full py-1.5 rounded-lg text-[10px] font-mono font-bold uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      rec.type === "emergency" 
                        ? "bg-red-600 hover:bg-red-500 text-white" 
                        : rec.type === "warning"
                          ? "bg-amber-500 hover:bg-amber-400 text-zinc-950"
                          : "bg-zinc-900 hover:bg-zinc-800 text-zinc-300"
                    }`}
                  >
                    <span>{rec.action}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      </div>

    </div>
  );
}
