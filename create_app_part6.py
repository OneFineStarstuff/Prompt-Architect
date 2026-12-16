import os

with open('src/pages/ComplianceRegulatory.tsx', 'w') as f:
    f.write("""
import React, { useState } from 'react';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useToast } from '../components/ui/Toast';
import { FileCheck, Download, ChevronDown, ChevronRight, CheckCircle, ShieldAlert } from 'lucide-react';

export const ComplianceRegulatory: React.FC = () => {
  const { addToast } = useToast();
  const [showAppendix, setShowAppendix] = useState(false);

  const handleDownload = () => {
    addToast('Initiating secure PQC-signed dossier download sequence...', 'info');
    setTimeout(() => {
      addToast('Dossier SGR-030-CFE-2026-10-01-XII downloaded successfully.', 'success');
    }, 2000);
  };

  const primaryFrameworks = [
    { name: 'EU AI Act', score: '96.2%', status: 'GREEN', oscal: 'VALIDATED', opa: '47 rules', controls: 'High-risk AI system registration, conformity assessment, post-market monitoring', findings: '2 minor — expected closure 2026-09-30', submission: 'Pending final RTEE attestation density closure' },
    { name: 'US Fed SR 26-2 (Model Risk Management)', score: '98.1%', status: 'GREEN', oscal: 'COMPLETE', opa: '31 rules', controls: 'Model validation, governance, independent review', findings: '0', submission: 'N/A' },
    { name: 'Basel III/IV (BCBS)', score: '97.4%', status: 'GREEN', oscal: 'COMPLETE', opa: '58 rules', controls: 'Capital adequacy, operational risk, model output floors', findings: '1 minor — documentation gap', submission: 'N/A' },
    { name: 'NIST AI RMF 1.0 / AI 600-1', score: '95.8%', status: 'GREEN', oscal: 'COMPLETE', opa: '39 rules', controls: 'GOVERN, MAP, MEASURE, MANAGE functions', findings: '3 minor — GIEN-ZTAI-02 dependency', submission: 'N/A' },
  ];

  const additionalFrameworks = [
    { name: 'DORA', score: '99.1%', s: 'PASS', oscal: 'COMPLETE', opa: 'ACTIVE', findings: '0' },
    { name: 'NIS2', score: '98.5%', s: 'PASS', oscal: 'COMPLETE', opa: 'ACTIVE', findings: '1' },
    { name: 'GDPR', score: '100%', s: 'PASS', oscal: 'COMPLETE', opa: 'ACTIVE', findings: '0' },
    { name: 'ISO/IEC 42001:2023', score: '97.0%', s: 'PASS', oscal: 'COMPLETE', opa: 'ACTIVE', findings: '2' },
    { name: 'MAS/HKMA FEAT', score: '96.5%', s: 'PASS', oscal: 'COMPLETE', opa: 'ACTIVE', findings: '1' },
    { name: 'UK FCA SMCR & Consumer Duty', score: '99.8%', s: 'PASS', oscal: 'COMPLETE', opa: 'ACTIVE', findings: '0' },
    { name: 'SEC Rule 17a-4', score: '100%', s: 'PASS', oscal: 'COMPLETE', opa: 'ACTIVE', findings: '0' },
    { name: 'FCRA/ECOA', score: '99.9%', s: 'PASS', oscal: 'COMPLETE', opa: 'ACTIVE', findings: '0' },
    { name: 'ICGC/GASO Accords', score: '94.2%', s: 'PENDING', oscal: 'PARTIAL', opa: 'ACTIVE', findings: '4' },
    { name: 'Interstellar AI Governance Accord', score: '100%', s: 'PASS', oscal: 'COMPLETE', opa: 'ACTIVE', findings: '0' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100 font-sans tracking-tight">Compliance & Regulatory (OSCAL / OPA)</h1>
        <p className="text-sm text-slate-400 mt-1">Cross-jurisdictional compliance-as-code mappings and Dossier preparation</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-cyan-400" /> Primary Frameworks
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {primaryFrameworks.map(fw => (
              <div key={fw.name} className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-bold text-slate-100 leading-tight">{fw.name}</h3>
                  <div className="text-right">
                    <div className="font-mono text-lg font-black text-emerald-400">{fw.score}</div>
                  </div>
                </div>
                <div className="space-y-3 flex-1 text-sm">
                  <div className="flex justify-between"><span className="text-slate-400">OSCAL</span><StatusBadge status={fw.oscal} size="sm" /></div>
                  <div className="flex justify-between"><span className="text-slate-400">OPA/Rego</span><span className="font-mono text-cyan-400">{fw.opa}</span></div>
                  <div>
                    <div className="text-xs text-slate-500 uppercase tracking-wider font-bold mb-1">Key Controls</div>
                    <div className="text-slate-300 text-xs">{fw.controls}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 uppercase tracking-wider font-bold mb-1">Open Findings</div>
                    <div className={`text-xs ${fw.findings === '0' ? 'text-emerald-400' : 'text-amber-400'}`}>{fw.findings}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <button 
              onClick={() => setShowAppendix(!showAppendix)}
              className="w-full flex items-center justify-between p-4 bg-slate-950 hover:bg-slate-900 transition-colors border-b border-slate-800"
            >
              <h3 className="font-semibold text-slate-200">Appendix: Additional Frameworks</h3>
              {showAppendix ? <ChevronDown className="w-5 h-5 text-slate-400" /> : <ChevronRight className="w-5 h-5 text-slate-400" />}
            </button>
            {showAppendix && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-slate-900/30 text-xs uppercase font-bold text-slate-500 border-b border-slate-800">
                    <tr><th className="px-4 py-2">Framework</th><th className="px-4 py-2">Score</th><th className="px-4 py-2">Status</th><th className="px-4 py-2">OSCAL</th><th className="px-4 py-2">OPA</th><th className="px-4 py-2">Findings</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {additionalFrameworks.map(fw => (
                      <tr key={fw.name} className="hover:bg-slate-800/20">
                        <td className="px-4 py-2 font-medium">{fw.name}</td>
                        <td className="px-4 py-2 font-mono text-cyan-400">{fw.score}</td>
                        <td className="px-4 py-2"><StatusBadge status={fw.s} size="sm" /></td>
                        <td className="px-4 py-2 font-mono text-xs">{fw.oscal}</td>
                        <td className="px-4 py-2 font-mono text-xs">{fw.opa}</td>
                        <td className={`px-4 py-2 font-mono text-xs ${fw.findings === '0' ? 'text-emerald-400' : 'text-amber-400'}`}>{fw.findings}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900 border border-amber-500/40 rounded-xl p-6 shadow-[0_0_15px_rgba(245,158,11,0.1)]">
            <h2 className="text-xl font-bold text-slate-100 mb-1">Dossier SGR-030-CFE</h2>
            <div className="font-mono text-xs text-slate-400 mb-4">ID: SGR-030-CFE-2026-10-01-XII</div>
            
            <div className="mb-4">
              <StatusBadge status="DRAFT - PENDING FINAL SIGN-OFF" size="sm" pulsing={true} />
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between items-center"><span className="text-sm text-slate-400">Sections Complete</span><span className="font-mono text-cyan-400">11 of 12</span></div>
              <div className="flex justify-between items-center"><span className="text-sm text-slate-400">Signatories</span><span className="font-mono text-cyan-400">4 of 5 confirmed</span></div>
              <div className="flex justify-between items-center"><span className="text-sm text-slate-400">Submission</span><span className="font-mono text-amber-400 text-xs">2026-10-01T00:00Z</span></div>
              <div className="pt-2 border-t border-slate-800">
                <div className="text-[10px] uppercase text-amber-400 font-bold mb-1 flex items-center gap-1"><ShieldAlert className="w-3 h-3" /> Outstanding Requirement</div>
                <div className="text-xs text-slate-300">Section 9 (RTEE Attestation Closure Evidence)</div>
              </div>
            </div>

            <button 
              onClick={handleDownload}
              className="w-full flex items-center justify-center gap-2 py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-bold transition-colors"
            >
              <Download className="w-5 h-5" /> Download Draft Dossier
            </button>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
             <h3 className="font-semibold text-slate-100 mb-4">OSCAL-to-OPA Automation</h3>
             <div className="space-y-3">
               <div className="flex justify-between items-center"><span className="text-sm text-slate-400">Total Controls Mapped</span><span className="font-mono text-cyan-400">1,847</span></div>
               <div className="flex justify-between items-center"><span className="text-sm text-slate-400">OPA/Rego Rules</span><span className="font-mono text-cyan-400">1,203</span></div>
               <div className="flex justify-between items-center"><span className="text-sm text-slate-400">Automation Coverage</span><span className="font-mono text-emerald-400">94.7%</span></div>
               <div className="pt-2 border-t border-slate-800">
                 <div className="text-[10px] uppercase text-slate-500 tracking-wider">Last Policy Push</div>
                 <div className="font-mono text-xs text-emerald-400 flex items-center gap-1 mt-1"><CheckCircle className="w-3 h-3" /> 2026-09-25T07:42Z (SUCCESS)</div>
               </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
""")

