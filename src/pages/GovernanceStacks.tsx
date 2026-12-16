
import React from 'react';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Layers, CheckCircle } from 'lucide-react';
import { CivilizationalReadinessMonitor } from '../components/ui/CivilizationalReadinessMonitor';
import { HumanMeaningConstitution } from '../components/ui/HumanMeaningConstitution';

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

      {/* IASOS Civilizational Readiness Monitor */}
      <CivilizationalReadinessMonitor />

      {/* Human Meaning Constitution & Ethical Constraints */}
      <HumanMeaningConstitution />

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
