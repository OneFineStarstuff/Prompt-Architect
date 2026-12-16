
import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Shield, Activity, Lock, Key, FileCheck, Monitor, Layers, FileCode, TriangleAlert, Network, ChevronLeft, ChevronRight, BookOpen } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const navItems = [
  { path: '/', label: 'Executive Summary', icon: Shield },
  { path: '/governance-report', label: 'Global AI Report & Dossier', icon: BookOpen },
  { path: '/telemetry', label: 'Systemic Risk', icon: Activity },
  { path: '/zk-attestation', label: 'ZK & Attestation', icon: Lock },
  { path: '/pqc-ledger', label: 'PQC Ledger', icon: Key },
  { path: '/architecture', label: 'Architecture Feed', icon: Network },
  { path: '/compliance', label: 'Compliance & Reg', icon: FileCheck },
  { path: '/stress-drills', label: 'SDT & Drills', icon: Monitor },
  { path: '/governance-stacks', label: 'Governance Stacks', icon: Layers },
  { path: '/prompt-architect', label: 'Prompt Architect', icon: FileCode },
  { path: '/containment', label: 'Containment Protocol', icon: TriangleAlert },
  { path: '/eaip-frameworks', label: 'EAIP & Frameworks', icon: Network },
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
