import React, { useState } from 'react';
import { 
  Workflow, Layers, ShieldCheck, Play, RefreshCw, Send, ChevronRight, FileText, Download, Copy, Code, Terminal, CheckCircle
} from 'lucide-react';

export default function ConstitutionalProtocolEcology() {
  const [activeFrameTab, setActiveFrameTab] = useState<'ips' | 'cdf' | 'cel2' | 'eal' | 'age'>('ips');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // AGE Calculator parameters
  const [completedScenarios, setCompletedScenarios] = useState(12);
  const [vulnerabilityMitigationRate, setVulnerabilityMitigationRate] = useState(98);
  const [meanTimeTocontainMs, setMeanTimeTocontainMs] = useState(3.8);

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Calculations for ARI² (Adaptive Readiness Index)
  // Formula: ARI² = (CompletedScenarios * MitigatinRate) / MeanTimeToContain
  const calculateAri = () => {
    const rawVal = (completedScenarios * (vulnerabilityMitigationRate / 100)) / (meanTimeTocontainMs / 4);
    return Math.min(100, Math.max(10, Math.round(rawVal * 10) / 10));
  };

  const ariScore = calculateAri();

  const cdfProtocolSpec = `{
  "protocol_specification": {
    "framework_id": "CDF_V3_REGULATED",
    "supported_negotiation_enclaves": ["Intel-TDX-v4", "AMD-SNP-AzureV5"],
    "consensus_rules": {
      "alignment_bonding_curve": "y = x^2 / 200 (x = alignment_weight_nodes)",
      "slashing_penalty": "0.15_COMPUTE_STAKE_FORFEIT"
    }
  }
}`;

  return (
    <div className="bg-zinc-950 text-zinc-100 p-6 rounded-xl border border-zinc-800 space-y-6 max-w-7xl mx-auto w-full">
      
      {/* Intro Header */}
      <div>
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Workflow className="w-5 h-5 text-indigo-500" />
          Constitutional Diplomacy (CDF), IPS & Adaptive Governance Exercises (AGE)
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          Specifies the interaction diplomacy layers (IPS/CDF/CEL2), evolutionary adaptive models (EAL), and simulated regulator-observable exercises.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Navigation Sidebar */}
        <div className="lg:col-span-1 bg-zinc-90 w-auto/40 border border-zinc-850 rounded-xl p-4 space-y-1.5 shadow-xl">
          <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-zinc-500 block mb-2 px-1">
            Ecology Domains
          </span>
          {[
            { id: 'ips', label: 'Interaction Protocol (IPS)' },
            { id: 'cdf', label: 'Constitutional Diplomacy (CDF)' },
            { id: 'cel2', label: 'Staking Economy (CEL2)' },
            { id: 'eal', label: 'Evolutionary Adaptation (EAL)' },
            { id: 'age', label: 'Regulator Exercises (AGE)' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFrameTab(tab.id as any)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                activeFrameTab === tab.id
                  ? 'bg-indigo-600/90 text-white shadow shadow-indigo-505/20'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dynamic Frame Display */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* TAB 1: IPS */}
          {activeFrameTab === 'ips' && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
              <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                Constitutional Interaction Protocol Suite (IPS v3.0)
              </h4>
              <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                The IPS defines absolute safety principles and cryptographic boundaries regulating direct communication paths between high-autonomy model instances. It strictly governs query/response handshakes to avoid collusion or latent alignment drift.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="bg-zinc-950 border border-zinc-850 p-4 rounded-xl space-y-1.5 text-xs">
                  <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase">Core Protocol Families</span>
                  <ul className="space-y-1 text-zinc-400 leading-relaxed list-disc list-inside">
                    <li>Secure Handshake Protocol (SHP): Verifies peer SGX measurement quote before payload decryption.</li>
                    <li>Align Enforcement Sequence (AES): Continuous drift scanning on streaming token channels.</li>
                  </ul>
                </div>

                <div className="bg-zinc-950 border border-zinc-c p-4 rounded-xl space-y-1.5 text-xs">
                  <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase">Audit Metrics</span>
                  <ul className="space-y-1 text-zinc-400 leading-relaxed list-disc list-inside">
                    <li>CLI (Constitutional Learning Index): Pace of positive alignment tuning.</li>
                    <li>SCI (Sovereign Conformity Index): Regulatory compliance latency trends.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CDF */}
          {activeFrameTab === 'cdf' && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  Constitutional Diplomacy Framework (CDF V3)
                </h4>
                <button
                  onClick={() => handleCopyCode(cdfProtocolSpec, 'cdf')}
                  className="p-1 px-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 rounded text-[10px] font-mono font-bold transition flex items-center gap-1"
                >
                  {copiedKey === 'cdf' ? 'Copied!' : 'Copy CodeSpec'}
                </button>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Manages diplomatic cross-model alignment parameter negotiations. When two frontier networks establish high-capacity routing, the CDF forces them to negotiate alignment treaty boundaries inside TEE enclaves prior to weights processing.
              </p>
              <div className="bg-zinc-955 p-4 rounded-lg font-mono text-[10.5px] text-emerald-300">
                <pre>{cdfProtocolSpec}</pre>
              </div>
            </div>
          )}

          {/* TAB 3: CEL2 */}
          {activeFrameTab === 'cel2' && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
              <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                Constitutional Economy Layer 2 (CEL2)
              </h4>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Introduces economic alignment incentives over server-side compute allocations. CEL2 implements a <strong>Proof-of-Alignment Stake economy</strong> where model pods stake CPU/GPU block allowances. If compliance drifts, block stake is dynamically burned in real-time.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-1">
                <div className="p-3 bg-zinc-950 border border-zinc-850 rounded-lg text-center">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Staking Security</span>
                  <span className="text-sm font-bold text-indigo-400 font-mono">15,000 GPU-Hrs</span>
                </div>
                <div className="p-3 bg-zinc-950 border border-zinc-850 rounded-lg text-center">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Burn Penalty Rate</span>
                  <span className="text-sm font-bold text-rose-400 font-mono">1.2% / Drift-Pt</span>
                </div>
                <div className="p-3 bg-zinc-950 border border-zinc-c rounded-lg text-center">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Slashing Threshold</span>
                  <span className="text-sm font-bold text-amber-500 font-mono">&gt; 15% Drift</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: EAL */}
          {activeFrameTab === 'eal' && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
              <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                Evolutionary Adaptation Layer (EAL) Lifecycle Maps
              </h4>
              <p className="text-xs text-zinc-305 leading-relaxed">
                Establishes strict, formal lifecycles for constitution adaptations, including clear, auditable protocols for Forking active structures, Merging regulatory requirements, and carrying out complete retirement sequences.
              </p>
              <div className="border border-zinc-805 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-zinc-950 border-b border-zinc-800 text-zinc-400 text-[10px] font-mono uppercase tracking-wider select-none">
                      <th className="p-3">Evolutionary Phase</th>
                      <th className="p-3">Compliance Criteria</th>
                      <th className="p-3">Target EVI Metric (Variance)</th>
                      <th className="p-3 pr-4 text-right">Target ECI Metric (Compliance)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800 text-zinc-300">
                    <tr>
                      <td className="p-3 font-semibold text-white">Forking Policy</td>
                      <td className="p-3 font-sans">Requires 2/3 verifying nodes approval signatures.</td>
                      <td className="p-3 font-mono text-[10px] text-indigo-400">&lt; 12.5% variance index</td>
                      <td className="p-3 pr-4 text-right font-mono text-emerald-400 font-semibold">&gt; 97.5% ECI</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-white">Merging Mandate</td>
                      <td className="p-3 font-sans">Must resolve redundant variables visual links in RPODSL.</td>
                      <td className="p-3 font-mono text-[10px] text-indigo-400">&lt; 5.0% variance index</td>
                      <td className="p-3 pr-4 text-right font-mono text-emerald-400 font-semibold">&gt; 99.1% ECI</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-white">Retirement Cycle</td>
                      <td className="p-3 font-sans">Wipes model weights, seals secure state archival snapshot.</td>
                      <td className="p-3 font-mono text-[10px] text-indigo-400">Zero Variance (Locked)</td>
                      <td className="p-3 pr-4 text-right font-mono text-emerald-400 font-semibold">100.0% Auditor Verified</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: AGE */}
          {activeFrameTab === 'age' && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-6">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  Regulator-Observable Adaptive Governance Exercises (AGE)
                </h4>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  Calculates real-time organizational safety postures based on completed sandbox tests. Generates a machine-verifiable <strong>Exercise Assurance Record</strong>.
                </p>
              </div>

              {/* Param Inputs for AGE calculator */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-zinc-950 p-4 rounded-xl border border-zinc-850">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-mono font-semibold text-zinc-400">
                    <span>Active Test Exercises:</span>
                    <span className="text-white font-bold">{completedScenarios}</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="50"
                    value={completedScenarios}
                    onChange={(e) => setCompletedScenarios(parseInt(e.target.value))}
                    className="w-full h-1 bg-zinc-800 rounded accent-indigo-500 cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-mono font-semibold text-zinc-400">
                    <span>Mitigation Adequacy:</span>
                    <span className="text-white font-bold">{vulnerabilityMitigationRate}%</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="100"
                    value={vulnerabilityMitigationRate}
                    onChange={(e) => setVulnerabilityMitigationRate(parseInt(e.target.value))}
                    className="w-full h-1 bg-zinc-800 rounded accent-indigo-500 cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-mono font-semibold text-zinc-400">
                    <span>Mean Decouple Latency:</span>
                    <span className="text-white font-bold">{meanTimeTocontainMs} ms</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="15"
                    step="0.1"
                    value={meanTimeTocontainMs}
                    onChange={(e) => setMeanTimeTocontainMs(parseFloat(e.target.value))}
                    className="w-full h-1 bg-zinc-800 rounded accent-indigo-500 cursor-pointer"
                  />
                </div>
              </div>

              {/* Evaluated Score Result Card */}
              <div className="bg-indigo-950/20 border border-indigo-500/20 p-5 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono tracking-widest uppercase font-bold text-indigo-400">Calculated Adaptive Readiness Index</span>
                  <div className="text-2xl font-black text-white font-sans">
                    ARI² Score = <span className="text-emerald-400">{ariScore} pts</span>
                  </div>
                  <p className="text-[11px] text-zinc-400">Highly mapped index representing positive correlations against SCI and ECI metrics.</p>
                </div>
                <button
                  onClick={() => {
                    const content = `EXERCISE ASSURANCE RECORD\n\nTimestamp: ${new Date().toISOString()}\nCompleted AGE Exercises: ${completedScenarios}\nMitigation Adequacy Rate: ${vulnerabilityMitigationRate}%\nMean Decoupling Latency: ${meanTimeTocontainMs} ms\nEvaluated ARI² readiness index: ${ariScore}\nStatus: ASSURANCE_PASS`;
                    const element = document.createElement("a");
                    const file = new Blob([content], {type: 'text/plain'});
                    element.href = URL.createObjectURL(file);
                    element.download = `AGE_ExerciseAssuranceRecord_${Date.now()}.txt`;
                    document.body.appendChild(element);
                    element.click();
                  }}
                  className="py-1.5 px-4 bg-emerald-600 hover:bg-emerald-705 text-white rounded text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm self-start md:self-auto"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Generate Record Asset
                </button>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
}
