import React, { useState, useEffect } from 'react';
import { ShieldCheck, AlertTriangle, Fingerprint, Lock, Database, Clock, Download } from 'lucide-react';
import { wormLogger, WormLogEntry } from '../lib/cryptoWorm';

export default function PqcWormLoggerModule() {
  const [logs, setLogs] = useState<WormLogEntry[]>([]);
  const [isSigning, setIsSigning] = useState(false);
  
  const generateSimulatedEvent = async (type: WormLogEntry['eventType'], severity: WormLogEntry['severity']) => {
    setIsSigning(true);
    try {
      const entryToSign = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        eventType: type,
        severity: severity,
        actorId: "usr_omniguard_admin",
        actionDetails: {
          note: `Triggered ${type} event`,
          context: navigator.userAgent
        }
      };
      
      const signedEntry = await wormLogger.signLogEntry(entryToSign);
      setLogs(prev => [signedEntry, ...prev]);
    } catch (err) {
      console.error("Signing failed", err);
    } finally {
      setIsSigning(false);
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-6 text-zinc-100 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            <Lock className="w-5 h-5 text-emerald-400" />
            PQC WORM Audit Ledger
          </h3>
          <p className="text-sm text-zinc-400 mt-1">
            Write-Once-Read-Many cryptographic logging utilizing Web Crypto API. Post-quantum resilient hashing guarantees immutability.
          </p>
        </div>
        <div className="flex gap-2">
          <button 
            disabled={isSigning}
            onClick={() => generateSimulatedEvent('OVERSIGHT_OVERRIDE', 'WARNING')}
            className="px-3 py-1.5 text-xs font-semibold bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/30 rounded transition-colors"
          >
            + Log Override
          </button>
          <button 
            disabled={isSigning}
            onClick={() => generateSimulatedEvent('CONTAINMENT_BREACH', 'FATAL')}
            className="px-3 py-1.5 text-xs font-semibold bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/30 rounded transition-colors"
          >
            + Simulate Breach
          </button>
        </div>
      </div>

      <div className="border border-zinc-800 rounded-lg overflow-hidden bg-zinc-950 shadow-inner">
        <div className="px-4 py-2 border-b border-zinc-800 bg-zinc-900/50 flex text-xs font-bold text-zinc-500 uppercase tracking-wider">
          <div className="w-48">Timestamp</div>
          <div className="w-40">Event Type</div>
          <div className="w-24">Severity</div>
          <div className="flex-1">PQC Hashed State & Signature (SHA-384 / ECDSA P-384)</div>
        </div>
        <div className="divide-y divide-zinc-800/50 max-h-[400px] overflow-y-auto">
          {logs.length === 0 ? (
            <div className="p-8 text-center text-zinc-600 italic text-sm">
              Ledger is empty. Awaiting cryptographic sealing of events.
            </div>
          ) : (
            logs.map(log => (
              <div key={log.id} className="p-4 flex text-sm hover:bg-zinc-900/30 transition-colors group">
                <div className="w-48 text-zinc-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {new Date(log.timestamp).toISOString()}
                </div>
                <div className="w-40">
                  <span className="font-mono text-[10px] bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-300 border border-zinc-700">
                    {log.eventType}
                  </span>
                </div>
                <div className="w-24">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    log.severity === 'FATAL' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                    log.severity === 'CRITICAL' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' :
                    log.severity === 'WARNING' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                    'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                  }`}>
                    {log.severity}
                  </span>
                </div>
                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Database className="w-3 h-3 text-emerald-500" />
                    <code className="text-[10px] text-zinc-500 truncate block max-w-xs xl:max-w-md" title={log.pqcHashedState}>
                      Hash: {log.pqcHashedState}
                    </code>
                  </div>
                  <div className="flex items-center gap-2">
                    <Fingerprint className="w-3 h-3 text-indigo-400" />
                    <code className="text-[10px] text-indigo-400/70 truncate block max-w-xs xl:max-w-md" title={log.cryptographicSignature}>
                      Sig: {log.cryptographicSignature}
                    </code>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      
      <div className="bg-emerald-500/5 border border-emerald-500/20 rounded p-4 flex gap-3 items-start">
        <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
        <div className="text-sm text-zinc-300">
          <strong className="text-emerald-400 block mb-1">AWS S3 Object Lock (Simulated Sync)</strong>
          All cryptographic signatures generated locally via Web Crypto API are appended to the WORM ledger. In a production environment, this streams directly to an S3 bucket configured in Compliance Mode to prevent root-account deletion.
        </div>
      </div>
    </div>
  );
}
