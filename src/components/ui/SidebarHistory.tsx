import React, { useMemo, useRef, useState } from 'react';
import {
  History,
  Clock,
  GitCompare,
  Save,
  RotateCcw,
  Tag,
  ShieldCheck,
  Check,
  Edit2,
  X,
  ArrowLeftRight,
  Columns,
  AlignLeft,
  Link2,
  Braces,
} from 'lucide-react';
import { PromptVersion } from '../../types';
import * as Diff from 'diff';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface SidebarHistoryProps {
  versions: PromptVersion[];
  onSelectVersion: (content: string, version?: PromptVersion) => void;
  onSaveNamedVersion?: (name: string) => void;
  onRenameVersion?: (versionId: string, newLabel: string) => void;
  onOpenSideBySideDiff?: (versionId: string) => void;
  onLoadBlogExample?: () => void;
  autoVersionEnabled?: boolean;
  onToggleAutoVersion?: () => void;
  currentPrompt: string;
}

interface SideBySideRow {
  rowIdx: number;
  leftLineNum: number | null;
  rightLineNum: number | null;
  leftText: string;
  rightText: string;
  leftKind: 'unchanged' | 'removed' | 'empty';
  rightKind: 'unchanged' | 'added' | 'empty';
}

function extractTemplateVariableTokens(text: string): string[] {
  const found = new Set<string>();
  const matches = text.matchAll(/\{\{([a-zA-Z0-9_.\s-]+)\}\}|\{([a-zA-Z0-9_]+)\}/g);
  for (const m of matches) {
    const raw = (m[1] || m[2] || '').trim();
    if (raw) found.add(raw);
  }
  return Array.from(found);
}

function renderLineWithHighlightedTokens(
  line: string,
  addedVarSet: Set<string>,
  removedVarSet: Set<string>,
  side: 'left' | 'right'
): React.ReactNode {
  if (!line) return ' ';
  const tokenRegex = /(\{\{[a-zA-Z0-9_.\s-]+\}\}|\{[a-zA-Z0-9_]+\})/g;
  const segments = line.split(tokenRegex);
  return segments.map((seg, i) => {
    const doubleMatch = seg.match(/^\{\{([a-zA-Z0-9_.\s-]+)\}\}$/);
    const singleMatch = seg.match(/^\{([a-zA-Z0-9_]+)\}$/);
    const key = (doubleMatch?.[1] || singleMatch?.[1] || '').trim();
    if (!key) return <React.Fragment key={i}>{seg}</React.Fragment>;

    if (side === 'left' && removedVarSet.has(key)) {
      return (
        <span
          key={i}
          className="px-1 py-0.2 rounded bg-rose-500/30 border border-rose-400/70 text-rose-100 font-bold line-through animate-diff-removed"
          title={`Removed variable token: ${seg}`}
        >
          {seg}
        </span>
      );
    }
    if (side === 'right' && addedVarSet.has(key)) {
      return (
        <span
          key={i}
          className="px-1 py-0.2 rounded bg-emerald-500/30 border border-emerald-400/70 text-emerald-100 font-bold animate-diff-added"
          title={`Added variable token: ${seg}`}
        >
          {seg}
        </span>
      );
    }
    return (
      <span
        key={i}
        className="px-1 py-0.2 rounded bg-cyan-950/80 border border-cyan-700/60 text-cyan-200 font-semibold"
        title={`Template variable token: ${seg}`}
      >
        {seg}
      </span>
    );
  });
}

