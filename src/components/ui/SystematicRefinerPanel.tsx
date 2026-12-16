import React, { useMemo, useState } from 'react';
import ReactDiffViewer, { DiffMethod } from 'react-diff-viewer-continued';
import {
  Wand2,
  UserCheck,
  Layers,
  Target,
  FileOutput,
  CheckCircle2,
  AlertTriangle,
  History,
  RotateCcw,
  GitCompare,
  Sparkles,
  Trash2,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  MessageSquarePlus,
  BookmarkPlus,
  FolderOpen,
  Braces,
} from 'lucide-react';
import { Persona, PromptTemplate } from '../../types';
import {
  identifyPromptComponents,
  refinePromptSystematically,
  RefinedPromptHistoryEntry,
  SystematicRefinementResult,
} from '../../utils/promptRefiner';
import {
  formatCurrentUtcTimestamp,
  loadSavedRefinedPrompts,
  persistSavedRefinedPrompts,
  SavedRefinedPrompt,
} from '../../utils/refinedPromptLibrary';
import {
  parsePromptPlaceholders,
  interpolatePromptPlaceholders,
} from '../../utils/promptVariableParser';
import { useToast } from './Toast';
import { PromptVariantRefiner, PromptVariantOption } from './PromptVariantRefiner';
import { IterativeClarifyingRefiner } from './IterativeClarifyingRefiner';
import { RefinedPromptLibraryPanel } from './RefinedPromptLibraryPanel';
import { evaluatePromptSafety } from '../../utils/safetyScorer';

interface SystematicRefinerPanelProps {
  promptText: string;
  activePersona?: Persona | null;
  templateName: string;
  workspaceTemplates?: Partial<PromptTemplate>[];
  savedLibraryItems?: SavedRefinedPrompt[];
  onSaveLibraryItem?: (
    entry: Omit<SavedRefinedPrompt, 'id' | 'createdAtUTC' | 'updatedAtUTC'>
  ) => void;
  onDeleteLibraryItem?: (id: string) => void;
  onUpdateLibraryTags?: (id: string, nextTags: string[]) => void;
  onUpdateLibraryCategory?: (id: string, nextCategory: string) => void;
  autoRefineBeforeLlm: boolean;
  onToggleAutoRefineBeforeLlm: (enabled: boolean) => void;
  refinementHistory: RefinedPromptHistoryEntry[];
  onRecordRefinementHistory: (entry: RefinedPromptHistoryEntry) => void;
  onDeleteRefinementHistory: (id: string) => void;
  onApplyPrompt: (nextPrompt: string, note: string) => void;
  onOpenVisualDiffTab?: (leftText: string, rightText: string) => void;
  onPromoteRefinedToTemplates?: (item: SavedRefinedPrompt) => void;
}

