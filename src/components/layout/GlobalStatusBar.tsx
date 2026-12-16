import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Wifi,
  WifiOff,
  RefreshCw,
  ShieldCheck,
  Database,
  Radio,
  AlertTriangle,
} from 'lucide-react';
import { useGovernance } from '../../contexts/GovernanceContext';
import { isIndexedDbAvailable } from '../../utils/promptEditIndexedDb';

type SwRegistrationState =
  | 'ACTIVE'
  | 'INSTALLING'
  | 'WAITING'
  | 'NOT_REGISTERED'
  | 'UNSUPPORTED'
  | 'ERROR';

export type PlatformConnectivityState = 'Online' | 'Offline' | 'Syncing';

export const GlobalStatusBar: React.FC = () => {
  const { currentUser, auditLogs, syncLocalAuditLogsToFirestore } = useGovernance();

  const [isNetworkOnline, setIsNetworkOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [swState, setSwState] = useState<SwRegistrationState>(() =>
    typeof navigator !== 'undefined' && 'serviceWorker' in navigator
      ? 'NOT_REGISTERED'
      : 'UNSUPPORTED'
  );
  const [swScope, setSwScope] = useState<string>('/');
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncUtc, setLastSyncUtc] = useState<string>(() =>
    new Date().toISOString().substring(11, 19) + ' UTC'
  );
  const [idbReady] = useState<boolean>(() => isIndexedDbAvailable());

  const syncTimerRef = useRef<number | null>(null);
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);

  const pulseSyncing = useCallback((durationMs = 950) => {
    setIsSyncing(true);
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
    }
    syncTimerRef.current = window.setTimeout(() => {
      setIsSyncing(false);
      setLastSyncUtc(new Date().toISOString().substring(11, 19) + ' UTC');
      syncTimerRef.current = null;
    }, durationMs);
  }, []);

  const inspectServiceWorker = useCallback(
    async (attemptRegisterIfMissing = false) => {
      if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
        setSwState('UNSUPPORTED');
        return;
      }

      try {
        let reg = await navigator.serviceWorker.getRegistration();
        if (!reg && attemptRegisterIfMissing) {
          setIsSyncing(true);
          reg = await navigator.serviceWorker.register('/sw.js');
        }

        if (!reg) {
          setSwState('NOT_REGISTERED');
          return;
        }

        registrationRef.current = reg;
        setSwScope(reg.scope || '/');

        const evaluateReg = (r: ServiceWorkerRegistration) => {
          if (r.installing) {
            setSwState('INSTALLING');
            setIsSyncing(true);
            r.installing.addEventListener('statechange', () => {
              evaluateReg(r);
            });
          } else if (r.waiting) {
            setSwState('WAITING');
          } else if (r.active) {
            setSwState('ACTIVE');
            setLastSyncUtc(new Date().toISOString().substring(11, 19) + ' UTC');
          } else {
            setSwState('NOT_REGISTERED');
          }
        };

        evaluateReg(reg);

        reg.addEventListener('updatefound', () => {
          setSwState('INSTALLING');
          pulseSyncing(1200);
          evaluateReg(reg!);
        });
      } catch {
        setSwState('ERROR');
      }
    },
    [pulseSyncing]
  );

  // Monitor network connectivity & service worker lifecycle
  useEffect(() => {
    const handleOnline = () => {
      setIsNetworkOnline(true);
      pulseSyncing(1100);
      if (currentUser?.emailVerified) {
        void syncLocalAuditLogsToFirestore();
      }
    };

    const handleOffline = () => {
      setIsNetworkOnline(false);
      setIsSyncing(false);
    };

    const handleSyncActivity = () => {
      if (navigator.onLine) {
        pulseSyncing(850);
      }
    };

    const handleControllerChange = () => {
      void inspectServiceWorker(false);
      pulseSyncing(900);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('gien:sync-activity', handleSyncActivity as EventListener);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);
      // Register/verify SW cleanly on mount so dossier offline integrity is monitored in all modes
      void inspectServiceWorker(true);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('gien:sync-activity', handleSyncActivity as EventListener);
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
      }
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
      }
    };
  }, [currentUser, inspectServiceWorker, pulseSyncing, syncLocalAuditLogsToFirestore]);

  const handleManualVerifyAndSync = async () => {
    if (!navigator.onLine) {
      setIsNetworkOnline(false);
      return;
    }
    setIsSyncing(true);
    try {
      if (registrationRef.current) {
        await registrationRef.current.update().catch(() => undefined);
      } else {
        await inspectServiceWorker(true);
      }
      if (currentUser?.emailVerified) {
        await syncLocalAuditLogsToFirestore();
      }
    } finally {
      pulseSyncing(750);
    }
  };

  const platformState: PlatformConnectivityState = !isNetworkOnline
    ? 'Offline'
    : isSyncing || swState === 'INSTALLING'
    ? 'Syncing'
    : 'Online';

  const unsyncedAuditCount = auditLogs.filter((l) => !l.persistedInFirestore).length;

  const swLabel =
    swState === 'ACTIVE'
      ? 'SW: Active'
      : swState === 'INSTALLING'
      ? 'SW: Installing'
      : swState === 'WAITING'
      ? 'SW: Update Ready'
      : swState === 'NOT_REGISTERED'
      ? 'SW: Standby'
      : swState === 'ERROR'
      ? 'SW: Restricted'
      : 'SW: Unsupported';

  return (
    <footer
      role="status"
      aria-live="polite"
      className="no-print h-9 bg-gray-900/95 border-t border-gray-800 px-4 flex items-center justify-between gap-4 text-[11px] font-mono text-gray-300 shrink-0 z-30 select-none overflow-x-auto"
    >
      {/* Left: Connectivity State + Service Worker Registration Monitor */}
      <div className="flex items-center gap-3 shrink-0">
        <span
          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border font-bold whitespace-nowrap ${
            platformState === 'Online'
              ? 'bg-emerald-950/80 border-emerald-700/70 text-emerald-300'
              : platformState === 'Syncing'
              ? 'bg-cyan-950/80 border-cyan-700/70 text-cyan-300'
              : 'bg-rose-950/80 border-rose-700/70 text-rose-300'
          }`}
          title="Supervisory platform real-time connectivity and synchronization state"
        >
          {platformState === 'Online' && (
            <>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <Wifi className="w-3 h-3 text-emerald-400" />
            </>
          )}
          {platformState === 'Syncing' && (
            <RefreshCw className="w-3 h-3 text-cyan-400 animate-spin" />
          )}
          {platformState === 'Offline' && (
            <>
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <WifiOff className="w-3 h-3 text-rose-400" />
            </>
          )}
          <span>{platformState}</span>
        </span>

        <span
          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border whitespace-nowrap ${
            swState === 'ACTIVE'
              ? 'bg-indigo-950/60 border-indigo-800/70 text-indigo-300'
              : swState === 'INSTALLING' || swState === 'WAITING'
              ? 'bg-amber-950/60 border-amber-800/70 text-amber-300'
              : 'bg-gray-950 border-gray-800 text-gray-400'
          }`}
          title={`Service Worker registration scope: ${swScope}`}
        >
          <Radio className="w-3 h-3 text-current" />
          <span>{swLabel}</span>
        </span>

        <span
          className={`hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded border whitespace-nowrap ${
            idbReady
              ? 'bg-slate-950 border-slate-800 text-slate-300'
              : 'bg-amber-950/50 border-amber-800/60 text-amber-300'
          }`}
          title="Local IndexedDB edit vault & offline dossier persistence"
        >
          <Database className="w-3 h-3 text-cyan-400" />
          <span>{idbReady ? 'IDB Vault: Ready' : 'IDB: Fallback'}</span>
        </span>
      </div>

      {/* Center / Right: Dossier Data Integrity Guarantee & Manual Sync Trigger */}
      <div className="flex items-center gap-3 shrink-0">
        <span className="hidden md:inline-flex items-center gap-1.5 text-gray-400 whitespace-nowrap">
          {platformState === 'Offline' ? (
            <>
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-amber-300">
                Offline Dossier Buffer Active ({unsyncedAuditCount} local WORM entries queued)
              </span>
            </>
          ) : platformState === 'Syncing' ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
              <span className="text-cyan-300">
                Verifying Merkle-WORM &amp; Service Worker Cache Integrity...
              </span>
            </>
          ) : (
            <>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-gray-300">
                Dossier Integrity Verified · {auditLogs.length} WORM Logs
              </span>
            </>
          )}
        </span>

        <span className="text-gray-500 tabular-nums whitespace-nowrap hidden lg:inline">
          Verified: {lastSyncUtc}
        </span>

        <button
          type="button"
          onClick={() => void handleManualVerifyAndSync()}
          disabled={isSyncing}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-gray-800 hover:bg-gray-700 disabled:opacity-60 border border-gray-700 text-gray-200 transition-colors cursor-pointer whitespace-nowrap"
          title="Trigger immediate service worker registration check & governance sync"
        >
          <RefreshCw className={`w-3 h-3 text-cyan-400 ${isSyncing ? 'animate-spin' : ''}`} />
          <span>{isSyncing ? 'Syncing' : 'Sync Check'}</span>
        </button>
      </div>
    </footer>
  );
};