function buildSideBySideRows(baseText: string, targetText: string): SideBySideRow[] {
  const chunks = Diff.diffLines(baseText, targetText);
  const rows: SideBySideRow[] = [];
  let leftLineNum = 1;
  let rightLineNum = 1;

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const nextChunk = chunks[i + 1];
    const lines = chunk.value.split('\n');
    if (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();

    if (chunk.removed && nextChunk && nextChunk.added) {
      const nextLines = nextChunk.value.split('\n');
      if (nextLines.length > 0 && nextLines[nextLines.length - 1] === '') nextLines.pop();
      const maxLen = Math.max(lines.length, nextLines.length);
      for (let j = 0; j < maxLen; j++) {
        const hasLeft = j < lines.length;
        const hasRight = j < nextLines.length;
        rows.push({
          rowIdx: rows.length,
          leftLineNum: hasLeft ? leftLineNum++ : null,
          rightLineNum: hasRight ? rightLineNum++ : null,
          leftText: hasLeft ? lines[j] : '',
          rightText: hasRight ? nextLines[j] : '',
          leftKind: hasLeft ? 'removed' : 'empty',
          rightKind: hasRight ? 'added' : 'empty',
        });
      }
      i++; // Skip paired nextChunk
    } else if (chunk.removed) {
      for (const l of lines) {
        rows.push({
          rowIdx: rows.length,
          leftLineNum: leftLineNum++,
          rightLineNum: null,
          leftText: l,
          rightText: '',
          leftKind: 'removed',
          rightKind: 'empty',
        });
      }
    } else if (chunk.added) {
      for (const r of lines) {
        rows.push({
          rowIdx: rows.length,
          leftLineNum: null,
          rightLineNum: rightLineNum++,
          leftText: '',
          rightText: r,
          leftKind: 'empty',
          rightKind: 'added',
        });
      }
    } else {
      for (const u of lines) {
        rows.push({
          rowIdx: rows.length,
          leftLineNum: leftLineNum++,
          rightLineNum: rightLineNum++,
          leftText: u,
          rightText: u,
          leftKind: 'unchanged',
          rightKind: 'unchanged',
        });
      }
    }
  }
  return rows;
}

