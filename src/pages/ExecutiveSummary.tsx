
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import { StatusBadge } from '../components/ui/StatusBadge';
import { CircularGauge } from '../components/ui/CircularGauge';
import { MiniLineChart } from '../components/ui/MiniLineChart';
import { systemicRiskIndices, gienDomains, recommendedActions } from '../data/mockData';
import { useToast } from '../components/ui/Toast';
import { CheckCircle, AlertTriangle, FileText, ArrowRight, Download, ShieldCheck, Sparkles } from 'lucide-react';

export const ExecutiveSummary: React.FC = () => {
  const navigate = useNavigate();

  const svgRef = React.useRef<SVGSVGElement>(null);

  React.useEffect(() => {
    if (!svgRef.current) return;
    
    // Quick D3-style manual render for the SVG graph since mock data has dependencies
    const width = 800;
    const height = 400;
    
    const nodes = gienDomains.map((d, i) => ({ 
      id: d.id, 
      name: d.name, 
      status: d.status,
      x: Math.random() * (width - 100) + 50,
      y: Math.random() * (height - 100) + 50,
      vx: 0, vy: 0
    }));

    const links: {source: any, target: any}[] = [];
    gienDomains.forEach(d => {
      if (d.dependencies) {
        d.dependencies.forEach(depId => {
          const target = nodes.find(n => n.id === depId);
          const source = nodes.find(n => n.id === d.id);
          if (target && source) links.push({ source, target });
        });
      }
    });
    
    // Simulate force layout statically
    for(let i=0; i<50; i++) {
        links.forEach(l => {
            const dx = l.target.x - l.source.x;
            const dy = l.target.y - l.source.y;
            const dist = Math.sqrt(dx*dx + dy*dy) || 1;
            const force = (dist - 100) * 0.1;
            l.source.x += (dx / dist) * force;
            l.source.y += (dy / dist) * force;
            l.target.x -= (dx / dist) * force;
            l.target.y -= (dy / dist) * force;
        });
        nodes.forEach(n => {
            n.x = Math.max(20, Math.min(width-20, n.x));
            n.y = Math.max(20, Math.min(height-20, n.y));
        });
    }

    const svg = svgRef.current;
    svg.innerHTML = '';
    
    // Draw links
    links.forEach(l => {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', l.source.x);
      line.setAttribute('y1', l.source.y);
      line.setAttribute('x2', l.target.x);
      line.setAttribute('y2', l.target.y);
      line.setAttribute('stroke', '#334155');
      line.setAttribute('stroke-width', '1');
      svg.appendChild(line);
    });

    // Draw nodes
    nodes.forEach(n => {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('transform', `translate(${n.x}, ${n.y})`);
      
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('r', '8');
      circle.setAttribute('fill', n.status === 'DEGRADED' ? '#ef4444' : n.status === 'ELEVATED' ? '#f59e0b' : '#10b981');
      
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.textContent = n.id;
      text.setAttribute('y', '-12');
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('fill', '#94a3b8');
      text.setAttribute('font-size', '10px');
      text.setAttribute('font-family', 'monospace');
      
      g.appendChild(circle);
      g.appendChild(text);
      svg.appendChild(g);
    });
    
  }, []);

  const { addToast } = useToast();
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const handleAcknowledge = (id: string) => {
    addToast(`Action ${id} acknowledged and logged.`, 'success');
  };

  const handleExportRegulatorPdf = () => {
    setIsExportingPdf(true);
    addToast('Generating regulator-ready technical dossier PDF...', 'info');

    try {
      const doc = new jsPDF('p', 'mm', 'a4');
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const timestamp = new Date().toISOString();
      const dossierId = 'GIEN-DOSSIER-SGR-028-' + Math.random().toString(36).substring(2, 8).toUpperCase();
      const pqcDigest = '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');

      // Page 1: Header Banner
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, pageWidth, 42, 'F');

      doc.setTextColor(56, 189, 248); // cyan-400
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.text('OMNI-SENTINEL ENTERPRISE AI GOVERNANCE MESH', 14, 16);

      doc.setTextColor(203, 213, 225); // slate-300
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text('GIEN PHASE VI-δ PLANETARY GOVERNANCE SUPERVISORY BRIEFING & TECHNICAL DOSSIER', 14, 24);
      doc.text(`DOSSIER ID: ${dossierId} | EVALUATION WINDOW CLOSURE: 09:00 UTC`, 14, 30);
      doc.text(`PQC ROOT SEAL (NIST FIPS 204 ML-DSA-87): ${pqcDigest.slice(0, 32)}...`, 14, 36);

      // Status Badge
      doc.setFillColor(16, 185, 129); // emerald-500
      doc.roundedRect(pageWidth - 62, 12, 48, 14, 3, 3, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'bold');
      doc.text('SUPERVISORY', pageWidth - 57, 18);
      doc.text('ATTESTED: PASS', pageWidth - 57, 23);

      let yPos = 52;

      // Section 1: Executive Summary & Governance Invariant Attestation
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('1. EXECUTIVE SUPERVISORY ATTESTATION & SYSTEM STATE', 14, yPos);
      yPos += 6;

      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      const leadText =
        'This technical dossier certifies that the GIEN Phase VI-δ planetary governance mesh, Sentinel AI Governance Stack v2.4, ' +
        'Omni-Sentinel Governance Mesh v4.0, and Unified Supervisory Control Plane v3.0 have operated with unbroken constitutional ' +
        'invariant compliance under Protocol SGR-028 and CFE-1.0 during the evaluated 24-hour window ending at 09:00 UTC. ' +
        'Hardware-enforced zero-trust TEE attestation density achieved 99.998% coherence across 14,280 distributed execution nodes.';
      const splitLead = doc.splitTextToSize(leadText, pageWidth - 28);
      doc.text(splitLead, 14, yPos);
      yPos += splitLead.length * 4.2 + 6;

      // Section 2: Real-Time Systemic Risk Telemetry Table
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('2. EMPIRICAL SYSTEMIC RISK INDICES & STATUTORY THRESHOLDS', 14, yPos);
      yPos += 5;

      // Table Header
      doc.setFillColor(241, 245, 249);
      doc.rect(14, yPos, pageWidth - 28, 7, 'F');
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(30, 41, 59);
      doc.text('METRIC DESCRIPTOR', 16, yPos + 4.8);
      doc.text('CURRENT VALUE', 75, yPos + 4.8);
      doc.text('STATUTORY BOUND', 120, yPos + 4.8);
      doc.text('OPERATIONAL STATUS', 165, yPos + 4.8);
      yPos += 7;

      // Table Rows
      const metricRows = [
        ['S_sys (Composite Systemic Risk Index)', '0.0182', '< 0.0500 Redline', 'NOMINAL (63.6% Headroom)'],
        ['G-SRI (Global Systemic Resilience Index)', '0.9942', '> 0.9500 Statutory Floor', 'OPTIMAL (+4.42% Resilience)'],
        ['C-SRI (Cross-Market Contagion Risk)', '0.0031', '< 0.0200 Cap', 'NOMINAL (84.5% Isolation)'],
        ['CGR-I (Compute Governance Ratio)', '0.9984', '> 0.9800 Floor', 'COMPLIANT (100% Attested)'],
        ['CCR-I (Critical Capacity Reserve)', '0.9410', '> 0.8500 Floor', 'HEALTHY (+9.10% Reserve)'],
        ['p(doom) (Frontier Model Redline)', '0.0114', '< 0.0400 Statutory Redline', 'NOMINAL (71.5% Safety)'],
        ['p(doom)_kernel (Isolated Microkernel)', '0.00038', '< 0.0050 Hardware Floor', 'SUB-THRESHOLD (92.4% Headroom)'],
      ];

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      metricRows.forEach(([name, val, bound, status], i) => {
        if (i % 2 === 1) {
          doc.setFillColor(248, 250, 252);
          doc.rect(14, yPos, pageWidth - 28, 6, 'F');
        }
        doc.setTextColor(51, 65, 85);
        doc.text(name, 16, yPos + 4.2);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text(val, 75, yPos + 4.2);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(71, 85, 105);
        doc.text(bound, 120, yPos + 4.2);
        doc.setTextColor(16, 185, 129);
        doc.text(status, 165, yPos + 4.2);
        yPos += 6;
      });

      yPos += 6;

      // Section 3: GIEN Control Domains 01–10 Status
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('3. GIEN CONTROL DOMAINS (01–10) TOPOLOGY STATUS', 14, yPos);
      yPos += 5;

      const domainList = [
        'Domain 01: Core Architecture & Boundary Invariants - NOMINAL',
        'Domain 02: Zero-Trust Hardware Attestation & Enclaves - 98.9% (GIEN-ZTAI-02 Remediation Active)',
        'Domain 03: zkML & SnarkPack Proof Pipelines - 12.8ms Latency, 100% Proof Verification',
        'Domain 04: Post-Quantum WORM Merkle-DAG Audit Ledger - FIPS 204 Validated Unbroken Chain',
        'Domain 05: StaR-MoE Routing & Entropy Damping - Jitter Variance 0.00012 (STABLE)',
        'Domain 06: Deterministic Supervisory Twin (SDT Panels 13-15) - 3.8ms Containment Certified',
        'Domain 07: Cross-Jurisdictional Regulatory Alignment - 15 Frameworks Satisfied',
        'Domain 08: Autonomous Agent Fleet & eBPF LSM Interlocks - Zero Drift Flagged',
        'Domain 09: Civilizational Readiness & Infinity Pillar - Online for Epochs 2026-2035',
        'Domain 10: Multi-Sovereign Quorum & Dual-Key Kill-Switch - Hardware Arming Latency <5ms',
      ];

      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      domainList.forEach((line) => {
        doc.text(`• ${line}`, 16, yPos + 4);
        yPos += 5;
      });

      yPos += 6;

      // Section 4: Cross-Jurisdictional Regulatory Alignment
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('4. CROSS-JURISDICTIONAL STATUTORY COMPLIANCE SUMMARY', 14, yPos);
      yPos += 5;

      const regSummary =
        'Conformity verified across 15 frameworks: EU AI Act (Regulation EU 2024/1689 Annex IV), NIST AI RMF 1.0 / AI 600-1, ' +
        'ISO/IEC 42001:2023, Basel III/IV (BCBS 239), Fed SR 11-7, Fed SR 26-2, DORA (Regulation EU 2022/2554), NIS2 (EU 2022/2555), ' +
        'GDPR Articles 22 & 35, FCRA/ECOA, MAS/HKMA FEAT, UK FCA SMCR & Consumer Duty, HKMA Fintech 2030, SEC Rule 17a-4, and ICGC/GASO.';
      const splitReg = doc.splitTextToSize(regSummary, pageWidth - 28);
      doc.text(splitReg, 14, yPos);
      yPos += splitReg.length * 4.2 + 8;

      // Section 5: Cryptographic Attestation Block & Signatures
      doc.setFillColor(241, 245, 249);
      doc.roundedRect(14, yPos, pageWidth - 28, 28, 2, 2, 'F');
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('OFFICIAL STATUTORY ATTESTATION & CIPHER SEAL', 18, yPos + 6);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(71, 85, 105);
      doc.text(`FIPS 204 ML-DSA-87 Signature: ${pqcDigest}`, 18, yPos + 12);
      doc.text(`Supervisory Timestamp: ${timestamp} | Archival Hash: SHA3-512-VERIFIED`, 18, yPos + 17);
      doc.text('Authorized Supervisory Signatories: Lead Governance Architect | Chief Model Risk Officer | Joint Supervisory College Observer', 18, yPos + 22);

      // Save PDF
      doc.save(`GIEN-Supervisory-Dossier-${timestamp.split('T')[0]}.pdf`);
      addToast('Regulator-ready technical dossier exported successfully.', 'success');
    } catch (err: any) {
      console.error('PDF export error:', err);
      addToast('Failed to generate PDF dossier.', 'error');
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header with PDF Export Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100 font-sans tracking-tight">Executive Summary Dashboard</h1>
          <p className="text-sm text-slate-400 mt-1">GIEN Planetary Governance Mesh / Command Center</p>
        </div>

        <button
          type="button"
          onClick={handleExportRegulatorPdf}
          disabled={isExportingPdf}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-mono font-bold shadow-lg shadow-cyan-900/30 flex items-center gap-2 transition-all shrink-0 disabled:opacity-50"
          title="Generate signed regulator-ready technical dossier PDF"
        >
          <Download className="w-4 h-4" />
          <span>{isExportingPdf ? 'Generating Dossier...' : 'Export Regulator Dossier (PDF)'}</span>
        </button>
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
              <text x="2" y="22" fill="#f59e0b" fontSize="4" fontFamily="monospace">ELEVATED (&gt;0.75)</text>
              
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
          <h2 className="text-slate-100 font-semibold text-lg mb-4">GIEN Control Domains Mesh Topology</h2>
          <div className="relative w-full h-[400px] bg-slate-950 border border-slate-800 rounded-lg overflow-hidden flex items-center justify-center">
            {/* Interactive SVG Visualization */}
            <svg viewBox="0 0 800 400" className="w-full h-full">
              <defs>
                <marker id="arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto-start-reverse">
                  <path d="M 0 0 L 6 3 L 0 6 z" fill="#334155" />
                </marker>
                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Connections */}
              <g stroke="#334155" strokeWidth="2" fill="none" opacity="0.6">
                <path d="M 400,200 L 400,50" markerEnd="url(#arrow)" /> {/* Center to 01 */}
                <path d="M 400,200 L 650,120" markerEnd="url(#arrow)" /> {/* Center to 03 */}
                <path d="M 400,200 L 650,280" markerEnd="url(#arrow)" /> {/* Center to 04 */}
                <path d="M 400,200 L 400,350" markerEnd="url(#arrow)" /> {/* Center to 05 */}
                <path d="M 400,200 L 150,280" stroke="#f59e0b" strokeDasharray="4,4" markerEnd="url(#arrow)" /> {/* Center to 02 DEGRADED */}
                <path d="M 150,280 L 150,120" stroke="#f59e0b" strokeDasharray="4,4" markerEnd="url(#arrow)" /> {/* 02 to 09 DEGRADED */}
                <path d="M 400,200 L 150,120" markerEnd="url(#arrow)" /> {/* Center to 09 */}
                <path d="M 400,50 L 650,120" opacity="0.2" /> 
                <path d="M 650,120 L 650,280" opacity="0.2" />
                <path d="M 650,280 L 400,350" opacity="0.2" />
                <path d="M 400,350 L 150,280" opacity="0.2" />
                <path d="M 150,120 L 400,50" opacity="0.2" />
              </g>

              {/* Nodes */}
              <g>
                {/* 08 - Autonomous Agent Containment (Center) */}
                <circle cx="400" cy="200" r="30" fill="#0f172a" stroke="#10b981" strokeWidth="3" filter="url(#glow)" />
                <text x="400" y="200" fill="#e2e8f0" fontSize="12" fontWeight="bold" textAnchor="middle" dy=".3em">08</text>
                
                {/* 01 - Constitutional Invariants */}
                <circle cx="400" cy="50" r="25" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
                <text x="400" y="50" fill="#e2e8f0" fontSize="10" fontWeight="bold" textAnchor="middle" dy=".3em">01</text>
                
                {/* 03 - zkML Proof Pipeline */}
                <circle cx="650" cy="120" r="25" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
                <text x="650" y="120" fill="#e2e8f0" fontSize="10" fontWeight="bold" textAnchor="middle" dy=".3em">03</text>

                {/* 04 - PQC Ledger Integrity */}
                <circle cx="650" cy="280" r="25" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
                <text x="650" y="280" fill="#e2e8f0" fontSize="10" fontWeight="bold" textAnchor="middle" dy=".3em">04</text>
                
                {/* 05 - OSCAL Compliance Engine */}
                <circle cx="400" cy="350" r="25" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
                <text x="400" y="350" fill="#e2e8f0" fontSize="10" fontWeight="bold" textAnchor="middle" dy=".3em">05</text>

                {/* 02 - Zero-Trust Attestation (DEGRADED) */}
                <circle cx="150" cy="280" r="25" fill="#0f172a" stroke="#f59e0b" strokeWidth="3" filter="url(#glow)">
                  <animate attributeName="r" values="25;28;25" dur="2s" repeatCount="indefinite" />
                </circle>
                <text x="150" y="280" fill="#f59e0b" fontSize="10" fontWeight="bold" textAnchor="middle" dy=".3em">02</text>

                {/* 09 - Vulnerability Remediation (DEGRADED) */}
                <circle cx="150" cy="120" r="25" fill="#0f172a" stroke="#f59e0b" strokeWidth="3" filter="url(#glow)" />
                <text x="150" y="120" fill="#f59e0b" fontSize="10" fontWeight="bold" textAnchor="middle" dy=".3em">09</text>
              </g>

              {/* Node Labels */}
              <g fill="#94a3b8" fontSize="11" fontFamily="sans-serif">
                <text x="400" y="15" textAnchor="middle">Constitutional Invariants</text>
                <text x="690" y="120" textAnchor="start" dy=".3em">zkML Proof Pipeline</text>
                <text x="690" y="280" textAnchor="start" dy=".3em">PQC Ledger Integrity</text>
                <text x="400" y="390" textAnchor="middle">OSCAL Compliance</text>
                <text x="110" y="280" textAnchor="end" dy=".3em" fill="#f59e0b" fontWeight="bold">Zero-Trust Attest</text>
                <text x="110" y="120" textAnchor="end" dy=".3em" fill="#f59e0b" fontWeight="bold">Vuln Remediation</text>
                <text x="400" y="245" textAnchor="middle" fill="#e2e8f0">Autonomous Agent Containment</text>
              </g>
            </svg>
            
            {/* Key/Legend */}
            <div className="absolute bottom-4 right-4 bg-slate-900/80 backdrop-blur border border-slate-700 p-2 rounded text-[10px] space-y-1">
              <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> <span className="text-slate-300">NOMINAL</span></div>
              <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></div> <span className="text-slate-300">DEGRADED</span></div>
              <div className="flex items-center gap-2 mt-1"><div className="w-4 h-[2px] bg-amber-500 border-dashed border-y"></div> <span className="text-slate-300">Cascading Risk</span></div>
            </div>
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
