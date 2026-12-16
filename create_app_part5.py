import os

with open('src/pages/ZKAttestation.tsx', 'w') as f:
    f.write("""
import React, { useState } from 'react';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Lock, ShieldCheck, Bug } from 'lucide-react';

export const ZKAttestation: React.FC = () => {
  const [activeTab, setActiveTab] = useState('hardware');

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100 font-sans tracking-tight">Zero-Knowledge & Attestation</h1>
        <p className="text-sm text-slate-400 mt-1">Multi-region RTEE integrity, zkML fairness pipelines, and vulnerability remediation</p>
      </div>

      <div className="flex gap-2 border-b border-slate-800">
        <button 
          onClick={() => setActiveTab('hardware')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${activeTab === 'hardware' ? 'border-cyan-400 text-cyan-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
        ><div className="flex items-center gap-2"><ShieldCheck className="w-4 h-4"/> Hardware Attestation</div></button>
        <button 
          onClick={() => setActiveTab('zkml')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${activeTab === 'zkml' ? 'border-cyan-400 text-cyan-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
        ><div className="flex items-center gap-2"><Lock className="w-4 h-4"/> zkML Pipeline</div></button>
        <button 
          onClick={() => setActiveTab('vuln')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${activeTab === 'vuln' ? 'border-cyan-400 text-cyan-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
        ><div className="flex items-center gap-2"><Bug className="w-4 h-4"/> Vulnerability Status</div></button>
      </div>

      {activeTab === 'hardware' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="p-4 bg-slate-950 border-b border-slate-800"><h3 className="font-semibold text-slate-100">Multi-Region RTEE/TEE/vTPM Density</h3></div>
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-900/50 border-b border-slate-800 text-xs uppercase font-bold text-slate-500">
                <tr><th className="px-6 py-3">Region</th><th className="px-6 py-3">Density %</th><th className="px-6 py-3">Status</th><th className="px-6 py-3">Last Attestation</th><th className="px-6 py-3">vTPM Version</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {[
                  { r: 'EU-WEST', d: '98.9%', s: 'DEGRADED', t: '2026-09-02T08:59Z', v: 'v1.4.2' },
                  { r: 'US-EAST', d: '99.8%', s: 'NOMINAL', t: '2026-09-02T09:00Z', v: 'v1.4.2' },
                  { r: 'APAC-NORTH', d: '99.9%', s: 'NOMINAL', t: '2026-09-02T09:00Z', v: 'v1.4.2' },
                  { r: 'APAC-SOUTH', d: '99.6%', s: 'NOMINAL', t: '2026-09-02T09:00Z', v: 'v1.4.2' },
                  { r: 'LATAM', d: '99.7%', s: 'NOMINAL', t: '2026-09-02T09:00Z', v: 'v1.4.2' },
                  { r: 'AFRICA-CENTRAL', d: '99.6%', s: 'NOMINAL', t: '2026-09-02T09:00Z', v: 'v1.4.2' }
                ].map(row => (
                  <tr key={row.r}>
                    <td className="px-6 py-3 font-semibold">{row.r}</td>
                    <td className={`px-6 py-3 font-mono ${row.s === 'DEGRADED' ? 'text-amber-400' : 'text-emerald-400'}`}>{row.d}</td>
                    <td className="px-6 py-3"><StatusBadge status={row.s} size="sm" /></td>
                    <td className="px-6 py-3 font-mono text-xs">{row.t}</td>
                    <td className="px-6 py-3 font-mono text-xs">{row.v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <h3 className="font-semibold text-slate-100 mb-4">gVisor Sandbox Performance</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center"><span className="text-sm text-slate-400">Isolation Score</span><span className="font-mono text-cyan-400">99.2%</span></div>
                <div className="flex justify-between items-center"><span className="text-sm text-slate-400">Average Overhead</span><span className="font-mono text-cyan-400">3.1ms</span></div>
                <div className="flex justify-between items-center"><span className="text-sm text-slate-400">vkFMv2→vkFMv3 Key Rotation</span><StatusBadge status="COMPLETE" size="sm" /></div>
              </div>
            </div>
            <div className="bg-slate-900 border border-amber-500/30 rounded-xl p-6 flex flex-col justify-center">
              <h3 className="font-semibold text-slate-100 mb-2">GIEN-ZTAI-02 Remediation</h3>
              <div className="flex justify-between text-xs mb-1"><span className="text-amber-400 font-bold">87% Complete</span><span className="text-slate-500 font-mono">ETA 2026-09-28</span></div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-amber-400" style={{width: '87%'}}></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'zkml' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
             <h3 className="font-semibold text-slate-100 mb-6">Pipeline Health & Metrics</h3>
             <div className="space-y-4">
               <div className="flex justify-between items-center pb-2 border-b border-slate-800"><span className="text-sm text-slate-400">Overall Status</span><StatusBadge status="NOMINAL" size="sm" /></div>
               <div className="flex justify-between items-center pb-2 border-b border-slate-800"><span className="text-sm text-slate-400">Proving Latency (P50/P95/P99)</span><span className="font-mono text-xs text-cyan-400">0.8s / 1.4s / 2.0s</span></div>
               <div className="flex justify-between items-center pb-2 border-b border-slate-800"><span className="text-sm text-slate-400">SnarkPack Throughput</span><span className="font-mono text-xs text-cyan-400">1,240 proofs/min</span></div>
               <div className="flex justify-between items-center pb-2 border-b border-slate-800"><span className="text-sm text-slate-400">StaR-MoE Routing Entropy</span><span className="font-mono text-xs text-emerald-400">0.923 (STABLE)</span></div>
               
               <div className="pt-2">
                 <div className="flex justify-between text-xs mb-1"><span className="text-slate-300">SNARK→STARK Migration</span><span className="text-cyan-400 font-mono">73%</span></div>
                 <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden"><div className="h-full bg-cyan-400" style={{width: '73%'}}></div></div>
               </div>
             </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col">
            <div className="p-4 bg-slate-950 border-b border-slate-800 flex justify-between items-center">
              <h3 className="font-semibold text-slate-100">Fairness Metrics (zkML Verified)</h3>
              <StatusBadge status="VERIFIED" size="sm" />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-center">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-slate-200">Disparate Impact Ratio (DI)</div>
                    <div className="text-xs text-slate-500 font-mono">Threshold: ≥ 0.800</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-emerald-400">0.847</span>
                    <StatusBadge status="PASS" size="sm" />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-slate-200">Equal Opportunity Difference</div>
                    <div className="text-xs text-slate-500 font-mono">Threshold: ≤ 0.050</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-emerald-400">0.031</span>
                    <StatusBadge status="PASS" size="sm" />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-slate-200">Calibration Error</div>
                    <div className="text-xs text-slate-500 font-mono">Threshold: ≤ 0.030</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-emerald-400">0.018</span>
                    <StatusBadge status="PASS" size="sm" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'vuln' && (
        <div className="bg-slate-900 border border-amber-500/30 rounded-xl p-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-100 flex items-center gap-2">GIEN-ZTAI-02 Detailed Remediation Tracker</h2>
              <div className="text-sm text-slate-400 mt-1">Cross-region attestation desync vulnerability</div>
            </div>
            <StatusBadge status="CRITICAL" size="lg" pulsing={true} />
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-slate-950 p-3 rounded border border-slate-800">
              <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Discovery Date</div>
              <div className="font-mono text-sm text-slate-300">2026-08-15</div>
            </div>
            <div className="bg-slate-950 p-3 rounded border border-slate-800">
              <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Affected Domains</div>
              <div className="font-mono text-sm text-slate-300">02, 09</div>
            </div>
             <div className="bg-slate-950 p-3 rounded border border-slate-800">
              <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Progress</div>
              <div className="font-mono text-sm text-amber-400">13 of 15 Tasks (87%)</div>
            </div>
             <div className="bg-slate-950 p-3 rounded border border-slate-800">
              <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Target ETA</div>
              <div className="font-mono text-sm text-cyan-400">2026-09-28T18:00Z</div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-slate-200 mb-4">Remaining Tasks</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-slate-950 border border-amber-500/20 rounded-lg">
                <div className="w-5 h-5 rounded border-2 border-slate-600 flex-shrink-0"></div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-amber-400">[Task 14] Cross-region attestation re-validation</div>
                  <div className="text-xs text-slate-500 mt-0.5">Awaiting EU-WEST confirmation</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-slate-950 border border-slate-800 rounded-lg opacity-70">
                <div className="w-5 h-5 rounded border-2 border-slate-600 flex-shrink-0"></div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-slate-300">[Task 15] Final penetration test sign-off</div>
                  <div className="text-xs text-slate-500 mt-0.5">Dependent on Task 14</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
""")

