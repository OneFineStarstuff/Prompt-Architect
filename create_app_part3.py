import os

with open('src/components/layout/TopBar.tsx', 'w') as f:
    f.write("""
import React, { useState, useEffect } from 'react';
import { ShieldAlert, Clock } from 'lucide-react';
import { StatusBadge } from '../ui/StatusBadge';

export const TopBar: React.FC = () => {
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
      
      <div className="flex items-center gap-6">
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
""")

with open('src/components/layout/BottomStatusBar.tsx', 'w') as f:
    f.write("""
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
""")

with open('src/components/layout/Sidebar.tsx', 'w') as f:
    f.write("""
import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Shield, Activity, Lock, Key, FileCheck, Monitor, Layers, ChevronLeft, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const navItems = [
  { path: '/', label: 'Executive Summary', icon: Shield },
  { path: '/telemetry', label: 'Systemic Risk', icon: Activity },
  { path: '/zk-attestation', label: 'ZK & Attestation', icon: Lock },
  { path: '/pqc-ledger', label: 'PQC Ledger', icon: Key },
  { path: '/compliance', label: 'Compliance & Reg', icon: FileCheck },
  { path: '/stress-drills', label: 'SDT & Drills', icon: Monitor },
  { path: '/governance-stacks', label: 'Governance Stacks', icon: Layers },
];

export const Sidebar: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={twMerge(clsx("bg-slate-900 border-r border-slate-800 transition-all duration-300 flex flex-col shrink-0 z-10", collapsed ? "w-16" : "w-60"))}>
      <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-1 px-2">
        {navItems.map(item => (
          <NavLink 
            key={item.path} 
            to={item.path}
            className={({isActive}) => clsx(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors font-sans text-sm font-medium",
              isActive ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20" : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent"
            )}
            title={collapsed ? item.label : undefined}
          >
            <item.icon className="w-5 h-5 shrink-0" />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </NavLink>
        ))}
      </div>
      <div className="p-2 border-t border-slate-800">
        <button onClick={() => setCollapsed(!collapsed)} className="w-full flex items-center justify-center p-2 text-slate-500 hover:text-slate-300 hover:bg-slate-800 rounded">
          {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </div>
    </aside>
  );
};
""")

with open('src/components/layout/Layout.tsx', 'w') as f:
    f.write("""
import React from 'react';
import { Outlet } from 'react-router-dom';
import { TopBar } from './TopBar';
import { BottomStatusBar } from './BottomStatusBar';
import { Sidebar } from './Sidebar';
import { ToastProvider } from '../ui/Toast';

export const Layout: React.FC = () => {
  return (
    <ToastProvider>
      <div className="h-screen w-full flex flex-col bg-slate-950 overflow-hidden selection:bg-cyan-500/30">
        <TopBar />
        <div className="flex flex-1 overflow-hidden">
          <Sidebar />
          <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 relative">
            <Outlet />
          </main>
        </div>
        <BottomStatusBar />
      </div>
    </ToastProvider>
  );
};
""")
