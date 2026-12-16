import os

with open('src/pages/ExecutiveSummary.tsx', 'w') as f:
    f.write("""
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { StatusBadge } from '../components/ui/StatusBadge';
import { CircularGauge } from '../components/ui/CircularGauge';
import { MiniLineChart } from '../components/ui/MiniLineChart';
import { systemicRiskIndices, gienDomains, recommendedActions } from '../data/mockData';
import { useToast } from '../components/ui/Toast';
import { CheckCircle, AlertTriangle, FileText, ArrowRight } from 'lucide-react';

export const ExecutiveSummary: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const handleAcknowledge = (id: string) => {
    addToast(`Action ${id} acknowledged and logged.`, 'success');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-slate-100 font-sans tracking-tight">Executive Summary Dashboard</h1>
        <p className="text-sm text-slate-400 mt-1">GIEN Planetary Governance Mesh / Command Center</p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        {systemicRiskIndices.map(idx => (
          <div key={idx.name} className="bg-slate-900 border border-slate-800 rounded-lg p-3 flex flex-col items-center justify-center text-center">
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1 whitespace-nowrap overflow-hidden text-ellipsis w-full">{idx.name}</div>
            <div className="font-mono text-lg font-black text-slate-100 mb-1">{idx.value}</div>
            <StatusBadge status={idx.status} size="sm" />
          </div>
        ))}
        <div className="bg-slate-900 border border-amber-500/30 rounded-lg p-3 flex flex-col items-center justify-center text-center shadow-[0_0_12px_rgba(245,158,11,0.1)]">
          <div className="text-[10px] text-amber-400 font-bold uppercase tracking-wider mb-1">Guardian Ready</div>
          <div className="font-mono text-lg font-black text-amber-400 mb-1">94.7%</div>
          <div className="text-[9px] text-slate-500 font-mono">T-MINUS 28D</div>
        </div>
      </div>

      {/* Attestation & Chart Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attestation Panel */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-slate-100 font-semibold text-lg flex items-center gap-2">
                <FileText className="w-5 h-5 text-cyan-400" />
                Guardian Attestation Readiness
              </h2>
              <div className="font-mono text-xs text-slate-500 mt-1">Dossier ID: SGR-030-CFE-2026-10-01-XII</div>
            </div>
            <CircularGauge value={94.7} color="#f59e0b" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-slate-300"><CheckCircle className="w-4 h-4 text-emerald-400" /> Constitutional Invariants: <span className="font-mono text-emerald-400 text-xs ml-auto">PASS</span></div>
              <div className="flex items-center gap-2 text-sm text-slate-300"><AlertTriangle className="w-4 h-4 text-amber-400" /> RTEE Attestation Density: <span className="font-mono text-amber-400 text-xs ml-auto">98.9%</span></div>
              <div className="flex items-center gap-2 text-sm text-slate-300"><CheckCircle className="w-4 h-4 text-emerald-400" /> zkML Pipeline Health: <span className="font-mono text-emerald-400 text-xs ml-auto">PASS</span></div>
              <div className="flex items-center gap-2 text-sm text-slate-300"><CheckCircle className="w-4 h-4 text-emerald-400" /> PQC Key Rotation: <span className="font-mono text-emerald-400 text-xs ml-auto">COMPLETE</span></div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-slate-300"><CheckCircle className="w-4 h-4 text-emerald-400" /> OSCAL 1.1.2 Validation: <span className="font-mono text-emerald-400 text-xs ml-auto">PASS</span></div>
              <div className="flex items-center gap-2 text-sm text-slate-300"><AlertTriangle className="w-4 h-4 text-amber-400" /> GIEN-ZTAI-02 Remediation: <span className="font-mono text-amber-400 text-xs ml-auto">87% ETA 09-28</span></div>
              <div className="flex items-center gap-2 text-sm text-slate-300"><CheckCircle className="w-4 h-4 text-emerald-400" /> vkFMv2→vkFMv3 Rotation: <span className="font-mono text-emerald-400 text-xs ml-auto">COMPLETE</span></div>
              <div className="flex items-center gap-2 text-sm text-slate-300"><CheckCircle className="w-4 h-4 text-emerald-400" /> Infinity Pillar Readiness: <span className="font-mono text-emerald-400 text-xs ml-auto">ONLINE</span></div>
            </div>
          </div>
          <button onClick={() => navigate('/compliance')} className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2">
            View Full Dossier <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Systemic Risk Chart Placeholder */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col">
          <h2 className="text-slate-100 font-semibold text-lg mb-1">Systemic Risk Trend</h2>
          <p className="text-xs text-slate-500 mb-4">S_sys (24h Window)</p>
          <div className="flex-1 border border-slate-800 rounded bg-slate-950 relative overflow-hidden p-2 flex flex-col justify-end">
            {/* SVG Line Chart */}
            <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
              <line x1="0" y1="25" x2="100" y2="25" stroke="#f59e0b" strokeWidth="0.5" strokeDasharray="2,2" opacity="0.5" />
              <text x="2" y="22" fill="#f59e0b" fontSize="4" fontFamily="monospace">ELEVATED (>0.75)</text>
              
              <line x1="0" y1="60" x2="100" y2="60" stroke="#10b981" strokeWidth="0.5" strokeDasharray="2,2" opacity="0.5" />
              <text x="2" y="57" fill="#10b981" fontSize="4" fontFamily="monospace">BASELINE (0.40)</text>

              {/* Fake Data Line */}
              <polyline points="0,70 10,65 20,68 30,55 40,58 50,45 60,40 70,20 80,15 90,18 100,22" fill="none" stroke="#22d3ee" strokeWidth="2" strokeLinejoin="round" />
              
              {/* Drill Marker */}
              <line x1="70" y1="0" x2="70" y2="100" stroke="#f43f5e" strokeWidth="0.5" strokeDasharray="1,1" />
              <text x="72" y="10" fill="#f43f5e" fontSize="4" fontFamily="monospace">DRILL-047</text>
            </svg>
          </div>
        </div>
      </div>

      {/* Control Domains & Actions Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* GIEN Domains */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h2 className="text-slate-100 font-semibold text-lg mb-4">GIEN Control Domains</h2>
          <div className="grid grid-cols-2 gap-3">
            {gienDomains.map(d => (
              <div key={d.id} className={`p-3 rounded-lg border ${d.status === 'NOMINAL' ? 'bg-slate-950 border-slate-800' : 'bg-amber-500/5 border-amber-500/20'}`}>
                <div className="flex justify-between items-start mb-2">
                  <div className="text-xs font-bold text-slate-300">[{d.id}] {d.name}</div>
                  <MiniLineChart data={d.sparkline} color={d.status === 'NOMINAL' ? '#10b981' : '#f59e0b'} />
                </div>
                <div className="flex justify-between items-end">
                  <StatusBadge status={d.status} size="sm" />
                  <div className="text-[9px] font-mono text-slate-500">{d.lastVerified}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recommended Actions */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col">
          <h2 className="text-slate-100 font-semibold text-lg mb-4">Recommended Actions (24h)</h2>
          <div className="flex-1 space-y-3 overflow-y-auto pr-2">
            {recommendedActions.map((action, i) => (
              <div key={action.id} className="bg-slate-950 border border-slate-800 p-3 rounded-lg flex items-start gap-3">
                <div className="mt-0.5"><StatusBadge status={action.priority} size="sm" /></div>
                <div className="flex-1">
                  <p className="text-sm text-slate-200">{i+1}. {action.text}</p>
                  <p className="text-[10px] text-slate-500 font-mono mt-1">ASSIGNED TO: {action.assignee}</p>
                </div>
                <button 
                  onClick={() => handleAcknowledge(action.id)}
                  className="px-3 py-1 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap"
                >
                  Ack
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
""")

