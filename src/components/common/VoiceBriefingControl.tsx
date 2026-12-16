import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Radio } from 'lucide-react';

export const VoiceBriefingControl: React.FC = () => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleVoiceBriefing = () => {
    if (!('speechSynthesis' in window)) {
      alert('Web Speech API is not supported in this browser environment.');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const briefingText =
      'GIEN Phase Six Delta Daily Supervisory Briefing for the 24-hour evaluation window ending 09:00 UTC. ' +
      'Overall governance posture is Nominal across 1,420 Global Systemically Important Financial Institutions. ' +
      'Systemic Coupling Index S sys is at 0.0412, Global Systemic Risk Index G S R I is at 0.0284, and Autonomous Agent Drift Delta is at 1.84 percent. ' +
      'Hardware R T E E attestation density stands at 99.989 percent. ' +
      'Post-quantum WORM Merkle DAG ledger integrity is 100 percent intact under NIST FIPS 203, 204, and 205 primitives. ' +
      'Vulnerability GIEN Z T A I 02 is 89 percent remediated via constant-time speculative memory masks. ' +
      'All 24 constitutional invariants under C F E 1.0 and Protocol S G R 028 are formally verified.';

    const utterance = new SpeechSynthesisUtterance(briefingText);
    utterance.rate = 1.02;
    utterance.pitch = 0.95;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <button
      onClick={toggleVoiceBriefing}
      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-mono transition-colors ${
        isSpeaking
          ? 'bg-emerald-950 text-emerald-300 border-emerald-700 animate-pulse'
          : 'bg-gray-800 hover:bg-gray-700 text-gray-300 border-gray-700'
      }`}
      title="Play or stop Web Speech API audio supervisory briefing"
    >
      {isSpeaking ? (
        <>
          <Radio className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden xl:inline">Stop Audio Brief</span>
        </>
      ) : (
        <>
          <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
          <span className="hidden xl:inline">Audio Brief</span>
        </>
      )}
    </button>
  );
};
