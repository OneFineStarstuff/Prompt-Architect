const fs = require('fs');
let code = fs.readFileSync('src/components/GovernanceBlueprint.tsx', 'utf8');

code = code.replace(
  /useState<"pcaas" \| "sandbox" \| "pqc" \| "sentinel" \| "swarm" \| "blueprint" \| "checklist" \| "omnimonitor" \| "dossier" \| "epoch" \| "agibrief" \| "g2000">/,
  'useState<"pcaas" | "sandbox" | "pqc" | "sentinel" | "swarm" | "blueprint" | "checklist" | "omnimonitor" | "dossier" | "epoch" | "agibrief" | "g2000" | "covenant">'
);

const tabButton = `
        <button
          onClick={() => setActiveBlueprintTab("covenant")}
          className={\`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  \${
            activeBlueprintTab === "covenant"
              ? "bg-indigo-600 text-white shadow-md border border-indigo-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }\`}
        >
          <Globe className="w-3.5 h-3.5 text-blue-400" />
          Civilizational Covenant
        </button>
`;

code = code.replace(
  /(<button[\s\S]*?onClick=\{\(\) => setActiveBlueprintTab\("g2000"\)\}[\s\S]*?<\/button>)/,
  `$1${tabButton}`
);

const covenantContent = `
          {/* TAB 10: Civilizational Governance Covenant */}
          {activeBlueprintTab === "covenant" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(ellipse at center, rgba(59, 130, 246, 0.2) 0%, transparent 70%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Globe className="w-8 h-8 text-blue-500" />
                        GIEN Civilizational Governance Covenant
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Daily regulator-ready DevSecOps and AI governance supervisory brief and systemic-risk oversight for the GIEN Phase VI-δ planetary governance mesh, Sentinel AI Governance Stack v2.4, Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0.
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="bg-blue-900/40 text-blue-400 border border-blue-800/50 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest block mb-2 w-fit ml-auto">
                        TREATY-GRADE PROTOCOL
                      </span>
                      <p className="text-xs text-zinc-500 font-mono">Phases: VI-δ through XIII</p>
                      <p className="text-xs text-zinc-500 font-mono">Epochs: 2026-2035, 2035-2100+</p>
                    </div>
                  </div>

                  <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6 font-mono text-xs text-zinc-300">
                    <div className="text-blue-400 mb-2">&lt;title&gt;GIEN Civilizational Covenant & Planetary Governance Mesh Supervisory Brief&lt;/title&gt;</div>
                    <div className="text-emerald-400 mb-2">&lt;abstract&gt;Comprehensive systemic-risk oversight and DevSecOps verification. Confirms deterministic operation of Omni-Sentinel v4.0, zk-verified controls, post-quantum ledger integrity, and multi-region alignment. Treaty-grade constitutional invariants (CFE-1.0/SGR-028) remain absolutely bounded.&lt;/abstract&gt;</div>
                    <div className="text-zinc-400">&lt;content&gt;</div>
                    
                    <div className="mt-4 pl-4 space-y-6">
                      {/* Section 1 */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">1. Planetary Telemetry & Systemic-Risk Indices</h4>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
                          <div className="bg-zinc-900 border border-zinc-800 rounded p-3">
                            <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1">G-SRI Index</div>
                            <div className="text-xl font-mono text-emerald-400">14.22</div>
                          </div>
                          <div className="bg-zinc-900 border border-zinc-800 rounded p-3">
                            <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1">Containment</div>
                            <div className="text-xl font-mono text-emerald-400">100%</div>
                          </div>
                          <div className="bg-zinc-900 border border-zinc-800 rounded p-3">
                            <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1">Multi-Region Sync</div>
                            <div className="text-xl font-mono text-emerald-400">&lt;400ms</div>
                          </div>
                          <div className="bg-zinc-900 border border-zinc-800 rounded p-3">
                            <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-1">TPM/TEE/vTPM</div>
                            <div className="text-xl font-mono text-emerald-400">COHERENT</div>
                          </div>
                        </div>
                      </div>

                      {/* Section 2 */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">2. zk-Verified AI Controls & Cryptographic Ledger</h4>
                        <ul className="space-y-1.5">
                          <li><span className="text-emerald-500">✓</span> <strong>OSCAL-Mapped Controls:</strong> Active enforcement via OPA/Rego CI/CD integration.</li>
                          <li><span className="text-emerald-500">✓</span> <strong>zkML Proof Pipelines:</strong> Health confirmed. Proving overhead nominal.</li>
                          <li><span className="text-emerald-500">✓</span> <strong>Circom/Groth16 & zk-SNARK/zk-STARK:</strong> Systemic risk circuits generating valid proofs.</li>
                          <li><span className="text-emerald-500">✓</span> <strong>Post-Quantum Ledger:</strong> WORM/Merkle/PQC Kafka audit logging secure.</li>
                          <li><span className="text-emerald-500">✓</span> <strong>GC-IR Bridges:</strong> Privacy-preserving compliance proofs executing normally.</li>
                          <li><span className="text-emerald-500">✓</span> <strong>Treaty-Grade Invariants:</strong> CFE-1.0 and SGR-028 constitutional invariants proved safe via TLA+.</li>
                        </ul>
                      </div>

                      {/* Section 3 */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">3. Supervisory Digital Twin Replay & Stress Simulations</h4>
                        <table className="w-full text-left mt-2 border border-zinc-800">
                          <thead>
                            <tr className="bg-zinc-900 border-b border-zinc-800">
                              <th className="p-2 text-zinc-400">Simulation Target</th>
                              <th className="p-2 text-zinc-400">Execution Phase</th>
                              <th className="p-2 text-emerald-400">Outcome</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="border-b border-zinc-800">
                              <td className="p-2">Panels 13-15 Replay Bundles</td>
                              <td className="p-2">Deterministic Supervisory Digital Twin</td>
                              <td className="p-2">100% FIDELITY</td>
                            </tr>
                            <tr className="border-b border-zinc-800">
                              <td className="p-2">Red Dawn</td>
                              <td className="p-2">Stress Simulation</td>
                              <td className="p-2">CONTAINED</td>
                            </tr>
                            <tr className="border-b border-zinc-800">
                              <td className="p-2">Attestation Split</td>
                              <td className="p-2">Stress Simulation</td>
                              <td className="p-2">RESOLVED</td>
                            </tr>
                            <tr>
                              <td className="p-2">Cascading-06</td>
                              <td className="p-2">Stress Simulation</td>
                              <td className="p-2">BOUNDED</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      {/* Section 4 */}
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-zinc-800 pb-1">4. Cross-Jurisdictional Compliance Matrix</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {["EU AI Act (Annex IV, Art 35/51)", "NIST AI RMF 1.0", "NIST AI 600-1", "ISO/IEC 42001 AIMS", "Basel III/IV", "SR 11-7", "SR 26-2", "DORA", "NIS2", "GDPR", "FCRA/ECOA", "MAS/HKMA FEAT", "2025 AI Risk Guidelines", "FCA SMCR", "Consumer Duty", "HKMA Fintech 2030 AI²", "SEC Rule 17a-4", "ICGC/GASO"].map((reg, idx) => (
                            <span key={idx} className="bg-blue-900/20 text-blue-300 px-2 py-0.5 rounded border border-blue-800/30">
                              {reg}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Section 5 */}
                      <div className="bg-indigo-950/30 border border-indigo-500/30 p-4 rounded mt-4">
                        <h4 className="text-sm font-bold text-indigo-400 mb-2 uppercase tracking-widest border-b border-indigo-500/30 pb-1">Regulator-Ready Submission Package</h4>
                        <ul className="space-y-1 text-indigo-200">
                          <li>[x] OSCAL-mapped control-layer assessment results: INCLUDED</li>
                          <li>[x] Supervisory college transmission package manifest: GENERATED</li>
                          <li>[x] Sealed dossier status: <strong>LOCKED & PQC-SIGNED</strong></li>
                          <li>[x] Civilizational AI governance projections (2035-2100+): ALIGNED</li>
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
  /(\{\/\* TAB 9: G-SIFI Master Dossier \*\/\s*\{activeBlueprintTab === "g2000" && \([\s\S]*?\)\}\s*)?(?=\{\/\* \={10,})/i,
  `$1\n${covenantContent}`
);

fs.writeFileSync('src/components/GovernanceBlueprint.tsx', code);
console.log("Added Civilizational Covenant tab");
