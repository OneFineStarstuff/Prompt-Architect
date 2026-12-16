const fs = require('fs');
let code = fs.readFileSync('src/components/GovernanceBlueprint.tsx', 'utf8');

code = code.replace(
  /useState<"pcaas" \| "sandbox" \| "pqc" \| "sentinel" \| "swarm" \| "blueprint" \| "checklist" \| "omnimonitor" \| "dossier" \| "epoch" \| "agibrief" \| "g2000" \| "covenant">/,
  'useState<"pcaas" | "sandbox" | "pqc" | "sentinel" | "swarm" | "blueprint" | "checklist" | "omnimonitor" | "dossier" | "epoch" | "agibrief" | "g2000" | "covenant" | "treaty">'
);

const tabButton = `
        <button
          onClick={() => setActiveBlueprintTab("treaty")}
          className={\`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  \${
            activeBlueprintTab === "treaty"
              ? "bg-indigo-600 text-white shadow-md border border-indigo-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }\`}
        >
          <Landmark className="w-3.5 h-3.5 text-violet-400" />
          Treaty & Civilizational Mesh
        </button>
`;

code = code.replace(
  /(<button[\s\S]*?onClick=\{\(\) => setActiveBlueprintTab\("covenant"\)\}[\s\S]*?<\/button>)/,
  `$1${tabButton}`
);

