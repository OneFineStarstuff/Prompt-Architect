const fs = require('fs');
let code = fs.readFileSync('src/components/GovernanceBlueprint.tsx', 'utf8');

// Update useState type
code = code.replace(
  /useState<"pcaas" \| "sandbox" \| "pqc" \| "sentinel" \| "swarm" \| "blueprint" \| "checklist" \| "omnimonitor" \| "dossier">/,
  'useState<"pcaas" | "sandbox" | "pqc" | "sentinel" | "swarm" | "blueprint" | "checklist" | "omnimonitor" | "dossier" | "epoch">'
);

// Add Tab Button
const tabButton = `
        <button
          onClick={() => setActiveBlueprintTab("epoch")}
          className={\`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  \${
            activeBlueprintTab === "epoch"
              ? "bg-indigo-600 text-white shadow-md border border-indigo-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }\`}
        >
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          Epoch Closure & Cosmic Registry
        </button>
`;

code = code.replace(
  /(<button[\s\S]*?onClick=\{\(\) => setActiveBlueprintTab\("dossier"\)\}[\s\S]*?<\/button>)/,
  `$1${tabButton}`
);

// Add content for the epoch closure tab
const epochContent = `
          {/* TAB 7: Epoch Closure & Cosmic Attestation */}
          {activeBlueprintTab === "epoch" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 100% 0%, rgba(99, 102, 241, 0.4) 0%, transparent 50%), radial-gradient(circle at 0% 100%, rgba(244, 63, 94, 0.2) 0%, transparent 50%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Globe className="w-8 h-8 text-indigo-500" />
                        GIEN Phase VI-δ: Epoch Closure & Cosmic Attestation
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Treaty-grade procedures for closing, archiving, and advancing sealed supervisory epochs (2026-07-20 to 2026-07-21). Cosmic Attestation Registry verification workflows for Global Systemically Important Financial Institutions (G-SIFIs).
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="bg-indigo-900/40 text-indigo-400 border border-indigo-800/50 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest block mb-2 w-fit ml-auto">
                        EPOCH TRANSITION ACTIVE
                      </span>
                      <p className="text-xs text-zinc-500 font-mono">Epoch: 2026-07-21</p>
                      <p className="text-xs text-zinc-500 font-mono">Status: <span className="text-emerald-400">Attestation Ready</span></p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* GIEN Control Domains */}
                    <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-5 space-y-4">
                      <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        1. GIEN Control Domain Verification
                      </h3>
                      <ul className="space-y-3 text-xs text-zinc-300 font-mono">
                        <li className="flex items-start gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1 shrink-0"></div><span><strong>CI/CD & Zero-Trust:</strong> GitOps admission controllers and Kubernetes deployment posture verified.</span></li>
                        <li className="flex items-start gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1 shrink-0"></div><span><strong>G-SRI Indices:</strong> Systemic risk indices well below 85.0 threshold.</span></li>
                        <li className="flex items-start gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1 shrink-0"></div><span><strong>PQC & WORM Logging:</strong> Post-quantum Merkle roots anchored to ledger.</span></li>
                        <li className="flex items-start gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1 shrink-0"></div><span><strong>Attestation:</strong> TPM/TEE/vTPM coherence established across all regions.</span></li>
                        <li className="flex items-start gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1 shrink-0"></div><span><strong>Compliance-as-Code:</strong> OSCAL-to-OPA mappings synchronized.</span></li>
                        <li className="flex items-start gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1 shrink-0"></div><span><strong>Agent Containment:</strong> AutonomousSupervisoryAgent drift contained.</span></li>
                        <li className="flex items-start gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1 shrink-0"></div><span><strong>Proof Pipelines:</strong> zk-SNARK/SnarkPack & zkML circuits validated.</span></li>
                        <li className="flex items-start gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1 shrink-0"></div><span><strong>Kill-Switch & Heartbeats:</strong> On-chain containment heartbeats operational.</span></li>
                        <li className="flex items-start gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1 shrink-0"></div><span><strong>Terraform Integrity:</strong> Multi-region deployments pass drift checks.</span></li>
                      </ul>
                    </div>

                    {/* Treaty-Grade Mechanisms & Invariants */}
                    <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-5 space-y-4">
                      <h3 className="text-sm font-bold text-amber-400 uppercase tracking-widest flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4" />
                        2. Treaty-Grade Invariant Validation
                      </h3>
                      <div className="space-y-3">
                        {[
                          { name: "Federated Dead-Man's Handshake", status: "Verified" },
                          { name: "Recursive Proof Aggregation", status: "Verified" },
                          { name: "Sovereign Merkle Root Conflict-Res", status: "Verified" },
                          { name: "MoERouterBoundedness", status: "TRUE" },
                          { name: "zkmlProofLiveness", status: "TRUE" },
                          { name: "MultiRegionAttestationCoherence", status: "TRUE" },
                          { name: "OSCALAssessmentConsistency", status: "TRUE" }
                        ].map((inv, idx) => (
                          <div key={idx} className="flex items-center justify-between bg-black/40 p-2 rounded border border-zinc-800">
                            <span className="text-xs font-mono text-zinc-300">{inv.name}</span>
                            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-900">{inv.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Multi-Jurisdictional & Archival Status */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-5">
                      <h3 className="text-sm font-bold text-blue-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Layers className="w-4 h-4" />
                        3 & 4. Regulatory Alignment & WORM Integrity
                      </h3>
                      <p className="text-xs text-zinc-400 mb-3">
                        Supervisory corpus verification complete. WORM archival integrity validated via PQC cryptographic proofs. Multi-jurisdictional compliance active for:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {["EU AI Act", "DORA", "Basel III/IV", "NIST AI RMF", "ISO/IEC 42001", "MAS/HKMA FEAT", "FCA SMCR", "SEC Rule 17a-4"].map((reg, idx) => (
                          <span key={idx} className="bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded text-[10px] font-mono border border-zinc-700">{reg}</span>
                        ))}
                      </div>
                    </div>
                    
                    <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-5">
                      <h3 className="text-sm font-bold text-purple-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Activity className="w-4 h-4" />
                        5. Multi-Epoch Roadmap Status
                      </h3>
                      <p className="text-xs text-zinc-400 mb-3">
                        Treaty-repository consolidation across epochs <strong className="text-white">2026-07-20</strong> and <strong className="text-white">2026-07-21</strong> executed successfully. Next scheduled epoch transition: 2026-07-22.
                      </p>
                      <div className="w-full bg-zinc-800 rounded-full h-1.5 mb-1">
                        <div className="bg-purple-500 h-1.5 rounded-full w-full"></div>
                      </div>
                      <span className="text-[10px] text-zinc-500 font-mono uppercase">Epoch Synchronization: 100%</span>
                    </div>
                  </div>

                  {/* Epoch Closure Procedures */}
                  <div className="bg-indigo-950/20 border border-indigo-500/20 rounded-xl p-6">
                    <h3 className="text-lg font-bold text-indigo-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <Terminal className="w-5 h-5" />
                      6. Epoch Closure & Cosmic Attestation Registry Procedures
                    </h3>
                    <div className="space-y-4 text-sm text-zinc-300 font-mono">
                      <p className="text-zinc-400">Executing sealed supervisory epoch transition protocol:</p>
                      <ol className="list-decimal pl-5 space-y-2">
                        <li><strong>Seal Corpus:</strong> Cryptographically seal the Daily Transmittal Memo (SGR-028-CFE-2026-07-001) using Falcon-1024 signatures.</li>
                        <li><strong>Archive & Distribute:</strong> Publish sealed dossiers to the Interplanetary File System (IPFS) and redundant WORM storage nodes.</li>
                        <li><strong>Cosmic Registry Update:</strong> Broadcast the final Epoch State Root to the Cosmic Attestation Registry smart contract.</li>
                        <li><strong>Regulator Verification:</strong> Dispatch the zero-knowledge verification keys (vkFMv2) and query endpoints to supervisory colleges (e.g., ECB, SEC, FCA) for independent audit.</li>
                        <li><strong>Advance Clock:</strong> Increment the global GiEN Mesh epoch counter to <span className="text-indigo-300">2026-07-22</span>.</li>
                      </ol>
                      <div className="mt-4 p-3 bg-black/40 rounded border border-indigo-900/50 text-emerald-400 text-xs">
                        &gt; EPOCH_CLOSURE_SUCCESS: Registry updated. All invariants preserved.
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          )}
`;

code = code.replace(
  /(\{\/\* TAB 6: SGR-028 Dossier \*\/\s*\{activeBlueprintTab === "dossier" && \([\s\S]*?\)\}\s*)?(?=\{\/\* \={10,})/i,
  `$1\n${epochContent}`
);

fs.writeFileSync('src/components/GovernanceBlueprint.tsx', code);
console.log("Added Epoch Closure tab");
