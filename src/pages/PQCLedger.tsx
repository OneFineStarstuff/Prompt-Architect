import React, { useState } from 'react';
import { StatusBadge } from '../components/ui/StatusBadge';
import { 
  Key, Link, Server, RefreshCw, Activity, ShieldCheck, Download, 
  Terminal, Database, Lock, CheckCircle2, ChevronRight, HardDrive, Cpu, AlertTriangle 
} from 'lucide-react';
import { useToast } from '../components/ui/Toast';
import { exportPQCLedgerWORMReportPDF } from '../utils/reportExporter';
import PqcWormLoggerModule from '../components/PqcWormLoggerModule';
import { ChainOfCustodyDAGCard } from '../components/ui/ChainOfCustodyDAGCard';
import { MaterialChangeTracker } from '../components/ui/MaterialChangeTracker';
import { PQCSpecificationPanel } from '../components/common/PQCSpecificationPanel';

export const PQCLedger: React.FC = () => {
  const [isRotating, setIsRotating] = useState(false);
  const [rotationLogs, setRotationLogs] = useState<string[]>([]);
  const { addToast } = useToast();

  const simulateRotation = () => {
    setIsRotating(true);
    setRotationLogs(["Initiating Key Rotation Ceremony..."]);
    
    const sequence = [
      "Generating new ML-KEM-1024 encapsulation keys (FIPS 203)...",
      "Generating new ML-DSA-87 signing keys (FIPS 204)...",
      "Verifying lattice security parameters against NIST Level 5...",
      "Anchoring public keys to AWS S3 Object Lock WORM ledger...",
      "Revoking epoch 14 keys via Merkle leaf nullifier...",
      "Rotation Complete. Epoch 15 advanced."
    ];

    let i = 0;
    const interval = setInterval(() => {
      if (i < sequence.length) {
        setRotationLogs(prev => [...prev, sequence[i]]);
        i++;
      } else {
        clearInterval(interval);
        setIsRotating(false);
        addToast("Cryptographic Keys Rotated Successfully to Epoch 15", "success");
      }
    }, 700);
  };

  const handleExportDossier = () => {
    try {
      exportPQCLedgerWORMReportPDF(2847392, !isRotating ? 'KID-ML87-0095' : 'KID-ML87-0096');
      addToast("Exported Cryptographically Signed PQC WORM Dossier (PDF).", "success");
    } catch (err) {
      console.error(err);
      addToast("Failed to generate PDF Dossier.", "error");
    }
  };

  const rows = [
    { a: 'ML-DSA-87', std: 'NIST FIPS 204', s: isRotating ? 'ROTATING' : 'CURRENT', l: (!isRotating) ? new Date().toISOString().split('T')[0] : '2026-06-14', n: '2026-12-14', kid: (!isRotating) ? 'KID-ML87-0095' : 'KID-ML87-0096', cat: 'Category 5 (AES-256)' },
    { a: 'ML-KEM-1024', std: 'NIST FIPS 203', s: isRotating ? 'ROTATING' : 'CURRENT', l: (!isRotating) ? new Date().toISOString().split('T')[0] : '2026-06-14', n: '2026-12-14', kid: 'KID-KEM-1024-0081', cat: 'Category 5 (AES-256)' },
    { a: 'Falcon-1024', std: 'NIST FIPS 206', s: 'CURRENT', l: '2026-09-01', n: '2026-12-01', kid: 'KID-F1024-0032', cat: 'Category 5 (Lattice)' },
    { a: 'SLH-DSA', std: 'NIST FIPS 205', s: 'CURRENT', l: '2026-09-10', n: '2026-12-10', kid: 'KID-SLH-0018', cat: 'Stateless Hash' },
    { a: 'LMS / XMSS', std: 'NIST SP 800-208', s: 'CURRENT', l: '2026-01-01', n: '2030-01-01', kid: 'KID-LMS-ROOT-001', cat: 'Stateful Root' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100 font-sans tracking-tight flex items-center gap-2.5">
            <Key className="w-6 h-6 text-cyan-400" /> Post-Quantum Ledger &amp; WORM Immutability
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            NIST FIPS 203/204/205 post-quantum standards, AWS S3 Object Lock WORM commitments, and Merkle-DAG chain-of-custody.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleExportDossier}
            className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-cyan-950/50 transition-all"
          >
            <Download className="w-4 h-4" /> Export PQC WORM Dossier (PDF)
          </button>
        </div>
      </div>

      {/* Daemon Status & S3 Object Lock WORM Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* pqc_worm_logger.py Monitoring */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-emerald-400" /> pqc_worm_logger.py Daemon
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950/80 text-emerald-400 border border-emerald-800 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> RUNNING
              </span>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between font-mono"><span className="text-slate-500">PID:</span> <span className="text-slate-300">4912 (Daemonized)</span></div>
              <div className="flex justify-between font-mono"><span className="text-slate-500">Digest Engine:</span> <span className="text-cyan-400">SHA-384 + ML-DSA-87</span></div>
              <div className="flex justify-between font-mono"><span className="text-slate-500">Throughput:</span> <span className="text-slate-200">142.4 events/sec</span></div>
              <div className="flex justify-between font-mono"><span className="text-slate-500">Memory RSS:</span> <span className="text-slate-200">48.2 MB</span></div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Last Commit:</span>
            <span className="font-mono text-cyan-400 text-[10px]">0x3a91...f042 (8s ago)</span>
          </div>
        </div>

        {/* AWS S3 Object Lock WORM Commitments */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
                <HardDrive className="w-4 h-4 text-cyan-400" /> AWS S3 Object Lock WORM
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-950/80 text-cyan-400 border border-cyan-800">
                COMPLIANCE MODE
              </span>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between font-mono"><span className="text-slate-500">Retention Horizon:</span> <span className="text-slate-200">3,650 Days (10 Years)</span></div>
              <div className="flex justify-between font-mono"><span className="text-slate-500">Legal Hold:</span> <span className="text-emerald-400 font-bold">ACTIVE (SEC 17a-4)</span></div>
              <div className="flex justify-between font-mono"><span className="text-slate-500">KMS Key Vault:</span> <span className="text-slate-300">AWS GovCloud (FIPS 140-3)</span></div>
              <div className="flex justify-between font-mono"><span className="text-slate-500">Root Tampering:</span> <span className="text-emerald-400 font-bold">IMPOSSIBLE (Hardware WORM)</span></div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 truncate">
            Bucket: <code className="text-slate-300 font-mono text-[10px]">arn:aws:s3:::omni-sentinel-vault</code>
          </div>
        </div>

        {/* Merkle-DAG Integrity Summary */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
                <Link className="w-4 h-4 text-emerald-400" /> Chain Continuity
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950/80 text-emerald-400 border border-emerald-800 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> 100% VERIFIED
              </span>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between font-mono"><span className="text-slate-500">Total Entries (24h):</span> <span className="text-slate-200 font-bold">2,847,392</span></div>
              <div className="flex justify-between font-mono"><span className="text-slate-500">Merkle Root:</span> <span className="text-cyan-400 font-mono text-[10px]">0x7b4a...c09f</span></div>
              <div className="flex justify-between font-mono"><span className="text-slate-500">Leaf Nullifier:</span> <span className="text-slate-300">N=0 (Zero Collision)</span></div>
              <div className="flex justify-between font-mono"><span className="text-slate-500">Auditor Status:</span> <span className="text-emerald-400 font-bold">UNBROKEN GENESIS</span></div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800 text-[10px] text-slate-500 font-mono flex justify-between items-center">
            <span>Last audit verification:</span>
            <span className="text-slate-400">2026-09-19T20:45Z</span>
          </div>
        </div>
      </div>

      {/* PQC Key Rotation Table & Ceremony */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Key className="w-5 h-5 text-cyan-400" />
            <div>
              <h2 className="font-semibold text-slate-100 text-sm">Post-Quantum Key Schedule &amp; Standards Alignment</h2>
              <p className="text-[11px] text-slate-400">Enforcing NIST FIPS 203, 204, 205 and stateful hash-based signatures</p>
            </div>
          </div>
          <button 
            onClick={simulateRotation}
            disabled={isRotating}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-bold rounded uppercase tracking-wider transition-all ${
              isRotating ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 
              'bg-cyan-900/50 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-800/50 shadow-sm'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRotating ? 'animate-spin' : ''}`} />
            {isRotating ? 'Executing Ceremony...' : 'Trigger Key Rotation Ceremony'}
          </button>
        </div>

        {rotationLogs.length > 0 && (
          <div className="p-3 bg-slate-950/80 border-b border-slate-800 font-mono text-xs text-cyan-300 space-y-1">
            {rotationLogs.map((log, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="text-slate-600">&gt;</span> {log}
              </div>
            ))}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-900/70 border-b border-slate-800 text-xs uppercase font-bold text-slate-500">
              <tr>
                <th className="px-6 py-3">Algorithm</th>
                <th className="px-6 py-3">Standard</th>
                <th className="px-6 py-3">Security Category</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Last Rotated</th>
                <th className="px-6 py-3">Next Rotation</th>
                <th className="px-6 py-3">Active Key ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {rows.map(row => (
                <tr key={row.a} className="hover:bg-slate-800/20">
                  <td className="px-6 py-3 font-semibold text-slate-200">{row.a}</td>
                  <td className="px-6 py-3 font-mono text-xs text-slate-300">{row.std}</td>
                  <td className="px-6 py-3 text-xs text-slate-400">{row.cat}</td>
                  <td className="px-6 py-3">
                    {row.s === 'ROTATING' ? (
                      <div className="flex items-center gap-2 text-[10px] uppercase font-bold px-2 py-0.5 rounded border bg-amber-500/20 text-amber-400 border-amber-500/30 w-max">
                        <Activity className="w-3 h-3 animate-pulse" /> ROTATING...
                      </div>
                    ) : (
                      <StatusBadge status={row.s} size="sm" />
                    )}
                  </td>
                  <td className="px-6 py-3 font-mono text-xs">{row.l}</td>
                  <td className="px-6 py-3 font-mono text-xs text-cyan-400">{row.n}</td>
                  <td className="px-6 py-3 font-mono text-xs text-slate-500">{row.kid}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* High-Assurance Chain-of-Custody Merkle-DAG Visualization Card */}
      <ChainOfCustodyDAGCard />

      {/* Material Change Tracker & PQC Audit Ledger */}
      <MaterialChangeTracker />

      {/* Live PQC WORM Event Logger Component */}
      <PqcWormLoggerModule />

      {/* PQC Reference Specification, Byte Budgets, CBOM & OSCAL v1.2.3 Mappings */}
      <PQCSpecificationPanel />
    </div>
  );
};
