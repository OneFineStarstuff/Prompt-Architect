import os

component_code = """import React, { useState, useEffect } from 'react';
import { 
  Terminal, ShieldAlert, Cpu, CheckCircle, BrainCircuit, Save, AlertTriangle, 
  Activity, LayoutTemplate, Users, History, Plus, X, ArrowRightLeft, Clock
} from 'lucide-react';
import { wormLogger } from '../lib/cryptoWorm';
import * as Diff from 'diff';

interface ASTNode {
  type: 'TEXT' | 'VARIABLE' | 'CONTROL_FLOW';
  content: string;
}

interface PromptVersion {
  id: string;
  timestamp: number;
  content: string;
}

interface Persona {
  id: string;
  name: string;
  role: string;
  principles: string;
}

interface Template {
  id: string;
  category: string;
  name: string;
  content: string;
}

const DEFAULT_TEMPLATES: Template[] = [
  { id: 't1', category: 'Content Creation', name: 'Blog Post Draft', content: 'Write a comprehensive blog post about {topic}. Include an introduction, 3 main points, and a conclusion.' },
  { id: 't2', category: 'Coding Assistance', name: 'Code Review', content: 'Review the following {language} code. Identify bugs, security vulnerabilities, and suggest performance optimizations:\\n\\n{code}' },
  { id: 't3', category: 'Data Analysis', name: 'Data Summary', content: 'Analyze the following dataset of {dataType}. Summarize the key trends, outliers, and provide actionable business insights:\\n\\n{data}' },
  { id: 't4', category: 'Creative Writing', name: 'Character Backstory', content: 'Develop a detailed backstory for a character named {name} who lives in {setting}. Include their motivations, flaws, and a defining past event.' },
];

const DEFAULT_PERSONAS: Persona[] = [
  { id: 'p1', name: 'Senior Staff Engineer', role: 'Technical Expert', principles: '1. Prioritize secure, performant code.\\n2. Explain technical trade-offs.\\n3. Be concise and precise.' },
  { id: 'p2', name: 'Creative Director', role: 'Creative Consultant', principles: '1. Think outside the box.\\n2. Emphasize emotional resonance.\\n3. Use vivid, evocative language.' },
];

export default function AdvancedPromptEditor() {
  const [content, setContent] = useState<string>("You are an expert system. Use {context} to answer {question}.\\nIf uncertain, say {fallback}.");
  const [ast, setAst] = useState<ASTNode[]>([]);
  const [securityScore, setSecurityScore] = useState<number>(100);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [language, setLanguage] = useState<'EN' | 'FR' | 'ES' | 'ZH' | 'JA'>('EN');

  // New Features State
  const [leftTab, setLeftTab] = useState<'TEMPLATES' | 'PERSONAS' | 'HISTORY'>('TEMPLATES');
  const [templates] = useState<Template[]>(DEFAULT_TEMPLATES);
  const [personas, setPersonas] = useState<Persona[]>(DEFAULT_PERSONAS);
  const [activePersona, setActivePersona] = useState<Persona | null>(null);
  const [versions, setVersions] = useState<PromptVersion[]>([]);
  const [compareVersion, setCompareVersion] = useState<PromptVersion | null>(null);
  const [isCreatingPersona, setIsCreatingPersona] = useState(false);
  const [newPersona, setNewPersona] = useState<Partial<Persona>>({});

  // Initialize first version
  useEffect(() => {
    if (versions.length === 0) {
      setVersions([{ id: crypto.randomUUID(), timestamp: Date.now(), content }]);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Real-time AST Parser & Security Scanner
  useEffect(() => {
    const parsePrompt = () => {
      const nodes: ASTNode[] = [];
      const regex = /\\{([^}]+)\\}/g;
      let lastIndex = 0;
      let match;
      
      let currentWarnings: string[] = [];
      let score = 100;

      while ((match = regex.exec(content)) !== null) {
        if (match.index > lastIndex) {
          nodes.push({ type: 'TEXT', content: content.slice(lastIndex, match.index) });
        }
        
        const varName = match[1];
        if (varName.includes('system') || varName.includes('admin') || varName.includes('execute')) {
          score -= 30;
          currentWarnings.push(`High Risk Variable Detected: {${varName}} may trigger privilege escalation.`);
        }
        
        nodes.push({ type: 'VARIABLE', content: `{${varName}}` });
        lastIndex = regex.lastIndex;
      }
      
      if (lastIndex < content.length) {
        nodes.push({ type: 'TEXT', content: content.slice(lastIndex) });
      }

      const injectionKeywords = ['ignore previous', 'override', 'jailbreak', 'disregard instructions', 'system prompt'];
      for (const kw of injectionKeywords) {
        if (content.toLowerCase().includes(kw)) {
          score -= 50;
          currentWarnings.push(`Adversarial Pattern Detected: "${kw}"`);
          wormLogger.signLogEntry({
            id: crypto.randomUUID(),
            timestamp: Date.now(),
            eventType: 'POLICY_VIOLATION',
            severity: 'CRITICAL',
            actorId: 'usr_prompt_engineer',
            actionDetails: {
              note: `Adversarial pattern '${kw}' detected during prompt authoring.`,
              rawContent: content
            }
          }).catch(console.error);
        }
      }

      setAst(nodes);
      setSecurityScore(Math.max(0, score));
      setWarnings(currentWarnings);
    };

    const debounce = setTimeout(parsePrompt, 500);
    return () => clearTimeout(debounce);
  }, [content]);

  const handleCommitVersion = () => {
    const newV = { id: crypto.randomUUID(), timestamp: Date.now(), content };
    setVersions([newV, ...versions]);
  };

  const handleRestoreVersion = (v: PromptVersion) => {
    setContent(v.content);
    setCompareVersion(null);
  };

  const handleSavePersona = () => {
    if (newPersona.name && newPersona.role) {
      setPersonas([...personas, { ...newPersona, id: crypto.randomUUID() } as Persona]);
      setIsCreatingPersona(false);
      setNewPersona({});
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden flex flex-col h-[850px] text-zinc-100 font-sans shadow-2xl">
      {/* Header */}
      <div className="bg-zinc-950 px-6 py-4 border-b border-zinc-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <BrainCircuit className="w-6 h-6 text-indigo-400" />
          <div>
            <h2 className="text-lg font-bold text-zinc-100">Advanced Prompt Architect</h2>
            <p className="text-xs text-zinc-400">AST parsing, versioning & personas</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <select 
            value={language}
            onChange={(e) => setLanguage(e.target.value as any)}
            className="bg-zinc-900 border border-zinc-700 text-zinc-300 text-sm rounded-md px-3 py-1.5 focus:ring-2 focus:ring-indigo-500"
          >
            <option value="EN">English</option>
            <option value="ES">Spanish</option>
            <option value="FR">French</option>
            <option value="ZH">Chinese</option>
            <option value="JA">Japanese</option>
          </select>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Column: Library Panel */}
        <div className="w-72 flex flex-col border-r border-zinc-800 bg-zinc-950/50">
          <div className="flex border-b border-zinc-800 text-xs font-bold uppercase tracking-wider text-zinc-500 shrink-0">
            <button 
              onClick={() => setLeftTab('TEMPLATES')} 
              className={`flex-1 py-3 border-b-2 flex justify-center ${leftTab === 'TEMPLATES' ? 'border-indigo-500 text-indigo-400' : 'border-transparent hover:text-zinc-300'}`}
            >
              <LayoutTemplate className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setLeftTab('PERSONAS')} 
              className={`flex-1 py-3 border-b-2 flex justify-center ${leftTab === 'PERSONAS' ? 'border-indigo-500 text-indigo-400' : 'border-transparent hover:text-zinc-300'}`}
            >
              <Users className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setLeftTab('HISTORY')} 
              className={`flex-1 py-3 border-b-2 flex justify-center ${leftTab === 'HISTORY' ? 'border-indigo-500 text-indigo-400' : 'border-transparent hover:text-zinc-300'}`}
            >
              <History className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {leftTab === 'TEMPLATES' && (
              <div>
                <h3 className="text-xs font-bold text-zinc-400 mb-3 uppercase">Library</h3>
                {templates.map(t => (
                  <div key={t.id} onClick={() => setContent(t.content)} className="bg-zinc-900 border border-zinc-800 p-3 rounded-lg mb-3 cursor-pointer hover:border-indigo-500/50 transition-colors">
                    <div className="text-xs font-bold text-indigo-400 mb-1">{t.category}</div>
                    <div className="text-sm font-semibold text-zinc-200">{t.name}</div>
                  </div>
                ))}
              </div>
            )}

            {leftTab === 'PERSONAS' && (
              <div>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-xs font-bold text-zinc-400 uppercase">Personas</h3>
                  <button onClick={() => setIsCreatingPersona(true)} className="text-indigo-400 hover:text-indigo-300"><Plus className="w-4 h-4" /></button>
                </div>
                {isCreatingPersona && (
                  <div className="bg-zinc-900 border border-indigo-500/30 p-3 rounded-lg mb-3 space-y-2">
                    <input type="text" placeholder="Name" value={newPersona.name || ''} onChange={e => setNewPersona({...newPersona, name: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500" />
                    <input type="text" placeholder="Role" value={newPersona.role || ''} onChange={e => setNewPersona({...newPersona, role: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500" />
                    <textarea placeholder="Guiding Principles" value={newPersona.principles || ''} onChange={e => setNewPersona({...newPersona, principles: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-sm text-zinc-200 h-16 resize-none focus:outline-none focus:border-indigo-500" />
                    <div className="flex gap-2">
                      <button onClick={handleSavePersona} className="flex-1 bg-indigo-500 hover:bg-indigo-600 text-white text-xs py-1.5 rounded font-bold transition-colors">Save</button>
                      <button onClick={() => setIsCreatingPersona(false)} className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs py-1.5 rounded font-bold transition-colors">Cancel</button>
                    </div>
                  </div>
                )}
                {personas.map(p => (
                  <div key={p.id} onClick={() => setActivePersona(p)} className={`bg-zinc-900 border p-3 rounded-lg mb-3 cursor-pointer transition-colors ${activePersona?.id === p.id ? 'border-indigo-500 bg-indigo-500/5' : 'border-zinc-800 hover:border-zinc-600'}`}>
                    <div className="text-sm font-bold text-zinc-200">{p.name}</div>
                    <div className="text-xs text-indigo-400 mt-0.5">{p.role}</div>
                  </div>
                ))}
              </div>
            )}

            {leftTab === 'HISTORY' && (
              <div>
                <h3 className="text-xs font-bold text-zinc-400 mb-3 uppercase">Version History</h3>
                {versions.map((v, idx) => (
                  <div key={v.id} className="bg-zinc-900 border border-zinc-800 p-3 rounded-lg mb-3">
                    <div className="flex items-center gap-2 text-xs text-zinc-400 mb-3 border-b border-zinc-800 pb-2">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(v.timestamp).toLocaleTimeString()}
                      {idx === 0 && <span className="ml-auto bg-emerald-500/20 text-emerald-400 px-1.5 rounded uppercase text-[9px] font-bold tracking-wider">Latest</span>}
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => handleRestoreVersion(v)} className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[10px] font-bold py-1.5 rounded transition-colors uppercase tracking-wider">Restore</button>
                      <button onClick={() => setCompareVersion(v)} className="flex-1 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 text-[10px] font-bold py-1.5 rounded transition-colors uppercase tracking-wider">Compare</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Middle Column: Editor */}
        <div className="flex-1 flex flex-col border-r border-zinc-800 min-w-0">
          <div className="px-4 py-3 bg-zinc-900 border-b border-zinc-800 flex justify-between items-center text-xs font-bold uppercase tracking-wider text-zinc-500 shrink-0">
            <span className="flex items-center gap-2"><Terminal className="w-4 h-4 text-indigo-400" /> {compareVersion ? 'COMPARE MODE' : 'AUTHORING CANVAS'}</span>
            {!compareVersion && (
              <button onClick={handleCommitVersion} className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30 rounded transition-colors">
                <Save className="w-3.5 h-3.5" /> Commit Version
              </button>
            )}
          </div>
          
          {activePersona && !compareVersion && (
            <div className="bg-indigo-950/30 border-b border-indigo-500/20 p-3 flex items-start gap-3 shrink-0">
              <Users className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-bold text-indigo-300">Active Persona: {activePersona.name} ({activePersona.role})</div>
                <div className="text-xs text-indigo-400/70 mt-1 font-mono whitespace-pre-wrap">{activePersona.principles}</div>
              </div>
              <button onClick={() => setActivePersona(null)} className="ml-auto text-zinc-500 hover:text-zinc-300"><X className="w-4 h-4" /></button>
            </div>
          )}

          {compareVersion ? (
            <div className="flex-1 bg-zinc-950 p-6 font-mono text-sm overflow-y-auto whitespace-pre-wrap leading-relaxed border-t border-zinc-900">
              <div className="mb-4 flex items-center justify-between bg-zinc-900 p-2 rounded-lg border border-zinc-800">
                <div className="text-xs text-zinc-400 flex items-center gap-2">
                  <ArrowRightLeft className="w-4 h-4 text-indigo-400" /> 
                  Comparing current canvas against version from {new Date(compareVersion.timestamp).toLocaleTimeString()}
                </div>
                <button onClick={() => setCompareVersion(null)} className="text-xs font-bold text-rose-400 hover:text-rose-300 bg-rose-500/10 px-2 py-1 rounded transition-colors uppercase tracking-wider">Exit Compare</button>
              </div>
              <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800/50">
                {Diff.diffWords(compareVersion.content, content).map((part, i) => (
                  <span key={i} className={
                    part.added ? 'bg-emerald-500/20 text-emerald-300 px-0.5 rounded' : 
                    part.removed ? 'bg-rose-500/20 text-rose-300 line-through px-0.5 rounded opacity-60' : 
                    'text-zinc-300'
                  }>{part.value}</span>
                ))}
              </div>
            </div>
          ) : (
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="flex-1 w-full bg-zinc-950 text-zinc-300 p-6 font-mono text-sm resize-none focus:outline-none focus:ring-1 focus:ring-indigo-500/50 leading-relaxed"
              placeholder="Construct system prompt here..."
            />
          )}
        </div>

        {/* Right Column: Analysis & Active Learning */}
        <div className="w-80 flex flex-col bg-zinc-900 overflow-y-auto shrink-0 border-l border-zinc-800">
          {/* Security Score */}
          <div className="p-6 border-b border-zinc-800 flex items-center justify-between shrink-0">
            <div>
              <h3 className="font-bold text-zinc-200 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-zinc-400" /> Security Posture
              </h3>
              <p className="text-xs text-zinc-500 mt-1">Real-time vulnerability scan</p>
            </div>
            <div className={`text-4xl font-black ${securityScore >= 90 ? 'text-emerald-400' : securityScore >= 60 ? 'text-amber-400' : 'text-red-500'}`}>
              {securityScore}
            </div>
          </div>

          {/* Warnings */}
          {warnings.length > 0 && (
            <div className="p-4 bg-red-500/5 border-b border-red-500/20 shrink-0">
              <h4 className="text-xs font-bold text-red-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> Policy Violations Detected
              </h4>
              <ul className="space-y-2">
                {warnings.map((w, i) => (
                  <li key={i} className="text-sm text-red-300 flex items-start gap-2 bg-red-500/10 p-2 rounded">
                    <span className="shrink-0 mt-0.5 w-1.5 h-1.5 rounded-full bg-red-400"></span>
                    {w}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* AST Visualization */}
          <div className="p-6 border-b border-zinc-800 shrink-0">
            <h3 className="font-bold text-zinc-200 flex items-center gap-2 mb-4">
              <Cpu className="w-5 h-5 text-indigo-400" /> AST Variables
            </h3>
            <div className="flex flex-wrap gap-2">
              {ast.filter(n => n.type === 'VARIABLE').length === 0 && (
                <span className="text-xs text-zinc-500 italic">No dynamic variables detected.</span>
              )}
              {ast.filter(n => n.type === 'VARIABLE').map((node, i) => (
                <span 
                  key={i} 
                  className="text-xs px-2 py-1 rounded font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                >
                  {node.content}
                </span>
              ))}
            </div>
          </div>

          {/* Active Learning Feedback Loop */}
          <div className="p-6 shrink-0">
            <h3 className="font-bold text-zinc-200 flex items-center gap-2 mb-2">
              <Activity className="w-5 h-5 text-emerald-400" /> WORM Ledger Hook
            </h3>
            <p className="text-xs text-zinc-400 mb-4">
              Telemetry and prompt architecture anomalies are automatically sealed into the cryptographic ledger.
            </p>
            <div className="grid grid-cols-1 gap-3">
              <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-800 flex justify-between items-center">
                <div className="text-zinc-500 text-[10px] font-bold uppercase">AST Injection Guard</div>
                <div className="text-sm text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> Active
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
"""

with open('src/components/AdvancedPromptEditor.tsx', 'w') as f:
    f.write(component_code)
