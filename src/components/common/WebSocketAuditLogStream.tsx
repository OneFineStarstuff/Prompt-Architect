import React, { useEffect, useState, useMemo } from 'react';
import { io, Socket } from 'socket.io-client';
import { Radio, Pause, Play, Download, Search, ShieldCheck, AlertTriangle, Trash2 } from 'lucide-react';
import { useGovernance } from '../../contexts/GovernanceContext';

export interface LiveAuditStreamEvent {
  id: string;
  timestampUTC: string;
  category: 'PROVENANCE' | 'COMPLIANCE' | 'ATTESTATION' | 'GATE';
  severity: 'NOMINAL' | 'ELEVATED' | 'CRITICAL';
  eventType: string;
  source: string;
  actor: string;
  summary: string;
  digest: string;
}

const CATEGORY_FILTERS = ['ALL', 'PROVENANCE', 'COMPLIANCE', 'ATTESTATION', 'GATE'] as const;

export const WebSocketAuditLogStream: React.FC = () => {
  const { auditLogs } = useGovernance();
  const [connected, setConnected] = useState(false);
  const [paused, setPaused] = useState(false);
  const [category, setCategory] = useState<(typeof CATEGORY_FILTERS)[number]>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [events, setEvents] = useState<LiveAuditStreamEvent[]>([]);

  useEffect(() => {
    const socket: Socket = io({
      path: '/socket.io',
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
    });

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('audit_log_stream', (payload: LiveAuditStreamEvent | LiveAuditStreamEvent[]) => {
      if (paused) return;
      const incoming = Array.isArray(payload) ? payload : [payload];
      setEvents((prev) => {
        const merged = [...incoming, ...prev];
        const seen = new Set<string>();
        return merged.filter((item) => {
          if (seen.has(item.id)) return false;
          seen.add(item.id);
          return true;
        }).slice(0, 60);
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [paused]);

  // Seed fallback entries from GovernanceContext audit logs if stream has not emitted yet
  const combinedEvents = useMemo<LiveAuditStreamEvent[]>(() => {
    if (events.length > 0) return events;
    return auditLogs.slice(0, 8).map((log, i) => ({
      id: log.id || `local-${i}`,
      timestampUTC: log.timestampUTC,
      category: 'PROVENANCE',
      severity: log.severity === 'CRITICAL' ? 'CRITICAL' : log.severity === 'ELEVATED' ? 'ELEVATED' : 'NOMINAL',
      eventType: log.eventType,
      source: log.targetResource || 'local-audit-store',
      actor: log.actorRole || 'system',
      summary: log.actionSummary,
      digest: log.pqcSignatureHash || 'sha256-local',
    }));
  }, [events, auditLogs]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return combinedEvents.filter((evt) => {
      if (category !== 'ALL' && evt.category !== category) return false;
      if (!q) return true;
      return (
        evt.summary.toLowerCase().includes(q) ||
        evt.eventType.toLowerCase().includes(q) ||
        evt.source.toLowerCase().includes(q) ||
        evt.digest.toLowerCase().includes(q)
      );
    });
  }, [combinedEvents, category, searchQuery]);

  const exportStreamJson = () => {
    const blob = new Blob([JSON.stringify(filteredEvents, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sentinel-live-audit-stream-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-3 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <Radio className={`w-4 h-4 ${connected ? 'text-emerald-400 animate-pulse' : 'text-amber-400'}`} />
            <h2 className="text-sm font-bold text-slate-100 font-mono uppercase tracking-wide">
              Real-Time WebSocket Audit Log Stream
            </h2>
            <span
              className={`rounded border px-2 py-0.5 text-[10px] font-mono font-bold ${
                connected
                  ? 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300'
                  : 'border-amber-500/40 bg-amber-950/50 text-amber-300'
              }`}
            >
              {connected ? (paused ? 'CONNECTED · PAUSED' : 'LIVE STREAM') : 'OFFLINE FALLBACK'}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Monitors live provenance events, TEE PCR attestation checks, and pre-deploy AI compliance gate triggers over Socket.IO.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            {paused ? <Play className="w-3.5 h-3.5 text-emerald-400" /> : <Pause className="w-3.5 h-3.5 text-amber-400" />}
            {paused ? 'Resume' : 'Pause'}
          </button>
          <button
            type="button"
            onClick={() => setEvents([])}
            className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-300 inline-flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
          <button
            type="button"
            onClick={exportStreamJson}
            className="px-2.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1 text-[10px] font-mono">
          {CATEGORY_FILTERS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-2 py-1 rounded border cursor-pointer transition-colors ${
                category === cat
                  ? 'bg-indigo-600 border-indigo-500 text-white font-bold'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter events or digest..."
            className="w-full rounded-lg border border-slate-800 bg-slate-950 pl-8 pr-3 py-1.5 text-xs font-mono text-slate-200 focus:border-cyan-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Stream Rows */}
      <div className="max-h-72 overflow-y-auto space-y-1.5 pr-1">
        {filteredEvents.length === 0 ? (
          <div className="rounded-lg border border-slate-800 bg-slate-950 p-4 text-center text-xs font-mono text-slate-500">
            No matching audit events in the current window.
          </div>
        ) : (
          filteredEvents.map((evt) => {
            const sevClass =
              evt.severity === 'CRITICAL'
                ? 'border-rose-500/40 bg-rose-950/20'
                : evt.severity === 'ELEVATED'
                ? 'border-amber-500/35 bg-amber-950/15'
                : 'border-slate-800 bg-slate-950/80';
            return (
              <div
                key={evt.id}
                className={`rounded-lg border px-3 py-2 flex flex-wrap items-start justify-between gap-2 text-[11px] font-mono ${sevClass}`}
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    {evt.severity === 'NOMINAL' ? (
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <AlertTriangle
                        className={`w-3.5 h-3.5 shrink-0 ${
                          evt.severity === 'CRITICAL' ? 'text-rose-400' : 'text-amber-400'
                        }`}
                      />
                    )}
                    <span className="font-bold text-cyan-300">{evt.eventType}</span>
                    <span className="rounded bg-slate-900 border border-slate-800 px-1.5 py-0.2 text-[9px] text-indigo-300">
                      {evt.category}
                    </span>
                    <span className="text-slate-400 text-[10px]">{evt.source}</span>
                  </div>
                  <p className="text-slate-300 text-[11px] font-sans">{evt.summary}</p>
                </div>
                <div className="text-right text-[10px] text-slate-400 shrink-0 tabular-nums space-y-0.5">
                  <div>{evt.timestampUTC.slice(11, 19) || evt.timestampUTC} UTC</div>
                  <div className="text-emerald-300/90">
                    {evt.digest.length > 14 ? `${evt.digest.slice(0, 12)}…` : evt.digest}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
