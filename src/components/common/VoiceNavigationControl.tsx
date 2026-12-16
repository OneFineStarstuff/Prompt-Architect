import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Mic,
  MicOff,
  Radio,
  CheckCircle2,
  Navigation,
  Compass,
  ArrowRight,
  HelpCircle,
  X,
  Volume2
} from 'lucide-react';
import { useGovernance } from '../../contexts/GovernanceContext';

interface PageRoute {
  path: string;
  name: string;
  keywords: string[];
}

const BRIEFING_PAGES: PageRoute[] = [
  { path: '/dashboard', name: 'Supervisory Brief', keywords: ['dashboard', 'brief', 'briefing', 'home', 'main', 'overview'] },
  { path: '/risk-indices', name: 'Systemic Risk Telemetry', keywords: ['risk', 'indices', 'telemetry', 'systemic', 's-sys', 'drift'] },
  { path: '/compliance', name: 'Compliance Matrix', keywords: ['compliance', 'matrix', 'regimes', 'eu ai act', 'dora', 'nist'] },
  { path: '/governance-stacks', name: 'Governance Stacks', keywords: ['governance', 'stacks', 'stack', 'sentinel', 'omni'] },
  { path: '/control-domains', name: 'Control Domains', keywords: ['control', 'domains', 'cd-01', 'subcontrols'] },
  { path: '/cryptographic-integrity', name: 'Cryptographic Integrity', keywords: ['crypto', 'cryptographic', 'integrity', 'pqc', 'fips', 'worm', 'zk'] },
  { path: '/digital-twin', name: 'Digital Twin Panels', keywords: ['twin', 'digital twin', 'panels', 'drills', 'replay'] },
  { path: '/scenario-planner', name: 'Scenario Planner', keywords: ['scenario', 'scenarios', 'planner', 'simulator', 'dissolution'] },
  { path: '/constitutional', name: 'Constitutional Invariants', keywords: ['constitutional', 'invariants', 'invariants', 'treaty', 'tla'] },
  { path: '/submission-packages', name: 'Submission Packages', keywords: ['submission', 'packages', 'package', 'oscal', 'filing'] },
  { path: '/long-horizon', name: 'Long-Horizon & Ω-GAR', keywords: ['long horizon', 'horizon', 'omega', 'gar', 'infinity'] }
];

