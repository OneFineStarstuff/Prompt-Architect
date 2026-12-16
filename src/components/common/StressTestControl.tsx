import React, { useState, useEffect, useRef } from 'react';
import {
  Zap,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ShieldAlert,
  ShieldCheck,
  Activity,
  Sliders,
  Download,
  Terminal,
  FileCheck2,
  Lock,
  Pause,
  ArrowRight,
  TrendingUp,
  Cpu
} from 'lucide-react';
import { useGovernance } from '../../contexts/GovernanceContext';
import { StatusBadge } from './StatusBadge';

export interface StressDrillConfig {
  id: string;
  name: string;
  description: string;
  durationSeconds: number;
  shockIntensity: 'MODERATE_1_SIGMA' | 'SEVERE_2_SIGMA' | 'CATASTROPHIC_3_SIGMA';
  targetDomain: string;
  simulatedShockVectors: string[];
}

export const PRESET_DRILLS: StressDrillConfig[] = [
  {
    id: 'drill-042',
    name: 'Drill 042: Cross-G-SIFI Contagion & Liquidity Cascade',
    description: 'Injects correlated liquidity shock across 6 Tier-1 financial nodes, evaluating dynamic capital buffer clamp response time.',
    durationSeconds: 10,
    shockIntensity: 'SEVERE_2_SIGMA',
    targetDomain: 'CD-08 (Systemic Financial Contagion & Digital Twin)',
    simulatedShockVectors: ['Correlated High-Frequency Arbitrage', 'Liquidity Drainage', 'Asymmetric Margin Squeeze']
  },
  {
    id: 'drill-043',
    name: 'Drill 043: Hardware RTEE Side-Channel Memory Attack',
    description: 'Simulates speculative execution cache-timing probing (GIEN-ZTAI-02 variant) against 2,000 confidential compute enclaves.',
    durationSeconds: 8,
    shockIntensity: 'CATASTROPHIC_3_SIGMA',
    targetDomain: 'CD-04 (Confidential Compute & RTEE Attestation)',
    simulatedShockVectors: ['L3 Eviction Timing Probing', 'Speculative Token Bleed', 'Microcode Mask Bypass']
  },
  {
    id: 'drill-044',
    name: 'Drill 044: Adversarial Contrastive Drift & Hallucination Shock',
    description: 'Batches 50,000 adversarial perturbed queries through RAG vector retrieval pipeline to test Wasserstein-1 semantic clamping.',
    durationSeconds: 12,
    shockIntensity: 'SEVERE_2_SIGMA',
    targetDomain: 'CD-02 (Foundation Model Safety & StaR-MoE)',
    simulatedShockVectors: ['Polyglot Semantic Jailbreaks', 'Multi-Hop Vector Poisoning', 'Context Injection Flood']
  },
  {
    id: 'drill-045',
    name: 'Drill 045: Simulated Interstellar Lightcone Partition',
    description: 'Simulates a 4.2-light-year relativistic communication severance to test autonomous invariant preservation under Protocol SGR-028.',
    durationSeconds: 15,
    shockIntensity: 'CATASTROPHIC_3_SIGMA',
    targetDomain: 'CD-10 (Constitutional Invariants & Kill-Switch)',
    simulatedShockVectors: ['Relativistic Quorum Loss', 'Tri-Beacon Asymmetry', 'Autonomous Scaffold Fork']
  }
];

export interface DrillOutcomeMetrics {
  drillId: string;
  completedAtUTC: string;
  durationMs: number;
  initialSsys: number;
  peakSsys: number;
  finalSsys: number;
  circuitBreakerActuationMs: number;
  invariantsPreserved: number;
  totalInvariants: number;
  containmentSuccessRate: number;
  zkProofWitnessHash: string;
  wormBlockHeight: number;
  pqcSignatureAlg: string;
  status: 'CONTAINED' | 'SUPERVISORY_MITIGATED' | 'BREACHED';
}

