import React, { useState, useMemo } from 'react';
import {
  GitCommit,
  GitBranch,
  Clock,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  ArrowLeftRight,
  ShieldCheck,
  Search,
  Sparkles,
  Layers,
  ChevronLeft,
  ChevronRight,
  Eye,
  Sliders,
  Save,
} from 'lucide-react';
import { PromptVersion, PromptBranch } from '../../types';
import { BranchTreeGraph } from './BranchTreeGraph';
import { useToast } from './Toast';

interface PromptVersionHistoryTimelineProps {
  versions: PromptVersion[];
  branches?: PromptBranch[];
  currentBranch?: string;
  currentPromptText: string;
  onRestoreVersion: (version: PromptVersion) => void;
  onSaveNewVersion?: (name: string, note: string) => void;
  onCompareForks?: (versionA: PromptVersion, versionB: PromptVersion) => void;
}

export const PromptVersionHistoryTimeline: React.FC<PromptVersionHistoryTimelineProps> = ({
  versions,
  branches = [],
  currentBranch = 'main',
  currentPromptText,
  onRestoreVersion,
  onSaveNewVersion,
  onCompareForks,
}) => {
  const { addToast } = useToast();
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [diffTarget, setDiffTarget] = useState<'current' | 'previous'>('current');
  const [newVersionName, setNewVersionName] = useState<string>('');
  const [newVersionNote, setNewVersionNote] = useState<string>('');
  const [showSaveModal, setShowSaveModal] = useState<boolean>(false);

  // Filtered versions
  const filteredVersions = useMemo(() => {
    if (!searchQuery) return versions;
    const q = searchQuery.toLowerCase();
    return versions.filter((v) => {
      const hash = (v.commitHash || v.id || '').toLowerCase();
      const author = ((v as any).authorName || v.author || '').toLowerCase();
      const note = ((v as any).note || v.description || '').toLowerCase();
      const branch = ((v as any).branchName || v.branch || '').toLowerCase();
      return hash.includes(q) || author.includes(q) || note.includes(q) || branch.includes(q);
    });
  }, [versions, searchQuery]);

  const activeVersion = filteredVersions[selectedIndex] || versions[0];

  const getVersionContent = (v?: PromptVersion): string => {
    if (!v) return '';
    return (v as any).promptText || v.content || '';
  };

  // Compare text
  const comparisonText = useMemo(() => {
    if (diffTarget === 'current') {
      return currentPromptText;
    }
    const prevVersion = filteredVersions[selectedIndex + 1] || versions[selectedIndex + 1];
    return getVersionContent(prevVersion);
  }, [diffTarget, currentPromptText, filteredVersions, selectedIndex, versions]);

  // Compute simple unified line diff
  const lineDiff = useMemo(() => {
    if (!activeVersion) return [];
    const vText = getVersionContent(activeVersion);
    const vLines = vText.split('\n');
    const cLines = comparisonText.split('\n');

    const result: { type: 'added' | 'removed' | 'unchanged'; text: string; lineNum: number }[] = [];
    const maxLen = Math.max(vLines.length, cLines.length);

    for (let i = 0; i < maxLen; i++) {
      const vLine = vLines[i];
      const cLine = cLines[i];

      if (vLine === cLine) {
        if (vLine !== undefined) {
          result.push({ type: 'unchanged', text: vLine, lineNum: i + 1 });
        }
      } else {
        if (cLine !== undefined) {
          result.push({ type: 'removed', text: cLine, lineNum: i + 1 });
        }
        if (vLine !== undefined) {
          result.push({ type: 'added', text: vLine, lineNum: i + 1 });
        }
      }
    }
    return result;
  }, [activeVersion, comparisonText]);

  const handleRestore = () => {
    if (!activeVersion) return;
    onRestoreVersion(activeVersion);
    addToast(
      `Restored version ${(activeVersion.commitHash || activeVersion.id).slice(0, 7)}: "${(activeVersion as any).note || activeVersion.description || 'Snapshot'}" to active editor!`,
      'success'
    );
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVersionName.trim()) {
      addToast('Please enter a version name.', 'warning');
      return;
    }
    onSaveNewVersion?.(newVersionName.trim(), newVersionNote.trim());
    setNewVersionName('');
    setNewVersionNote('');
    setShowSaveModal(false);
    addToast('New prompt version recorded into immutable timeline.', 'success');
  };

  return (
    <div className="rounded-2xl bg-gray-900 border border-gray-800 p-5 space-y-6 shadow-xl text-gray-100">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-700/80 text-emerald-400">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-tight">
                Prompt Version History Timeline &amp; Diff Scrubber
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-800 text-[10px] font-mono text-emerald-300">
                {versions.length} Iterations Tracked
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Scrub through historical prompt iterations, inspect Git-like line diffs, and restore previous template states.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowSaveModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-750 border border-gray-700 text-xs font-mono text-gray-200 transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-cyan-400" />
            <span>Save Snapshot</span>
          </button>

          <button
            type="button"
            onClick={handleRestore}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold transition-all shadow-md shadow-emerald-600/20 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restore This Version</span>
          </button>
        </div>
      </div>

      {/* INTERACTIVE BRANCH TREE GRAPH */}
      <BranchTreeGraph
        versions={versions}
        branches={branches}
        currentBranch={currentBranch}
        activeVersionId={activeVersion?.id}
        onRollback={(ver) => {
          onRestoreVersion(ver);
          addToast(
            `Visual rollback applied to [${(ver.commitHash || ver.id).slice(0, 7)}] ("${ver.description}").`,
            'success'
          );
        }}
        onCompareForks={(vA, vB) => {
          if (onCompareForks) {
            onCompareForks(vA, vB);
          } else {
            const idxA = filteredVersions.findIndex((item) => item.id === vA.id);
            if (idxA >= 0) setSelectedIndex(idxA);
            setDiffTarget('previous');
            addToast(`Loaded [${(vA.commitHash || vA.id).slice(0, 7)}] in timeline scrubber.`, 'info');
          }
        }}
      />

      {/* TIMELINE SCRUBBER SLIDER */}
      <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-3">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-gray-400 flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-emerald-400" />
            Interactive Iteration Scrubber:
          </span>
          <span className="text-emerald-400 font-bold">
            Iteration #{filteredVersions.length - selectedIndex} of {filteredVersions.length}
          </span>
        </div>

        <input
          type="range"
          min="0"
          max={Math.max(0, filteredVersions.length - 1)}
          value={selectedIndex}
          onChange={(e) => setSelectedIndex(parseInt(e.target.value))}
          className="w-full accent-emerald-500 cursor-pointer"
        />

        {/* TIMELINE MARKERS */}
        <div className="flex justify-between items-center text-[10px] font-mono text-gray-500 pt-1">
          <span>Latest (HEAD)</span>
          <span>Older Iterations ➔</span>
          <span>Genesis Baseline</span>
        </div>
      </div>

      {/* SELECTED VERSION METADATA CARD */}
      {activeVersion && (
        <div className="p-4 rounded-xl bg-gray-950/70 border border-gray-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gray-900 border border-gray-800 font-mono text-cyan-400 text-xs font-bold">
              {(activeVersion.commitHash || activeVersion.id).slice(0, 7)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white">
                  {(activeVersion as any).note || activeVersion.description || 'Historical Snapshot'}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-gray-800 text-[10px] font-mono text-indigo-300 border border-gray-700">
                  {(activeVersion as any).branchName || activeVersion.branch || 'main'}
                </span>
              </div>
              <div className="text-[11px] text-gray-400 font-mono mt-0.5 flex items-center gap-3">
                <span>Author: {(activeVersion as any).authorName || activeVersion.author || 'Lead Architect'}</span>
                <span>•</span>
                <span>{new Date(activeVersion.timestamp).toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-[10px] text-gray-500 font-mono uppercase">Safety Score</div>
              <div className="text-xs font-bold font-mono text-emerald-400">
                {activeVersion.safetyScore || 95}/100
              </div>
            </div>
            <div className="text-right border-l border-gray-800 pl-3">
              <div className="text-[10px] text-gray-500 font-mono uppercase">Character Count</div>
              <div className="text-xs font-bold font-mono text-gray-300">
                {getVersionContent(activeVersion).length} chars
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DIFF TARGET SELECTOR & GIT-LIKE DIFF VIEWER */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-mono text-gray-400 border-b border-gray-800 pb-2">
          <div className="flex items-center gap-2">
            <span>Compare Selected Version against:</span>
            <button
              onClick={() => setDiffTarget('current')}
              className={`px-2 py-0.5 rounded text-[11px] transition-colors ${
                diffTarget === 'current'
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-700 font-bold'
                  : 'bg-gray-800 text-gray-400'
              }`}
            >
              Current Active Editor
            </button>
            <button
              onClick={() => setDiffTarget('previous')}
              className={`px-2 py-0.5 rounded text-[11px] transition-colors ${
                diffTarget === 'previous'
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-700 font-bold'
                  : 'bg-gray-800 text-gray-400'
              }`}
            >
              Preceding Historical Iteration
            </button>
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            <span className="text-rose-400 font-bold">- Line Removed</span>
            <span className="text-emerald-400 font-bold">+ Line Added</span>
          </div>
        </div>

        {/* LINE DIFF VIEW */}
        <div className="rounded-xl bg-gray-950 border border-gray-800 p-3 max-h-72 overflow-y-auto font-mono text-xs space-y-0.5">
          {lineDiff.map((line, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 px-2 py-0.5 rounded ${
                line.type === 'added'
                  ? 'bg-emerald-950/40 text-emerald-300 border-l-2 border-emerald-500'
                  : line.type === 'removed'
                  ? 'bg-rose-950/40 text-rose-300 border-l-2 border-rose-500'
                  : 'text-gray-400 hover:bg-gray-900/60'
              }`}
            >
              <span className="w-8 text-[10px] text-gray-600 select-none text-right shrink-0">
                {line.lineNum}
              </span>
              <span className="w-4 select-none font-bold text-center shrink-0">
                {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
              </span>
              <span className="whitespace-pre-wrap break-words">{line.text || ' '}</span>
            </div>
          ))}
        </div>
      </div>

      {/* SAVE MODAL */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveSubmit}
            className="bg-gray-900 border border-emerald-600/60 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4"
          >
            <h4 className="text-sm font-bold text-white uppercase font-mono flex items-center gap-2">
              <Save className="w-4 h-4 text-emerald-400" />
              Save Named Version Snapshot
            </h4>
            <div>
              <label className="block text-xs font-mono text-gray-300 mb-1">Version Label / Name:</label>
              <input
                type="text"
                required
                value={newVersionName}
                onChange={(e) => setNewVersionName(e.target.value)}
                placeholder="e.g. v2.4-NIST-Audit-Ready"
                className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-700 text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-gray-300 mb-1">Changelog Note:</label>
              <textarea
                value={newVersionNote}
                onChange={(e) => setNewVersionNote(e.target.value)}
                placeholder="Detail changes made to negative constraints, schemas, or variables..."
                rows={3}
                className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-700 text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-gray-800">
              <button
                type="button"
                onClick={() => setShowSaveModal(false)}
                className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-xs font-mono text-gray-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-mono font-bold text-white shadow-md shadow-emerald-600/30"
              >
                Commit Snapshot
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