with open('src/pages/SDTStressDrills.tsx', 'w') as f:
    f.write("""
import React, { useState } from 'react';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Monitor, ChevronDown, ChevronRight, CheckCircle, ShieldAlert } from 'lucide-react';

export const SDTStressDrills: React.FC = () => {
  const [expandedDrill, setExpandedDrill] = useState<string | null>('DRILL-047');

  const drills = [
    { id: 'DRILL-042', name: 'Liquidity Shock Cascade', date: '2026-09-22', dur: '4h', out: 'PASS', f: '2 minor', s: 'CLOSED' },
    { id: 'DRILL-043', name: 'AI Model Failure Propagation', date: '2026-09-22', dur: '3h', out: 'PASS', f: '1 minor', s: 'CLOSED' },
    { id: 'DRILL-044', name: 'PQC Key Compromise Simulation', date: '2026-09-23', dur: '2h', out: 'PASS', f: '0', s: 'CLOSED' },
    { id: 'DRILL-045', name: 'Cross-Jurisdictional Regulatory Conflict', date: '2026-09-23', dur: '5h', out: 'PASS', f: '3 minor', s: 'IN REVIEW' },
    { id: 'DRILL-047', name: 'Black-Unicorn-7: Civilizational Mesh Cascade', date: '2026-09-25', dur: '8h', out: 'CONDITIONAL PASS', f: '7 findings', s: 'OPEN' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100 font-sans tracking-tight">Supervisory Digital Twin & Stress Drills</h1>
        <p className="text-sm text-slate-400 mt-1">SDT simulation outcomes and catastrophic scenario replays</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2">SDT Panel 13</div>
          <h3 className="font-semibold text-slate-200 mb-4">Systemic Contagion</h3>
          <div className="flex justify-between items-end">
            <StatusBadge status="NOMINAL" size="sm" />
            <div className="text-[10px] font-mono text-slate-500">2026-09-24T22:00Z</div>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2">SDT Panel 14</div>
          <h3 className="font-semibold text-slate-200 mb-4">Regulatory Cascade</h3>
          <div className="flex justify-between items-end">
            <StatusBadge status="NOMINAL" size="sm" />
            <div className="text-[10px] font-mono text-slate-500">2026-09-25T01:00Z</div>
          </div>
        </div>
        <div className="bg-slate-900 border border-amber-500/30 p-4 rounded-xl shadow-[0_0_12px_rgba(245,158,11,0.05)]">
          <div className="text-[10px] text-amber-400/70 font-bold uppercase tracking-widest mb-2">SDT Panel 15</div>
          <h3 className="font-semibold text-slate-200 mb-4">Black-Unicorn Replay</h3>
          <div className="flex justify-between items-end">
            <StatusBadge status="REVIEW REQUIRED" size="sm" pulsing={true} />
            <div className="text-[10px] font-mono text-amber-500/60">PENDING</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="p-4 bg-slate-950 border-b border-slate-800">
            <h2 className="font-semibold text-slate-100 flex items-center gap-2"><Monitor className="w-5 h-5 text-cyan-400"/> Stress Drill Results</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-900/50 border-b border-slate-800 text-xs uppercase font-bold text-slate-500">
                <tr><th className="w-8"></th><th className="px-4 py-3">Drill ID</th><th className="px-4 py-3">Name</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Outcome</th><th className="px-4 py-3">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {drills.map(d => (
                  <React.Fragment key={d.id}>
                    <tr 
                      className={`hover:bg-slate-800/20 cursor-pointer ${expandedDrill === d.id ? 'bg-slate-800/30' : ''}`}
                      onClick={() => setExpandedDrill(expandedDrill === d.id ? null : d.id)}
                    >
                      <td className="pl-4 py-3 text-slate-500">{expandedDrill === d.id ? <ChevronDown className="w-4 h-4"/> : <ChevronRight className="w-4 h-4"/>}</td>
                      <td className="px-4 py-3 font-mono text-cyan-400 text-xs">{d.id}</td>
                      <td className="px-4 py-3 font-medium text-slate-200">{d.name}</td>
                      <td className="px-4 py-3 font-mono text-xs">{d.date}</td>
                      <td className="px-4 py-3"><StatusBadge status={d.out} size="sm" /></td>
                      <td className="px-4 py-3"><StatusBadge status={d.s} size="sm" /></td>
                    </tr>
                    {expandedDrill === d.id && d.id === 'DRILL-047' && (
                      <tr>
                        <td colSpan={6} className="p-0 border-b-0">
                          <div className="bg-slate-950 p-6 border-l-4 border-l-amber-500 shadow-inner">
                            <h4 className="text-amber-400 font-bold mb-3">DRILL-047 Black-Unicorn-7 Detail</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="space-y-3">
                                <div><span className="text-xs text-slate-500 uppercase font-bold">Scenario</span><p className="text-sm text-slate-300">Simultaneous failure of 3 G-SIFIs + RTEE attestation collapse + zkML pipeline outage</p></div>
                                <div><span className="text-xs text-slate-500 uppercase font-bold">Outcome</span><p className="text-sm text-emerald-400">Containment achieved at T+4h12m (SLA T+6h)</p></div>
                              </div>
                              <div className="space-y-3">
                                <div><span className="text-xs text-slate-500 uppercase font-bold">Kill-Switch Activation</span><p className="text-sm text-cyan-400 font-mono">340ms latency (SLA ≤ 500ms) — PASS</p></div>
                                <div><span className="text-xs text-slate-500 uppercase font-bold">ASA Containment</span><p className="text-sm text-cyan-400 font-mono">All 12 ASAs contained within 2m</p></div>
                              </div>
                            </div>
                            <div className="mt-4 pt-4 border-t border-slate-800">
                               <span className="text-xs text-slate-500 uppercase font-bold mb-2 block">Findings (7)</span>
                               <ul className="list-disc pl-5 text-sm text-slate-300 space-y-1 marker:text-slate-600">
                                 <li><span className="text-amber-400 font-mono">[HIGH]</span> Latency spike in inter-region state sync during failover (Owner: Core Net)</li>
                                 <li><span className="text-amber-400 font-mono">[HIGH]</span> Partial loss of non-essential telemetry packets (Owner: Telemetry Ops)</li>
                                 <li><span className="text-slate-400 font-mono">[MED]</span> 5 minor findings related to dashboard jitter (Owner: UI/UX)</li>
                               </ul>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h2 className="font-semibold text-slate-100 mb-4 flex items-center gap-2"><ShieldAlert className="w-5 h-5 text-emerald-400" /> Autonomous Agent Containment</h2>
            <div className="space-y-4">
              <div className="bg-slate-950 border border-emerald-500/20 p-4 rounded-lg">
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">ASA Containment Status</div>
                <div className="font-mono text-emerald-400 font-bold">ALL CONTAINED</div>
                <div className="text-xs text-slate-400 mt-1">0 rogue agents detected</div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-1"><span className="text-sm text-slate-300">Kill-Switch Readiness</span><StatusBadge status="ARMED" size="sm" /></div>
                <div className="text-xs text-slate-500 font-mono">Last tested: DRILL-047</div>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-800"><span className="text-sm text-slate-300">Kill-Switch Latency</span><span className="font-mono text-emerald-400 text-sm">340ms <span className="text-slate-600">/ 500ms</span></span></div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-800"><span className="text-sm text-slate-300">Constitutional Enforcement</span><span className="font-mono text-emerald-400 text-sm flex items-center gap-1"><CheckCircle className="w-4 h-4"/> ACTIVE</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
""")

