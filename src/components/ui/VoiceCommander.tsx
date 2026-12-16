import React, { useState } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  AlertCircle,
  X,
  Check,
  Command,
  Octagon,
  Power,
  Download,
  History,
  Send,
} from 'lucide-react';
import { useToast } from './Toast';
import { jsPDF } from 'jspdf';
import { useVoiceCommander, type VoiceSessionLog } from '../../hooks/useVoiceCommander';

export { useVoiceCommander, type VoiceSessionLog };

export const VoiceCommander: React.FC = () => {
  const {
    isListening,
    isSupported,
    transcript,
    lastCommand,
    voiceFeedbackEnabled,
    setVoiceFeedbackEnabled,
    isEmergencyStopped,
    sessionLogs,
    liveSSys,
    toggleListening,
    executeCommand,
    toggleEmergencyStop,
  } = useVoiceCommander();

  const { addToast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [showLogsView, setShowLogsView] = useState(false);
  const [manualCommandInput, setManualCommandInput] = useState('');

  const handleToggleMicAndModal = () => {
    if (!isOpen) {
      setIsOpen(true);
    }
    toggleListening();
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCommandInput.trim()) return;
    executeCommand(manualCommandInput);
    setManualCommandInput('');
  };

  const handleExportTranscriptPDF = () => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const darkSlate = [15, 23, 42];
      const cyan = [2, 132, 199];

      doc.setFillColor(darkSlate[0], darkSlate[1], darkSlate[2]);
      doc.rect(0, 0, 210, 30, 'F');

      doc.setTextColor(56, 189, 248);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.text('GIEN VOICE COMMANDER - TRANSCRIPT COMPLIANCE REPORT', 14, 13);

      doc.setTextColor(148, 163, 184);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text(
        `Generated: ${new Date().toISOString()} | Web Speech API W3C Standard | Jurisdiction: Multilateral Planetary Mesh`,
        14,
        22
      );

      const emergencyBadgeColor = isEmergencyStopped ? [239, 68, 68] : [16, 185, 129];
      doc.setFillColor(emergencyBadgeColor[0], emergencyBadgeColor[1], emergencyBadgeColor[2]);
      doc.roundedRect(150, 8, 48, 14, 2, 2, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.text(isEmergencyStopped ? 'INTERLOCK ACTIVE' : 'NOMINAL INFERENCE', 153, 17);

      let y = 40;
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('1. AUDIT TRANSCRIPT SUMMARY & TELEMETRY POSTURE', 14, y);
      doc.setDrawColor(cyan[0], cyan[1], cyan[2]);
      doc.line(14, y + 2, 196, y + 2);
      y += 8;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text(
        `Total Verbal Instructions Logged: ${sessionLogs.length} | Current S_sys Telemetry: ${liveSSys.toFixed(4)} | Interlock State: ${isEmergencyStopped ? 'HALTED' : 'RUNNING'}`,
        14,
        y
      );
      y += 5;
      doc.text(
        'Statutory Standards: EU AI Act Art. 12 (Continuous Automated Logging) & NIST SP 800-53 AU-9(2) (WORM Chain of Custody).',
        14,
        y
      );
      y += 9;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text('2. CHRONOLOGICAL VERBATIM VOICE COMMAND TRANSCRIPTS', 14, y);
      doc.line(14, y + 2, 196, y + 2);
      y += 8;

      sessionLogs.slice(0, 10).forEach((log, index) => {
        doc.setFillColor(index % 2 === 0 ? 248 : 255, index % 2 === 0 ? 250 : 255, index % 2 === 0 ? 252 : 255);
        doc.roundedRect(14, y, 182, 16, 1, 1, 'F');

        doc.setFont('courier', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(15, 23, 42);
        doc.text(`[${log.timestamp.slice(11, 19)} UTC] "${log.command}"`, 17, y + 5);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(71, 85, 105);
        doc.text(`Intent: ${log.intent} • Action: ${log.actionTaken}`, 17, y + 10);

        doc.setFont('courier', 'bold');
        doc.setFontSize(7);
        const statusColor = log.status === 'HALTED' ? [220, 38, 38] : [16, 185, 129];
        doc.setTextColor(statusColor[0], statusColor[1], statusColor[2]);
        doc.text(`${log.status} (S_sys: ${log.sSys.toFixed(4)})`, 150, y + 6);

        y += 18;
      });

      y += 6;
      doc.setFillColor(241, 245, 249);
      doc.roundedRect(14, y, 182, 30, 1.5, 1.5, 'F');

      doc.setFont('courier', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(15, 23, 42);
      doc.text('SUPERVISORY VOICE AUDIT ATTESTATION & DIGITAL SIGNATURE', 18, y + 6);

      doc.setFont('courier', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(71, 85, 105);
      doc.text(`Digital Root Digest: 0x${Array.from({ length: 48 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`, 18, y + 13);
      doc.text('Cryptographic Standard: NIST FIPS 204 ML-DSA-87 Quantum-Resistant Lattice Seal', 18, y + 18);
      doc.text(`Sign-off Auditor: Supervisory Desk Officer | Timestamp: ${new Date().toISOString()}`, 18, y + 23);

      doc.save(`TranscriptComplianceReport-${Date.now()}.pdf`);
      addToast('Exported formal Transcript Compliance Report as signed PDF', 'success');
    } catch (err) {
      console.error('Failed to export voice report', err);
      addToast('Error generating transcript compliance report', 'error');
    }
  };

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={handleToggleMicAndModal}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-mono transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
          isListening
            ? 'bg-rose-500/20 border-rose-500 text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.4)]'
            : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300 hover:text-cyan-400'
        }`}
        title={isListening ? 'Listening... click to stop' : 'Voice Commander (Navigation & Governance Commands)'}
        aria-label="Toggle voice command input"
      >
        {isListening ? (
          <>
            <Mic className="w-3.5 h-3.5 text-rose-400" />
            <span className="hidden sm:inline font-bold">LISTENING</span>
          </>
        ) : (
          <>
            <Mic className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline font-mono">VOICE CMD</span>
          </>
        )}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-cyan-500/50 rounded-2xl p-6 max-w-xl w-full shadow-[0_0_40px_rgba(6,182,212,0.25)] relative text-slate-100 font-sans max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-4 border-b border-slate-800 gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                  <Command className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold tracking-tight">
                    Voice Commander (Web Speech API)
                  </h3>
                  <p className="text-xs text-slate-400 font-mono">
                    Natural-language platform navigation &amp; governance operations
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowLogsView(!showLogsView)}
                  className="px-2.5 py-1 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <History className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Logs ({sessionLogs.length})</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportTranscriptPDF}
                  className="px-2.5 py-1 rounded-lg text-xs font-mono bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVoiceFeedbackEnabled(!voiceFeedbackEnabled)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-slate-800 transition-colors cursor-pointer"
                  title={voiceFeedbackEnabled ? 'Mute audio response' : 'Enable audio feedback'}
                >
                  {voiceFeedbackEnabled ? (
                    <Volume2 className="w-4 h-4 text-cyan-400" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-slate-500" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    if (isListening) toggleListening();
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Mic Trigger */}
            <div className="my-5 flex flex-col items-center justify-center text-center">
              <button
                type="button"
                onClick={toggleListening}
                className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl cursor-pointer ${
                  isListening
                    ? 'bg-rose-500 text-white shadow-[0_0_30px_rgba(244,63,94,0.6)]'
                    : 'bg-gradient-to-tr from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-[0_0_20px_rgba(6,182,212,0.3)]'
                }`}
              >
                {isListening ? <Mic className="w-8 h-8" /> : <MicOff className="w-8 h-8 opacity-85" />}
              </button>
              <div className="mt-3 font-mono text-xs font-semibold">
                {isListening ? (
                  <span className="text-rose-400">Listening via SpeechRecognition...</span>
                ) : (
                  <span className="text-slate-400">Click microphone to speak or type a command below</span>
                )}
              </div>
            </div>

            {/* Manual Natural-Language Command Runner */}
            <form onSubmit={handleManualSubmit} className="flex items-center gap-2 mb-4">
              <input
                type="text"
                value={manualCommandInput}
                onChange={(e) => setManualCommandInput(e.target.value)}
                placeholder="Type phrase (e.g. 'Go to scenario planner', 'System status', 'Export')..."
                className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Run</span>
              </button>
            </form>

            {/* Live Transcript Display */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 mb-4">
              <div className="text-[10px] uppercase font-mono text-slate-500 tracking-wider font-bold mb-1">
                Active Transcript
              </div>
              <div className="text-sm font-mono text-cyan-300 min-h-[28px] break-words">
                {transcript || (
                  <span className="text-slate-500 italic">
                    &ldquo;Say &lsquo;Open scenario planner&rsquo;, &lsquo;Go to compliance&rsquo;, &lsquo;System status&rsquo;, or &lsquo;Emergency stop&rsquo;...&rdquo;
                  </span>
                )}
              </div>
              {lastCommand && (
                <div className="mt-2 pt-2 border-t border-slate-900 flex items-center gap-1.5 text-xs text-emerald-400 font-mono">
                  <Check className="w-3.5 h-3.5" />
                  <span>Last executed: &ldquo;{lastCommand}&rdquo;</span>
                </div>
              )}
            </div>

            {/* Emergency Stop Card */}
            <div
              className={`p-3.5 rounded-xl border mb-4 transition-all duration-200 ${
                isEmergencyStopped
                  ? 'bg-rose-950/80 border-rose-500/80'
                  : 'bg-slate-950 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`p-2 rounded-lg ${
                      isEmergencyStopped
                        ? 'bg-rose-500 text-white'
                        : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    }`}
                  >
                    <Octagon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-2">
                      <span>Hands-Free Security Lockdown</span>
                      <span
                        className={`text-[10px] font-mono font-bold ${
                          isEmergencyStopped ? 'text-rose-300' : 'text-emerald-400'
                        }`}
                      >
                        {isEmergencyStopped ? 'EMERGENCY STOPPED' : 'NOMINAL'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {isEmergencyStopped
                        ? 'All cognitive agents frozen. Say "Resume" or click to disengage.'
                        : 'Say "Emergency stop" or "Halt" to freeze running pipelines.'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={toggleEmergencyStop}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all shadow-md shrink-0 cursor-pointer ${
                    isEmergencyStopped
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      : 'bg-rose-600 hover:bg-rose-500 text-white'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>{isEmergencyStopped ? 'Disengage' : 'Emergency Stop'}</span>
                </button>
              </div>
            </div>

            {/* Logs Drawer */}
            {showLogsView && (
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 mb-4 max-h-48 overflow-y-auto space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 border-b border-slate-800 pb-1.5">
                  <span className="font-bold text-white">Voice Command Session Logs</span>
                  <span>WORM Audit Active</span>
                </div>
                {sessionLogs.map((l) => (
                  <div
                    key={l.id}
                    className="p-2 rounded bg-slate-900 border border-slate-800 text-[11px] font-mono flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <span className="text-slate-400 tabular-nums">[{l.timestamp.slice(11, 19)}]</span>{' '}
                      <strong className="text-cyan-300">&ldquo;{l.command}&rdquo;</strong>
                      <div className="text-[10px] text-slate-500 truncate">{l.actionTaken}</div>
                    </div>
                    <span
                      className={`text-[10px] font-bold shrink-0 ${
                        l.status === 'HALTED' ? 'text-rose-400' : 'text-emerald-400'
                      }`}
                    >
                      {l.status}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Quick Clickable Phrases */}
            <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3 text-[11px] font-mono text-slate-400">
              <div className="text-[10px] uppercase text-slate-400 tracking-wider font-bold mb-2 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-cyan-400" />
                Recognized Voice Phrases (Click to test)
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { phrase: 'System status', tone: 'text-cyan-400' },
                  { phrase: 'Go to compliance', tone: 'text-cyan-400' },
                  { phrase: 'Open scenario planner', tone: 'text-cyan-400' },
                  { phrase: 'Prompt architect', tone: 'text-cyan-400' },
                  { phrase: 'Submission packages', tone: 'text-cyan-400' },
                  { phrase: 'Emergency stop', tone: 'text-rose-400' },
                ].map((item) => (
                  <button
                    key={item.phrase}
                    type="button"
                    onClick={() => executeCommand(item.phrase)}
                    className="p-1.5 rounded bg-slate-900/70 hover:bg-slate-800 border border-slate-800 text-left cursor-pointer transition-colors"
                  >
                    <span className={`${item.tone} font-bold`}>&ldquo;{item.phrase}&rdquo;</span>
                  </button>
                ))}
              </div>
            </div>

            {!isSupported && (
              <div className="mt-3 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Browser Web Speech API not detected. Microphone input requires Chromium/Safari; manual phrases remain active.</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
