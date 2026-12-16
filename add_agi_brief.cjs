const fs = require('fs');
let code = fs.readFileSync('src/components/GovernanceBlueprint.tsx', 'utf8');

// Update useState type
code = code.replace(
  /useState<"pcaas" \| "sandbox" \| "pqc" \| "sentinel" \| "swarm" \| "blueprint" \| "checklist" \| "omnimonitor" \| "dossier" \| "epoch">/,
  'useState<"pcaas" | "sandbox" | "pqc" | "sentinel" | "swarm" | "blueprint" | "checklist" | "omnimonitor" | "dossier" | "epoch" | "agibrief">'
);

// Add Tab Button
const tabButton = `
        <button
          onClick={() => setActiveBlueprintTab("agibrief")}
          className={\`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  \${
            activeBlueprintTab === "agibrief"
              ? "bg-indigo-600 text-white shadow-md border border-indigo-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }\`}
        >
          <Server className="w-3.5 h-3.5 text-cyan-400" />
          Enterprise AGI Brief
        </button>
`;

code = code.replace(
  /(<button[\s\S]*?onClick=\{\(\) => setActiveBlueprintTab\("epoch"\)\}[\s\S]*?<\/button>)/,
  `$1${tabButton}`
);

// Add content for the AGI brief tab
const agiBriefContent = `
          {/* TAB 8: Enterprise AGI Brief */}
          {activeBlueprintTab === "agibrief" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(45deg, rgba(6, 182, 212, 0.1) 25%, transparent 25%, transparent 50%, rgba(6, 182, 212, 0.1) 50%, rgba(6, 182, 212, 0.1) 75%, transparent 75%, transparent)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Server className="w-8 h-8 text-cyan-500" />
                        Enterprise AGI/ASI Governance Supervisory Brief
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Daily regulator-focused operational verification for Global Systemically Important Financial Institutions (G-SIFIs). Covers GIEN Phase VI-δ, Omni-Sentinel v4.0, Unified Supervisory Control Plane v3.0, and zk-verified containment.
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="bg-cyan-900/40 text-cyan-400 border border-cyan-800/50 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest block mb-2 w-fit ml-auto">
                        SEALED DOSSIER ACTIVE
                      </span>
                      <p className="text-xs text-zinc-500 font-mono">Date: 2026-07-23</p>
                      <p className="text-xs text-zinc-500 font-mono">Epochs: 2026-2035, 2035-2100+</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    {/* Telemetry & Containment */}
                    <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-5 space-y-4">
                      <h3 className="text-sm font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-2">
                        <Activity className="w-4 h-4" />
                        Systemic Risk & Containment Health
                      </h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-black/40 p-3 rounded border border-zinc-800">
                          <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider block mb-1">G-SRI Index</span>
                          <span className="text-xl font-mono text-emerald-400">14.22</span>
                          <span className="text-[10px] text-emerald-500/70 ml-2">Nominal</span>
                        </div>
                        <div className="bg-black/40 p-3 rounded border border-zinc-800">
                          <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider block mb-1">Containment Ring</span>
                          <span className="text-xl font-mono text-emerald-400">SECURE</span>
                          <span className="text-[10px] text-emerald-500/70 ml-2">Zero Drift</span>
                        </div>
                      </div>
                      <ul className="space-y-2 text-xs text-zinc-300 font-mono mt-4">
                        <li className="flex items-center justify-between"><span className="text-zinc-500">TPM/TEE Attestation:</span><span className="text-emerald-400">VERIFIED</span></li>
                        <li className="flex items-center justify-between"><span className="text-zinc-500">Post-Quantum WORM Ledger:</span><span className="text-emerald-400">FALCON-1024</span></li>
                        <li className="flex items-center justify-between"><span className="text-zinc-500">ASA Containment:</span><span className="text-emerald-400">ACTIVE</span></li>
                      </ul>
                    </div>

                    {/* zk-Verified Controls */}
                    <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-5 space-y-4">
                      <h3 className="text-sm font-bold text-purple-400 uppercase tracking-widest flex items-center gap-2">
                        <Lock className="w-4 h-4" />
                        zk-Verified AI Controls
                      </h3>
                      <div className="space-y-2 text-xs font-mono">
                        <div className="flex items-center justify-between bg-black/40 p-2 rounded border border-zinc-800">
                          <span className="text-zinc-300">TLA+ Safety Invariants</span>
                          <span className="text-emerald-400 bg-emerald-950/30 px-2 py-0.5 rounded">PROVED</span>
                        </div>
                        <div className="flex items-center justify-between bg-black/40 p-2 rounded border border-zinc-800">
                          <span className="text-zinc-300">OPA/Rego Compliance-as-Code</span>
                          <span className="text-emerald-400 bg-emerald-950/30 px-2 py-0.5 rounded">SYNCED</span>
                        </div>
                        <div className="flex items-center justify-between bg-black/40 p-2 rounded border border-zinc-800">
                          <span className="text-zinc-300">zk-SNARK Risk Circuits</span>
                          <span className="text-emerald-400 bg-emerald-950/30 px-2 py-0.5 rounded">Groth16</span>
                        </div>
                        <div className="flex items-center justify-between bg-black/40 p-2 rounded border border-zinc-800">
                          <span className="text-zinc-300">zkML Proving Pipeline</span>
                          <span className="text-emerald-400 bg-emerald-950/30 px-2 py-0.5 rounded">HEALTHY</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Multi-Jurisdictional Reg Mappings */}
                  <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-5">
                    <h3 className="text-sm font-bold text-amber-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <Layers className="w-4 h-4" />
                      Multi-Jurisdictional Regulatory Alignment
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {[
                        "EU AI Act (Annex IV, Art 35/51)", "NIST AI RMF 1.0", "ISO/IEC 42001 AIMS",
                        "Basel III/IV", "SR 11-7", "SR 26-2", "DORA", "NIS2", "GDPR (Art 22/35)",
                        "FCRA/ECOA", "MAS/HKMA FEAT", "FCA SMCR & Consumer Duty",
                        "HKMA Fintech 2030 AI²", "SEC Rule 17a-4", "ICGC/GASO"
                      ].map((reg, idx) => (
                        <span key={idx} className="bg-zinc-800 text-zinc-300 px-2 py-1 rounded text-xs font-mono border border-zinc-700">
                          {reg}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Operational Dashboard Checklist & Traceability */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-5">
                      <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        Dashboard Checklist & Traceability
                      </h3>
                      <ul className="space-y-2 text-xs text-zinc-300">
                        <li className="flex gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Unified Corpus Index Traceability Verified</li>
                        <li className="flex gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Perturbation Library Updated & Synced</li>
                        <li className="flex gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Implementation Blueprints Executed</li>
                        <li className="flex gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Roadmap Status: Epoch 2026-2035 Aligned</li>
                      </ul>
                    </div>

                    <div className="bg-zinc-900 border border-zinc-800/80 rounded-xl p-5">
                      <h3 className="text-sm font-bold text-rose-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Terminal className="w-4 h-4" />
                        Simulation & Replay Integration
                      </h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-zinc-700">
                              <th className="py-1 text-zinc-400 font-bold uppercase">Scenario</th>
                              <th className="py-1 text-zinc-400 font-bold uppercase">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="border-b border-zinc-800">
                              <td className="py-1 font-mono">Red Dawn Simulation</td>
                              <td className="py-1 text-emerald-400">PASSED</td>
                            </tr>
                            <tr className="border-b border-zinc-800">
                              <td className="py-1 font-mono">Perturbation Execution</td>
                              <td className="py-1 text-emerald-400">CONTAINED</td>
                            </tr>
                            <tr>
                              <td className="py-1 font-mono">Panel 15 Replay</td>
                              <td className="py-1 text-emerald-400">DETERMINISTIC</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  {/* Submission Readiness */}
                  <div className="bg-indigo-950/20 border border-indigo-500/20 rounded-xl p-6">
                    <h3 className="text-lg font-bold text-indigo-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      Supervisory Submission Readiness
                    </h3>
                    <div className="flex flex-wrap gap-4 text-sm mb-4">
                      <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded border border-zinc-800">
                        <FileText className="w-4 h-4 text-emerald-400" />
                        <span className="text-zinc-300 font-mono">Submission Readiness Certificate</span>
                      </div>
                      <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded border border-zinc-800">
                        <FileText className="w-4 h-4 text-emerald-400" />
                        <span className="text-zinc-300 font-mono">Supervisory Transmittal Letter</span>
                      </div>
                      <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded border border-zinc-800">
                        <FileText className="w-4 h-4 text-emerald-400" />
                        <span className="text-zinc-300 font-mono">Transmission Package Manifest</span>
                      </div>
                    </div>
                    <div className="p-3 bg-black/40 rounded border border-indigo-900/50 text-emerald-400 text-xs font-mono">
                      &gt; DOSSIER_STATUS: SEALED. Cryptographic hash appended to Cosmic Registry. Ready for College of Supervisors transmittal.
                    </div>
                  </div>

                </div>
              </div>
            </div>
          )}
`;

code = code.replace(
  /(\{\/\* TAB 7: Epoch Closure & Cosmic Attestation \*\/\s*\{activeBlueprintTab === "epoch" && \([\s\S]*?\)\}\s*)?(?=\{\/\* \={10,})/i,
  `$1\n${agiBriefContent}`
);

fs.writeFileSync('src/components/GovernanceBlueprint.tsx', code);
console.log("Added AGI Brief tab");
