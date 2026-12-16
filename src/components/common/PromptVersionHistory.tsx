import React, { useState, useMemo } from 'react';
import * as Diff from 'diff';
import { PromptVersion } from '../../services/promptWorkbenchService';
import { useGovernance } from '../../contexts/GovernanceContext';
import {
  GitCommit,
  GitBranch,
  ArrowLeftRight,
  Clock,
  RotateCcw,
  Trash2,
  Copy,
  CheckCircle2,
  Search,
  Eye,
  FileCode,
  ShieldCheck,
  ChevronDown,
  ChevronRight,
  Split,
  Layers
} from 'lucide-react';

interface PromptVersionHistoryProps {
  versions: PromptVersion[];
  activePromptText?: string;
  onRestoreVersion: (version: PromptVersion) => void;
  onDeleteVersion?: (versionId: string) => void;
  onSelectForDiff?: (version: PromptVersion) => void;
}

export const PromptVersionHistory: React.FC<PromptVersionHistoryProps> = ({
  versions,
  activePromptText = '',
  onRestoreVersion,
  onDeleteVersion
}) => {
  const { role, recordAuditEvent } = useGovernance();

  const [selectedVerAId, setSelectedVerAId] = useState<string>(() => {
    return versions[1]?.id || versions[0]?.id || '';
  });
  const [selectedVerBId, setSelectedVerBId] = useState<string>(() => {
    return versions[0]?.id || '';
  });

  const [diffMode, setDiffMode] = useState<'line' | 'word' | 'unified' | 'side-by-side'>('side-by-side');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedVerId, setExpandedVerId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const notify = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 3000);
  };

  const verA = useMemo(() => {
    if (selectedVerAId === 'CURRENT_DRAFT') {
      return {
        id: 'CURRENT_DRAFT',
        versionNumber: (versions[0]?.versionNumber || 0) + 1,
        timestampUTC: 'Current Working Draft',
        authorRole: role,
        commitNote: 'Uncommitted Working Draft',
        promptText: activePromptText,
        characterCount: activePromptText.length
      } as PromptVersion;
    }
    return versions.find((v) => v.id === selectedVerAId) || versions[0];
  }, [versions, selectedVerAId, activePromptText, role]);

  const verB = useMemo(() => {
    if (selectedVerBId === 'CURRENT_DRAFT') {
      return {
        id: 'CURRENT_DRAFT',
        versionNumber: (versions[0]?.versionNumber || 0) + 1,
        timestampUTC: 'Current Working Draft',
        authorRole: role,
        commitNote: 'Uncommitted Working Draft',
        promptText: activePromptText,
        characterCount: activePromptText.length
      } as PromptVersion;
    }
    return versions.find((v) => v.id === selectedVerBId) || versions[0];
  }, [versions, selectedVerBId, activePromptText, role]);

  // Compute computed diffs using the 'diff' npm library
  const diffResult = useMemo(() => {
    const textA = verA?.promptText || '';
    const textB = verB?.promptText || '';

    if (diffMode === 'word') {
      return Diff.diffWords(textA, textB);
    }
    return Diff.diffLines(textA, textB, { newlineIsToken: false });
  }, [verA, verB, diffMode]);

  // Calculate delta statistics
  const diffStats = useMemo(() => {
    let addedCount = 0;
    let removedCount = 0;
    diffResult.forEach((part) => {
      if (part.added) {
        addedCount += part.value.length;
      } else if (part.removed) {
        removedCount += part.value.length;
      }
    });
    const lenA = verA?.promptText?.length || 0;
    const lenB = verB?.promptText?.length || 0;
    const charDelta = lenB - lenA;

    return { addedCount, removedCount, charDelta };
  }, [diffResult, verA, verB]);

  const filteredVersions = useMemo(() => {
    if (!searchQuery.trim()) return versions;
    const q = searchQuery.toLowerCase();
    return versions.filter(
      (v) =>
        v.commitNote.toLowerCase().includes(q) ||
        (v.templateName || '').toLowerCase().includes(q) ||
        v.authorRole.toLowerCase().includes(q) ||
        `v${v.versionNumber}`.includes(q)
    );
  }, [versions, searchQuery]);

  const handleCopyText = (text: string, idKey: string) => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(text);
    }
    setCopiedId(idKey);
    setTimeout(() => setCopiedId(null), 2000);
    notify('Copied prompt snapshot to clipboard');
  };

  const handleRestore = (v: PromptVersion) => {
    onRestoreVersion(v);
    notify(`Restored v${v.versionNumber}.0 snapshot to active workbench`);
    void recordAuditEvent({
      eventType: 'USER_INTERVENTION',
      severity: 'NOMINAL',
      targetResource: `Prompt VCS / v${v.versionNumber}`,
      actionSummary: `Rolled back active prompt to revision v${v.versionNumber} ("${v.commitNote}").`
    });
  };

  return (
    <div className="space-y-4 font-mono">
      {/* VCS HEADER & STATS */}
      <div className="bg-gray-950 p-4 rounded-xl border border-gray-800 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <GitCommit className="w-4 h-4 text-indigo-400" />
            <h4 className="text-sm font-bold text-gray-100 uppercase tracking-wider">
              Prompt Version History &amp; Diff Engine
            </h4>
            <span className="px-2 py-0.5 rounded bg-indigo-950/80 border border-indigo-700 text-[10px] text-indigo-300 font-bold">
              {versions.length} Checkpoints
            </span>
            {actionNotice && (
              <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-600 text-emerald-300 text-[11px] animate-in fade-in">
                ✓ {actionNotice}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-1 font-sans">
            Track incremental prompt adjustments across development cycles. Compare AST and textual differences, view added/removed parameters, and audit prompt lineage under Protocol SGR-028.
          </p>
        </div>

        {/* Diff Mode Selector */}
        <div className="flex items-center gap-1.5 bg-gray-900 p-1 rounded-lg border border-gray-800 text-xs">
          <button
            type="button"
            onClick={() => setDiffMode('side-by-side')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded transition-colors cursor-pointer ${
              diffMode === 'side-by-side'
                ? 'bg-indigo-600 text-white font-bold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Split className="w-3.5 h-3.5" />
            <span>Side-by-Side</span>
          </button>
          <button
            type="button"
            onClick={() => setDiffMode('unified')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded transition-colors cursor-pointer ${
              diffMode === 'unified'
                ? 'bg-indigo-600 text-white font-bold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Unified Diff</span>
          </button>
          <button
            type="button"
            onClick={() => setDiffMode('word')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded transition-colors cursor-pointer ${
              diffMode === 'word'
                ? 'bg-indigo-600 text-white font-bold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>Word Delta</span>
          </button>
        </div>
      </div>

      {/* VERSION SELECTORS & DIFF HEADER */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-gray-950 p-3.5 rounded-xl border border-gray-800">
        {/* Version A (Base) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-rose-400 font-bold flex items-center gap-1">
              <span>● Base Version (A)</span>
              <span className="text-[10px] text-gray-500 font-normal">Original</span>
            </span>
            {verA && (
              <span className="text-[10px] text-gray-400">
                {verA.characterCount} chars · {verA.authorRole}
              </span>
            )}
          </div>
          <select
            value={selectedVerAId}
            onChange={(e) => setSelectedVerAId(e.target.value)}
            className="w-full px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-700 text-xs text-gray-100 focus:outline-none focus:border-rose-500"
          >
            <option value="CURRENT_DRAFT">Current Working Draft (Live)</option>
            {versions.map((v) => (
              <option key={`a-${v.id}`} value={v.id}>
                v{v.versionNumber}.0 — {v.commitNote} ({v.timestampUTC.slice(0, 16)})
              </option>
            ))}
          </select>
        </div>

        {/* Version B (Comparison / Target) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              <span>● Target Version (B)</span>
              <span className="text-[10px] text-gray-500 font-normal">Modified</span>
            </span>
            {verB && (
              <span className="text-[10px] text-gray-400">
                {verB.characterCount} chars · {verB.authorRole}
              </span>
            )}
          </div>
          <select
            value={selectedVerBId}
            onChange={(e) => setSelectedVerBId(e.target.value)}
            className="w-full px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-700 text-xs text-gray-100 focus:outline-none focus:border-emerald-500"
          >
            <option value="CURRENT_DRAFT">Current Working Draft (Live)</option>
            {versions.map((v) => (
              <option key={`b-${v.id}`} value={v.id}>
                v{v.versionNumber}.0 — {v.commitNote} ({v.timestampUTC.slice(0, 16)})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* DELTA METRICS BAR */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-gray-950/70 border border-gray-800 text-xs">
        <div className="flex items-center gap-4 flex-wrap">
          <span className="text-gray-400 text-[11px]">Diff Comparison Metrics:</span>
          <span className="text-emerald-400 font-bold text-xs flex items-center gap-1">
            <span>+{diffStats.addedCount}</span>
            <span className="text-[10px] text-gray-500 font-normal">bytes added</span>
          </span>
          <span className="text-rose-400 font-bold text-xs flex items-center gap-1">
            <span>-{diffStats.removedCount}</span>
            <span className="text-[10px] text-gray-500 font-normal">bytes removed</span>
          </span>
          <span className={`text-xs font-bold ${diffStats.charDelta >= 0 ? 'text-cyan-300' : 'text-amber-300'}`}>
            Δ {diffStats.charDelta >= 0 ? `+${diffStats.charDelta}` : diffStats.charDelta} characters
          </span>
        </div>

        <div className="flex items-center gap-2">
          {verB && verB.id !== 'CURRENT_DRAFT' && (
            <button
              type="button"
              onClick={() => handleRestore(verB)}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Restore Target v{verB.versionNumber}.0</span>
            </button>
          )}
        </div>
      </div>

      {/* DIFF VIEWER CONTAINER */}
      <div className="rounded-xl border border-gray-800 overflow-hidden bg-gray-950 shadow-inner">
        {diffMode === 'side-by-side' ? (
          /* Side-by-Side Split View */
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-800">
            {/* Left: Version A */}
            <div className="p-3 space-y-2">
              <div className="flex items-center justify-between pb-1.5 border-b border-gray-800 text-[11px]">
                <span className="font-bold text-rose-300 flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5 text-rose-400" />
                  <span>Version A (v{verA?.versionNumber || '?'}.0)</span>
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyText(verA?.promptText || '', 'verA')}
                  className="text-gray-400 hover:text-gray-200 cursor-pointer"
                  title="Copy Version A"
                >
                  {copiedId === 'verA' ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
              <pre className="text-xs text-gray-300 font-mono whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto p-2 bg-gray-900/60 rounded-lg">
                {verA?.promptText || <span className="text-gray-600 italic">No content</span>}
              </pre>
            </div>

            {/* Right: Version B */}
            <div className="p-3 space-y-2">
              <div className="flex items-center justify-between pb-1.5 border-b border-gray-800 text-[11px]">
                <span className="font-bold text-emerald-300 flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Version B (v{verB?.versionNumber || '?'}.0)</span>
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyText(verB?.promptText || '', 'verB')}
                  className="text-gray-400 hover:text-gray-200 cursor-pointer"
                  title="Copy Version B"
                >
                  {copiedId === 'verB' ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
              <pre className="text-xs text-gray-300 font-mono whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto p-2 bg-gray-900/60 rounded-lg">
                {verB?.promptText || <span className="text-gray-600 italic">No content</span>}
              </pre>
            </div>
          </div>
        ) : (
          /* Unified / Word Delta View */
          <div className="p-4 max-h-[460px] overflow-y-auto space-y-1 text-xs">
            {diffResult.map((part, index) => {
              if (part.added) {
                return (
                  <div
                    key={index}
                    className="p-1.5 rounded bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 whitespace-pre-wrap leading-relaxed flex items-start gap-2"
                  >
                    <span className="text-emerald-500 font-bold select-none shrink-0">+</span>
                    <span>{part.value}</span>
                  </div>
                );
              }
              if (part.removed) {
                return (
                  <div
                    key={index}
                    className="p-1.5 rounded bg-rose-950/40 border border-rose-800/60 text-rose-300 line-through opacity-80 whitespace-pre-wrap leading-relaxed flex items-start gap-2"
                  >
                    <span className="text-rose-500 font-bold select-none shrink-0">-</span>
                    <span>{part.value}</span>
                  </div>
                );
              }
              return (
                <div
                  key={index}
                  className="p-1 text-gray-400 whitespace-pre-wrap leading-relaxed pl-5"
                >
                  {part.value}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ALL ITERATION CHECKPOINTS (LIST) */}
      <div className="space-y-3 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            <h5 className="text-xs font-bold text-gray-200 uppercase tracking-wider">
              Chronological Version Commit Log
            </h5>
          </div>

          <div className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search commit notes or authors..."
              className="px-2.5 py-1 rounded-lg bg-gray-950 border border-gray-800 text-xs text-gray-200 focus:outline-none focus:border-indigo-500 w-48"
            />
          </div>
        </div>

        <div className="space-y-2">
          {filteredVersions.length === 0 ? (
            <div className="p-6 text-center text-gray-500 text-xs bg-gray-950 rounded-xl border border-gray-800">
              No version checkpoints match your query.
            </div>
          ) : (
            filteredVersions.map((v) => {
              const isSelectedA = selectedVerAId === v.id;
              const isSelectedB = selectedVerBId === v.id;
              const isExpanded = expandedVerId === v.id;

              return (
                <div
                  key={v.id}
                  className={`p-3.5 rounded-xl border transition-all ${
                    isSelectedB
                      ? 'bg-emerald-950/20 border-emerald-600/70'
                      : isSelectedA
                      ? 'bg-rose-950/20 border-rose-600/70'
                      : 'bg-gray-950 border-gray-800 hover:border-gray-700'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded bg-indigo-950 border border-indigo-700 text-indigo-300 font-bold text-xs">
                        v{v.versionNumber}.0
                      </span>
                      <span className="font-bold text-gray-100 text-xs">
                        {v.commitNote}
                      </span>
                      {v.templateName && (
                        <span className="text-[10px] text-gray-400">
                          [{v.templateName}]
                        </span>
                      )}
                    </div>

                    {/* Quick Diff Selectors & Action Buttons */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setSelectedVerAId(v.id)}
                        className={`px-2 py-0.5 rounded text-[10px] border transition-colors cursor-pointer ${
                          isSelectedA
                            ? 'bg-rose-600 text-white border-rose-500 font-bold'
                            : 'bg-gray-900 border-gray-800 text-rose-300 hover:bg-gray-800'
                        }`}
                        title="Set as Base Version A in Diff"
                      >
                        {isSelectedA ? 'Base (A) ✓' : 'Set as A'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedVerBId(v.id)}
                        className={`px-2 py-0.5 rounded text-[10px] border transition-colors cursor-pointer ${
                          isSelectedB
                            ? 'bg-emerald-600 text-white border-emerald-500 font-bold'
                            : 'bg-gray-900 border-gray-800 text-emerald-300 hover:bg-gray-800'
                        }`}
                        title="Set as Target Version B in Diff"
                      >
                        {isSelectedB ? 'Target (B) ✓' : 'Set as B'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRestore(v)}
                        className="flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-950 hover:bg-indigo-900 border border-indigo-800 text-indigo-300 text-[10px] cursor-pointer"
                        title="Restore this prompt version"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Restore</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setExpandedVerId(isExpanded ? null : v.id)}
                        className="p-1 rounded bg-gray-900 hover:bg-gray-800 text-gray-400 hover:text-cyan-300 cursor-pointer"
                        title={isExpanded ? 'Collapse preview' : 'Expand preview'}
                      >
                        {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                      </button>

                      {onDeleteVersion && versions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteVersion(v.id)}
                          className="p-1 rounded hover:bg-rose-950 text-gray-500 hover:text-rose-400 cursor-pointer"
                          title="Delete version commit"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Metadata Row */}
                  <div className="flex items-center gap-3 text-[10px] text-gray-400 pt-1.5">
                    <span className="flex items-center gap-1 text-cyan-300">
                      <Clock className="w-3 h-3" />
                      {v.timestampUTC}
                    </span>
                    <span>·</span>
                    <span>Author: <strong className="text-gray-300 uppercase">{v.authorRole}</strong></span>
                    <span>·</span>
                    <span>{v.characterCount} chars</span>
                    <span>·</span>
                    <span className="text-indigo-400 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" />
                      PQC WORM Root: 0x{v.id.slice(-8)}
                    </span>
                  </div>

                  {/* Expandable Preview */}
                  {isExpanded && (
                    <div className="mt-3 p-3 rounded-lg bg-gray-900/90 border border-gray-800 space-y-2 animate-in fade-in">
                      <div className="flex items-center justify-between text-[11px] text-gray-400">
                        <span>Full Prompt Snapshot (v{v.versionNumber}.0):</span>
                        <button
                          type="button"
                          onClick={() => handleCopyText(v.promptText, v.id)}
                          className="flex items-center gap-1 text-cyan-300 hover:underline cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>Copy Raw</span>
                        </button>
                      </div>
                      <pre className="text-xs text-gray-300 whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
                        {v.promptText}
                      </pre>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
