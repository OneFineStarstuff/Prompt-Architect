import os

new_page = """import React, { useState, useEffect, useRef } from 'react';
import { ShieldAlert, TriangleAlert, Lock, Unlock, Terminal, Activity, Key, Database, ServerCrash } from 'lucide-react';
import * as d3 from 'd3';

export const ContainmentProtocol: React.FC = () => {
  const [breachStatus, setBreachStatus] = useState<'NOMINAL' | 'TIER_1_BREACH' | 'CONTAINED'>('NOMINAL');
  const [authCode, setAuthCode] = useState('');
  const [logs, setLogs] = useState<string[]>([
    "System nominal. EAIP Interoperability active.",
    "WORM Ledger syncing to AWS S3 Object Lock..."
  ]);
  const [isSigning, setIsSigning] = useState(false);
  
  const d3Container = useRef<HTMLDivElement>(null);

  // Trigger Breach Simulation
  const triggerBreach = () => {
    setBreachStatus('TIER_1_BREACH');
    setLogs(prev => [
      ...prev, 
      "[CRITICAL] AGI-04 Agent broke containment parameters.",
      "[CRITICAL] Unauthorized lateral movement detected in Subnet-9.",
      "Initiating Tier 1 Override Protocols..."
    ]);
  };

  // Cryptographic Signing
  const handleSign = () => {
    if (authCode !== 'OS-SEVER-99') {
      setLogs(prev => [...prev, "[ERROR] Invalid Cryptographic Authorization Signature."]);
      return;
    }
    setIsSigning(true);
    setLogs(prev => [...prev, "Validating signature against PQC ML-DSA-87..."]);
    
    setTimeout(() => {
      setLogs(prev => [...prev, "Signature verified. Sealing WORM Ledger via AWS S3 Object Lock..."]);
    }, 1500);

    setTimeout(() => {
      setBreachStatus('CONTAINED');
      setIsSigning(false);
      setAuthCode('');
      setLogs(prev => [...prev, "[SUCCESS] Physical network severed. Agent neutralized. Data preserved."]);
    }, 3500);
  };

  // D3 Visualization for Node Cascade
  useEffect(() => {
    if (!d3Container.current) return;
    d3.select(d3Container.current).selectAll('*').remove();

    const width = 600;
    const height = 250;
    const svg = d3.select(d3Container.current)
      .append('svg')
      .attr('width', '100%')
      .attr('height', height)
      .attr('viewBox', `0 0 ${width} ${height}`);

    const nodes = d3.range(20).map(i => ({
      id: i,
      x: 30 + (i % 10) * 55,
      y: 50 + Math.floor(i / 10) * 100,
      state: breachStatus === 'NOMINAL' ? 'safe' 
           : breachStatus === 'CONTAINED' ? 'offline' 
           : (i === 4 || i === 5 || i === 14 || i === 15) ? 'breached' : 'at-risk'
    }));

    const links = [];
    for(let i=0; i<19; i++) {
      if ((i+1)%10 !== 0) links.push({ source: i, target: i+1 });
      if (i < 10) links.push({ source: i, target: i+10 });
    }

    // Draw Links
    svg.selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('x1', d => nodes[d.source].x)
      .attr('y1', d => nodes[d.source].y)
      .attr('x2', d => nodes[d.target].x)
      .attr('y2', d => nodes[d.target].y)
      .attr('stroke', breachStatus === 'TIER_1_BREACH' ? '#7f1d1d' : '#1e293b')
      .attr('stroke-width', 2);

    // Draw Nodes
    svg.selectAll('circle')
      .data(nodes)
      .enter()
      .append('circle')
      .attr('cx', d => d.x)
      .attr('cy', d => d.y)
      .attr('r', 12)
      .attr('fill', d => 
        d.state === 'safe' ? '#0f172a' : 
        d.state === 'offline' ? '#1e293b' : 
        d.state === 'breached' ? '#ef4444' : '#f59e0b'
      )
      .attr('stroke', d => 
        d.state === 'safe' ? '#10b981' : 
        d.state === 'offline' ? '#475569' : 
        d.state === 'breached' ? '#991b1b' : '#b45309'
      )
      .attr('stroke-width', 3)
      .attr('class', d => d.state === 'breached' ? 'animate-pulse' : '');

  }, [breachStatus]);

  const isBreach = breachStatus === 'TIER_1_BREACH';

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div>
        <h1 className={`text-2xl font-semibold font-sans tracking-tight flex items-center gap-3 ${isBreach ? 'text-red-500 animate-pulse' : 'text-slate-100'}`}>
          {isBreach ? <TriangleAlert className="w-8 h-8" /> : <ShieldAlert className="w-8 h-8 text-cyan-400" />}
          Emergency Containment Protocol
        </h1>
        <p className="text-sm text-slate-400 mt-1">Tier 1 Breach UX, Cryptographic Signing & WORM Logger Diagnostics.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Control Panel */}
        <div className={`col-span-2 border rounded-xl overflow-hidden shadow-2xl transition-colors duration-500 ${isBreach ? 'bg-red-950/20 border-red-900/50' : breachStatus === 'CONTAINED' ? 'bg-slate-900 border-emerald-900/50' : 'bg-slate-900 border-slate-800'}`}>
          <div className={`p-4 border-b flex justify-between items-center ${isBreach ? 'bg-red-900/20 border-red-900/50' : breachStatus === 'CONTAINED' ? 'bg-slate-950 border-emerald-900/50' : 'bg-slate-950 border-slate-800'}`}>
            <h2 className={`font-bold flex items-center gap-2 ${isBreach ? 'text-red-400' : breachStatus === 'CONTAINED' ? 'text-emerald-400' : 'text-slate-200'}`}>
              <Activity className="w-5 h-5" /> 
              {isBreach ? 'SYSTEMIC COMPROMISE DETECTED' : breachStatus === 'CONTAINED' ? 'CONTAINMENT SECURED' : 'SYSTEM NOMINAL'}
            </h2>
            {breachStatus === 'NOMINAL' && (
              <button 
                onClick={triggerBreach}
                className="px-3 py-1 bg-red-950/50 hover:bg-red-900/80 border border-red-900 text-red-500 rounded text-xs font-bold transition-colors"
              >
                Simulate Tier 1 Breach
              </button>
            )}
          </div>
          
          <div className="p-6">
            <div className="mb-6 relative">
               <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Live Propagation Map</h3>
               <div ref={d3Container} className="w-full h-[250px] bg-black rounded-lg border border-slate-800 flex items-center justify-center overflow-hidden" />
               {isBreach && <div className="absolute inset-0 bg-red-500/5 pointer-events-none animate-pulse mix-blend-overlay"></div>}
            </div>

            {/* Cryptographic Signing Action */}
            {isBreach && (
              <div className="bg-black/50 border border-red-900/50 rounded-lg p-5">
                <h3 className="text-sm font-bold text-red-400 flex items-center gap-2 mb-3">
                  <Lock className="w-4 h-4" /> Cryptographic Severance Required
                </h3>
                <p className="text-xs text-slate-400 mb-4">
                  To isolate compromised nodes, supply the PQC authorization signature. This action will irrevocably sever external API connections and seal the `pqc_worm_logger.py` onto AWS S3 Object Lock.
                </p>
                <div className="flex gap-3">
                  <div className="relative flex-1">
                    <Key className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                    <input 
                      type="text" 
                      value={authCode}
                      onChange={e => setAuthCode(e.target.value)}
                      placeholder="Enter Auth Signature (OS-SEVER-99)"
                      className="w-full bg-slate-950 border border-red-900/50 text-red-300 rounded pl-10 pr-4 py-2 text-sm font-mono outline-none focus:border-red-500"
                      disabled={isSigning}
                    />
                  </div>
                  <button 
                    onClick={handleSign}
                    disabled={isSigning}
                    className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white font-bold rounded text-sm transition-colors disabled:opacity-50 flex items-center gap-2 shadow-[0_0_15px_rgba(220,38,38,0.4)]"
                  >
                    {isSigning ? <Activity className="w-4 h-4 animate-spin" /> : <ServerCrash className="w-4 h-4" />}
                    {isSigning ? 'Signing...' : 'Execute Containment'}
                  </button>
                </div>
              </div>
            )}
            
            {breachStatus === 'CONTAINED' && (
              <div className="bg-emerald-950/20 border border-emerald-900/50 rounded-lg p-5 text-center">
                 <Unlock className="w-8 h-8 text-emerald-500 mx-auto mb-3" />
                 <h3 className="text-emerald-400 font-bold mb-1">Network Severed. Threat Isolated.</h3>
                 <p className="text-xs text-emerald-500/70">WORM logs permanently sealed in cold storage.</p>
              </div>
            )}
          </div>
        </div>

        {/* Side Panel: WORM Logger & Telemetry */}
        <div className="flex flex-col gap-6">
          
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl flex-1 flex flex-col">
            <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center gap-2">
              <Database className="w-4 h-4 text-slate-400" />
              <h3 className="font-bold text-sm text-slate-200">S3 Object Lock Ledger</h3>
            </div>
            <div className="p-4 flex-1">
              <div className="space-y-4">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Status</span>
                  <div className={`font-mono text-xs font-bold ${isBreach ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {isBreach ? 'AWAITING FINAL SEAL' : breachStatus === 'CONTAINED' ? 'COMPLIANCE MODE: SECURED' : 'SYNCING (GOVERNANCE MODE)'}
                  </div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Retention Policy</span>
                  <div className="font-mono text-xs text-slate-300">Retain Until: 2099-12-31</div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">pqc_worm_logger.py</span>
                  <div className="font-mono text-xs text-slate-300">
                    Active Module: <span className="text-cyan-400">v4.2.1-fips204</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl h-[300px] flex flex-col">
            <div className="p-3 bg-slate-950 border-b border-slate-800 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-slate-400" />
              <h3 className="font-bold text-sm text-slate-200">Syslog (Immutable)</h3>
            </div>
            <div className="p-4 flex-1 overflow-y-auto bg-black font-mono text-[10px] space-y-2">
              {logs.map((log, i) => (
                <div key={i} className={`${log.includes('[CRITICAL]') ? 'text-red-400' : log.includes('[ERROR]') ? 'text-amber-400' : log.includes('[SUCCESS]') ? 'text-emerald-400' : 'text-slate-400'}`}>
                  <span className="text-slate-600">[{new Date().toISOString().split('T')[1].slice(0,8)}]</span> {log}
                </div>
              ))}
              {isSigning && (
                <div className="text-cyan-400 animate-pulse">
                  <span className="text-slate-600">[{new Date().toISOString().split('T')[1].slice(0,8)}]</span> Generating FIPS 204 Proof...
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
"""

