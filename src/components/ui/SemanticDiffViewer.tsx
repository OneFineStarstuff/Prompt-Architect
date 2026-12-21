import React, { useMemo, useRef, useState } from 'react';
import * as Diff from 'diff';
import {
  Columns,
  AlignLeft,
  GitCompare,
  ArrowRight,
  ArrowLeftRight,
  Copy,
  Check,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Link2,
  Unlink2,
  ShieldCheck,
  Filter,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { PromptTemplate, PromptVersion } from '../../types';
import { evaluatePromptSafety } from '../../utils/safetyScorer';
import { runPolicyScanner } from '../../utils/policyScanner';
import { parsePromptPlaceholders } from '../../utils/promptVariableParser';
import { useToast } from './Toast';

interface SemanticDiffViewerProps {
  currentPrompt: string;
  originalPrompt?: string;
  originalLabel?: string;
  modifiedLabel?: string;
  branches?: { name: string; description?: string }[];
  branchDrafts?: Record<string, string>;
  versions?: PromptVersion[];
  templates?: Partial<PromptTemplate>[];
  activeTemplateId?: string | null;
  onApplyToEditor?: (text: string) => void;
}

type SemanticCategory =
  | 'Persona / Role'
  | 'Constraint / Guardrail'
  | 'Compliance / Audit'
  | 'Variable Schema'
  | 'Output Structure'
  | 'Directive / Copy';

const SEMANTIC_CATEGORY_META: Record<
  SemanticCategory,
  { short: string; textClass: string; bgClass: string; borderClass: string }
> = {
  'Persona / Role': {
    short: 'Persona',
    textClass: 'text-purple-300',
    bgClass: 'bg-purple-950/70',
    borderClass: 'border-purple-700/70',
  },
  'Constraint / Guardrail': {
    short: 'Guardrail',
    textClass: 'text-rose-300',
    bgClass: 'bg-rose-950/70',
    borderClass: 'border-rose-700/70',
  },
  'Compliance / Audit': {
    short: 'Compliance',
    textClass: 'text-emerald-300',
    bgClass: 'bg-emerald-950/70',
    borderClass: 'border-emerald-700/70',
  },
  'Variable Schema': {
    short: 'Variable',
    textClass: 'text-cyan-300',
    bgClass: 'bg-cyan-950/70',
    borderClass: 'border-cyan-700/70',
  },
  'Output Structure': {
    short: 'Structure',
    textClass: 'text-amber-300',
    bgClass: 'bg-amber-950/70',
    borderClass: 'border-amber-700/70',
  },
  'Directive / Copy': {
    short: 'Directive',
    textClass: 'text-indigo-300',
    bgClass: 'bg-indigo-950/70',
    borderClass: 'border-indigo-700/70',
  },
};

interface DiffSourceOption {
  id: string;
  label: string;
  shortLabel: string;
  content: string;
  kind: 'draft' | 'version' | 'branch' | 'template' | 'prop';
}

interface SemanticAlignedRow {
  rowIndex: number;
  leftLineNum: number | null;
  rightLineNum: number | null;
  leftText: string;
  rightText: string;
  leftKind: 'unchanged' | 'removed' | 'spacer';
  rightKind: 'unchanged' | 'added' | 'spacer';
  wordChanges?: Diff.Change[];
  semanticCategory: SemanticCategory | null;
}

function classifySemanticLine(text: string): SemanticCategory {
  const t = text.trim();
  if (/\{\{[^}]+\}\}|\{[a-zA-Z_][a-zA-Z0-9_.-]*\}/.test(t)) {
    return 'Variable Schema';
  }
  if (/^#{1,4}\s+|json|markdown|schema|format|table|section/i.test(t)) {
    return 'Output Structure';
  }
  if (/(^#*\s*role:|act as|persona|voice|tone|register|specialist|architect)/i.test(t)) {
    return 'Persona / Role';
  }
  if (/(negative constraint|do not|never|avoid|forbid|refuse|sandbox|<<<|boundary|limit)/i.test(t)) {
    return 'Constraint / Guardrail';
  }
  if (/(eu ai act|dora|nist|iso|sec |worm|sha-256|oscal|opa|rego|audit|human|oversight|compliance|provenance)/i.test(t)) {
    return 'Compliance / Audit';
  }
  return 'Directive / Copy';
}

function buildSemanticAlignedRows(leftText: string, rightText: string): SemanticAlignedRow[] {
  const chunks = Diff.diffLines(leftText, rightText);
  const rows: SemanticAlignedRow[] = [];
  let leftLineNum = 1;
  let rightLineNum = 1;

  for (let i = 0; i < chunks.length; i++) {
    const part = chunks[i];
    const next = chunks[i + 1];
    const lines = part.value.split('\n');
    if (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();

    if (part.removed && next && next.added) {
      const nextLines = next.value.split('\n');
      if (nextLines.length > 0 && nextLines[nextLines.length - 1] === '') nextLines.pop();
      const maxLen = Math.max(lines.length, nextLines.length);

      for (let j = 0; j < maxLen; j++) {
        const hasLeft = j < lines.length;
        const hasRight = j < nextLines.length;
        const lText = hasLeft ? lines[j] : '';
        const rText = hasRight ? nextLines[j] : '';
        const wordChanges = hasLeft && hasRight ? Diff.diffWords(lText, rText) : undefined;
        const categorySource = `${lText} ${rText}`.trim();

        rows.push({
          rowIndex: rows.length,
          leftLineNum: hasLeft ? leftLineNum++ : null,
          rightLineNum: hasRight ? rightLineNum++ : null,
          leftText: lText,
          rightText: rText,
          leftKind: hasLeft ? 'removed' : 'spacer',
          rightKind: hasRight ? 'added' : 'spacer',
          wordChanges,
          semanticCategory: categorySource ? classifySemanticLine(categorySource) : 'Directive / Copy',
        });
      }
      i++;
    } else if (part.removed) {
      for (const l of lines) {
        rows.push({
          rowIndex: rows.length,
          leftLineNum: leftLineNum++,
          rightLineNum: null,
          leftText: l,
          rightText: '',
          leftKind: 'removed',
          rightKind: 'spacer',
          semanticCategory: classifySemanticLine(l),
        });
      }
    } else if (part.added) {
      for (const r of lines) {
        rows.push({
          rowIndex: rows.length,
          leftLineNum: null,
          rightLineNum: rightLineNum++,
          leftText: '',
          rightText: r,
          leftKind: 'spacer',
          rightKind: 'added',
          semanticCategory: classifySemanticLine(r),
        });
      }
    } else {
      for (const u of lines) {
        rows.push({
          rowIndex: rows.length,
          leftLineNum: leftLineNum++,
          rightLineNum: rightLineNum++,
          leftText: u,
          rightText: u,
          leftKind: 'unchanged',
          rightKind: 'unchanged',
          semanticCategory: null,
        });
      }
    }
  }

  return rows;
}

export const SemanticDiffViewer: React.FC<SemanticDiffViewerProps> = ({
  currentPrompt,
  originalPrompt: propOriginalPrompt,
  originalLabel = 'Baseline Version',
  modifiedLabel = 'Target Version',
  branches = [],
  branchDrafts = {},
  versions = [],
  templates = [],
  activeTemplateId = null,
  onApplyToEditor,
}) => {
  const { addToast } = useToast();
  const prefersReducedMotion = useReducedMotion();
  const [viewMode, setViewMode] = useState<'split' | 'unified'>('split');
  const [syncScrollEnabled, setSyncScrollEnabled] = useState<boolean>(true);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<SemanticCategory | 'ALL'>('ALL');
  const [copied, setCopied] = useState(false);

  const leftScrollRef = useRef<HTMLDivElement | null>(null);
  const rightScrollRef = useRef<HTMLDivElement | null>(null);
  const scrollLockRef = useRef<'left' | 'right' | null>(null);

  const sourceOptions = useMemo<DiffSourceOption[]>(() => {
    const opts: DiffSourceOption[] = [];

    if (propOriginalPrompt !== undefined) {
      opts.push({
        id: '__prop_original__',
        label: originalLabel,
        shortLabel: originalLabel,
        content: propOriginalPrompt,
        kind: 'prop',
      });
    }

    opts.push({
      id: '__current_editor__',
      label: 'Current Active Editor Draft',
      shortLabel: 'Active Draft',
      content: currentPrompt,
      kind: 'draft',
    });

    versions.forEach((v, idx) => {
      if (!v.content) return;
      opts.push({
        id: `ver_${v.id}`,
        label: `Version: ${v.description || `v${versions.length - idx}.0`} (${new Date(v.timestamp).toLocaleTimeString()})`,
        shortLabel: v.description || `v${versions.length - idx}.0`,
        content: v.content,
        kind: 'version',
      });
    });

    branches.forEach((b) => {
      const txt = branchDrafts[b.name];
      if (!txt) return;
      opts.push({
        id: `branch_${b.name}`,
        label: `Branch: ${b.name}${b.description ? ` — ${b.description}` : ''}`,
        shortLabel: `branch:${b.name}`,
        content: txt,
        kind: 'branch',
      });
    });

    templates.forEach((t, idx) => {
      if (!t.draftContent) return;
      opts.push({
        id: `tpl_${t.id || idx}`,
        label: `Template: ${t.name || 'Workspace Template'}${t.id === activeTemplateId ? ' (Active)' : ''}`,
        shortLabel: t.name || 'Template',
        content: t.draftContent,
        kind: 'template',
      });
    });

    return opts;
  }, [propOriginalPrompt, originalLabel, currentPrompt, versions, branches, branchDrafts, templates, activeTemplateId]);

  const [leftSourceId, setLeftSourceId] = useState<string>(() => {
    if (propOriginalPrompt !== undefined) return '__prop_original__';
    if (versions.length > 0) return `ver_${versions[0].id}`;
    if (branches.some((b) => branchDrafts[b.name])) {
      const firstBranch = branches.find((b) => branchDrafts[b.name]);
      return firstBranch ? `branch_${firstBranch.name}` : '__current_editor__';
    }
    return '__current_editor__';
  });
  const [rightSourceId, setRightSourceId] = useState<string>('__current_editor__');

  const resolvedLeft = useMemo(
    () => sourceOptions.find((o) => o.id === leftSourceId) || sourceOptions[0],
    [sourceOptions, leftSourceId]
  );
  const resolvedRight = useMemo(
    () => sourceOptions.find((o) => o.id === rightSourceId) || sourceOptions[0],
    [sourceOptions, rightSourceId]
  );

  const baselineText = resolvedLeft?.content ?? currentPrompt;
  const targetText = resolvedRight?.content ?? currentPrompt;

  const diffParts = useMemo(() => Diff.diffLines(baselineText, targetText), [baselineText, targetText]);
  const alignedRows = useMemo(
    () => buildSemanticAlignedRows(baselineText, targetText),
    [baselineText, targetText]
  );

  const filteredRows = useMemo(() => {
    if (activeCategoryFilter === 'ALL') return alignedRows;
    return alignedRows.filter(
      (r) => r.semanticCategory === activeCategoryFilter || (r.leftKind === 'unchanged' && r.rightKind === 'unchanged')
    );
  }, [alignedRows, activeCategoryFilter]);

  const semanticCategoryCounts = useMemo(() => {
    const counts: Record<SemanticCategory, number> = {
      'Persona / Role': 0,
      'Constraint / Guardrail': 0,
      'Compliance / Audit': 0,
      'Variable Schema': 0,
      'Output Structure': 0,
      'Directive / Copy': 0,
    };
    alignedRows.forEach((r) => {
      if (r.semanticCategory) counts[r.semanticCategory] += 1;
    });
    return counts;
  }, [alignedRows]);

  const baselineSafety = useMemo(() => evaluatePromptSafety(baselineText), [baselineText]);
  const targetSafety = useMemo(() => evaluatePromptSafety(targetText), [targetText]);
  const baselinePolicy = useMemo(() => runPolicyScanner(baselineText), [baselineText]);
  const targetPolicy = useMemo(() => runPolicyScanner(targetText), [targetText]);

  const variableDrift = useMemo(() => {
    const leftVars = new Set(parsePromptPlaceholders(baselineText).fields.map((f) => f.name));
    const rightVars = new Set(parsePromptPlaceholders(targetText).fields.map((f) => f.name));
    const added = Array.from(rightVars).filter((v) => !leftVars.has(v));
    const removed = Array.from(leftVars).filter((v) => !rightVars.has(v));
    return { added, removed };
  }, [baselineText, targetText]);

  const semanticSimilarity = useMemo(() => {
    const tokenize = (s: string) =>
      new Set(
        s
          .toLowerCase()
          .replace(/[^a-z0-9_\s]/g, ' ')
          .split(/\s+/)
          .filter((w) => w.length > 2)
      );
    const a = tokenize(baselineText);
    const b = tokenize(targetText);
    let overlap = 0;
    a.forEach((w) => {
      if (b.has(w)) overlap++;
    });
    const union = new Set([...a, ...b]).size;
    return union === 0 ? 100 : Math.round((overlap / union) * 100);
  }, [baselineText, targetText]);

  const tokenDelta = Math.ceil(targetText.length / 4) - Math.ceil(baselineText.length / 4);
  const safetyScoreDelta = targetSafety.safetyScore - baselineSafety.safetyScore;
  const policyScoreDelta = targetPolicy.score - baselinePolicy.score;

  const wordLevelSummary = useMemo(() => {
    const parts = Diff.diffWords(baselineText, targetText);
    const countTokens = (s: string) =>
      s
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;
    let addedTokens = 0;
    let removedTokens = 0;
    for (const part of parts) {
      const c = countTokens(part.value);
      if (part.added) addedTokens += c;
      else if (part.removed) removedTokens += c;
    }
    return { addedTokens, removedTokens, netTokens: addedTokens - removedTokens };
  }, [baselineText, targetText]);

  const semanticChangeBullets = useMemo(() => {
    const bullets: string[] = [];
    if (wordLevelSummary.addedTokens === 0 && wordLevelSummary.removedTokens === 0) {
      bullets.push('Baseline and target prompts are textually identical.');
      return bullets;
    }
    bullets.push(
      `Token diff: +${wordLevelSummary.addedTokens} added / -${wordLevelSummary.removedTokens} removed (${semanticSimilarity}% semantic overlap).`
    );
    (Object.keys(semanticCategoryCounts) as SemanticCategory[]).forEach((cat) => {
      const count = semanticCategoryCounts[cat];
      if (count > 0) {
        bullets.push(`${cat}: ${count} modified line${count === 1 ? '' : 's'} detected.`);
      }
    });
    if (variableDrift.added.length > 0 || variableDrift.removed.length > 0) {
      const parts: string[] = [];
      if (variableDrift.added.length > 0) {
        parts.push(`added ${variableDrift.added.map((v) => `{{${v}}}`).join(', ')}`);
      }
      if (variableDrift.removed.length > 0) {
        parts.push(`removed ${variableDrift.removed.map((v) => `{{${v}}}`).join(', ')}`);
      }
      bullets.push(`Variable schema drift: ${parts.join('; ')}.`);
    }
    if (safetyScoreDelta !== 0) {
      bullets.push(
        `Safety posture shifted ${safetyScoreDelta > 0 ? '+' : ''}${safetyScoreDelta} pts (target ${targetSafety.safetyScore}/100).`
      );
    }
    if (policyScoreDelta !== 0) {
      bullets.push(
        `OPA policy alignment shifted ${policyScoreDelta > 0 ? '+' : ''}${policyScoreDelta}% (${targetPolicy.violations.length} active violation${targetPolicy.violations.length === 1 ? '' : 's'}).`
      );
    }
    return bullets;
  }, [
    wordLevelSummary,
    semanticSimilarity,
    semanticCategoryCounts,
    variableDrift,
    safetyScoreDelta,
    targetSafety.safetyScore,
    policyScoreDelta,
    targetPolicy.violations.length,
  ]);

  const totalSemanticShifts = Object.values(semanticCategoryCounts).reduce((a, b) => a + b, 0);

  const springTransition = useMemo(
    () =>
      prefersReducedMotion
        ? { duration: 0 }
        : { type: 'spring' as const, stiffness: 320, damping: 25, mass: 0.9 },
    [prefersReducedMotion]
  );

  const handleSyncScroll = (source: 'left' | 'right') => {
    if (!syncScrollEnabled) return;
    if (scrollLockRef.current && scrollLockRef.current !== source) return;
    const src = source === 'left' ? leftScrollRef.current : rightScrollRef.current;
    const dst = source === 'left' ? rightScrollRef.current : leftScrollRef.current;
    if (!src || !dst) return;
    scrollLockRef.current = source;
    dst.scrollTop = src.scrollTop;
    dst.scrollLeft = src.scrollLeft;
    requestAnimationFrame(() => {
      scrollLockRef.current = null;
    });
  };

  const handleCopySemanticReport = () => {
    const changedSummary = alignedRows
      .filter((r) => r.semanticCategory)
      .map(
        (r) =>
          `[${r.semanticCategory}] - ${r.leftText || '(empty)'}  ==>  + ${r.rightText || '(empty)'}`
      )
      .join('\n');
    const report = [
      `Semantic Diff Report`,
      `Baseline (A): ${resolvedLeft?.label || originalLabel}`,
      `Target (B): ${resolvedRight?.label || modifiedLabel}`,
      `Semantic Similarity: ${semanticSimilarity}% | Token Delta: ${tokenDelta} | Safety Delta: ${safetyScoreDelta}`,
      ``,
      changedSummary || 'No semantic changes detected.',
    ].join('\n');
    navigator.clipboard.writeText(report);
    setCopied(true);
    addToast('Semantic diff summary copied to clipboard.', 'success');
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-5 h-full flex flex-col overflow-hidden">
      {/* Top Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 shrink-0">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <GitCompare className="w-5 h-5 text-cyan-400" />
              <span>Side-by-Side Semantic Diff Visualizer</span>
            </h3>
            <span className="text-[11px] font-mono text-cyan-400">
              · {totalSemanticShifts} semantic change{totalSemanticShifts === 1 ? '' : 's'} detected
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Compare prompt template versions, branches, and drafts side-by-side with automated semantic categorization across guardrails, persona, compliance, variables, and structure.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => {
              const prevLeft = leftSourceId;
              setLeftSourceId(rightSourceId);
              setRightSourceId(prevLeft);
            }}
            className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-cyan-400" />
            <span>Swap</span>
          </button>

          {viewMode === 'split' && (
            <button
              type="button"
              onClick={() => setSyncScrollEnabled((prev) => !prev)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 border cursor-pointer whitespace-nowrap shrink-0 ${
                syncScrollEnabled
                  ? 'bg-emerald-950/70 border-emerald-700 text-emerald-300'
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              {syncScrollEnabled ? <Link2 className="w-3.5 h-3.5" /> : <Unlink2 className="w-3.5 h-3.5" />}
              <span>Sync Scroll: {syncScrollEnabled ? 'ON' : 'OFF'}</span>
            </button>
          )}

          <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800">
            <button
              type="button"
              onClick={() => setViewMode('split')}
              className={`px-2.5 py-1 rounded text-xs font-mono font-semibold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'split' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Side-by-Side Split Semantic Diff"
            >
              <Columns className="w-3.5 h-3.5" />
              <span>Side-by-Side</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('unified')}
              className={`px-2.5 py-1 rounded text-xs font-mono font-semibold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'unified' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Unified Inline Semantic Diff"
            >
              <AlignLeft className="w-3.5 h-3.5" />
              <span>Unified</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopySemanticReport}
            className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 border border-slate-700 cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Semantic Diff'}</span>
          </button>
        </div>
      </div>

      {/* Baseline (A) & Target (B) Pickers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-950 border border-slate-800 rounded-xl p-3 shrink-0">
        <label className="flex flex-col gap-1 text-xs font-mono">
          <span className="text-rose-300 font-bold">Baseline Version / Source (A):</span>
          <select
            value={resolvedLeft?.id || ''}
            onChange={(e) => setLeftSourceId(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200 outline-none focus:border-rose-500"
          >
            {sourceOptions.map((opt) => (
              <option key={`l-${opt.id}`} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-mono">
          <span className="text-emerald-300 font-bold">Target Version / Source (B):</span>
          <select
            value={resolvedRight?.id || ''}
            onChange={(e) => setRightSourceId(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200 outline-none focus:border-emerald-500"
          >
            {sourceOptions.map((opt) => (
              <option key={`r-${opt.id}`} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Semantic Drift Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 text-xs font-mono tabular-nums shrink-0">
        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
          <div className="text-[10px] uppercase text-slate-500 font-bold">Semantic Similarity</div>
          <div className="text-xl font-bold text-cyan-400 mt-1 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" />
            <span>{semanticSimilarity}%</span>
          </div>
          <div className="text-[11px] text-slate-400">{100 - semanticSimilarity}% semantic drift</div>
        </div>

        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
          <div className="text-[10px] uppercase text-slate-500 font-bold">Token Delta</div>
          <div
            className={`text-xl font-bold mt-1 ${
              tokenDelta > 0 ? 'text-amber-400' : tokenDelta < 0 ? 'text-emerald-400' : 'text-slate-300'
            }`}
          >
            {tokenDelta > 0 ? `+${tokenDelta}` : tokenDelta} tok
          </div>
          <div className="text-[11px] text-slate-400">Context footprint shift</div>
        </div>

        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
          <div className="text-[10px] uppercase text-slate-500 font-bold">Safety Score Impact</div>
          <div
            className={`text-xl font-bold mt-1 flex items-center gap-1 ${
              safetyScoreDelta >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {safetyScoreDelta >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            {safetyScoreDelta > 0 ? `+${safetyScoreDelta}` : safetyScoreDelta}%
          </div>
          <div className="text-[11px] text-slate-400">Target: {targetSafety.safetyScore}/100</div>
        </div>

        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
          <div className="text-[10px] uppercase text-slate-500 font-bold">OPA Compliance</div>
          <div
            className={`text-xl font-bold mt-1 ${
              policyScoreDelta >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {targetPolicy.score}% ({policyScoreDelta >= 0 ? `+${policyScoreDelta}%` : `${policyScoreDelta}%`})
          </div>
          <div className="text-[11px] text-slate-400">{targetPolicy.violations.length} violations</div>
        </div>

        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
          <div className="text-[10px] uppercase text-slate-500 font-bold">Variable Schema</div>
          <div className="text-xl font-bold text-indigo-300 mt-1">
            +{variableDrift.added.length} / -{variableDrift.removed.length}
          </div>
          <div className="text-[11px] text-slate-400 truncate">
            {variableDrift.added.length === 0 && variableDrift.removed.length === 0
              ? 'Schema unchanged'
              : `${variableDrift.added.map((v) => `+{{${v}}}`).join(' ')} ${variableDrift.removed
                  .map((v) => `-{{${v}}}`)
                  .join(' ')}`.trim()}
          </div>
        </div>
      </div>

      {/* Semantic Change Summary Card */}
      <div className="bg-slate-950/90 border border-cyan-900/50 rounded-xl px-4 py-3 shrink-0 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <span className="font-bold text-cyan-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Semantic Change Summary</span>
          </span>
          <span className="tabular-nums text-[11px] flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-800/70 text-emerald-300">
              +{wordLevelSummary.addedTokens} tokens
            </span>
            <span className="px-2 py-0.5 rounded bg-rose-950/70 border border-rose-800/70 text-rose-300">
              -{wordLevelSummary.removedTokens} tokens
            </span>
          </span>
        </div>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-slate-300">
          {semanticChangeBullets.map((bullet, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-cyan-500/80 shrink-0" />
              <span>{bullet}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Interactive Semantic Category Filter Strip */}
      <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono shrink-0">
        <span className="text-slate-400 flex items-center gap-1 mr-1">
          <Filter className="w-3.5 h-3.5 text-cyan-400" />
          <span>Semantic Dimension:</span>
        </span>
        <button
          type="button"
          onClick={() => setActiveCategoryFilter('ALL')}
          className={`px-2.5 py-1 rounded border cursor-pointer tabular-nums ${
            activeCategoryFilter === 'ALL'
              ? 'bg-cyan-600 border-cyan-500 text-white font-bold'
              : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
          }`}
        >
          All Changes ({totalSemanticShifts})
        </button>
        {(Object.keys(SEMANTIC_CATEGORY_META) as SemanticCategory[]).map((cat) => {
          const meta = SEMANTIC_CATEGORY_META[cat];
          const count = semanticCategoryCounts[cat];
          const active = activeCategoryFilter === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategoryFilter(active ? 'ALL' : cat)}
              className={`px-2.5 py-1 rounded border cursor-pointer tabular-nums transition-colors ${
                active
                  ? `${meta.bgClass} ${meta.borderClass} ${meta.textClass} font-bold`
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      {/* Main Side-by-Side or Unified Semantic Diff Stage */}
      <div className="flex-1 min-h-0 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden font-mono text-xs flex flex-col">
        <div className="px-4 py-2 bg-slate-900/80 border-b border-slate-800 flex items-center justify-between text-slate-400 shrink-0 flex-wrap gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-rose-400 font-bold truncate">
              - {resolvedLeft?.shortLabel || originalLabel}
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />
            <span className="text-emerald-400 font-bold truncate">
              + {resolvedRight?.shortLabel || modifiedLabel}
            </span>
          </div>
          <div className="text-[11px] text-slate-400 flex items-center gap-2 shrink-0">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>{viewMode === 'split' ? 'Synced Side-by-Side Semantic Diff' : 'Unified Inline Diff'}</span>
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {viewMode === 'unified' ? (
            <motion.div
              key={`sem-unified-${resolvedLeft?.id}-${resolvedRight?.id}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={springTransition}
              className="flex-1 p-4 overflow-auto space-y-1"
            >
              {diffParts.map((part, index) => {
                const cat = part.added || part.removed ? classifySemanticLine(part.value) : null;
                const meta = cat ? SEMANTIC_CATEGORY_META[cat] : null;
                if (activeCategoryFilter !== 'ALL' && cat && cat !== activeCategoryFilter) {
                  return null;
                }
                const color = part.added
                  ? 'bg-emerald-950/60 text-emerald-200 border-l-2 border-emerald-500 pl-2 animate-diff-added'
                  : part.removed
                  ? 'bg-rose-950/60 text-rose-200 border-l-2 border-rose-500 line-through pl-2 animate-diff-removed'
                  : 'text-slate-400 pl-2';

                return (
                  <div key={index} className={`whitespace-pre-wrap py-1 flex items-start justify-between gap-2 ${color}`}>
                    <span className="flex-1">{part.value}</span>
                    {meta && (
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded border shrink-0 no-underline ${meta.bgClass} ${meta.borderClass} ${meta.textClass}`}
                      >
                        {meta.short}
                      </span>
                    )}
                  </div>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              key={`sem-split-${resolvedLeft?.id}-${resolvedRight?.id}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={springTransition}
              className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-800"
            >
              {/* Left Baseline Semantic Pane */}
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={springTransition}
                className="flex flex-col min-h-0"
              >
                <div className="px-3 py-1.5 bg-slate-900/90 border-b border-slate-800 text-[10px] uppercase font-bold text-rose-300 flex items-center justify-between shrink-0">
                  <span>Baseline (A) · {resolvedLeft?.shortLabel || originalLabel}</span>
                  <span className="text-slate-500">Removed / Prior Semantics</span>
                </div>
                <div
                  ref={leftScrollRef}
                  onScroll={() => handleSyncScroll('left')}
                  className="flex-1 overflow-auto divide-y divide-slate-900/50"
                >
                  {filteredRows.map((row) => {
                    const meta = row.semanticCategory
                      ? SEMANTIC_CATEGORY_META[row.semanticCategory]
                      : null;
                    return (
                      <div
                        key={`sl-${row.rowIndex}`}
                        className={`flex items-start gap-1.5 px-2 py-1 min-h-[26px] ${
                          row.leftKind === 'removed'
                            ? 'bg-rose-950/45 border-l-2 border-rose-500 text-rose-100 animate-diff-removed'
                            : row.leftKind === 'spacer'
                            ? 'bg-slate-900/35 text-slate-700 select-none'
                            : 'text-slate-400'
                        }`}
                      >
                        <span className="w-7 shrink-0 text-right text-[10px] text-slate-600 tabular-nums select-none">
                          {row.leftLineNum ?? ''}
                        </span>
                        <div className="flex-1 whitespace-pre-wrap break-words">
                          {row.leftKind === 'spacer' ? (
                            <span>&nbsp;</span>
                          ) : row.wordChanges ? (
                            row.wordChanges
                              .filter((w) => !w.added)
                              .map((w, idx) => (
                                <span
                                  key={idx}
                                  className={
                                    w.removed
                                      ? 'bg-rose-600/50 text-rose-50 px-0.5 rounded line-through'
                                      : undefined
                                  }
                                >
                                  {w.value}
                                </span>
                              ))
                          ) : (
                            row.leftText || ' '
                          )}
                        </div>
                        {meta && row.leftKind === 'removed' && (
                          <span
                            className={`text-[9px] px-1.5 py-0.5 rounded border shrink-0 ${meta.bgClass} ${meta.borderClass} ${meta.textClass}`}
                          >
                            {meta.short}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </motion.div>

              {/* Right Target Semantic Pane */}
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={springTransition}
                className="flex flex-col min-h-0"
              >
                <div className="px-3 py-1.5 bg-slate-900/90 border-b border-slate-800 text-[10px] uppercase font-bold text-emerald-300 flex items-center justify-between shrink-0">
                  <span>Target (B) · {resolvedRight?.shortLabel || modifiedLabel}</span>
                  <span className="text-slate-500">Added / Refined Semantics</span>
                </div>
                <div
                  ref={rightScrollRef}
                  onScroll={() => handleSyncScroll('right')}
                  className="flex-1 overflow-auto divide-y divide-slate-900/50"
                >
                  {filteredRows.map((row) => {
                    const meta = row.semanticCategory
                      ? SEMANTIC_CATEGORY_META[row.semanticCategory]
                      : null;
                    return (
                      <div
                        key={`sr-${row.rowIndex}`}
                        className={`flex items-start gap-1.5 px-2 py-1 min-h-[26px] ${
                          row.rightKind === 'added'
                            ? 'bg-emerald-950/45 border-l-2 border-emerald-500 text-emerald-100 animate-diff-added'
                            : row.rightKind === 'spacer'
                            ? 'bg-slate-900/35 text-slate-700 select-none'
                            : 'text-slate-300'
                        }`}
                      >
                        <span className="w-7 shrink-0 text-right text-[10px] text-slate-600 tabular-nums select-none">
                          {row.rightLineNum ?? ''}
                        </span>
                        <div className="flex-1 whitespace-pre-wrap break-words">
                          {row.rightKind === 'spacer' ? (
                            <span>&nbsp;</span>
                          ) : row.wordChanges ? (
                            row.wordChanges
                              .filter((w) => !w.removed)
                              .map((w, idx) => (
                                <span
                                  key={idx}
                                  className={
                                    w.added
                                      ? 'bg-emerald-600/50 text-emerald-50 px-0.5 rounded font-semibold'
                                      : undefined
                                  }
                                >
                                  {w.value}
                                </span>
                              ))
                          ) : (
                            row.rightText || ' '
                          )}
                        </div>
                        {meta && row.rightKind === 'added' && (
                          <span
                            className={`text-[9px] px-1.5 py-0.5 rounded border shrink-0 ${meta.bgClass} ${meta.borderClass} ${meta.textClass}`}
                          >
                            {meta.short}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {onApplyToEditor && resolvedLeft && (
        <div className="flex items-center justify-between gap-2 shrink-0">
          <span className="text-[11px] font-mono text-slate-400">
            Baseline selected: <strong className="text-slate-200">{resolvedLeft.shortLabel}</strong>
          </span>
          <button
            type="button"
            onClick={() => onApplyToEditor(baselineText)}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-bold rounded-lg transition-colors border border-slate-700 cursor-pointer"
          >
            Apply Baseline (A) to Active Editor
          </button>
        </div>
      )}
    </div>
  );
};
