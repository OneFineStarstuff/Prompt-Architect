import os

with open('src/components/ui/Toast.tsx', 'w') as f:
    f.write("""
import React, { createContext, useContext, useReducer } from 'react';
import { ToastMessage } from '../../types';

type ToastState = ToastMessage[];
type ToastAction = 
  | { type: 'ADD_TOAST'; payload: ToastMessage }
  | { type: 'REMOVE_TOAST'; payload: string };

const ToastContext = createContext<{
  toasts: ToastState;
  addToast: (message: string, type?: ToastMessage['type']) => void;
  removeToast: (id: string) => void;
} | undefined>(undefined);

const toastReducer = (state: ToastState, action: ToastAction): ToastState => {
  switch (action.type) {
    case 'ADD_TOAST':
      return [...state, action.payload];
    case 'REMOVE_TOAST':
      return state.filter(t => t.id !== action.payload);
    default:
      return state;
  }
};

export const ToastProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const [toasts, dispatch] = useReducer(toastReducer, []);

  const addToast = (message: string, type: ToastMessage['type'] = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    dispatch({ type: 'ADD_TOAST', payload: { id, message, type } });
    setTimeout(() => {
      removeToast(id);
    }, 3000);
  };

  const removeToast = (id: string) => {
    dispatch({ type: 'REMOVE_TOAST', payload: id });
  };

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <div className="fixed bottom-12 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map(toast => (
          <div key={toast.id} className={`pointer-events-auto px-4 py-2 rounded shadow-lg text-sm border font-sans ${
            toast.type === 'success' ? 'bg-emerald-950 border-emerald-500 text-emerald-400' :
            toast.type === 'error' ? 'bg-red-950 border-red-500 text-red-400' :
            toast.type === 'warning' ? 'bg-amber-950 border-amber-500 text-amber-400' :
            'bg-slate-900 border-slate-700 text-slate-100'
          }`}>
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
};
""")

with open('src/components/ui/StatusBadge.tsx', 'w') as f:
    f.write("""
import React from 'react';

export const StatusBadge: React.FC<{ status: string, size?: 'sm' | 'md' | 'lg', pulsing?: boolean }> = ({ status, size = 'md', pulsing = false }) => {
  const isCritical = ['CRITICAL', 'RED', 'DEGRADED', 'AMBER', 'ELEVATED'].includes(status);
  
  let colorClass = 'bg-slate-800 text-slate-300 border-slate-600';
  if (['NOMINAL', 'GREEN', 'PASS', 'COMPLETE', 'VALIDATED'].includes(status)) colorClass = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
  if (['DEGRADED', 'AMBER', 'ELEVATED', 'IN REVIEW', 'OPEN'].includes(status)) colorClass = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
  if (['CRITICAL', 'RED'].includes(status)) colorClass = 'bg-red-500/10 text-red-400 border-red-500/30';
  if (['ACTIVE'].includes(status)) colorClass = 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30';

  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : size === 'lg' ? 'px-3 py-1 text-sm' : 'px-2.5 py-0.5 text-xs';

  return (
    <span className={`inline-flex items-center gap-1.5 border rounded-full font-mono uppercase font-bold tracking-wider ${sizeClass} ${colorClass}`}>
      {pulsing && isCritical && (
        <span className="relative flex h-2 w-2">
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${status.includes('CRITICAL') ? 'bg-red-400' : 'bg-amber-400'}`}></span>
          <span className={`relative inline-flex rounded-full h-2 w-2 ${status.includes('CRITICAL') ? 'bg-red-500' : 'bg-amber-500'}`}></span>
        </span>
      )}
      {status}
    </span>
  );
}
""")

with open('src/components/ui/CircularGauge.tsx', 'w') as f:
    f.write("""
import React from 'react';

export const CircularGauge: React.FC<{ value: number, color?: string }> = ({ value, color = '#f59e0b' }) => {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center w-32 h-32">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={radius} stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-800" />
        <circle 
          cx="50" cy="50" r={radius} 
          stroke={color} strokeWidth="8" fill="transparent" 
          strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} 
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center">
        <span className="text-2xl font-mono font-bold text-slate-100">{value.toFixed(1)}%</span>
      </div>
    </div>
  );
}
""")

with open('src/components/ui/MiniLineChart.tsx', 'w') as f:
    f.write("""
import React from 'react';

export const MiniLineChart: React.FC<{ data: number[], color?: string }> = ({ data, color = '#22d3ee' }) => {
  if (!data || data.length === 0) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 80;
  const h = 24;

  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((d - min) / range) * h;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
      <polyline points={points} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}
""")
