const fs = require('fs');
let code = fs.readFileSync('src/components/GovernanceBlueprint.tsx', 'utf8');

// 1. Update activeBlueprintTab type
code = code.replace(
  /useState<"pcaas"([\s\S]*?)"execsummary">/g,
  `useState<"pcaas"$1"execsummary" | "phase11infinity">`
);

// 2. Add icon imports
code = code.replace(
  /} from "lucide-react";/,
  "  Infinity\n} from \"lucide-react\";"
);

// 3. Add Button
const buttonToAdd = `
        <button
          onClick={() => setActiveBlueprintTab("phase11infinity")}
          className={\`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all  \${
            activeBlueprintTab === "phase11infinity"
              ? "bg-rose-600 text-white shadow-md border border-rose-500/50"
              : "text-zinc-400 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900 hover:text-white"
          }\`}
        >
          <Infinity className="w-3.5 h-3.5 text-rose-400" />
          Phase XI Terminal
        </button>
`;

code = code.replace(
  /(\s*<\/button>\s*)(<\/div>\s*{\/\* Grid: Main interactive Workspace)/,
  '$1' + buttonToAdd + '$2'
);

// 4. Add Tab Contents
const tabContent = `
          {/* TAB 28: Phase XI Infinity Terminal Operations */}
          {activeBlueprintTab === "phase11infinity" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(135deg, rgba(244, 63, 94, 0.15) 0%, transparent 100%)' }}></div>
                <div className="relative z-10 space-y-8">
                  <div className="border-b border-zinc-800 pb-6 flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                        <Infinity className="w-8 h-8 text-rose-500" />
                        GIEN Phase VI-δ to Phase XI Constitutional Governance
                      </h2>
                      <p className="text-zinc-400 text-sm mt-2 max-w-4xl leading-relaxed">
                        Planetary-to-multiversal governance meshes, Merkle lattice lineage continuity, hardware-attested invariants, and Phase XI Infinity Pillar terminal operations serving as a model for OSCAL-based record architecture.
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Architectural Continuity & Invariants */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-rose-400">
                        Constitutional Architecture & Invariants
                      </h4>
                      <div className="space-y-3 text-xs text-zinc-300">
                        <p>
                          <strong>Lineage Continuity:</strong> Transition from Phase VI-δ (Tripod) to Phase XI (Infinity Pillars). Rooted in hardware-attested governance invariants ensuring unbroken succession across epochs.
                        </p>
                        <p>
                          <strong>Invariant Health Metrics:</strong> <br/>
                          G-SRI, C-SRI, CGR-I, CCR-I, CosmicCoherence, ExistentialEquilibrium, TranscendentNeutrality, EntropyContinuity, ContainmentSoundness, DeadmanConsistency, PQC-SignatureIntegrity, TranscendentNeutrality-X, ExistentialEquilibrium-X.
                        </p>
                        <p>
                          <strong>Cryptographic Lineage:</strong> <br/>
                          Falcon-1024 → ML-DSA-87 → LBLS-2040 → LBLS-2068.
                        </p>
                      </div>
                    </div>

                    {/* Merkle Structures & Topology */}
                    <div className="bg-black/50 border border-zinc-800/80 rounded-xl p-6">
                      <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest border-b border-zinc-800 pb-2 text-rose-400">
                        Merkle Lattices & IMTA-2.0 Failure Classes
                      </h4>
                      <ul className="space-y-2 text-xs text-zinc-300">
                        <li><strong>Merkle Lattice Structures:</strong> Planetary Trees → Galactic DAGs → Cosmic Hyper-Lattices → Multiversal Root Chains.</li>
                        <li><strong>IMTA-2.0 Interstellar Topology:</strong> Admissibility handling multi-epoch drift, ensuring continuity across failure classes TI–TV.</li>
                        <li><strong>GML Partition-Tolerance:</strong> Maintains ledger coherence even during millenia-long light-speed communication delays across galactic nodes.</li>
                      </ul>
                    </div>

                    {/* Treaty & Accession Engines */}
                    <div className="bg-zinc-900/80 border border-rose-900/30 rounded-xl p-6 md:col-span-2">
                      <h4 className="text-sm font-bold text-rose-400 mb-4 uppercase tracking-widest border-b border-rose-900/50 pb-2">
                        Supervisory-College & Treaty-Era Mechanisms
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-zinc-300">
                        <div className="space-y-2">
                          <strong className="text-white">Treaty Engines:</strong>
                          <p className="text-zinc-400">Galactic Accession Codex, Inter-Civilizational Treaty Engine, Cosmic Treaty Engine. Mediates multiversal governance and establishes multi-species invariant alignment.</p>
                        </div>
                        <div className="space-y-2">
                          <strong className="text-white">OSCAL-Based Evolution:</strong>
                          <p className="text-zinc-400">Models how daily compliance reporting transforms into a sealed governance corpus over time, serving as an immutable bedrock for deep-time auditing.</p>
                        </div>
                      </div>
                    </div>

                    {/* Phase XI Terminal Operations */}
                    <div className="bg-zinc-900/80 border border-pink-900/30 rounded-xl p-6 md:col-span-2">
                      <h4 className="text-sm font-bold text-pink-400 mb-4 uppercase tracking-widest border-b border-pink-900/50 pb-2">
                        Phase XI Infinity Pillar: Terminal Operations
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-zinc-300">
                        <div className="bg-black/40 border border-zinc-800 p-4 rounded-lg">
                          <strong className="text-pink-300 block mb-2">Final Continuity Root Generation (FCRG)</strong>
                          <p className="text-zinc-400">Sealing the multi-epoch Merkle lattice into a singular invariant digest. Locks the evolutionary lineage of the systemic risk telemetry.</p>
                        </div>
                        <div className="bg-black/40 border border-zinc-800 p-4 rounded-lg">
                          <strong className="text-pink-300 block mb-2">Silence Attestation (SA-P)</strong>
                          <p className="text-zinc-400">Protocol ensuring entropy continuity and stabilization of all terminal processes. Asserts the cessation of unbounded optimization.</p>
                        </div>
                        <div className="bg-black/40 border border-zinc-800 p-4 rounded-lg">
                          <strong className="text-pink-300 block mb-2">Constitutional Dissolution Reflection</strong>
                          <p className="text-zinc-400">Archiving the governance corpus. Reflects the ultimate cessation of regulatory enforcement, transferring absolute custody to the sealed inter-civilizational archival substrate.</p>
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
console.log("Added phase11infinity tab");
