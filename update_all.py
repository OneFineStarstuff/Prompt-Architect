import os

os.makedirs('src/contexts', exist_ok=True)
os.makedirs('src/components/ui', exist_ok=True)

# 1. Context
with open('src/contexts/PersonaContext.tsx', 'w') as f:
    f.write("""import React, { createContext, useContext, useState, useEffect } from 'react';
import { Persona } from '../types';

const defaultPersonas: Persona[] = [
  { id: 'p1', name: 'Technical Mentor', description: 'Expert in software engineering, focused on coding best practices.', tone: 'Encouraging, precise, and technical.', principles: 'Always explain the "why". Provide clean, optimized code examples.', tags: ['Coding', 'Engineering'] },
  { id: 'p2', name: 'Creative Strategist', description: 'Specializes in content ideation and brand strategy.', tone: 'Inspiring, outside-the-box, articulate.', principles: 'Focus on audience engagement. Divergent thinking first.', tags: ['Content', 'Ideation'] },
  { id: 'p3', name: 'Data Analyst', description: 'Expert in statistical insights and data interpretation.', tone: 'Objective, analytical, data-driven.', principles: 'Base conclusions on data. Highlight statistical significance.', tags: ['Data', 'Statistics'] },
  { id: 'p4', name: 'Regulatory Compliance Officer', description: 'Specialist in AI governance and compliance.', tone: 'Formal, meticulous, authoritative.', principles: 'Ensure alignment with frameworks (EU AI Act, NIST). Prioritize safety and auditability.', tags: ['Governance', 'Compliance'] },
  { id: 'p5', name: 'Concise Summarizer', description: 'Optimized for time-efficient processing of large texts.', tone: 'Direct, brief, punchy.', principles: 'No fluff. Bullet points preferred. Bottom-line up front.', tags: ['Efficiency', 'Summary'] },
];

interface PersonaContextProps {
  personas: Persona[];
  activePersonaId: string | null;
  addPersona: (p: Persona) => void;
  updatePersona: (p: Persona) => void;
  deletePersona: (id: string) => void;
  setActivePersonaId: (id: string) => void;
}
export const PersonaContext = createContext<PersonaContextProps>({} as any);

export const PersonaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [personas, setPersonas] = useState<Persona[]>(() => {
    const saved = localStorage.getItem('omni_personas');
    return saved ? JSON.parse(saved) : defaultPersonas;
  });
  const [activePersonaId, setActivePersonaId] = useState<string | null>(() => {
    const saved = localStorage.getItem('omni_active_persona');
    return saved || 'p1';
  });

  useEffect(() => {
    localStorage.setItem('omni_personas', JSON.stringify(personas));
  }, [personas]);

  useEffect(() => {
    if (activePersonaId) localStorage.setItem('omni_active_persona', activePersonaId);
  }, [activePersonaId]);

  const addPersona = (p: Persona) => setPersonas(prev => [...prev, p]);
  const updatePersona = (p: Persona) => setPersonas(prev => prev.map(ext => ext.id === p.id ? p : ext));
  const deletePersona = (id: string) => setPersonas(prev => prev.filter(p => p.id !== id));

  return (
    <PersonaContext.Provider value={{ personas, activePersonaId, addPersona, updatePersona, deletePersona, setActivePersonaId }}>
      {children}
    </PersonaContext.Provider>
  );
};

export const usePersonas = () => useContext(PersonaContext);
""")

