import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { X, CheckCircle, AlertTriangle, AlertCircle, Info, Shield } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'system';

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
  action?: {
    label: string;
    onClick: () => void;
  };
  duration?: number;
}

type ToastAction = 
  | { type: 'ADD_TOAST'; payload: ToastItem }
  | { type: 'REMOVE_TOAST'; payload: string }
  | { type: 'CLEAR_ALL' };

interface ToastContextType {
  toasts: ToastItem[];
  addToast: (message: string, type?: ToastType, action?: { label: string; onClick: () => void }, duration?: number) => string;
  removeToast: (id: string) => void;
  clearAllToasts: () => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

const toastReducer = (state: ToastItem[], action: ToastAction): ToastItem[] => {
  switch (action.type) {
    case 'ADD_TOAST':
      // Limit to 5 simultaneous toasts
      return [...state.slice(-4), action.payload];
    case 'REMOVE_TOAST':
      return state.filter(t => t.id !== action.payload);
    case 'CLEAR_ALL':
      return [];
    default:
      return state;
  }
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, dispatch] = useReducer(toastReducer, []);

  const removeToast = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_TOAST', payload: id });
  }, []);

  const addToast = useCallback((
    message: string, 
    type: ToastType = 'info', 
    action?: { label: string; onClick: () => void },
    duration: number = 3800
  ): string => {
    const id = Math.random().toString(36).substring(2, 10);
    const item: ToastItem = { id, message, type, action, duration };
    dispatch({ type: 'ADD_TOAST', payload: item });

    if (duration > 0) {
      setTimeout(() => {
        dispatch({ type: 'REMOVE_TOAST', payload: id });
      }, duration);
    }
    return id;
  }, []);

  const clearAllToasts = useCallback(() => {
    dispatch({ type: 'CLEAR_ALL' });
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, clearAllToasts }}>
      {children}
      <aside 
        aria-live="polite"
        className="fixed bottom-12 right-5 z-50 flex flex-col gap-2.5 max-w-md w-full pointer-events-none px-2 select-none"
      >
        {toasts.map(toast => {
          const typeStyles = {
            success: 'bg-emerald-950/95 border-emerald-500/60 text-emerald-100 shadow-[0_4px_20px_rgba(16,185,129,0.25)]',
            error: 'bg-rose-950/95 border-rose-500/60 text-rose-100 shadow-[0_4px_20px_rgba(244,63,94,0.25)]',
            warning: 'bg-amber-950/95 border-amber-500/60 text-amber-100 shadow-[0_4px_20px_rgba(245,158,11,0.25)]',
            system: 'bg-purple-950/95 border-purple-500/60 text-purple-100 shadow-[0_4px_20px_rgba(168,85,247,0.25)]',
            info: 'bg-slate-900/95 border-cyan-500/50 text-slate-100 shadow-[0_4px_20px_rgba(6,182,212,0.2)]',
          }[toast.type];

          const IconComponent = {
            success: CheckCircle,
            error: AlertCircle,
            warning: AlertTriangle,
            system: Shield,
            info: Info,
          }[toast.type];

          const iconColor = {
            success: 'text-emerald-400',
            error: 'text-rose-400',
            warning: 'text-amber-400',
            system: 'text-purple-400',
            info: 'text-cyan-400',
          }[toast.type];

          return (
            <div 
              key={toast.id} 
              className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border backdrop-blur-md transition-all duration-200 transform translate-y-0 opacity-100 font-sans text-xs ${typeStyles}`}
            >
              <IconComponent className={`w-4 h-4 shrink-0 mt-0.5 ${iconColor}`} />
              <div className="flex-1 font-medium leading-relaxed break-words">
                {toast.message}
                {toast.action && (
                  <button
                    onClick={() => {
                      toast.action?.onClick();
                      removeToast(toast.id);
                    }}
                    className="mt-1.5 block text-xs font-bold underline hover:opacity-80 transition-opacity"
                  >
                    {toast.action.label}
                  </button>
                )}
              </div>
              <button 
                onClick={() => removeToast(toast.id)}
                className="text-slate-400 hover:text-slate-100 transition-colors p-1 -mr-1 -mt-1 rounded hover:bg-white/10"
                aria-label="Dismiss toast"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </aside>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    return {
      toasts: [],
      addToast: (message: string, type: ToastType = 'info') => {
        console.warn(`[Toast ${type}]: ${message}`);
        return 'fallback-toast-id';
      },
      removeToast: () => {},
      clearAllToasts: () => {},
    };
  }
  return context;
};