with open('src/pages/GovernanceStacks.tsx', 'w') as f:
    f.write("""
import React from 'react';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Layers, CheckCircle } from 'lucide-react';

export const GovernanceStacks: React.FC = () => {
  const stacks = [
    { name: 'Sentinel v2.4', s: 'OPERATIONAL', u: '99.97%', i: 'none' },
    { name: 'Omni-Sentinel v4.0', s: 'OPERATIONAL', u: '99.99%', i: 'none' },
    { name: 'Unified SCP v3.0', s: 'OPERATIONAL', u: '99.95%', i: 'minor latency spike (resolved)' },
    { name: 'Infinity Pillar', s: 'OPERATIONAL', u: '100%', i: 'none' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100 font-sans tracking-tight">Governance Stacks Status</h1>
        <p className="text-sm text-slate-400 mt-1">Core infrastructure, constitutional invariants, and CFE-1.0 protocol</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stacks.map(st => (
          <div key={st.name} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="font-bold text-slate-200 mb-3">{st.name}</h3>
            <div className="mb-4"><StatusBadge status={st.s} size="sm" /></div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-400">Uptime</span><span className="font-mono text-emerald-400">{st.u}</span></div>
              <div>
                <span className="text-xs text-slate-500 uppercase tracking-wider block mb-0.5">Last Incident</span>
                <span className="text-xs text-slate-300">{st.i}</span>
              </div>
            </div>
            {st.name === 'Infinity Pillar' && (
              <div className="mt-4 pt-3 border-t border-slate-800 text-center text-xs font-mono text-amber-400 uppercase tracking-widest font-bold">
                Guardian Attestation: Ready
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
           <div className="p-4 bg-slate-950 border-b border-slate-800">
            <h2 className="font-semibold text-slate-100 flex items-center gap-2"><Layers className="w-5 h-5 text-cyan-400"/> Constitutional Invariants (TLA+ Verified)</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-900/50 border-b border-slate-800 text-xs uppercase font-bold text-slate-500">
                <tr><th className="px-4 py-3">ID</th><th className="px-4 py-3">Description</th><th className="px-4 py-3">TLA+ Status</th><th className="px-4 py-3">Last Verified</th><th className="px-4 py-3">Epoch Coverage</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {[1,2,3,4,5,6,7,8].map(i => (
                  <tr key={i} className="hover:bg-slate-800/20">
                    <td className="px-4 py-3 font-mono text-cyan-400 text-xs">INV-00{i}</td>
                    <td className="px-4 py-3 text-slate-300 truncate max-w-[200px]">Core preservation boundary theorem #{i}</td>
                    <td className="px-4 py-3"><StatusBadge status="VERIFIED" size="sm" /></td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-400">2026-09-02T08:00Z</td>
                    <td className="px-4 py-3 font-mono text-xs text-emerald-400">2026-2100+</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h2 className="font-semibold text-slate-100 mb-6 flex items-center gap-2">Protocol SGR-028 / CFE-1.0</h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-sm text-slate-300">Protocol Version</span>
              <span className="font-mono text-cyan-400 font-bold">CFE-1.0</span>
            </div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-sm text-slate-300">Formal Verification</span>
              <span className="font-mono text-emerald-400 flex items-center gap-1"><CheckCircle className="w-3 h-3"/> COMPLETE</span>
            </div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-sm text-slate-300">ASA Containment</span>
              <span className="font-mono text-emerald-400 flex items-center gap-1"><CheckCircle className="w-3 h-3"/> VERIFIED</span>
            </div>
            
            <div className="pt-2">
              <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">Epoch Parameters</div>
              <div className="space-y-2">
                <div className="flex items-center justify-between bg-slate-950 p-2 rounded border border-slate-800">
                  <span className="font-mono text-xs text-slate-400">2026–2035</span>
                  <StatusBadge status="LOCKED" size="sm" />
                </div>
                <div className="flex items-center justify-between bg-slate-950 p-2 rounded border border-slate-800">
                  <span className="font-mono text-xs text-slate-400">2035–2100+</span>
                  <StatusBadge status="DRAFT" size="sm" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
""")