const DIFF_DARK_STYLES = {
  variables: {
    dark: {
      diffViewerBackground: '#020617',
      diffViewerColor: '#cbd5e1',
      addedBackground: '#064e3b45',
      addedColor: '#a7f3d0',
      removedBackground: '#88133745',
      removedColor: '#fecdd3',
      wordAddedBackground: '#05966980',
      wordRemovedBackground: '#e11d4880',
      addedGutterBackground: '#064e3b70',
      removedGutterBackground: '#88133770',
      gutterBackground: '#0f172a',
      gutterBackgroundDark: '#020617',
      highlightBackground: '#1e293b',
      highlightGutterBackground: '#1e293b',
      emptyLineBackground: '#090d16',
      gutterColor: '#64748b',
      addedGutterColor: '#34d399',
      removedGutterColor: '#fb7185',
      diffViewerTitleBackground: '#0f172a',
      diffViewerTitleColor: '#cbd5e1',
      diffViewerTitleBorderColor: '#1e293b',
    },
  },
  line: {
    fontSize: '11.5px',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
};

export const SystematicRefinerPanel: React.FC<SystematicRefinerPanelProps> = ({
  promptText,
  activePersona,
  templateName,
  workspaceTemplates = [],
  savedLibraryItems,
  onSaveLibraryItem,
  onDeleteLibraryItem,
  onUpdateLibraryTags,
  onUpdateLibraryCategory,
  autoRefineBeforeLlm,
  onToggleAutoRefineBeforeLlm,
  refinementHistory,
  onRecordRefinementHistory,
  onDeleteRefinementHistory,
  onApplyPrompt,
  onOpenVisualDiffTab,
  onPromoteRefinedToTemplates,
}) => {
  const { addToast } = useToast();
  const [activeRefinerSection, setActiveRefinerSection] = useState<
    'all' | 'iterative-3q' | '3-option' | 'library'
  >('all');
  const [includeCoT, setIncludeCoT] = useState(true);
  const [targetAudience, setTargetAudience] = useState('Technical & Governance Stakeholders');
  const [previewResult, setPreviewResult] = useState<SystematicRefinementResult | null>(null);
  const [showHistory, setShowHistory] = useState(true);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [inlineDiffPair, setInlineDiffPair] = useState<{
    leftTitle: string;
    leftContent: string;
    rightTitle: string;
    rightContent: string;
  } | null>(null);
  const [internalLibrary, setInternalLibrary] = useState<SavedRefinedPrompt[]>(() =>
    loadSavedRefinedPrompts()
  );
  const savedRefinedLibrary = savedLibraryItems ?? internalLibrary;

  // Template retrieval & {{variable}} injection state
  const [selectedRetrieveKey, setSelectedRetrieveKey] = useState<string>('');
  const [retrievedSourceLabel, setRetrievedSourceLabel] = useState<string | null>(null);
  const [refinerVarValues, setRefinerVarValues] = useState<Record<string, string>>({});

  const parsedPlaceholders = useMemo(
    () => parsePromptPlaceholders(promptText),
    [promptText]
  );

  const handleSaveToRefinedLibrary = (
    entry: Omit<SavedRefinedPrompt, 'id' | 'createdAtUTC' | 'updatedAtUTC'>
  ) => {
    if (onSaveLibraryItem) {
      onSaveLibraryItem(entry);
      return;
    }
    const nowUtc = formatCurrentUtcTimestamp();
    const newItem: SavedRefinedPrompt = {
      ...entry,
      id: `ref_lib_${Date.now()}`,
      createdAtUTC: nowUtc,
      updatedAtUTC: nowUtc,
    };
    setInternalLibrary((prev) => {
      const next = [newItem, ...prev];
      persistSavedRefinedPrompts(next);
      return next;
    });
  };

  const handleDeleteFromRefinedLibrary = (id: string) => {
    if (onDeleteLibraryItem) {
      onDeleteLibraryItem(id);
      return;
    }
    setInternalLibrary((prev) => {
      const next = prev.filter((item) => item.id !== id);
      persistSavedRefinedPrompts(next);
      return next;
    });
    addToast('Removed item from Refined Prompt Library.', 'info');
  };

  const handleUpdateLibraryTagsInternal = (id: string, nextTags: string[]) => {
    if (onUpdateLibraryTags) {
      onUpdateLibraryTags(id, nextTags);
      return;
    }
    const nowUtc = formatCurrentUtcTimestamp();
    setInternalLibrary((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, tags: nextTags, updatedAtUTC: nowUtc } : item
      );
      persistSavedRefinedPrompts(next);
      return next;
    });
  };

  const handleUpdateLibraryCategoryInternal = (id: string, nextCategory: string) => {
    if (onUpdateLibraryCategory) {
      onUpdateLibraryCategory(id, nextCategory);
      return;
    }
    const nowUtc = formatCurrentUtcTimestamp();
    setInternalLibrary((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, category: nextCategory, updatedAtUTC: nowUtc } : item
      );
      persistSavedRefinedPrompts(next);
      return next;
    });
  };

  const handleRetrieveTemplateByKey = (key: string) => {
    setSelectedRetrieveKey(key);
    if (!key) return;
    if (key.startsWith('lib:')) {
      const id = key.slice(4);
      const found = savedRefinedLibrary.find((item) => item.id === id);
      if (!found) return;
      onApplyPrompt(found.promptText, `Retrieved saved template "${found.title}" into Refiner`);
      setRetrievedSourceLabel(`${found.title} (Refined Library)`);
      addToast(`Retrieved "${found.title}" into Refiner tool.`, 'success');
      return;
    }
    if (key.startsWith('ws:')) {
      const id = key.slice(3);
      const found = workspaceTemplates.find((tpl, idx) => (tpl.id || `ws_${idx}`) === id);
      if (!found) return;
      const tplLabel = found.name || 'Workspace Template';
      const content = found.draftContent || found.versions?.[0]?.content || '';
      if (!content.trim()) {
        addToast(`Workspace template "${tplLabel}" has no draft content yet.`, 'warning');
        return;
      }
      onApplyPrompt(content, `Retrieved workspace template "${tplLabel}" into Refiner`);
      setRetrievedSourceLabel(`${tplLabel} (Workspace Template)`);
      addToast(`Retrieved "${tplLabel}" into Refiner tool.`, 'success');
    }
  };

  const handleInjectVariablesIntoRefiner = () => {
    if (parsedPlaceholders.fields.length === 0) return;
    const filledCount = parsedPlaceholders.fields.filter(
      (f) => (refinerVarValues[f.name] || f.defaultValue || '').trim().length > 0
    ).length;
    if (filledCount === 0) {
      addToast('Enter at least one variable value before injecting.', 'warning');
      return;
    }
    const interpolated = interpolatePromptPlaceholders(
      promptText,
      refinerVarValues,
      parsedPlaceholders.fields
    );
    onApplyPrompt(
      interpolated,
      `Injected ${filledCount} dynamic variable(s) into Refiner prompt`
    );
    addToast(`Injected ${filledCount} placeholder variable(s) into active prompt.`, 'success');
  };

  const handleFillSampleRefinerVars = () => {
    const next: Record<string, string> = { ...refinerVarValues };
    parsedPlaceholders.fields.forEach((f) => {
      if (next[f.name]?.trim()) return;
      const key = f.name.toLowerCase();
      if (f.defaultValue) next[f.name] = f.defaultValue;
      else if (key.includes('model')) next[f.name] = 'Sentinel-v2.4-Frontier';
      else if (key.includes('jurisdiction') || key.includes('regime')) {
        next[f.name] = 'EU AI Act / DORA / NIST AI RMF';
      } else if (key.includes('enclave') || key.includes('cluster')) {
        next[f.name] = 'GLOBAL-CORE-TDX-01';
      } else if (key.includes('incident') || key.includes('scenario')) {
        next[f.name] = 'Correlated cross-enclave drift (Δ_drift = 0.041)';
      } else if (key.includes('pipeline')) next[f.name] = 'opa-rego-predeploy-gate';
      else next[f.name] = `Sample ${f.name.replace(/_/g, ' ')}`;
    });
    setRefinerVarValues(next);
  };

  const liveAnalysis = useMemo(
    () => identifyPromptComponents(promptText, activePersona),
    [promptText, activePersona]
  );

  const handleRunSystematicRefiner = () => {
    if (!promptText.trim()) {
      addToast('Enter prompt text in the editor before running systematic refinement.', 'warning');
      return;
    }
    const result = refinePromptSystematically(promptText, {
      activePersona,
      includeChainOfThought: includeCoT,
      targetAudience,
    });
    setPreviewResult(result);
    setInlineDiffPair({
      leftTitle: `Before Refinement (Score ${result.scoreBefore}/100)`,
      leftContent: result.originalPrompt,
      rightTitle: `PCTO Refined Draft (Score ${result.scoreAfter}/100)`,
      rightContent: result.refinedPrompt,
    });
    addToast(
      `Extracted Persona, Context, Task & Output Format (${result.scoreBefore} → ${result.scoreAfter}/100). Review & apply below.`,
      'success'
    );
  };

  const handleApplyAndSaveRefinement = () => {
    const result =
      previewResult ||
      refinePromptSystematically(promptText, {
        activePersona,
        includeChainOfThought: includeCoT,
        targetAudience,
      });

    const entry: RefinedPromptHistoryEntry = {
      id: `ref_${Date.now()}`,
      timestamp: Date.now(),
      label: `PCTO Refinement (${result.scoreBefore}→${result.scoreAfter})`,
      templateName: templateName || 'Active Prompt Draft',
      originalPrompt: result.originalPrompt,
      refinedPrompt: result.refinedPrompt,
      scoreBefore: result.scoreBefore,
      scoreAfter: result.scoreAfter,
      persona: result.analysisAfter.persona.value,
      context: result.analysisAfter.context.value,
      task: result.analysisAfter.task.value,
      outputFormat: result.analysisAfter.outputFormat.value,
      improvements: result.improvements,
    };

    onRecordRefinementHistory(entry);
    onApplyPrompt(
      result.refinedPrompt,
      `PCTO systematic refinement (${result.scoreBefore}→${result.scoreAfter}/100)`
    );
    setPreviewResult(null);
    addToast(
      `Applied refined prompt (${result.scoreAfter}/100) and archived original state for instant revert.`,
      'success'
    );
  };

  const toggleCompareId = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const handleCompareSelectedEntries = () => {
    if (compareIds.length !== 2) return;
    const first = refinementHistory.find((e) => e.id === compareIds[0]);
    const second = refinementHistory.find((e) => e.id === compareIds[1]);
    if (!first || !second) return;
    const [older, newer] = first.timestamp <= second.timestamp ? [first, second] : [second, first];
    setInlineDiffPair({
      leftTitle: `${older.label} (${new Date(older.timestamp).toLocaleTimeString()})`,
      leftContent: older.refinedPrompt,
      rightTitle: `${newer.label} (${new Date(newer.timestamp).toLocaleTimeString()})`,
      rightContent: newer.refinedPrompt,
    });
  };

  const pillarCards = [
    {
      key: 'Persona',
      icon: UserCheck,
      data: liveAnalysis.persona,
      accent: 'text-cyan-400',
    },
    {
      key: 'Context',
      icon: Layers,
      data: liveAnalysis.context,
      accent: 'text-indigo-400',
    },
    {
      key: 'Task',
      icon: Target,
      data: liveAnalysis.task,
      accent: 'text-emerald-400',
    },
    {
      key: 'Output Format',
      icon: FileOutput,
      data: liveAnalysis.outputFormat,
      accent: 'text-amber-400',
    },
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4 shadow-xl">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Wand2 className="w-4 h-4 text-cyan-400" />
            <span>Systematic Prompt Refiner (Persona · Context · Task · Output Format)</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Parses your draft into explicit PCTO pillars, wraps inputs in anti-injection delimiters, and preserves refinement history for side-by-side comparison and revert.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="text-xs font-mono tabular-nums px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-slate-300">
            PCTO Score:{' '}
            <strong
              className={
                liveAnalysis.qualityScore >= 85
                  ? 'text-emerald-400'
                  : liveAnalysis.qualityScore >= 65
                  ? 'text-amber-400'
                  : 'text-rose-400'
              }
            >
              {liveAnalysis.qualityScore}/100
            </strong>
          </div>

          <button
            type="button"
            onClick={() => onToggleAutoRefineBeforeLlm(!autoRefineBeforeLlm)}
            className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
              autoRefineBeforeLlm
                ? 'bg-emerald-950/70 border-emerald-700 text-emerald-300'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
            title="Automatically apply PCTO systematic prompt refinement before passing the prompt to LLM simulation"
          >
            <Sparkles className="w-3 h-3" />
            <span>Auto-Refine Before LLM: {autoRefineBeforeLlm ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={handleRunSystematicRefiner}
            className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Refine Systematically</span>
          </button>
        </div>
      </div>

      {/* Controls Row */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs font-mono">
        <div className="md:col-span-7 flex items-center gap-2">
          <span className="text-slate-400 whitespace-nowrap">Target Audience:</span>
          <input
            type="text"
            value={targetAudience}
            onChange={(e) => setTargetAudience(e.target.value)}
            className="flex-1 bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-slate-200 outline-none focus:border-cyan-500"
            placeholder="e.g. Regulatory Risk Committee & Lead Engineers"
          />
        </div>
        <div className="md:col-span-5 flex items-center justify-between md:justify-end gap-4">
          <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={includeCoT}
              onChange={(e) => setIncludeCoT(e.target.checked)}
              className="accent-cyan-500"
            />
            <span>Include Stepwise CoT Verification</span>
          </label>
          <span className="text-[11px] text-slate-400 tabular-nums">
            Delimiters: {liveAnalysis.hasDelimiters ? 'Active' : 'Missing'}
          </span>
        </div>
      </div>

      {/* Workflow Mode Switcher */}
      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
        {[
          { id: 'all' as const, label: 'All Refinement Tools', icon: Sparkles },
          { id: 'iterative-3q' as const, label: 'Iterative 3-Question Refiner', icon: MessageSquarePlus },
          { id: '3-option' as const, label: '3-Option AI Variants', icon: Wand2 },
          { id: 'library' as const, label: `Refined Library (${savedRefinedLibrary.length})`, icon: BookmarkPlus },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeRefinerSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveRefinerSection(tab.id)}
              className={`px-2.5 py-1.5 rounded-lg border flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-indigo-600 border-indigo-500 text-white font-bold'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Saved Template Retrieval & Dynamic {{variable}} Injection */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <FolderOpen className="w-4 h-4 text-cyan-400 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-mono font-bold text-slate-200 flex items-center gap-2 flex-wrap">
                <span>Retrieve Saved Template &amp; Inject Dynamic Variables</span>
                {retrievedSourceLabel && (
                  <span className="text-[11px] font-normal text-cyan-300 truncate">
                    &middot; Active: {retrievedSourceLabel}
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-400">
                Pull categorized saved templates or workspace drafts into the Refiner and inject {'{{variable}}'} placeholders.
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              value={selectedRetrieveKey}
              onChange={(e) => handleRetrieveTemplateByKey(e.target.value)}
              aria-label="Retrieve saved prompt template into Refiner"
              className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500 max-w-xs"
            >
              <option value="">-- Retrieve Saved Template into Refiner --</option>
              {savedRefinedLibrary.length > 0 && (
                <optgroup label={`Refined Prompt Library (${savedRefinedLibrary.length})`}>
                  {savedRefinedLibrary.map((item) => (
                    <option key={item.id} value={`lib:${item.id}`}>
                      [{item.category || 'AI Governance'}] {item.title}
                    </option>
                  ))}
                </optgroup>
              )}
              {workspaceTemplates.length > 0 && (
                <optgroup label={`Workspace Governance Templates (${workspaceTemplates.length})`}>
                  {workspaceTemplates.map((tpl, idx) => {
                    const tplId = tpl.id || `ws_${idx}`;
                    return (
                      <option key={tplId} value={`ws:${tplId}`}>
                        [{tpl.category || 'Governance'}] {tpl.name || 'Untitled Template'}
                      </option>
                    );
                  })}
                </optgroup>
              )}
            </select>
          </div>
        </div>

        {/* Inline {{variable}} Placeholder Detection & Injection */}
        <div className="pt-2.5 border-t border-slate-800/80 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
            <span className="text-slate-300 font-semibold flex items-center gap-1.5">
              <Braces className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                Detected Placeholders ({parsedPlaceholders.fields.length})
              </span>
            </span>

            {parsedPlaceholders.fields.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleFillSampleRefinerVars}
                  className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Fill Sample Values
                </button>
                <button
                  type="button"
                  onClick={() => setRefinerVarValues({})}
                  className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Reset Vars
                </button>
                <button
                  type="button"
                  onClick={handleInjectVariablesIntoRefiner}
                  className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Inject Variables</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>

          {parsedPlaceholders.fields.length === 0 ? (
            <div className="text-[11px] font-mono text-slate-500">
              No {'{{variable}}'} or {'{variable}'} placeholders found in current draft. Retrieve a template above or add {'{{model_name}}'} to enable injection.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {parsedPlaceholders.fields.map((field) => (
                <div key={field.name} className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <label className="text-emerald-400 font-bold truncate">
                      {field.rawTokens[0] || `{{${field.name}}}`}
                    </label>
                    <span className="text-slate-500 tabular-nums shrink-0">
                      {field.occurrences}x
                    </span>
                  </div>
                  <input
                    type={field.inputType === 'number' ? 'number' : 'text'}
                    value={refinerVarValues[field.name] ?? ''}
                    onChange={(e) =>
                      setRefinerVarValues((prev) => ({
                        ...prev,
                        [field.name]: e.target.value,
                      }))
                    }
                    placeholder={field.hint}
                    className="w-full px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-xs font-mono text-slate-100 outline-none focus:border-emerald-500"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Iterative 3-Clarifying-Questions Workflow (Persona, Tone, Specific Constraints) */}
      {(activeRefinerSection === 'all' || activeRefinerSection === 'iterative-3q') && (
        <IterativeClarifyingRefiner
          editorPromptText={promptText}
          activePersona={activePersona}
          targetAudience={targetAudience}
          onSaveToRefinedLibrary={handleSaveToRefinedLibrary}
          onApplyToEditor={(refinedPrompt, note, initialIdea) => {
            const scoreBefore = Math.round(evaluatePromptSafety(initialIdea || promptText).safetyScore);
            const scoreAfter = Math.round(evaluatePromptSafety(refinedPrompt).safetyScore);
            const parsedAfter = identifyPromptComponents(refinedPrompt, activePersona);
            const entry: RefinedPromptHistoryEntry = {
              id: `ref_3q_${Date.now()}`,
              timestamp: Date.now(),
              label: 'Iterative 3-Q Refinement',
              templateName: templateName || 'Active Prompt Draft',
              originalPrompt: initialIdea || promptText,
              refinedPrompt,
              scoreBefore,
              scoreAfter,
              persona: parsedAfter.persona.value,
              context: parsedAfter.context.value,
              task: parsedAfter.task.value,
              outputFormat: parsedAfter.outputFormat.value,
              improvements: ['Clarified Persona, Tone, and Specific Output Constraints'],
            };
            onRecordRefinementHistory(entry);
            onApplyPrompt(refinedPrompt, note);
            addToast('Applied 3-question iterative refinement to editor.', 'success');
          }}
        />
      )}

      {/* Systematic AI 3-Option Workflow (Clarity, Technical Precision, Creative Depth) */}
      {(activeRefinerSection === 'all' || activeRefinerSection === '3-option') && (
        <PromptVariantRefiner
          editorPromptText={promptText}
          activePersona={activePersona}
          targetAudience={targetAudience}
          onSelectAndApplyVariant={(variant: PromptVariantOption, roughSource: string) => {
            const scoreBefore = Math.round(evaluatePromptSafety(roughSource || promptText).safetyScore);
            const scoreAfter = Math.round(evaluatePromptSafety(variant.improvedPrompt).safetyScore);
            const parsedAfter = identifyPromptComponents(variant.improvedPrompt, activePersona);
            const entry: RefinedPromptHistoryEntry = {
              id: `ref_ai_${Date.now()}`,
              timestamp: Date.now(),
              label: `AI Option: ${variant.focus}`,
              templateName: templateName || 'Active Prompt Draft',
              originalPrompt: roughSource || promptText,
              refinedPrompt: variant.improvedPrompt,
              scoreBefore,
              scoreAfter,
              persona: parsedAfter.persona.value,
              context: parsedAfter.context.value,
              task: parsedAfter.task.value,
              outputFormat: parsedAfter.outputFormat.value,
              improvements: variant.keyChanges || [variant.rationale],
            };
            onRecordRefinementHistory(entry);
            onApplyPrompt(
              variant.improvedPrompt,
              `Applied AI "${variant.focus}" refinement option`
            );
            addToast(`Applied "${variant.focus}" refinement option to editor.`, 'success');
          }}
        />
      )}

      {/* Saved Refined Prompt Library (Tags, Intended Use Case, Copy to Clipboard) */}
      {(activeRefinerSection === 'all' || activeRefinerSection === 'library') && (
        <RefinedPromptLibraryPanel
          items={savedRefinedLibrary}
          currentEditorPrompt={promptText}
          defaultTitle={templateName}
          onSavePrompt={handleSaveToRefinedLibrary}
          onDeletePrompt={handleDeleteFromRefinedLibrary}
          onUpdateTags={handleUpdateLibraryTagsInternal}
          onUpdateCategory={handleUpdateLibraryCategoryInternal}
          onLoadIntoEditor={(item) => {
            onApplyPrompt(item.promptText, `Loaded "${item.title}" from Refined Prompt Library`);
            addToast(`Loaded "${item.title}" into editor.`, 'success');
          }}
          onRetrieveIntoRefiner={(item) => {
            onApplyPrompt(
              item.promptText,
              `Retrieved "${item.title}" into Systematic Refiner`
            );
            setRetrievedSourceLabel(`${item.title} (Refined Library)`);
            setSelectedRetrieveKey(`lib:${item.id}`);
            setActiveRefinerSection('all');
            addToast(
              `Retrieved "${item.title}" into Refiner. Fill any {{variables}} or refine PCTO pillars above.`,
              'info'
            );
          }}
          onPromoteToTemplateLibrary={onPromoteRefinedToTemplates}
        />
      )}

      {/* 4 Extracted PCTO Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
        {pillarCards.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.key}
              className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                <span className="font-bold text-slate-200 flex items-center gap-1.5">
                  <Icon className={`w-3.5 h-3.5 ${pillar.accent}`} />
                  {pillar.key}
                </span>
                <span
                  className={`flex items-center gap-1 text-[10px] font-semibold ${
                    pillar.data.detected ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {pillar.data.detected ? (
                    <>
                      <CheckCircle2 className="w-3 h-3" /> Detected
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-3 h-3" /> Synthesized
                    </>
                  )}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-snug line-clamp-2 font-mono">
                {pillar.data.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Proposed Refinement Preview & Apply Bar */}
      {previewResult && (
        <div className="bg-slate-950 border border-cyan-800/70 rounded-xl p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
            <div className="text-xs font-mono">
              <span className="font-bold text-cyan-300">Proposed PCTO Refinement Ready</span>
              <span className="mx-2 text-slate-600">&middot;</span>
              <span className="text-slate-300 tabular-nums">
                Score {previewResult.scoreBefore} →{' '}
                <strong className="text-emerald-400">{previewResult.scoreAfter}/100</strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPreviewResult(null)}
                className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono cursor-pointer"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={handleApplyAndSaveRefinement}
                className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Apply &amp; Save to History</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {previewResult.improvements.length > 0 && (
            <ul className="space-y-1 text-[11px] font-mono text-emerald-300">
              {previewResult.improvements.map((imp, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{imp}</span>
                </li>
              ))}
            </ul>
          )}

          <pre className="bg-slate-900 border border-slate-800 rounded-lg p-3 text-[11px] font-mono text-slate-200 whitespace-pre-wrap max-h-52 overflow-y-auto leading-relaxed">
            {previewResult.refinedPrompt}
          </pre>
        </div>
      )}

      {/* Inline Side-by-Side Comparison Viewer */}
      {inlineDiffPair && (
        <div className="bg-slate-950 border border-indigo-800/70 rounded-xl overflow-hidden">
          <div className="px-3.5 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2 text-xs font-mono">
            <span className="font-bold text-indigo-300 flex items-center gap-1.5">
              <GitCompare className="w-3.5 h-3.5" />
              <span>Side-by-Side Version Comparison</span>
            </span>
            <div className="flex items-center gap-2">
              {onOpenVisualDiffTab && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenVisualDiffTab(inlineDiffPair.leftContent, inlineDiffPair.rightContent)
                  }
                  className="px-2 py-0.5 rounded bg-indigo-950 hover:bg-indigo-900 border border-indigo-700 text-indigo-200 text-[11px] cursor-pointer"
                >
                  Open Full Visual Diff
                </button>
              )}
              <button
                type="button"
                onClick={() => setInlineDiffPair(null)}
                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] cursor-pointer"
              >
                Close Diff
              </button>
            </div>
          </div>
          <div className="max-h-72 overflow-auto">
            <ReactDiffViewer
              oldValue={inlineDiffPair.leftContent}
              newValue={inlineDiffPair.rightContent}
              splitView={true}
              useDarkTheme={true}
              compareMethod={DiffMethod.WORDS}
              leftTitle={inlineDiffPair.leftTitle}
              rightTitle={inlineDiffPair.rightTitle}
              styles={DIFF_DARK_STYLES}
            />
          </div>
        </div>
      )}

      {/* Refined Prompt History (Compare & Revert) */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-3.5 py-2.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowHistory((prev) => !prev)}
            className="text-xs font-mono font-bold text-slate-200 flex items-center gap-2 cursor-pointer"
          >
            <History className="w-3.5 h-3.5 text-fuchsia-400" />
            <span>Refined Prompt History ({refinementHistory.length})</span>
            {showHistory ? (
              <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>

          <div className="flex items-center gap-2 text-[11px] font-mono">
            {compareIds.length === 2 ? (
              <button
                type="button"
                onClick={handleCompareSelectedEntries}
                className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-1 cursor-pointer"
              >
                <GitCompare className="w-3 h-3" />
                <span>Compare 2 Selected</span>
              </button>
            ) : (
              <span className="text-slate-500">
                Select 2 versions to compare ({compareIds.length}/2)
              </span>
            )}
          </div>
        </div>

        {showHistory && (
          <div className="p-3 space-y-2 max-h-64 overflow-y-auto">
            {refinementHistory.length === 0 ? (
              <div className="text-xs font-mono text-slate-500 py-3 text-center">
                No refined prompt snapshots saved yet. Click &ldquo;Refine Systematically&rdquo; above to archive your first PCTO iteration.
              </div>
            ) : (
              refinementHistory.map((entry) => {
                const isChecked = compareIds.includes(entry.id);
                return (
                  <div
                    key={entry.id}
                    className={`p-2.5 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-[11px] font-mono ${
                      isChecked
                        ? 'bg-indigo-950/30 border-indigo-600/80'
                        : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleCompareId(entry.id)}
                        aria-label={`Select ${entry.label} for comparison`}
                        className="mt-0.5 accent-indigo-500 cursor-pointer"
                      />
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="font-bold text-slate-100">{entry.label}</span>
                          <span className="text-slate-500">&middot;</span>
                          <span className="text-cyan-300 truncate max-w-[200px]">
                            {entry.templateName}
                          </span>
                          <span className="text-slate-500">&middot;</span>
                          <span className="text-slate-400 tabular-nums">
                            {new Date(entry.timestamp).toLocaleString()}
                          </span>
                          <span className="text-slate-500">&middot;</span>
                          <span className="text-emerald-400 font-bold tabular-nums">
                            {entry.scoreBefore} → {entry.scoreAfter}/100
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          Persona: {entry.persona} · Format: {entry.outputFormat}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                      <button
                        type="button"
                        onClick={() =>
                          setInlineDiffPair({
                            leftTitle: `Original (${entry.scoreBefore}/100)`,
                            leftContent: entry.originalPrompt,
                            rightTitle: `Refined (${entry.scoreAfter}/100)`,
                            rightContent: entry.refinedPrompt,
                          })
                        }
                        className="px-2 py-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-700 text-indigo-300 text-[10px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        title="Compare original prompt vs refined prompt side by side"
                      >
                        <GitCompare className="w-3 h-3" />
                        <span>Diff Orig vs Refined</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onApplyPrompt(
                            entry.originalPrompt,
                            `Reverted to pre-refinement prompt from ${new Date(entry.timestamp).toLocaleTimeString()}`
                          );
                          addToast('Reverted editor to original unrefined prompt version.', 'info');
                        }}
                        className="px-2 py-1 rounded bg-amber-950/60 hover:bg-amber-900 border border-amber-700 text-amber-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        title="Revert editor back to the original prompt before this refinement"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Revert Original</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onApplyPrompt(
                            entry.refinedPrompt,
                            `Restored refined PCTO prompt (${entry.label})`
                          );
                          addToast('Loaded refined PCTO prompt into editor.', 'success');
                        }}
                        className="px-2 py-1 rounded bg-cyan-950/70 hover:bg-cyan-900 border border-cyan-700 text-cyan-300 text-[10px] font-bold cursor-pointer whitespace-nowrap"
                      >
                        Load Refined
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteRefinementHistory(entry.id)}
                        className="p-1 rounded bg-slate-950 hover:bg-rose-950 text-slate-500 hover:text-rose-300 border border-slate-800 cursor-pointer"
                        title="Delete refinement history entry"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
};