const treatyContent = `
          {/* TAB 11: Treaty & Civilizational Mesh */}
          {activeBlueprintTab === "treaty" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(to right, rgba(139, 92, 246, 0.15), transparent 50%, rgba(139, 92, 246, 0.15))' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Landmark className="w-8 h-8 text-violet-500" />
                        Treaty-Grade Civilizational Mesh & DevSecOps Supervisory Brief
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Daily regulator-ready DevSecOps, AI governance, and systemic-risk supervisory brief and artefact package for the GIEN Phase VI-δ planetary governance mesh, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0 across G-SIFIs, Global 2000, and Fortune 500.
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="bg-violet-900/40 text-violet-400 border border-violet-800/50 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest block mb-2 w-fit ml-auto">
                        CFE-1.0 / SGR-028 SECURED
                      </span>
                      <p className="text-xs text-zinc-500 font-mono">Epoch: 2026-2035 & 2035-2100+</p>
                      <p className="text-xs text-zinc-500 font-mono">Dossier Status: SEALED</p>
                    </div>
                  </div>

                  <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6 font-mono text-xs text-zinc-300">
                    <div className="text-violet-400 mb-2">&lt;title&gt;Treaty-Grade Cryptographic Governance Analysis: GIEN Phase VI-δ & CFE-1.0/SGR-028 Compliance Report&lt;/title&gt;</div>
                    <div className="text-emerald-400 mb-2">&lt;abstract&gt;This technical submission certifies the deterministic execution and continuous assurance lifecycle traces of the Omni-Sentinel v4.0 architecture. Zero-knowledge voting protocol posture verified. Transcript Registry and Intervention Proof Verifier smart contracts actively tracking compliance across EU AI Act, NIST AI 600-1, and 15+ global frameworks.&lt;/abstract&gt;</div>
                    <div className="text-zinc-400">&lt;content&gt;</div>
                    
                    <div className="mt-4 pl-4 space-y-6">
                      
                      {/* Section 1: 10 Domains */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">1. Verification of 10 GIEN Control Domains</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                          <div className="flex justify-between items-center bg-zinc-900/30 p-1.5 rounded"><span className="text-emerald-500">✓ DevSecOps (GitOps)</span><span className="text-[9px] bg-emerald-900/30 px-1 text-emerald-300 rounded">OSCAL-OPA MAPPED</span></div>
                          <div className="flex justify-between items-center bg-zinc-900/30 p-1.5 rounded"><span className="text-emerald-500">✓ G-SRI Telemetry</span><span className="text-[9px] bg-emerald-900/30 px-1 text-emerald-300 rounded">NOMINAL (14.22)</span></div>
                          <div className="flex justify-between items-center bg-zinc-900/30 p-1.5 rounded"><span className="text-emerald-500">✓ PQC WORM Ledger</span><span className="text-[9px] bg-emerald-900/30 px-1 text-emerald-300 rounded">FALCON-1024 ANCHORED</span></div>
                          <div className="flex justify-between items-center bg-zinc-900/30 p-1.5 rounded"><span className="text-emerald-500">✓ TPM/TEE/vTPM</span><span className="text-[9px] bg-emerald-900/30 px-1 text-emerald-300 rounded">COHERENT</span></div>
                          <div className="flex justify-between items-center bg-zinc-900/30 p-1.5 rounded"><span className="text-emerald-500">✓ Kubernetes Zero-Trust</span><span className="text-[9px] bg-emerald-900/30 px-1 text-emerald-300 rounded">ENFORCED</span></div>
                          <div className="flex justify-between items-center bg-zinc-900/30 p-1.5 rounded"><span className="text-emerald-500">✓ Zero-Trust AI Governance</span><span className="text-[9px] bg-emerald-900/30 px-1 text-emerald-300 rounded">OPA/Rego ACTIVE</span></div>
                          <div className="flex justify-between items-center bg-zinc-900/30 p-1.5 rounded"><span className="text-emerald-500">✓ ASA Containment</span><span className="text-[9px] bg-emerald-900/30 px-1 text-emerald-300 rounded">DRIFT BOUNDED</span></div>
                          <div className="flex justify-between items-center bg-zinc-900/30 p-1.5 rounded"><span className="text-emerald-500">✓ zkML Proof Pipeline</span><span className="text-[9px] bg-emerald-900/30 px-1 text-emerald-300 rounded">zk-SNARK/SnarkPack</span></div>
                          <div className="flex justify-between items-center bg-zinc-900/30 p-1.5 rounded"><span className="text-emerald-500">✓ Containment Heartbeats</span><span className="text-[9px] bg-emerald-900/30 px-1 text-emerald-300 rounded">ON-CHAIN KILL-SWITCH</span></div>
                          <div className="flex justify-between items-center bg-zinc-900/30 p-1.5 rounded"><span className="text-emerald-500">✓ Multi-Region Terraform</span><span className="text-[9px] bg-emerald-900/30 px-1 text-emerald-300 rounded">INTEGRITY VERIFIED</span></div>
                        </div>
                      </div>

                      {/* Section 2: Telemetry */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">2. Daily Systemic-Risk Telemetry & Governance Posture</h4>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
                          <div className="bg-zinc-900 border border-zinc-800 rounded p-3">
                            <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1">Containment Ring</div>
                            <div className="text-lg font-mono text-emerald-400">SECURE</div>
                          </div>
                          <div className="bg-zinc-900 border border-zinc-800 rounded p-3">
                            <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1">Multi-Region Sync</div>
                            <div className="text-lg font-mono text-emerald-400">VERIFIED</div>
                          </div>
                          <div className="bg-zinc-900 border border-zinc-800 rounded p-3">
                            <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1">Telemetry Attest</div>
                            <div className="text-lg font-mono text-emerald-400">SIGNED</div>
                          </div>
                          <div className="bg-zinc-900 border border-zinc-800 rounded p-3">
                            <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1">WORM/Merkle PQC</div>
                            <div className="text-lg font-mono text-emerald-400">ANCHORED</div>
                          </div>
                        </div>
                        <p className="mt-3 text-zinc-400">Stress Simulation Outcomes: <span className="text-emerald-400">Red Dawn</span> (Contained), <span className="text-emerald-400">Attestation Split</span> (Resolved), <span className="text-emerald-400">Cascading-06</span> (Bounded). Panel 13-15 replay determinism strictly maintained.</p>
                      </div>

                      {/* Section 3: Cross-Jurisdictional & OSCAL */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">3. OSCAL-Mapped Controls & Cross-Jurisdictional Compliance Matrix</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {["EU AI Act (Annex IV, Art 35/51)", "NIST AI RMF 1.0", "NIST AI 600-1 (GenAI)", "ISO/IEC 42001 AIMS", "Basel III/IV", "SR 11-7", "SR 26-2", "DORA", "NIS2", "GDPR (Art 22/35)", "FCRA/ECOA", "MAS/HKMA FEAT", "2025 AI Risk Guidelines", "FCA SMCR & Consumer Duty", "HKMA Fintech 2030 AI²", "SEC Rule 17a-4", "ICGC/GASO"].map((reg, idx) => (
                            <span key={idx} className="bg-indigo-900/20 text-indigo-300 px-2 py-0.5 rounded border border-indigo-800/30">
                              {reg}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Section 4: Treaty-Grade Analysis */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">4. Treaty-Grade Constitutional & Cryptographic Governance (CFE-1.0/SGR-028)</h4>
                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <div className="flex justify-between items-center bg-black/40 p-2 rounded border border-zinc-800">
                              <span>SemanticIntegrityMaintained Invariant</span>
                              <span className="text-emerald-400">TLA+ PROVED</span>
                            </div>
                            <div className="flex justify-between items-center bg-black/40 p-2 rounded border border-zinc-800">
                              <span>zk-Proof Transcript Structures</span>
                              <span className="text-emerald-400">VALIDATED</span>
                            </div>
                            <div className="flex justify-between items-center bg-black/40 p-2 rounded border border-zinc-800">
                              <span>Transcript Registry Smart Contract</span>
                              <span className="text-emerald-400">L1 SETTLED</span>
                            </div>
                            <div className="flex justify-between items-center bg-black/40 p-2 rounded border border-zinc-800">
                              <span>Intervention Proof Verifier</span>
                              <span className="text-emerald-400">ACTIVE</span>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <div className="flex justify-between items-center bg-black/40 p-2 rounded border border-zinc-800">
                              <span>Supervisory Stress-Test Choreography</span>
                              <span className="text-emerald-400">SCHEDULED</span>
                            </div>
                            <div className="flex justify-between items-center bg-black/40 p-2 rounded border border-zinc-800">
                              <span>Zero-Knowledge Voting Protocol</span>
                              <span className="text-emerald-400">POSTURE: SECURE</span>
                            </div>
                            <div className="flex justify-between items-center bg-black/40 p-2 rounded border border-zinc-800">
                              <span>Continuous Assurance Lifecycle Traces</span>
                              <span className="text-emerald-400">MAPPED</span>
                            </div>
                            <div className="flex justify-between items-center bg-black/40 p-2 rounded border border-zinc-800">
                              <span>Treaty Audit Briefing Artefacts</span>
                              <span className="text-emerald-400">GENERATED</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Section 5: Transmission Package */}
                      <div className="bg-violet-950/20 border border-violet-500/30 p-4 rounded mt-4">
                        <h4 className="text-sm font-bold text-violet-400 mb-2 uppercase tracking-widest border-b border-violet-500/30 pb-1">5. Regulator-Ready Submission Package Structure</h4>
                        <ul className="space-y-1 text-violet-200">
                          <li>[x] Dashboard Checklists & Unified Corpus Index Traceability: INCLUDED</li>
                          <li>[x] Perturbation Libraries & Scenario Execution Tables: ATTACHED</li>
                          <li>[x] Supervisory Submission Readiness Certificate: ISSUED</li>
                          <li>[x] Supervisory Transmittal Letter & Package Manifest: SIGNED</li>
                          <li>[x] Treaty-grade archival posture (2026-2035 & 2035-2100+): SEALED</li>
                        </ul>
                      </div>
                    </div>
                    
                    <div className="text-zinc-400 mt-4">&lt;/content&gt;</div>
                  </div>

                </div>
              </div>
            </div>
          )}
`;

code = code.replace(
  /(\{\/\* TAB 10: Civilizational Governance Covenant \*\/\s*\{activeBlueprintTab === "covenant" && \([\s\S]*?\)\}\s*)?(?=\{\/\* \={10,})/i,
  `$1\n${treatyContent}`
);

fs.writeFileSync('src/components/GovernanceBlueprint.tsx', code);
console.log("Added Treaty tab");
