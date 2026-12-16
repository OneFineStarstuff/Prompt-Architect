const fs = require('fs');
let code = fs.readFileSync('src/components/GovernanceBlueprint.tsx', 'utf8');

const newTabContent = `
          {/* TAB 21: GIEN Civilizational Codex & OSCAL */}
          {activeBlueprintTab === "giencodex" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(6, 182, 212, 0.15) 0%, transparent 100%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Book className="w-8 h-8 text-cyan-500" />
                        GIEN Civilizational Codex & OSCAL Assessment
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-3xl leading-relaxed">
                        Daily validation and governance documentation for OSCAL 1.1.2 assessment-results, Phase VII Constitutional Expansion, CGF-Sentinel successor architecture, and inter-epoch Archival Transmission Protocol (ATP-GIEN).
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* OSCAL 1.1.2 & Evidence */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-cyan-400">OSCAL 1.1.2 Validation</h4>
                      <p className="text-sm text-zinc-400 mb-4">Assessment-results matching SSP JSON for Sentinel AI Governance Stack v2.4, Omni-Sentinel Mesh v4.0, and USCP v3.0.</p>
                      <ul className="space-y-2 text-xs text-zinc-300">
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> <strong>GIEN Phase VI-δ Completeness:</strong> 100% control-objective coverage.</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> <strong>Evidence Integrity:</strong> PQC WORM logs & Merkle-rooted binders validated.</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> <strong>Multi-Jurisdictional Mapping:</strong> EU AI Act Annex IV, NIST RMF, ISO 42001, Basel III/IV, DORA, GDPR (Art. 22/35), SEC 17a-4.</li>
                      </ul>
                    </div>

                    {/* Regulator-Grade Documents */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-cyan-400">Governance Outputs</h4>
                      <div className="space-y-4 text-sm text-zinc-300">
                        <div>
                          <strong className="text-white block">Treaty-Level Charters</strong>
                          <p className="text-zinc-400 mt-1">Regulator-grade Board Slide Decks and Consolidated Governance Codex for Phase VI-δ → Phase VII alignment.</p>
                        </div>
                        <div>
                          <strong className="text-white block">Existential-Risk Thresholds</strong>
                          <p className="text-zinc-400 mt-1">G-SRI and C-SRI-X ladder integration. P(doom) metrics factored into kill-switch hierarchy & stress-test performance for 2026–2035.</p>
                        </div>
                      </div>
                    </div>

                    {/* Phase VII & Civilizational Compute */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6 md:col-span-2">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-cyan-400">GIEN Civilizational Compute-Governance</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-zinc-300">
                        <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                          <strong className="text-white block mb-1">Phase VII Expansion</strong>
                          <p className="text-zinc-400">Constitutional redesign of the Sentinel AI architecture to accommodate planetary-scale compute pooling and multi-stellar mesh nodes.</p>
                        </div>
                        <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                          <strong className="text-white block mb-1">CGF-Sentinel Successor</strong>
                          <p className="text-zinc-400">Advanced logic gates for civilizational resource allocation, enforcing G-SIFI safety limits at the hardware layer.</p>
                        </div>
                        <div className="p-3 bg-zinc-900 rounded border border-zinc-800/50">
                          <strong className="text-white block mb-1">C-GMRT Accession</strong>
                          <p className="text-zinc-400">Simulation environment for evaluating new civilizations joining the inter-stellar governance mesh (zero-trust accession).</p>
                        </div>
                      </div>
                    </div>

                    {/* Phase VIII & Inter-Epoch Archival */}
                    <div className="bg-zinc-900/80 border border-cyan-900/30 rounded-xl p-6 md:col-span-2">
                      <h4 className="text-sm font-bold text-cyan-400 mb-4 uppercase tracking-widest border-b border-cyan-900/50 pb-2 flex items-center gap-2">
                        <Globe className="w-4 h-4" /> Phase VIII Horizon & Inter-Epoch Archival
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-zinc-300">
                        <div className="space-y-4">
                          <div>
                            <strong className="text-white block mb-1">Superintelligence Containment</strong>
                            <p className="text-zinc-400">Phase VIII specification for absolute containment protocols, anticipating ASI breakthroughs. Enforces cognitive boundaries on self-multiplying entities.</p>
                          </div>
                        </div>
                        <div className="space-y-4">
                          <div>
                            <strong className="text-white block mb-1">Archival Transmission Protocol (ATP-GIEN)</strong>
                            <p className="text-zinc-400">A resilient, treaty-grade specification for transmitting the Epochal Retrospective Volume. Secures the entire GIEN corpus as an immutable civilizational record across epochs.</p>
                          </div>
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
  '$1' + newTabContent + '$1$2'
);

fs.writeFileSync('src/components/GovernanceBlueprint.tsx', code);
console.log("Added giencodex tab");
