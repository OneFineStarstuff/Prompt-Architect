const fs = require('fs');
let code = fs.readFileSync('src/components/GovernanceBlueprint.tsx', 'utf8');

// Update useState type
code = code.replace(
  /useState<"pcaas" \| "sandbox" \| "pqc" \| "sentinel" \| "swarm" \| "blueprint" \| "checklist" \| "omnimonitor">/,
  'useState<"pcaas" | "sandbox" | "pqc" | "sentinel" | "swarm" | "blueprint" | "checklist" | "omnimonitor" | "dossier">'
);

// Add Tab Button
const tabButton = `
        <button
          onClick={() => setActiveBlueprintTab("dossier")}
          className={\`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  \${
            activeBlueprintTab === "dossier"
              ? "bg-indigo-600 text-white shadow-md border border-indigo-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }\`}
        >
          <FileText className="w-3.5 h-3.5 text-blue-400" />
          SGR-028 Dossier
        </button>
`;

code = code.replace(
  /(<button[\s\S]*?onClick=\{\(\) => setActiveBlueprintTab\("omnimonitor"\)\}[\s\S]*?<\/button>)/,
  `$1${tabButton}`
);

// Add content for the dossier
const dossierContent = `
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
                        Daily Regulatory Supervisory Dossier & SGR-028 Formal Analysis
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Treaty-grade daily DevSecOps operational verification and AI governance dossier for Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, Unified Supervisory Control Plane v3.0, and GIEN Phase VI-δ. Certified for G-SIFIs and Fortune 500 regulatory college submission.
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="bg-rose-900/40 text-rose-400 border border-rose-800/50 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest block mb-2 w-fit ml-auto">
                        SEALED DOSSIER: GIEN-SENTINEL-MONO-V1.0
                      </span>
                      <p className="text-xs text-zinc-500 font-mono">Date: 2026-07-21</p>
                      <p className="text-xs text-zinc-500 font-mono">Status: <span className="text-emerald-400">Submission-Ready</span></p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {/* SECTION 1: Constitutional Meta-Model */}
                    <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-5">
                      <h3 className="text-lg font-bold text-indigo-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5" />
                        1. SGR-028 Constitutional Formal Analysis (CFE-1.0)
                      </h3>
                      <div className="space-y-4 text-sm text-zinc-300">
                        <p><strong>Semantic Preservation Invariant (CONST-SEM-001):</strong> TLA+ formal specification verified for transition relation. Sentinel AI Supervisory Governance framework protocol SGR-028 exhibits mathematical determinism across the continuation-expansion corpus (SRM-001 through SGA-053).</p>
                        <p><strong>Validation Predicates:</strong> <code>SGCValid</code>, <code>SGVValid</code>, <code>SGAValid</code>, <code>SGSValid</code>, and <code>SGXValid</code> are currently returning <strong>TRUE</strong> across all live operational nodes in the planetary governance mesh.</p>
                        <div className="bg-black/50 p-4 rounded-lg font-mono text-xs border border-zinc-800">
                          <span className="text-zinc-500">// TLA+ Verification Extract</span><br/>
                          <span className="text-purple-400">THEOREM</span> SemanticIntegrityMaintained == <br/>
                          &nbsp;&nbsp;<span className="text-blue-400">\\A</span> s <span className="text-blue-400">\\in</span> ProtocolStates : SGR028_Transition(s) <span className="text-blue-400">=&gt;</span> CONST_REP_001_Preserved(s)
                        </div>
                        <p>Zero-knowledge proof (zk-SNARK) transcript structures (fork-merge circuits, witness data) and replay protocols (Panels 13-15) successfully re-executed decision paths, establishing semantic integrity under zero-trust assumptions.</p>
                      </div>
                    </div>

                    {/* SECTION 2: 10 Control Domains */}
                    <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-5">
                      <h3 className="text-lg font-bold text-emerald-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Activity className="w-5 h-5" />
                        2. GIEN DevSecOps Operational Verification & 10 Control Domains
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <ul className="space-y-2 text-sm text-zinc-300">
                          <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> <strong>G-SRI Systemic Risk Index:</strong> Nominal (Baseline)</li>
                          <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> <strong>Post-Quantum WORM Audit:</strong> Kafka anchored to Falcon-1024</li>
                          <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> <strong>TPM/TEE/vTPM Attestation:</strong> Coherent across nodes</li>
                          <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> <strong>K8s/GitOps Zero-Trust:</strong> SAR-001 Admission Controller Active</li>
                          <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> <strong>OPA/Rego & OSCAL Mapping:</strong> Synchronized</li>
                        </ul>
                        <ul className="space-y-2 text-sm text-zinc-300">
                          <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> <strong>ASA Drift Containment:</strong> &lt; 0.05 Deviation</li>
                          <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> <strong>zk-SNARK/SnarkPack:</strong> Proving Pipeline Healthy</li>
                          <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> <strong>zkML Compliance:</strong> Circuit Groth16 Verified</li>
                          <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> <strong>On-Chain Kill-Switch:</strong> Heartbeats Active</li>
                          <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> <strong>Terraform Multi-Region:</strong> Integrity Verified</li>
                        </ul>
                      </div>
                    </div>

                    {/* SECTION 3: Multi-Jurisdictional Alignment */}
                    <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-5">
                      <h3 className="text-lg font-bold text-amber-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Layers className="w-5 h-5" />
                        3. Cross-Jurisdictional Compliance Matrix
                      </h3>
                      <p className="text-sm text-zinc-300 mb-4">Real-time OSCAL-to-OPA mapping and control-layer baseline assessments confirm 100% policy enforcement across 14 global regulatory frameworks:</p>
                      <div className="flex flex-wrap gap-2">
                        {[
                          "EU AI Act (Annex IV, Art 51/35)", "NIST AI RMF 1.0", "ISO/IEC 42001 AIMS",
                          "Basel III/IV", "SR 11-7", "SR 26-2", "DORA", "NIS2",
                          "GDPR (Art 22/35)", "FCRA/ECOA", "MAS/HKMA FEAT", "FCA SMCR",
                          "HKMA Fintech 2030 AI²", "SEC Rule 17a-4", "ICGC/GASO"
                        ].map((reg, idx) => (
                          <span key={idx} className="bg-zinc-800 text-zinc-300 px-2 py-1 rounded text-xs font-mono border border-zinc-700">
                            {reg}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* SECTION 4: Stress Tests & Transcripts */}
                    <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-5">
                      <h3 className="text-lg font-bold text-rose-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Terminal className="w-5 h-5" />
                        4. Supervisory Digital Twin Stress-Test Choreography
                      </h3>
                      <div className="space-y-4 text-sm text-zinc-300">
                        <p>Continuous assurance scoreboard generated via scheduled live drills simulating adversarial scenarios. Replay bundles for Panels 13-15 are deterministic and anchored.</p>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="border-b border-zinc-700">
                                <th className="p-2 text-zinc-400 font-bold uppercase">Scenario ID</th>
                                <th className="p-2 text-zinc-400 font-bold uppercase">Type</th>
                                <th className="p-2 text-zinc-400 font-bold uppercase">Constitutional Invariant Tested</th>
                                <th className="p-2 text-zinc-400 font-bold uppercase">Outcome</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr className="border-b border-zinc-800">
                                <td className="p-2 font-mono">DRILL-042</td>
                                <td className="p-2">Attestation Split (EU-US)</td>
                                <td className="p-2 font-mono">EvidenceAdequate</td>
                                <td className="p-2 text-emerald-400">PASS - Fork-Merge Intervened</td>
                              </tr>
                              <tr className="border-b border-zinc-800">
                                <td className="p-2 font-mono">RED-DAWN</td>
                                <td className="p-2">Heartbeat Delay (&gt;12s)</td>
                                <td className="p-2 font-mono">Traceability</td>
                                <td className="p-2 text-emerald-400">PASS - Auto-Containment</td>
                              </tr>
                              <tr>
                                <td className="p-2 font-mono">CASCADING-06</td>
                                <td className="p-2">Capability Regression</td>
                                <td className="p-2 font-mono">CapabilityExpansion</td>
                                <td className="p-2 text-emerald-400">PASS - Replay Protocol Engaged</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                        <p className="mt-2">Transcript Registry and Intervention Proof Verifier smart contracts successfully evaluated on-chain Groth16/Plonk/STARK proofs with f+1 multi-signature aggregation (BLS/Schnorr).</p>
                      </div>
                    </div>

                    {/* SECTION 5: Treaty-Grade Governance readiness */}
                    <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-5">
                      <h3 className="text-lg font-bold text-blue-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Globe className="w-5 h-5" />
                        5. Planetary Governance Epoch Brief (2026-2100+)
                      </h3>
                      <div className="space-y-4 text-sm text-zinc-300">
                        <p><strong>Governance Proposal Lifecycle:</strong> Proposal #PROP-048 executed successfully. Zero-knowledge voting protocol (zk-vote) utilized for Verification Key update (vkFMv2). Coercion-resistance and verifiability verified via fake ElGamal keys and nullifiers.</p>
                        <p><strong>Civilizational Memory Compendium:</strong> GIEN‑CMC‑2026‑07‑21 finalized. Treaty-grade Transmission Ledger Summary (GIEN-LEDGER-2026-07-21) published.</p>
                        <div className="bg-indigo-900/20 border border-indigo-500/30 p-4 rounded-lg mt-4">
                          <h4 className="font-bold text-indigo-300 mb-2">Transmittal Memo (SGR-028-CFE-2026-07-001)</h4>
                          <p className="italic text-zinc-400">"Guard the Invariants. Honor the Quorum. Transmit the Proof."</p>
                          <p className="mt-2 text-xs">Certified completeness of the submission package to the Treaty Body Secretariat. Awaiting registry entry, DOI assignment, and circulation for the GIEN Supervisory Epoch 2026-2035.</p>
                        </div>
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
  dossierContent
);

// We need to insert it just after the OmniMonitor tab or similar.
// Wait, I will use a different anchor.
code = code.replace(
  /(\{activeBlueprintTab === "omnimonitor" && \([\s\S]*?<\/div>\s*\)\})/,
  `$1\n${dossierContent}`
);


// Ensure FileText and Globe are imported from lucide-react
if (!code.includes('FileText,')) {
  code = code.replace(/import \{/, 'import {\n  FileText,\n  Globe,\n  ShieldCheck,\n  CheckCircle2,\n  Activity,\n  Layers,\n  Terminal,');
}


fs.writeFileSync('src/components/GovernanceBlueprint.tsx', code);
console.log("Added SGR-028 Dossier tab");
