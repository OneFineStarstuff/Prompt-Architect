import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Play, Sparkles, Terminal, CheckCircle2, AlertTriangle } from 'lucide-react';
import { GIENPhase } from '../../types/gien';

export interface VoiceWhatIfIntent {
  rawTranscript: string;
  mode: 'risk-mitigation' | 'policy-propagation' | 'phase-transitions';
  scenarioType?: string;
  targetPhase?: GIENPhase;
  preservationMode?: 'STRICT' | 'ADAPTIVE' | 'EMERGENCY';
  timelineMonths?: number;
  summary: string;
}

interface ScenarioVoiceCommanderProps {
  onInitiateScenario: (intent: VoiceWhatIfIntent) => void;
}

const EXAMPLE_WHAT_IF_COMMANDS = [
  'What if we simulate the Omega-GAR dissolution arc under strict invariant mode?',
  'What if we run a Phase VII transition over 48 months with strict preservation?',
  'What if we test OPA Rego policy propagation for EU AI Act and DORA?',
  'What if we run the Risk Mitigation simulator against G-SRI stress shocks?',
];

export function parseWhatIfTranscript(text: string): VoiceWhatIfIntent {
  const lower = text.toLowerCase();

  // Extract timeline months if mentioned (e.g., "48 months")
  const monthsMatch = lower.match(/(\d{1,3})\s*months?/);
  const timelineMonths = monthsMatch
    ? Math.min(120, Math.max(1, parseInt(monthsMatch[1], 10)))
    : undefined;

  let preservationMode: 'STRICT' | 'ADAPTIVE' | 'EMERGENCY' | undefined;
  if (/emergency|circuit|safeguard/.test(lower)) preservationMode = 'EMERGENCY';
  else if (/adaptive|flexible|dynamic/.test(lower)) preservationMode = 'ADAPTIVE';
  else if (/strict|zero[-\s]tolerance/.test(lower)) preservationMode = 'STRICT';

  if (/dissolution|omega[-\s]?gar|epitaph|invocation/.test(lower)) {
    return {
      rawTranscript: text,
      mode: 'phase-transitions',
      scenarioType: 'dissolution-arc',
      targetPhase: 'Ω-GAR',
      preservationMode: preservationMode ?? 'STRICT',
      timelineMonths,
      summary: 'Initiating Ω-GAR Dissolution Arc Monte Carlo simulation',
    };
  }

  if (/interstellar|beacon|corpus|handoff/.test(lower)) {
    return {
      rawTranscript: text,
      mode: 'phase-transitions',
      scenarioType: 'interstellar-handoff',
      targetPhase: 'VIII',
      preservationMode: preservationMode ?? 'STRICT',
      timelineMonths,
      summary: 'Initiating Interstellar Governance Handoff simulation',
    };
  }

  if (/codex|successor/.test(lower)) {
    return {
      rawTranscript: text,
      mode: 'phase-transitions',
      scenarioType: 'codex-activation',
      targetPhase: 'Ω-GAR',
      preservationMode,
      timelineMonths,
      summary: 'Initiating Successor Codex Activation verification',
    };
  }

  if (/invariant stress|ci-00|adversarial|failure/.test(lower)) {
    return {
      rawTranscript: text,
      mode: 'phase-transitions',
      scenarioType: 'invariant-stress',
      preservationMode: preservationMode ?? 'EMERGENCY',
      timelineMonths,
      summary: 'Initiating Constitutional Invariant Stress simulation',
    };
  }

  if (/phase\s*(vii|7|viii|8|ix|9|x|10|xi|11|xii|12)|phase transition|transition/.test(lower)) {
    let targetPhase: GIENPhase = 'VII';
    if (/viii|8/.test(lower)) targetPhase = 'VIII';
    else if (/ix|9/.test(lower)) targetPhase = 'IX';
    else if (/omega/.test(lower)) targetPhase = 'Ω-GAR';
    return {
      rawTranscript: text,
      mode: 'phase-transitions',
      scenarioType: 'phase-transition',
      targetPhase,
      preservationMode: preservationMode ?? 'STRICT',
      timelineMonths,
      summary: `Initiating Phase Transition to Phase ${targetPhase}${timelineMonths ? ` (${timelineMonths} months)` : ''}`,
    };
  }

  if (/opa|rego|policy propagation|wasserstein|dora|eu ai act|rtee|clamp/.test(lower)) {
    return {
      rawTranscript: text,
      mode: 'policy-propagation',
      summary: 'Switching to OPA/Rego Policy Constraint Propagation Simulator',
    };
  }

  return {
    rawTranscript: text,
    mode: 'risk-mitigation',
    summary: 'Switching to Risk Mitigation Simulator (D3.js G-SRI Projection)',
  };
}

