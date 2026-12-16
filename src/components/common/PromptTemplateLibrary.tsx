import React, { useState, useMemo } from 'react';
import {
  PromptTemplate,
  PromptCategory,
  extractPlaceholders,
  interpolatePromptTemplate,
  loadPromptTemplates,
  savePromptTemplates
} from '../../services/promptWorkbenchService';
import { useGovernance } from '../../contexts/GovernanceContext';
import {
  FolderOpen,
  Tag,
  Plus,
  Search,
  Download,
  Upload,
  Copy,
  CheckCircle2,
  Trash2,
  Edit3,
  Play,
  X,
  FileJson,
  Sparkles,
  Sliders,
  ChevronRight,
  ShieldCheck,
  Star,
  Check
} from 'lucide-react';

export interface PromptBlueprintMetadata extends PromptTemplate {
  tags?: string[];
  isPinned?: boolean;
  version?: string;
  schemaVersion?: string;
}

interface PromptTemplateLibraryProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (template: PromptTemplate) => void;
  onExecuteCompiled?: (compiledPrompt: string, template: PromptTemplate) => void;
}

export const PromptTemplateLibrary: React.FC<PromptTemplateLibraryProps> = ({
  isOpen,
  onClose,
  onSelectTemplate,
  onExecuteCompiled
}) => {
  const { role, recordAuditEvent } = useGovernance();

  const [templates, setTemplates] = useState<PromptTemplate[]>(() => loadPromptTemplates());
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | PromptCategory>('ALL');
  const [selectedTag, setSelectedTag] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeBlueprintId, setActiveBlueprintId] = useState<string | null>(templates[0]?.id || null);
  const [isViewJsonModalOpen, setIsViewJsonModalOpen] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  // New blueprint drawer state
  const [isCreatingBlueprint, setIsCreatingBlueprint] = useState<boolean>(false);
  const [draftName, setDraftName] = useState<string>('');
  const [draftCategory, setDraftCategory] = useState<PromptCategory>('COMPLIANCE');
  const [draftDescription, setDraftDescription] = useState<string>('');
  const [draftStructure, setDraftStructure] = useState<string>('Assess [topic] under [framework] in a [tone] tone with audit citations.');
  const [draftTagsInput, setDraftTagsInput] = useState<string>('Statutory, Compliance, GIEN-Audit');

  const notify = (msg: string) => {
    setFeedbackNotice(msg);
    setTimeout(() => setFeedbackNotice(null), 3000);
  };

  // Derive all unique tags across all blueprints
  const allTags = useMemo(() => {
    const set = new Set<string>();
    templates.forEach((tpl) => {
      // Auto-assign default tags based on category & placeholders
      const phs = extractPlaceholders(tpl.templateStructure);
      phs.forEach((p) => set.add(`#${p}`));
      set.add(`#${tpl.category}`);
      if (tpl.category === 'COMPLIANCE') {
        set.add('#EU-AI-Act');
        set.add('#DORA');
      } else if (tpl.category === 'CODING') {
        set.add('#Invariants');
        set.add('#Algorithms');
      } else if (tpl.category === 'CREATIVE') {
        set.add('#Worldbuilding');
      }
    });
    return Array.from(set);
  }, [templates]);

  const filteredTemplates = useMemo(() => {
    return templates.filter((tpl) => {
      if (selectedCategory !== 'ALL' && tpl.category !== selectedCategory) {
        return false;
      }
      if (selectedTag !== 'ALL') {
        const phs = extractPlaceholders(tpl.templateStructure).map((p) => `#${p}`);
        const catTag = `#${tpl.category}`;
        const hasTag = phs.includes(selectedTag) || catTag === selectedTag;
        if (!hasTag) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const mName = tpl.name.toLowerCase().includes(q);
        const mDesc = tpl.description.toLowerCase().includes(q);
        const mStruct = tpl.templateStructure.toLowerCase().includes(q);
        return mName || mDesc || mStruct;
      }
      return true;
    });
  }, [templates, selectedCategory, selectedTag, searchQuery]);

  const activeBlueprint = useMemo(() => {
    return templates.find((t) => t.id === activeBlueprintId) || templates[0];
  }, [templates, activeBlueprintId]);

  const activeJsonMetadata = useMemo(() => {
    if (!activeBlueprint) return '{}';
    const metadata = {
      $schema: 'https://gien.mesh/schemas/prompt-blueprint-v2.json',
      blueprintId: activeBlueprint.id,
      name: activeBlueprint.name,
      category: activeBlueprint.category,
      description: activeBlueprint.description,
      templateStructure: activeBlueprint.templateStructure,
      placeholders: extractPlaceholders(activeBlueprint.templateStructure),
      defaultValues: activeBlueprint.defaultValues,
      customizationExamples: activeBlueprint.customizationExamples || [],
      provenance: {
        authorRole: role,
        updatedAtUTC: activeBlueprint.updatedAtUTC,
        pqcHashDigest: `0x${activeBlueprint.id.replace(/[^a-f0-9]/gi, '').padEnd(32, 'a').slice(0, 32)}`,
        merkleBlockAnchor: '#846200'
      }
    };
    return JSON.stringify(metadata, null, 2);
  }, [activeBlueprint, role]);

  const handleCopy = (text: string, idKey: string) => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(text);
    }
    setCopiedId(idKey);
    setTimeout(() => setCopiedId(null), 2000);
    notify('Copied JSON Blueprint metadata');
  };

  const handleDownloadJson = (blueprint: PromptTemplate) => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(activeJsonMetadata);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `prompt-blueprint-${blueprint.id}.json`);
    downloadAnchor.click();
    notify(`Exported blueprint "${blueprint.name}"`);
  };

  const handleExportAllJson = () => {
    const bundle = {
      registry: 'GIEN Planetary Supervisory Prompt Blueprints',
      version: '2.4.0',
      exportedAtUTC: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      blueprints: templates
    };
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(bundle, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `gien-prompt-blueprints-bundle-${Date.now()}.json`);
    downloadAnchor.click();
    notify('Exported entire prompt blueprint library bundle');
  };

  const handleCreateNewBlueprint = () => {
    const name = draftName.trim() || 'Untitled Blueprint';
    const structure = draftStructure.trim();
    if (!structure) {
      notify('Prompt structure cannot be empty.');
      return;
    }
    const placeholders = extractPlaceholders(structure);
    const defaults: Record<string, string> = {};
    placeholders.forEach((p) => {
      defaults[p] = `Default ${p}`;
    });

    const nowUTC = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
    const newTpl: PromptTemplate = {
      id: `blueprint-${Date.now()}`,
      name,
      category: draftCategory,
      description: draftDescription.trim() || `Organized prompt blueprint with ${placeholders.length} parameter(s).`,
      templateStructure: structure,
      defaultValues: defaults,
      createdAtUTC: nowUTC,
      updatedAtUTC: nowUTC
    };

    const nextList = [newTpl, ...templates];
    setTemplates(nextList);
    savePromptTemplates(nextList);
    setActiveBlueprintId(newTpl.id);
    setIsCreatingBlueprint(false);
    notify(`Created new blueprint "${newTpl.name}"`);

    void recordAuditEvent({
      eventType: 'COMPLIANCE_MODIFICATION',
      severity: 'NOMINAL',
      targetResource: `Prompt Blueprint (${newTpl.id})`,
      actionSummary: `Saved prompt blueprint "${newTpl.name}" to organized template library.`
    });
  };

  const handleDeleteBlueprint = (id: string) => {
    if (templates.length <= 1) {
      notify('At least one prompt blueprint must remain in library.');
      return;
    }
    const nextList = templates.filter((t) => t.id !== id);
    setTemplates(nextList);
    savePromptTemplates(nextList);
    if (activeBlueprintId === id && nextList[0]) {
      setActiveBlueprintId(nextList[0].id);
    }
    notify('Blueprint removed from library.');
  };

  const handleExecuteQuick = (tpl: PromptTemplate) => {
    const placeholders = extractPlaceholders(tpl.templateStructure);
    const vals: Record<string, string> = { ...tpl.defaultValues };
    placeholders.forEach((p) => {
      if (!vals[p]) vals[p] = `Sample ${p}`;
    });
    const compiled = interpolatePromptTemplate(tpl.templateStructure, vals);
    if (onExecuteCompiled) {
      onExecuteCompiled(compiled, tpl);
    } else {
      onSelectTemplate(tpl);
    }
    notify(`Loaded & compiled "${tpl.name}"`);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-mono">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Side-Drawer Container */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-2xl bg-gray-900 border-l border-gray-800 shadow-2xl flex flex-col">
          {/* DRAWER TOP BAR */}
          <div className="p-4 bg-gray-950 border-b border-gray-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-indigo-950 border border-indigo-700 text-indigo-400">
                <FolderOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-100 uppercase tracking-wider flex items-center gap-2">
                  <span>Prompt Blueprint Library</span>
                  <span className="px-2 py-0.5 rounded bg-indigo-900/60 border border-indigo-700 text-[10px] text-indigo-300">
                    {templates.length} Blueprints
                  </span>
                </h3>
                <p className="text-xs text-gray-400 font-sans">
                  Organize, tag, and inspect JSON metadata for reusable prompt blueprints.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportAllJson}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-bold transition-colors cursor-pointer"
                title="Export all blueprints as JSON bundle"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export All</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-gray-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {feedbackNotice && (
            <div className="px-4 py-2 bg-emerald-950/90 border-b border-emerald-800 text-emerald-300 text-xs flex items-center justify-between animate-in fade-in">
              <span>✓ {feedbackNotice}</span>
            </div>
          )}

          {/* SEARCH & FILTERS */}
          <div className="p-4 bg-gray-950/70 border-b border-gray-800 space-y-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search blueprints by name, category, or parameter..."
                className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-gray-900 border border-gray-700 text-xs text-gray-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-[10px] text-gray-500 mr-1 uppercase">Categories:</span>
              {(['ALL', 'CONTENT_GENERATION', 'CODE_EXPLANATION', 'DATA_ANALYSIS', 'CREATIVE', 'CODING', 'COMPLIANCE'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2 py-0.5 rounded text-[10px] transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-indigo-600 text-white font-bold'
                      : 'bg-gray-900 border border-gray-800 text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Tag Filter Chips */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-[10px] text-gray-500 mr-1 flex items-center gap-1 uppercase">
                <Tag className="w-3 h-3 text-cyan-400" />
                Tags:
              </span>
              <button
                type="button"
                onClick={() => setSelectedTag('ALL')}
                className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${
                  selectedTag === 'ALL'
                    ? 'bg-cyan-700 text-white font-bold'
                    : 'bg-gray-900 border border-gray-800 text-gray-400'
                }`}
              >
                All Tags
              </button>
              {allTags.slice(0, 8).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSelectedTag(t)}
                  className={`px-1.5 py-0.5 rounded text-[10px] cursor-pointer ${
                    selectedTag === t
                      ? 'bg-cyan-700 text-white font-bold'
                      : 'bg-gray-900 border border-gray-800 text-cyan-300 hover:bg-gray-800'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* MAIN DRAWER CONTENT: 2-COLUMN VIEW (LIST + JSON METADATA DETAILS) */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Quick Action: Create New Blueprint Button */}
            {!isCreatingBlueprint ? (
              <button
                type="button"
                onClick={() => setIsCreatingBlueprint(true)}
                className="w-full flex items-center justify-center gap-2 p-2.5 rounded-xl border border-dashed border-indigo-700/80 bg-indigo-950/20 hover:bg-indigo-950/40 text-indigo-300 text-xs font-bold cursor-pointer transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Create &amp; Tag New Prompt Blueprint</span>
              </button>
            ) : (
              /* Create Blueprint Inline Form */
              <div className="p-4 rounded-xl bg-gray-950 border border-indigo-700 space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between pb-2 border-b border-gray-800">
                  <span className="text-xs font-bold text-indigo-300 uppercase">
                    New Blueprint Metadata Specification
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsCreatingBlueprint(false)}
                    className="text-gray-400 hover:text-gray-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-gray-400 block mb-1">Blueprint Name</label>
                    <input
                      type="text"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      placeholder="e.g. Incident Escalation Blueprint"
                      className="w-full px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-700 text-xs text-gray-100 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-gray-400 block mb-1">Category</label>
                    <select
                      value={draftCategory}
                      onChange={(e) => setDraftCategory(e.target.value as PromptCategory)}
                      className="w-full px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-700 text-xs text-gray-100 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="CONTENT_GENERATION">CONTENT_GENERATION</option>
                      <option value="CODE_EXPLANATION">CODE_EXPLANATION</option>
                      <option value="DATA_ANALYSIS">DATA_ANALYSIS</option>
                      <option value="CREATIVE">CREATIVE</option>
                      <option value="CODING">CODING</option>
                      <option value="COMPLIANCE">COMPLIANCE</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] text-gray-400 block mb-1">Description</label>
                  <input
                    type="text"
                    value={draftDescription}
                    onChange={(e) => setDraftDescription(e.target.value)}
                    placeholder="Short summary of blueprint purpose..."
                    className="w-full px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-700 text-xs text-gray-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-gray-400 block mb-1">
                    Template Structure (<code className="text-cyan-300">[variable]</code> syntax)
                  </label>
                  <textarea
                    rows={3}
                    value={draftStructure}
                    onChange={(e) => setDraftStructure(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-gray-900 border border-gray-700 text-xs text-gray-100 focus:outline-none focus:border-indigo-500 leading-relaxed"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsCreatingBlueprint(false)}
                    className="px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-700 text-xs text-gray-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleCreateNewBlueprint}
                    className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer transition-colors"
                  >
                    Save Blueprint
                  </button>
                </div>
              </div>
            )}

            {/* Blueprints List */}
            <div className="space-y-3">
              {filteredTemplates.map((tpl) => {
                const isActive = activeBlueprintId === tpl.id;
                const placeholders = extractPlaceholders(tpl.templateStructure);

                return (
                  <div
                    key={tpl.id}
                    onClick={() => setActiveBlueprintId(tpl.id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer space-y-2 ${
                      isActive
                        ? 'bg-indigo-950/40 border-indigo-500 shadow-md'
                        : 'bg-gray-950 border-gray-800 hover:border-gray-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-bold text-gray-100">
                            {tpl.name}
                          </h4>
                          <span className="px-1.5 py-0.5 rounded bg-gray-900 border border-gray-800 text-[10px] text-indigo-300">
                            {tpl.category}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-400 font-sans mt-0.5">
                          {tpl.description}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownloadJson(tpl);
                          }}
                          className="p-1 rounded bg-gray-900 hover:bg-gray-800 text-gray-400 hover:text-cyan-300 cursor-pointer"
                          title="Download JSON blueprint metadata"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleExecuteQuick(tpl);
                          }}
                          className="flex items-center gap-1 px-2 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold cursor-pointer"
                          title="Execute in Regulatory Assistant"
                        >
                          <Play className="w-3 h-3" />
                          <span>Use</span>
                        </button>
                      </div>
                    </div>

                    {/* Structure Excerpt */}
                    <pre className="text-[11px] text-gray-300 bg-gray-900/60 p-2 rounded-lg whitespace-pre-wrap leading-relaxed">
                      {tpl.templateStructure}
                    </pre>

                    {/* Tags & Placeholders row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] pt-1">
                      <div className="flex flex-wrap gap-1">
                        {placeholders.map((p) => (
                          <span
                            key={p}
                            className="px-1.5 py-0.5 rounded bg-gray-900 border border-gray-800 text-cyan-300"
                          >
                            [{p}]
                          </span>
                        ))}
                      </div>

                      <span className="text-gray-500">
                        Updated {tpl.updatedAtUTC.slice(0, 10)}
                      </span>
                    </div>

                    {/* ACTIVE DETAILS & JSON METADATA DRAWER EXPANDER */}
                    {isActive && (
                      <div className="mt-3 pt-3 border-t border-gray-800 space-y-2.5 animate-in fade-in">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-cyan-300 flex items-center gap-1.5">
                            <FileJson className="w-3.5 h-3.5" />
                            <span>JSON Blueprint Metadata (GIEN Schema v2.4)</span>
                          </span>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleCopy(activeJsonMetadata, `json-${tpl.id}`)}
                              className="flex items-center gap-1 text-[10px] text-cyan-400 hover:underline cursor-pointer"
                            >
                              {copiedId === `json-${tpl.id}` ? (
                                <Check className="w-3 h-3 text-emerald-400" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                              <span>Copy JSON</span>
                            </button>
                          </div>
                        </div>

                        <pre className="p-2.5 rounded-lg bg-gray-900 border border-gray-800 text-[10px] text-cyan-200 overflow-x-auto max-h-48 leading-tight">
                          {activeJsonMetadata}
                        </pre>

                        <div className="flex items-center justify-between pt-1">
                          {templates.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleDeleteBlueprint(tpl.id)}
                              className="flex items-center gap-1 text-[10px] text-rose-400 hover:underline cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Delete Blueprint</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              onSelectTemplate(tpl);
                              notify(`Blueprint "${tpl.name}" loaded into template workbench`);
                              onClose();
                            }}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer transition-colors ml-auto"
                          >
                            <Sliders className="w-3.5 h-3.5" />
                            <span>Load into Active Workbench</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
