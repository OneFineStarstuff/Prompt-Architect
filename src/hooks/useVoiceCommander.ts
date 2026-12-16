import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../components/ui/Toast';
import { useTheme } from '../contexts/ThemeContext';
import { useGovernance } from '../contexts/GovernanceContext';

interface IWindow extends Window {
  SpeechRecognition?: new () => ISpeechRecognition;
  webkitSpeechRecognition?: new () => ISpeechRecognition;
}

interface ISpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((event: ISpeechRecognitionEvent) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface ISpeechRecognitionEvent {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    [index: number]: { transcript: string };
  }>;
}

export interface VoiceSessionLog {
  id: string;
  timestamp: string;
  command: string;
  intent: string;
  actionTaken: string;
  status: 'EXECUTED' | 'HALTED' | 'QUERY_ANSWERED';
  sSys: number;
  hash: string;
}

export interface UseVoiceCommanderReturn {
  isListening: boolean;
  isSupported: boolean;
  transcript: string;
  lastCommand: string | null;
  voiceFeedbackEnabled: boolean;
  setVoiceFeedbackEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  isEmergencyStopped: boolean;
  sessionLogs: VoiceSessionLog[];
  liveSSys: number;
  liveGSri: number;
  startListening: () => boolean;
  stopListening: () => void;
  toggleListening: () => boolean;
  executeCommand: (rawCmd: string) => void;
  toggleEmergencyStop: () => void;
  clearLogs: () => void;
}

const ROUTE_COMMANDS: Array<{ keywords: string[]; path: string; label: string }> = [
  { keywords: ['dashboard', 'home', 'overview'], path: '/dashboard', label: 'Supervisory Dashboard' },
  { keywords: ['risk index', 'risk indices', 'telemetry', 'g-sri', 'gsri'], path: '/risk-indices', label: 'Systemic Risk Indices' },
  { keywords: ['compliance', 'matrix', 'oscal', 'heatmap'], path: '/compliance', label: 'Compliance Matrix' },
  { keywords: ['governance stack', 'stacks', 'omni-sentinel'], path: '/governance-stacks', label: 'Governance Stacks' },
  { keywords: ['control domain', 'domains'], path: '/control-domains', label: 'Control Domains' },
  { keywords: ['cryptographic', 'integrity', 'worm', 'ledger', 'merkle'], path: '/cryptographic-integrity', label: 'Cryptographic Integrity' },
  { keywords: ['digital twin', 'twin'], path: '/digital-twin', label: 'Supervisory Digital Twin' },
  { keywords: ['scenario', 'simulator', 'planner', 'mitigation'], path: '/scenario-planner', label: 'Scenario & Risk Mitigation Planner' },
  { keywords: ['constitutional', 'invariants', 'treaty'], path: '/constitutional', label: 'Constitutional Invariants' },
  { keywords: ['prompt architect', 'prompt studio', 'prompt'], path: '/prompt-architect', label: 'Prompt Architect Studio' },
  { keywords: ['submission', 'package', 'filing', '17a-4'], path: '/submission-packages', label: 'Submission Package Builder' },
  { keywords: ['long horizon', 'epoch', 'omega'], path: '/long-horizon', label: 'Long-Horizon Epochs' },
];

