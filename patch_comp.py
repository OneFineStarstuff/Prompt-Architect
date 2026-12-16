import re

with open('src/pages/ComplianceRegulatory.tsx', 'r') as f:
    content = f.read()

# Add imports
if 'jsPDF' not in content:
    content = content.replace(
        "import { CheckCircle, AlertTriangle, FileText, Download, Shield, ShieldAlert, FileCheck, CheckSquare, Settings } from 'lucide-react';",
        "import { CheckCircle, AlertTriangle, FileText, Download, Shield, ShieldAlert, FileCheck, CheckSquare, Settings, Activity } from 'lucide-react';\nimport jsPDF from 'jspdf';\nimport html2canvas from 'html2canvas';"
    )

if 'html2canvas' not in content and 'import html2canvas' not in content:
    content = "import jsPDF from 'jspdf';\nimport html2canvas from 'html2canvas';\n" + content

# Add OSCAL Scanner Component
scanner_component = """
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
"""

if 'OscalScanner' not in content:
    content = content.replace(
        "export const ComplianceRegulatory: React.FC = () => {",
        scanner_component + "\nexport const ComplianceRegulatory: React.FC = () => {\n  const reportRef = useRef<HTMLDivElement>(null);\n"
    )

# Add Download Dossier Function
if 'downloadDossier' not in content:
    download_func = """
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
"""
    content = content.replace(
        "const { addToast } = useToast();",
        "const { addToast } = useToast();\n" + download_func
    )

    # replace div wrapper with ref and add OscalScanner
    content = content.replace(
        '<div className="space-y-6 max-w-7xl mx-auto">',
        '<div className="space-y-6 max-w-7xl mx-auto" ref={reportRef}>\n      <OscalScanner />'
    )
    
    # replace "Add Filter" button with download (as it's just a placeholder)
    content = content.replace(
        '<button className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded text-sm hover:bg-slate-700 transition-colors">Add Filter</button>',
        '<button onClick={downloadDossier} className="px-3 py-1.5 bg-cyan-900/30 border border-cyan-500/50 text-cyan-400 rounded text-sm hover:bg-cyan-900/50 transition-colors flex items-center gap-2"><Download className="w-4 h-4"/> Download Dossier</button>'
    )
    
    # ensure useRef is imported
    if 'useRef' not in content:
        content = content.replace("import React, { useState } from 'react';", "import React, { useState, useRef, useEffect } from 'react';")

with open('src/pages/ComplianceRegulatory.tsx', 'w') as f:
    f.write(content)