with open('src/pages/PQCLedger.tsx', 'w') as f:
    f.write("""
import React from 'react';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Key, Link, Server } from 'lucide-react';

export const PQCLedger: React.FC = () => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100 font-sans tracking-tight">Post-Quantum Ledger & Cryptography</h1>
        <p className="text-sm text-slate-400 mt-1">NIST FIPS 203/204/205 compliance, Merkle-DAG integrity, and key rotation status</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col">
           <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center gap-2">
            <Key className="w-5 h-5 text-cyan-400" />
            <h2 className="font-semibold text-slate-100">PQC Key Rotation Status</h2>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-900/50 border-b border-slate-800 text-xs uppercase font-bold text-slate-500">
                <tr><th className="px-6 py-3">Algorithm</th><th className="px-6 py-3">Standard</th><th className="px-6 py-3">Status</th><th className="px-6 py-3">Last Rotated</th><th className="px-6 py-3">Next Rotation</th><th className="px-6 py-3">Key ID</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {[
                  { a: 'ML-DSA-87', std: 'NIST FIPS 204', s: 'CURRENT', l: '2026-09-14', n: '2026-12-14', kid: 'KID-ML87-0094' },
                  { a: 'Falcon-1024', std: 'NIST FIPS 206', s: 'CURRENT', l: '2026-09-01', n: '2026-12-01', kid: 'KID-F1024-0031' },
                  { a: 'SLH-DSA', std: 'NIST FIPS 205', s: 'CURRENT', l: '2026-09-10', n: '2026-12-10', kid: 'KID-SLH-0017' },
                  { a: 'FN-DSA', std: 'Draft FIPS', s: 'PENDING', l: '—', n: '2026-10-15', kid: '—' },
                ].map(row => (
                  <tr key={row.a} className="hover:bg-slate-800/20">
                    <td className="px-6 py-3 font-semibold text-slate-200">{row.a}</td>
                    <td className="px-6 py-3 font-mono text-xs">{row.std}</td>
                    <td className="px-6 py-3"><StatusBadge status={row.s} size="sm" /></td>
                    <td className="px-6 py-3 font-mono text-xs">{row.l}</td>
                    <td className="px-6 py-3 font-mono text-xs text-cyan-400">{row.n}</td>
                    <td className="px-6 py-3 font-mono text-xs text-slate-500">{row.kid}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
           <h2 className="font-semibold text-slate-100 mb-6 flex items-center gap-2">
            <Link className="w-5 h-5 text-emerald-400" /> WORM / Merkle-DAG Integrity
          </h2>
          <div className="space-y-4">
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex flex-col items-center justify-center text-center">
               <div className="text-[10px] uppercase text-slate-500 font-bold tracking-wider mb-1">Ledger Health</div>
               <div className="text-xl font-black text-emerald-400 tracking-widest uppercase">INTACT</div>
            </div>
            <div className="flex justify-between items-center"><span className="text-sm text-slate-400">Total Entries (24h)</span><span className="font-mono text-sm text-slate-200">2,847,392</span></div>
            <div className="flex justify-between items-center"><span className="text-sm text-slate-400">Integrity Verif. Rate</span><span className="font-mono text-sm text-emerald-400">100%</span></div>
            <div className="flex justify-between items-center"><span className="text-sm text-slate-400">Chain Continuity</span><span className="font-mono text-xs text-emerald-400 uppercase">Unbroken since genesis</span></div>
            
            <div className="pt-4 border-t border-slate-800">
               <div className="text-xs text-slate-500 mb-1">Last Merkle Root Hash</div>
               <div className="font-mono text-xs bg-slate-950 p-2 rounded border border-slate-800 text-cyan-400 break-all">
                 0x4f3a...c91b
               </div>
            </div>
            <div className="text-[10px] text-slate-500 font-mono text-right mt-2">Last full audit: 2026-09-25T03:00Z — PASS</div>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="font-semibold text-slate-100 mb-4 flex items-center gap-2">
          <Server className="w-5 h-5 text-cyan-400" /> Smart Contract Registries
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-950 border border-slate-800 p-4 rounded-lg">
            <div className="flex justify-between items-start mb-4">
              <h3 className="font-semibold text-slate-200">Transcript Registry</h3>
              <StatusBadge status="ACTIVE" size="sm" />
            </div>
            <div className="font-mono text-2xl text-cyan-400 mb-1">14,203</div>
            <div className="text-xs text-slate-500 uppercase tracking-wider font-bold">Total Entries</div>
          </div>
          <div className="bg-slate-950 border border-slate-800 p-4 rounded-lg">
            <div className="flex justify-between items-start mb-4">
              <h3 className="font-semibold text-slate-200">Intervention Registry</h3>
              <StatusBadge status="ACTIVE" size="sm" />
            </div>
            <div className="font-mono text-2xl text-cyan-400 mb-1">847</div>
            <div className="text-xs text-slate-500 uppercase tracking-wider font-bold">Total Entries</div>
          </div>
           <div className="bg-slate-950 border border-slate-800 p-4 rounded-lg">
            <div className="flex justify-between items-start mb-4">
              <h3 className="font-semibold text-slate-200">Zero-Knowledge Voting</h3>
              <StatusBadge status="ACTIVE" size="sm" />
            </div>
            <div className="font-mono text-sm text-cyan-400 mb-1 mt-2">2026-09-24</div>
            <div className="text-xs text-slate-500 uppercase tracking-wider font-bold">Last Vote Epoch</div>
          </div>
        </div>
      </div>
    </div>
  );
};
""")