export const SidebarHistory: React.FC<SidebarHistoryProps> = ({
  versions,
  onSelectVersion,
  onSaveNamedVersion,
  onRenameVersion,
  onOpenSideBySideDiff,
  onLoadBlogExample,
  autoVersionEnabled = true,
  onToggleAutoVersion,
  currentPrompt,
}) => {
  const [diffModeId, setDiffModeId] = useState<string | null>(null);
  const [isDiffDrawerOpen, setIsDiffDrawerOpen] = useState<boolean>(false);
  const [drawerBaseId, setDrawerBaseId] = useState<string>('');
  const [drawerTargetId, setDrawerTargetId] = useState<string>('__current_draft__');
  const [drawerLayout, setDrawerLayout] = useState<'split' | 'unified'>('split');
  const [syncScrollEnabled, setSyncScrollEnabled] = useState<boolean>(true);
  const [versionNameInput, setVersionNameInput] = useState('');
  const [justSaved, setJustSaved] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabelInput, setEditLabelInput] = useState('');

  const prefersReducedMotion = useReducedMotion();
  const drawerSpring = useMemo(
    () =>
      prefersReducedMotion
        ? { duration: 0 }
        : { type: 'spring' as const, stiffness: 340, damping: 27, mass: 0.85 },
    [prefersReducedMotion]
  );

  const leftScrollRef = useRef<HTMLDivElement | null>(null);
  const rightScrollRef = useRef<HTMLDivElement | null>(null);
  const scrollLockRef = useRef<'left' | 'right' | null>(null);

  const effectiveBaseVersion = useMemo(() => {
    if (versions.length === 0) return null;
    return versions.find((v) => v.id === drawerBaseId) || versions[0];
  }, [versions, drawerBaseId]);

  const effectiveTargetContent = useMemo(() => {
    if (drawerTargetId === '__current_draft__') return currentPrompt;
    return versions.find((v) => v.id === drawerTargetId)?.content ?? currentPrompt;
  }, [drawerTargetId, versions, currentPrompt]);

  const drawerDiffStats = useMemo(() => {
    if (!isDiffDrawerOpen || !effectiveBaseVersion) {
      return {
        parts: [] as Diff.Change[],
        rows: [] as SideBySideRow[],
        addedWords: 0,
        removedWords: 0,
        unchangedWords: 0,
        addedLines: 0,
        removedLines: 0,
        addedVars: [] as string[],
        removedVars: [] as string[],
        sharedVars: [] as string[],
      };
    }

    const baseContent = effectiveBaseVersion.content || '';
    const targetContent = effectiveTargetContent || '';
    const parts = Diff.diffWords(baseContent, targetContent);
    const rows = buildSideBySideRows(baseContent, targetContent);

    let addedWords = 0;
    let removedWords = 0;
    let unchangedWords = 0;
    parts.forEach((p) => {
      const count = p.value.trim() ? p.value.trim().split(/\s+/).length : 0;
      if (p.added) addedWords += count;
      else if (p.removed) removedWords += count;
      else unchangedWords += count;
    });

    const addedLines = rows.filter((r) => r.rightKind === 'added').length;
    const removedLines = rows.filter((r) => r.leftKind === 'removed').length;

    const baseVars = new Set(extractTemplateVariableTokens(baseContent));
    const targetVars = new Set(extractTemplateVariableTokens(targetContent));
    const addedVars = Array.from(targetVars).filter((v) => !baseVars.has(v));
    const removedVars = Array.from(baseVars).filter((v) => !targetVars.has(v));
    const sharedVars = Array.from(targetVars).filter((v) => baseVars.has(v));

    return {
      parts,
      rows,
      addedWords,
      removedWords,
      unchangedWords,
      addedLines,
      removedLines,
      addedVars,
      removedVars,
      sharedVars,
    };
  }, [isDiffDrawerOpen, effectiveBaseVersion, effectiveTargetContent]);

  const addedVarSet = useMemo(() => new Set(drawerDiffStats.addedVars), [drawerDiffStats.addedVars]);
  const removedVarSet = useMemo(
    () => new Set(drawerDiffStats.removedVars),
    [drawerDiffStats.removedVars]
  );

  const handleSyncScroll = (source: 'left' | 'right') => {
    if (!syncScrollEnabled) return;
    if (scrollLockRef.current && scrollLockRef.current !== source) return;

    const srcEl = source === 'left' ? leftScrollRef.current : rightScrollRef.current;
    const dstEl = source === 'left' ? rightScrollRef.current : leftScrollRef.current;
    if (!srcEl || !dstEl) return;

    scrollLockRef.current = source;
    dstEl.scrollTop = srcEl.scrollTop;
    dstEl.scrollLeft = srcEl.scrollLeft;
    requestAnimationFrame(() => {
      scrollLockRef.current = null;
    });
  };

  const openDiffDrawerForVersion = (versionId: string) => {
    setDrawerBaseId(versionId);
    setDrawerTargetId('__current_draft__');
    setIsDiffDrawerOpen(true);
  };

  const handleSaveLabel = (versionId: string) => {
    const clean = editLabelInput.trim();
    if (clean && onRenameVersion) {
      onRenameVersion(versionId, clean);
    }
    setEditingId(null);
    setEditLabelInput('');
  };

  const handleSaveNamed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSaveNamedVersion || !currentPrompt.trim()) return;
    const cleanName = versionNameInput.trim() || `Version v${versions.length + 1}.0`;
    onSaveNamedVersion(cleanName);
    setVersionNameInput('');
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1800);
  };

  const renderDiff = (oldText: string, newText: string) => {
    const diff = Diff.diffWords(oldText, newText);
    return diff.map((part, index) => {
      let colorClass = 'text-slate-400';
      if (part.added)
        colorClass =
          'text-emerald-300 bg-emerald-900/40 font-bold px-0.5 rounded animate-diff-added';
      else if (part.removed)
        colorClass =
          'text-rose-300 bg-rose-900/40 line-through px-0.5 rounded animate-diff-removed';

      return (
        <span key={index} className={colorClass}>
          {part.value}
        </span>
      );
    });
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col shadow-xl h-full min-h-[280px]">
      <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-800 shrink-0 gap-2 flex-wrap">
        <h2 className="text-slate-100 font-semibold flex items-center gap-2 text-sm">
          <History className="w-4 h-4 text-fuchsia-400" />
          <span>Version Control</span>
          <span className="text-[10px] font-mono tabular-nums text-fuchsia-300">
            ({versions.length})
          </span>
        </h2>
        <div className="flex items-center gap-1.5 flex-wrap">
          {versions.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (!isDiffDrawerOpen && !drawerBaseId && versions[0]) {
                  setDrawerBaseId(versions[0].id);
                }
                setIsDiffDrawerOpen((prev) => !prev);
              }}
              className={`px-2 py-0.5 rounded text-[10px] font-mono border cursor-pointer transition-colors whitespace-nowrap shrink-0 flex items-center gap-1 ${
                isDiffDrawerOpen
                  ? 'bg-fuchsia-600 text-white border-fuchsia-500 font-bold'
                  : 'bg-slate-950 text-fuchsia-300 border-fuchsia-800/70 hover:bg-fuchsia-950/60'
              }`}
              title="Open sidebar Version History & Diff Comparison Drawer"
            >
              <GitCompare className="w-3 h-3" />
              <span>{isDiffDrawerOpen ? 'Close Diff Drawer' : 'Diff Drawer'}</span>
            </button>
          )}
          {onToggleAutoVersion && (
            <button
              type="button"
              onClick={onToggleAutoVersion}
              className={`px-2 py-0.5 rounded text-[10px] font-mono border cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                autoVersionEnabled
                  ? 'bg-emerald-950/70 text-emerald-300 border-emerald-700/70'
                  : 'bg-slate-950 text-slate-400 border-slate-800'
              }`}
              title="Automatically save previous prompt version when an existing prompt is modified"
            >
              Auto-Save: {autoVersionEnabled ? 'ON' : 'OFF'}
            </button>
          )}
          {onLoadBlogExample && (
            <button
              type="button"
              onClick={onLoadBlogExample}
              className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-950/70 hover:bg-cyan-900 text-cyan-300 border border-cyan-800/70 cursor-pointer transition-colors whitespace-nowrap shrink-0"
              title="Load the Blog Post Ideas Generator versioning walkthrough (v1.0 to v3.0)"
            >
              Blog Example
            </button>
          )}
        </div>
      </div>

      {/* Expandable Sidebar Version History & Diff Comparison Drawer */}
      <AnimatePresence initial={false}>
        {isDiffDrawerOpen && effectiveBaseVersion && (
          <motion.div
            key="sidebar-diff-drawer"
            initial={prefersReducedMotion ? false : { opacity: 0, y: -12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.985 }}
            transition={drawerSpring}
            className="mb-3 rounded-lg bg-slate-950 border border-fuchsia-700/60 p-3 space-y-2.5 shrink-0 shadow-inner origin-top"
          >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[11px] font-mono font-bold text-fuchsia-300 flex items-center gap-1.5">
              <GitCompare className="w-3.5 h-3.5" />
              <span>Version Diff Drawer</span>
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setDrawerLayout('split')}
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono border cursor-pointer flex items-center gap-1 ${
                  drawerLayout === 'split'
                    ? 'bg-cyan-600 text-white border-cyan-500 font-bold'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
                title="Side-by-side synchronized diff view"
              >
                <Columns className="w-2.5 h-2.5" />
                <span>Split</span>
              </button>
              <button
                type="button"
                onClick={() => setDrawerLayout('unified')}
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono border cursor-pointer flex items-center gap-1 ${
                  drawerLayout === 'unified'
                    ? 'bg-cyan-600 text-white border-cyan-500 font-bold'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
                title="Unified word diff view"
              >
                <AlignLeft className="w-2.5 h-2.5" />
                <span>Unified</span>
              </button>
              {drawerLayout === 'split' && (
                <button
                  type="button"
                  onClick={() => setSyncScrollEnabled((prev) => !prev)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono border cursor-pointer flex items-center gap-1 ${
                    syncScrollEnabled
                      ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/80 font-bold'
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                  title="Synchronize vertical and horizontal scrolling across both diff panes"
                >
                  <Link2 className="w-2.5 h-2.5" />
                  <span>{syncScrollEnabled ? 'Sync On' : 'Sync Off'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsDiffDrawerOpen(false)}
                className="p-0.5 text-slate-400 hover:text-white cursor-pointer"
                aria-label="Close diff comparison drawer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-1.5 text-[10px] font-mono">
            <label className="flex flex-col gap-0.5 text-slate-400">
              <span>Baseline (A)</span>
              <select
                value={effectiveBaseVersion.id}
                onChange={(e) => setDrawerBaseId(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 outline-none focus:border-fuchsia-500"
              >
                {versions.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.description || 'Saved Version'} ({new Date(v.timestamp).toLocaleTimeString()})
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-0.5 text-slate-400">
              <span>Compare Target (B)</span>
              <select
                value={drawerTargetId}
                onChange={(e) => setDrawerTargetId(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-cyan-300 outline-none focus:border-cyan-500"
              >
                <option value="__current_draft__">Current Active Editor Draft</option>
                {versions.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.description || 'Saved Version'} ({new Date(v.timestamp).toLocaleTimeString()})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono tabular-nums px-2 py-1 rounded bg-slate-900 border border-slate-800 flex-wrap gap-1">
            <span className="text-emerald-400 font-bold">
              +{drawerDiffStats.addedLines} lines (+{drawerDiffStats.addedWords}w)
            </span>
            <span className="text-rose-400 font-bold">
              -{drawerDiffStats.removedLines} lines (-{drawerDiffStats.removedWords}w)
            </span>
            <span className="text-slate-400">{drawerDiffStats.unchangedWords}w same</span>
          </div>

          {/* Side-by-Side Variable Token Delta Summary */}
          {(drawerDiffStats.addedVars.length > 0 ||
            drawerDiffStats.removedVars.length > 0 ||
            drawerDiffStats.sharedVars.length > 0) && (
            <div className="p-2 rounded bg-slate-900/90 border border-slate-800 space-y-1 text-[10px] font-mono">
              <div className="flex items-center gap-1 text-cyan-300 font-bold">
                <Braces className="w-3 h-3" />
                <span>Variable Token Diff (Side-by-Side)</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                <div className="text-rose-300 truncate">
                  <span className="text-slate-500">Removed (-): </span>
                  {drawerDiffStats.removedVars.length > 0
                    ? drawerDiffStats.removedVars.map((v) => `{{${v}}}`).join(', ')
                    : 'None'}
                </div>
                <div className="text-emerald-300 truncate">
                  <span className="text-slate-500">Added (+): </span>
                  {drawerDiffStats.addedVars.length > 0
                    ? drawerDiffStats.addedVars.map((v) => `{{${v}}}`).join(', ')
                    : 'None'}
                </div>
              </div>
              {drawerDiffStats.sharedVars.length > 0 && (
                <div className="text-slate-400 truncate">
                  <span>Retained: </span>
                  {drawerDiffStats.sharedVars.map((v) => `{{${v}}}`).join(', ')}
                </div>
              )}
            </div>
          )}

          {/* Side-by-Side Synchronized Diff View OR Unified Animated Diff */}
          {drawerLayout === 'split' ? (
            <motion.div
              key={`split-${effectiveBaseVersion.id}-${drawerTargetId}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={drawerSpring}
              className="grid grid-cols-2 gap-1.5"
            >
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={drawerSpring}
                className="rounded bg-slate-900/90 border border-slate-800 overflow-hidden flex flex-col"
              >
                <div className="px-2 py-1 bg-slate-900 border-b border-slate-800 text-[9px] font-mono text-rose-300 font-bold truncate">
                  A · Baseline ({effectiveBaseVersion.description || 'Version'})
                </div>
                <div
                  ref={leftScrollRef}
                  onScroll={() => handleSyncScroll('left')}
                  className="max-h-44 overflow-auto text-[10px] font-mono leading-relaxed"
                >
                  {drawerDiffStats.rows.map((row) => (
                    <div
                      key={`l-${row.rowIdx}`}
                      className={`flex items-start gap-1 px-1.5 py-0.5 border-b border-slate-900/60 transition-colors ${
                        row.leftKind === 'removed'
                          ? 'bg-rose-950/60 text-rose-200 animate-diff-removed'
                          : row.leftKind === 'empty'
                          ? 'bg-slate-950/80 text-slate-600'
                          : 'text-slate-400'
                      }`}
                    >
                      <span className="w-5 shrink-0 text-right text-slate-600 select-none tabular-nums">
                        {row.leftLineNum ?? '·'}
                      </span>
                      <span className="whitespace-pre font-mono">
                        {renderLineWithHighlightedTokens(
                          row.leftText,
                          addedVarSet,
                          removedVarSet,
                          'left'
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={drawerSpring}
                className="rounded bg-slate-900/90 border border-slate-800 overflow-hidden flex flex-col"
              >
                <div className="px-2 py-1 bg-slate-900 border-b border-slate-800 text-[9px] font-mono text-emerald-300 font-bold truncate">
                  B · {drawerTargetId === '__current_draft__' ? 'Current Draft' : 'Target Version'}
                </div>
                <div
                  ref={rightScrollRef}
                  onScroll={() => handleSyncScroll('right')}
                  className="max-h-44 overflow-auto text-[10px] font-mono leading-relaxed"
                >
                  {drawerDiffStats.rows.map((row) => (
                    <div
                      key={`r-${row.rowIdx}`}
                      className={`flex items-start gap-1 px-1.5 py-0.5 border-b border-slate-900/60 transition-colors ${
                        row.rightKind === 'added'
                          ? 'bg-emerald-950/60 text-emerald-200 animate-diff-added'
                          : row.rightKind === 'empty'
                          ? 'bg-slate-950/80 text-slate-600'
                          : 'text-slate-300'
                      }`}
                    >
                      <span className="w-5 shrink-0 text-right text-slate-600 select-none tabular-nums">
                        {row.rightLineNum ?? '·'}
                      </span>
                      <span className="whitespace-pre font-mono">
                        {renderLineWithHighlightedTokens(
                          row.rightText,
                          addedVarSet,
                          removedVarSet,
                          'right'
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key={`unified-${effectiveBaseVersion.id}-${drawerTargetId}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={drawerSpring}
              className="max-h-40 overflow-y-auto p-2 rounded bg-slate-900/90 border border-slate-800 text-[11px] font-mono whitespace-pre-wrap break-words leading-relaxed"
            >
              {drawerDiffStats.parts.map((part, idx) => (
                <span
                  key={idx}
                  className={
                    part.added
                      ? 'text-emerald-300 bg-emerald-950/80 font-semibold px-0.5 rounded animate-diff-added'
                      : part.removed
                      ? 'text-rose-300 bg-rose-950/80 line-through px-0.5 rounded animate-diff-removed'
                      : 'text-slate-400'
                  }
                >
                  {part.value}
                </span>
              ))}
            </motion.div>
          )}

          <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
            <button
              type="button"
              onClick={() => onSelectVersion(effectiveBaseVersion.content, effectiveBaseVersion)}
              className="px-2 py-1 rounded bg-fuchsia-700 hover:bg-fuchsia-600 text-white text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-2.5 h-2.5" />
              <span>Revert to Baseline A</span>
            </button>
            <div className="flex items-center gap-1.5">
              {drawerTargetId !== '__current_draft__' && (
                <button
                  type="button"
                  onClick={() => {
                    const prevA = effectiveBaseVersion.id;
                    setDrawerBaseId(drawerTargetId);
                    setDrawerTargetId(prevA);
                  }}
                  className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-[10px] font-mono flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  title="Swap Baseline A and Target B"
                >
                  <ArrowLeftRight className="w-2.5 h-2.5" />
                  <span>Swap</span>
                </button>
              )}
              {onOpenSideBySideDiff && (
                <button
                  type="button"
                  onClick={() => onOpenSideBySideDiff(effectiveBaseVersion.id)}
                  className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 text-[10px] font-mono cursor-pointer whitespace-nowrap shrink-0"
                >
                  Full Diff Tab
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Save Named Version Inline Form */}
      {onSaveNamedVersion && (
        <form onSubmit={handleSaveNamed} className="mb-3 space-y-1.5 shrink-0">
          <div className="flex items-center gap-1.5">
            <div className="relative flex-1">
              <Tag className="w-3 h-3 text-slate-500 absolute left-2.5 top-2" />
              <input
                type="text"
                value={versionNameInput}
                onChange={(e) => setVersionNameInput(e.target.value)}
                placeholder="Save named version (e.g. v2.1 EU-AI-Act)..."
                className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-7 pr-2 py-1.5 text-[11px] text-slate-200 placeholder-slate-500 font-mono outline-none focus:border-fuchsia-500"
              />
            </div>
            <button
              type="submit"
              disabled={!currentPrompt.trim()}
              className="px-2.5 py-1.5 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 disabled:opacity-40 text-white text-[11px] font-bold flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
              title="Save current prompt as a named version with timestamp"
            >
              {justSaved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
              <span>{justSaved ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
        {versions.length === 0 ? (
          <div className="text-center text-slate-500 text-xs mt-4">
            No saved versions yet. Save a named snapshot above.
          </div>
        ) : (
          versions.map((v) => (
            <div
              key={v.id}
              className="bg-slate-950 border border-slate-800 p-3 rounded-lg hover:border-fuchsia-500/50 transition-colors group"
            >
              <div className="flex justify-between items-start gap-2 mb-1">
                {editingId === v.id ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSaveLabel(v.id);
                    }}
                    className="flex items-center gap-1 flex-1 min-w-0"
                  >
                    <input
                      type="text"
                      value={editLabelInput}
                      onChange={(e) => setEditLabelInput(e.target.value)}
                      autoFocus
                      placeholder="Label version..."
                      className="flex-1 min-w-0 bg-slate-900 border border-fuchsia-500 rounded px-2 py-0.5 text-[11px] font-mono text-slate-100 outline-none"
                    />
                    <button
                      type="submit"
                      className="p-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white cursor-pointer shrink-0"
                      title="Save version label"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setEditLabelInput('');
                      }}
                      className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer shrink-0"
                      title="Cancel rename"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </form>
                ) : (
                  <h3 className="text-xs font-bold text-slate-200 truncate flex-1 min-w-0">
                    {v.description || 'Saved Version'}
                  </h3>
                )}
                <div className="flex items-center gap-1 shrink-0">
                  {v.safetyScore !== undefined && (
                    <span className="text-[10px] font-mono text-emerald-300 flex items-center gap-0.5 tabular-nums">
                      <ShieldCheck className="w-2.5 h-2.5" /> {v.safetyScore}
                    </span>
                  )}
                  {onRenameVersion && editingId !== v.id && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(v.id);
                        setEditLabelInput(v.description || '');
                      }}
                      className="p-1 text-slate-500 hover:text-cyan-300 transition-colors cursor-pointer"
                      title="Label or rename this saved iteration"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (onOpenSideBySideDiff) {
                        onOpenSideBySideDiff(v.id);
                      } else {
                        setDiffModeId(diffModeId === v.id ? null : v.id);
                      }
                    }}
                    className="p-1 text-slate-500 hover:text-fuchsia-400 transition-colors cursor-pointer"
                    title="Compare side-by-side in full Diff Viewer"
                  >
                    <GitCompare className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-500 mb-2 font-mono">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {new Date(v.timestamp).toLocaleString()}
                </span>
                {v.branch && <span className="text-cyan-400">{v.branch}</span>}
              </div>

              {diffModeId === v.id ? (
                <div className="text-xs font-mono bg-slate-900/80 p-2 rounded max-h-36 overflow-y-auto whitespace-pre-wrap break-words mb-2">
                  {renderDiff(v.content, currentPrompt)}
                </div>
              ) : (
                <div className="text-[11px] text-slate-500 font-mono line-clamp-2 bg-slate-900/50 p-2 rounded mb-2">
                  {v.content}
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-900">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDiffModeId(diffModeId === v.id ? null : v.id)}
                    className="text-[10px] font-mono text-slate-400 hover:text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {diffModeId === v.id ? 'Hide Inline Diff' : 'Inline Diff'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openDiffDrawerForVersion(v.id)}
                    className="text-[10px] font-mono text-cyan-400 hover:text-cyan-300 cursor-pointer whitespace-nowrap shrink-0"
                    title="Compare side-by-side inside the sidebar diff comparison drawer"
                  >
                    Compare in Drawer
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectVersion(v.content, v)}
                  className="px-2 py-1 rounded bg-fuchsia-950/70 hover:bg-fuchsia-900 text-fuchsia-300 border border-fuchsia-800/80 text-[10px] font-mono font-bold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                  <span>Revert / Load</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export const VersionHistory = SidebarHistory;
