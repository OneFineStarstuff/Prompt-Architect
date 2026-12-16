import React, { useState, useEffect } from 'react';
import { Activity, Server, Database, Shield, Zap, RefreshCw, Cpu, HardDrive, Wifi, Radio } from 'lucide-react';
import { io, Socket } from 'socket.io-client';

interface AgentNode {
  id: string;
  name: string;
  type: 'orchestrator' | 'worker' | 'validator' | 'storage';
  status: 'active' | 'idle' | 'syncing' | 'offline';
  cpu: number;
  memory: number;
  connections: string[];
}

export const AgentArchitectureExplorer: React.FC = () => {
  const [nodes, setNodes] = useState<AgentNode[]>([]);
  const [isSimulating, setIsSimulating] = useState(true);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    // Establish WebSocket connection
    const newSocket = io(window.location.origin, {
      path: '/socket.io/',
      transports: ['websocket', 'polling']
    });
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('Connected to Omni-Sentinel telemetry feed');
    });

    newSocket.on('topology_update', (initialNodes: AgentNode[]) => {
      setNodes(initialNodes);
    });

    return () => {
      newSocket.close();
    };
  }, []);

  useEffect(() => {
    if (!socket) return;
    
    if (isSimulating) {
      socket.on('telemetry_stream', (updates: AgentNode[]) => {
        setNodes(updates);
      });
    } else {
      socket.off('telemetry_stream');
    }

    return () => {
      socket.off('telemetry_stream');
    };
  }, [socket, isSimulating]);

  const getNodeColor = (type: string) => {
    switch(type) {
      case 'orchestrator': return 'border-fuchsia-500/50 bg-fuchsia-500/10 text-fuchsia-400';
      case 'validator': return 'border-amber-500/50 bg-amber-500/10 text-amber-400';
      case 'worker': return 'border-cyan-500/50 bg-cyan-500/10 text-cyan-400';
      case 'storage': return 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400';
      default: return 'border-slate-500/50 bg-slate-500/10 text-slate-400';
    }
  };

  const getStatusIndicator = (status: string) => {
    switch(status) {
      case 'active': return <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse"></span>;
      case 'syncing': return <span className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)] animate-pulse"></span>;
      case 'idle': return <span className="w-2 h-2 rounded-full bg-slate-500"></span>;
      case 'offline': return <span className="w-2 h-2 rounded-full bg-red-500"></span>;
      default: return null;
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100 font-sans tracking-tight">Agent Architecture Explorer</h1>
          <p className="text-sm text-slate-400 mt-1">Live topological view of distributed autonomous agents via WebSocket.</p>
        </div>
        <button 
          onClick={() => setIsSimulating(!isSimulating)}
          className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors border ${isSimulating ? 'bg-red-500/10 text-red-400 border-red-500/30 hover:bg-red-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'}`}
        >
          {isSimulating ? <><Radio className="w-4 h-4 animate-pulse" /> Halt Telemetry</> : <><RefreshCw className="w-4 h-4" /> Resume Feed</>}
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Topology Map */}
        <div className="xl:col-span-2 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col min-h-[500px]">
           <div className="p-4 border-b border-slate-800 bg-slate-950 flex justify-between items-center">
             <h2 className="text-slate-100 font-semibold flex items-center gap-2"><Wifi className="w-4 h-4 text-cyan-400" /> Network Topology Map</h2>
             <div className="text-xs font-mono text-slate-500">
                Nodes: {nodes.length} | Active: {nodes.filter(n => n.status === 'active').length}
                <span className="ml-4 font-bold text-emerald-400">WS:// CONNECTED</span>
             </div>
           </div>
           
           <div className="flex-1 p-6 relative bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black overflow-hidden flex flex-wrap gap-6 items-center justify-center content-center">
             
             {nodes.map(node => (
               <div key={node.id} className={`w-48 p-4 rounded-xl border backdrop-blur-md transition-all duration-500 ${getNodeColor(node.type)} ${node.status === 'offline' ? 'opacity-50 grayscale' : 'hover:scale-105 shadow-xl shadow-black/50'}`}>
                 <div className="flex justify-between items-start mb-3">
                   <div className="text-[10px] font-bold uppercase tracking-wider opacity-80">{node.type}</div>
                   {getStatusIndicator(node.status)}
                 </div>
                 <div className="font-mono font-bold text-white mb-1 truncate">{node.id}</div>
                 <div className="text-xs opacity-70 truncate mb-4">{node.name}</div>
                 
                 <div className="space-y-2">
                   <div>
                     <div className="flex justify-between text-[10px] mb-1 font-mono">
                       <span>CPU</span>
                       <span>{node.cpu.toFixed(0)}%</span>
                     </div>
                     <div className="w-full h-1 bg-black/50 rounded-full overflow-hidden">
                       <div className={`h-full transition-all duration-1000 ${node.cpu > 80 ? 'bg-red-500' : 'bg-current'}`} style={{ width: `${node.cpu}%` }}></div>
                     </div>
                   </div>
                   <div>
                     <div className="flex justify-between text-[10px] mb-1 font-mono">
                       <span>MEM</span>
                       <span>{node.memory.toFixed(0)}%</span>
                     </div>
                     <div className="w-full h-1 bg-black/50 rounded-full overflow-hidden">
                       <div className={`h-full transition-all duration-1000 ${node.memory > 80 ? 'bg-red-500' : 'bg-current'}`} style={{ width: `${node.memory}%` }}></div>
                     </div>
                   </div>
                 </div>
               </div>
             ))}
             
           </div>
        </div>

        {/* System Logs & Node Details */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl flex flex-col h-[500px]">
          <div className="p-4 border-b border-slate-800 bg-slate-950">
            <h2 className="text-slate-100 font-semibold flex items-center gap-2"><Server className="w-4 h-4 text-fuchsia-400" /> Node Diagnostics (Live)</h2>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
             {nodes.map(node => (
               <div key={`diag-${node.id}`} className="bg-slate-950 border border-slate-800 rounded-lg p-3">
                 <div className="flex justify-between items-center mb-2">
                   <span className="font-mono text-sm font-bold text-slate-200">{node.id}</span>
                   <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${node.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : node.status === 'syncing' ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-slate-400'}`}>{node.status}</span>
                 </div>
                 <div className="grid grid-cols-2 gap-2 text-xs font-mono text-slate-400">
                    <div className="flex items-center gap-1"><Cpu className="w-3 h-3"/> CPU: {node.cpu.toFixed(1)}%</div>
                    <div className="flex items-center gap-1"><HardDrive className="w-3 h-3"/> MEM: {node.memory.toFixed(1)}%</div>
                 </div>
                 <div className="mt-3 text-[10px] text-slate-500 font-mono">
                   Peers: {node.connections.join(', ') || 'None'}
                 </div>
               </div>
             ))}
          </div>
        </div>
        
      </div>
    </div>
  );
};
