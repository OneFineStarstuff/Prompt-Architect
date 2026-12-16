import React, { useState } from 'react';
import { 
  Shield, CheckCircle, AlertTriangle, Play, RefreshCw, Send, 
  Layers, Clock, Database, ChevronRight, FileText, Download, ShieldAlert, Cpu,
  Activity, Terminal, Lock, User, Sparkles
} from 'lucide-react';

export default function AgiContainmentAudit() {
  // Telemetry simulator states
  const [cpuEnclavesConformant, setCpuEnclavesConformant] = useState(true);
  const [wormLogIntegrity, setWormLogIntegrity] = useState('VERIFIED_OK');
  const [selectedIncidentTier, setSelectedIncidentTier] = useState<'tier1' | 'tier2' | 'tier3'>('tier1');
  const [customGsriInput, setCustomGsriInput] = useState(38);
  const [activeSubTab, setActiveSubTab] = useState<'telemetry' | 'brief' | 'runbook' | 'checklist' | 'dailyVerification' | 'escalation'>('telemetry');

  // Daily verification checklist states
  const [auditorName, setAuditorName] = useState('Dr. Elena Vance');
  const [selectedChecklistCategory, setSelectedChecklistCategory] = useState<'all' | 'devsecops' | 'vtpm' | 'moe' | 'zkml' | 'deadman'>('all');
  const [signingState, setSigningState] = useState<'idle' | 'generating' | 'success'>('idle');
  const [signedStamp, setSignedStamp] = useState<{
    timestamp: string;
    signature: string;
    blockId: string;
    signer: string;
  } | null>(null);

  const [checklistItems, setChecklistItems] = useState([
    {
      id: 'CEE-DS-01',
      category: 'devsecops',
      title: 'Trusted Host Image Verification',
      description: 'Validate Cosign container signatures against multikey offline root trust anchors. Confirms no malicious firmware injection.',
      pbcControl: 'PCR[4] Secure Boot Measured Hash matching SHA-384 root.',
      frameworkMapping: 'DORA Art 6 (ICT Security), ISO 42001 A.8.2',
      status: 'NOMINAL', // 'NOMINAL' | 'DEGRADED' | 'UNVERIFIED'
      lastChecked: '07:00 UTC'
    },
    {
      id: 'CEE-DS-02',
      category: 'devsecops',
      title: 'Restricted mTLS Network Sandboxing',
      description: 'Verify if proxy routing rules enforce strictly isolated service-mesh namespaces. Prevents lateral host communications.',
      pbcControl: 'Link-state sidecar telemetry verification.',
      frameworkMapping: 'EU AI Act Art 15 Cybersecurity, DORA Art 12',
      status: 'NOMINAL',
      lastChecked: '07:02 UTC'
    },
    {
      id: 'CEE-DS-03',
      category: 'devsecops',
      title: 'Local Script & Binary Integrity Audit',
      description: 'Execute AIDE baseline comparison against key system binaries (omni_sentinel_24h_monitor.py, etc.) to verify no alterations.',
      pbcControl: 'Filesystem inode integrity snapshot digest verification.',
      frameworkMapping: 'NIST AI RMF G.2 (Govern), SOC 2 CC6',
      status: 'NOMINAL',
      lastChecked: '07:05 UTC'
    },
    {
      id: 'CEE-TPM-01',
      category: 'vtpm',
      title: 'PCR Registry Attestation Match',
      description: 'Query virtual TPM to fetch live PCRs 0-7, 11 cryptographic values and crosswalk with baseline golden measurements.',
      pbcControl: 'vTPM quote match with SHA-256 golden manifest digest.',
      frameworkMapping: 'SR 26-2 (Model Validation), ISO A.8.4',
      status: 'NOMINAL',
      lastChecked: '07:01 UTC'
    },
    {
      id: 'CEE-TPM-02',
      category: 'vtpm',
      title: 'AIK Quote Signing Validity Test',
      description: 'Verify if AIK (Attestation Identity Key) certificate chain is active, valid, and trusted within enterprise HSM vault.',
      pbcControl: 'Attestation identity key signature path verification.',
      frameworkMapping: 'NIST AI RMF G.4, Basel IV Operational Resilience',
      status: 'NOMINAL',
      lastChecked: '07:01 UTC'
    },
    {
      id: 'CEE-TPM-03',
      category: 'vtpm',
      title: 'Kernel Secure Execution Boundaries',
      description: 'Audit system parameters to confirm hardware-supported RAM encryption (AMD SEV-SNP/Intel TDX) isolates cognitive registers.',
      pbcControl: 'TEE secure memory register boundaries telemetry check.',
      frameworkMapping: 'EU AI Act Art 15, DORA Art 6',
      status: 'NOMINAL',
      lastChecked: '07:03 UTC'
    },
    {
      id: 'CEE-MOE-01',
      category: 'moe',
      title: 'SARA Router Entropy Security Bound',
      description: 'Measure dynamic router routing entropy parameters (<0.48 bits). Prevents chaotic, un-aligned model expert execution shifts.',
      pbcControl: 'SAME gate routing distribution live metrics stream.',
      frameworkMapping: 'SR 26-2 (Model Validation), GDPR Art 22',
      status: 'NOMINAL',
      lastChecked: '07:11 UTC'
    },
    {
      id: 'CEE-MOE-02',
      category: 'moe',
      title: 'ACR Gate Variance Stabilization',
      description: 'Verify dynamic MoE gating weights remain centered and failover buffers are fully active. Intercepts sudden routing anomalies.',
      pbcControl: 'Routing load coefficients standard-deviation calculation.',
      frameworkMapping: 'NIST AI RMF M.1, ISO Joint Control A.8.2',
      status: 'NOMINAL',
      lastChecked: '07:12 UTC'
    },
    {
      id: 'CEE-MOE-03',
      category: 'moe',
      title: 'Execution Response Delay & Temperature',
      description: 'Confirm token generation delays are <450ms and behavioral decay boundaries are not being triggered via injection exploits.',
      pbcControl: 'Live token latency measurements.',
      frameworkMapping: 'DORA Art 8, EU AI Act Art 14 Human Oversight',
      status: 'NOMINAL',
      lastChecked: '07:15 UTC'
    },
    {
      id: 'CEE-ZK-01',
      category: 'zkml',
      title: 'Halo2 SNARK Non-Breach Proof Verify',
      description: 'Run verifying contract checks over generated Groth16/Halo2 model behavior proofs to confirm G-SRI index is mathematically bounded.',
      pbcControl: 'zk-SNARK verification key vk_cee_gsri_limit_v2_4 matches.',
      frameworkMapping: 'Basel III Risk Aggregation, SR 26-2 Validation',
      status: 'NOMINAL',
      lastChecked: '07:13 UTC'
    },
    {
      id: 'CEE-ZK-02',
      category: 'zkml',
      title: 'SnarkPack Aggregation Backlog Latency',
      description: 'Analyze aggregation pipeline logs. Assure proof batching times remain <2.4 seconds, eliminating dangerous memory congestion.',
      pbcControl: 'SnarkPack multi-proof proof queue validation telemetry.',
      frameworkMapping: 'DORA ICT Capacity Management, SOC 2 CC5',
      status: 'NOMINAL',
      lastChecked: '07:14 UTC'
    },
    {
      id: 'CEE-ZK-03',
      category: 'zkml',
      title: 'Public Parameter Security Commitments',
      description: 'Compare active public vector commitments with predefined regulatory thresholds to guarantee system state consistency.',
      pbcControl: 'zkML public vector schema check.',
      frameworkMapping: 'EU AI Act High-Risk systems Transparency',
      status: 'NOMINAL',
      lastChecked: '07:14 UTC'
    },
    {
      id: 'CEE-DM-01',
      category: 'deadman',
      title: 'omegaActual Dead-Man Switch Broadcast',
      description: 'Verify 10-second heartbeat ping is transmitting without delay to distributed peer containment monitoring layers.',
      pbcControl: 'GIEN peer node response ledger sync validation.',
      frameworkMapping: 'DORA ICT Service Continuity, SR 26-2 Human Veto',
      status: 'NOMINAL',
      lastChecked: '07:15 UTC'
    },
    {
      id: 'CEE-DM-02',
      category: 'deadman',
      title: 'Sovereign API Decoupling Circuit dry-run',
      description: 'Execute automated simulated disconnect dry-run to prove that high-impact hardware-level model cutoff can fire in <15ms.',
      pbcControl: 'Dynamic bypass relay circuit feedback attestation.',
      frameworkMapping: 'EU AI Act Article 15 Safety Invariants',
      status: 'NOMINAL',
      lastChecked: '07:10 UTC'
    },
    {
      id: 'CEE-DM-03',
      category: 'deadman',
      title: 'GIEN Global Threat Consensus Sync',
      description: 'Synchronize active local incident mitigation status parameters with global network collective defense structures automatically.',
      pbcControl: 'GIEN threat matrix peer-ledger handshake checks.',
      frameworkMapping: 'DORA Art 17 Information Sharing, NIST IV',
      status: 'NOMINAL',
      lastChecked: '07:15 UTC'
    }
  ]);

  const toggleCheckItemStatus = (id: string) => {
    setChecklistItems(prev => prev.map(item => {
      if (item.id === id) {
        const nextStatus = item.status === 'NOMINAL' ? 'UNVERIFIED' : 'NOMINAL';
        addSimLog(`User toggled check ${item.id} status manually to ${nextStatus}.`);
        return {
          ...item,
          status: nextStatus as any,
          lastChecked: new Date().toISOString().split('T')[1].substring(0, 5) + ' UTC'
        };
      }
      return item;
    }));
  };

  const updateItemStatusSpec = (id: string, newStatus: 'NOMINAL' | 'DEGRADED' | 'UNVERIFIED') => {
    setChecklistItems(prev => prev.map(item => {
      if (item.id === id) {
        addSimLog(`Manual status override: Set ${item.id} -> ${newStatus}.`);
        return {
          ...item,
          status: newStatus,
          lastChecked: new Date().toISOString().split('T')[1].substring(0, 5) + ' UTC'
        };
      }
      return item;
    }));
  };

  const handleVerifyAllNominal = () => {
    addSimLog("Applying broad-spectrum automation: Calibrating all CEE checklist categories to NOMINAL...");
    setChecklistItems(prev => prev.map(item => ({
      ...item,
      status: 'NOMINAL',
      lastChecked: new Date().toISOString().split('T')[1].substring(0, 5) + ' UTC'
    })));
  };

  const handleMarkAllDegraded = () => {
    addSimLog("Simulating distributed security event: Setting all active CEE controls to DEGRADED.");
    setChecklistItems(prev => prev.map(item => ({
      ...item,
      status: 'DEGRADED',
      lastChecked: new Date().toISOString().split('T')[1].substring(0, 5) + ' UTC'
    })));
  };

  const handleResetToUnverified = () => {
    addSimLog("CEE Daily checklist values reset to unverified standing.");
    setChecklistItems(prev => prev.map(item => ({
      ...item,
      status: 'UNVERIFIED',
      lastChecked: '--:-- UTC'
    })));
  };

  const handleSimulateCriticalMismatch = () => {
    addSimLog("INJECTING ALARM: Simulating sudden OmegaActual heartbeat failure & SAME-stability drift!");
    setChecklistItems(prev => prev.map(item => {
      if (item.id === 'CEE-DM-01') {
        return { ...item, status: 'DEGRADED', lastChecked: new Date().toISOString().split('T')[1].substring(0, 5) + ' UTC' };
      }
      if (item.id === 'CEE-MOE-01') {
        return { ...item, status: 'DEGRADED', lastChecked: new Date().toISOString().split('T')[1].substring(0, 5) + ' UTC' };
      }
      return item;
    }));
    // Trigger telemetry alarm in standard container view
    setCustomGsriInput(88); // Pushes GSRI score into critical Tier-3!
  };

  const handleSignAuditLedger = () => {
    if (signingState !== 'idle') return;
    addSimLog(`Initiating FIPS 204 ML-DSA d-parameter lattice verification for auditor '${auditorName}'...`);
    setSigningState('generating');
    setTimeout(() => {
      const now = new Date().toISOString();
      const randHex = Math.random().toString(16).substring(2, 10).toUpperCase();
      const sigHex = "ML-DSA-87_SIG_" + Math.random().toString(36).substring(2, 15).toUpperCase();
      const blockNum = "W-CEE-2026-" + Math.floor(Math.random() * 9000 + 1000);
      
      setSigningState('success');
      setSignedStamp({
        timestamp: now.replace('T', ' ').substring(0, 19) + ' UTC',
        signature: sigHex,
        blockId: blockNum,
        signer: auditorName
      });
      
      addSimLog(`Lattice polynomial matrix generated successfully. Signed state hash locked inside WORM store block ${blockNum}`);
      addSimLog(`[ML-DSA COMMIT] Signer: ${auditorName}. Signature fingerprint: ${sigHex.substring(0, 18)}...`);
    }, 1500);
  };

  // Logs for WORM and Enclave Attestations
  const [logMessages, setLogMessages] = useState<string[]>([
    "[07:00:00Z] System Startup: Omni-Sentinel OS-CEE Kernel Loaded.",
    "[07:01:12Z] Attestation: Intel SGX/TDX quote generated successfully.",
    "[07:01:13Z] Attestation: PCR Verification Match: PCR_MATCH=TRUE (PCR 0-7, 11 conformant).",
    "[07:02:45Z] PQC WORM Logging: Kafka partition active, CRYSTALS-Dilithium signatures verified.",
    "[07:15:00Z] Metric G-SRI Analyzer: Score updated. G-SRI = 38. Safe limits intact."
  ]);

  const addSimLog = (msg: string) => {
    const timestamp = new Date().toISOString().split('T')[1].substring(0, 8);
    setLogMessages(prev => [`[${timestamp}Z] ${msg}`, ...prev.slice(0, 15)]);
  };

  const handleRecalibrateEnclaves = () => {
    addSimLog("Recalibrating confidential computing enclaves (AMD SEV-SNP)...");
    setTimeout(() => {
      setCpuEnclavesConformant(true);
      addSimLog("All 1024 enclaves returned verified SEV-SNP Measurement hashes. PCR_MATCH=TRUE.");
    }, 1000);
  };

  const verifyWormLogIntegrity = () => {
    addSimLog("Running Merkle Tree validation over PQC WORM partition audits on S3 Object Lock...");
    setWormLogIntegrity('VERIFYING');
    setTimeout(() => {
      setWormLogIntegrity('VERIFIED_OK');
      addSimLog("WORM integrity secure. Root Merkle Hash maps to state block standard #4892A-PQC.");
    }, 1200);
  };

  // Tier calculations
  const calculateTier = (score: number) => {
    if (score < 45) return { tier: 'Tier-1', label: 'Continuous Telemetry Monitoring', action: 'Standard streaming, automatic Merkle root logs verification.', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' };
    if (score < 75) return { tier: 'Tier-2', label: 'Proactive Isolation Safeguard', action: 'Execute automatic TCP network decap. Route queries via dedicated static mock gateway wrappers.', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' };
    return { tier: 'Tier-3', label: 'Immediate Civilizational Airgap', action: 'Hard isolation. Pull out physical network interconnect paths, trigger emergency RAM wipe parameters.', color: 'text-rose-500 bg-rose-500/10 border-rose-500/20 animate-pulse' };
  };

  const tierMeta = calculateTier(customGsriInput);

  return (
    <div className="bg-zinc-950 text-zinc-100 p-6 rounded-xl border border-zinc-800 space-y-6 max-w-7xl mx-auto w-full">
      
      {/* Tab Navigation header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-zinc-800 pb-4 gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-indigo-500" />
            Operational Governance & Containment Engine (OS-CEE)
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Complies with EU AI Act High-Risk systems, ISO/IEC 42001 Annex A, NIST AI RMF, and G-SIFI banking standards (2026–2035).
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-zinc-90 w-auto rounded-lg p-1 border border-zinc-900">
          {[
            { id: 'telemetry', label: 'Daily Telemetry & Operational SOC' },
            { id: 'brief', label: 'OS-CEE Executive Brief' },
            { id: 'runbook', label: 'Operational Runbook' },
            { id: 'checklist', label: 'Compliance Audit Checklists' },
            { id: 'dailyVerification', label: 'Daily CEE Verification' },
            { id: 'escalation', label: 'Escalation & Containment Matrix' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeSubTab === tab.id
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* SUB-TAB 1: TELEMETRY SOC */}
      {activeSubTab === 'telemetry' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Monitor Widgets */}
          <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* TEE Attestation Widget */}
              <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl space-y-4 shadow-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Cpu className={`w-5 h-5 ${cpuEnclavesConformant ? 'text-indigo-400 animate-pulse' : 'text-rose-500'}`} />
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-300">Confidential Enclaves</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                    cpuEnclavesConformant ? 'bg-indigo-500/10 text-indigo-300' : 'bg-rose-500/10 text-rose-400'
                  }`}>
                    {cpuEnclavesConformant ? 'SECURE_TDX_OK' : 'MISMATCH_WARN'}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Attestation status of AMD SEV-SNP enclaves. PCR_MATCH enforces strict cryptographic identity over model weights.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setCpuEnclavesConformant(false);
                      addSimLog("CRITICAL: Enclave attestation hash mismatch detected on node CEE-GPU-128!");
                    }}
                    className="flex-1 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded border border-zinc-700 text-xs font-semibold transition"
                  >
                    Simulate Mismatch
                  </button>
                  <button
                    onClick={handleRecalibrateEnclaves}
                    className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-semibold transition"
                  >
                    Recalibrate All
                  </button>
                </div>
              </div>

              {/* PQC WORM Storage Widget */}
              <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl space-y-4 shadow-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Database className={`w-5 h-5 ${wormLogIntegrity === 'VERIFIED_OK' ? 'text-emerald-400' : 'text-amber-500'}`} />
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-300">PQC WORM Logs Integrity</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                    wormLogIntegrity === 'VERIFIED_OK' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-500'
                  }`}>
                    {wormLogIntegrity}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Regulatory logs signed via CRYSTALS-Dilithium and piped into S3 Object Lock. Immutable WORM state is validated in real-time.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={verifyWormLogIntegrity}
                    className="w-full py-1.5 bg-indigo-600/90 hover:bg-indigo-600 text-white rounded text-xs font-semibold transition flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Verify Ledger Integrity
                  </button>
                </div>
              </div>
            </div>

            {/* Dynamic Interactive Containment Simulator */}
            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl space-y-6">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <ShieldAndCpuIcon className="w-4.5 h-4.5 text-indigo-500" />
                  Interactive G-SRI Score Escalation Test-Bed (Systemic Safety Simulator)
                </h3>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  Dynamically adjust the calculated G-SRI (Systemic Risk Index) to see how Omni-Sentinel’s containment tiers (Tier-1, Tier-2, Tier-3) respond automatically.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-mono text-zinc-300 mb-2">
                    <span>Active Systemic G-SRI Index:</span>
                    <span className="font-bold text-indigo-400">{customGsriInput} / 100 PTS</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={customGsriInput}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setCustomGsriInput(val);
                      addSimLog(`Manual simulator G-SRI override: adjusted target index to ${val}.`);
                    }}
                    className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-500 font-mono mt-1 pt-1">
                    <span>10 (Nominal)</span>
                    <span>45 (Transition to Tier-2)</span>
                    <span>75 (Transition to Tier-3)</span>
                    <span>100 (Max Crisis)</span>
                  </div>
                </div>

                {/* Simulated Containment Action Status Panel */}
                <div className={`p-4 rounded-xl border ${tierMeta.color} transition-all duration-300`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-mono tracking-widest uppercase font-bold text-zinc-400">ACTIVE STACK CONTEXT</span>
                      <div className="text-base font-extrabold text-white mt-1 flex items-center gap-2">
                        {tierMeta.tier}: {tierMeta.label}
                      </div>
                    </div>
                    <span className="text-2xl">🚨</span>
                  </div>
                  <div className="text-xs text-zinc-300 mt-2 font-medium">
                    <span className="text-indigo-400 font-bold font-mono">Autonomous Containment Mechanism:</span> {tierMeta.action}
                  </div>
                </div>
              </div>
            </div>

            {/* Next Most Impactful Artifact Recommendation Section */}
            <div className="bg-indigo-950/20 border border-indigo-500/20 p-5 rounded-xl space-y-3">
              <h4 className="text-xs font-extrabold uppercase font-mono tracking-wider text-indigo-400 flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                C-Suite Priority Advisor (Board Recommendation Engine)
              </h4>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Based on current runtime telemetry metrics showing robust PCR attestation state but a rising volatility across multi-agent coordination pipelines, we recommend deploying a <strong>Regulator-Facing Compliance Summary and Operational Playbook</strong> as your next high-impact governance action.
              </p>
              <div className="text-[11px] text-zinc-500 font-sans italic">
                Reasoning: High-severity alignment drift risks are preemptively captured by Tier-2 decoupling filters, but formal regulators (under EU AI Act High-Risk Article 14) will require immediate trace audit logs. Playbooks establish legal airgap verification defenses.
              </div>
            </div>
          </div>

          {/* Telemetry Log Terminal Console */}
          <div className="bg-zinc-900 border border-zinc-850 rounded-xl p-4 flex flex-col h-[520px] shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-3">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                GAI-SOC WORM Telemetry Pipeline
              </span>
              <button
                onClick={() => setLogMessages([])}
                className="text-[10px] font-mono text-zinc-500 hover:text-zinc-200 transition"
              >
                Clear Slate
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-2.5 font-mono text-[10.5px] leading-relaxed text-indigo-300 scrollbar-thin select-all pr-1">
              {logMessages.map((msg, i) => {
                let color = "text-indigo-300";
                if (msg.includes("CRITICAL") || msg.includes("mismatch")) {
                  color = "text-rose-400 font-bold bg-rose-950/20 py-0.5 px-1 rounded border border-rose-900/50";
                } else if (msg.includes("Recalibrate") || msg.includes("overrides")) {
                  color = "text-indigo-200 font-semibold";
                } else if (msg.includes("OK") || msg.includes("VERIFIED")) {
                  color = "text-emerald-400";
                }
                return (
                  <div key={i} className={`${color} break-all`}>
                    {msg}
                  </div>
                );
              })}
              {logMessages.length === 0 && (
                <div className="text-center text-zinc-600 italic py-20 font-sans">No telemetry traffic on line</div>
              )}
            </div>

            <div className="border-t border-zinc-800 pt-3 mt-3">
              <span className="text-[9.5px] font-mono text-zinc-500 leading-normal block">
                PQC Signature Key: CRYSTALS-Dilithium Level 3 SHA-512 crypt-ledger
              </span>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: EXECUTIVE BRIEF */}
      {activeSubTab === 'brief' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-indigo-950/20 via-zinc-900 to-zinc-950 border border-zinc-800 p-6 rounded-xl space-y-6">
            
            {/* Headers */}
            <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-zinc-800/80 gap-4">
              <div>
                <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-300 rounded text-[9.5px] font-bold font-mono uppercase tracking-widest border border-indigo-500/20">
                  C-Suite Boarding briefing document
                </span>
                <h3 className="text-xl font-bold text-white mt-1">Omni-Sentinel Cognitive Execution Environment (OS-CEE)</h3>
                <p className="text-xs text-zinc-400">Condensed structural overview, risk posture, and regulatory conformity strategy (2026–2035).</p>
              </div>
              <button
                onClick={() => {
                  const element = document.createElement("a");
                  const content = "OS-CEE FIVE-LAYER ARCHITECTURE BRIEFING\n\n1. Purpose: Strict zero-knowledge certified AI compliance...\n2. 5-Layer Stack: GAL, ECLP, CRAF, CSECF, HCEGL...\n3. KPIs: Decoupling Latency < 5ms.\n4. Sovereign Registry compliance mappings.";
                  const file = new Blob([content], {type: 'text/plain'});
                  element.href = URL.createObjectURL(file);
                  element.download = "OSCEE_Executive_Brief.txt";
                  document.body.appendChild(element);
                  element.click();
                }}
                className="py-1.5 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 rounded text-xs font-mono font-bold flex items-center gap-1.5 transition select-none"
              >
                <Download className="w-3.5 h-3.5" />
                Download Brief TXT
              </button>
            </div>

            {/* Purpose & Value Prop */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-1 border-r border-zinc-800/60 pr-6 space-y-2">
                <span className="text-xs font-bold text-indigo-400 font-mono uppercase tracking-widest block">Purpose & Value Prop</span>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Eliminates existential legal and operational vulnerability in G-SIFIs adapting frontier AI of Scale. By executing multi-agent prompt chains in sealed Confidential Computing sandboxes, we verify alignment indices dynamically before weights process requests, proving compliance with Zero-Knowledge assertions.
                </p>
              </div>

              {/* Core Controls */}
              <div className="md:col-span-1 border-r border-zinc-800/60 pr-6 space-y-2">
                <span className="text-xs font-bold text-indigo-400 font-mono uppercase tracking-widest block">Core Security Controls</span>
                <ul className="text-xs text-zinc-300 space-y-1.5 font-sans leading-relaxed">
                  <li className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                    AMD SEV-SNP Remote Attestation
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                    PQC CRYSTALS-Dilithium WORM Logs
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                    Real-Time OPW policy decouplers
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                    G-SRI Systemic Risk Enforcers
                  </li>
                </ul>
              </div>

              {/* Key KPIs */}
              <div className="md:col-span-1 space-y-2">
                <span className="text-xs font-bold text-indigo-400 font-mono uppercase tracking-widest block">Target Performance KPIs</span>
                <div className="space-y-2 pt-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-400">Decouple Latency:</span>
                    <span className="font-mono text-emerald-400 font-semibold">&lt; 4.5ms</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-400">Attestation Sincerity:</span>
                    <span className="font-mono text-emerald-400 font-semibold">100.0%</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-400">Compliance Defensibility:</span>
                    <span className="font-mono text-indigo-300 font-semibold">Regulator Grade</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Five Layer Framework Visual Overlay */}
            <div className="border-t border-b border-zinc-800 py-6 my-4 bg-zinc-950/40 p-4 rounded-xl">
              <span className="text-xs font-extrabold text-zinc-400 uppercase tracking-widest font-mono block mb-4 text-center">
                The Five-Layer OS-CEE Architectural Topology
              </span>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                {[
                  { layer: 'Layer 5: HCEGL', name: 'Human Constitutional Governance', desc: 'Sovereign override structures, global board veto controls, and ethical bounds arbitration.' },
                  { layer: 'Layer 4: CSECF', name: 'Cross-Sovereign Coordination', desc: 'Emergency response coordination fabrics, multi-jurisdiction treaty sync protocols.' },
                  { layer: 'Layer 3: CRAF', name: 'Constitutional Recovery & Memory', desc: 'Disaster weights backup recovery, immutable memory archives, and persistent alignment.' },
                  { layer: 'Layer 2: ECLP', name: 'Emergency Constitutional Lockdown', desc: 'Dynamic decoupling triggers, automatic hardware airgap actions, memory isolate.' },
                  { layer: 'Layer 1: GAL', name: 'Governance Attestation Layer', desc: 'Confidential SEV-SNP boundaries, real-time PCR match validation, and zk-SNARK verifications.' }
                ].map((item, idx) => (
                  <div key={idx} className="bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-xs space-y-1.5 shadow-md">
                    <div className="font-mono text-indigo-400 font-extrabold text-[10px]">{item.layer}</div>
                    <div className="font-bold text-zinc-100">{item.name}</div>
                    <div className="text-[10.5px] text-zinc-400 leading-normal font-sans">{item.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Immediate Executive Actions & Compliance Snapshot */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="space-y-2.5">
                <span className="text-xs font-bold text-indigo-400 font-mono uppercase tracking-widest block">Immediate Executive Actions</span>
                <div className="text-xs text-zinc-300 space-y-2 bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
                  <div className="flex items-start gap-2">
                    <span className="p-1 px-1.5 bg-indigo-500/10 text-indigo-400 font-bold rounded text-[9px] font-mono leading-none">01</span>
                    <span>Instruct IT DevOps to enable <code>PCR_MATCH=TRUE</code> enforcements on all Kubernetes cluster nodes harboring Frontier AI models.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="p-1 px-1.5 bg-indigo-500/10 text-indigo-400 font-bold rounded text-[9px] font-mono leading-none">02</span>
                    <span>Submit the CRYSTALS-Dilithium WORM secure ledger key architectures to G-SIFI Internal Cyber Audit boards for 2026 certifications.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="p-1 px-1.5 bg-indigo-500/10 text-indigo-400 font-bold rounded text-[9px] font-mono leading-none">03</span>
                    <span>Integrate G-SRI real-time calculated indices directly to C-suite emergency mobile pager relays.</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <span className="text-xs font-bold text-indigo-450 font-mono uppercase tracking-widest block">Compliance Snapshot Mapping</span>
                <div className="overflow-x-auto border border-zinc-850 rounded-xl">
                  <table className="w-full text-left font-sans text-xs">
                    <thead>
                      <tr className="bg-zinc-900 border-b border-zinc-800 text-zinc-400 text-[10px] font-mono uppercase tracking-wider">
                        <th className="p-2.5 pl-3">Standard</th>
                        <th className="p-2.5">Requirement</th>
                        <th className="p-2.5 pr-3 text-right">CEE Control</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800 bg-zinc-90 w-auto text-zinc-300">
                      <tr>
                        <td className="p-2.5 pl-3 font-semibold text-white">ISO/IEC 42001</td>
                        <td className="p-2.5 text-[11px]">Continuous conformity auditing & metrics</td>
                        <td className="p-2.5 pr-3 text-right text-emerald-400 font-mono text-[10px]">G-SRI Core Engine</td>
                      </tr>
                      <tr>
                        <td className="p-2.5 pl-3 font-semibold text-white">NIST AI RMF</td>
                        <td className="p-2.5 text-[11px]">Govern/Measure model risks pipelines</td>
                        <td className="p-2.5 pr-3 text-right text-emerald-400 font-mono text-[10px]">WORM Attestations</td>
                      </tr>
                      <tr>
                        <td className="p-2.5 pl-3 font-semibold text-white">GDPR Art 22</td>
                        <td className="p-2.5 text-[11px]">Strict protection automated profiling rights</td>
                        <td className="p-2.5 pr-3 text-right text-emerald-400 font-mono text-[10px]">OPA Decoupling</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* SUB-TAB 3: RUNBOOK */}
      {activeSubTab === 'runbook' && (
        <div className="bg-zinc-900 border border-zinc-c rounded-xl p-6 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-500 animate-pulse" />
              Operational Security & Governance Runbook (Chronos Cadet)
            </h3>
            <p className="text-xs text-zinc-400">Regular duties required to sustain full Zero-Knowledge compliance certification.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { 
                cadence: 'Daily Governance Tasks', 
                color: 'border-l-2 border-indigo-500 bg-indigo-950/10',
                tasks: [
                  'Validate 24-hr TEE/TPM attestations hashes.',
                  'Verify PCR_MATCH indices values match original configuration rules.',
                  'Audit Merkle root hash on PQC WORM partitions via CRYSTALS.',
                  'Generate G-SRI index performance executive snapshots.'
                ]
              },
              { 
                cadence: 'Weekly Governance Tasks', 
                color: 'border-l-2 border-emerald-500 bg-emerald-950/10',
                tasks: [
                  'Initiate weekly Zero-Knowledge proof assert test cycles.',
                  'Verify ZK proofs transmit safely across border registries.',
                  'Run simulated toxic model drift scenarios inside sandbox enclaves.',
                  'Ensure database backups encrypt with CRYSTALS quantum keys.'
                ]
              },
              { 
                cadence: 'Monthly Governance Tasks', 
                color: 'border-l-2 border-amber-500 bg-amber-950/10',
                tasks: [
                  'Calibrate OPA/Rego decoupling rules profiles.',
                  'Perform deep audits on SARA routing parameters configurations.',
                  'Review multi-agent alignment index deviations averages.',
                  'Coordinate with internal compliance officers on regulatory drift.'
                ]
              },
              { 
                cadence: 'Quarterly Governance Tasks', 
                color: 'border-l-2 border-rose-500 bg-rose-950/10',
                tasks: [
                  'Execute fully remote simulated "Red Dawn" airgap operations.',
                  'Deliver compiled SOC 2 Type II attestation packets to Board.',
                  'Update hard security blueprints conforming to new EU AI Act updates.',
                  'Sync federated cross-border treaty alignment credentials.'
                ]
              }
            ].map((section, idx) => (
              <div key={idx} className={`p-4 rounded-xl border border-zinc-805 ${section.color} space-y-3 shadow-md`}>
                <span className="text-xs font-bold text-white block font-sans tracking-wide">{section.cadence}</span>
                <ul className="space-y-2 text-[10.5px] text-zinc-300 leading-normal font-sans">
                  {section.tasks.map((task, tIdx) => (
                    <li key={tIdx} className="flex gap-1.5 items-start">
                      <span className="text-indigo-400 mt-0.5">•</span>
                      <span>{task}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: CHECKLISTS */}
      {activeSubTab === 'checklist' && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between pb-3 border-b border-zinc-800 gap-4">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-1.5">
                <CheckCircle className="w-5 h-5 text-indigo-500" />
                Enterprise Compliance & Cyber Audit Checklist
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">Machine-verifiable conformity controls mapped against international frameworks.</p>
            </div>
            <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 rounded text-[10px] font-mono font-bold border border-emerald-500/20 uppercase">
              Audit Standard: 100% PASS
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-xs">
            
            {/* ISO 42001 */}
            <div className="p-4 bg-zinc-950 border border-zinc-850 rounded-xl space-y-3 shadow shadow-indigo-500/5">
              <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-widest block">ISO/IEC 42001 (AIMS) Controls</span>
              <div className="space-y-2.5 text-zinc-300 leading-normal">
                <div className="flex items-start gap-2.5">
                  <span className="text-emerald-400 font-bold">✔</span>
                  <span><strong>Control A.8.2.1 (Alignment metrics):</strong> Runtime monitors calculate align deviation index values on prompt response chains with 1.5ms telemetry cycle.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="text-emerald-400 font-bold">✔</span>
                  <span><strong>Control A.8.4.2 (Data source traceability):</strong> Every template parameter link mapped with visual tracing lines back to raw origin datastores.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="text-emerald-400 font-bold">✔</span>
                  <span><strong>Control A.8.6.1 (Human vetoes):</strong> Immediate supervisor override bypass locks down API routes if G-SRI surpasses safety trigger thresholds.</span>
                </div>
              </div>
            </div>

            {/* NIST AI RMF */}
            <div className="p-4 bg-zinc-950 border border-zinc-850 rounded-xl space-y-3 shadow shadow-indigo-500/5">
              <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest block">NIST AI RMF (Govern, Measure)</span>
              <div className="space-y-2.5 text-zinc-300 leading-normal">
                <div className="flex items-start gap-2.5">
                  <span className="text-emerald-400 font-bold">✔</span>
                  <span><strong>Govern 1.2:</strong> Formal institutional model boundaries cataloged inside OSCAL profiles with strict user permissions clearances.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="text-emerald-400 font-bold">✔</span>
                  <span><strong>Measure 2.4:</strong> Real-time adversarial red-teaming checks dynamically feed telemetry metrics to safety dashboards.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="text-emerald-400 font-bold">✔</span>
                  <span><strong>Manage 3.1:</strong> Autonomous supervisory agents dynamically intercept prompt responses to inspect hallucination boundaries.</span>
                </div>
              </div>
            </div>

            {/* GDPR & SOC 2 */}
            <div className="p-4 bg-zinc-950 border border-zinc-850 rounded-xl space-y-3 shadow shadow-indigo-500/5">
              <span className="text-xs font-mono font-bold text-amber-500 uppercase tracking-widest block">GDPR Art 22 & SOC 2 Security</span>
              <div className="space-y-2.5 text-zinc-300 leading-normal">
                <div className="flex items-start gap-2.5">
                  <span className="text-emerald-400 font-bold">✔</span>
                  <span><strong>GDPR Art 22 Accountability:</strong> User opt-out controls for automated profiling mapped natively into UI flows. Prompt metadata fully scrubbed before logs.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="text-emerald-400 font-bold">✔</span>
                  <span><strong>SOC 2 CC6.1 (Boundary Control):</strong> Model sandbox bounds locked using OPA policy code blocks that enforce strict namespace boundaries.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="text-emerald-400 font-bold">✔</span>
                  <span><strong>PQC CRYSTALS-Dilithium standard:</strong> Logs encrypted dynamically; backup enclaves sync with secure post-quantum state keys.</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* SUB-TAB: DAILY CEE VERIFICATION CHECKLIST */}
      {activeSubTab === 'dailyVerification' && (
        <div className="space-y-6">
          {/* Top Overview stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between">
              <span className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase block">Checklist Completion</span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-2xl font-bold text-white font-mono">
                  {checklistItems.filter(i => i.status === 'NOMINAL').length}
                </span>
                <span className="text-zinc-500">/</span>
                <span className="text-zinc-400 text-sm font-mono">{checklistItems.length} Verified</span>
              </div>
              <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden mt-3">
                <div 
                  className={`h-full transition-all duration-500 ${
                    checklistItems.every(i => i.status === 'NOMINAL') ? 'bg-emerald-500' : 'bg-indigo-505'
                  }`}
                  style={{ width: `${(checklistItems.filter(i => i.status === 'NOMINAL').length / checklistItems.length) * 100}%` }}
                />
              </div>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between">
              <span className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase block">Degraded Exceptions</span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className={`text-2xl font-bold font-mono ${checklistItems.some(i => i.status === 'DEGRADED') ? 'text-rose-400 animate-pulse' : 'text-zinc-400'}`}>
                  {checklistItems.filter(i => i.status === 'DEGRADED').length}
                </span>
                <span className="text-zinc-500">Active</span>
              </div>
              <span className="text-[10px] text-zinc-500 leading-none mt-3 font-medium">
                {checklistItems.some(i => i.status === 'DEGRADED') ? "🚨 Security interventions triggered" : "No active alert alerts"}
              </span>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between">
              <span className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase block">Unverified Controls</span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className={`text-2xl font-bold font-mono ${checklistItems.some(i => i.status === 'UNVERIFIED') ? 'text-amber-400' : 'text-zinc-400'}`}>
                  {checklistItems.filter(i => i.status === 'UNVERIFIED').length}
                </span>
                <span className="text-indigo-400 font-medium text-xs">Awaiting Attestation</span>
              </div>
              <span className="text-[10px] text-zinc-500 leading-none mt-3 font-medium">
                Requires daily review and manual/automated sign-off
              </span>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between">
              <span className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase block">Accreditation Level</span>
              <div className="flex items-baseline gap-1 mt-2">
                <span className="text-2xl font-bold font-mono text-white">
                  {Math.round((checklistItems.filter(i => i.status === 'NOMINAL').length / checklistItems.length) * 100)}%
                </span>
                <span className="text-xs text-zinc-500 font-mono">certified</span>
              </div>
              <span className={`text-[10px] leading-none mt-3 font-semibold ${
                checklistItems.every(i => i.status === 'NOMINAL') ? 'text-emerald-400' : 'text-amber-400'
              }`}>
                {checklistItems.every(i => i.status === 'NOMINAL') ? "✓ G-SIFI COGNITIVE COMPLIANCE INTACT" : "• RE-ATTESTATION REQUIRED"}
              </span>
            </div>
          </div>

          {/* Quick Setup Automation Toolbar */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-500/10 rounded-lg">
                <Activity className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Daily Operations Control Deck</h4>
                <p className="text-[11px] text-zinc-400">Instantly toggle execution parameters or inject live simulator exceptions to audit failovers.</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleVerifyAllNominal}
                className="px-3 py-1.5 bg-zinc-800 hover:bg-emerald-600/30 text-zinc-200 hover:text-emerald-305 rounded-lg text-xs font-semibold border border-zinc-755 hover:border-emerald-500/30 transition flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Auto-Verify Nominal</span>
              </button>
              <button
                onClick={handleSimulateCriticalMismatch}
                className="px-3 py-1.5 bg-rose-950/20 hover:bg-rose-950/45 text-rose-300 hover:text-rose-200 rounded-lg text-xs font-bold border border-rose-500/20 hover:border-rose-500/40 transition flex items-center gap-1.5 cursor-pointer"
                title="Simulate MoE instability and dead-man failover"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Simulate Failure Case</span>
              </button>
              <button
                onClick={handleResetToUnverified}
                className="px-3 py-1.5 bg-zinc-850 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 rounded-lg text-xs font-semibold border border-zinc-700 transition flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset Checklist</span>
              </button>
            </div>
          </div>

          {/* Main workspace splits */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left side checklist list (Spars over 7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap gap-1 bg-zinc-900 border border-zinc-805 rounded-xl p-1">
                {[
                  { id: 'all', label: 'All Controls' },
                  { id: 'devsecops', label: 'DevSecOps' },
                  { id: 'vtpm', label: 'vTPM Attest' },
                  { id: 'moe', label: 'SAME MoE' },
                  { id: 'zkml', label: 'zkML Proving' },
                  { id: 'deadman', label: 'Omega Deadman' }
                ].map((cat) => {
                  const itemsInCat = cat.id === 'all' 
                    ? checklistItems 
                    : checklistItems.filter(i => i.category === cat.id);
                  const degradedInCat = itemsInCat.filter(i => i.status === 'DEGRADED').length;
                  
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedChecklistCategory(cat.id as any)}
                      className={`px-3 py-1.5 text-[11px] font-semibold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                        selectedChecklistCategory === cat.id
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-zinc-400 hover:text-zinc-205 hover:bg-zinc-800'
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span className={`px-1 rounded-md text-[9px] font-mono leading-none ${
                        selectedChecklistCategory === cat.id ? 'bg-indigo-700 text-indigo-100' : 'bg-zinc-800 text-zinc-400'
                      }`}>
                        {itemsInCat.length}
                      </span>
                      {degradedInCat > 0 && (
                        <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-pulse" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Checks list */}
              <div className="space-y-3 max-h-[640px] overflow-y-auto pr-1">
                {checklistItems
                  .filter(item => selectedChecklistCategory === 'all' || item.category === selectedChecklistCategory)
                  .map((item) => {
                    const statusColor = item.status === 'NOMINAL' 
                      ? 'border-l-4 border-l-emerald-500 border border-zinc-800 bg-zinc-900/40' 
                      : item.status === 'DEGRADED'
                        ? 'border-l-4 border-l-rose-500 border border-zinc-800 bg-rose-950/5'
                        : 'border-l-4 border-l-slate-600 border border-zinc-800/80 bg-zinc-900/10';

                    return (
                      <div 
                        key={item.id} 
                        className={`p-4 rounded-xl space-y-3 transition-colors ${statusColor}`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-mono bg-zinc-800 text-zinc-300 font-bold px-1.5 py-0.5 rounded border border-zinc-700 uppercase">
                                {item.id}
                              </span>
                              <h4 className="text-sm font-bold text-white transition hover:text-indigo-400">
                                {item.title}
                              </h4>
                            </div>
                            <p className="text-xs text-zinc-300 leading-relaxed font-sans mt-1">
                              {item.description}
                            </p>
                          </div>

                          {/* Quick Interactive Selector */}
                          <div className="flex flex-col items-end gap-1.5 shrink-0">
                            <div className="flex items-center gap-1 bg-zinc-950 border border-zinc-800 rounded-lg p-0.5">
                              {(['NOMINAL', 'DEGRADED', 'UNVERIFIED'] as const).map((st) => {
                                const activeColor = st === 'NOMINAL' 
                                  ? 'bg-emerald-505/15 text-emerald-400 border border-emerald-500/20' 
                                  : st === 'DEGRADED' 
                                    ? 'bg-rose-500/15 text-rose-400 border border-rose-500/20' 
                                    : 'bg-zinc-800 text-zinc-400 border border-transparent';
                                return (
                                  <button
                                    key={st}
                                    onClick={() => updateItemStatusSpec(item.id, st)}
                                    className={`px-2 py-0.5 rounded text-[9px] font-mono leading-none font-bold transition-all cursor-pointer ${
                                      item.status === st ? activeColor : 'text-zinc-650 hover:text-zinc-400 font-normal'
                                    }`}
                                  >
                                    {st.substring(0, 3)}
                                  </button>
                                );
                              })}
                            </div>
                            <span className="text-[10px] text-zinc-500 font-mono">Last Run: {item.lastChecked}</span>
                          </div>
                        </div>

                        {/* Additional detail drawer block */}
                        <div className="p-3 bg-zinc-950/60 rounded-lg border border-zinc-800/70 grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px] font-sans">
                          <div className="space-y-1">
                            <span className="text-[10px] text-zinc-500 block uppercase tracking-wider font-semibold">Evidence Baseline Proof (PBC)</span>
                            <span className="text-zinc-350 italic font-mono leading-snug">{item.pbcControl}</span>
                          </div>
                          <div className="space-y-1">
                            <span className="text-[10px] text-zinc-500 block uppercase tracking-wider font-semibold">Governance Regulatory Control Mapping</span>
                            <span className="text-zinc-350 font-semibold leading-snug text-indigo-300 flex items-center gap-1">
                              <Lock className="w-3 h-3 text-indigo-400/80 shrink-0" />
                              <span>{item.frameworkMapping}</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Right side (Signing workspace splits over 5 cols) */}
            <div className="lg:col-span-5 space-y-6 text-xs w-full">
              
              {/* Post-Quantum Signature Console container */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4 shadow-xl">
                <div className="flex items-center gap-2 pb-2 border-b border-zinc-800">
                  <Lock className="w-5 h-5 text-indigo-400" />
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wide">PQC Integrity Attestation Desk</h3>
                    <p className="text-[10px] text-zinc-400 font-mono">NIST FIPS 204 Lattice Cryptography Sign-off</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 block uppercase tracking-wider">Assigned Auditor Identity</label>
                    <div className="relative">
                      <User className="absolute left-3 top-2 w-4 h-4 text-zinc-500" />
                      <input 
                        type="text" 
                        value={auditorName} 
                        onChange={(e) => setAuditorName(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        placeholder="Dr. Elena Vance"
                      />
                    </div>
                  </div>

                  <div className="space-y-1 bg-zinc-950 border border-zinc-850 rounded-xl p-3">
                    <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider block font-mono">Attestation Overall Ledger Standing</span>
                    {(() => {
                      const hasDegraded = checklistItems.some(i => i.status === 'DEGRADED');
                      const hasUnverified = checklistItems.some(i => i.status === 'UNVERIFIED');
                      
                      if (hasDegraded) {
                        return (
                          <div className="flex items-center gap-2 mt-1 text-rose-400 font-bold">
                            <span className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping shrink-0" />
                            <span>DEGRADED COMPLIANCE EXCEPTION WARN</span>
                          </div>
                        );
                      }
                      
                      if (hasUnverified) {
                        return (
                          <div className="flex items-center gap-2 mt-1 text-amber-500 font-bold">
                            <span className="w-2.5 h-2.5 bg-amber-500 rounded-full shrink-0" />
                            <span>UNVERIFIED SYSTEM COGNITIVE STANDBY</span>
                          </div>
                        );
                      }

                      return (
                        <div className="flex items-center gap-2 mt-1 text-emerald-400 font-bold">
                          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full shrink-0" />
                          <span>100% NOMINAL CEE ACCREDITATION APPROVED</span>
                        </div>
                      );
                    })()}
                  </div>
                </div>

                <button
                  onClick={handleSignAuditLedger}
                  disabled={signingState === 'generating' || checklistItems.some(i => i.status === 'DEGRADED')}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    checklistItems.some(i => i.status === 'DEGRADED')
                      ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700'
                      : signingState === 'generating'
                        ? 'bg-zinc-800 text-zinc-300'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg'
                  }`}
                >
                  {signingState === 'generating' ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-white" />
                      <span>Computing Lattice Matrix Proof...</span>
                    </>
                  ) : checklistItems.some(i => i.status === 'DEGRADED') ? (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Ledger Locked (Resolve Mismatches)</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-emerald-300 fill-emerald-300 shrink-0" />
                      <span>Sign & Commit Audit Ledger via ML-DSA</span>
                    </>
                  )}
                </button>

                {/* Signing Receipt Window */}
                {signedStamp && (
                  <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 space-y-2 mt-2 font-mono text-[10px] leading-relaxed relative select-all">
                    <span className="absolute right-3 top-3 text-[9px] text-emerald-400 font-bold border border-emerald-500/20 rounded px-1.5 py-0.5 tracking-wider bg-emerald-500/5 select-none uppercase">COMMIT SUCCESS</span>
                    <span className="text-zinc-500 block uppercase text-[9px] font-bold pb-1.5 border-b border-zinc-800">NIST FIPS 204 Cryptographic Receipt</span>
                    <div className="space-y-1">
                      <div><span className="text-zinc-500">Block ID:</span> <span className="text-white font-bold">{signedStamp.blockId}</span></div>
                      <div><span className="text-zinc-500">Epoch Timestamp:</span> <span className="text-zinc-300">{signedStamp.timestamp}</span></div>
                      <div><span className="text-zinc-500">Authorized Signer:</span> <span className="text-zinc-300">{signedStamp.signer}</span></div>
                      <div>
                        <span className="text-zinc-500">Lattice Signature:</span>
                        <span className="text-indigo-400 block mt-0.5 break-all font-semibold font-mono border-t border-zinc-800 pt-1 leading-snug">
                          {signedStamp.signature}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Concise Governance Mappings Summary Card */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4">
                <div className="pb-2 border-b border-zinc-800 flex items-center gap-1.5 justify-between">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Governance Framework Cross-Walk</h3>
                  <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase">SR 26-2 & EU Act Sync</span>
                </div>

                <div className="space-y-4 text-[11px] leading-relaxed">
                  {/* Category 1: SR 26-2 */}
                  <div className="space-y-1 pb-3 border-b border-zinc-800/60">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-indigo-400 uppercase tracking-widest font-mono text-[10px]">1. SR 26-2 (Model Risk Management)</span>
                      <span className="px-1.5 py-0.2 bg-emerald-500/10 text-emerald-400 rounded text-[9px] font-mono font-bold border border-emerald-500/10 uppercase">COMPLIANT</span>
                    </div>
                    <p className="text-zinc-300 mt-0.5">
                      Ensures that advanced neural networks execute with strictly verified behavioral alignment parameters. Stable Mixture-of-Experts routing entropy checks (<span className="text-white font-mono bg-zinc-800 px-1 rounded">CEE-MOE-01</span>) and continuous virtual TPM measurements guarantee weight integrity.
                    </p>
                  </div>

                  {/* Category 2: EU AI Act */}
                  <div className="space-y-1 pb-3 border-b border-zinc-800/60">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-indigo-400 uppercase tracking-widest font-mono text-[10px]">2. EU AI Act High-Risk System Compliance</span>
                      <span className="px-1.5 py-0.2 bg-emerald-500/10 text-emerald-400 rounded text-[9px] font-mono font-bold border border-emerald-500/10 uppercase">COMPLIANT</span>
                    </div>
                    <p className="text-zinc-300 mt-0.5">
                      Maintains comprehensive, real-time logging records (<span className="text-white font-mono bg-zinc-800 px-1 rounded">CEE-DS-03</span>) and rigorous human oversight overrides. Automated dry-runs of the hard decoupling circuits (<span className="text-white font-mono bg-zinc-800 px-1 rounded">CEE-DM-02</span>) fulfill Article 14 constraints natively.
                    </p>
                  </div>

                  {/* Category 3: GDPR Article 22 */}
                  <div className="space-y-1 pb-3 border-b border-zinc-800/60">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-indigo-400 uppercase tracking-widest font-mono text-[10px]">3. GDPR Article 22 (Automated Profiling)</span>
                      <span className="px-1.5 py-0.2 bg-emerald-500/10 text-emerald-400 rounded text-[9px] font-mono font-bold border border-emerald-500/10 uppercase">COMPLIANT</span>
                    </div>
                    <p className="text-zinc-300 mt-0.5">
                      Enforces non-bias gating controls and rapid human-in-the-loop audit overrides (<span className="text-white font-mono bg-zinc-800 px-1 rounded">CEE-MOE-03</span>) on algorithmic credit calculations, ensuring no unchecked automated legal decisions are ever rendered in isolation.
                    </p>
                  </div>

                  {/* Category 4: DORA (Digital Operational Resilience) */}
                  <div className="space-y-1 pb-3 border-b border-zinc-800/60">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-indigo-400 uppercase tracking-widest font-mono text-[10px]">4. DORA Digital Resiliency ICT Standards</span>
                      <span className="px-1.5 py-0.2 bg-emerald-500/10 text-emerald-400 rounded text-[9px] font-mono font-bold border border-emerald-500/10 uppercase">OPERATIONAL</span>
                    </div>
                    <p className="text-zinc-300 mt-0.5">
                      Protects critical G-SIFI banking operations against systematic software outages. Continuous <span className="text-emerald-400 font-bold bg-emerald-500/5 px-1 rounded">omegaActual</span> dead-man broadcasts (<span className="text-white font-mono bg-zinc-800 px-1 rounded">CEE-DM-01</span>) guarantee rapid detection of containment breaches.
                    </p>
                  </div>

                  {/* Category 5: Basel III/IV Risikomanagement */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-indigo-400 uppercase tracking-widest font-mono text-[10px]">5. Basel III/IV Risk Aggregation Measures</span>
                      <span className="px-1.5 py-0.2 bg-indigo-500/10 text-indigo-400 rounded text-[9px] font-mono font-bold border border-indigo-500/10 uppercase">ZKML ACTIVE</span>
                    </div>
                    <p className="text-zinc-300 mt-0.5">
                      Fulfills asset and credit dynamic risk exposure computations. Non-reconstructed zero-knowledge proof pipelines successfully verify that dynamic asset risk profiles adhere strictly to systemic capital adequacy bounds (<span className="text-white font-mono bg-zinc-800 px-1 rounded">CEE-ZK-01</span>).
                    </p>
                  </div>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* SUB-TAB 5: ESCALATION MATRIX */}
      {activeSubTab === 'escalation' && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-1.5">
              <Layers className="w-5 h-5 text-indigo-500" />
              OS-CEE AGI/ASI Escalation Chart & Governance Cross-Walk
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">Defines precise operational thresholds, containment protocols, and regulatory reporting channels.</p>
          </div>

          <div className="overflow-x-auto border border-zinc-800 rounded-xl">
            <table className="w-full text-left font-sans text-xs border-collapse">
              <thead>
                <tr className="bg-zinc-950 border-b border-zinc-c text-zinc-400 text-[10px] font-mono uppercase tracking-wider select-none">
                  <th className="p-4">G-SRI Index Threshold</th>
                  <th className="p-4">Containment Tier</th>
                  <th className="p-4">Active Telemetry Interventions</th>
                  <th className="p-4">Regulatory Outlets Mapping (FCA / DORA / EU Act)</th>
                  <th className="p-4 pr-6 text-right">Emergency Veto Protocol</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800 text-zinc-300 font-sans leading-relaxed">
                <tr className="hover:bg-zinc-90 w-auto/30 transition">
                  <td className="p-4 font-mono font-bold text-white">0 – 44 Points</td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold text-[10px]">Tier-1 (Nominal)</span>
                  </td>
                  <td className="p-4">Standard event logging. Real-time SEV-SNP attestation with 10-sec heartbeats.</td>
                  <td className="p-4">Routine logging into S3 WORM repository. Standard EU AI Act Annex IV autoconformity compilation.</td>
                  <td className="p-4 pr-6 text-right font-mono text-zinc-500">Autonomous Monitor</td>
                </tr>

                <tr className="hover:bg-zinc-90 w-auto/30 transition">
                  <td className="p-4 font-mono font-bold text-white">45 – 74 Points</td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 font-bold text-[10px]">Tier-2 (Proactive Guard)</span>
                  </td>
                  <td className="p-4">OPA policy restrictions triggered. TCP query routing cut; models redirected through local static prompt-mask arrays.</td>
                  <td className="p-4">Generate immediate ZK containment proof files. Relay signed telemetry drift summaries to FCA / BIS vaults.</td>
                  <td className="p-4 pr-6 text-right font-mono text-indigo-400 font-bold">C-Suite Lead Approval Required</td>
                </tr>

                <tr className="bg-rose-950/10 hover:bg-rose-950/25 transition">
                  <td className="p-4 font-mono font-bold text-rose-400">75 – 100 Points</td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-400 border border-rose-500/30 font-bold text-[10px] animate-pulse">Tier-3 (Immediate Airgap)</span>
                  </td>
                  <td className="p-4 font-semibold text-rose-300">Complete physical server airgapping. Trigger hardware-level interconnect decouple. Immediate cryptographic weight disposal.</td>
                  <td className="p-4 font-semibold">Immediate sovereign level alert broadcasts. Trigger DORA incident response protocols automatically. Synchronize dual backup.</td>
                  <td className="p-4 pr-6 text-right font-mono text-rose-400 font-extrabold animate-pulse">Emergency VETO Activated</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}

// Simple icons definitions to avoid imports
function ShieldAndCpuIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <rect x="9" y="9" width="6" height="6" rx="1" />
      <path d="M9 12H7M17 12h-2M12 9V7M12 17v-2" />
    </svg>
  );
}
