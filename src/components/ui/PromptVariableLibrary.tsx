import React, { useState, useMemo } from 'react';
import { Variable, Plus, Copy, Check, Search, ShieldCheck, Tag, Info } from 'lucide-react';
import { useToast } from './Toast';

export interface PromptVariable {
  name: string;
  category: 'REGULATORY' | 'MODEL_SAMPLING' | 'IDENTITY' | 'SYSTEM';
  description: string;
  defaultValue: string;
  example: string;
  isCustom?: boolean;
}

const DEFAULT_VARIABLES: PromptVariable[] = [
  {
    name: 'jurisdiction',
    category: 'REGULATORY',
    description: 'Target supervisory regime (e.g. EU AI Act, US Fed SR 26-2, HKMA)',
    defaultValue: 'EU_AI_ACT_HIGH_RISK',
    example: 'EU_AI_ACT_HIGH_RISK',
  },
  {
    name: 'regulatory_framework',
    category: 'REGULATORY',
    description: 'Active compliance standard mapped to OPA/Rego constraints',
    defaultValue: 'NIST_AI_RMF_1_0',
    example: 'NIST_AI_RMF_1_0',
  },
  {
    name: 'risk_tier',
    category: 'REGULATORY',
    description: 'Model systemic risk classification tier',
    defaultValue: 'TIER_1_CRITICAL_G_SIFI',
    example: 'TIER_1_CRITICAL_G_SIFI',
  },
  {
    name: 'model_temperature',
    category: 'MODEL_SAMPLING',
    description: 'Sampling temperature constraint for stochastic output suppression',
    defaultValue: '0.2',
    example: '0.2',
  },
  {
    name: 'negative_constraints',
    category: 'MODEL_SAMPLING',
    description: 'Explicit list of forbidden speculative or hallucinated behaviors',
    defaultValue: 'Do not extrapolate unverified claims; cite all factual sources',
    example: 'Do not extrapolate unverified claims; cite all factual sources',
  },
  {
    name: 'user_role',
    category: 'IDENTITY',
    description: 'Authenticated stakeholder role with RBAC clearance',
    defaultValue: 'SUPERVISORY_AUDITOR',
    example: 'SUPERVISORY_AUDITOR',
  },
  {
    name: 'business_unit',
    category: 'IDENTITY',
    description: 'Enterprise division executing the autonomous agent pipeline',
    defaultValue: 'TREASURY_QUANT_DESK',
    example: 'TREASURY_QUANT_DESK',
  },
  {
    name: 'system_timestamp',
    category: 'SYSTEM',
    description: 'Current verified UTC timestamp in ISO 8601 format',
    defaultValue: new Date().toISOString(),
    example: '2026-09-25T09:00:00Z',
  },
  {
    name: 'attestation_token',
    category: 'SYSTEM',
    description: 'Zero-trust hardware TEE/vTPM cryptographic quote token',
    defaultValue: '0x8f92a4bc...dilithium5',
    example: '0x8f92a4bc...dilithium5',
  },
];

interface PromptVariableLibraryProps {
  currentPrompt?: string;
  onInsertVariable?: (varText: string) => void;
}

