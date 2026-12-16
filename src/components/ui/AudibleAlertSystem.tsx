import React, { useState, useEffect, useRef } from 'react';
import { 
  Volume2, VolumeX, BellRing, Play, Square, Settings2, 
  AlertTriangle, ShieldAlert, Sparkles, Mic, Activity
} from 'lucide-react';
import { useToast } from './Toast';

export interface AudibleAlertSystemProps {
  currentPDoom: number;
  criticalThreshold?: number;
  onContainmentTriggered?: () => void;
}

export const AudibleAlertSystem: React.FC<AudibleAlertSystemProps> = ({
  currentPDoom,
  criticalThreshold = 0.040,
  onContainmentTriggered
}) => {
  const [isMuted, setIsMuted] = useState(false);
  const [threshold, setThreshold] = useState<number>(criticalThreshold);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [simulatedPDoom, setSimulatedPDoom] = useState<number>(currentPDoom);
  const [hasSpeechSupport, setHasSpeechSupport] = useState(true);
  const [speechRate, setSpeechRate] = useState(1.0);
  const [speechPitch, setSpeechPitch] = useState(0.95);
  const [alertCooldown, setAlertCooldown] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [lastSpokenMessage, setLastSpokenMessage] = useState<string | null>(null);

  const lastAlertTimeRef = useRef<number>(0);
  const isSpeakingRef = useRef<boolean>(false);
  const { addToast } = useToast();

  // Check Web Speech API availability
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setHasSpeechSupport(false);
    }
  }, []);

  // Update simulated value when prop changes
  useEffect(() => {
    setSimulatedPDoom(currentPDoom);
  }, [currentPDoom]);

  // Vocal Announcement Trigger
  const triggerVoiceAlert = (message: string, isManualTest = false) => {
    if (!hasSpeechSupport || (isMuted && !isManualTest)) {
      if (isMuted && !isManualTest) {
        addToast(`[MUTED] Systemic vocal alert suppressed: ${message}`, 'warning');
      }
      return;
    }

    const now = Date.now();
    // Cooldown check for automatic triggers (15 seconds)
    if (!isManualTest && now - lastAlertTimeRef.current < 15000) {
      return;
    }

    try {
      window.speechSynthesis.cancel(); // cancel any pending utterances

      const utterance = new SpeechSynthesisUtterance(message);
      utterance.rate = speechRate;
      utterance.pitch = speechPitch;
      utterance.volume = 1.0;

      // Select high quality voice if available
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(
        (v) => (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Daniel') || v.name.includes('Samantha') || v.lang === 'en-US') && v.lang.startsWith('en')
      );
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
        isSpeakingRef.current = true;
        setLastSpokenMessage(message);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        isSpeakingRef.current = false;
      };

      utterance.onerror = (e) => {
        console.warn('Speech synthesis error:', e);
        setIsSpeaking(false);
        isSpeakingRef.current = false;
      };

      window.speechSynthesis.speak(utterance);
      lastAlertTimeRef.current = now;

      if (!isManualTest) {
        setAlertCooldown(true);
        setTimeout(() => setAlertCooldown(false), 15000);
      }
    } catch (err) {
      console.error('Speech synthesis failure:', err);
    }
  };

  const cancelSpeech = () => {
    if (hasSpeechSupport) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      isSpeakingRef.current = false;
      addToast('Audible notification silenced.', 'info');
    }
  };

  // Monitor p(doom) excursions against the threshold
  useEffect(() => {
    if (simulatedPDoom >= threshold && !alertCooldown && !isSpeakingRef.current) {
      const msg = `Critical Alert. Systemic risk index p-doom has exceeded threshold at ${simulatedPDoom.toFixed(4)}. Immediate containment intervention recommended.`;
      triggerVoiceAlert(msg);
      addToast(`[AUDIBLE ALERT] Critical p(doom) index threshold breached: ${simulatedPDoom.toFixed(4)} >= ${threshold.toFixed(4)}`, 'error');
    }
  }, [simulatedPDoom, threshold, alertCooldown]);

  const handleTestAlert = () => {
    triggerVoiceAlert(
      `Voice alert system online. Testing systemic risk supervisory broadcast. Target threshold set to ${threshold.toFixed(4)}. All synthesis channels nominal.`,
      true
    );
    addToast('Playing test speech alert via Web Speech API...', 'info');
  };

  const handleSimulateThresholdBreach = () => {
    const spikedValue = threshold + 0.015;
    setSimulatedPDoom(spikedValue);
    addToast(`Simulated sudden risk spike: p(doom) = ${spikedValue.toFixed(4)} (Threshold: ${threshold.toFixed(4)})`, 'error');
  };

  const handleResetPDoom = () => {
    setSimulatedPDoom(currentPDoom);
    cancelSpeech();
    addToast(`Reset p(doom) telemetry to baseline (${currentPDoom.toFixed(4)}).`, 'success');
  };

  const isExceeded = simulatedPDoom >= threshold;

  return (
    <div className={`p-5 rounded-xl border transition-all ${
      isExceeded 
        ? 'bg-red-950/40 border-red-500/60 shadow-[0_0_20px_rgba(239,68,68,0.15)]' 
        : 'bg-slate-900 border-slate-800 shadow-lg'
    }`}>
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className={`p-2 rounded-lg ${isExceeded ? 'bg-red-900/60 text-red-300' : 'bg-slate-800 text-cyan-400'}`}>
            <BellRing className={`w-5 h-5 ${isSpeaking ? 'animate-bounce text-amber-300' : ''}`} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-slate-100 text-sm flex items-center gap-2">
                Audible Vocal Notification Engine (Web Speech API)
              </h3>
              {isSpeaking && (
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-950 text-amber-300 border border-amber-800 flex items-center gap-1 animate-pulse">
                  <Mic className="w-3 h-3" /> VOCALIZING NOW
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              High-assurance acoustic speech alerts for critical p(doom) and S_sys supervisory thresholds.
            </p>
          </div>
        </div>

        {/* Top Controls */}
        <div className="flex items-center gap-2 font-mono text-xs">
          {isSpeaking ? (
            <button
              onClick={cancelSpeech}
              className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold flex items-center gap-1.5 transition-colors shadow-md"
            >
              <Square className="w-3.5 h-3.5 fill-current" /> Silence Vocalizer
            </button>
          ) : (
            <button
              onClick={handleTestAlert}
              disabled={!hasSpeechSupport}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5 fill-current" /> Test Vocal Alert
            </button>
          )}

          <button
            onClick={() => {
              setIsMuted(!isMuted);
              if (!isMuted) cancelSpeech();
              addToast(isMuted ? 'Speech notifications unmuted.' : 'Speech notifications muted.', 'info');
            }}
            className={`p-2 rounded-lg border transition-colors ${
              isMuted 
                ? 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-slate-200' 
                : 'bg-cyan-950/70 border-cyan-700/60 text-cyan-300 hover:bg-cyan-900/80'
            }`}
            title={isMuted ? 'Unmute voice alerts' : 'Mute voice alerts'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`p-2 rounded-lg border transition-colors ${
              showSettings ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
            title="Configure Speech Parameters"
          >
            <Settings2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Threshold Status Bar & Breach Simulation */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex justify-between items-center">
          <div>
            <span className="text-[10px] text-slate-500 uppercase block">Active p(doom) Value</span>
            <span className={`text-base font-bold ${isExceeded ? 'text-red-400' : 'text-cyan-400'}`}>
              {simulatedPDoom.toFixed(4)}
            </span>
          </div>
          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
            isExceeded ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
          }`}>
            {isExceeded ? 'CRITICAL EXCURSION' : 'WITHIN BOUNDS'}
          </span>
        </div>

        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex justify-between items-center">
          <div>
            <span className="text-[10px] text-slate-500 uppercase block">Audible Trigger Threshold</span>
            <span className="text-base font-bold text-amber-400">
              {threshold.toFixed(4)}
            </span>
          </div>
          <select
            value={threshold}
            onChange={(e) => setThreshold(parseFloat(e.target.value))}
            className="bg-slate-900 border border-slate-700 text-slate-200 rounded px-2 py-1 text-xs focus:outline-none focus:border-cyan-500"
          >
            <option value={0.030}>0.0300 (Strict)</option>
            <option value={0.040}>0.0400 (Default)</option>
            <option value={0.050}>0.0500 (Elevated)</option>
            <option value={0.080}>0.0800 (Catastrophic)</option>
          </select>
        </div>

        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex items-center gap-2">
          {isExceeded ? (
            <button
              onClick={handleResetPDoom}
              className="flex-1 py-1.5 px-2.5 rounded bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-emerald-500/30 text-xs font-bold transition-colors"
            >
              Reset to Baseline
            </button>
          ) : (
            <button
              onClick={handleSimulateThresholdBreach}
              className="flex-1 py-1.5 px-2.5 rounded bg-red-950/80 hover:bg-red-900 text-red-300 border border-red-800 text-xs font-bold transition-colors flex items-center justify-center gap-1"
            >
              <AlertTriangle className="w-3 h-3" /> Simulate Risk Spike
            </button>
          )}

          {onContainmentTriggered && (
            <button
              onClick={onContainmentTriggered}
              className="py-1.5 px-3 rounded bg-amber-950/80 hover:bg-amber-900 text-amber-300 border border-amber-800 text-xs font-bold transition-colors"
              title="Trigger Containment Protocols"
            >
              Contain
            </button>
          )}
        </div>
      </div>

      {/* Expanded Speech Configuration Panel */}
      {showSettings && (
        <div className="mt-4 p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3 font-mono text-xs">
          <div className="flex justify-between items-center text-slate-300 font-bold border-b border-slate-800 pb-2">
            <span>Speech Synthesis Synthesizer Parameters</span>
            <span className="text-[10px] text-slate-500">HTML5 SpeechSynthesis Engine</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>Vocal Speed Rate: {speechRate.toFixed(2)}x</span>
                <span className="text-[10px] text-slate-500">0.5x - 2.0x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.05"
                value={speechRate}
                onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>Synthesizer Pitch: {speechPitch.toFixed(2)}</span>
                <span className="text-[10px] text-slate-500">0.5 - 1.5</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="1.5"
                step="0.05"
                value={speechPitch}
                onChange={(e) => setSpeechPitch(parseFloat(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>
          </div>

          {lastSpokenMessage && (
            <div className="pt-2 text-[11px] text-slate-400">
              <span className="text-slate-500">Last Vocalized Buffer: </span>
              <span className="text-slate-300 italic">"{lastSpokenMessage}"</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