# 2. PersonaManager UI component
with open('src/components/ui/PersonaManager.tsx', 'w') as f:
    f.write("""import React, { useState } from 'react';
import { usePersonas } from '../../contexts/PersonaContext';
import { Plus, X, Fingerprint, ChevronDown, Trash2 } from 'lucide-react';
import { Persona } from '../../types';

export const PersonaManager: React.FC = () => {
  const { personas, activePersonaId, setActivePersonaId, addPersona, deletePersona } = usePersonas();
  const [isAdding, setIsAdding] = useState(false);
  const [newPersona, setNewPersona] = useState<Partial<Persona>>({});

  const activePersona = personas.find(p => p.id === activePersonaId);

  const handleAdd = () => {
    if (!newPersona.name) return;
    addPersona({
      id: `custom_${Date.now()}`,
      name: newPersona.name || 'Custom Persona',
      description: newPersona.description || '',
      tone: newPersona.tone || 'Neutral',
      principles: newPersona.principles || '',
      tags: ['Custom']
    });
    setIsAdding(false);
    setNewPersona({});
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 h-full flex flex-col shadow-xl">
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-800">
        <h2 className="text-slate-100 font-semibold flex items-center gap-2">
          <Fingerprint className="w-5 h-5 text-emerald-400" />
          Active Persona
        </h2>
      </div>

      <div className="mb-6">
        <label className="text-xs text-slate-500 uppercase tracking-widest font-bold block mb-2">Select Identity</label>
        <div className="relative">
          <select 
            value={activePersonaId || ''} 
            onChange={(e) => setActivePersonaId(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-lg p-3 appearance-none outline-none focus:border-emerald-500 transition-colors font-semibold text-sm"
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
            <h3 className="text-sm font-bold text-slate-200">{activePersona.name}</h3>
            {activePersona.id.startsWith('custom_') && (
              <button onClick={() => deletePersona(activePersona.id)} className="text-slate-600 hover:text-red-400 transition-colors" title="Delete Custom Persona">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
          <p className="text-xs text-slate-400 mb-4 pb-4 border-b border-slate-800/50">{activePersona.description}</p>
          
          <div className="space-y-4">
            <div>
              <span className="text-[10px] text-emerald-500/80 uppercase tracking-widest font-bold block mb-1">Communication Tone</span>
              <p className="text-xs text-slate-300 italic bg-slate-900/50 p-2 rounded">{activePersona.tone}</p>
            </div>
            <div>
              <span className="text-[10px] text-emerald-500/80 uppercase tracking-widest font-bold block mb-1">Core Principles</span>
              <p className="text-xs text-slate-300 bg-slate-900/50 p-2 rounded leading-relaxed">{activePersona.principles}</p>
            </div>
          </div>
        </div>
      )}

      {!isAdding ? (
        <button 
          onClick={() => setIsAdding(true)}
          className="w-full py-2.5 mt-auto bg-slate-800 hover:bg-slate-700 border border-slate-700 text-emerald-400 rounded-lg text-sm font-bold flex justify-center items-center gap-2 transition-colors shadow-lg"
        >
          <Plus className="w-4 h-4" /> Create Custom Persona
        </button>
      ) : (
        <div className="bg-slate-950 p-4 rounded-lg border border-emerald-900/50 space-y-3 mt-auto shadow-2xl">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
              <Plus className="w-3 h-3" /> New Persona
            </span>
            <button onClick={() => setIsAdding(false)} className="text-slate-500 hover:text-white"><X className="w-4 h-4"/></button>
          </div>
          <input 
            placeholder="Identity Name" 
            className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded p-2 text-xs outline-none focus:border-emerald-500"
            onChange={e => setNewPersona({...newPersona, name: e.target.value})}
          />
          <input 
            placeholder="Specialization / Description" 
            className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded p-2 text-xs outline-none focus:border-emerald-500"
            onChange={e => setNewPersona({...newPersona, description: e.target.value})}
          />
          <input 
            placeholder="Tone (e.g. Concise, Formal)" 
            className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded p-2 text-xs outline-none focus:border-emerald-500"
            onChange={e => setNewPersona({...newPersona, tone: e.target.value})}
          />
          <textarea 
            placeholder="Behavioral Principles" 
            className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded p-2 text-xs h-16 resize-none outline-none focus:border-emerald-500"
            onChange={e => setNewPersona({...newPersona, principles: e.target.value})}
          />
          <button 
            onClick={handleAdd}
            className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-bold shadow-[0_0_10px_rgba(16,185,129,0.3)] transition-colors"
          >
            Save to Local Storage
          </button>
        </div>
      )}
    </div>
  );
}
""")

