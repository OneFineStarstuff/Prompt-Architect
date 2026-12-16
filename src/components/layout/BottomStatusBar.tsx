
import React from 'react';

export const BottomStatusBar: React.FC = () => {
  return (
    <footer className="h-8 bg-slate-950 border-t border-slate-800 flex items-center justify-between px-4 text-xs font-mono shrink-0 z-20">
      <div className="flex items-center gap-6 text-slate-400">
        <div className="flex items-center gap-2">
          <span className="uppercase text-[10px] text-slate-500">S_sys:</span>
          <span className="text-amber-400 font-bold">0.847</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="uppercase text-[10px] text-slate-500">p(doom)_kernel:</span>
          <span className="text-emerald-400">0.0023</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="uppercase text-[10px] text-slate-500">Δ_OSCAL:</span>
          <span className="text-emerald-400">-0.001</span>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="uppercase text-[10px] text-slate-500">Mode:</span>
          <span className="text-amber-400 bg-amber-500/10 px-1.5 rounded font-bold tracking-wider">ELEVATED</span>
        </div>
        <div className="text-slate-500">
          Refresh: 2026-09-02 09:00:00 UTC
        </div>
      </div>
    </footer>
  );
};
