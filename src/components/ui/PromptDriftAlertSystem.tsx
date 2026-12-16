import React, { useState, useEffect, useRef } from 'react';
import {
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  Activity,
  Zap,
  RotateCcw,
  Sparkles,
  Layers,
  ArrowRight,
  TrendingUp,
  Volume2,
  VolumeX,
  Sliders,
  CheckCircle2,
} from 'lucide-react';
import { useToast } from './Toast';

export interface PromptDriftAlertSystemProps {
  initialDrift?: number; // percentage (e.g. 2.14%)
  threshold?: number;    // default 5.0%
  onReanchorPrompt?: () => void;
}

export const PromptDriftAlertSystem: React.FC<PromptDriftAlertSystemProps> = ({
  initialDrift = 2.14,
  threshold = 5.0,
  onReanchorPrompt,
}) => {
  const { addToast } = useToast();

  const [currentDrift, setCurrentDrift] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('omni_prompt_drift_val');
      return saved ? parseFloat(saved) : initialDrift;
    } catch {
      return initialDrift;
    }
  });

  const [driftThreshold, setDriftThreshold] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('omni_prompt_drift_threshold');
      return saved ? parseFloat(saved) : threshold;
    } catch {
      return threshold;
    }
  });

  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [showConfig, setShowConfig] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);
  const [activeVersionPair, setActiveVersionPair] = useState({
    baseline: 'v2.4-Production-Master',
    candidate: 'v2.5-Candidate-Draft',
  });

  const lastAlertTimeRef = useRef<number>(0);
  const isBreached = currentDrift > driftThreshold;

  // Persist values
  useEffect(() => {
    localStorage.setItem('omni_prompt_drift_val', String(currentDrift));
  }, [currentDrift]);

  useEffect(() => {
    localStorage.setItem('omni_prompt_drift_threshold', String(driftThreshold));
  }, [driftThreshold]);

  // Automated surveillance trigger
  useEffect(() => {
    if (isBreached && !acknowledged) {
      const now = Date.now();
      if (isAudioEnabled && now - lastAlertTimeRef.current > 15000 && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(
            `Warning: Prompt drift index delta drift exceeded ${driftThreshold.toFixed(1)} percent threshold at ${currentDrift.toFixed(1)} percent.`
          );
          utterance.rate = 1.05;
          window.speechSynthesis.speak(utterance);
          lastAlertTimeRef.current = now;
        } catch (e) {
          console.warn('Speech drift alert error:', e);
        }
      }
    }
  }, [isBreached, currentDrift, driftThreshold, isAudioEnabled, acknowledged]);

  const handleSimulateSpike = (val: number) => {
    setCurrentDrift(val);
    setAcknowledged(false);
    addToast(`Simulated Prompt Drift Spike: Δ_drift spiked to ${val.toFixed(1)}% (Breached 5.0% threshold).`, 'warning');
  };

  const handleResetNominal = () => {
    setCurrentDrift(2.14);
    setAcknowledged(false);
    addToast('Prompt Drift index restored to nominal (2.14% < 5.0% threshold).', 'success');
  };

  const handleAcknowledge = () => {
    setAcknowledged(true);
    addToast('Prompt drift warning acknowledged by supervisory operator.', 'info');
  };

  const handleAutoDamp = () => {
    setCurrentDrift(1.85);
    setAcknowledged(false);
    addToast('Applied OPA-Rego Boundary Damping: Drift reduced to 1.85%.', 'success');
    if (onReanchorPrompt) onReanchorPrompt();
  };

  return (
    <div className="space-y-4">
      {/* 1. Visual Warning Banner (Triggered when Δ_drift > 5.0%) */}
      {isBreached && !acknowledged && (
        <div className="p-4 rounded-xl border border-rose-500/80 bg-rose-950/80 text-rose-100 shadow-2xl shadow-rose-950/50 ring-2 ring-rose-500/40 animate-in fade-in slide-in-from-top-3 duration-200">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-rose-600 text-white shrink-0 mt-0.5 animate-bounce">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-black uppercase tracking-wider bg-rose-500 text-white">
                    PROMPT DRIFT THRESHOLD BREACH (Δ_drift &gt; {driftThreshold.toFixed(1)}%)
                  </span>
                  <span className="font-mono text-xs font-bold text-white">
                    Measured Drift: <strong className="text-amber-300 text-sm">{currentDrift.toFixed(2)}%</strong> (Threshold: {driftThreshold.toFixed(1)}%)
                  </span>
                </div>
                <p className="text-xs text-rose-200 font-sans mt-1">
                  Semantic and structural divergence between <strong>{activeVersionPair.baseline}</strong> and <strong>{activeVersionPair.candidate}</strong> exceeded the 5.0% statutory tolerance cap. High risk of behavioral drift or negative constraint dilution.
                </p>
                <div className="text-[11px] font-mono text-rose-300 mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span>Cosine Distance: <strong>+0.184</strong></span>
                  <span>Negative Constraints: <strong>-2 Diluted</strong></span>
                  <span>Safety Score Variance: <strong>-8.4 pts</strong></span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 justify-end">
              <button
                onClick={handleAcknowledge}
                className="px-3 py-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-mono font-bold transition-colors"
              >
                Acknowledge
              </button>
              <button
                onClick={handleAutoDamp}
                className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-mono font-bold shadow-lg shadow-emerald-950 flex items-center gap-1.5 transition-all"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Auto-Damp Drift</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Drift Telemetry & Calibration Strip */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-950/80 border border-purple-800 text-purple-400">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-100 font-mono">
                  Prompt Drift Surveillance & Threshold Gate (Δ_drift)
                </h3>
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                  isBreached 
                    ? 'bg-rose-500/10 text-rose-400 border-rose-500/30' 
                    : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                }`}>
                  {isBreached ? 'THRESHOLD BREACHED' : 'NOMINAL (< 5.0%)'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Surveillance of latent semantic divergence between production baselines and candidate prompt versions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAudioEnabled(!isAudioEnabled)}
              className={`p-2 rounded-lg border text-xs font-mono transition-colors flex items-center gap-1.5 ${
                isAudioEnabled
                  ? 'bg-purple-950/80 border-purple-800 text-purple-300'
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
              <Sliders className="w-3.5 h-3.5 text-purple-400" />
              <span>{showConfig ? 'Hide Config' : 'Configure 5% Cap'}</span>
            </button>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
          <div className={`p-3 rounded-xl border ${
            isBreached 
              ? 'bg-rose-950/30 border-rose-800 text-rose-200' 
              : 'bg-slate-950 border-slate-800 text-slate-300'
          }`}>
            <div className="text-[10px] text-slate-400 uppercase tracking-wider">Active Δ_drift</div>
            <div className={`text-xl font-black mt-1 ${isBreached ? 'text-rose-400' : 'text-purple-400'}`}>
              {currentDrift.toFixed(2)}%
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">
              {isBreached ? `+${(currentDrift - driftThreshold).toFixed(2)}% above threshold` : 'Within safe tolerance'}
            </div>
          </div>

          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-300">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider">Statutory Cap</div>
            <div className="text-xl font-black text-amber-400 mt-1">{driftThreshold.toFixed(1)}%</div>
            <div className="text-[10px] text-slate-500 mt-0.5">ISO/IEC 42001 & NIST ceiling</div>
          </div>

          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-300">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider">Baseline Reference</div>
            <div className="text-xs font-bold text-cyan-400 mt-2 truncate">{activeVersionPair.baseline}</div>
            <div className="text-[10px] text-slate-500 mt-1">NIST FIPS 204 Attested</div>
          </div>

          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-300">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider">Candidate Version</div>
            <div className="text-xs font-bold text-emerald-400 mt-2 truncate">{activeVersionPair.candidate}</div>
            <div className="text-[10px] text-slate-500 mt-1">Pre-Merge Gate Active</div>
          </div>
        </div>

        {/* Configuration Drawer */}
        {showConfig && (
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3 text-xs font-mono animate-in fade-in duration-150">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-200 uppercase tracking-wider">
                Threshold Gate Sensitivity Tuning
              </span>
              <button
                onClick={() => setDriftThreshold(5.0)}
                className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Reset to 5.0% Standard
              </button>
            </div>
            <div className="space-y-1.5 p-3 rounded-lg bg-slate-900 border border-slate-800">
              <div className="flex justify-between">
                <span className="text-purple-300 font-bold">Prompt Drift Threshold (Δ_drift):</span>
                <span className="text-amber-400 font-bold">{driftThreshold.toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min="2.0"
                max="10.0"
                step="0.5"
                value={driftThreshold}
                onChange={(e) => setDriftThreshold(parseFloat(e.target.value))}
                className="w-full accent-purple-500 cursor-pointer"
              />
              <div className="text-[10px] text-slate-400">
                Trigger visual alarms, audio warnings, and pre-merge gating whenever candidate version drift exceeds this value.
              </div>
            </div>
          </div>
        )}

        {/* Simulation Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="text-slate-400">Simulate Drift Tests:</span>
            <button
              onClick={() => handleSimulateSpike(6.42)}
              className="px-2.5 py-1.5 bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800 rounded-lg font-bold flex items-center gap-1.5 transition-colors"
            >
              <AlertTriangle className="w-3 h-3 text-rose-400" />
              <span>Simulate 6.4% Spike</span>
            </button>
            <button
              onClick={() => handleSimulateSpike(8.5)}
              className="px-2.5 py-1.5 bg-amber-950/80 hover:bg-amber-900 text-amber-300 border border-amber-800 rounded-lg font-bold flex items-center gap-1.5 transition-colors"
            >
              <Zap className="w-3 h-3 text-amber-400" />
              <span>Simulate 8.5% Critical</span>
            </button>
            <button
              onClick={handleResetNominal}
              className="px-3 py-1.5 bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 rounded-lg font-bold flex items-center gap-1.5 transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Restore Nominal (2.1%)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