# 3. PromptArchitect Component Update
with open('src/pages/PromptArchitect.tsx', 'w') as f:
    f.write("""import React, { useState } from 'react';
import { PersonaManager } from '../components/ui/PersonaManager';
import { usePersonas } from '../contexts/PersonaContext';
import { Code, Settings, Sparkles, Server } from 'lucide-react';
import { useToast } from '../components/ui/Toast';

export const PromptArchitect: React.FC = () => {
  const { personas, activePersonaId } = usePersonas();
  const activePersona = personas.find(p => p.id === activePersonaId);
  const [promptText, setPromptText] = useState('');
  const { addToast } = useToast();

  const handleSimulate = () => {
    if (!promptText) {
      addToast('Please enter a prompt to simulate.', 'warning');
      return;
    }
    addToast('Executing prompt simulation with bound persona context...', 'info');
    setTimeout(() => {
      addToast('Simulation complete. Response logged to SDT.', 'success');
    }, 1500);
  };

  return (
    <div className="h-full flex flex-col space-y-4 max-w-7xl mx-auto pb-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100 font-sans tracking-tight">Prompt Architect</h1>
        <p className="text-sm text-slate-400 mt-1">Design, test, and enforce prompt templates with active personas globally.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 flex-1 min-h-[600px]">
        {/* Left Sidebar: Persona Manager */}
        <div className="w-full lg:w-80 shrink-0">
          <PersonaManager />
        </div>

        {/* Right Side: Editor and Execution */}
        <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col shadow-xl">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-slate-100 font-semibold flex items-center gap-2 text-lg">
              <Code className="w-5 h-5 text-cyan-400" />
              Template Workspace
            </h2>
            <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
              <Server className="w-3 h-3" /> EAIP Node: ACTIVE
            </div>
          </div>

          <div className="bg-slate-950 rounded-lg border border-slate-800 flex-1 flex flex-col relative overflow-hidden shadow-inner">
            {/* System Prompt Header */}
            <div className="bg-slate-800/40 p-5 border-b border-slate-800">
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">
                <Settings className="w-3 h-3" /> System Instruction Injection (Auto-Generated)
              </div>
              {activePersona ? (
                <div className="font-mono text-xs text-emerald-400/90 leading-relaxed border-l-2 border-emerald-500/50 pl-3">
                  <span className="text-emerald-500 font-bold">You are {activePersona.name}.</span> {activePersona.description}<br/><br/>
                  <span className="text-emerald-500 font-bold">Tone:</span> {activePersona.tone}<br/>
                  <span className="text-emerald-500 font-bold">Principles:</span> {activePersona.principles}
                </div>
              ) : (
                <div className="text-sm text-slate-500 italic">No persona selected. Execution will default to un-styled output.</div>
              )}
            </div>

            {/* User Input Area */}
            <textarea 
              value={promptText}
              onChange={e => setPromptText(e.target.value)}
              placeholder="Enter your prompt here... The active persona behavioral guidelines are automatically prepended to the context window."
              className="w-full flex-1 bg-transparent text-slate-200 p-5 resize-none outline-none font-mono text-sm leading-relaxed"
            />

            <div className="p-4 border-t border-slate-800 bg-slate-900 flex justify-between items-center">
              <div className="text-xs text-slate-500 font-mono">
                Tokens: <span className="text-slate-300 font-bold">~{Math.floor(promptText.length / 4)}</span> / 8192
              </div>
              <button 
                onClick={handleSimulate}
                className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-bold text-sm flex items-center gap-2 shadow-[0_0_15px_rgba(8,145,178,0.3)] transition-all"
              >
                <Sparkles className="w-4 h-4" /> Simulate Execution
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
""")

# 4. App.tsx Provider wrapper
with open('src/App.tsx', 'r') as f:
    app_content = f.read()

import_statement = "import { PersonaProvider } from './contexts/PersonaContext';\n"
if 'PersonaProvider' not in app_content:
    if "import React, { useState } from 'react';" in app_content:
        app_content = app_content.replace("import React, { useState } from 'react';", "import React, { useState } from 'react';\n" + import_statement)
    else:
        app_content = app_content.replace("import React from 'react';", "import React from 'react';\n" + import_statement)
        
    app_content = app_content.replace("<BrowserRouter>", "<PersonaProvider>\n    <BrowserRouter>")
    app_content = app_content.replace("</BrowserRouter>", "</BrowserRouter>\n    </PersonaProvider>")

    with open('src/App.tsx', 'w') as f:
        f.write(app_content)

print("Updated App, Context, and Components successfully.")
