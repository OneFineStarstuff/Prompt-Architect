import React from 'react';
import { Keyboard, X, ShieldAlert, FileCode, Save, Sparkles, Download, FileText } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const KeyboardShortcutModal: React.FC<Props> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const shortcuts = [
    {
      keys: ['Ctrl', 'Shift', 'K'],
      desc: 'Global Emergency Kill-Switch (Immediate execution halt & containment)',
      category: 'Emergency',
      danger: true
    },
    {
      keys: ['Esc'],
      desc: 'Dismiss active modals / Stand down containment drill',
      category: 'Navigation',
      danger: false
    },
    {
      keys: ['?'],
      desc: 'Toggle this Keyboard Shortcuts Manager',
      category: 'Help',
      danger: false
    },
    {
      keys: ['Ctrl', 'S'],
      desc: 'Save active prompt template to persistent local storage',
      category: 'Editor',
      danger: false
    },
    {
      keys: ['Ctrl', 'Enter'],
      desc: 'Execute Prompt Simulation / Run Test Bench evaluation',
      category: 'Editor',
      danger: false
    },
    {
      keys: ['Ctrl', 'P'],
      desc: 'Generate and download formal jsPDF Governance Dossier',
      category: 'Export',
      danger: false
    },
    {
      keys: ['Ctrl', 'E'],
      desc: 'Export current prompt specification as JSON',
      category: 'Export',
      danger: false
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-xl shadow-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950">
          <div className="flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-bold text-slate-100">Omni-Sentinel Keyboard Shortcuts</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-3 max-h-[70vh] overflow-y-auto">
          <p className="text-xs text-slate-400 mb-4">
            Accelerate safety audits and governance operations with command keybindings.
          </p>

          <div className="space-y-2">
            {shortcuts.map((sc, idx) => (
              <div 
                key={idx} 
                className={`flex items-center justify-between p-2.5 rounded-lg border text-xs transition-colors ${
                  sc.danger 
                    ? 'bg-red-950/20 border-red-900/50 hover:bg-red-950/40' 
                    : 'bg-slate-950 border-slate-800 hover:bg-slate-800/50'
                }`}
              >
                <span className={`font-medium ${sc.danger ? 'text-red-300' : 'text-slate-300'}`}>
                  {sc.desc}
                </span>
                <div className="flex items-center gap-1 shrink-0 ml-4">
                  {sc.keys.map((k, kIdx) => (
                    <kbd 
                      key={kIdx} 
                      className={`px-2 py-1 rounded font-mono text-[11px] font-bold border shadow-inner ${
                        sc.danger 
                          ? 'bg-red-900/40 text-red-200 border-red-700' 
                          : 'bg-slate-800 text-cyan-300 border-slate-700'
                      }`}
                    >
                      {k}
                    </kbd>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500 font-mono">
            <span>Omni-Sentinel GIEN v2.4</span>
            <span>Press <kbd className="bg-slate-800 px-1 py-0.5 rounded border border-slate-700 text-slate-300">Esc</kbd> to close</span>
          </div>
        </div>
      </div>
    </div>
  );
};
