import React, { useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Copy,
  Check,
  Search,
  Tag,
  Trash2,
  ArrowUpRight,
  FolderUp,
  ChevronDown,
  ChevronUp,
  Briefcase,
  ShieldCheck,
  FolderKanban,
  Wand2,
  Plus,
  X,
  RotateCcw,
} from 'lucide-react';
import {
  SavedRefinedPrompt,
  RefinedPromptSourceMode,
  REFINED_PROMPT_CATEGORIES,
  inferRefinedPromptCategory,
  inferUseCaseBucket,
} from '../../utils/refinedPromptLibrary';
import { parsePromptPlaceholders } from '../../utils/promptVariableParser';
import { evaluatePromptSafety } from '../../utils/safetyScorer';
import { useToast } from './Toast';

interface RefinedPromptLibraryPanelProps {
  items: SavedRefinedPrompt[];
  currentEditorPrompt: string;
  defaultTitle?: string;
  onSavePrompt: (entry: Omit<SavedRefinedPrompt, 'id' | 'createdAtUTC' | 'updatedAtUTC'>) => void;
  onDeletePrompt: (id: string) => void;
  onUpdateTags?: (id: string, nextTags: string[]) => void;
  onUpdateCategory?: (id: string, nextCategory: string) => void;
  onLoadIntoEditor: (item: SavedRefinedPrompt) => void;
  onRetrieveIntoRefiner?: (item: SavedRefinedPrompt) => void;
  onPromoteToTemplateLibrary?: (item: SavedRefinedPrompt) => void;
}

const SOURCE_LABELS: Record<RefinedPromptSourceMode, string> = {
  'iterative-3q': '3-Q Iterative',
  '3-option': '3-Variant AI',
  pcto: 'PCTO Structured',
  manual: 'Manual Save',
};

