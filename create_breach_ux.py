import os

os.makedirs('src/components/ui', exist_ok=True)

with open('src/components/ui/ContainmentBreachModal.tsx', 'w') as f:
    f.write("""import React, { useState, useEffect } from 'react';
import { AlertTriangle, Fingerprint, Lock, ShieldAlert, Terminal, XOctagon } from 'lucide-react';

export const ContainmentBreachModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [signatureStatus, setSignatureStatus] = useState<'idle' | 'signing' | 'verified' | 'executed'>('idle');
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    if (signatureStatus === 'signing') {
      const sequence = [
        "[WORM_LEDGER] Initiating emergency cryptographic anchor...",
        "[WEB_CRYPTO] Awaiting FIPS 204 ML-DSA hardware signature...",
        "[AUTH] Verifying Executive clearance level (Level 5 required)...",
        "[AUTH] Signature accepted. Key ID: 0x8F92A...",
        "[WORM_LEDGER] Payload anchored to Merkle-DAG. Hash: 3b9c8f...",
        "[CONTAINMENT] Executing Directive 42 (Air-Gap Severance)..."
      ];
      
      let i = 0;
      const interval = setInterval(() => {
        if (i < sequence.length) {
          setLogs(prev => [...prev, sequence[i]]);
          i++;
        } else {
          clearInterval(interval);
          setSignatureStatus('executed');
        }
      }, 600);
      return () => clearInterval(interval);
    }
  }, [signatureStatus]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-red-950/90 backdrop-blur-md">
      <div className="bg-slate-950 border-2 border-red-600 rounded-2xl w-full max-w-4xl shadow-[0_0_100px_rgba(220,38,38,0.4)] overflow-hidden">
        
        {/* Header */}
        <div className="bg-red-600 p-6 flex items-center gap-4 text-white animate-pulse">
          <AlertTriangle className="w-12 h-12" />
          <div>
            <h1 className="text-3xl font-bold uppercase tracking-widest">Tier 1 Containment Breach</h1>
            <p className="text-red-100 font-mono">CRITICAL: S_sys > 0.950 | C-SRI Anomaly Detected in Domain 08</p>
          </div>
        </div>

        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Status & Context */}
          <div className="space-y-6">
            <div>
              <h3 className="text-slate-400 text-sm uppercase tracking-widest font-bold mb-2">Affected Domains</h3>
              <div className="flex items-center gap-3 bg-red-950/50 border border-red-900 p-3 rounded">
                <XOctagon className="w-5 h-5 text-red-500" />
                <span className="text-red-400 font-mono text-sm">08_Autonomous_Agent_Containment</span>
              </div>
            </div>
            
            <div>
              <h3 className="text-slate-400 text-sm uppercase tracking-widest font-bold mb-2">Recommended Supervisory Action</h3>
              <div className="bg-slate-900 border border-slate-800 p-4 rounded text-sm text-slate-300">
                <p className="mb-2"><strong className="text-white">Directive 42:</strong> Immediate severance of global EAIP mesh air-gaps.</p>
                <p>This action will isolate all regional G-SIFI clusters and force a fallback to BASELINE local-only inference.</p>
              </div>
            </div>

            {/* Auth Action */}
            <div className="pt-4 border-t border-slate-800">
              {signatureStatus === 'idle' && (
                <button 
                  onClick={() => setSignatureStatus('signing')}
                  className="w-full flex items-center justify-center gap-3 bg-red-600 hover:bg-red-500 text-white p-4 rounded-lg font-bold uppercase tracking-widest transition-colors shadow-[0_0_20px_rgba(220,38,38,0.3)]"
                >
                  <Fingerprint className="w-6 h-6" />
                  Authorize Hardware Kill-Switch
                </button>
              )}
              {signatureStatus === 'signing' && (
                <div className="w-full flex items-center justify-center gap-3 bg-slate-800 border border-slate-700 text-slate-300 p-4 rounded-lg font-mono text-sm">
                  <Lock className="w-5 h-5 animate-pulse text-amber-500" />
                  Awaiting Web Crypto Signature...
                </div>
              )}
              {signatureStatus === 'executed' && (
                <div className="w-full flex items-center justify-center gap-3 bg-emerald-900/50 border border-emerald-500 text-emerald-400 p-4 rounded-lg font-bold uppercase tracking-widest">
                  <ShieldAlert className="w-6 h-6" />
                  Containment Secured
                </div>
              )}
            </div>
          </div>

          {/* Terminal / WORM Logger */}
          <div className="bg-black border border-slate-800 rounded-lg p-4 font-mono text-xs text-emerald-500 flex flex-col h-full min-h-[300px]">
            <div className="flex items-center gap-2 mb-4 text-slate-500 border-b border-slate-800 pb-2">
              <Terminal className="w-4 h-4" />
              <span>pqc_worm_logger.py (AWS S3 Object Lock)</span>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2">
              {logs.map((log, i) => (
                <div key={i} className={log.includes('CRITICAL') ? 'text-red-500' : 'text-slate-300'}>
                  <span className="text-slate-600">[{new Date().toISOString().split('T')[1].slice(0,11)}]</span> {log}
                </div>
              ))}
              {signatureStatus === 'signing' && (
                <div className="animate-pulse">_</div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        {signatureStatus === 'executed' && (
          <div className="bg-slate-900 p-4 border-t border-slate-800 flex justify-end">
            <button 
              onClick={onClose}
              className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold rounded transition-colors"
            >
              Close Post-Mortem
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
""")

print("Successfully created ContainmentBreachModal.tsx")
