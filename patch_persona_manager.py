import os

new_manager = """import React, { useState, useRef } from 'react';
import { usePersonas } from '../../contexts/PersonaContext';
import { Plus, X, Fingerprint, ChevronDown, Trash2, Download, Upload } from 'lucide-react';
import { Persona } from '../../types';

export const PersonaManager: React.FC = () => {
  const { personas, activePersonaId, setActivePersonaId, addPersona, deletePersona, exportData, importData } = usePersonas();
  const [isAdding, setIsAdding] = useState(false);
  const [newPersona, setNewPersona] = useState<Partial<Persona>>({ colorTheme: 'cyan' });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activePersona = personas.find(p => p.id === activePersonaId);

  const handleAdd = () => {
    if (!newPersona.name) return;
    addPersona({
      id: `custom_${Date.now()}`,
      name: newPersona.name || 'Custom Persona',
      description: newPersona.description || '',
      tone: newPersona.tone || 'Neutral',
      principles: newPersona.principles || '',
      tags: ['Custom'],
      colorTheme: newPersona.colorTheme || 'cyan'
    });
    setIsAdding(false);
    setNewPersona({ colorTheme: 'cyan' });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) importData(ev.target.result as string);
      };
      reader.readAsText(file);
    }
  };

  const getThemeColor = (theme?: string) => {
    const colors: Record<string, string> = {
      blue: 'text-blue-400',
      fuchsia: 'text-fuchsia-400',
      emerald: 'text-emerald-400',
      amber: 'text-amber-400',
      slate: 'text-slate-400',
      cyan: 'text-cyan-400',
      rose: 'text-rose-400'
    };
    return colors[theme || 'cyan'] || colors.cyan;
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 h-full flex flex-col shadow-xl">
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-800">
        <h2 className="text-slate-100 font-semibold flex items-center gap-2">
          <Fingerprint className={`w-5 h-5 ${getThemeColor(activePersona?.colorTheme)}`} />
          Active Persona
        </h2>
        <div className="flex gap-2">
          <button onClick={exportData} title="Export Library" className="text-slate-500 hover:text-cyan-400 transition-colors"><Download className="w-4 h-4" /></button>
          <button onClick={() => fileInputRef.current?.click()} title="Import Library" className="text-slate-500 hover:text-cyan-400 transition-colors"><Upload className="w-4 h-4" /></button>
          <input type="file" ref={fileInputRef} className="hidden" accept=".json" onChange={handleFileUpload} />
        </div>
      </div>

      <div className="mb-6">
        <label className="text-xs text-slate-500 uppercase tracking-widest font-bold block mb-2">Select Identity</label>
        <div className="relative">
          <select 
            value={activePersonaId || ''} 
            onChange={(e) => setActivePersonaId(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-lg p-3 appearance-none outline-none focus:border-cyan-500 transition-colors font-semibold text-sm"
          >
            {personas.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-slate-500 pointer-events-none" />
        </div>
      </div>

      {activePersona && (
        <div className="bg-slate-950 rounded-lg p-4 border border-slate-800 mb-6 flex-1 overflow-y-auto">
          <div className="flex justify-between items-start mb-2">
            <h3 className={`text-sm font-bold ${getThemeColor(activePersona.colorTheme)}`}>{activePersona.name}</h3>
            {activePersona.id.startsWith('custom_') && (
              <button onClick={() => deletePersona(activePersona.id)} className="text-slate-600 hover:text-red-400 transition-colors" title="Delete Custom Persona">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
          <p className="text-xs text-slate-400 mb-4 pb-4 border-b border-slate-800/50">{activePersona.description}</p>
          
          <div className="space-y-4">
            <div>
              <span className={`text-[10px] ${getThemeColor(activePersona.colorTheme)} uppercase tracking-widest font-bold block mb-1 opacity-80`}>Communication Tone</span>
              <p className="text-xs text-slate-300 italic bg-slate-900/50 p-2 rounded">{activePersona.tone}</p>
            </div>
            <div>
              <span className={`text-[10px] ${getThemeColor(activePersona.colorTheme)} uppercase tracking-widest font-bold block mb-1 opacity-80`}>Core Principles</span>
              <p className="text-xs text-slate-300 bg-slate-900/50 p-2 rounded leading-relaxed">{activePersona.principles}</p>
            </div>
          </div>
        </div>
      )}

      {!isAdding ? (
        <button 
          onClick={() => setIsAdding(true)}
          className="w-full py-2.5 mt-auto bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-400 rounded-lg text-sm font-bold flex justify-center items-center gap-2 transition-colors shadow-lg"
        >
          <Plus className="w-4 h-4" /> Create Custom Persona
        </button>
      ) : (
        <div className="bg-slate-950 p-4 rounded-lg border border-cyan-900/50 space-y-3 mt-auto shadow-2xl">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2">
              <Plus className="w-3 h-3" /> New Persona
            </span>
            <button onClick={() => setIsAdding(false)} className="text-slate-500 hover:text-white"><X className="w-4 h-4"/></button>
          </div>
          <input 
            placeholder="Identity Name" 
            className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded p-2 text-xs outline-none focus:border-cyan-500"
            onChange={e => setNewPersona({...newPersona, name: e.target.value})}
          />
          <input 
            placeholder="Specialization / Description" 
            className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded p-2 text-xs outline-none focus:border-cyan-500"
            onChange={e => setNewPersona({...newPersona, description: e.target.value})}
          />
          <input 
            placeholder="Tone (e.g. Concise, Formal)" 
            className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded p-2 text-xs outline-none focus:border-cyan-500"
            onChange={e => setNewPersona({...newPersona, tone: e.target.value})}
          />
          <textarea 
            placeholder="Behavioral Principles" 
            className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded p-2 text-xs h-16 resize-none outline-none focus:border-cyan-500"
            onChange={e => setNewPersona({...newPersona, principles: e.target.value})}
          />
          <div className="flex items-center gap-2">
             <span className="text-xs text-slate-400">Theme:</span>
             <select 
               className="bg-slate-900 border border-slate-700 text-xs p-1 rounded text-slate-300 flex-1"
               onChange={e => setNewPersona({...newPersona, colorTheme: e.target.value})}
             >
               <option value="cyan">Cyan</option>
               <option value="blue">Blue</option>
               <option value="emerald">Emerald</option>
               <option value="amber">Amber</option>
               <option value="fuchsia">Fuchsia</option>
               <option value="rose">Rose</option>
             </select>
          </div>
          <button 
            onClick={handleAdd}
            className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded text-xs font-bold shadow-[0_0_10px_rgba(8,145,178,0.3)] transition-colors"
          >
            Save Persona
          </button>
        </div>
      )}
    </div>
  );
}
"""

with open('src/components/ui/PersonaManager.tsx', 'w') as f:
    f.write(new_manager)

print("Patched PersonaManager.tsx")
