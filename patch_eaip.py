import os

new_page = """import React, { useState, useEffect, useRef } from 'react';
import { Network, Scale, ShieldCheck, Cpu, Workflow, BookOpen, Layers } from 'lucide-react';
import * as d3 from 'd3';

export const EAIPInteroperability: React.FC = () => {
  const d3Container = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<'eaip' | 'ethics' | 'frameworks'>('eaip');

  useEffect(() => {
    if (activeTab !== 'eaip' || !d3Container.current) return;
    
    d3.select(d3Container.current).selectAll('*').remove();

    const width = 800;
    const height = 400;

    const svg = d3.select(d3Container.current)
      .append('svg')
      .attr('width', '100%')
      .attr('height', height)
      .attr('viewBox', `0 0 ${width} ${height}`);

    const agents = [
      { id: 'Agent-Alpha (Quant)', group: 1, risk: 0.1 },
      { id: 'Agent-Beta (Sec)', group: 1, risk: 0.2 },
      { id: 'Agent-Gamma (Ops)', group: 2, risk: 0.15 },
      { id: 'Agent-Delta (Legal)', group: 2, risk: 0.05 },
      { id: 'Central Supervisor', group: 3, risk: 0.01 },
    ];

    const links = [
      { source: 'Agent-Alpha (Quant)', target: 'Central Supervisor', value: 1 },
      { source: 'Agent-Beta (Sec)', target: 'Central Supervisor', value: 1 },
      { source: 'Agent-Gamma (Ops)', target: 'Central Supervisor', value: 1 },
      { source: 'Agent-Delta (Legal)', target: 'Central Supervisor', value: 1 },
      { source: 'Agent-Alpha (Quant)', target: 'Agent-Beta (Sec)', value: 0.5 },
      { source: 'Agent-Gamma (Ops)', target: 'Agent-Delta (Legal)', value: 0.5 },
    ];

    const simulation = d3.forceSimulation(agents as any)
      .force('link', d3.forceLink(links).id((d: any) => d.id).distance(150))
      .force('charge', d3.forceManyBody().strength(-400))
      .force('center', d3.forceCenter(width / 2, height / 2));

    const link = svg.append('g')
      .selectAll('line')
      .data(links)
      .enter().append('line')
      .attr('stroke', '#334155')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', d => d.value === 1 ? 'none' : '4,4');

    const node = svg.append('g')
      .selectAll('g')
      .data(agents)
      .enter().append('g');

    node.append('circle')
      .attr('r', d => d.group === 3 ? 24 : 16)
      .attr('fill', d => d.group === 3 ? '#0f172a' : '#1e293b')
      .attr('stroke', d => d.group === 3 ? '#0ea5e9' : '#10b981')
      .attr('stroke-width', 3);

    node.append('text')
      .text(d => d.id)
      .attr('x', 0)
      .attr('y', d => d.group === 3 ? 35 : 25)
      .attr('text-anchor', 'middle')
      .style('fill', '#94a3b8')
      .style('font-size', '10px')
      .style('font-family', 'monospace');

    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      node.attr('transform', (d: any) => `translate(${d.x},${d.y})`);
    });

    return () => simulation.stop();
  }, [activeTab]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100 font-sans tracking-tight flex items-center gap-2">
          <Network className="w-6 h-6 text-indigo-400" />
          EAIP & Frameworks
        </h1>
        <p className="text-sm text-slate-400 mt-1">Enterprise AI Agent Interoperability Protocol, Ethics, and Global Frameworks.</p>
      </div>

      <div className="flex border-b border-slate-800">
        <button onClick={() => setActiveTab('eaip')} className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === 'eaip' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}>
          <div className="flex items-center gap-2"><Cpu className="w-4 h-4" /> EAIP Interoperability</div>
        </button>
        <button onClick={() => setActiveTab('ethics')} className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === 'ethics' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}>
          <div className="flex items-center gap-2"><Scale className="w-4 h-4" /> Ethics & Bias Mitigation</div>
        </button>
        <button onClick={() => setActiveTab('frameworks')} className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === 'frameworks' ? 'border-amber-500 text-amber-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}>
          <div className="flex items-center gap-2"><BookOpen className="w-4 h-4" /> Global Frameworks</div>
        </button>
      </div>

      {activeTab === 'eaip' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
            <h2 className="text-lg font-bold text-slate-200 mb-2">Protocol Architecture (v1.2)</h2>
            <p className="text-sm text-slate-400 mb-6">
              The Enterprise AI Agent Interoperability Protocol (EAIP) defines a secure, authenticated mesh for multi-agent communication. 
              All payloads are cryptographically signed, and inter-agent directives are bound by strict Role-Based Access Control (RBAC).
            </p>
            <div className="w-full bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-center overflow-hidden h-[400px]" ref={d3Container}></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
               <h3 className="font-bold text-slate-200 mb-3 flex items-center gap-2"><Workflow className="w-4 h-4 text-indigo-400" /> Workflow Engine</h3>
               <p className="text-sm text-slate-400 mb-4">
                 AI-driven workflow recommendation engine with RLHF feedback loops. Orchestrates complex multi-agent tasks (e.g. data ingestion -> compliance check -> executive summary) automatically based on persona specializations.
               </p>
               <ul className="text-xs space-y-2 text-slate-300">
                 <li className="flex items-center gap-2"><ShieldCheck className="w-3 h-3 text-emerald-400"/> Strict input validation</li>
                 <li className="flex items-center gap-2"><ShieldCheck className="w-3 h-3 text-emerald-400"/> Cross-agent hallucination checks</li>
                 <li className="flex items-center gap-2"><ShieldCheck className="w-3 h-3 text-emerald-400"/> Auditable dependency graphs</li>
               </ul>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
               <h3 className="font-bold text-slate-200 mb-3 flex items-center gap-2"><Layers className="w-4 h-4 text-indigo-400" /> Productivity Integration</h3>
               <p className="text-sm text-slate-400 mb-4">
                 Unified deployment pipeline bridging the Omni-Sentinel mesh to enterprise SaaS (Google Workspace, Slack, Jira). Features personalized onboarding to dynamically match agent capabilities with user risk clearances.
               </p>
               <div className="bg-slate-950 border border-slate-800 rounded p-3 text-xs font-mono text-slate-500">
                 {`{ "status": "CONNECTED", "auth": "OAuth 2.0 / SAML", "scope": ["drive.readonly", "chat.bot"] }`}
               </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'ethics' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
              <h2 className="text-lg font-bold text-slate-200 mb-4">Bias Mitigation & Societal Risk Engine</h2>
              <p className="text-sm text-slate-400 mb-6 leading-relaxed">
                Omni-Sentinel enforces a strict multi-layered ethics filter for both pre-computation prompts and post-generation outputs. 
                Utilizing counterfactual fairness metrics and intersectional disparity testing, the engine blocks outputs that deviate from our constitutional invariants.
              </p>
              
              <div className="space-y-4">
                {['Demographic Parity', 'Equal Opportunity (TPR)', 'Predictive Rate Parity'].map((metric, i) => (
                  <div key={metric}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-300 font-bold">{metric}</span>
                      <span className="text-emerald-400 font-mono">NOMINAL</span>
                    </div>
                    <div className="w-full h-2 bg-slate-950 border border-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 transition-all" style={{ width: `${95 - (i * 2)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl h-fit">
             <h3 className="font-bold text-slate-200 mb-4">Core Interventions</h3>
             <ul className="text-sm text-slate-400 space-y-3">
               <li className="p-3 bg-slate-950 rounded border border-slate-800">
                 <strong className="text-emerald-400 block mb-1">Pre-processing:</strong> Reweighting training telemetry streams to balance representation.
               </li>
               <li className="p-3 bg-slate-950 rounded border border-slate-800">
                 <strong className="text-emerald-400 block mb-1">In-processing:</strong> Adversarial debiasing applied to the EAIP routing weights.
               </li>
               <li className="p-3 bg-slate-950 rounded border border-slate-800">
                 <strong className="text-emerald-400 block mb-1">Post-processing:</strong> Plausible deniability thresholds applied to PII extractions.
               </li>
             </ul>
          </div>
        </div>
      )}

      {activeTab === 'frameworks' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
          <h2 className="text-lg font-bold text-slate-200 mb-6">Global Governance Harmonization</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-lg">
              <h4 className="font-bold text-amber-400 mb-2">EU AI Act</h4>
              <p className="text-xs text-slate-400 mb-2">Risk-based approach classifying systems into Unacceptable, High, Limited, and Minimal risk.</p>
              <span className="inline-block px-2 py-0.5 bg-amber-900/30 text-amber-500 border border-amber-900/50 rounded text-[10px] uppercase font-bold">Compliant (Title III)</span>
            </div>
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-lg">
              <h4 className="font-bold text-cyan-400 mb-2">NIST AI RMF</h4>
              <p className="text-xs text-slate-400 mb-2">US framework centered on Map, Measure, Manage, and Govern core functions.</p>
              <span className="inline-block px-2 py-0.5 bg-cyan-900/30 text-cyan-500 border border-cyan-900/50 rounded text-[10px] uppercase font-bold">Fully Mapped</span>
            </div>
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-lg">
              <h4 className="font-bold text-emerald-400 mb-2">ISO/IEC 42001</h4>
              <p className="text-xs text-slate-400 mb-2">Global standard for establishing, implementing, and continually improving an AI Management System.</p>
              <span className="inline-block px-2 py-0.5 bg-emerald-900/30 text-emerald-500 border border-emerald-900/50 rounded text-[10px] uppercase font-bold">Certified</span>
            </div>
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-lg">
              <h4 className="font-bold text-fuchsia-400 mb-2">OECD Principles</h4>
              <p className="text-xs text-slate-400 mb-2">Principles-based framework focusing on inclusive growth, human-centered values, and transparency.</p>
              <span className="inline-block px-2 py-0.5 bg-fuchsia-900/30 text-fuchsia-500 border border-fuchsia-900/50 rounded text-[10px] uppercase font-bold">Aligned</span>
            </div>
          </div>
          
          <div className="mt-8 border-t border-slate-800 pt-6">
            <h3 className="font-bold text-slate-200 mb-4">Implementation Methodologies</h3>
            <div className="space-y-4 text-sm text-slate-400">
               <p><strong>Principles-based vs Risk-based:</strong> Omni-Sentinel merges these approaches by defining constitutional invariants (principles) and continuously monitoring G-SRI/C-SRI telemetry (risk-based) via the EAIP mesh.</p>
               <p><strong>Technical Risk Assessment:</strong> Utilizes Continuous Fuzzing, ZK-SNARK Attestation, and Red-Teaming workflows against OWASP LLM Top 10 vulnerabilities.</p>
               <p><strong>Societal Risk Assessment:</strong> Incorporates stakeholder feedback loops, RLHF bias alignment, and rigorous monitoring of disparate impact metrics.</p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
"""

