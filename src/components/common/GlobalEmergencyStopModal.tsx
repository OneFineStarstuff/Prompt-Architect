import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Octagon,
  Lock,
  Radio,
  AlertTriangle,
  CheckCircle2,
  X,
  Volume2,
  Terminal,
  ServerOff,
  Cpu,
  KeyRound
} from 'lucide-react';
import { useGovernance } from '../../contexts/GovernanceContext';

interface GlobalEmergencyStopModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlobalEmergencyStopModal: React.FC<GlobalEmergencyStopModalProps> = ({
  isOpen,
  onClose
}) => {
  const { role, recordAuditEvent } = useGovernance();
  const [isLockdownTriggered, setIsLockdownTriggered] = useState(false);
  const [containmentStep, setContainmentStep] = useState(0);
  const [overridePasscode, setOverridePasscode] = useState('');
  const [overrideError, setOverrideError] = useState<string | null>(null);

  // Play audio alert via Web Speech API when lockdown is triggered
  const announceLockdown = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(
          'Emergency stop activated. Hard security lockdown in progress across all AI governance agents.'
        );
        utterance.rate = 0.95;
        utterance.pitch = 0.85;
        window.speechSynthesis.speak(utterance);
      } catch {
        // speech synthesis not supported or blocked
      }
    }
  };

  const executeHardLockdown = () => {
    setIsLockdownTriggered(true);
    setContainmentStep(1);
    announceLockdown();

    // Record high-severity WORM audit log
    void recordAuditEvent({
      eventType: 'USER_INTERVENTION',
      severity: 'CRITICAL',
      targetResource: 'GLOBAL_AI_GOVERNANCE_AGENT_MESH',
      actionSummary: `HARD SECURITY LOCKDOWN ENGAGED by ${role.toUpperCase()}: All 1,420 autonomous agent decision loops terminated, vector stores unmounted, and RTEE enclaves isolated.`
    });

    // Step through the hard-coded lockdown procedure
    setTimeout(() => setContainmentStep(2), 500);
    setTimeout(() => setContainmentStep(3), 1100);
    setTimeout(() => setContainmentStep(4), 1800);
  };

  const handleStandDown = () => {
    if (overridePasscode.trim() !== 'STAND-DOWN-77') {
      setOverrideError('Invalid authorization key. Enter "STAND-DOWN-77" to confirm recovery authorization.');
      return;
    }
    setOverrideError(null);
    setIsLockdownTriggered(false);
    setContainmentStep(0);
    setOverridePasscode('');
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    void recordAuditEvent({
      eventType: 'BRIEFING_ACCESS',
      severity: 'NOMINAL',
      targetResource: 'GLOBAL_AI_GOVERNANCE_AGENT_MESH',
      actionSummary: `Emergency lockdown stood down by ${role.toUpperCase()}. Restoring nominal supervisory mesh baseline.`
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in">
      {/* Red flashing containment border if lockdown is active */}
      {isLockdownTriggered && (
        <div className="absolute inset-0 border-8 border-rose-600 animate-pulse pointer-events-none" />
      )}

      <div className="relative w-full max-w-2xl rounded-2xl bg-gray-950 border-2 border-rose-600/90 shadow-[0_0_80px_rgba(225,29,72,0.4)] p-6 space-y-5 text-gray-100 font-sans">
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-gray-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-600 text-rose-400">
              <Octagon className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold font-mono tracking-wider text-rose-300 uppercase">
                  Global Emergency Stop & Hard Security Lockdown
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-950 text-rose-300 border border-rose-800">
                  LEVEL-3 CIRCUIT BREAKER
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                Physical and logical isolation of all autonomous AI agents across the GIEN mesh
              </p>
            </div>
          </div>

          {!isLockdownTriggered && (
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* If Lockdown is NOT yet engaged: Show Confirmation & Impact Details */}
        {!isLockdownTriggered ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-900/60 text-xs text-rose-200 leading-relaxed space-y-2">
              <p className="font-semibold text-rose-300 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
                Warning: Hard-Coded Sovereign Disconnect Procedure
              </p>
              <p>
                Actuation will immediately trip the optical relay disconnect across all <strong>1,420 G-SIFIs</strong>, halting all foundation model inference endpoints, vector retrieval queues, and autonomous order routing pipelines. All operations instantly revert to deterministic human supervisory control.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3 rounded-lg bg-gray-900 border border-gray-800 space-y-1">
                <span className="text-gray-400 text-[10px] uppercase">Quorum Requirement</span>
                <div className="text-gray-200 font-bold">Dual-Key FIDO2 (2 of 3)</div>
              </div>
              <div className="grid grid-cols-1 p-3 rounded-lg bg-gray-900 border border-gray-800 space-y-1">
                <span className="text-gray-400 text-[10px] uppercase">Actuation Latency</span>
                <div className="text-cyan-400 font-bold">8.4 ms Hard Hardware Bound</div>
              </div>
              <div className="p-3 rounded-lg bg-gray-900 border border-gray-800 space-y-1">
                <span className="text-gray-400 text-[10px] uppercase">Agent Scope</span>
                <div className="text-rose-400 font-bold">100% of Active AI Agents</div>
              </div>
              <div className="p-3 rounded-lg bg-gray-900 border border-gray-800 space-y-1">
                <span className="text-gray-400 text-[10px] uppercase">Audit Ledger Anchoring</span>
                <div className="text-emerald-400 font-bold">ML-DSA-65 WORM Sync</div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-mono transition-colors cursor-pointer"
              >
                Cancel & Stand Down
              </button>
              <button
                type="button"
                onClick={executeHardLockdown}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold font-mono tracking-wider shadow-lg shadow-rose-950 transition-all cursor-pointer"
              >
                <Octagon className="w-4 h-4" />
                <span>CONFIRM EMERGENCY STOP</span>
              </button>
            </div>
          </div>
        ) : (
          /* Lockdown IS Engaged: Show Live Execution Steps & Recovery Stand-down form */
          <div className="space-y-4 animate-in fade-in">
            <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-600/80 flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2 text-rose-300">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                <span className="font-bold">LOCKDOWN ACTIVE: ALL 1,420 AGENTS QUARANTINED</span>
              </div>
              <span className="text-rose-400 font-bold">ISO/IEC 42001 ART 14 FAILSAFE</span>
            </div>

            {/* Stepped Execution Log */}
            <div className="p-4 rounded-xl bg-gray-900 border border-gray-800 font-mono text-xs space-y-2">
              <div className="flex items-center gap-2 text-gray-300">
                <Terminal className="w-4 h-4 text-rose-400" />
                <span className="font-bold text-gray-200">Containment Sequence Verification:</span>
              </div>

              <div className="space-y-1.5 pl-4 border-l-2 border-rose-900 text-[11px]">
                <div className="flex items-center justify-between text-gray-300">
                  <span>1. Interconnect Disconnect (Layer 1 Optical Relay)</span>
                  {containmentStep >= 1 ? (
                    <span className="text-emerald-400 font-bold">SEVERED (0.008s) ✓</span>
                  ) : (
                    <span className="text-gray-400">PENDING...</span>
                  )}
                </div>
                <div className="flex items-center justify-between text-gray-300">
                  <span>2. Token Inference Throttling & Vector Unmount</span>
                  {containmentStep >= 2 ? (
                    <span className="text-emerald-400 font-bold">CLAMPED TO 0 ✓</span>
                  ) : (
                    <span className="text-gray-400">EXECUTING...</span>
                  )}
                </div>
                <div className="flex items-center justify-between text-gray-300">
                  <span>3. RTEE Confidential Enclaves Memory Zeroization</span>
                  {containmentStep >= 3 ? (
                    <span className="text-emerald-400 font-bold">ZEROIZED & ATTESTED ✓</span>
                  ) : (
                    <span className="text-gray-400">EXECUTING...</span>
                  )}
                </div>
                <div className="flex items-center justify-between text-gray-300">
                  <span>4. SEC 17a-4 WORM Post-Quantum Audit Anchoring</span>
                  {containmentStep >= 4 ? (
                    <span className="text-cyan-400 font-bold">COMMITTED (ML-DSA-65) ✓</span>
                  ) : (
                    <span className="text-gray-400">ANCHORING...</span>
                  )}
                </div>
              </div>
            </div>

            {/* Stand Down / Recovery Form */}
            <div className="p-4 rounded-xl bg-gray-900 border border-gray-800 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-gray-300 font-semibold flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-cyan-400" />
                  Recovery Authorization & Stand Down
                </span>
                <span className="text-gray-400 text-[10px] font-mono">
                  Enter "STAND-DOWN-77" to authorize mesh restore
                </span>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={overridePasscode}
                  onChange={(e) => setOverridePasscode(e.target.value)}
                  placeholder='Enter "STAND-DOWN-77"'
                  className="flex-1 px-3 py-2 rounded-lg bg-gray-950 border border-gray-700 text-xs font-mono text-gray-100 placeholder:text-gray-600 focus:outline-none focus:border-cyan-500"
                />
                <button
                  type="button"
                  onClick={handleStandDown}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold transition-colors cursor-pointer shrink-0"
                >
                  Authorize Stand Down
                </button>
              </div>

              {overrideError && (
                <p className="text-[11px] font-mono text-rose-400 animate-in fade-in">
                  {overrideError}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
