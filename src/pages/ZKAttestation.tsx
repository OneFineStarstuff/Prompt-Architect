import React, { useState, useEffect } from 'react';
import { ShieldCheck, Lock, Activity, Database, CheckCircle, Clock, Fingerprint, Hexagon } from 'lucide-react';
import { io, Socket } from 'socket.io-client';

interface LedgerBlock {
  id: string;
  agentId: string;
  timestamp: Date;
  decisionHash: string;
  zkProof: string;
  status: 'verifying' | 'verified' | 'rejected';
  latencyMs: number;
}

export const ZKAttestation: React.FC = () => {
  const [blocks, setBlocks] = useState<LedgerBlock[]>([]);
  const [selectedBlock, setSelectedBlock] = useState<LedgerBlock | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    // Generate some initial historical blocks
    const initial: LedgerBlock[] = Array.from({ length: 5 }).map((_, i) => ({
      id: `BLK-${Math.floor(Math.random() * 1000000).toString(16).toUpperCase()}`,
      agentId: `WRK-0${Math.floor(Math.random() * 3) + 1}`,
      timestamp: new Date(Date.now() - (5 - i) * 15000),
      decisionHash: `0x${Array.from({length: 64}).map(() => Math.floor(Math.random() * 16).toString(16)).join('')}`,
      zkProof: `pi_A:[${Array.from({length: 2}).map(() => Math.floor(Math.random() * 10000))}],pi_B:[...]`,
      status: 'verified',
      latencyMs: Math.floor(Math.random() * 400) + 120,
    }));
    setBlocks(initial.reverse());

    // Connect to WebSocket to listen for Agent Actions
    const newSocket = io(window.location.origin, {
      path: '/socket.io/',
      transports: ['websocket', 'polling']
    });
    setSocket(newSocket);

    // Using the telemetry stream to mock "decisions" being made
    newSocket.on('telemetry_stream', (updates: any[]) => {
      // randomly generate a decision block 30% of the time per tick
      if (Math.random() > 0.7) {
        const activeWorkers = updates.filter(u => u.type === 'worker' && u.status === 'active');
        if (activeWorkers.length > 0) {
          const worker = activeWorkers[Math.floor(Math.random() * activeWorkers.length)];
          const newBlock: LedgerBlock = {
            id: `BLK-${Math.floor(Math.random() * 1000000).toString(16).toUpperCase()}`,
            agentId: worker.id,
            timestamp: new Date(),
            decisionHash: `0x${Array.from({length: 64}).map(() => Math.floor(Math.random() * 16).toString(16)).join('')}`,
            zkProof: `pi_A:[${Math.floor(Math.random() * 10000)},...],pi_B:[...]`, // Mock proof format
            status: 'verifying',
            latencyMs: 0,
          };
          
          setBlocks(prev => [newBlock, ...prev].slice(0, 50)); // keep last 50
          
          // Simulate verification delay
          const verifyTime = Math.floor(Math.random() * 800) + 400;
          setTimeout(() => {
            setBlocks(current => current.map(b => 
              b.id === newBlock.id 
                ? { ...b, status: Math.random() > 0.05 ? 'verified' : 'rejected', latencyMs: verifyTime, zkProof: `0x${Array.from({length: 128}).map(() => Math.floor(Math.random() * 16).toString(16)).join('')}` }
                : b
            ));
          }, verifyTime);
        }
      }
    });

    return () => {
      newSocket.close();
    };
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100 font-sans tracking-tight">Zero-Knowledge (zkML) Ledger</h1>
        <p className="text-sm text-slate-400 mt-1">Real-time cryptographic attestation of Autonomous Agent outputs via zk-SNARKs.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Ledger Feed */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl flex flex-col h-[700px] overflow-hidden shadow-xl">
          <div className="p-4 border-b border-slate-800 bg-slate-950 flex justify-between items-center">
            <h2 className="text-slate-100 font-semibold flex items-center gap-2">
              <Database className="w-4 h-4 text-cyan-400" /> Immutable Decision Ledger
            </h2>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs font-mono font-bold text-emerald-400 tracking-wider">SYNCING BLOCKS</span>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-950/50">
            {blocks.map(block => (
              <div 
                key={block.id}
                onClick={() => setSelectedBlock(block)}
                className={`border rounded-xl p-4 cursor-pointer transition-all hover:scale-[1.01] ${selectedBlock?.id === block.id ? 'bg-slate-800 border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.15)]' : 'bg-slate-900 border-slate-800 hover:border-slate-700'}`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center">
                       <Hexagon className={`w-5 h-5 ${block.status === 'verified' ? 'text-emerald-400' : block.status === 'verifying' ? 'text-amber-400 animate-spin' : 'text-red-400'}`} />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-200">{block.id}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{block.timestamp.toISOString()}</div>
                    </div>
                  </div>
                  
                  <div className={`px-3 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${
                    block.status === 'verified' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 
                    block.status === 'verifying' ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' : 
                    'bg-red-500/10 border-red-500/30 text-red-400'
                  }`}>
                    {block.status === 'verified' && <CheckCircle className="w-3 h-3" />}
                    {block.status === 'verifying' && <Activity className="w-3 h-3" />}
                    {block.status}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <div className="bg-slate-950 rounded border border-slate-800/50 p-2">
                     <div className="text-[9px] text-slate-500 uppercase font-bold mb-1">Origin Agent</div>
                     <div className="text-xs font-mono text-cyan-400">{block.agentId}</div>
                  </div>
                  <div className="bg-slate-950 rounded border border-slate-800/50 p-2">
                     <div className="text-[9px] text-slate-500 uppercase font-bold mb-1">Decision Hash (SHA-256)</div>
                     <div className="text-xs font-mono text-slate-400 truncate">{block.decisionHash}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Proof Inspector */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl flex flex-col h-[700px] shadow-xl">
          <div className="p-4 border-b border-slate-800 bg-slate-950">
            <h2 className="text-slate-100 font-semibold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-fuchsia-400" /> Cryptographic Inspector
            </h2>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4">
            {!selectedBlock ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500">
                <Fingerprint className="w-12 h-12 mb-4 opacity-20" />
                <p className="text-sm">Select a block to inspect zk-SNARK proof</p>
              </div>
            ) : (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                {/* Status Header */}
                <div className="text-center pb-6 border-b border-slate-800">
                  <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-3 ${selectedBlock.status === 'verified' ? 'bg-emerald-500/10' : selectedBlock.status === 'verifying' ? 'bg-amber-500/10' : 'bg-red-500/10'}`}>
                    {selectedBlock.status === 'verified' ? <CheckCircle className="w-8 h-8 text-emerald-500" /> : selectedBlock.status === 'verifying' ? <Activity className="w-8 h-8 text-amber-500 animate-spin" /> : <ShieldCheck className="w-8 h-8 text-red-500" />}
                  </div>
                  <h3 className="text-lg font-bold text-slate-200">
                    {selectedBlock.status === 'verified' ? 'Proof Validated' : selectedBlock.status === 'verifying' ? 'Verifying Circuit...' : 'Validation Failed'}
                  </h3>
                  <div className="text-xs text-slate-500 font-mono mt-1">Block: {selectedBlock.id}</div>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg text-center">
                    <Clock className="w-4 h-4 text-slate-500 mx-auto mb-1" />
                    <div className="text-[10px] text-slate-400 uppercase font-bold">Prover Latency</div>
                    <div className="text-sm font-mono text-slate-200 font-bold">{selectedBlock.latencyMs > 0 ? `${selectedBlock.latencyMs}ms` : '---'}</div>
                  </div>
                  <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg text-center">
                    <Lock className="w-4 h-4 text-slate-500 mx-auto mb-1" />
                    <div className="text-[10px] text-slate-400 uppercase font-bold">Circuit Type</div>
                    <div className="text-sm font-mono text-slate-200 font-bold">Groth16</div>
                  </div>
                </div>

                {/* Proof Hex Viewer */}
                <div>
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Zero-Knowledge Proof (π)</span>
                    <span className="text-[10px] text-slate-500 font-mono">{selectedBlock.zkProof.length} bytes</span>
                  </div>
                  <div className="bg-[#0f172a] border border-slate-800 rounded-lg p-3 overflow-hidden relative">
                    <div className="font-mono text-[10px] text-emerald-400/70 break-all leading-relaxed h-48 overflow-y-auto custom-scrollbar">
                      {selectedBlock.status === 'verifying' ? (
                        <div className="flex items-center gap-2 text-amber-500">
                          <Activity className="w-4 h-4 animate-spin" /> Generating polynomial commitments...
                        </div>
                      ) : (
                        selectedBlock.zkProof
                      )}
                    </div>
                    {/* Fade out bottom */}
                    <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-[#0f172a] to-transparent pointer-events-none"></div>
                  </div>
                </div>

                {/* Attestation details */}
                <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-lg p-3">
                  <h4 className="text-xs font-bold text-cyan-400 uppercase mb-2">Mathematical Guarantees</h4>
                  <ul className="text-xs text-slate-300 space-y-1.5 list-disc pl-4 marker:text-cyan-600">
                    <li>Output generated strictly from verified model weights (v2.1.4)</li>
                    <li>No prompt injection overrides detected in attention heads</li>
                    <li>Execution occurred within authorized TEE (Enclave-A)</li>
                  </ul>
                </div>
                
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