export function useVoiceCommander(): UseVoiceCommanderReturn {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [lastCommand, setLastCommand] = useState<string | null>(null);
  const [voiceFeedbackEnabled, setVoiceFeedbackEnabled] = useState(true);
  const [isSupported, setIsSupported] = useState(true);
  const [sessionLogs, setSessionLogs] = useState<VoiceSessionLog[]>(() => {
    try {
      const saved = localStorage.getItem('omni_voice_session_logs');
      return saved
        ? JSON.parse(saved)
        : [
            {
              id: 'vlog-001',
              timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
              command: 'system status query',
              intent: 'QUERY_STATUS',
              actionTaken: 'Reported S_sys 0.0412 and G-SRI 0.0284 (Nominal)',
              status: 'QUERY_ANSWERED',
              sSys: 0.0412,
              hash: '0x8f2a1b9c3d4e5f60',
            },
          ];
    } catch {
      return [];
    }
  });

  const [isEmergencyStopped, setIsEmergencyStopped] = useState<boolean>(() => {
    return localStorage.getItem('omni_emergency_stopped') === 'true';
  });

  const recognitionRef = useRef<ISpeechRecognition | null>(null);
  const executeCommandRef = useRef<(cmd: string) => void>(() => {});
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { toggleTheme } = useTheme();
  const { liveRiskIndices, overallGovernancePosture, recordAuditEvent } = useGovernance();

  useEffect(() => {
    try {
      localStorage.setItem('omni_voice_session_logs', JSON.stringify(sessionLogs));
    } catch {
      // ignore storage errors
    }
  }, [sessionLogs]);

  const sSysItem = liveRiskIndices.find((r) => r.id === 's_sys' || r.symbol === 'S_sys');
  const gSriItem = liveRiskIndices.find((r) => r.id === 'g_sri' || r.symbol === 'G-SRI');
  const liveSSys = sSysItem ? sSysItem.currentValue : 0.0412;
  const liveGSri = gSriItem ? gSriItem.currentValue : 0.0284;

  const speakFeedback = useCallback(
    (text: string) => {
      if (!voiceFeedbackEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.pitch = 1.0;
        utterance.rate = 1.05;
        window.speechSynthesis.speak(utterance);
      } catch {
        // ignore speech synthesis issues
      }
    },
    [voiceFeedbackEnabled]
  );

  const logVoiceEvent = useCallback(
    (
      commandText: string,
      intent: string,
      actionTaken: string,
      status: VoiceSessionLog['status']
    ) => {
      const newLog: VoiceSessionLog = {
        id: `vlog-${Date.now()}`,
        timestamp: new Date().toISOString(),
        command: commandText,
        intent,
        actionTaken,
        status,
        sSys: liveSSys,
        hash:
          '0x' +
          Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
      };
      setSessionLogs((prev) => [newLog, ...prev].slice(0, 50));
      void recordAuditEvent({
        eventType: status === 'HALTED' ? 'USER_INTERVENTION' : 'BRIEFING_ACCESS',
        severity: status === 'HALTED' ? 'CRITICAL' : 'NOMINAL',
        targetResource: `/voice-commander (${intent})`,
        actionSummary: `Voice Command "${commandText}": ${actionTaken}`,
      });
    },
    [liveSSys, recordAuditEvent]
  );

  const toggleEmergencyStop = useCallback(() => {
    const nextState = !isEmergencyStopped;
    setIsEmergencyStopped(nextState);
    localStorage.setItem('omni_emergency_stopped', String(nextState));
    window.dispatchEvent(new CustomEvent('omni:emergency-stop', { detail: { stopped: nextState } }));

    if (nextState) {
      speakFeedback(
        'Critical alert: Global emergency stop engaged. All autonomous inference pipelines halted.'
      );
      addToast('EMERGENCY STOP ENGAGED: All autonomous agent pipelines halted.', 'error');
      logVoiceEvent(
        'emergency stop procedure',
        'EMERGENCY_LOCKDOWN',
        'Hard security lockdown executed across all GIEN agent enclaves',
        'HALTED'
      );
    } else {
      speakFeedback('Emergency stop disengaged. Operational systems returned to nominal status.');
      addToast('Emergency stop released. System returned to nominal state.', 'success');
      logVoiceEvent(
        'disengage emergency stop',
        'RESUME_OPERATIONS',
        'Security interlock released by supervisory authority',
        'EXECUTED'
      );
    }
  }, [isEmergencyStopped, speakFeedback, addToast, logVoiceEvent]);

  const executeCommand = useCallback(
    (rawCmd: string) => {
      const cmd = rawCmd.trim().toLowerCase();
      if (!cmd) return;
      setLastCommand(cmd);

      // 1. Emergency Stop / Lockdown
      if (
        cmd.includes('emergency stop') ||
        cmd.includes('halt') ||
        cmd.includes('kill switch') ||
        cmd.includes('abort all') ||
        cmd.includes('lockdown')
      ) {
        if (!isEmergencyStopped) {
          toggleEmergencyStop();
        } else {
          speakFeedback('Emergency stop is already active.');
          addToast('Emergency stop is currently engaged.', 'warning');
        }
        return;
      }

      // 2. Resume / Disengage Stop
      if (
        cmd.includes('resume') ||
        cmd.includes('disengage stop') ||
        cmd.includes('clear stop') ||
        cmd.includes('unfreeze')
      ) {
        if (isEmergencyStopped) {
          toggleEmergencyStop();
        } else {
          speakFeedback('System is already running in nominal mode.');
          addToast('System already nominal.', 'info');
        }
        return;
      }

      // 3. Governance Action: System Status & Telemetry Query
      if (
        cmd.includes('status') ||
        cmd.includes('check system') ||
        cmd.includes('how is') ||
        cmd.includes('telemetry report')
      ) {
        const response = `GIEN status is ${overallGovernancePosture}. S_sys is ${liveSSys.toFixed(4)} and G-SRI is ${liveGSri.toFixed(4)}.`;
        speakFeedback(response);
        addToast(
          `Status: S_sys = ${liveSSys.toFixed(4)} · G-SRI = ${liveGSri.toFixed(4)} · ${overallGovernancePosture}`,
          'info'
        );
        logVoiceEvent(cmd, 'SYSTEM_STATUS_QUERY', response, 'QUERY_ANSWERED');
        return;
      }

      // 4. Governance Action: Run Stress Simulation / Export Dossier Event
      if (cmd.includes('export') || cmd.includes('download package')) {
        navigate('/submission-packages');
        window.dispatchEvent(new CustomEvent('omni:voice-action', { detail: { action: 'export-package', cmd } }));
        speakFeedback('Opening Submission Package Builder for regulatory export.');
        addToast('Voice Action: Opened Submission Package Builder', 'info');
        logVoiceEvent(cmd, 'REGULATORY_EXPORT', 'Navigated to Submission Packages for export', 'EXECUTED');
        return;
      }

      // 5. Theme Toggle
      if (cmd.includes('toggle theme') || cmd.includes('dark mode') || cmd.includes('light mode')) {
        toggleTheme();
        speakFeedback('Interface theme toggled.');
        addToast('Voice Command: Theme toggled', 'info');
        logVoiceEvent(cmd, 'THEME_TOGGLE', 'Interface appearance toggled', 'EXECUTED');
        return;
      }

      // 6. Platform Navigation Commands
      const matchedRoute = ROUTE_COMMANDS.find((r) => r.keywords.some((kw) => cmd.includes(kw)));
      if (matchedRoute) {
        navigate(matchedRoute.path);
        speakFeedback(`Navigating to ${matchedRoute.label}.`);
        addToast(`Voice Navigation: ${matchedRoute.label}`, 'info');
        logVoiceEvent(cmd, 'NAVIGATION', `Navigated to ${matchedRoute.label} (${matchedRoute.path})`, 'EXECUTED');
        return;
      }

      // 7. Unmatched general supervisory transcript
      speakFeedback(`Command logged: ${cmd}`);
      addToast(`Voice phrase logged: "${cmd}"`, 'info');
      logVoiceEvent(cmd, 'SUPERVISORY_NOTE', 'Recorded verbal supervisory phrase', 'EXECUTED');
    },
    [
      isEmergencyStopped,
      toggleEmergencyStop,
      speakFeedback,
      addToast,
      overallGovernancePosture,
      liveSSys,
      liveGSri,
      logVoiceEvent,
      navigate,
      toggleTheme,
    ]
  );

  useEffect(() => {
    executeCommandRef.current = executeCommand;
  }, [executeCommand]);

  useEffect(() => {
    const customWindow = window as unknown as IWindow;
    const SpeechRecognitionCtor = customWindow.SpeechRecognition || customWindow.webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      setIsSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: ISpeechRecognitionEvent) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);

        if (event.results[event.results.length - 1]?.isFinal) {
          executeCommandRef.current(currentTranscript);
        }
      };

      recognition.onerror = (event: { error?: string }) => {
        if (event.error !== 'no-speech') {
          console.warn('Voice command recognition error:', event.error);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } catch {
      setIsSupported(false);
    }

    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore abort error
      }
    };
  }, []);

  const startListening = useCallback(() => {
    if (!isSupported || !recognitionRef.current) {
      addToast('Browser Speech Recognition API unavailable; use quick command input instead.', 'warning');
      return false;
    }
    setTranscript('');
    try {
      recognitionRef.current.start();
      return true;
    } catch {
      return false;
    }
  }, [isSupported, addToast]);

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore stop error
    }
    setIsListening(false);
  }, []);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
      return false;
    }
    return startListening();
  }, [isListening, startListening, stopListening]);

  const clearLogs = useCallback(() => {
    setSessionLogs([]);
  }, []);

  return {
    isListening,
    isSupported,
    transcript,
    lastCommand,
    voiceFeedbackEnabled,
    setVoiceFeedbackEnabled,
    isEmergencyStopped,
    sessionLogs,
    liveSSys,
    liveGSri,
    startListening,
    stopListening,
    toggleListening,
    executeCommand,
    toggleEmergencyStop,
    clearLogs,
  };
}
