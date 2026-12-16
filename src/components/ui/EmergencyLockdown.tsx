import React, { useEffect, useState } from 'react';
import { AlertTriangle, ShieldX, Lock } from 'lucide-react';

export const EmergencyLockdown: React.FC = () => {
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+Shift+K to trigger emergency lockdown
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        triggerLockdown();
      }
      // Escape to exit
      if (e.key === 'Escape' && isActive) {
        setIsActive(false);
        window.speechSynthesis.cancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive]);

  const triggerLockdown = () => {
    setIsActive(true);
    
    // Web Speech API Alert
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance("Warning. Systemic risk threshold exceeded. AGI containment protocols activated. Global kill switch engaged.");
      utterance.voice = window.speechSynthesis.getVoices().find(v => v.name.includes('Google') || v.lang === 'en-US') || null;
      utterance.pitch = 0.8;
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  if (!isActive) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-red-950/95 backdrop-blur-md flex flex-col items-center justify-center pointer-events-auto">
      <div className="absolute inset-0 border-[16px] border-red-600 animate-pulse opacity-50 pointer-events-none"></div>
      
      <div className="bg-slate-900 border border-red-500 rounded-2xl p-12 max-w-2xl w-full text-center shadow-[0_0_100px_rgba(220,38,38,0.5)]">
        <ShieldX className="w-24 h-24 text-red-500 mx-auto mb-6 animate-bounce" />
        
        <h1 className="text-4xl font-black text-red-500 uppercase tracking-widest mb-4">
          Containment Breach
        </h1>
        
        <div className="bg-red-950/50 border border-red-900 rounded-lg p-6 mb-8 text-left">
          <p className="text-red-300 font-mono text-sm leading-relaxed mb-4">
            <strong className="text-red-400">CRITICAL ALERT:</strong> Global Kill-Switch has been manually engaged via executive override (Ctrl+Shift+K). All active LLM generation pipelines, RAG ingestion queues, and EAIP node communications have been forcefully terminated.
          </p>
          <ul className="text-red-400/80 font-mono text-xs space-y-2">
            <li className="flex items-center gap-2"><Lock className="w-3 h-3" /> PQC WORM Logs: Committed to AWS S3 Object Lock</li>
            <li className="flex items-center gap-2"><Lock className="w-3 h-3" /> Agent Execution Sandboxes: Terminated</li>
            <li className="flex items-center gap-2"><Lock className="w-3 h-3" /> RAG Data Source Connections: Severed</li>
          </ul>
        </div>
        
        <p className="text-slate-400 text-xs uppercase tracking-widest mb-6">
          Press [ESC] to stand down and restore normal operations
        </p>
      </div>
    </div>
  );
};