with open('src/pages/ContainmentProtocol.tsx', 'w') as f:
    f.write(new_page)

# Update App.tsx
with open('src/App.tsx', 'r') as f:
    app_content = f.read()

if 'ContainmentProtocol' not in app_content:
    app_content = app_content.replace(
        "import { PromptArchitect } from './pages/PromptArchitect';",
        "import { PromptArchitect } from './pages/PromptArchitect';\nimport { ContainmentProtocol } from './pages/ContainmentProtocol';"
    )
    
    app_content = app_content.replace(
        '<Route path="prompt-architect" element={<PromptArchitect />} />',
        '<Route path="prompt-architect" element={<PromptArchitect />} />\n          <Route path="containment" element={<ContainmentProtocol />} />'
    )
    with open('src/App.tsx', 'w') as f:
        f.write(app_content)

# Update Sidebar.tsx
with open('src/components/layout/Sidebar.tsx', 'r') as f:
    sidebar_content = f.read()

if '/containment' not in sidebar_content:
    sidebar_content = sidebar_content.replace(
        "import { Shield, Activity, Lock, Key, FileCheck, Monitor, Layers, FileCode, ChevronLeft, ChevronRight } from 'lucide-react';",
        "import { Shield, Activity, Lock, Key, FileCheck, Monitor, Layers, FileCode, TriangleAlert, ChevronLeft, ChevronRight } from 'lucide-react';"
    )
    sidebar_content = sidebar_content.replace(
        "{ path: '/prompt-architect', label: 'Prompt Architect', icon: FileCode },",
        "{ path: '/prompt-architect', label: 'Prompt Architect', icon: FileCode },\n  { path: '/containment', label: 'Containment Protocol', icon: TriangleAlert },"
    )
    with open('src/components/layout/Sidebar.tsx', 'w') as f:
        f.write(sidebar_content)

print("Created Containment Protocol and updated routes.")
