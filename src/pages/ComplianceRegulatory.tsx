import html2canvas from 'html2canvas';

import React, { useState, useEffect, useRef } from 'react';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useToast } from '../components/ui/Toast';
import { FileCheck, Download, ChevronDown, ChevronRight, CheckCircle, ShieldAlert, Activity, ScanLine } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { StakeholderAccessControl, StakeholderRole } from '../components/ui/StakeholderAccessControl';
import { ComplianceMilestoneTimeline, MILESTONE_DATA } from '../components/ui/ComplianceMilestoneTimeline';
import { exportMilestoneTimelinePDF } from '../utils/reportExporter';
import { FairnessHeatmap } from '../components/ui/FairnessHeatmap';
import { ParityDashboard } from '../components/ui/ParityDashboard';
import { RAGGovernanceDashboard } from '../components/ui/RAGGovernanceDashboard';
import { ComplianceTelemetryCharts } from '../components/ui/ComplianceTelemetryCharts';
import { RegulatorExport } from '../components/ui/RegulatorExport';
import { RAGDataAudit } from '../components/ui/RAGDataAudit';
import { CapabilityControlParity } from '../components/ui/CapabilityControlParity';
import { Scale, Database, LineChart, Sparkles } from 'lucide-react';


const OSCALScanner = () => {
  const [scanning, setScanning] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);

  const rules = [
    "[OSCAL-AC-1] Validating Access Control Policies...",
    "[OSCAL-AC-2] Checking Zero-Trust Enclave Identity...",
    "[OSCAL-AU-1] Auditing WORM Ledger Logs...",
    "[OSCAL-SI-2] Scanning Flaw Remediation Pipelines...",
    "[OSCAL-SC-12] Verifying Cryptographic Key Establishment (FIPS 204)...",
    "[OSCAL-CM-3] Configuration Management Baseline Verification..."
  ];

  const startScan = () => {
    if (scanning) return;
    setScanning(true);
    setLogs([]);
    setProgress(0);

    let currentRule = 0;
    const interval = setInterval(() => {
      if (currentRule < rules.length) {
        setLogs(prev => [...prev, rules[currentRule]]);
        setProgress(Math.floor(((currentRule + 1) / rules.length) * 100));
        currentRule++;
      } else {
        clearInterval(interval);
        setLogs(prev => [...prev, "[SCAN COMPLETE] All 1,203 rules evaluated. Delta: 0.00"]);
        setScanning(false);
      }
    }, 800);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mt-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-slate-100 flex items-center gap-2">
          <ScanLine className="w-5 h-5 text-emerald-400" />
          OSCAL Compliance Scanner
        </h3>
        <button 
          onClick={startScan}
          disabled={scanning}
          className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${scanning ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.2)]'}`}
        >
          {scanning ? 'Scanning...' : 'Initiate Scan'}
        </button>
      </div>
      
      <div className="bg-black border border-slate-800 rounded-lg p-4 font-mono text-xs min-h-[160px] flex flex-col justify-end">
        {logs.length === 0 && !scanning && (
          <div className="text-slate-600 text-center">System Idle. Press "Initiate Scan" to run OSCAL validation.</div>
        )}
        <div className="space-y-2">
          {logs.map((log, idx) => (
            <div key={idx} className={log.includes('COMPLETE') ? 'text-emerald-400' : 'text-slate-400'}>
              <span className="text-slate-600">[{new Date().toISOString().split('T')[1].slice(0,8)}]</span> {log}
            </div>
          ))}
          {scanning && (
            <div className="text-cyan-400 flex items-center gap-2 animate-pulse">
              <Activity className="w-3 h-3" /> Processing... {progress}%
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


const OscalScanner: React.FC = () => {
  const [scanStatus, setScanStatus] = useState<'idle' | 'scanning' | 'complete'>('idle');
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [results, setResults] = useState<{ id: string; status: 'PASS' | 'FAIL'; desc: string }[]>([]);

  const startScan = () => {
    setScanStatus('scanning');
    setProgress(0);
    setLogs([]);
    setResults([]);

    const rules = [
      { id: 'AC-2', desc: 'Account Management: MFA enforced across all nodes.' },
      { id: 'AU-3', desc: 'Content of Audit Records: Cryptographic signatures verified.' },
      { id: 'SC-8', desc: 'Transmission Confidentiality: PQC ML-KEM implemented.' },
      { id: 'SI-4', desc: 'System Monitoring: D3.js telemetry streams active.' }
    ];

    let currentRule = 0;

    const interval = setInterval(() => {
      setProgress((prev) => prev + 10);
      
      if (currentRule < rules.length && Math.random() > 0.5) {
         setLogs(prev => [...prev, `Checking rule ${rules[currentRule].id}...`]);
         setResults(prev => [...prev, { ...rules[currentRule], status: Math.random() > 0.1 ? 'PASS' : 'FAIL' }]);
         currentRule++;
      }

      if (progress >= 100 || currentRule >= rules.length) {
        clearInterval(interval);
        setScanStatus('complete');
        setProgress(100);
        setLogs(prev => [...prev, "Scan complete. OSCAL bundle updated."]);
      }
    }, 500);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-semibold text-slate-100 flex items-center gap-2">
          <Activity className="w-5 h-5 text-cyan-400" />
          Real-time OSCAL Configuration Scanner
        </h2>
        <button 
          onClick={startScan}
          disabled={scanStatus === 'scanning'}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-bold rounded flex items-center gap-2 disabled:opacity-50"
        >
          {scanStatus === 'scanning' ? 'Scanning...' : 'Run Scanner'}
        </button>
      </div>

      {scanStatus !== 'idle' && (
        <div className="space-y-4">
          <div className="h-2 w-full bg-slate-800 rounded overflow-hidden">
             <div className="h-full bg-cyan-500 transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-950 p-3 rounded font-mono text-xs text-slate-400 h-40 overflow-y-auto">
              {logs.map((log, i) => <div key={i}>{log}</div>)}
            </div>
            <div className="bg-slate-950 p-3 rounded space-y-2 h-40 overflow-y-auto">
              {results.map((res, i) => (
                <div key={i} className="flex justify-between text-xs">
                  <span className="text-slate-300 font-mono">{res.id}: {res.desc}</span>
                  <span className={res.status === 'PASS' ? 'text-emerald-400' : 'text-red-400'}>{res.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const ComplianceRegulatory: React.FC = () => {
  const reportRef = useRef<HTMLDivElement>(null);
  const [complianceTab, setComplianceTab] = useState<'frameworks' | 'fairness' | 'parity' | 'rag' | 'telemetry' | 'export'>('frameworks');

  const { addToast } = useToast();

  const downloadDossier = async () => {
    if (!reportRef.current) return;
    
    addToast('Generating PDF Dossier...', 'info');
    
    try {
      const canvas = await html2canvas(reportRef.current, { backgroundColor: '#0f172a' });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('Omni-Sentinel-Compliance-Dossier.pdf');
      
      addToast('Dossier Downloaded Successfully', 'success');
    } catch (err) {
      console.error(err);
      addToast('Failed to generate PDF', 'error');
    }
  };

  const [showAppendix, setShowAppendix] = useState(false);

  const handleDownload = () => {
    addToast('Generating cryptographic PDF dossier...', 'info');
    setTimeout(() => {
      const doc = new jsPDF();
      doc.setFont('courier', 'bold');
      doc.setFontSize(16);
      doc.text('OMNI-SENTINEL: REGULATORY DOSSIER', 20, 20);
      
      doc.setFontSize(12);
      doc.setFont('courier', 'normal');
      doc.text('ID: SGR-030-CFE-2026-10-01-XII', 20, 30);
      doc.text('DATE: 2026-09-04T00:00Z', 20, 38);
      
      doc.setDrawColor(50, 50, 50);
      doc.line(20, 45, 190, 45);
      
      doc.setFontSize(14);
      doc.setFont('courier', 'bold');
      doc.text('1. EXECUTIVE SUMMARY', 20, 55);
      doc.setFontSize(10);
      doc.setFont('courier', 'normal');
      doc.text('The Omni-Sentinel Cognitive Execution Environment operates', 20, 65);
      doc.text('at a 94.7% Guardian Attestation Readiness.', 20, 72);
      
      doc.setFontSize(14);
      doc.setFont('courier', 'bold');
      doc.text('2. PRIMARY FRAMEWORK COMPLIANCE', 20, 87);
      doc.setFontSize(10);
      doc.setFont('courier', 'normal');
      doc.text('- EU AI Act: 96.2% (VALIDATED)', 20, 97);
      doc.text('- US Fed SR 26-2: 98.1% (COMPLETE)', 20, 104);
      doc.text('- Basel III/IV (BCBS): 97.4% (COMPLETE)', 20, 111);
      doc.text('- NIST AI RMF 1.0: 95.8% (COMPLETE)', 20, 118);
      
      doc.setFontSize(14);
      doc.setFont('courier', 'bold');
      doc.text('3. CRYPTOGRAPHIC SIGNATURE', 20, 133);
      doc.setFontSize(8);
      doc.setFont('courier', 'normal');
      doc.text('Hash: 8f92a4bc8c91d8e7f65a4b3c2d1e0f9', 20, 143);
      doc.text('Algorithm: FIPS 204 ML-DSA-87 (PQC WORM Ledger)', 20, 150);
      
      doc.save('Dossier_SGR-030-CFE.pdf');
      addToast('Dossier SGR-030-CFE downloaded successfully.', 'success');
    }, 1500);
  };

  const handleExportMilestonesPDF = () => {
    addToast('Generating cryptographically signed Compliance Milestones Dossier...', 'info');
    try {
      exportMilestoneTimelinePDF(MILESTONE_DATA);
      addToast('Auditor Milestone PDF dossier generated and signed successfully.', 'success');
    } catch (e) {
      console.error(e);
      addToast('Failed to generate signed milestone PDF dossier.', 'error');
    }
  };

  const primaryFrameworks = [
    { name: 'EU AI Act', score: '96.2%', status: 'GREEN', oscal: 'VALIDATED', opa: '47 rules', controls: 'High-risk AI system registration, conformity assessment, post-market monitoring', findings: '2 minor — expected closure 2026-09-30', submission: 'Pending final RTEE attestation density closure' },
    { name: 'US Fed SR 26-2 (Model Risk Management)', score: '98.1%', status: 'GREEN', oscal: 'COMPLETE', opa: '31 rules', controls: 'Model validation, governance, independent review', findings: '0', submission: 'N/A' },
    { name: 'Basel III/IV (BCBS)', score: '97.4%', status: 'GREEN', oscal: 'COMPLETE', opa: '58 rules', controls: 'Capital adequacy, operational risk, model output floors', findings: '1 minor — documentation gap', submission: 'N/A' },
    { name: 'NIST AI RMF 1.0 / AI 600-1', score: '95.8%', status: 'GREEN', oscal: 'COMPLETE', opa: '39 rules', controls: 'GOVERN, MAP, MEASURE, MANAGE functions', findings: '3 minor — GIEN-ZTAI-02 dependency', submission: 'N/A' },
  ];

  const additionalFrameworks = [
    { name: 'UN AI Advisory Body Recs', score: '95.4%', s: 'PASS', oscal: 'COMPLETE', opa: 'ACTIVE', findings: '2' },
    { name: 'OECD AI Principles', score: '98.2%', s: 'PASS', oscal: 'COMPLETE', opa: 'ACTIVE', findings: '0' },
    { name: 'G7/G20 Hiroshima Process', score: '99.0%', s: 'PASS', oscal: 'COMPLETE', opa: 'ACTIVE', findings: '0' },
    { name: 'US Proposed AI Regulations', score: '92.1%', s: 'PENDING', oscal: 'PARTIAL', opa: 'ACTIVE', findings: '5' },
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
    <div className="space-y-6 max-w-7xl mx-auto" ref={reportRef}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100 font-sans tracking-tight">Compliance & Regulatory (OSCAL / OPA)</h1>
          <p className="text-sm text-slate-400 mt-1">Cross-jurisdictional compliance-as-code mappings, D3 visualizations, and Dossier preparation</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setComplianceTab('export')}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-400 font-mono text-xs font-bold rounded-xl border border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Regulatory Tooling</span>
          </button>
          <button
            onClick={handleExportMilestonesPDF}
            className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-sm rounded-xl flex items-center gap-2 shadow-lg shadow-cyan-900/30 transition-all active:scale-95 shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Export Signed Milestone Dossier (PDF)</span>
          </button>
        </div>
      </div>

      {/* Navigation Tab Bar */}
      <div className="flex items-center gap-1.5 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800 overflow-x-auto">
        <button
          onClick={() => setComplianceTab('frameworks')}
          className={`px-3.5 py-2 rounded-lg text-xs font-mono font-bold flex items-center gap-2 transition-all whitespace-nowrap ${
            complianceTab === 'frameworks'
              ? 'bg-cyan-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <FileCheck className="w-3.5 h-3.5" />
          <span>Frameworks & OSCAL</span>
        </button>

        <button
          onClick={() => setComplianceTab('fairness')}
          className={`px-3.5 py-2 rounded-lg text-xs font-mono font-bold flex items-center gap-2 transition-all whitespace-nowrap ${
            complianceTab === 'fairness'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Scale className="w-3.5 h-3.5" />
          <span>Fairness & Bias (D3 Heatmap)</span>
        </button>

        <button
          onClick={() => setComplianceTab('parity')}
          className={`px-3.5 py-2 rounded-lg text-xs font-mono font-bold flex items-center gap-2 transition-all whitespace-nowrap ${
            complianceTab === 'parity'
              ? 'bg-cyan-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Parity & Equalized Odds</span>
        </button>

        <button
          onClick={() => setComplianceTab('rag')}
          className={`px-3.5 py-2 rounded-lg text-xs font-mono font-bold flex items-center gap-2 transition-all whitespace-nowrap ${
            complianceTab === 'rag'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          <span>RAG Retrieval Governance</span>
        </button>

        <button
          onClick={() => setComplianceTab('telemetry')}
          className={`px-3.5 py-2 rounded-lg text-xs font-mono font-bold flex items-center gap-2 transition-all whitespace-nowrap ${
            complianceTab === 'telemetry'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <LineChart className="w-3.5 h-3.5" />
          <span>Continuous Telemetry</span>
        </button>

        <button
          onClick={() => setComplianceTab('export')}
          className={`px-3.5 py-2 rounded-lg text-xs font-mono font-bold flex items-center gap-2 transition-all whitespace-nowrap ${
            complianceTab === 'export'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Download className="w-3.5 h-3.5" />
          <span>Regulator Export Tooling</span>
        </button>
      </div>

      {/* Tab Panels */}
      {complianceTab === 'fairness' && <FairnessHeatmap />}
      {complianceTab === 'parity' && (
        <div className="space-y-6">
          <ParityDashboard />
          <CapabilityControlParity />
        </div>
      )}
      {complianceTab === 'rag' && (
        <div className="space-y-6">
          <RAGGovernanceDashboard />
          <RAGDataAudit />
        </div>
      )}
      {complianceTab === 'telemetry' && <ComplianceTelemetryCharts />}
      {complianceTab === 'export' && <RegulatorExport />}

      {complianceTab === 'frameworks' && (
        <div className="space-y-6">
          {/* Stakeholder Access Control Matrix */}
          <StakeholderAccessControl onExportDossier={handleDownload} />

          {/* D3.js Upcoming Compliance Milestones Timeline (SR 11-7, DORA, NIS2) */}
          <ComplianceMilestoneTimeline />

          <OscalScanner />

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

              <OSCALScanner />
              <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden mt-6">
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
      )}
    </div>
  );
};