export const ScenarioVoiceCommander: React.FC<ScenarioVoiceCommanderProps> = ({
  onInitiateScenario,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [commandInput, setCommandInput] = useState('');
  const [speechSupported, setSpeechSupported] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [lastIntent, setLastIntent] = useState<VoiceWhatIfIntent | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const win = window as any;
    const SpeechRecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) {
      setSpeechSupported(false);
    }
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const executeTextScenario = (rawText: string) => {
    const clean = rawText.trim();
    if (!clean) return;
    const intent = parseWhatIfTranscript(clean);
    setLastIntent(intent);
    setStatusMessage(intent.summary);
    onInitiateScenario(intent);
  };

  const toggleListening = () => {
    const win = window as any;
    const SpeechRecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) {
      setSpeechSupported(false);
      setStatusMessage(
        'Web Speech API unavailable in this browser context. Type or pick a What-If scenario below.'
      );
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setStatusMessage('Listening via Web Speech API... Describe your What-If scenario.');
      };

      recognition.onresult = (event: any) => {
        let interim = '';
        let finalText = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const piece = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) finalText += piece;
          else interim += piece;
        }
        const combined = (finalText || interim).trim();
        setTranscript(combined);
        setCommandInput(combined);
        if (finalText.trim()) {
          executeTextScenario(finalText.trim());
        }
      };

      recognition.onerror = (event: any) => {
        setIsListening(false);
        setStatusMessage(`Speech recognition error (${event.error || 'unknown'}). Use typed fallback below.`);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setStatusMessage('Unable to start microphone session. Use typed fallback below.');
    }
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    executeTextScenario(commandInput);
  };

  return (
    <div className="p-4 rounded-xl bg-gray-900 border border-indigo-800/60 space-y-3 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className={`p-2 rounded-lg border ${
              isListening
                ? 'bg-rose-950/70 border-rose-500 text-rose-300'
                : 'bg-indigo-950/60 border-indigo-700 text-indigo-300'
            }`}
          >
            {isListening ? <Mic className="w-4 h-4" /> : <Terminal className="w-4 h-4" />}
          </div>
          <div>
            <h2 className="text-xs font-mono font-bold text-gray-100 uppercase tracking-wider flex items-center gap-2">
              <span>Voice-to-Text &ldquo;What-If&rdquo; Scenario Initiator (Web Speech API)</span>
            </h2>
            <p className="text-[11px] text-gray-400">
              Speak or enter a natural-language &ldquo;What-If&rdquo; directive to configure and launch a policy or phase simulation.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleListening}
          className={`px-3.5 py-2 rounded-lg text-xs font-mono font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            isListening
              ? 'bg-rose-600 hover:bg-rose-500 text-white'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white'
          }`}
        >
          {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
          <span>{isListening ? 'Stop Listening' : 'Speak What-If Scenario'}</span>
        </button>
      </div>

      <form onSubmit={handleSubmitForm} className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={commandInput}
          onChange={(e) => setCommandInput(e.target.value)}
          placeholder='e.g. "What if we simulate Omega-GAR dissolution arc under strict mode?"'
          className="flex-1 bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-xs font-mono text-gray-100 placeholder-gray-500 outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={!commandInput.trim()}
          className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Play className="w-3.5 h-3.5" />
          <span>Initiate Simulation</span>
        </button>
      </form>

      {/* Quick What-If Presets */}
      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
        <span className="text-gray-400 flex items-center gap-1 mr-1">
          <Sparkles className="w-3 h-3 text-indigo-400" /> Voice Directives:
        </span>
        {EXAMPLE_WHAT_IF_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => {
              setCommandInput(cmd);
              setTranscript(cmd);
              executeTextScenario(cmd);
            }}
            className="px-2 py-1 rounded bg-gray-950 hover:bg-indigo-950/60 text-gray-300 hover:text-indigo-200 border border-gray-800 hover:border-indigo-700 transition-colors cursor-pointer text-left"
          >
            &ldquo;{cmd}&rdquo;
          </button>
        ))}
      </div>

      {/* Status / Parsed Intent Readout */}
      {(statusMessage || !speechSupported || transcript) && (
        <div className="p-2.5 rounded-lg bg-gray-950 border border-gray-800 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
          <div className="flex items-center gap-2 text-gray-300">
            {lastIntent ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            ) : !speechSupported ? (
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            ) : (
              <Mic className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            )}
            <span>
              {statusMessage ||
                (!speechSupported
                  ? 'Browser Web Speech API not exposed; typed command dispatch ready.'
                  : '')}
            </span>
          </div>
          {lastIntent && (
            <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-950/70 border border-indigo-800 text-indigo-300">
              Mode: {lastIntent.mode}
              {lastIntent.scenarioType ? ` · ${lastIntent.scenarioType}` : ''}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
