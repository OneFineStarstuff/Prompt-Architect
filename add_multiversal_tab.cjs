const fs = require('fs');
let code = fs.readFileSync('src/components/GovernanceBlueprint.tsx', 'utf8');

// Add "multiversal" to useState
code = code.replace(
  '| "gien">("pcaas");',
  '| "gien" | "multiversal">("pcaas");'
);

// Add button
const buttonHtml = `        <button
          onClick={() => setActiveBlueprintTab("multiversal")}
          className={\`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  \${
            activeBlueprintTab === "multiversal"
              ? "bg-indigo-600 text-white shadow-md border border-indigo-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }\`}
        >
          <Orbit className="w-3.5 h-3.5 text-pink-400" />
          Multiversal Gov & Phase XI
        </button>
      </div>`;

code = code.replace(
  /<\/div>\s*<\/div>\s*<\/div>\s*{\/\* TAB 1: CCaaS Privacy Enhancing Technologies Sandbox \*\/}/,
  buttonHtml + '\n\n    </div>\n  </div>\n</div>\n\n        {/* TAB 1: CCaaS Privacy Enhancing Technologies Sandbox */}'
);

const newTabContent = `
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
                            <strong className="text-pink-300">Partition-Tolerance Mechanics:</strong>
                            <p className="text-zinc-400 mt-1">Galactic Accession Codex (GAC) defines rules for local mesh survival during long-term cosmological isolation (GML Partition-Tolerance Specification).</p>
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
`;

const insertRegex = /(\s*)({\/\* TAB 15: GIEN Brief \*\/})/;

code = code.replace(insertRegex, `$1${newTabContent}$1$2`);

fs.writeFileSync('src/components/GovernanceBlueprint.tsx', code);
console.log("Added multiversal tab");
