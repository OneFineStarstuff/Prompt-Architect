const fs = require('fs');
let code = fs.readFileSync('src/components/GovernanceBlueprint.tsx', 'utf8');

// 1. Update activeBlueprintTab type
code = code.replace(
  /useState<"pcaas"([\s\S]*?)"giencodex">/g,
  `useState<"pcaas"$1"giencodex" | "interstellar">`
);

// 2. Add icon imports
code = code.replace(
  /} from "lucide-react";/,
  "  Rocket,\n  Star,\n  Telescope\n} from \"lucide-react\";"
);

// 3. Add Button
const buttonToAdd = `        <button
          onClick={() => setActiveBlueprintTab("interstellar")}
          className={\`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  \${
            activeBlueprintTab === "interstellar"
              ? "bg-fuchsia-600 text-white shadow-md border border-fuchsia-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }\`}
        >
          <Rocket className="w-3.5 h-3.5 text-fuchsia-400" />
          Ω-GAR
        </button>
`;

code = code.replace(
  /(\s*<\/button>\s*)(<\/div>\s*{\/\* Grid: Main interactive Workspace)/,
  '$1' + buttonToAdd + '$2'
);

// 4. Add Tab Content
const tabContent = `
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
`;

code = code.replace(
  /(\s*)(<\/div>\s*<!-- End Left Column -->|\s*<\/div>\s*{\/\* Right Column:)/,
  '$1' + tabContent + '$1$2'
);

fs.writeFileSync('src/components/GovernanceBlueprint.tsx', code);
console.log("Added interstellar tab");
