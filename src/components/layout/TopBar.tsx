
import React, { useState, useEffect } from 'react';
import { ShieldAlert, Clock, BellRing, Settings, Keyboard, Sun, Moon, Palette } from 'lucide-react';
import { StatusBadge } from '../ui/StatusBadge';
import { VoiceCommander } from '../ui/VoiceCommander';
import { useTheme } from '../../contexts/ThemeContext';

export const TopBar: React.FC<{ onTriggerBreach?: () => void; onOpenShortcuts?: () => void }> = ({ 
  onTriggerBreach,
  onOpenShortcuts 
}) => {
  const { theme, toggleTheme } = useTheme();
  const [time, setTime] = useState(new Date());
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setTime(now);
      
      const target = new Date('2026-10-01T00:00:00Z').getTime();
      const diff = target - now.getTime();
      if (diff > 0) {
        const d = Math.floor(diff / (1000 * 60 * 60 * 24));
        const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const m = Math.floor((diff / 1000 / 60) % 60);
        const s = Math.floor((diff / 1000) % 60);
        setTimeLeft(`${d}d ${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
      } else {
        setTimeLeft('0d 00:00:00');
      }
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-14 bg-slate-900 border-b border-cyan-900/50 flex items-center justify-between px-4 shrink-0 text-slate-100 font-sans z-20">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-cyan-400 font-bold tracking-wider">
          <ShieldAlert className="w-5 h-5" />
          <span>OMNI-SENTINEL GIEN MESH</span>
        </div>
        <div className="h-4 w-px bg-slate-700"></div>
        <div className="text-xs font-mono text-slate-400 uppercase tracking-widest">
          PHASE VI-δ → XV | Ω-GAR
        </div>
      </div>
      
      <div className="flex items-center gap-4 sm:gap-6">
        {/* Voice Commander (Web Speech API) */}
        <VoiceCommander />

        <div className="flex items-center gap-2 border-r border-slate-700 pr-3 sm:pr-4">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="text-slate-400 hover:text-amber-400 transition-colors p-1 rounded hover:bg-slate-800 flex items-center gap-1 text-xs font-mono"
            title={`Active Theme: ${theme.toUpperCase()}. Click to cycle.`}
            aria-label="Toggle visual theme"
          >
            {theme === 'light' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : theme === 'midnight' ? (
              <Moon className="w-4 h-4 text-indigo-400" />
            ) : (
              <Palette className="w-4 h-4 text-cyan-400" />
            )}
            <span className="hidden md:inline uppercase text-[10px] font-bold text-slate-400">{theme}</span>
          </button>

          <button 
            onClick={onTriggerBreach}
            className="text-slate-400 hover:text-red-500 transition-colors p-1 rounded hover:bg-slate-800" 
            title="Simulate Containment Breach (Ctrl+Shift+K)"
          >
            <ShieldAlert className="w-4 h-4" />
          </button>
          <button 
            onClick={onOpenShortcuts}
            className="text-slate-400 hover:text-cyan-400 transition-colors p-1 rounded hover:bg-slate-800" 
            title="Keyboard Shortcuts (? or Ctrl+/)"
          >
            <Keyboard className="w-4 h-4" />
          </button>
          <button className="relative text-slate-400 hover:text-cyan-400 transition-colors p-1 rounded hover:bg-slate-800" title="Push Notifications (Web API Active)">
            <BellRing className="w-4 h-4" />
            <span className="absolute 0 0 w-2 h-2 bg-amber-400 rounded-full animate-ping"></span>
            <span className="absolute 0 0 w-2 h-2 bg-amber-500 rounded-full border border-slate-900"></span>
          </button>
          <button className="text-slate-400 hover:text-cyan-400 transition-colors p-1 rounded hover:bg-slate-800" title="Web Crypto / Auth Settings">
            <Settings className="w-4 h-4" />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">System Status:</span>
          <StatusBadge status="ELEVATED" size="sm" pulsing={true} />
        </div>
        <div className="flex items-center gap-2 bg-slate-950 px-3 py-1 rounded border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Attestation T-Minus:</span>
          <span className="font-mono text-sm text-cyan-400 font-bold">{timeLeft}</span>
        </div>
        <div className="flex items-center gap-2 font-mono text-sm text-slate-300">
          <Clock className="w-4 h-4 text-slate-500" />
          {time.toISOString().replace('T', ' ').substring(0, 19)} UTC
        </div>
      </div>
    </header>
  );
};