export const PromptVariableLibrary: React.FC<PromptVariableLibraryProps> = ({
  currentPrompt = '',
  onInsertVariable,
}) => {
  const { addToast } = useToast();
  const [variables, setVariables] = useState<PromptVariable[]>(() => {
    const saved = localStorage.getItem('omni_prompt_variables');
    return saved ? JSON.parse(saved) : DEFAULT_VARIABLES;
  });

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [copiedVar, setCopiedVar] = useState<string | null>(null);

  // New variable creation modal
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<PromptVariable['category']>('REGULATORY');
  const [newDesc, setNewDesc] = useState('');
  const [newVal, setNewVal] = useState('');

  // Detect variables currently present in the prompt text
  const detectedVariablesInPrompt = useMemo(() => {
    const matches = currentPrompt.match(/\{\{([a-zA-Z0-9_]+)\}\}/g);
    if (!matches) return [];
    return Array.from(new Set(matches.map((m) => m.replace(/[{}]/g, ''))));
  }, [currentPrompt]);

  const filteredVariables = useMemo(() => {
    return variables.filter((v) => {
      const matchSearch =
        v.name.toLowerCase().includes(search.toLowerCase()) ||
        v.description.toLowerCase().includes(search.toLowerCase());
      const matchCat = selectedCategory === 'ALL' || v.category === selectedCategory;
      return matchSearch && matchCat;
    });
  }, [variables, search, selectedCategory]);

  const handleCopy = (vName: string) => {
    const tag = `{{${vName}}}`;
    navigator.clipboard.writeText(tag);
    setCopiedVar(vName);
    setTimeout(() => setCopiedVar(null), 2000);
    addToast(`Copied ${tag} to clipboard`, 'info');
  };

  const handleInsert = (vName: string) => {
    const tag = `{{${vName}}}`;
    if (onInsertVariable) {
      onInsertVariable(tag);
      addToast(`Inserted ${tag} into prompt editor`, 'success');
    } else {
      handleCopy(vName);
    }
  };

  const handleCreateVariable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const sanitized = newName.trim().replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();
    if (variables.some((v) => v.name === sanitized)) {
      addToast('A variable with this name already exists.', 'warning');
      return;
    }

    const created: PromptVariable = {
      name: sanitized,
      category: newCategory,
      description: newDesc.trim() || 'Custom user variable',
      defaultValue: newVal.trim() || 'VALUE',
      example: newVal.trim() || 'VALUE',
      isCustom: true,
    };

    const updated = [...variables, created];
    setVariables(updated);
    localStorage.setItem('omni_prompt_variables', JSON.stringify(updated));
    setIsAdding(false);
    setNewName('');
    setNewDesc('');
    setNewVal('');
    addToast(`Created variable {{${sanitized}}}`, 'success');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Variable className="w-5 h-5 text-cyan-400" />
              Prompt Variable Library & Dynamic Injection
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              REUSABLE TOKENS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Standardized placeholders like {`{{jurisdiction}}`} for templating, dynamic context binding, and supervisory policy enforcement.
          </p>
        </div>

        <button
          onClick={() => setIsAdding(true)}
          className="px-3.5 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold rounded-lg flex items-center gap-1.5 transition-colors shrink-0 shadow-lg shadow-cyan-900/20"
        >
          <Plus className="w-4 h-4" />
          <span>New Variable</span>
        </button>
      </div>

      {/* Detection Banner if current prompt has variables */}
      {detectedVariablesInPrompt.length > 0 && (
        <div className="p-3 bg-cyan-950/40 border border-cyan-500/30 rounded-xl flex items-center justify-between flex-wrap gap-2 text-xs">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-cyan-400 shrink-0" />
            <span className="text-slate-300">
              Detected <span className="text-cyan-300 font-bold">{detectedVariablesInPrompt.length} variable(s)</span> in active prompt:
            </span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {detectedVariablesInPrompt.map((v) => (
              <span key={v} className="px-2 py-0.5 rounded bg-slate-900 text-cyan-400 border border-slate-700 font-mono text-[11px]">
                {`{{${v}}}`}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Search and Category Filter */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search prompt variables by name or purpose..."
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs w-full sm:w-auto overflow-x-auto">
          {['ALL', 'REGULATORY', 'MODEL_SAMPLING', 'IDENTITY', 'SYSTEM'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded text-[11px] font-mono font-bold whitespace-nowrap transition-colors ${
                selectedCategory === cat ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Variables Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredVariables.map((v) => {
          const isCopied = copiedVar === v.name;
          return (
            <div
              key={v.name}
              className="bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl p-3.5 flex flex-col justify-between transition-all group"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <span className="font-mono text-xs font-bold text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/20">
                    {`{{${v.name}}}`}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500 uppercase px-1.5 py-0.5 rounded bg-slate-900">
                    {v.category}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed mb-2">{v.description}</p>
                <div className="text-[11px] font-mono text-slate-500 bg-slate-900/60 px-2 py-1 rounded truncate">
                  Default: <span className="text-slate-300 font-semibold">{v.defaultValue}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-slate-900">
                <button
                  onClick={() => handleInsert(v.name)}
                  className="flex-1 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-bold rounded transition-colors"
                >
                  Insert in Prompt
                </button>
                <button
                  onClick={() => handleCopy(v.name)}
                  className="p-1.5 text-slate-400 hover:text-cyan-400 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded transition-colors"
                  title="Copy tag"
                >
                  {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal for adding new variable */}
      {isAdding && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateVariable}
            className="bg-slate-900 border border-cyan-500/50 rounded-2xl p-6 max-w-md w-full shadow-2xl text-slate-100 font-sans space-y-4"
          >
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h4 className="font-bold text-base flex items-center gap-2">
                <Variable className="w-5 h-5 text-cyan-400" />
                Create New Prompt Variable
              </h4>
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="text-slate-400 hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="text-xs font-mono text-slate-400 block mb-1">Variable Name (alphanumeric_snake_case)</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. audit_checkpoint_hash"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="text-xs font-mono text-slate-400 block mb-1">Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
              >
                <option value="REGULATORY">REGULATORY</option>
                <option value="MODEL_SAMPLING">MODEL_SAMPLING</option>
                <option value="IDENTITY">IDENTITY</option>
                <option value="SYSTEM">SYSTEM</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-mono text-slate-400 block mb-1">Description</label>
              <input
                type="text"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Brief description of variable purpose"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="text-xs font-mono text-slate-400 block mb-1">Default Value</label>
              <input
                type="text"
                value={newVal}
                onChange={(e) => setNewVal(e.target.value)}
                placeholder="Initial or fallback value"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold rounded-lg transition-colors"
              >
                Save Variable
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
