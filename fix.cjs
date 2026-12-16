const fs = require('fs');
let code = fs.readFileSync('src/components/GovernanceBlueprint.tsx', 'utf8');

// Update imports
if (!code.includes('ShieldCheck')) {
  code = code.replace('import {', 'import {\n  ShieldCheck,\n  CheckCircle2,');
}

// Update Tabs
if (!code.includes('activeTab === "checklist"')) {
  code = code.replace(
    /onClick=\{\(\) => setActiveTab\("blueprint"\)\}([\s\S]*?)<\/button>/,
    `onClick={() => setActiveTab("blueprint")}$1</button>\n              <button\n                onClick={() => setActiveTab("checklist")}\n                className={\`px-3 py-1.5 rounded-md text-xs font-bold transition-colors \${activeTab === "checklist" ? "bg-zinc-800 text-white" : "bg-transparent text-zinc-500 hover:text-zinc-300" }\`}\n              >\n                Compliance Checklist\n              </button>`
  );

  const checklistContent = `
          {/* TAB 5: Regulatory Compliance Checklist */}
          {activeTab === "checklist" && (
            <div className="space-y-6 animate-fade-in pb-12">
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#6366f1 1px, transparent 1px)', backgroundSize: '16px 16px' }}></div>
                <div className="relative z-10 space-y-4">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-indigo-400" />
                    Regulatory Compliance Artifact Mapping
                  </h3>
                  <p className="text-sm text-zinc-400">Map template sensitivity levels to their required regulatory artifacts and technical prerequisites.</p>
                  
                  <div className="space-y-4 mt-6">
                    <div className="bg-zinc-950 p-4 rounded-lg border border-zinc-800">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-sm font-bold text-emerald-400 uppercase tracking-widest">Low Sensitivity</h4>
                        <span className="text-[10px] bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-900">Standard</span>
                      </div>
                      <ul className="space-y-2 text-xs text-zinc-300 font-mono">
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Standard Activity Logging</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Basic Output Filtering</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> End-User Notification of AI Usage</li>
                      </ul>
                    </div>

                    <div className="bg-zinc-950 p-4 rounded-lg border border-zinc-800">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-sm font-bold text-amber-400 uppercase tracking-widest">High Sensitivity</h4>
                        <span className="text-[10px] bg-amber-950 text-amber-300 px-2 py-0.5 rounded-full border border-amber-900">Regulated</span>
                      </div>
                      <ul className="space-y-2 text-xs text-zinc-300 font-mono">
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-amber-500" /> Human-in-the-Loop (HITL) Review Mandate</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-amber-500" /> Immutable WORM Audit Trail Storage</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-amber-500" /> GDPR Art. 22 Algorithmic Explanation Module</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-amber-500" /> OPA Policy Enforcement Gate</li>
                      </ul>
                    </div>

                    <div className="bg-zinc-950 p-4 rounded-lg border border-zinc-800">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-sm font-bold text-rose-400 uppercase tracking-widest">Critical Sensitivity</h4>
                        <span className="text-[10px] bg-rose-950 text-rose-300 px-2 py-0.5 rounded-full border border-rose-900">G-SIFI Systemic</span>
                      </div>
                      <ul className="space-y-2 text-xs text-zinc-300 font-mono">
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-rose-500" /> TLA+ Safety Invariant Verification Certificate</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-rose-500" /> Zero-Knowledge Proof (zk-SNARK) ML Pipeline Attestation</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-rose-500" /> Live G-SRI Telemetry Kill-Switch Integration</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-rose-500" /> Post-Quantum Cryptography (ML-DSA) Ledger Sealing</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-rose-500" /> EU AI Act Annex IV / Basel III Conformity Declaration</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* TAB 4: Core master blueprint document text */}
`;

  code = code.replace(/\{\/\* TAB 4: Core master blueprint document text \*\/\}/, checklistContent);
  
  // also add 'checklist' to type 'activeTab'
  code = code.replace(/useState<"sandbox" | "pqc" | "sentinel" | "blueprint">/, 'useState<"sandbox" | "pqc" | "sentinel" | "blueprint" | "checklist">');
}

fs.writeFileSync('src/components/GovernanceBlueprint.tsx', code);
console.log('Fixed GovernanceBlueprint');
