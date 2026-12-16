import React, { useState, useEffect, useRef } from 'react';
import {
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  BellRing,
  Activity,
  Sliders,
  CheckCircle2,
  X,
  Volume2,
  VolumeX,
  Play,
  RotateCcw,
  Zap,
  TrendingUp,
  TrendingDown,
  Lock,
  Download,
} from 'lucide-react';
import { useToast } from './Toast';

export interface GovernanceThresholds {
  sSysWarning: number;   // default 0.040
  sSysCritical: number;  // default 0.050
  gSriWarning: number;   // default 0.965
  gSriCritical: number;  // default 0.950
}

export interface SystemicVisualAlert {
  id: string;
  metric: 'S_sys' | 'G-SRI';
  severity: 'WARNING' | 'CRITICAL';
  currentValue: number;
  threshold: number;
  message: string;
  timestamp: string;
  subsystem: string;
  acknowledged: boolean;
}

const DEFAULT_THRESHOLDS: GovernanceThresholds = {
  sSysWarning: 0.040,
  sSysCritical: 0.050,
  gSriWarning: 0.965,
  gSriCritical: 0.950,
};

interface SystemicThresholdAlertSystemProps {
  onContainmentTriggered?: () => void;
}

export const SystemicThresholdAlertSystem: React.FC<SystemicThresholdAlertSystemProps> = ({
  onContainmentTriggered,
}) => {
  const { addToast } = useToast();

  // Thresholds state (persisted)
  const [thresholds, setThresholds] = useState<GovernanceThresholds>(() => {
    try {
      const saved = localStorage.getItem('gien_systemic_thresholds');
      return saved ? JSON.parse(saved) : DEFAULT_THRESHOLDS;
    } catch {
      return DEFAULT_THRESHOLDS;
    }
  });

  // Current real-time simulated metric values
  const [currentSSys, setCurrentSSys] = useState<number>(0.0215);
  const [currentGSri, setCurrentGSri] = useState<number>(0.9912);
  const [isAudioEnabled, setIsAudioEnabled] = useState<boolean>(true);
  const [showConfig, setShowConfig] = useState<boolean>(false);
  const [alertFeed, setAlertFeed] = useState<SystemicVisualAlert[]>([]);
  const [activeBreach, setActiveBreach] = useState<SystemicVisualAlert | null>(null);

  const lastAlertTimeRef = useRef<number>(0);

  // Save thresholds to localStorage
  useEffect(() => {
    localStorage.setItem('gien_systemic_thresholds', JSON.stringify(thresholds));
  }, [thresholds]);

  // Real-time evaluation loop checking if trends exceed predefined governance tolerance thresholds
  useEffect(() => {
    let breach: SystemicVisualAlert | null = null;

    // 1. Check S_sys (higher = worse)
    if (currentSSys >= thresholds.sSysCritical) {
      breach = {
        id: `ALERT-SSYS-CRIT-${Date.now()}`,
        metric: 'S_sys',
        severity: 'CRITICAL',
        currentValue: currentSSys,
        threshold: thresholds.sSysCritical,
        message: `S_sys Coupling Surge (${currentSSys.toFixed(4)}) exceeded Critical Redline (${thresholds.sSysCritical.toFixed(4)})`,
        timestamp: new Date().toISOString(),
        subsystem: 'StaR-MoE Routing Cluster EU-WEST-4',
        acknowledged: false,
      };
    } else if (currentSSys >= thresholds.sSysWarning) {
      breach = {
        id: `ALERT-SSYS-WARN-${Date.now()}`,
        metric: 'S_sys',
        severity: 'WARNING',
        currentValue: currentSSys,
        threshold: thresholds.sSysWarning,
        message: `S_sys Coupling Risk (${currentSSys.toFixed(4)}) crossed Governance Warning Floor (${thresholds.sSysWarning.toFixed(4)})`,
        timestamp: new Date().toISOString(),
        subsystem: 'Prompt Invariant Gatekeeper APAC-NORTH',
        acknowledged: false,
      };
    }

    // 2. Check G-SRI (lower = worse) - higher severity wins
    if (currentGSri <= thresholds.gSriCritical) {
      if (!breach || breach.severity !== 'CRITICAL') {
        breach = {
          id: `ALERT-GSRI-CRIT-${Date.now()}`,
          metric: 'G-SRI',
          severity: 'CRITICAL',
          currentValue: currentGSri,
          threshold: thresholds.gSriCritical,
          message: `G-SRI Global Resilience (${currentGSri.toFixed(4)}) plunged below Statutory Critical Floor (${thresholds.gSriCritical.toFixed(4)})`,
          timestamp: new Date().toISOString(),
          subsystem: 'Zero-Trust Enclave Attestation Mesh',
          acknowledged: false,
        };
      }
    } else if (currentGSri <= thresholds.gSriWarning) {
      if (!breach) {
        breach = {
          id: `ALERT-GSRI-WARN-${Date.now()}`,
          metric: 'G-SRI',
          severity: 'WARNING',
          currentValue: currentGSri,
          threshold: thresholds.gSriWarning,
          message: `G-SRI Resilience Index (${currentGSri.toFixed(4)}) degraded below Warning Tolerance (${thresholds.gSriWarning.toFixed(4)})`,
          timestamp: new Date().toISOString(),
          subsystem: 'zkML Proof Validation Pipeline',
          acknowledged: false,
        };
      }
    }

    if (breach) {
      setActiveBreach(breach);

      // Add to feed if novel
      setAlertFeed((prev) => {
        const isDuplicate = prev.some(
          (a) => a.metric === breach!.metric && a.severity === breach!.severity && Date.now() - new Date(a.timestamp).getTime() < 10000
        );
        if (isDuplicate) return prev;
        return [breach!, ...prev].slice(0, 15);
      });

      // Voice notification via Web Speech API
      const now = Date.now();
      if (isAudioEnabled && now - lastAlertTimeRef.current > 12000 && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
          const vocalMsg =
            breach.severity === 'CRITICAL'
              ? `Critical supervisory alert. ${breach.metric} tolerance breach detected at ${breach.currentValue.toFixed(3)}.`
              : `Supervisory warning. ${breach.metric} exceeded tolerance threshold.`;
          const utterance = new SpeechSynthesisUtterance(vocalMsg);
          utterance.rate = 1.05;
          utterance.pitch = breach.severity === 'CRITICAL' ? 0.9 : 1.0;
          window.speechSynthesis.speak(utterance);
          lastAlertTimeRef.current = now;
        } catch (e) {
          console.warn('Speech warning error:', e);
        }
      }
    } else {
      setActiveBreach(null);
    }
  }, [currentSSys, currentGSri, thresholds, isAudioEnabled]);

  // Handlers for simulation
  const handleSimulateSSysSpike = () => {
    setCurrentSSys(0.0542);
    addToast('Simulated S_sys Coupling Surge: spiked to 0.0542 (CRITICAL BREACH).', 'error');
  };

  const handleSimulateGSriDrop = () => {
    setCurrentGSri(0.9415);
    addToast('Simulated G-SRI Resilience Dip: dropped to 0.9415 (CRITICAL FLOOR VIOLATION).', 'error');
  };

  const handleSimulateWarning = () => {
    setCurrentSSys(0.0435);
    setCurrentGSri(0.962);
    addToast('Simulated Warning Threshold Exceedance: S_sys: 0.0435, G-SRI: 0.9620.', 'warning');
  };

  const handleResetNominal = () => {
    setCurrentSSys(0.0185);
    setCurrentGSri(0.9942);
    setActiveBreach(null);
    addToast('Indices restored to Nominal Supervisory Equilibrium (S_sys: 0.0185, G-SRI: 0.9942).', 'success');
  };

  const handleAcknowledgeBreach = () => {
    if (activeBreach) {
      setAlertFeed((prev) =>
        prev.map((a) => (a.id === activeBreach.id ? { ...a, acknowledged: true } : a))
      );
      addToast(`Supervisory alert ${activeBreach.id} acknowledged by operator.`, 'info');
      setActiveBreach(null);
    }
  };

  const handleTripCircuitBreaker = () => {
    addToast('Circuit Breaker engaged: Autonomic Damping Quorum triggered across all mesh nodes.', 'error');
    if (onContainmentTriggered) onContainmentTriggered();
    handleResetNominal();
  };

  const handleExportAlertLog = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(alertFeed, null, 2));
    const dl = document.createElement('a');
    dl.setAttribute('href', dataStr);
    dl.setAttribute('download', `systemic-risk-alerts-${Date.now()}.json`);
    document.body.appendChild(dl);
    dl.click();
    dl.remove();
    addToast('Exported Systemic Risk Visual Alert Log (JSON).', 'success');
  };

  return (
    <div className="space-y-4">
      {/* 1. Real-Time Flashing Visual Alert Banner (triggers when thresholds exceeded) */}
      {activeBreach && (
        <div
          className={`p-4 rounded-xl border shadow-2xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 animate-in fade-in slide-in-from-top-4 duration-200 ${
            activeBreach.severity === 'CRITICAL'
              ? 'bg-rose-950/90 border-rose-600 text-rose-100 shadow-rose-950/50 ring-2 ring-rose-500/50 animate-pulse'
              : 'bg-amber-950/90 border-amber-600 text-amber-100 shadow-amber-950/50 ring-2 ring-amber-500/50'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div
              className={`p-2.5 rounded-xl shrink-0 mt-0.5 ${
                activeBreach.severity === 'CRITICAL'
                  ? 'bg-rose-600 text-white animate-bounce'
                  : 'bg-amber-500 text-slate-950'
              }`}
            >
              {activeBreach.severity === 'CRITICAL' ? (
                <ShieldAlert className="w-6 h-6" />
              ) : (
                <AlertTriangle className="w-6 h-6" />
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-black uppercase tracking-wider ${
                    activeBreach.severity === 'CRITICAL'
                      ? 'bg-rose-500 text-white'
                      : 'bg-amber-400 text-slate-950'
                  }`}
                >
                  {activeBreach.severity} THRESHOLD BREACH
                </span>
                <span className="font-mono text-xs font-bold text-white">
                  {activeBreach.message}
                </span>
              </div>
              <div className="text-xs text-slate-300 font-mono mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
                <span>Subsystem: <strong className="text-white">{activeBreach.subsystem}</strong></span>
                <span>Threshold: <strong className="text-white">{activeBreach.threshold.toFixed(4)}</strong></span>
                <span>Current: <strong className={activeBreach.severity === 'CRITICAL' ? 'text-rose-300' : 'text-amber-300'}>{activeBreach.currentValue.toFixed(4)}</strong></span>
                <span>Time: <strong>{new Date(activeBreach.timestamp).toLocaleTimeString()} UTC</strong></span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2.5 shrink-0 w-full lg:w-auto justify-end">
            <button
              onClick={handleAcknowledgeBreach}
              className="px-3 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-mono font-bold transition-colors"
            >
              Acknowledge
            </button>
            {activeBreach.severity === 'CRITICAL' && (
              <button
                onClick={handleTripCircuitBreaker}
                className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono font-bold shadow-lg shadow-rose-950 transition-all flex items-center gap-1.5"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Trip Circuit Breaker</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* 2. Main Alert Management & Threshold Control Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-950/80 border border-cyan-800 text-cyan-400">
              <BellRing className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-100 font-mono">
                  Systemic Risk Threshold Visual Alert System
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  REAL-TIME ACTIVE
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Automated continuous surveillance of S_sys coupling risk and G-SRI resilience against statutory tolerance redlines
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAudioEnabled(!isAudioEnabled)}
              className={`p-2 rounded-lg border text-xs font-mono transition-colors flex items-center gap-1.5 ${
                isAudioEnabled
                  ? 'bg-cyan-950/80 border-cyan-800 text-cyan-300'
                  : 'bg-slate-950 border-slate-800 text-slate-500'
              }`}
              title={isAudioEnabled ? 'Voice notifications enabled' : 'Voice notifications muted'}
            >
              {isAudioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>{isAudioEnabled ? 'Voice Alerts ON' : 'Muted'}</span>
            </button>

            <button
              onClick={() => setShowConfig(!showConfig)}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-bold rounded-lg border border-slate-700 flex items-center gap-1.5 transition-colors"
            >
              <Sliders className="w-3.5 h-3.5 text-cyan-400" />
              <span>{showConfig ? 'Hide Thresholds' : 'Configure Thresholds'}</span>
            </button>
          </div>
        </div>

        {/* Current Live Surveillance Status Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
          {/* S_sys current */}
          <div
            className={`p-3 rounded-xl border transition-colors ${
              currentSSys >= thresholds.sSysCritical
                ? 'bg-rose-950/40 border-rose-800/80 text-rose-200'
                : currentSSys >= thresholds.sSysWarning
                ? 'bg-amber-950/40 border-amber-800/80 text-amber-200'
                : 'bg-slate-950 border-slate-800 text-slate-300'
            }`}
          >
            <div className="text-[10px] text-slate-400 uppercase tracking-wider flex justify-between">
              <span>Current S_sys</span>
              <span>Tolerance: {thresholds.sSysWarning}</span>
            </div>
            <div className="text-xl font-black font-mono mt-1 flex items-center justify-between">
              <span className={currentSSys >= thresholds.sSysCritical ? 'text-rose-400' : currentSSys >= thresholds.sSysWarning ? 'text-amber-400' : 'text-cyan-400'}>
                {currentSSys.toFixed(4)}
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded font-bold uppercase bg-slate-900 border border-slate-800">
                {currentSSys >= thresholds.sSysCritical ? 'CRITICAL' : currentSSys >= thresholds.sSysWarning ? 'WARNING' : 'NOMINAL'}
              </span>
            </div>
          </div>

          {/* G-SRI current */}
          <div
            className={`p-3 rounded-xl border transition-colors ${
              currentGSri <= thresholds.gSriCritical
                ? 'bg-rose-950/40 border-rose-800/80 text-rose-200'
                : currentGSri <= thresholds.gSriWarning
                ? 'bg-amber-950/40 border-amber-800/80 text-amber-200'
                : 'bg-slate-950 border-slate-800 text-slate-300'
            }`}
          >
            <div className="text-[10px] text-slate-400 uppercase tracking-wider flex justify-between">
              <span>Current G-SRI</span>
              <span>Floor: {thresholds.gSriWarning}</span>
            </div>
            <div className="text-xl font-black font-mono mt-1 flex items-center justify-between">
              <span className={currentGSri <= thresholds.gSriCritical ? 'text-rose-400' : currentGSri <= thresholds.gSriWarning ? 'text-amber-400' : 'text-emerald-400'}>
                {currentGSri.toFixed(4)}
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded font-bold uppercase bg-slate-900 border border-slate-800">
                {currentGSri <= thresholds.gSriCritical ? 'CRITICAL' : currentGSri <= thresholds.gSriWarning ? 'WARNING' : 'NOMINAL'}
              </span>
            </div>
          </div>

          {/* S_sys Critical Redline setting */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-300">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider">S_sys Redline Cap</div>
            <div className="text-xl font-black font-mono text-rose-400 mt-1">{thresholds.sSysCritical.toFixed(4)}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">EU AI Act GPAI ceiling</div>
          </div>

          {/* G-SRI Critical Floor setting */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-300">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider">G-SRI Minimum Floor</div>
            <div className="text-xl font-black font-mono text-amber-400 mt-1">{thresholds.gSriCritical.toFixed(4)}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Basel BCBS resilience floor</div>
          </div>
        </div>

        {/* Collapsible Threshold Tuning Drawer */}
        {showConfig && (
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-4 text-xs font-mono animate-in fade-in duration-150">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-400" />
                Predefined Governance Tolerance Calibration
              </h4>
              <button
                onClick={() => setThresholds(DEFAULT_THRESHOLDS)}
                className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Reset Defaults
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* S_sys warning slider */}
              <div className="space-y-1.5 p-3 rounded-lg bg-slate-900 border border-slate-800">
                <div className="flex justify-between">
                  <span className="text-amber-400 font-bold">S_sys Warning Tolerance:</span>
                  <span className="text-slate-100 font-bold">{thresholds.sSysWarning.toFixed(3)}</span>
                </div>
                <input
                  type="range"
                  min="0.020"
                  max="0.050"
                  step="0.001"
                  value={thresholds.sSysWarning}
                  onChange={(e) => setThresholds({ ...thresholds, sSysWarning: parseFloat(e.target.value) })}
                  className="w-full accent-amber-500 cursor-pointer"
                />
                <div className="text-[10px] text-slate-400">Triggers amber supervisory warning badge & toast</div>
              </div>

              {/* S_sys critical slider */}
              <div className="space-y-1.5 p-3 rounded-lg bg-slate-900 border border-slate-800">
                <div className="flex justify-between">
                  <span className="text-rose-400 font-bold">S_sys Critical Redline:</span>
                  <span className="text-slate-100 font-bold">{thresholds.sSysCritical.toFixed(3)}</span>
                </div>
                <input
                  type="range"
                  min="0.035"
                  max="0.065"
                  step="0.001"
                  value={thresholds.sSysCritical}
                  onChange={(e) => setThresholds({ ...thresholds, sSysCritical: parseFloat(e.target.value) })}
                  className="w-full accent-rose-500 cursor-pointer"
                />
                <div className="text-[10px] text-slate-400">Triggers pulsing redline banner, sound alarm & circuit breaker</div>
              </div>

              {/* G-SRI warning slider */}
              <div className="space-y-1.5 p-3 rounded-lg bg-slate-900 border border-slate-800">
                <div className="flex justify-between">
                  <span className="text-amber-400 font-bold">G-SRI Warning Floor:</span>
                  <span className="text-slate-100 font-bold">{thresholds.gSriWarning.toFixed(3)}</span>
                </div>
                <input
                  type="range"
                  min="0.950"
                  max="0.990"
                  step="0.001"
                  value={thresholds.gSriWarning}
                  onChange={(e) => setThresholds({ ...thresholds, gSriWarning: parseFloat(e.target.value) })}
                  className="w-full accent-amber-500 cursor-pointer"
                />
                <div className="text-[10px] text-slate-400">Notifies when resilience index dips below tolerance</div>
              </div>

              {/* G-SRI critical slider */}
              <div className="space-y-1.5 p-3 rounded-lg bg-slate-900 border border-slate-800">
                <div className="flex justify-between">
                  <span className="text-rose-400 font-bold">G-SRI Critical Floor:</span>
                  <span className="text-slate-100 font-bold">{thresholds.gSriCritical.toFixed(3)}</span>
                </div>
                <input
                  type="range"
                  min="0.920"
                  max="0.965"
                  step="0.001"
                  value={thresholds.gSriCritical}
                  onChange={(e) => setThresholds({ ...thresholds, gSriCritical: parseFloat(e.target.value) })}
                  className="w-full accent-rose-500 cursor-pointer"
                />
                <div className="text-[10px] text-slate-400">Critical statutory failure boundary under Protocol SGR-028</div>
              </div>
            </div>
          </div>
        )}

        {/* 3. Live Stress Simulation & Verification Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono text-slate-400">Test Alert Ingress:</span>
            <button
              onClick={handleSimulateSSysSpike}
              className="px-2.5 py-1.5 bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-colors"
            >
              <Zap className="w-3 h-3 text-rose-400" />
              <span>Simulate S_sys Spike (0.054)</span>
            </button>

            <button
              onClick={handleSimulateGSriDrop}
              className="px-2.5 py-1.5 bg-amber-950/80 hover:bg-amber-900 text-amber-300 border border-amber-800 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-colors"
            >
              <TrendingDown className="w-3 h-3 text-amber-400" />
              <span>Simulate G-SRI Drop (0.941)</span>
            </button>

            <button
              onClick={handleSimulateWarning}
              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-colors"
            >
              <span>Test Warning Level</span>
            </button>

            <button
              onClick={handleResetNominal}
              className="px-3 py-1.5 bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Restore Nominal</span>
            </button>
          </div>

          {alertFeed.length > 0 && (
            <button
              onClick={handleExportAlertLog}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-slate-700 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Alert Feed ({alertFeed.length})</span>
            </button>
          )}
        </div>

        {/* 4. Real-time Alert Feed Log */}
        {alertFeed.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-slate-800/80 text-xs font-mono">
            <div className="flex items-center justify-between text-slate-400">
              <span className="font-bold uppercase tracking-wider text-[10px]">Real-Time Triggered Alert Feed</span>
              <span>{alertFeed.length} recorded events</span>
            </div>
            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {alertFeed.map((alert) => (
                <div
                  key={alert.id}
                  className={`p-2.5 rounded-lg border flex items-center justify-between gap-3 ${
                    alert.severity === 'CRITICAL'
                      ? 'bg-rose-950/20 border-rose-900/60 text-rose-200'
                      : 'bg-amber-950/20 border-amber-900/60 text-amber-200'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        alert.severity === 'CRITICAL' ? 'bg-rose-900 text-rose-200' : 'bg-amber-900 text-amber-200'
                      }`}
                    >
                      {alert.severity}
                    </span>
                    <span className="font-bold text-slate-100">{alert.metric}:</span>
                    <span className="truncate">{alert.message}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 shrink-0 flex items-center gap-2">
                    <span>{new Date(alert.timestamp).toLocaleTimeString()}</span>
                    {alert.acknowledged ? (
                      <span className="text-emerald-400 flex items-center gap-0.5">
                        <CheckCircle2 className="w-3 h-3" /> Ack
                      </span>
                    ) : (
                      <span className="text-amber-400 font-bold">ACTIVE</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
