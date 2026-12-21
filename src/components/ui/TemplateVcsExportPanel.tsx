import React, { useState, useMemo } from 'react';
import {
  FileCode,
  FileJson,
  Download,
  Copy,
  Check,
  Search,
  CheckSquare,
  Square,
  GitBranch,
  FileArchive,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { PromptTemplate, PromptVersion } from '../../types';
import { PREDEFINED_LIBRARY_TEMPLATES } from '../TemplateLibrary';
import {
  ExportablePromptTemplateInput,
  TemplateExportFormat,
  serializeTemplatesForVcs,
  exportSelectedTemplatesForVcs,
  exportSelectedTemplatesAsVcsZip,
  VcsExportResult,
} from '../../utils/templateExport';
import { useToast } from './Toast';
import { CryptographicSealBadge } from './CryptographicSealBadge';

interface TemplateVcsExportPanelProps {
  workspaceTemplates: Partial<PromptTemplate>[];
  currentPrompt: string;
  activeTemplateId?: string | null;
  activeBranch: string;
  versions: PromptVersion[];
  actorName?: string;
  onExportLogged?: (result: VcsExportResult, selectedTemplates: ExportablePromptTemplateInput[]) => void;
  onBackupAllJsonArchive?: () => void;
}

export const TemplateVcsExportPanel: React.FC<TemplateVcsExportPanelProps> = ({
  workspaceTemplates,
  currentPrompt,
  activeTemplateId,
  activeBranch,
  versions,
  actorName = 'Lead Prompt Architect',
  onExportLogged,
  onBackupAllJsonArchive,
}) => {
  const { addToast } = useToast();

  const [format, setFormat] = useState<TemplateExportFormat>('yaml');
  const [bundleMode, setBundleMode] = useState<'single' | 'zip'>('single');
  const [includeVersionHistory, setIncludeVersionHistory] = useState(true);
  const [includeComplianceMetadata, setIncludeComplianceMetadata] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [lastSeal, setLastSeal] = useState<{
    fileName: string;
    digest: string;
    format: string;
  } | null>(null);

  const catalogItems = useMemo<Array<{ key: string; source: 'Editor' | 'Workspace' | 'Library'; data: ExportablePromptTemplateInput }>>(() => {
    const items: Array<{ key: string; source: 'Editor' | 'Workspace' | 'Library'; data: ExportablePromptTemplateInput }> = [];

    if (currentPrompt.trim()) {
      items.push({
        key: 'active-editor-draft',
        source: 'Editor',
        data: {
          id: activeTemplateId || 'active-editor-draft',
          name: 'Active Editor Working Draft',
          category: 'Governance',
          safetyTier: 'Tier-1-Strict',
          jurisdictions: ['EU-AI-ACT', 'DORA', 'NIST-AI-RMF'],
          tags: ['working-draft', `branch:${activeBranch}`],
          description: `Live editor draft on branch "${activeBranch}"`,
          draftContent: currentPrompt,
          versions: versions.slice(0, 10),
        },
      });
    }

    const seenIds = new Set<string>();
    workspaceTemplates.forEach((tpl, idx) => {
      const id = tpl.id || `ws-${idx}`;
      seenIds.add(id);
      items.push({
        key: `ws:${id}`,
        source: 'Workspace',
        data: tpl,
      });
    });

    PREDEFINED_LIBRARY_TEMPLATES.forEach((lib) => {
      if (!seenIds.has(lib.id)) {
        items.push({
          key: `lib:${lib.id}`,
          source: 'Library',
          data: {
            id: lib.id,
            name: lib.title,
            category: lib.category,
            summary: lib.summary,
            promptContent: lib.promptContent,
            tags: lib.tags,
            sensitivity: lib.sensitivity || 'medium',
            recommendedModel: lib.recommendedModel,
            recommendedTemperature: lib.recommendedTemperature,
          },
        });
      }
    });

    return items;
  }, [workspaceTemplates, currentPrompt, activeTemplateId, activeBranch, versions]);

  const [selectedKeys, setSelectedKeys] = useState<string[]>(() => {
    const initial: string[] = [];
    if (activeTemplateId) {
      initial.push(`ws:${activeTemplateId}`);
    } else if (workspaceTemplates[0]?.id) {
      initial.push(`ws:${workspaceTemplates[0].id}`);
    } else {
      initial.push('active-editor-draft');
    }
    return initial;
  });

  const filteredItems = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return catalogItems;
    return catalogItems.filter(({ data, source }) => {
      const title = (data.name || data.title || '').toLowerCase();
      const cat = (data.category || '').toLowerCase();
      const tags = (data.tags || []).join(' ').toLowerCase();
      return (
        title.includes(q) ||
        cat.includes(q) ||
        tags.includes(q) ||
        source.toLowerCase().includes(q)
      );
    });
  }, [catalogItems, searchQuery]);

  const selectedTemplates = useMemo(() => {
    return catalogItems
      .filter((item) => selectedKeys.includes(item.key))
      .map((item) => item.data);
  }, [catalogItems, selectedKeys]);

  const previewContent = useMemo(() => {
    if (selectedTemplates.length === 0) {
      return format === 'json'
        ? '{\n  "message": "Select one or more prompt templates on the left to preview JSON output."\n}'
        : '# Select one or more prompt templates on the left to preview YAML output.';
    }
    return serializeTemplatesForVcs(selectedTemplates, format, {
      branch: activeBranch,
      exportedBy: actorName,
      includeVersionHistory,
      includeComplianceMetadata,
    });
  }, [
    selectedTemplates,
    format,
    activeBranch,
    actorName,
    includeVersionHistory,
    includeComplianceMetadata,
  ]);

  const previewByteSize = useMemo(() => new Blob([previewContent]).size, [previewContent]);

  const toggleKey = (key: string) => {
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleSelectAllFiltered = () => {
    const visibleKeys = filteredItems.map((i) => i.key);
    const allSelected = visibleKeys.length > 0 && visibleKeys.every((k) => selectedKeys.includes(k));
    if (allSelected) {
      setSelectedKeys((prev) => prev.filter((k) => !visibleKeys.includes(k)));
    } else {
      setSelectedKeys((prev) => Array.from(new Set([...prev, ...visibleKeys])));
    }
  };

  const handleCopyPreview = () => {
    if (selectedTemplates.length === 0) return;
    navigator.clipboard.writeText(previewContent);
    setCopied(true);
    addToast(`Copied ${format.toUpperCase()} export for ${selectedTemplates.length} template(s).`, 'info');
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = async () => {
    if (selectedTemplates.length === 0) {
      addToast('Select at least one prompt template to download.', 'warning');
      return;
    }
    setIsDownloading(true);
    try {
      const options = {
        branch: activeBranch,
        exportedBy: actorName,
        includeVersionHistory,
        includeComplianceMetadata,
      };
      const result =
        bundleMode === 'zip'
          ? await exportSelectedTemplatesAsVcsZip(selectedTemplates, format, options)
          : await exportSelectedTemplatesForVcs(selectedTemplates, format, options);

      setLastSeal({
        fileName: result.fileName,
        digest: result.sha256Digest,
        format: `${result.format.toUpperCase()}${bundleMode === 'zip' ? ' ZIP' : ''}`,
      });
      onExportLogged?.(result, selectedTemplates);
      addToast(
        `Downloaded "${result.fileName}" (${result.count} template${result.count > 1 ? 's' : ''}, ${format.toUpperCase()}).`,
        'success'
      );
    } catch (err) {
      console.error(err);
      addToast('Failed to export selected templates.', 'error');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl flex flex-col">
      {/* Header */}
      <div className="px-5 py-4 bg-slate-950 border-b border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <GitBranch className="w-4 h-4 text-cyan-400" />
            <h3 className="text-base font-bold text-slate-100">
              External Version Control Export (JSON / YAML)
            </h3>
            <span className="text-[11px] font-mono text-cyan-300 tabular-nums">
              · {selectedTemplates.length} selected
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Select one or more prompt templates to export as deterministic JSON or YAML files for Git repositories, PR reviews, and CI/CD pipelines.
          </p>
        </div>

        {/* Format & Packaging Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center bg-slate-900 border border-slate-800 p-0.5 rounded-lg text-xs font-mono">
            <button
              type="button"
              onClick={() => setFormat('yaml')}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                format === 'yaml'
                  ? 'bg-amber-600 text-white font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>YAML (.yaml)</span>
            </button>
            <button
              type="button"
              onClick={() => setFormat('json')}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                format === 'json'
                  ? 'bg-cyan-600 text-white font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileJson className="w-3.5 h-3.5" />
              <span>JSON (.json)</span>
            </button>
          </div>

          <div className="flex items-center bg-slate-900 border border-slate-800 p-0.5 rounded-lg text-xs font-mono">
            <button
              type="button"
              onClick={() => setBundleMode('single')}
              className={`px-2.5 py-1.5 rounded-md flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                bundleMode === 'single'
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Download as a single structured JSON or YAML file"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Single File</span>
            </button>
            <button
              type="button"
              onClick={() => setBundleMode('zip')}
              className={`px-2.5 py-1.5 rounded-md flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                bundleMode === 'zip'
                  ? 'bg-emerald-600 text-white font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Download a ZIP containing separate per-template files under prompts/ + manifest"
            >
              <FileArchive className="w-3.5 h-3.5" />
              <span>Git Repo ZIP</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Split Workspace: Multi-Select List + Live JSON/YAML Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[380px] max-h-[540px]">
        {/* Left: Template Multi-Select Checklist */}
        <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-800 bg-slate-950/60 flex flex-col overflow-hidden">
          <div className="p-3 border-b border-slate-800 space-y-2 shrink-0">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter templates by name, category, tag..."
                className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 font-mono outline-none focus:border-cyan-500"
              />
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono">
              <button
                type="button"
                onClick={handleSelectAllFiltered}
                className="text-cyan-400 hover:text-cyan-300 cursor-pointer tabular-nums"
              >
                {filteredItems.length > 0 && filteredItems.every((i) => selectedKeys.includes(i.key))
                  ? `Deselect Visible (${filteredItems.length})`
                  : `Select Visible (${filteredItems.length})`}
              </button>
              {selectedKeys.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedKeys([])}
                  className="text-slate-400 hover:text-rose-300 cursor-pointer"
                >
                  Clear ({selectedKeys.length})
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {filteredItems.map(({ key, source, data }) => {
              const checked = selectedKeys.includes(key);
              const title = data.name || data.title || 'Untitled Template';
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleKey(key)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg border transition-colors flex items-start gap-2.5 cursor-pointer ${
                    checked
                      ? 'bg-cyan-950/40 border-cyan-700/70 text-slate-100'
                      : 'bg-slate-900/50 border-slate-800/80 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold truncate">{title}</div>
                    <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1.5 mt-0.5 truncate">
                      <span className="text-indigo-300">{source}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{data.category || 'General'}</span>
                      {data.versions && data.versions.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-400 tabular-nums">
                            {data.versions.length} rev
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Live JSON / YAML Code Preview */}
        <div className="lg:col-span-7 bg-slate-950 flex flex-col overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
            <div className="flex items-center gap-3 flex-wrap">
              <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeVersionHistory}
                  onChange={(e) => setIncludeVersionHistory(e.target.checked)}
                  className="rounded bg-slate-900 border-slate-700 text-cyan-500 focus:ring-0"
                />
                <span>Version History</span>
              </label>
              <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeComplianceMetadata}
                  onChange={(e) => setIncludeComplianceMetadata(e.target.checked)}
                  className="rounded bg-slate-900 border-slate-700 text-cyan-500 focus:ring-0"
                />
                <span>Governance Metadata</span>
              </label>
            </div>

            <div className="text-slate-400 tabular-nums">
              {previewContent.split('\n').length} lines · {(previewByteSize / 1024).toFixed(1)} KB
            </div>
          </div>

          <pre className="flex-1 overflow-auto p-4 text-xs font-mono text-slate-200 leading-relaxed bg-slate-950 select-all">
            <code>{previewContent}</code>
          </pre>

          <div className="px-4 py-3 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-400">
              {lastSeal ? (
                <CryptographicSealBadge
                  digest={lastSeal.digest}
                  algorithm="SHA-256"
                  label={`Sealed ${lastSeal.format}`}
                  compact
                />
              ) : (
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Deterministic Git-diff friendly {format.toUpperCase()} output</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              {onBackupAllJsonArchive && (
                <button
                  type="button"
                  onClick={onBackupAllJsonArchive}
                  className="px-3 py-1.5 rounded-lg bg-amber-950/70 hover:bg-amber-900/80 border border-amber-700/80 text-amber-200 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  title="Export all workspace templates, library catalog, refined prompts, and version history into one SHA-256 verified JSON backup archive"
                >
                  <FileArchive className="w-3.5 h-3.5 text-amber-400" />
                  <span>Backup All JSON</span>
                </button>
              )}

              <button
                type="button"
                disabled={selectedTemplates.length === 0}
                onClick={handleCopyPreview}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-slate-700 text-slate-200 text-xs font-mono font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>

              <button
                type="button"
                disabled={selectedTemplates.length === 0 || isDownloading}
                onClick={() => void handleDownload()}
                className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 disabled:opacity-40 text-white text-xs font-mono font-bold flex items-center gap-1.5 shadow-md cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
              >
                <Download className="w-3.5 h-3.5" />
                <span>
                  Download {bundleMode === 'zip' ? `${format.toUpperCase()} ZIP` : format.toUpperCase()} ({selectedTemplates.length})
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