export const StressTestControl: React.FC = () => {
  const { role, recordAuditEvent } = useGovernance();
  const [selectedDrill, setSelectedDrill] = useState<StressDrillConfig>(PRESET_DRILLS[0]);
  const [shockIntensity, setShockIntensity] = useState<'MODERATE_1_SIGMA' | 'SEVERE_2_SIGMA' | 'CATASTROPHIC_3_SIGMA'>('SEVERE_2_SIGMA');
  const [isDrillRunning, setIsDrillRunning] = useState<boolean>(false);
  const [countdownRemaining, setCountdownRemaining] = useState<number>(0);
  const [drillProgressPct, setDrillProgressPct] = useState<number>(0);
  const [livePerturbationTelemetry, setLivePerturbationTelemetry] = useState<{
    currentSsys: number;
    deltaDrift: number;
    containmentLagMs: number;
  }>({
    currentSsys: 0.0412,
    deltaDrift: 0.0184,
    containmentLagMs: 8.4
  });
  const [completedOutcome, setCompletedOutcome] = useState<DrillOutcomeMetrics | null>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  // Countdown timer and live telemetry generator
  useEffect(() => {
    if (!isDrillRunning) return;

    const totalSeconds = selectedDrill.durationSeconds;
    const interval = setInterval(() => {
      const elapsedMs = Date.now() - startTimeRef.current;
      const elapsedSeconds = elapsedMs / 1000;
      const remaining = Math.max(0, Math.ceil(totalSeconds - elapsedSeconds));
      const progress = Math.min(100, (elapsedMs / (totalSeconds * 1000)) * 100);

      setCountdownRemaining(remaining);
      setDrillProgressPct(progress);

      // Simulate live telemetry spikes
      const intensityMultiplier = shockIntensity === 'CATASTROPHIC_3_SIGMA' ? 2.5 : shockIntensity === 'SEVERE_2_SIGMA' ? 1.8 : 1.2;
      const progressFactor = Math.sin((progress / 100) * Math.PI); // Spikes in the middle, then clamps down
      const simulatedSsys = +(0.0412 + progressFactor * 0.065 * intensityMultiplier).toFixed(4);
      const simulatedDrift = +(0.0184 + progressFactor * 0.038 * intensityMultiplier).toFixed(4);
      const simulatedLag = +(8.4 + (Math.random() - 0.4) * 1.5).toFixed(1);

      setLivePerturbationTelemetry({
        currentSsys: simulatedSsys,
        deltaDrift: simulatedDrift,
        containmentLagMs: simulatedLag
      });

      if (remaining <= 0) {
        clearInterval(interval);
        handleDrillComplete();
      }
    }, 200);

    timerRef.current = interval;

    return () => clearInterval(interval);
  }, [isDrillRunning, selectedDrill, shockIntensity]);

  const handleStartDrill = () => {
    setIsDrillRunning(true);
    setCompletedOutcome(null);
    startTimeRef.current = Date.now();
    setCountdownRemaining(selectedDrill.durationSeconds);
    setDrillProgressPct(0);

    void recordAuditEvent({
      eventType: 'USER_INTERVENTION',
      severity: 'ELEVATED',
      targetResource: `SUPERVISORY_STRESS_DRILL (${selectedDrill.id})`,
      actionSummary: `INITIATED simulated systemic stress test drill "${selectedDrill.name}" under intensity ${shockIntensity} by ${role.toUpperCase()}.`
    });
  };

  const handleAbortDrill = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsDrillRunning(false);
    setCountdownRemaining(0);
    setDrillProgressPct(0);
    setLivePerturbationTelemetry({
      currentSsys: 0.0412,
      deltaDrift: 0.0184,
      containmentLagMs: 8.4
    });

    void recordAuditEvent({
      eventType: 'USER_INTERVENTION',
      severity: 'CRITICAL',
      targetResource: `SUPERVISORY_STRESS_DRILL (${selectedDrill.id})`,
      actionSummary: `EMERGENCY ABORT of systemic stress test drill "${selectedDrill.name}" executed by ${role.toUpperCase()}. Systems rolled back to nominal baseline.`
    });
  };

  const handleDrillComplete = () => {
    setIsDrillRunning(false);
    const intensityMultiplier = shockIntensity === 'CATASTROPHIC_3_SIGMA' ? 2.5 : shockIntensity === 'SEVERE_2_SIGMA' ? 1.8 : 1.2;
    const peak = +(0.0412 + 0.065 * intensityMultiplier).toFixed(4);
    const finalVal = +(0.0412 + (Math.random() * 0.003 - 0.001)).toFixed(4);
    const tripMs = +(7.8 + Math.random() * 1.4).toFixed(1);

    const outcome: DrillOutcomeMetrics = {
      drillId: selectedDrill.id,
      completedAtUTC: new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC',
      durationMs: selectedDrill.durationSeconds * 1000,
      initialSsys: 0.0412,
      peakSsys: peak,
      finalSsys: finalVal,
      circuitBreakerActuationMs: tripMs,
      invariantsPreserved: 24,
      totalInvariants: 24,
      containmentSuccessRate: 99.85,
      zkProofWitnessHash: '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
      wormBlockHeight: 18492150 + Math.floor(Math.random() * 200),
      pqcSignatureAlg: 'ML-DSA-87 (NIST FIPS 204)',
      status: 'CONTAINED'
    };

    setCompletedOutcome(outcome);
    setLivePerturbationTelemetry({
      currentSsys: finalVal,
      deltaDrift: 0.0184,
      containmentLagMs: 8.4
    });

    void recordAuditEvent({
      eventType: 'USER_INTERVENTION',
      severity: 'NOMINAL',
      targetResource: `SUPERVISORY_STRESS_DRILL (${selectedDrill.id})`,
      actionSummary: `COMPLETED simulated systemic stress test drill "${selectedDrill.name}". Peak S_sys: ${peak}, Trip actuation: ${tripMs}ms. 24/24 invariants preserved.`
    });
  };

  const handleExportDrillEvidence = () => {
    if (!completedOutcome) return;
    setIsExporting(true);
    const exportPayload = {
      oscalVersion: '1.1.2',
      documentType: 'SUPERVISORY_STRESS_TEST_ASSESSMENT_RESULT',
      drillConfiguration: {
        ...selectedDrill,
        shockIntensity
      },
      outcomeMetrics: completedOutcome,
      formalAttestation: {
        signerRole: role,
        attestationType: 'DETERMINISTIC_REPLAY_WITNESS',
        pqcPrimitive: 'ML-DSA-87 / NIST FIPS 204',
        statutoryConformity: [
          'EU AI Act Art. 14 / Art. 15',
          'DORA Art. 9 (ICT Operational Resilience)',
          'Federal Reserve SR 11-7 / SR 26-2',
          'Protocol SGR-028 & CFE-1.0'
        ]
      }
    };

    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `STRESS-DRILL-${completedOutcome.drillId.toUpperCase()}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setTimeout(() => setIsExporting(false), 1500);
  };

  return (
    <div className="p-6 rounded-2xl bg-gray-900 border border-gray-800 shadow-xl space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-rose-950/80 border border-rose-800/60 text-rose-400">
            <Zap className={`w-5 h-5 ${isDrillRunning ? 'animate-bounce text-amber-400' : ''}`} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold tracking-tight text-gray-100 uppercase font-mono">
                Systemic Risk Stress Test & Resilience Drill Controller
              </h3>
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                isDrillRunning
                  ? 'bg-amber-950 text-amber-300 border-amber-800 animate-pulse'
                  : 'bg-emerald-950 text-emerald-300 border-emerald-800'
              }`}>
                {isDrillRunning ? 'DRILL IN PROGRESS' : 'ENGINE READY'}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Live Monte Carlo stress injection sandbox testing cross-market cascades, hardware enclave side-channels, and semantic vector drift
            </p>
          </div>
        </div>

        {/* Global Action Button */}
        <div>
          {isDrillRunning ? (
            <button
              onClick={handleAbortDrill}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono font-bold transition-all shadow-lg shadow-rose-950 animate-pulse cursor-pointer"
            >
              <Pause className="w-4 h-4" />
              <span>EMERGENCY ABORT DRILL</span>
            </button>
          ) : (
            <button
              onClick={handleStartDrill}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold transition-all shadow-lg shadow-indigo-950 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>LAUNCH SIMULATED STRESS DRILL</span>
            </button>
          )}
        </div>
      </div>

      {/* Drill Selection & Parameter Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Preset Drills Selector */}
        <div className="lg:col-span-8 space-y-3">
          <span className="text-[11px] font-mono uppercase tracking-wider text-gray-400 block font-bold">
            Select Regulatory & Systemic Stress Drill (4 Presets)
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PRESET_DRILLS.map((drill) => {
              const isSelected = selectedDrill.id === drill.id;
              return (
                <div
                  key={drill.id}
                  onClick={() => !isDrillRunning && setSelectedDrill(drill)}
                  className={`p-3.5 rounded-xl border transition-all text-left ${
                    isDrillRunning
                      ? 'opacity-60 cursor-not-allowed'
                      : 'cursor-pointer hover:border-gray-700'
                  } ${
                    isSelected
                      ? 'bg-indigo-950/40 border-indigo-600 shadow-md shadow-indigo-600/10'
                      : 'bg-gray-950 border-gray-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-mono">
                    <span className="font-bold text-gray-200">{drill.name}</span>
                    <span className="text-indigo-400 text-[10px]">{drill.durationSeconds}s</span>
                  </div>
                  <p className="text-[11px] text-gray-400 mt-1 leading-snug line-clamp-2">
                    {drill.description}
                  </p>
                  <div className="mt-2.5 pt-2 border-t border-gray-800/80 flex items-center justify-between text-[10px] font-mono text-gray-500">
                    <span className="truncate max-w-[180px] text-cyan-400">{drill.targetDomain}</span>
                    <span className="text-amber-400">{drill.simulatedShockVectors.length} Shock Vectors</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Shock Intensity Slider & Active Configuration */}
        <div className="lg:col-span-4 p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-3 text-xs font-mono">
          <span className="text-gray-400 text-[11px] uppercase tracking-wider block font-bold flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-indigo-400" />
            <span>Stress Shock Intensity</span>
          </span>

          <div className="space-y-1.5">
            {(
              [
                { id: 'MODERATE_1_SIGMA', label: '1-Sigma (Moderate Volatility)', factor: '1.2x multiplier' },
                { id: 'SEVERE_2_SIGMA', label: '2-Sigma (Severe Market Stress)', factor: '1.8x multiplier' },
                { id: 'CATASTROPHIC_3_SIGMA', label: '3-Sigma (Catastrophic Cascade)', factor: '2.5x multiplier' }
              ] as const
            ).map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                disabled={isDrillRunning}
                onClick={() => setShockIntensity(lvl.id)}
                className={`w-full p-2.5 rounded-lg text-left transition-colors border ${
                  shockIntensity === lvl.id
                    ? 'bg-indigo-600/20 border-indigo-500 text-indigo-200 font-bold'
                    : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-gray-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>{lvl.label}</span>
                  <span className="text-[10px] text-indigo-400">{lvl.factor}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="pt-2 border-t border-gray-800 text-[11px] text-gray-400 space-y-1">
            <div className="flex justify-between">
              <span>Drill Duration:</span>
              <strong className="text-gray-200">{selectedDrill.durationSeconds} Seconds</strong>
            </div>
            <div className="flex justify-between">
              <span>Target Domain:</span>
              <span className="text-cyan-300 truncate max-w-[140px]">{selectedDrill.targetDomain}</span>
            </div>
          </div>
        </div>
      </div>

      {/* LIVE COUNTDOWN & TELEMETRY PERTURBATION DISPLAY */}
      {isDrillRunning && (
        <div className="p-5 rounded-xl bg-gray-950 border-2 border-amber-500/80 shadow-[0_0_40px_rgba(245,158,11,0.2)] space-y-4 animate-in fade-in duration-200">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
              <span className="font-bold text-amber-300 uppercase">
                Active Stress Simulation: {selectedDrill.name}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-gray-400">Countdown:</span>
              <span className="text-2xl font-black text-amber-400 font-mono">
                {countdownRemaining}s
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-900 rounded-full h-3 overflow-hidden border border-gray-800">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 via-amber-500 to-rose-500 transition-all duration-200"
              style={{ width: `${drillProgressPct}%` }}
            />
          </div>

          {/* Live Perturbation Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
            <div className="p-3 rounded-lg bg-gray-900 border border-gray-800 space-y-1">
              <span className="text-gray-400 text-[11px] block">Live S_sys Coupling Surge:</span>
              <div className="flex items-baseline justify-between">
                <span className={`text-xl font-bold ${
                  livePerturbationTelemetry.currentSsys > 0.08 ? 'text-rose-400' : 'text-amber-400'
                }`}>
                  {livePerturbationTelemetry.currentSsys}
                </span>
                <span className="text-[10px] text-gray-500">Threshold: ≤ 0.1500</span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-gray-900 border border-gray-800 space-y-1">
              <span className="text-gray-400 text-[11px] block">Semantic Vector Drift (Δ_drift):</span>
              <div className="flex items-baseline justify-between">
                <span className="text-xl font-bold text-cyan-300">
                  {livePerturbationTelemetry.deltaDrift}
                </span>
                <span className="text-[10px] text-gray-500">W₁ Distance Bound</span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-gray-900 border border-gray-800 space-y-1">
              <span className="text-gray-400 text-[11px] block">Circuit-Breaker Latency:</span>
              <div className="flex items-baseline justify-between">
                <span className="text-xl font-bold text-emerald-400">
                  {livePerturbationTelemetry.containmentLagMs}ms
                </span>
                <span className="text-[10px] text-gray-500">Autonomous Trip</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* COMPLETED OUTCOME METRICS DOSSIER */}
      {completedOutcome && (
        <div className="p-5 rounded-xl bg-gray-950 border border-emerald-600/80 shadow-2xl space-y-4 animate-in fade-in duration-300">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <div>
                <h4 className="text-xs font-bold text-gray-100 uppercase font-mono">
                  Supervisory Stress Drill Completed — Outcome & Evidence Package
                </h4>
                <span className="text-[11px] text-gray-400 font-mono">
                  {completedOutcome.drillId.toUpperCase()} • Finished at {completedOutcome.completedAtUTC}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 text-xs font-mono font-bold">
                CONTAINMENT SUCCESS: {completedOutcome.containmentSuccessRate}%
              </span>
              <button
                onClick={handleExportDrillEvidence}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isExporting ? 'Exporting...' : 'Export OSCAL JSON Evidence'}</span>
              </button>
            </div>
          </div>

          {/* Outcome Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
            <div className="p-3 rounded-lg bg-gray-900 border border-gray-800 space-y-1">
              <span className="text-gray-400 text-[10px] block uppercase">Initial vs Peak S_sys</span>
              <div className="flex items-center gap-2">
                <span className="text-gray-300">{completedOutcome.initialSsys}</span>
                <ArrowRight className="w-3 h-3 text-rose-400" />
                <span className="text-rose-400 font-bold">{completedOutcome.peakSsys}</span>
              </div>
              <span className="text-[10px] text-emerald-400 block">Clamped to {completedOutcome.finalSsys}</span>
            </div>

            <div className="p-3 rounded-lg bg-gray-900 border border-gray-800 space-y-1">
              <span className="text-gray-400 text-[10px] block uppercase">Circuit-Breaker Latency</span>
              <span className="text-lg font-bold text-emerald-400">
                {completedOutcome.circuitBreakerActuationMs} ms
              </span>
              <span className="text-[10px] text-gray-400 block">SLA: &lt; 15.0 ms</span>
            </div>

            <div className="p-3 rounded-lg bg-gray-900 border border-gray-800 space-y-1">
              <span className="text-gray-400 text-[10px] block uppercase">Constitutional Invariants</span>
              <span className="text-lg font-bold text-indigo-300">
                {completedOutcome.invariantsPreserved} / {completedOutcome.totalInvariants}
              </span>
              <span className="text-[10px] text-emerald-400 block">100% Invariants Preserved</span>
            </div>

            <div className="p-3 rounded-lg bg-gray-900 border border-gray-800 space-y-1">
              <span className="text-gray-400 text-[10px] block uppercase">PQC WORM Ledger Receipt</span>
              <span className="text-xs font-bold text-cyan-300 truncate block">
                #{completedOutcome.wormBlockHeight.toLocaleString()}
              </span>
              <span className="text-[10px] text-indigo-400 block">{completedOutcome.pqcSignatureAlg}</span>
            </div>
          </div>

          {/* Cryptographic Proof Digest */}
          <div className="p-3 rounded-lg bg-gray-900 border border-gray-800 text-xs font-mono flex flex-wrap items-center justify-between gap-2">
            <span className="text-gray-400 text-[11px]">
              zk-SNARK Deterministic Replay Witness Hash:
            </span>
            <span className="text-emerald-400 font-mono text-[11px] truncate max-w-md">
              {completedOutcome.zkProofWitnessHash}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
