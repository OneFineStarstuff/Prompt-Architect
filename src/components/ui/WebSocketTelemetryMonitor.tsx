import React, { useEffect, useMemo, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import {
  Radio,
  Pause,
  Play,
  Trash2,
  Server,
  Wifi,
  WifiOff,
  Activity,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

interface SupervisoryNodePacket {
  id: string;
  name: string;
  type: string;
  status: string;
  cpu: number;
  memory: number;
  connections: string[];
}

interface PacketLogEntry {
  seq: number;
  timestamp: string;
  source: 'live-ws' | 'mesh-fallback';
  activeNodes: number;
  avgCpu: number;
  avgMem: number;
  digest: string;
  alertNode?: string;
}

function quickDigest(seed: string): string {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

const FALLBACK_NODES: SupervisoryNodePacket[] = [
  { id: 'ORC-01', name: 'Global Orchestrator', type: 'orchestrator', status: 'active', cpu: 44, memory: 61, connections: ['VAL-01', 'VAL-02', 'WRK-01', 'WRK-02', 'WRK-03'] },
  { id: 'VAL-01', name: 'Compliance Validator Alpha', type: 'validator', status: 'active', cpu: 26, memory: 34, connections: ['ORC-01', 'DB-01'] },
  { id: 'VAL-02', name: 'Compliance Validator Beta', type: 'validator', status: 'syncing', cpu: 78, memory: 86, connections: ['ORC-01', 'DB-01'] },
  { id: 'WRK-01', name: 'Synthesis Engine 1', type: 'worker', status: 'active', cpu: 69, memory: 47, connections: ['ORC-01'] },
  { id: 'WRK-02', name: 'Synthesis Engine 2', type: 'worker', status: 'idle', cpu: 8, memory: 19, connections: ['ORC-01'] },
  { id: 'WRK-03', name: 'Synthesis Engine 3', type: 'worker', status: 'offline', cpu: 0, memory: 0, connections: ['ORC-01'] },
  { id: 'DB-01', name: 'PQC Ledger Storage', type: 'storage', status: 'active', cpu: 14, memory: 84, connections: ['VAL-01', 'VAL-02'] },
];

export const WebSocketTelemetryMonitor: React.FC = () => {
  const [nodes, setNodes] = useState<SupervisoryNodePacket[]>(FALLBACK_NODES);
  const [packets, setPackets] = useState<PacketLogEntry[]>([]);
  const [connectionState, setConnectionState] = useState<'connecting' | 'live-ws' | 'mesh-fallback'>('connecting');
  const [paused, setPaused] = useState(false);
  const [nodeFilter, setNodeFilter] = useState<'ALL' | 'active' | 'syncing' | 'offline'>('ALL');
  const seqRef = useRef(1);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const ingestSnapshot = (incoming: SupervisoryNodePacket[], source: 'live-ws' | 'mesh-fallback') => {
    if (pausedRef.current || !Array.isArray(incoming) || incoming.length === 0) return;
    setNodes(incoming);
    const liveNodes = incoming.filter((n) => n.status !== 'offline');
    const avgCpu = liveNodes.length > 0 ? Math.round(liveNodes.reduce((s, n) => s + n.cpu, 0) / liveNodes.length) : 0;
    const avgMem = liveNodes.length > 0 ? Math.round(liveNodes.reduce((s, n) => s + n.memory, 0) / liveNodes.length) : 0;
    const alertNode = incoming.find((n) => n.cpu > 85 || n.memory > 88)?.id;
    const seq = seqRef.current++;
    const ts = new Date().toISOString().slice(11, 19);
    const entry: PacketLogEntry = {
      seq,
      timestamp: ts,
      source,
      activeNodes: liveNodes.length,
      avgCpu,
      avgMem,
      digest: quickDigest(`${seq}:${ts}:${avgCpu}:${avgMem}`),
      alertNode,
    };
    setPackets((prev) => [entry, ...prev].slice(0, 30));
  };

  useEffect(() => {
    let socket: Socket | null = null;
    let fallbackTimer: number | null = null;

    const startFallback = () => {
      if (fallbackTimer !== null) return;
      setConnectionState('mesh-fallback');
      fallbackTimer = window.setInterval(() => {
        const nextNodes = FALLBACK_NODES.map((n) => {
          if (n.status === 'offline') return n;
          return {
            ...n,
            cpu: Math.max(4, Math.min(98, Math.round(n.cpu + (Math.random() - 0.5) * 18))),
            memory: Math.max(12, Math.min(96, Math.round(n.memory + (Math.random() - 0.5) * 8))),
          };
        });
        ingestSnapshot(nextNodes, 'mesh-fallback');
      }, 2200);
    };

    try {
      socket = io(window.location.origin, {
        transports: ['websocket', 'polling'],
        reconnectionAttempts: 3,
        timeout: 3500,
      });

      socket.on('connect', () => {
        if (fallbackTimer !== null) {
          window.clearInterval(fallbackTimer);
          fallbackTimer = null;
        }
        setConnectionState('live-ws');
      });

      socket.on('topology_update', (initial: SupervisoryNodePacket[]) => {
        ingestSnapshot(initial, 'live-ws');
      });

      socket.on('telemetry_stream', (updates: SupervisoryNodePacket[]) => {
        ingestSnapshot(updates, 'live-ws');
      });

      socket.on('connect_error', () => {
        startFallback();
      });

      socket.on('disconnect', () => {
        startFallback();
      });
    } catch {
      startFallback();
    }

    const safetyTimeout = window.setTimeout(() => {
      setConnectionState((curr) => {
        if (curr === 'connecting') {
          startFallback();
          return 'mesh-fallback';
        }
        return curr;
      });
    }, 3000);

    return () => {
      window.clearTimeout(safetyTimeout);
      if (fallbackTimer !== null) window.clearInterval(fallbackTimer);
      socket?.disconnect();
    };
  }, []);

  const filteredNodes = useMemo(
    () => (nodeFilter === 'ALL' ? nodes : nodes.filter((n) => n.status === nodeFilter)),
    [nodes, nodeFilter]
  );

  const onlineCount = nodes.filter((n) => n.status !== 'offline').length;
  const meshHealthPct = nodes.length > 0 ? Math.round((onlineCount / nodes.length) * 100) : 0;

  const chartSeries = useMemo(
    () =>
      [...packets]
        .reverse()
        .map((p) => ({
          time: p.timestamp,
          cpu: p.avgCpu,
          mem: p.avgMem,
        })),
    [packets]
  );

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <Radio className={`h-4 w-4 ${connectionState === 'live-ws' ? 'text-emerald-400 animate-pulse' : 'text-amber-400'}`} />
            <h2 className="text-base font-semibold text-slate-100">
              WebSocket Supervisory Telemetry Stream Monitor
            </h2>
            <span
              className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-mono font-semibold ${
                connectionState === 'live-ws'
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
              }`}
            >
              {connectionState === 'live-ws' ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
              {connectionState === 'live-ws' ? 'LIVE SOCKET.IO STREAM' : 'MESH FALLBACK STREAM'}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Tracks live supervisory node packets (`telemetry_stream`), governance mesh quorum health, and enclave CPU/memory pressure.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-mono text-cyan-300 tabular-nums">
            Mesh Health: {meshHealthPct}% ({onlineCount}/{nodes.length})
          </span>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            {paused ? <Play className="h-3.5 w-3.5 text-emerald-400" /> : <Pause className="h-3.5 w-3.5 text-amber-400" />}
            {paused ? 'Resume' : 'Pause'}
          </button>
          <button
            type="button"
            onClick={() => setPackets([])}
            className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-700 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      </div>

      {/* Sparkline + Node Table */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 lg:col-span-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span className="flex items-center gap-1.5 text-slate-200 font-semibold">
              <Activity className="h-3.5 w-3.5 text-cyan-400" />
              Mesh Average Load (%)
            </span>
            <span className="tabular-nums">{packets.length} packets buffered</span>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartSeries} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#64748b" fontSize={10} />
                <YAxis domain={[0, 100]} stroke="#64748b" fontSize={10} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '11px',
                  }}
                />
                <Area type="monotone" dataKey="cpu" name="Avg CPU %" stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.18} isAnimationActive={false} />
                <Area type="monotone" dataKey="mem" name="Avg Mem %" stroke="#818cf8" fill="#818cf8" fillOpacity={0.14} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 lg:col-span-7 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
              <Server className="h-3.5 w-3.5 text-indigo-400" />
              Active Supervisory Nodes
            </span>
            <div className="flex gap-1 text-[10px] font-mono">
              {(['ALL', 'active', 'syncing', 'offline'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setNodeFilter(f)}
                  className={`rounded px-2 py-0.5 uppercase cursor-pointer ${
                    nodeFilter === f ? 'bg-cyan-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
            {filteredNodes.map((n) => (
              <div key={n.id} className="rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-[11px] font-mono">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-100">{n.id}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[9px] uppercase ${
                      n.status === 'active'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : n.status === 'syncing'
                        ? 'bg-amber-500/15 text-amber-300'
                        : n.status === 'idle'
                        ? 'bg-slate-800 text-slate-300'
                        : 'bg-rose-500/15 text-rose-300'
                    }`}
                  >
                    {n.status}
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 truncate font-sans">{n.name}</div>
                <div className="mt-1.5 flex items-center justify-between text-[10px] tabular-nums">
                  <span className="text-cyan-300">CPU {Math.round(n.cpu)}%</span>
                  <span className="text-indigo-300">MEM {Math.round(n.memory)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Packet Log */}
      <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
        <div className="border-b border-slate-800 px-3.5 py-2 text-[11px] font-mono font-semibold text-slate-300">
          Packet Inspection Log (Most Recent)
        </div>
        <div className="max-h-36 overflow-auto divide-y divide-slate-800/70 font-mono text-[11px]">
          {packets.length === 0 ? (
            <div className="p-3 text-slate-500">Awaiting next telemetry packet…</div>
          ) : (
            packets.slice(0, 10).map((p) => (
              <div key={p.seq} className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-1.5 tabular-nums hover:bg-slate-900/60">
                <span className="text-slate-400">
                  #{String(p.seq).padStart(4, '0')} · {p.timestamp} UTC
                </span>
                <span className="text-cyan-300">
                  nodes={p.activeNodes} cpu={p.avgCpu}% mem={p.avgMem}%
                </span>
                <span className={p.alertNode ? 'text-amber-300' : 'text-emerald-400'}>
                  {p.alertNode ? `pressure:${p.alertNode}` : 'quorum:OK'}
                </span>
                <span className="text-slate-500">sha:{p.digest}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