export const VoiceNavigationControl: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { role, recordAuditEvent } = useGovernance();

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [lastCommand, setLastCommand] = useState<string | null>(null);
  const [commandFeedback, setCommandFeedback] = useState<string | null>(null);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isSupported, setIsSupported] = useState(true);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const isListeningRef = useRef(false);

  // Audible confirmation using SpeechSynthesis
  const speakConfirmation = useCallback((text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.05;
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
      } catch {
        // Fallback silently if audio context restricted
      }
    }
  }, []);

  // Process transcript to match commands
  const handleVoiceCommand = useCallback((rawText: string) => {
    const text = rawText.toLowerCase().trim();
    setLastCommand(rawText);

    // 1. Next / Previous cycling
    if (text.includes('next page') || text.includes('toggle next') || text.includes('forward')) {
      const currentIndex = BRIEFING_PAGES.findIndex((p) => p.path === location.pathname);
      const nextIndex = (currentIndex + 1) % BRIEFING_PAGES.length;
      const target = BRIEFING_PAGES[nextIndex];
      setCommandFeedback(`Navigating to ${target.name}`);
      speakConfirmation(`Opening ${target.name}`);
      navigate(target.path);
      void recordAuditEvent({
        eventType: 'USER_INTERVENTION',
        severity: 'NOMINAL',
        targetResource: `VOICE_NAVIGATION (${target.path})`,
        actionSummary: `Hands-free voice toggle forward to ${target.name}`
      });
      return;
    }

    if (text.includes('previous page') || text.includes('toggle previous') || text.includes('go back') || text.includes('back')) {
      const currentIndex = BRIEFING_PAGES.findIndex((p) => p.path === location.pathname);
      const prevIndex = (currentIndex - 1 + BRIEFING_PAGES.length) % BRIEFING_PAGES.length;
      const target = BRIEFING_PAGES[prevIndex];
      setCommandFeedback(`Navigating to ${target.name}`);
      speakConfirmation(`Opening ${target.name}`);
      navigate(target.path);
      void recordAuditEvent({
        eventType: 'USER_INTERVENTION',
        severity: 'NOMINAL',
        targetResource: `VOICE_NAVIGATION (${target.path})`,
        actionSummary: `Hands-free voice toggle backward to ${target.name}`
      });
      return;
    }

    // 2. Direct page matching
    for (const page of BRIEFING_PAGES) {
      const isMatch = page.keywords.some((kw) => text.includes(kw));
      if (isMatch) {
        setCommandFeedback(`Navigating to ${page.name}`);
        speakConfirmation(`Opening ${page.name}`);
        navigate(page.path);
        void recordAuditEvent({
          eventType: 'USER_INTERVENTION',
          severity: 'NOMINAL',
          targetResource: `VOICE_NAVIGATION (${page.path})`,
          actionSummary: `Voice-activated hands-free navigation to ${page.name} via command "${rawText}"`
        });
        return;
      }
    }

    // Unmatched command feedback
    setCommandFeedback(`Command not recognized: "${rawText}"`);
    setTimeout(() => setCommandFeedback(null), 3000);
  }, [location.pathname, navigate, recordAuditEvent, speakConfirmation]);

  // Setup Web Speech Recognition
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          const finalTranscript = event.results[i][0].transcript;
          setTranscript(finalTranscript);
          handleVoiceCommand(finalTranscript);
        } else {
          interim += event.results[i][0].transcript;
        }
      }
      if (interim) {
        setTranscript(interim);
      }
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (event: any) => {
      if (event.error !== 'no-speech') {
        setCommandFeedback(`Mic error: ${event.error}`);
        setTimeout(() => setCommandFeedback(null), 3000);
      }
    };

    recognition.onend = () => {
      // Auto restart if still supposed to be listening
      if (isListeningRef.current) {
        try {
          recognition.start();
        } catch {
          // ignore already started error
        }
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [handleVoiceCommand]);

  const toggleListening = async () => {
    if (!isSupported) {
      alert('Speech Recognition is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    if (isListening) {
      isListeningRef.current = false;
      setIsListening(false);
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setCommandFeedback('Voice navigation paused');
      setTimeout(() => setCommandFeedback(null), 2000);
    } else {
      try {
        // Request microphone permission if not yet granted
        if (navigator.mediaDevices?.getUserMedia) {
          await navigator.mediaDevices.getUserMedia({ audio: true });
        }
        isListeningRef.current = true;
        setIsListening(true);
        setTranscript('');
        setCommandFeedback('Listening for voice commands (e.g. "go to compliance")...');
        recognitionRef.current.start();
      } catch (err) {
        console.warn('Microphone permission or speech recognition error:', err);
        setCommandFeedback('Microphone permission required');
        setTimeout(() => setCommandFeedback(null), 3000);
      }
    }
  };

  return (
    <div className="relative flex items-center gap-1.5 font-mono">
      {/* Listening status button */}
      <button
        type="button"
        onClick={toggleListening}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition-all cursor-pointer ${
          isListening
            ? 'bg-rose-950/80 text-rose-300 border-rose-600 shadow-sm shadow-rose-900/50 animate-pulse'
            : 'bg-gray-800 hover:bg-gray-700 text-gray-300 border-gray-700'
        }`}
        title={isListening ? 'Click to pause voice command listening' : 'Click to enable hands-free voice page navigation (Microphone API)'}
      >
        {isListening ? (
          <>
            <Radio className="w-3.5 h-3.5 text-rose-400 animate-spin" />
            <span className="hidden xl:inline">Voice Nav (Live)</span>
          </>
        ) : (
          <>
            <Mic className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden xl:inline">Voice Nav</span>
          </>
        )}
      </button>

      {/* Help trigger */}
      <button
        type="button"
        onClick={() => setIsHelpOpen(!isHelpOpen)}
        className="p-1 rounded text-gray-400 hover:text-gray-200 hover:bg-gray-800 transition-colors"
        title="View available hands-free voice commands"
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>

      {/* Active Voice Command HUD / Feedback Toast */}
      {isListening && (
        <div className="absolute right-0 top-12 z-50 w-72 p-3 rounded-xl bg-gray-950 border border-indigo-700 shadow-2xl space-y-2 text-xs font-mono animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center justify-between text-[11px] text-indigo-400 font-bold border-b border-gray-800 pb-1.5">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              <span>HANDS-FREE LISTENING</span>
            </span>
            <button
              onClick={() => setIsListening(false)}
              className="text-gray-400 hover:text-gray-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="text-gray-300 text-[11px]">
            {transcript ? (
              <span className="text-cyan-300 italic">"{transcript}"</span>
            ) : (
              <span className="text-gray-400">Say a command, e.g. "go to compliance", "next page"...</span>
            )}
          </div>

          {commandFeedback && (
            <div className="p-1.5 rounded bg-indigo-950/80 border border-indigo-800 text-indigo-300 text-[10px] flex items-center gap-1.5">
              <Navigation className="w-3 h-3 text-cyan-400 shrink-0" />
              <span className="truncate">{commandFeedback}</span>
            </div>
          )}
        </div>
      )}

      {/* Help Modal */}
      {isHelpOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="relative w-full max-w-lg rounded-2xl bg-gray-950 border border-gray-800 p-5 space-y-4 shadow-2xl text-xs font-mono text-gray-200">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <div className="flex items-center gap-2">
                <Mic className="w-4 h-4 text-indigo-400" />
                <h3 className="font-bold text-gray-100 uppercase">
                  Hands-Free Voice Navigation Commands
                </h3>
              </div>
              <button
                onClick={() => setIsHelpOpen(false)}
                className="p-1 text-gray-400 hover:text-gray-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-gray-400 text-[11px] leading-relaxed">
              Activate the microphone to toggle through briefing modules completely hands-free. The system supports natural spoken cues and directional switching.
            </p>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              <div className="p-2.5 rounded-lg bg-gray-900 border border-gray-800 space-y-1">
                <span className="text-indigo-400 font-bold block">Page Navigation Commands:</span>
                <div className="grid grid-cols-2 gap-1.5 text-[11px] text-gray-300">
                  <div>• "Go to Dashboard"</div>
                  <div>• "Open Risk Indices"</div>
                  <div>• "Compliance Matrix"</div>
                  <div>• "Governance Stacks"</div>
                  <div>• "Control Domains"</div>
                  <div>• "Cryptographic Integrity"</div>
                  <div>• "Digital Twin Panels"</div>
                  <div>• "Scenario Planner"</div>
                  <div>• "Constitutional Invariants"</div>
                  <div>• "Submission Packages"</div>
                  <div>• "Long-Horizon Arc"</div>
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-gray-900 border border-gray-800 space-y-1">
                <span className="text-cyan-400 font-bold block">Relative Step Commands:</span>
                <div className="text-[11px] text-gray-300 space-y-0.5">
                  <div>• "Next page" / "Forward" — Advance to next briefing view</div>
                  <div>• "Previous page" / "Go back" — Return to previous briefing view</div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-gray-800">
              <button
                onClick={() => setIsHelpOpen(false)}
                className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs transition-colors"
              >
                Close Guide
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