with open('src/pages/EAIPInteroperability.tsx', 'w') as f:
    f.write(new_page)

# Update App.tsx
with open('src/App.tsx', 'r') as f:
    app_content = f.read()

if 'EAIPInteroperability' not in app_content:
    app_content = app_content.replace(
        "import { ContainmentProtocol } from './pages/ContainmentProtocol';",
        "import { ContainmentProtocol } from './pages/ContainmentProtocol';\nimport { EAIPInteroperability } from './pages/EAIPInteroperability';"
    )
    
    app_content = app_content.replace(
        '<Route path="containment" element={<ContainmentProtocol />} />',
        '<Route path="containment" element={<ContainmentProtocol />} />\n          <Route path="eaip-frameworks" element={<EAIPInteroperability />} />'
    )
    with open('src/App.tsx', 'w') as f:
        f.write(app_content)

# Update Sidebar.tsx
with open('src/components/layout/Sidebar.tsx', 'r') as f:
    sidebar_content = f.read()

if '/eaip-frameworks' not in sidebar_content:
    sidebar_content = sidebar_content.replace(
        "import { Shield, Activity, Lock, Key, FileCheck, Monitor, Layers, FileCode, TriangleAlert, ChevronLeft, ChevronRight } from 'lucide-react';",
        "import { Shield, Activity, Lock, Key, FileCheck, Monitor, Layers, FileCode, TriangleAlert, Network, ChevronLeft, ChevronRight } from 'lucide-react';"
    )
    sidebar_content = sidebar_content.replace(
        "{ path: '/containment', label: 'Containment Protocol', icon: TriangleAlert },",
        "{ path: '/containment', label: 'Containment Protocol', icon: TriangleAlert },\n  { path: '/eaip-frameworks', label: 'EAIP & Frameworks', icon: Network },"
    )
    with open('src/components/layout/Sidebar.tsx', 'w') as f:
        f.write(sidebar_content)

print("Created EAIPInteroperability and updated routes.")
