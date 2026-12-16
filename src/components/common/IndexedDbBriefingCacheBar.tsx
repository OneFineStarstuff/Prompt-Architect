import React, { useState, useEffect, useCallback } from 'react';
import { useGovernance } from '../../contexts/GovernanceContext';
import {
  cacheRegulatoryBriefingToIndexedDB,
  loadCachedBriefingFromIndexedDB,
  CachedBriefingSnapshot,
  CachedComplianceMatrixCell
} from '../../services/indexedDbBriefingCache';
import { StatusBadge } from './StatusBadge';
import {
  HardDrive,
  Wifi,
  WifiOff,
  RefreshCw,
  CheckCircle2,
  Database,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Search
} from 'lucide-react';

export const IndexedDbBriefingCacheBar: React.FC = () => {
  const {
    overallGovernancePosture,
    liveRiskIndices,
    rteeNodesTelemetry,
    recordAuditEvent
  } = useGovernance();

  const [snapshot, setSnapshot] = useState<CachedBriefingSnapshot | null>(null);
  const [cachedCells, setCachedCells] = useState<CachedComplianceMatrixCell[]>([]);
  const [isCaching, setIsCaching] = useState<boolean>(false);
  const [isOfflineSimMode, setIsOfflineSimMode] = useState<boolean>(false);
  const [isInspectorOpen, setIsInspectorOpen] = useState<boolean>(false);
  const [offlineFilter, setOfflineFilter] = useState<string>('');
  const [cacheNotice, setCacheNotice] = useState<string | null>(null);

  const performCacheSync = useCallback(
    async (manual = false) => {
      setIsCaching(true);
      try {
        await cacheRegulatoryBriefingToIndexedDB({
          overallPosture: overallGovernancePosture,
          riskIndices: liveRiskIndices,
          rteeNodes: rteeNodesTelemetry
        });
        const loaded = await loadCachedBriefingFromIndexedDB();
        setSnapshot(loaded.snapshot);
        setCachedCells(loaded.cells);

        if (manual) {
          setCacheNotice(
            `IndexedDB Cache Sealed: ${loaded.cells.length} Compliance Matrix cells & 12 Risk Indices persisted.`
          );
          setTimeout(() => setCacheNotice(null), 4000);
          void recordAuditEvent({
            eventType: 'USER_INTERVENTION',
            severity: 'NOMINAL',
            targetResource: 'IndexedDB Planetary Offline Cache (GIEN_Planetary_Supervisory_Cache_v1)',
            actionSummary: `Manually committed ${loaded.cells.length} compliance matrix cells and regulatory briefing snapshot to local IndexedDB storage.`
          });
        }
      } catch (err) {
        console.warn('IndexedDB cache sync warning:', err);
      } finally {
        setIsCaching(false);
      }
    },
    [overallGovernancePosture, liveRiskIndices, rteeNodesTelemetry, recordAuditEvent]
  );

  // Automatically sync on mount and when live risk posture or RTEE telemetry changes
  useEffect(() => {
    void performCacheSync(false);
  }, [performCacheSync]);

  // Listen to browser online/offline events
  useEffect(() => {
    const handleOffline = () => setIsOfflineSimMode(true);
    const handleOnline = () => setIsOfflineSimMode(false);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  const toggleOfflineMode = () => {
    const next = !isOfflineSimMode;
    setIsOfflineSimMode(next);
    if (next) {
      setIsInspectorOpen(true);
    }
  };

  const filteredOfflineCells = cachedCells.filter((c) => {
    if (!offlineFilter.trim()) return true;
    const q = offlineFilter.toLowerCase();
    return (
      c.domainId.toLowerCase().includes(q) ||
      c.domainName.toLowerCase().includes(q) ||
      c.frameworkShortName.toLowerCase().includes(q) ||
      c.status.toLowerCase().includes(q) ||
      c.oscalControlId.toLowerCase().includes(q)
    );
  });

  return (
    <div
      className={`p-4 rounded-xl border transition-all space-y-3 ${
        isOfflineSimMode
          ? 'bg-amber-950/25 border-amber-600/80 shadow-lg shadow-amber-950/20'
          : 'bg-gray-900 border-gray-800'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className={`p-2 rounded-lg border mt-0.5 ${
              isOfflineSimMode
                ? 'bg-amber-950 text-amber-400 border-amber-700 animate-pulse'
                : 'bg-cyan-950/80 text-cyan-400 border-cyan-800/70'
            }`}
          >
            {isOfflineSimMode ? (
              <WifiOff className="w-4 h-4" />
            ) : (
              <HardDrive className="w-4 h-4" />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xs font-mono uppercase tracking-wider font-bold text-gray-100">
                IndexedDB Planetary Mesh Offline Cache Layer
              </h3>
              <StatusBadge
                status={isOfflineSimMode ? 'SAFEGUARD_MODE' : 'SYNCHRONIZED'}
                size="sm"
              />
              <span className="text-[11px] font-mono text-gray-400">
                DB: <code className="text-cyan-300">GIEN_Planetary_Supervisory_Cache_v1</code>
              </span>
            </div>
            <p className="text-[11px] text-gray-400 mt-0.5">
              {isOfflineSimMode ? (
                <span className="text-amber-200 font-medium">
                  PLANETARY CONNECTIVITY MESH UNAVAILABLE — Serving verified compliance status ({cachedCells.length} domain × framework cells, 12 risk indices, 24 invariants) directly from local IndexedDB object stores.
                </span>
              ) : (
                <span>
                  Continuously mirrors regulatory briefing &amp; compliance matrix records into browser IndexedDB for uninterrupted supervisory inspection during planetary mesh blackouts.
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {cacheNotice && (
            <span className="px-2.5 py-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-700 text-[10px] font-mono">
              ✓ {cacheNotice}
            </span>
          )}

          <button
            onClick={() => void performCacheSync(true)}
            disabled={isCaching}
            className="px-2.5 py-1.5 rounded-lg bg-gray-950 hover:bg-gray-800 text-cyan-300 border border-gray-800 text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Write latest compliance matrix and risk telemetry snapshot to IndexedDB"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isCaching ? 'animate-spin' : ''}`} />
            <span>Commit to IndexedDB</span>
          </button>

          <button
            onClick={toggleOfflineMode}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border flex items-center gap-1.5 transition-all cursor-pointer ${
              isOfflineSimMode
                ? 'bg-amber-600 hover:bg-amber-500 text-white border-amber-500'
                : 'bg-gray-950 hover:bg-gray-800 text-amber-300 border-amber-800/70'
            }`}
            title="Simulate planetary connectivity mesh outage and inspect cached IndexedDB records"
          >
            {isOfflineSimMode ? (
              <>
                <Wifi className="w-3.5 h-3.5" />
                <span>Restore Planetary Mesh (Online)</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5" />
                <span>Simulate Mesh Outage (Offline Cache)</span>
              </>
            )}
          </button>

          <button
            onClick={() => setIsInspectorOpen((prev) => !prev)}
            className="px-2.5 py-1.5 rounded-lg bg-indigo-950/80 hover:bg-indigo-900/80 text-indigo-300 border border-indigo-800/70 text-xs font-mono flex items-center gap-1 cursor-pointer"
          >
            <Database className="w-3.5 h-3.5" />
            <span>Inspect IndexedDB ({cachedCells.length})</span>
            {isInspectorOpen ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Snapshot Telemetry Strip */}
      {snapshot && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 text-[11px] font-mono">
          <div className="p-2 rounded-lg bg-gray-950 border border-gray-800/90 flex items-center justify-between">
            <span className="text-gray-400">Cached Matrix Cells:</span>
            <strong className="text-emerald-400">{snapshot.totalCellsCached} / 200</strong>
          </div>
          <div className="p-2 rounded-lg bg-gray-950 border border-gray-800/90 flex items-center justify-between">
            <span className="text-gray-400">Payload Size:</span>
            <strong className="text-cyan-300">
              {(snapshot.payloadSizeBytes / 1024).toFixed(1)} KB
            </strong>
          </div>
          <div className="p-2 rounded-lg bg-gray-950 border border-gray-800/90 flex items-center justify-between">
            <span className="text-gray-400">Last IDB Seal:</span>
            <strong className="text-gray-200">{snapshot.cachedAtUTC}</strong>
          </div>
          <div className="p-2 rounded-lg bg-gray-950 border border-gray-800/90 flex items-center justify-between">
            <span className="text-gray-400">Integrity Digest:</span>
            <strong className="text-indigo-300 truncate max-w-[120px]" title={snapshot.pqcCacheDigest}>
              {snapshot.pqcCacheDigest}
            </strong>
          </div>
        </div>
      )}

      {/* Expandable IndexedDB Record Inspector */}
      {isInspectorOpen && (
        <div className="p-3.5 rounded-xl bg-gray-950 border border-gray-800 space-y-3 animate-in fade-in duration-150">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-mono text-gray-200">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="font-bold">
                IndexedDB Object Store: <code className="text-cyan-300">compliance_cells</code> ({filteredOfflineCells.length} records)
              </span>
            </div>

            <div className="relative min-w-[240px]">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2" />
              <input
                type="text"
                value={offlineFilter}
                onChange={(e) => setOfflineFilter(e.target.value)}
                placeholder="Filter cached IDB cells (e.g. DORA, CD-04, PARTIAL)..."
                className="w-full pl-8 pr-3 py-1 rounded-lg bg-gray-900 border border-gray-800 text-[11px] font-mono text-gray-200 placeholder-gray-500 focus:outline-hidden focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto rounded-lg border border-gray-800">
            <table className="w-full text-left text-[11px] font-mono border-collapse">
              <thead className="bg-gray-900 sticky top-0 text-gray-400 border-b border-gray-800">
                <tr>
                  <th className="py-2 px-3">IDB Key</th>
                  <th className="py-2 px-3">Domain</th>
                  <th className="py-2 px-3">Framework</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 px-3">OSCAL Control ID</th>
                  <th className="py-2 px-3">Cached Remediation / Assurance Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60 text-gray-300">
                {filteredOfflineCells.slice(0, 30).map((cell) => (
                  <tr key={cell.cellKey} className="hover:bg-gray-900/60">
                    <td className="py-1.5 px-3 text-indigo-300 font-bold">{cell.cellKey}</td>
                    <td className="py-1.5 px-3">{cell.domainId}</td>
                    <td className="py-1.5 px-3">{cell.frameworkShortName}</td>
                    <td className="py-1.5 px-3">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          cell.status === 'PARTIAL'
                            ? 'bg-amber-950 text-amber-300 border border-amber-700'
                            : 'bg-emerald-950/70 text-emerald-400 border border-emerald-800/60'
                        }`}
                      >
                        {cell.status}
                      </span>
                    </td>
                    <td className="py-1.5 px-3 text-cyan-300">{cell.oscalControlId}</td>
                    <td className="py-1.5 px-3 text-gray-400 truncate max-w-[260px]" title={cell.remediationPlan}>
                      {cell.remediationPlan}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