export const RefinedPromptLibraryPanel: React.FC<RefinedPromptLibraryPanelProps> = ({
  items,
  currentEditorPrompt,
  defaultTitle,
  onSavePrompt,
  onDeletePrompt,
  onUpdateTags,
  onUpdateCategory,
  onLoadIntoEditor,
  onRetrieveIntoRefiner,
  onPromoteToTemplateLibrary,
}) => {
  const { addToast } = useToast();
  const [expanded, setExpanded] = useState(true);
  const [showSaveDrawer, setShowSaveDrawer] = useState(false);

  // Save form state
  const [titleDraft, setTitleDraft] = useState('');
  const [categoryDraft, setCategoryDraft] = useState<string>('Regulatory Audit');
  const [useCaseDraft, setUseCaseDraft] = useState('');
  const [tagsDraft, setTagsDraft] = useState('governance, refined');
  const [personaDraft, setPersonaDraft] = useState('');
  const [toneDraft, setToneDraft] = useState('');
  const [constraintsDraft, setConstraintsDraft] = useState('');

  // Left Filter Sidebar state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('ALL');
  const [selectedUseCaseFilter, setSelectedUseCaseFilter] = useState<string>('ALL');
  const [selectedTagFilter, setSelectedTagFilter] = useState<string>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Inline custom tag addition state per prompt card
  const [editingTagItemId, setEditingTagItemId] = useState<string | null>(null);
  const [newTagInput, setNewTagInput] = useState('');

  const normalizedItems = useMemo(
    () =>
      items.map((item) => ({
        ...item,
        resolvedCategory: inferRefinedPromptCategory(item),
        resolvedUseCaseBucket: inferUseCaseBucket(item.intendedUseCase),
      })),
    [items]
  );

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    REFINED_PROMPT_CATEGORIES.forEach((c) => counts.set(c, 0));
    normalizedItems.forEach((item) => {
      counts.set(item.resolvedCategory, (counts.get(item.resolvedCategory) || 0) + 1);
    });
    return Array.from(counts.entries()).filter(([, count]) => count > 0);
  }, [normalizedItems]);

  const useCaseCounts = useMemo(() => {
    const counts = new Map<string, number>();
    normalizedItems.forEach((item) => {
      counts.set(
        item.resolvedUseCaseBucket,
        (counts.get(item.resolvedUseCaseBucket) || 0) + 1
      );
    });
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [normalizedItems]);

  const allTags = useMemo(() => {
    const tagCounts = new Map<string, number>();
    normalizedItems.forEach((item) =>
      item.tags.forEach((t) => tagCounts.set(t, (tagCounts.get(t) || 0) + 1))
    );
    return Array.from(tagCounts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [normalizedItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return normalizedItems.filter((item) => {
      if (selectedCategoryFilter !== 'ALL' && item.resolvedCategory !== selectedCategoryFilter) {
        return false;
      }
      if (selectedUseCaseFilter !== 'ALL' && item.resolvedUseCaseBucket !== selectedUseCaseFilter) {
        return false;
      }
      if (selectedTagFilter !== 'ALL' && !item.tags.includes(selectedTagFilter)) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.resolvedCategory.toLowerCase().includes(q) ||
        item.intendedUseCase.toLowerCase().includes(q) ||
        item.promptText.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [
    normalizedItems,
    searchQuery,
    selectedCategoryFilter,
    selectedUseCaseFilter,
    selectedTagFilter,
  ]);

  const hasActiveFilters =
    selectedCategoryFilter !== 'ALL' ||
    selectedUseCaseFilter !== 'ALL' ||
    selectedTagFilter !== 'ALL' ||
    searchQuery.trim().length > 0;

  const resetAllFilters = () => {
    setSelectedCategoryFilter('ALL');
    setSelectedUseCaseFilter('ALL');
    setSelectedTagFilter('ALL');
    setSearchQuery('');
  };

  const handleOpenSaveForm = () => {
    setTitleDraft(defaultTitle ? `${defaultTitle} (Refined)` : 'Custom Refined Prompt');
    setCategoryDraft('Regulatory Audit');
    setUseCaseDraft('');
    setTagsDraft('refined, high-assurance');
    setShowSaveDrawer((prev) => !prev);
  };

  const handleSaveCurrentDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEditorPrompt.trim()) {
      addToast('Editor prompt is empty. Write or refine a prompt before saving.', 'warning');
      return;
    }
    const cleanTitle = titleDraft.trim() || 'Untitled Refined Prompt';
    const cleanUseCase = useCaseDraft.trim() || 'Structured production prompt template execution';
    const parsedTags = tagsDraft
      .split(',')
      .map((t) => t.trim().toLowerCase().replace(/\s+/g, '-'))
      .filter(Boolean);
    const safety = Math.round(evaluatePromptSafety(currentEditorPrompt).safetyScore);

    onSavePrompt({
      title: cleanTitle,
      category: categoryDraft,
      promptText: currentEditorPrompt,
      tags: parsedTags.length > 0 ? Array.from(new Set(parsedTags)) : ['refined'],
      intendedUseCase: cleanUseCase,
      persona: personaDraft.trim() || undefined,
      tone: toneDraft.trim() || undefined,
      constraints: constraintsDraft.trim() || undefined,
      sourceMode: 'manual',
      safetyScore: safety,
    });

    setShowSaveDrawer(false);
    setTitleDraft('');
    setUseCaseDraft('');
    setPersonaDraft('');
    setToneDraft('');
    setConstraintsDraft('');
    addToast(`Saved "${cleanTitle}" (${categoryDraft}) to Refined Prompt Library.`, 'success');
  };

  const handleCopyPrompt = async (item: SavedRefinedPrompt) => {
    try {
      await navigator.clipboard.writeText(item.promptText);
      setCopiedId(item.id);
      addToast(`Copied "${item.title}" to clipboard.`, 'success');
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === item.id ? null : prev));
      }, 2000);
    } catch {
      addToast('Clipboard write permission denied in this browser context.', 'error');
    }
  };

  const handleAddInlineTag = (item: SavedRefinedPrompt) => {
    const clean = newTagInput
      .trim()
      .toLowerCase()
      .replace(/^#+/, '')
      .replace(/\s+/g, '-');
    if (!clean) return;
    if (item.tags.includes(clean)) {
      addToast(`Tag "#${clean}" already exists on "${item.title}".`, 'info');
      setNewTagInput('');
      setEditingTagItemId(null);
      return;
    }
    const nextTags = [...item.tags, clean];
    onUpdateTags?.(item.id, nextTags);
    setNewTagInput('');
    setEditingTagItemId(null);
    addToast(`Added custom tag "#${clean}" to "${item.title}".`, 'success');
  };

  const handleRemoveInlineTag = (item: SavedRefinedPrompt, tagToRemove: string) => {
    const nextTags = item.tags.filter((t) => t !== tagToRemove);
    onUpdateTags?.(item.id, nextTags);
    if (selectedTagFilter === tagToRemove && nextTags.length === 0) {
      setSelectedTagFilter('ALL');
    }
    addToast(`Removed tag "#${tagToRemove}" from "${item.title}".`, 'info');
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
      {/* Header Bar */}
      <div className="px-3.5 py-2.5 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="text-xs font-mono font-bold text-slate-100 flex items-center gap-2 cursor-pointer"
        >
          <BookmarkPlus className="w-4 h-4 text-emerald-400" />
          <span className="tabular-nums">Refined Prompt Library ({items.length})</span>
          {expanded ? (
            <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          )}
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleOpenSaveForm}
            className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          >
            <BookmarkPlus className="w-3.5 h-3.5" />
            <span>{showSaveDrawer ? 'Close Save Form' : 'Save Current Prompt to Library'}</span>
          </button>
        </div>
      </div>

      {/* Inline Save Current Prompt Drawer */}
      {showSaveDrawer && (
        <form
          onSubmit={handleSaveCurrentDraft}
          className="p-3.5 bg-slate-900/70 border-b border-slate-800 space-y-3 text-xs font-mono"
        >
          <div className="text-[11px] font-bold text-emerald-300 tracking-wide">
            Archive Current Editor Prompt with Library Metadata
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] text-slate-400 block">Prompt Title *</label>
              <input
                type="text"
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                required
                placeholder="e.g., Sovereign AI Risk Assessment Brief"
                className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-slate-100 outline-none focus:border-emerald-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-400 block">Category *</label>
              <select
                value={categoryDraft}
                onChange={(e) => setCategoryDraft(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-slate-100 outline-none focus:border-emerald-500"
              >
                {REFINED_PROMPT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-400 block">Custom Metadata Tags (comma-separated)</label>
              <input
                type="text"
                value={tagsDraft}
                onChange={(e) => setTagsDraft(e.target.value)}
                placeholder="e.g., eu-ai-act, audit, executive-summary"
                className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-slate-100 outline-none focus:border-emerald-500"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-400 block">Intended Use Case *</label>
            <input
              type="text"
              value={useCaseDraft}
              onChange={(e) => setUseCaseDraft(e.target.value)}
              required
              placeholder="e.g., Automated pre-release compliance verification for high-risk RAG pipelines"
              className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-slate-100 outline-none focus:border-emerald-500"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={personaDraft}
              onChange={(e) => setPersonaDraft(e.target.value)}
              placeholder="Persona (optional)"
              className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-800 text-slate-200 outline-none focus:border-emerald-500"
            />
            <input
              type="text"
              value={toneDraft}
              onChange={(e) => setToneDraft(e.target.value)}
              placeholder="Tone (optional)"
              className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-800 text-slate-200 outline-none focus:border-emerald-500"
            />
            <input
              type="text"
              value={constraintsDraft}
              onChange={(e) => setConstraintsDraft(e.target.value)}
              placeholder="Key Constraints (optional)"
              className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-800 text-slate-200 outline-none focus:border-emerald-500"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowSaveDrawer(false)}
              className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              Save to Refined Library
            </button>
          </div>
        </form>
      )}

      {/* Body with Left Filter Sidebar + Saved Cards */}
      {expanded && (
        <div className="flex flex-col lg:flex-row">
          {/* Left Filter Sidebar (Category + Intended Use Case + Custom Metadata Tags) */}
          <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800 bg-slate-950/90 p-3.5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono font-bold text-slate-200 flex items-center gap-1.5">
                <FolderKanban className="w-3.5 h-3.5 text-cyan-400" />
                <span>Browse Library</span>
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-[10px] font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, tag, or body..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-slate-200 outline-none focus:border-cyan-500"
              />
            </div>

            {/* Category Filter Section */}
            <div className="space-y-1">
              <div className="text-[10px] font-mono font-semibold text-slate-400 pb-0.5">
                By Category
              </div>
              <button
                type="button"
                onClick={() => setSelectedCategoryFilter('ALL')}
                className={`w-full px-2.5 py-1.5 rounded-md text-[11px] font-mono flex items-center justify-between cursor-pointer transition-colors ${
                  selectedCategoryFilter === 'ALL'
                    ? 'bg-cyan-950/80 border border-cyan-700 text-cyan-200 font-bold'
                    : 'text-slate-300 hover:bg-slate-900 border border-transparent'
                }`}
              >
                <span className="truncate">All Categories</span>
                <span className="text-[10px] text-slate-400 tabular-nums">{items.length}</span>
              </button>
              {categoryCounts.map(([category, count]) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategoryFilter(category)}
                  className={`w-full px-2.5 py-1.5 rounded-md text-[11px] font-mono flex items-center justify-between cursor-pointer transition-colors ${
                    selectedCategoryFilter === category
                      ? 'bg-cyan-950/80 border border-cyan-700 text-cyan-200 font-bold'
                      : 'text-slate-300 hover:bg-slate-900 border border-transparent'
                  }`}
                >
                  <span className="truncate">{category}</span>
                  <span className="text-[10px] text-slate-400 tabular-nums">{count}</span>
                </button>
              ))}
            </div>

            {/* Intended Use Case Filter Section */}
            <div className="space-y-1 pt-2 border-t border-slate-800/80">
              <div className="text-[10px] font-mono font-semibold text-slate-400 pb-0.5">
                By Intended Use Case
              </div>
              <button
                type="button"
                onClick={() => setSelectedUseCaseFilter('ALL')}
                className={`w-full px-2.5 py-1.5 rounded-md text-[11px] font-mono flex items-center justify-between cursor-pointer transition-colors ${
                  selectedUseCaseFilter === 'ALL'
                    ? 'bg-indigo-950/80 border border-indigo-700 text-indigo-200 font-bold'
                    : 'text-slate-300 hover:bg-slate-900 border border-transparent'
                }`}
              >
                <span className="truncate">All Use Cases</span>
                <span className="text-[10px] text-slate-400 tabular-nums">{items.length}</span>
              </button>
              {useCaseCounts.map(([bucket, count]) => (
                <button
                  key={bucket}
                  type="button"
                  onClick={() => setSelectedUseCaseFilter(bucket)}
                  className={`w-full px-2.5 py-1.5 rounded-md text-[11px] font-mono flex items-center justify-between cursor-pointer transition-colors ${
                    selectedUseCaseFilter === bucket
                      ? 'bg-indigo-950/80 border border-indigo-700 text-indigo-200 font-bold'
                      : 'text-slate-300 hover:bg-slate-900 border border-transparent'
                  }`}
                >
                  <span className="truncate">{bucket}</span>
                  <span className="text-[10px] text-slate-400 tabular-nums">{count}</span>
                </button>
              ))}
            </div>

            {/* Metadata Tags Filter Section */}
            <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
              <div className="text-[10px] font-mono font-semibold text-slate-400 flex items-center gap-1">
                <Tag className="w-3 h-3 text-slate-500" />
                <span>By Custom Metadata Tag</span>
              </div>
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setSelectedTagFilter('ALL')}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono cursor-pointer border whitespace-nowrap ${
                    selectedTagFilter === 'ALL'
                      ? 'bg-emerald-950/80 border-emerald-700 text-emerald-200 font-bold'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  All Tags
                </button>
                {allTags.map(([tag, count]) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setSelectedTagFilter(tag)}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono cursor-pointer border whitespace-nowrap tabular-nums ${
                      selectedTagFilter === tag
                        ? 'bg-emerald-950/80 border-emerald-700 text-emerald-200 font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    #{tag} ({count})
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Main Saved Prompt Cards Viewport */}
          <div className="flex-1 p-3.5 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
              <span className="tabular-nums">
                Showing <strong className="text-slate-200">{filteredItems.length}</strong> of{' '}
                <strong className="text-slate-200">{items.length}</strong> saved templates
              </span>
              {hasActiveFilters && (
                <span className="text-cyan-300">
                  Filters active
                  {selectedCategoryFilter !== 'ALL' ? ` · ${selectedCategoryFilter}` : ''}
                  {selectedUseCaseFilter !== 'ALL' ? ` · ${selectedUseCaseFilter}` : ''}
                  {selectedTagFilter !== 'ALL' ? ` · #${selectedTagFilter}` : ''}
                </span>
              )}
            </div>

            {filteredItems.length === 0 ? (
              <div className="text-xs font-mono text-slate-500 py-8 text-center border border-dashed border-slate-800 rounded-lg space-y-2">
                <div>No saved prompts match the active category, use-case, or metadata tag filters.</div>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="px-3 py-1 rounded bg-slate-900 border border-slate-700 text-cyan-300 hover:text-cyan-200 cursor-pointer"
                  >
                    Clear Sidebar Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 max-h-[30rem] overflow-y-auto pr-1">
                {filteredItems.map((item) => {
                  const isCopied = copiedId === item.id;
                  const detectedVars = parsePromptPlaceholders(item.promptText).fields;
                  const isAddingTag = editingTagItemId === item.id;

                  return (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-lg bg-slate-900/90 border border-slate-800 hover:border-slate-700 flex flex-col justify-between gap-2.5"
                    >
                      <div className="space-y-2">
                        {/* Title + Unboxed Typographic Metadata Row */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <h4 className="text-xs font-bold text-slate-100 truncate">
                              {item.title}
                            </h4>
                            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 mt-1 text-[10px] font-mono text-slate-400 tabular-nums">
                              {onUpdateCategory ? (
                                <select
                                  value={item.resolvedCategory}
                                  onChange={(e) => onUpdateCategory(item.id, e.target.value)}
                                  aria-label={`Category for ${item.title}`}
                                  className="bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-[10px] text-cyan-300 outline-none focus:border-cyan-500 cursor-pointer"
                                >
                                  {REFINED_PROMPT_CATEGORIES.map((cat) => (
                                    <option key={cat} value={cat}>
                                      {cat}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <span className="text-cyan-300 font-semibold">
                                  {item.resolvedCategory}
                                </span>
                              )}
                              <span aria-hidden="true">·</span>
                              <span className="text-slate-300">
                                {SOURCE_LABELS[item.sourceMode] || 'Refined'}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                                <ShieldCheck className="w-3 h-3" /> {item.safetyScore}/100
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{item.createdAtUTC}</span>
                            </div>
                          </div>
                        </div>

                        {/* Intended Use Case */}
                        <div className="p-2 rounded bg-slate-950 border border-slate-800/80 text-[11px] text-slate-300 flex items-start gap-1.5">
                          <Briefcase className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                          <span>
                            <strong className="text-indigo-300 font-mono">Use Case:</strong>{' '}
                            {item.intendedUseCase}
                          </span>
                        </div>

                        {/* Dynamic {{variable}} Placeholders Detected */}
                        {detectedVars.length > 0 && (
                          <div className="text-[10px] font-mono text-emerald-300/90 flex flex-wrap items-center gap-1.5">
                            <span className="text-slate-500">Variables:</span>
                            {detectedVars.map((v, idx) => (
                              <React.Fragment key={v.name}>
                                <code>{`{{${v.name}}}`}</code>
                                {idx < detectedVars.length - 1 && (
                                  <span className="text-slate-600" aria-hidden="true">
                                    ·
                                  </span>
                                )}
                              </React.Fragment>
                            ))}
                          </div>
                        )}

                        {(item.persona || item.tone || item.constraints) && (
                          <div className="text-[10px] font-mono text-slate-400 space-y-0.5">
                            {item.persona && (
                              <div className="truncate">
                                <span className="text-slate-500">Persona:</span> {item.persona}
                              </div>
                            )}
                            {item.tone && (
                              <div className="truncate">
                                <span className="text-slate-500">Tone:</span> {item.tone}
                              </div>
                            )}
                            {item.constraints && (
                              <div className="truncate">
                                <span className="text-slate-500">Constraints:</span> {item.constraints}
                              </div>
                            )}
                          </div>
                        )}

                        <pre className="p-2 rounded bg-slate-950 border border-slate-800 text-[10.5px] font-mono text-slate-300 whitespace-pre-wrap max-h-24 overflow-y-auto leading-snug">
                          {item.promptText}
                        </pre>

                        {/* Custom Metadata Tags + Inline Add/Remove Editor */}
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                          <span className="text-slate-500">Tags:</span>
                          {item.tags.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300"
                            >
                              <span>#{tag}</span>
                              {onUpdateTags && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveInlineTag(item, tag)}
                                  className="text-slate-500 hover:text-rose-300 cursor-pointer"
                                  aria-label={`Remove tag ${tag}`}
                                >
                                  <X className="w-2.5 h-2.5" />
                                </button>
                              )}
                            </span>
                          ))}
                          {onUpdateTags && !isAddingTag && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTagItemId(item.id);
                                setNewTagInput('');
                              }}
                              className="px-1.5 py-0.5 rounded bg-slate-950 hover:bg-slate-800 border border-dashed border-slate-700 text-cyan-300 flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
                            >
                              <Plus className="w-2.5 h-2.5" />
                              <span>Add Tag</span>
                            </button>
                          )}
                          {onUpdateTags && isAddingTag && (
                            <div className="flex items-center gap-1">
                              <input
                                type="text"
                                value={newTagInput}
                                onChange={(e) => setNewTagInput(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleAddInlineTag(item);
                                  } else if (e.key === 'Escape') {
                                    setEditingTagItemId(null);
                                  }
                                }}
                                placeholder="tag-name"
                                autoFocus
                                className="w-24 px-1.5 py-0.5 rounded bg-slate-950 border border-cyan-600 text-slate-100 outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleAddInlineTag(item)}
                                className="px-1.5 py-0.5 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-bold cursor-pointer"
                              >
                                Add
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingTagItemId(null)}
                                className="px-1 py-0.5 text-slate-400 hover:text-slate-200 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Action Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-slate-800/80 text-[11px] font-mono">
                        <button
                          type="button"
                          onClick={() => void handleCopyPrompt(item)}
                          className={`px-2.5 py-1 rounded font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 border transition-colors ${
                            isCopied
                              ? 'bg-emerald-600 border-emerald-500 text-white'
                              : 'bg-slate-950 hover:bg-slate-800 border-slate-700 text-emerald-300'
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>

                        <div className="flex items-center gap-1.5 flex-wrap">
                          {onRetrieveIntoRefiner && (
                            <button
                              type="button"
                              onClick={() => onRetrieveIntoRefiner(item)}
                              className="px-2 py-1 rounded bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-700 text-emerald-200 font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                              title="Retrieve into Refiner tool with {{variable}} injection"
                            >
                              <Wand2 className="w-3 h-3" />
                              <span>Refine</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => onLoadIntoEditor(item)}
                            className="px-2 py-1 rounded bg-cyan-950/70 hover:bg-cyan-900 border border-cyan-700 text-cyan-200 font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <ArrowUpRight className="w-3 h-3" />
                            <span>Load</span>
                          </button>

                          {onPromoteToTemplateLibrary && (
                            <button
                              type="button"
                              onClick={() => onPromoteToTemplateLibrary(item)}
                              className="px-2 py-1 rounded bg-indigo-950/70 hover:bg-indigo-900 border border-indigo-700 text-indigo-200 font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                              title="Promote this refined prompt into the formal Governance Template Library with SEC 17a-4 audit logging"
                            >
                              <FolderUp className="w-3 h-3" />
                              <span>Promote</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => onDeletePrompt(item.id)}
                            className="p-1 rounded bg-slate-950 hover:bg-rose-950 text-slate-500 hover:text-rose-300 border border-slate-800 cursor-pointer"
                            title="Delete from Refined Prompt Library"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

