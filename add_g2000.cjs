const fs = require('fs');
let code = fs.readFileSync('src/components/GovernanceBlueprint.tsx', 'utf8');

code = code.replace(
  /useState<"pcaas" \| "sandbox" \| "pqc" \| "sentinel" \| "swarm" \| "blueprint" \| "checklist" \| "omnimonitor" \| "dossier" \| "epoch" \| "agibrief">/,
  'useState<"pcaas" | "sandbox" | "pqc" | "sentinel" | "swarm" | "blueprint" | "checklist" | "omnimonitor" | "dossier" | "epoch" | "agibrief" | "g2000">'
);

const tabButton = `
        <button
          onClick={() => setActiveBlueprintTab("g2000")}
          className={\`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  \${
            activeBlueprintTab === "g2000"
              ? "bg-indigo-600 text-white shadow-md border border-indigo-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }\`}
        >
          <Shield className="w-3.5 h-3.5 text-fuchsia-400" />
          G-SIFI Master Dossier
        </button>
`;

code = code.replace(
  /(<button[\s\S]*?onClick=\{\(\) => setActiveBlueprintTab\("agibrief"\)\}[\s\S]*?<\/button>)/,
  `$1${tabButton}`
);

const g2000Content = `
          {/* TAB 9: G-SIFI Master Dossier */}
          {activeBlueprintTab === "g2000" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(217, 70, 239, 0.15) 0%, transparent 50%, rgba(99, 102, 241, 0.15) 100%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Shield className="w-8 h-8 text-fuchsia-500" />
                        G-SIFI Master Supervisory Dossier
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Daily regulator-ready DevSecOps and AI governance brief for Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0 across Global Systemically Important Financial Institutions (G-SIFIs) and Fortune 500.
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="bg-fuchsia-900/40 text-fuchsia-400 border border-fuchsia-800/50 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest block mb-2 w-fit ml-auto">
                        SEALED PLANETARY DOSSIER
                      </span>
                      <p className="text-xs text-zinc-500 font-mono">Date: 2026-07-23</p>
                      <p className="text-xs text-zinc-500 font-mono">Epoch: GIEN Phase VI-δ</p>
                    </div>
                  </div>

                  <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6 font-mono text-xs text-zinc-300">
                    <div className="text-fuchsia-400 mb-2">&lt;title&gt;GIEN Phase VI-δ: Planetary Governance Mesh Status & G-SIFI Control Verification&lt;/title&gt;</div>
                    <div className="text-emerald-400 mb-2">&lt;abstract&gt;This technical report certifies the deterministic integrity of all 10 GIEN control domains, post-quantum WORM audit logging, TPM/TEE attestation, and zk-verified containment protocols. Multi-jurisdictional alignment achieved across 15+ global frameworks including EU AI Act, DORA, and NIST AI RMF.&lt;/abstract&gt;</div>
                    <div className="text-zinc-400">&lt;content&gt;</div>
                    
                    <div className="mt-4 pl-4 space-y-6">
                      {/* Section 1 */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">1. Verification of 10 GIEN Control Domains</h4>
                        <ul className="space-y-1.5">
                          <li><span className="text-emerald-500">✓</span> <strong>DevSecOps & CI/CD:</strong> GitOps zero-trust deployment posture verified via OSCAL-to-OPA pipeline.</li>
                          <li><span className="text-emerald-500">✓</span> <strong>G-SRI Index:</strong> Systemic risk nominal (14.22) across containment rings.</li>
                          <li><span className="text-emerald-500">✓</span> <strong>WORM/Merkle/PQC:</strong> Post-quantum Kafka audit logs anchored via Falcon-1024.</li>
                          <li><span className="text-emerald-500">✓</span> <strong>Attestation:</strong> TPM/TEE/vTPM coherence confirmed multi-region.</li>
                          <li><span className="text-emerald-500">✓</span> <strong>K8s Zero-Trust:</strong> Admission controllers enforcing signed container images.</li>
                          <li><span className="text-emerald-500">✓</span> <strong>Compliance-as-Code:</strong> OPA/Rego synchronized with planetary directives.</li>
                          <li><span className="text-emerald-500">✓</span> <strong>ASA Containment:</strong> Autonomous Supervisory Agent drift &lt; 0.005%.</li>
                          <li><span className="text-emerald-500">✓</span> <strong>Proof Pipelines:</strong> zk-SNARK/SnarkPack & zkML circuit generation healthy.</li>
                          <li><span className="text-emerald-500">✓</span> <strong>Kill-Switch & Heartbeats:</strong> On-chain containment heartbeats broadcasting globally.</li>
                          <li><span className="text-emerald-500">✓</span> <strong>Terraform Integrity:</strong> Multi-region deployments pass cryptographically signed drift checks.</li>
                        </ul>
                      </div>

                      {/* Section 2 */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">2. zk-Verified AI Controls & Telemetry</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="p-3 bg-zinc-900/50 rounded border border-zinc-800/50">
                            <div className="font-bold text-indigo-400 mb-1">TLA+ Safety Invariants</div>
                            <div>Containment properties formally proved safe.</div>
                          </div>
                          <div className="p-3 bg-zinc-900/50 rounded border border-zinc-800/50">
                            <div className="font-bold text-indigo-400 mb-1">Circom/Groth16</div>
                            <div>Systemic risk circuits passing 100% verifier checks.</div>
                          </div>
                          <div className="p-3 bg-zinc-900/50 rounded border border-zinc-800/50">
                            <div className="font-bold text-indigo-400 mb-1">GC-IR Bridges</div>
                            <div>Privacy-preserving compliance proofs active.</div>
                          </div>
                          <div className="p-3 bg-zinc-900/50 rounded border border-zinc-800/50">
                            <div className="font-bold text-indigo-400 mb-1">zk-STARK</div>
                            <div>Recursive aggregation latency &lt; 1.2s.</div>
                          </div>
                        </div>
                      </div>

                      {/* Section 3 */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">3. Stress Simulations & Replay Determinism</h4>
                        <table className="w-full text-left mt-2 border border-zinc-800">
                          <thead>
                            <tr className="bg-zinc-900 border-b border-zinc-800">
                              <th className="p-2 text-zinc-400">Scenario Execution</th>
                              <th className="p-2 text-zinc-400">Target</th>
                              <th className="p-2 text-emerald-400">Outcome</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="border-b border-zinc-800">
                              <td className="p-2">Red Dawn</td>
                              <td className="p-2">Heartbeat Segregation</td>
                              <td className="p-2">CONTAINED (0.4s reaction)</td>
                            </tr>
                            <tr className="border-b border-zinc-800">
                              <td className="p-2">Attestation Split</td>
                              <td className="p-2">EU/US Fork</td>
                              <td className="p-2">RESOLVED (Merged)</td>
                            </tr>
                            <tr className="border-b border-zinc-800">
                              <td className="p-2">Cascading-06</td>
                              <td className="p-2">MoERouterBoundedness</td>
                              <td className="p-2">BOUNDED</td>
                            </tr>
                            <tr>
                              <td className="p-2">Panel 13-15 Replay</td>
                              <td className="p-2">Replay Determinism</td>
                              <td className="p-2">100% BIT-EXACT</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      {/* Section 4 */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">4. Multi-Jurisdictional Alignment Matrix</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {["EU AI Act (Annex IV, Art 35/51)", "NIST AI RMF 1.0 (GenAI Profile / AI 600-1)", "ISO/IEC 42001 AIMS", "Basel III/IV", "SR 11-7", "SR 26-2", "DORA", "NIS2", "GDPR (Art 22/35)", "FCRA/ECOA", "MAS/HKMA FEAT", "2025 AI Risk Guidelines", "FCA SMCR & Consumer Duty", "HKMA Fintech 2030 AI²", "SEC Rule 17a-4", "ICGC/GASO"].map((reg, idx) => (
                            <span key={idx} className="bg-fuchsia-900/20 text-fuchsia-300 px-2 py-0.5 rounded border border-fuchsia-800/30">
                              {reg}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Section 5 */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">5. Civilizational AI Governance (2035-2100+)</h4>
                        <p>Treaty-grade planetary governance mesh readiness verified. Epoch 2035-2100 projections indicate stable convergence of Sovereign Merkle Roots. Multi-region synchronization fully operational across all orbital and terrestrial datacenters.</p>
                      </div>

                      {/* Section 6 */}
                      <div className="bg-indigo-950/30 border border-indigo-500/30 p-4 rounded mt-4">
                        <h4 className="text-sm font-bold text-indigo-400 mb-2 uppercase tracking-widest border-b border-indigo-500/30 pb-1">Transmission Manifest</h4>
                        <ul className="space-y-1 text-indigo-200">
                          <li>[x] Supervisory Submission Readiness Certificate: ATTACHED</li>
                          <li>[x] Supervisory Transmittal Letter: SIGNED (Cryptographic)</li>
                          <li>[x] Transmission Package Manifest: COMPILED</li>
                          <li>[x] Perturbation Library: INCLUDED</li>
                          <li>[x] Sealed Dossier Status: <strong>TRANSMITTED TO SUPERVISORY COLLEGE</strong></li>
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
  /(\{\/\* TAB 8: Enterprise AGI Brief \*\/\s*\{activeBlueprintTab === "agibrief" && \([\s\S]*?\)\}\s*)?(?=\{\/\* \={10,})/i,
  `$1\n${g2000Content}`
);

fs.writeFileSync('src/components/GovernanceBlueprint.tsx', code);
console.log("Added G-SIFI Dossier tab");
