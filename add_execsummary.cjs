const fs = require('fs');
let code = fs.readFileSync('src/components/GovernanceBlueprint.tsx', 'utf8');

// 1. Update activeBlueprintTab type
code = code.replace(
  /useState<"pcaas"([\s\S]*?)"phase7cycle">/g,
  `useState<"pcaas"$1"phase7cycle" | "execsummary">`
);

// 2. Add icon imports
code = code.replace(
  /} from "lucide-react";/,
  "  Layers\n} from \"lucide-react\";"
);

// 3. Add Button
const buttonToAdd = `
        <button
          onClick={() => setActiveBlueprintTab("execsummary")}
          className={\`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  \${
            activeBlueprintTab === "execsummary"
              ? "bg-slate-100 text-slate-900 shadow-md border border-slate-300"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }\`}
        >
          <Layers className={\`w-3.5 h-3.5 \${activeBlueprintTab === "execsummary" ? "text-slate-900" : "text-slate-400"}\`} />
          Exec Summary
        </button>
`;

code = code.replace(
  /(\s*<\/button>\s*)(<\/div>\s*{\/\* Grid: Main interactive Workspace)/,
  '$1' + buttonToAdd + '$2'
);

// 4. Add Tab Contents
const tabContent = `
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
`;

code = code.replace(
  /(\s*)(<\/div>\s*<!-- End Left Column -->|\s*<\/div>\s*{\/\* Right Column:)/,
  '$1' + tabContent + '$1$2'
);

fs.writeFileSync('src/components/GovernanceBlueprint.tsx', code);
console.log("Added execsummary tab");