with open('src/pages/SystemicRiskTelemetry.tsx', 'w') as f:
    f.write("""
import React from 'react';
import { StatusBadge } from '../components/ui/StatusBadge';
import { systemicRiskIndices } from '../data/mockData';
import { Activity, AlertTriangle } from 'lucide-react';

export const SystemicRiskTelemetry: React.FC = () => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100 font-sans tracking-tight">Systemic Risk Telemetry</h1>
        <p className="text-sm text-slate-400 mt-1">Real-time indices and continuous evaluation bounds</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h2 className="text-slate-100 font-semibold text-lg mb-1 flex items-center gap-2"><Activity className="w-5 h-5 text-cyan-400" /> 24-Hour Telemetry Timeline</h2>
          <div className="h-80 mt-6 border-l border-b border-slate-700 relative">
             <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
              <line x1="0" y1="25" x2="100" y2="25" stroke="#f59e0b" strokeWidth="0.5" strokeDasharray="2,2" opacity="0.5" />
              <text x="1" y="24" fill="#f59e0b" fontSize="3" fontFamily="monospace">0.750</text>
              <line x1="0" y1="50" x2="100" y2="50" stroke="#10b981" strokeWidth="0.5" strokeDasharray="2,2" opacity="0.5" />
              <text x="1" y="49" fill="#10b981" fontSize="3" fontFamily="monospace">0.500</text>
              
              {/* S_sys */}
              <polyline points="0,60 20,55 40,40 60,35 70,15 80,10 100,12" fill="none" stroke="#22d3ee" strokeWidth="1" strokeLinejoin="round" />
              {/* G-SRI */}
              <polyline points="0,80 20,82 40,75 60,78 70,60 80,65 100,68" fill="none" stroke="#a78bfa" strokeWidth="1" strokeLinejoin="round" />
              {/* C-SRI */}
              <polyline points="0,85 20,83 40,84 60,80 70,70 80,72 100,75" fill="none" stroke="#34d399" strokeWidth="1" strokeLinejoin="round" />
              
              <line x1="70" y1="0" x2="70" y2="100" stroke="#f43f5e" strokeWidth="0.5" strokeDasharray="1,1" />
              <text x="71" y="5" fill="#f43f5e" fontSize="3" fontFamily="monospace">DRILL-047</text>
            </svg>
            <div className="absolute top-2 right-2 flex flex-col gap-1 bg-slate-950/80 p-2 border border-slate-800 rounded">
              <div className="text-[10px] text-slate-300 flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cyan-400"></span> S_sys</div>
              <div className="text-[10px] text-slate-300 flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-violet-400"></span> G-SRI</div>
              <div className="text-[10px] text-slate-300 flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400"></span> C-SRI</div>
            </div>
          </div>
        </div>

        {/* EWI */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h2 className="text-slate-100 font-semibold text-lg mb-4 flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-amber-400" /> Early Warning Indicators</h2>
          <div className="space-y-3">
            <div className="bg-amber-500/10 border border-amber-500/30 p-3 rounded-lg">
              <div className="flex justify-between items-start mb-1">
                <span className="text-xs font-bold text-amber-400">EWI-001</span>
                <StatusBadge status="AMBER" size="sm" />
              </div>
              <div className="text-sm text-slate-200">RTEE Attestation Density Below Threshold</div>
            </div>
            <div className="bg-amber-500/10 border border-amber-500/30 p-3 rounded-lg">
              <div className="flex justify-between items-start mb-1">
                <span className="text-xs font-bold text-amber-400">EWI-002</span>
                <StatusBadge status="AMBER" size="sm" />
              </div>
              <div className="text-sm text-slate-200">S_sys Sustained Above 0.800 for {'>'}4h</div>
            </div>
            <div className="bg-amber-500/10 border border-amber-500/30 p-3 rounded-lg">
              <div className="flex justify-between items-start mb-1">
                <span className="text-xs font-bold text-amber-400">EWI-003</span>
                <StatusBadge status="AMBER" size="sm" />
              </div>
              <div className="text-sm text-slate-200">GIEN-ZTAI-02 Remediation Lag</div>
            </div>
            <div className="bg-emerald-500/5 border border-emerald-500/20 p-3 rounded-lg opacity-60">
              <div className="flex justify-between items-start mb-1">
                <span className="text-xs font-bold text-emerald-500">EWI-004</span>
                <StatusBadge status="GREEN" size="sm" />
              </div>
              <div className="text-sm text-slate-400 line-through">zkML Proving Latency Spike (P99 {'>'} 2.1s)</div>
            </div>
          </div>
        </div>
      </div>

      {/* Index Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950 border-b border-slate-800 text-xs uppercase font-bold text-slate-500">
              <tr>
                <th className="px-6 py-4">Index Name</th>
                <th className="px-6 py-4">Current Value</th>
                <th className="px-6 py-4">24h Change</th>
                <th className="px-6 py-4">Threshold</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Epoch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {systemicRiskIndices.map(idx => (
                <tr key={idx.name} className="hover:bg-slate-800/20">
                  <td className="px-6 py-3 font-semibold text-slate-200">{idx.name}</td>
                  <td className="px-6 py-3 font-mono text-cyan-400">{idx.value}</td>
                  <td className={`px-6 py-3 font-mono ${String(idx.change).startsWith('+') && idx.status !== 'NOMINAL' ? 'text-amber-400' : 'text-emerald-400'}`}>{idx.change}</td>
                  <td className="px-6 py-3 font-mono text-xs">{idx.threshold}</td>
                  <td className="px-6 py-3"><StatusBadge status={idx.status} size="sm" /></td>
                  <td className="px-6 py-3 font-mono text-xs text-slate-500">2026-09-02</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Compute Governance */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="text-slate-100 font-semibold text-lg mb-4">Compute Governance Allocation</h2>
        <div className="flex gap-4 items-center">
          <div className="flex-1 h-8 rounded-full overflow-hidden flex border border-slate-700">
            <div className="bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold font-mono" style={{ width: '68%' }}>BASELINE (68%)</div>
            <div className="bg-amber-500/20 text-amber-400 flex items-center justify-center text-xs font-bold font-mono" style={{ width: '32%' }}>ELEVATED (32%)</div>
          </div>
        </div>
        <div className="mt-4 text-xs text-slate-500 font-mono">
          [SYS-LOG] 2026-09-02T03:14:12Z - Auto-scaled ELEVATED mode +12% across EU-WEST and APAC-SOUTH due to DRILL-047 activation.
        </div>
      </div>
    </div>
  );
};
""")
