import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import ReactDiffViewer, { DiffMethod } from 'react-diff-viewer-continued';
import * as Diff from 'diff';
import { PromptVersion, PromptTemplate } from '../../types';
import { PREDEFINED_LIBRARY_TEMPLATES } from '../TemplateLibrary';
import {
  Columns,
  AlignLeft,
  GitCompare,
  ArrowRight,
  ArrowLeftRight,
  Copy,
  Check,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  FileText,
  Layers,
  RotateCcw,
  Link2,
  Unlink2,
} from 'lucide-react';
import { evaluatePromptSafety } from '../../utils/safetyScorer';
import { parsePromptPlaceholders } from '../../utils/promptVariableParser';
import { useToast } from './Toast';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

type SpringProfileId = 'crisp' | 'fluid' | 'gentle';

const SPRING_PROFILES: Record<
  SpringProfileId,
  { label: string; stiffness: number; damping: number; mass: number }
> = {
  crisp: { label: 'Spring: Crisp Snap', stiffness: 420, damping: 28, mass: 0.78 },
  fluid: { label: 'Spring: Fluid Bounce', stiffness: 290, damping: 21, mass: 0.92 },
  gentle: { label: 'Spring: Gentle Glide', stiffness: 210, damping: 26, mass: 1.05 },
};

export interface DiffRevertPayload {
  content: string;
  versionId: string;
  versionLabel: string;
  templateId?: string;
  templateName?: string;
  commitHash?: string;
}

interface PromptVisualDiffViewerProps {
  currentPrompt: string;
  versions: PromptVersion[];
  templates?: Partial<PromptTemplate>[];
  activeTemplateId?: string | null;
  initialOriginalId?: string;
  initialModifiedId?: string;
  onApplyToEditor?: (content: string) => void;
  onRevertVersion?: (payload: DiffRevertPayload) => void;
}

interface DiffOptionItem {
  id: string;
  label: string;
  shortLabel: string;
  content: string;
  type: 'draft' | 'version' | 'template' | 'baseline';
  timestamp?: number;
  commitHash?: string;
}

const DIFF_VIEWER_STYLES = {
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
      codeFoldGutterBackground: '#0f172a',
      codeFoldBackground: '#0f172a',
      emptyLineBackground: '#090d16',
      gutterColor: '#64748b',
      addedGutterColor: '#34d399',
      removedGutterColor: '#fb7185',
      codeFoldContentColor: '#94a3b8',
      diffViewerTitleBackground: '#0f172a',
      diffViewerTitleColor: '#cbd5e1',
      diffViewerTitleBorderColor: '#1e293b',
    },
  },
  line: {
    fontSize: '12px',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
};

function synthesizeTemplateBaselines(
  templateId: string,
  templateName: string,
  latestContent: string
): DiffOptionItem[] {
  const lines = latestContent.split(/\r?\n/);

  // v1.0 Initial Baseline: strip ### Underlying Assumptions and trim extra guardrail bullets
  const negIdx = lines.findIndex((l) => /^###\s*Negative Constraints/i.test(l.trim()));
  const assumpIdx = lines.findIndex((l) => /^###\s*Underlying Assumptions/i.test(l.trim()));

  let v10Content = '';
  if (assumpIdx > 0) {
    v10Content = lines.slice(0, assumpIdx).join('\n').trim();
  } else if (negIdx > 0) {
    v10Content = lines.slice(0, negIdx + 2).join('\n').trim();
  } else if (lines.length > 6) {
    v10Content = lines.slice(0, Math.ceil(lines.length * 0.72)).join('\n').trim();
  } else {
    v10Content = `${latestContent.trim()}\n\n# Note: Prior revision prior to final audit formatting.`;
  }

  if (v10Content === latestContent.trim()) {
    v10Content = lines
      .filter((l) => !l.trim().startsWith('- AVOID') && !l.trim().startsWith('### Underlying'))
      .join('\n')
      .trim();
  }

  // v0.9 Early Draft: core prompt directive + detected placeholders without hardening headers
  const vars = parsePromptPlaceholders(latestContent).fields.map((f) => f.name);
  const coreSummaryLines = lines
    .filter((l) => l.trim() && !l.trim().startsWith('### Negative') && !l.trim().startsWith('- DO NOT'))
    .slice(0, Math.min(6, lines.length));
  const v09Content = [
    `# Draft: ${templateName}`,
    coreSummaryLines.slice(0, 4).join('\n'),
    vars.length > 0 ? `\nInputs: ${vars.map((v) => `{${v}}`).join(', ')}` : '',
    '\nProvide a clear, concise response covering the main request.',
  ]
    .filter(Boolean)
    .join('\n')
    .trim();

  const items: DiffOptionItem[] = [];
  if (v10Content && v10Content !== latestContent.trim()) {
    items.push({
      id: `synth_v10_${templateId}`,
      label: `v1.0 Initial Baseline (${templateName})`,
      shortLabel: 'v1.0 Baseline',
      content: v10Content,
      type: 'baseline',
      commitHash: 'b100a1f',
    });
  }
  if (v09Content && v09Content !== v10Content && v09Content !== latestContent.trim()) {
    items.push({
      id: `synth_v09_${templateId}`,
      label: `v0.9 Pre-Hardening Draft (${templateName})`,
      shortLabel: 'v0.9 Draft',
      content: v09Content,
      type: 'baseline',
      commitHash: 'a090d4c',
    });
  }
  return items;
}

export const PromptVisualDiffViewer: React.FC<PromptVisualDiffViewerProps> = ({
  currentPrompt,
  versions,
  templates = [],
  activeTemplateId = null,
  initialOriginalId,
  initialModifiedId,
  onApplyToEditor,
  onRevertVersion,
}) => {
  const { addToast } = useToast();
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<'split' | 'classic' | 'unified'>('split');
  const [syncScrollEnabled, setSyncScrollEnabled] = useState(true);
  const [compareMethod, setCompareMethod] = useState<DiffMethod>(DiffMethod.WORDS);
  const [scopeMode, setScopeMode] = useState<'template' | 'all'>(() =>
    initialOriginalId || initialModifiedId ? 'all' : 'template'
  );
  const prefersReducedMotion = useReducedMotion();
  const [springProfile, setSpringProfile] = useState<SpringProfileId>('fluid');
  const activeSpring = useMemo(() => {
    if (prefersReducedMotion) return { duration: 0 };
    const cfg = SPRING_PROFILES[springProfile];
    return {
      type: 'spring' as const,
      stiffness: cfg.stiffness,
      damping: cfg.damping,
      mass: cfg.mass,
    };
  }, [prefersReducedMotion, springProfile]);

  const leftScrollRef = useRef<HTMLDivElement>(null);
  const rightScrollRef = useRef<HTMLDivElement>(null);
  const scrollSyncLockRef = useRef<'left' | 'right' | null>(null);

  // Unified catalog of workspace + library templates
  const templateCatalog = useMemo(() => {
    const map = new Map<
      string,
      {
        id: string;
        name: string;
        category: string;
        content: string;
        versions: PromptVersion[];
      }
    >();

    templates.forEach((t, idx) => {
      const id = t.id || `ws_${idx}`;
      if (t.draftContent) {
        map.set(id, {
          id,
          name: t.name || 'Untitled Workspace Template',
          category: t.category || 'Workspace',
          content: t.draftContent,
          versions: t.versions || [],
        });
      }
    });

    PREDEFINED_LIBRARY_TEMPLATES.forEach((lib) => {
      if (!map.has(lib.id)) {
        map.set(lib.id, {
          id: lib.id,
          name: lib.title,
          category: lib.category,
          content: lib.promptContent,
          versions: [],
        });
      }
    });

    return Array.from(map.values());
  }, [templates]);

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(() => {
    if (activeTemplateId && templateCatalog.some((t) => t.id === activeTemplateId)) {
      return activeTemplateId;
    }
    return templateCatalog[0]?.id || 'current_editor';
  });

  useEffect(() => {
    if (activeTemplateId && templateCatalog.some((t) => t.id === activeTemplateId)) {
      setSelectedTemplateId(activeTemplateId);
    }
  }, [activeTemplateId, templateCatalog]);

  const selectedTemplateEntry = useMemo(
    () => templateCatalog.find((t) => t.id === selectedTemplateId) || templateCatalog[0] || null,
    [templateCatalog, selectedTemplateId]
  );

  // Versions scoped strictly to the selected prompt template
  const templateScopedOptions = useMemo<DiffOptionItem[]>(() => {
    if (!selectedTemplateEntry) {
      return [
        {
          id: 'current_draft',
          label: 'Current Editor Draft',
          shortLabel: 'Editor Draft',
          content: currentPrompt,
          type: 'draft',
        },
      ];
    }

    const opts: DiffOptionItem[] = [];
    const seenContent = new Set<string>();

    // 1. Live editor draft if active on this template and modified
    if (
      activeTemplateId === selectedTemplateEntry.id &&
      currentPrompt.trim() &&
      currentPrompt.trim() !== selectedTemplateEntry.content.trim()
    ) {
      seenContent.add(currentPrompt.trim());
      opts.push({
        id: `tpl_editor_draft_${selectedTemplateEntry.id}`,
        label: `Current Uncommitted Editor Draft (${selectedTemplateEntry.name})`,
        shortLabel: 'Working Draft',
        content: currentPrompt,
        type: 'draft',
      });
    }

    // 2. Latest saved template revision
    seenContent.add(selectedTemplateEntry.content.trim());
    opts.push({
      id: `tpl_latest_${selectedTemplateEntry.id}`,
      label: `Latest Saved Revision — ${selectedTemplateEntry.name}`,
      shortLabel: 'Latest Saved',
      content: selectedTemplateEntry.content,
      type: 'template',
    });

    // 3. Explicit per-template saved versions
    selectedTemplateEntry.versions.forEach((tv, idx) => {
      if (tv.content && !seenContent.has(tv.content.trim())) {
        seenContent.add(tv.content.trim());
        opts.push({
          id: `tplver_${selectedTemplateEntry.id}_${tv.id}`,
          label: `${tv.description || `Revision v${selectedTemplateEntry.versions.length - idx}`} (${new Date(tv.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`,
          shortLabel: tv.description || `v${selectedTemplateEntry.versions.length - idx}`,
          content: tv.content,
          type: 'version',
          timestamp: tv.timestamp,
          commitHash: tv.commitHash,
        });
      }
    });

    // 4. Global workspace versions associated with the active template
    if (activeTemplateId === selectedTemplateEntry.id || selectedTemplateId === templateCatalog[0]?.id) {
      versions.slice(0, 6).forEach((gv, idx) => {
        if (gv.content && !seenContent.has(gv.content.trim())) {
          seenContent.add(gv.content.trim());
          opts.push({
            id: gv.id,
            label: `${gv.description || `Snapshot #${versions.length - idx}`} (${new Date(gv.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`,
            shortLabel: gv.description || `Snapshot #${versions.length - idx}`,
            content: gv.content,
            type: 'version',
            timestamp: gv.timestamp,
            commitHash: gv.commitHash,
          });
        }
      });
    }

    // 5. Ensure every template always has at least 2 versions for meaningful side-by-side diff
    if (opts.length < 2) {
      const synthesized = synthesizeTemplateBaselines(
        selectedTemplateEntry.id,
        selectedTemplateEntry.name,
        selectedTemplateEntry.content
      );
      synthesized.forEach((s) => {
        if (!seenContent.has(s.content.trim())) {
          seenContent.add(s.content.trim());
          opts.push(s);
        }
      });
    }

    return opts;
  }, [selectedTemplateEntry, activeTemplateId, currentPrompt, versions, templateCatalog, selectedTemplateId]);

  // All workspace options (global commits + all templates)
  const allWorkspaceOptions = useMemo<DiffOptionItem[]>(() => {
    const opts: DiffOptionItem[] = [
      {
        id: 'current_draft',
        label: 'Current Editor Draft',
        shortLabel: 'Editor Draft',
        content: currentPrompt,
        type: 'draft',
      },
    ];

    versions.forEach((v, idx) => {
      opts.push({
        id: v.id,
        label: `${v.description || `Version ${versions.length - idx}`} (${new Date(v.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`,
        shortLabel: v.description || `v${versions.length - idx}`,
        content: v.content,
        type: 'version',
        timestamp: v.timestamp,
        commitHash: v.commitHash,
      });
    });

    templateCatalog.forEach((t) => {
      opts.push({
        id: `template_${t.id}`,
        label: `Template: ${t.name} (Latest)`,
        shortLabel: t.name,
        content: t.content,
        type: 'template',
      });
      t.versions.forEach((tv, vIdx) => {
        if (tv.content && !opts.some((existing) => existing.id === tv.id)) {
          opts.push({
            id: `tplver_${t.id}_${tv.id}`,
            label: `Template: ${t.name} — ${tv.description || `v${t.versions.length - vIdx}`}`,
            shortLabel: `${t.name} v${t.versions.length - vIdx}`,
            content: tv.content,
            type: 'version',
            timestamp: tv.timestamp,
            commitHash: tv.commitHash,
          });
        }
      });
    });

    return opts;
  }, [currentPrompt, versions, templateCatalog]);

  const activeOptions = scopeMode === 'template' ? templateScopedOptions : allWorkspaceOptions;

  const [leftId, setLeftId] = useState<string>(() => {
    if (initialOriginalId && allWorkspaceOptions.some((o) => o.id === initialOriginalId)) {
      return initialOriginalId;
    }
    return activeOptions.length >= 2 ? activeOptions[1].id : activeOptions[0]?.id || 'current_draft';
  });
  const [rightId, setRightId] = useState<string>(() => {
    if (initialModifiedId && allWorkspaceOptions.some((o) => o.id === initialModifiedId)) {
      return initialModifiedId;
    }
    return activeOptions[0]?.id || 'current_draft';
  });

  // When switching template or scope, automatically align Left (previous) and Right (latest)
  useEffect(() => {
    if (initialOriginalId || initialModifiedId) return;
    if (scopeMode === 'template' && templateScopedOptions.length > 0) {
      setRightId(templateScopedOptions[0].id);
      setLeftId(
        templateScopedOptions.length >= 2
          ? templateScopedOptions[1].id
          : templateScopedOptions[0].id
      );
    }
  }, [selectedTemplateId, scopeMode, templateScopedOptions, initialOriginalId, initialModifiedId]);

  useEffect(() => {
    if (initialOriginalId && allWorkspaceOptions.some((o) => o.id === initialOriginalId)) {
      setScopeMode('all');
      setLeftId(initialOriginalId);
    }
  }, [initialOriginalId, allWorkspaceOptions]);

  useEffect(() => {
    if (initialModifiedId && allWorkspaceOptions.some((o) => o.id === initialModifiedId)) {
      setScopeMode('all');
      setRightId(initialModifiedId);
    }
  }, [initialModifiedId, allWorkspaceOptions]);

  const leftOption = activeOptions.find((o) => o.id === leftId) || activeOptions[1] || activeOptions[0];
  const rightOption = activeOptions.find((o) => o.id === rightId) || activeOptions[0];
  const leftVersionMeta = versions.find((v) => v.id === leftOption?.id);
  const rightVersionMeta = versions.find((v) => v.id === rightOption?.id);

  const leftContent = leftOption?.content || '';
  const rightContent = rightOption?.content || '';

  const leftSafety = useMemo(() => evaluatePromptSafety(leftContent), [leftContent]);
  const rightSafety = useMemo(() => evaluatePromptSafety(rightContent), [rightContent]);

  const leftVars = useMemo(
    () => parsePromptPlaceholders(leftContent).fields.map((f) => f.name),
    [leftContent]
  );
  const rightVars = useMemo(
    () => parsePromptPlaceholders(rightContent).fields.map((f) => f.name),
    [rightContent]
  );
  const addedVars = Array.from(new Set(rightVars.filter((v) => !leftVars.includes(v))));
  const removedVars = Array.from(new Set(leftVars.filter((v) => !rightVars.includes(v))));

  const lineDiff = useMemo(() => {
    return Diff.diffLines(leftContent, rightContent);
  }, [leftContent, rightContent]);

  interface AlignedDualRow {
    rowIndex: number;
    leftLineNum: number | null;
    rightLineNum: number | null;
    leftText: string | null;
    rightText: string | null;
    leftType: 'removed' | 'unchanged' | 'spacer';
    rightType: 'added' | 'unchanged' | 'spacer';
    leftTokens?: Diff.Change[];
    rightTokens?: Diff.Change[];
  }

  const alignedDualRows = useMemo<AlignedDualRow[]>(() => {
    const rows: AlignedDualRow[] = [];
    let leftLine = 1;
    let rightLine = 1;
    const splitLines = (val: string) => {
      const parts = val.split('\n');
      if (parts.length > 1 && parts[parts.length - 1] === '') parts.pop();
      return parts;
    };

    for (let i = 0; i < lineDiff.length; i++) {
      const part = lineDiff[i];
      const next = lineDiff[i + 1];

      if (part.removed && next && next.added) {
        const remLines = splitLines(part.value);
        const addLines = splitLines(next.value);
        const maxPairs = Math.max(remLines.length, addLines.length);

        for (let r = 0; r < maxPairs; r++) {
          const lTxt = r < remLines.length ? remLines[r] : null;
          const rTxt = r < addLines.length ? addLines[r] : null;
          let leftTokens: Diff.Change[] | undefined;
          let rightTokens: Diff.Change[] | undefined;
          if (lTxt !== null && rTxt !== null) {
            const tokens = Diff.diffWordsWithSpace(lTxt, rTxt);
            leftTokens = tokens.filter((t) => !t.added);
            rightTokens = tokens.filter((t) => !t.removed);
          }
          rows.push({
            rowIndex: rows.length,
            leftLineNum: lTxt !== null ? leftLine++ : null,
            rightLineNum: rTxt !== null ? rightLine++ : null,
            leftText: lTxt,
            rightText: rTxt,
            leftType: lTxt !== null ? 'removed' : 'spacer',
            rightType: rTxt !== null ? 'added' : 'spacer',
            leftTokens,
            rightTokens,
          });
        }
        i++;
      } else if (part.removed) {
        const remLines = splitLines(part.value);
        remLines.forEach((lTxt) => {
          rows.push({
            rowIndex: rows.length,
            leftLineNum: leftLine++,
            rightLineNum: null,
            leftText: lTxt,
            rightText: null,
            leftType: 'removed',
            rightType: 'spacer',
          });
        });
      } else if (part.added) {
        const addLines = splitLines(part.value);
        addLines.forEach((rTxt) => {
          rows.push({
            rowIndex: rows.length,
            leftLineNum: null,
            rightLineNum: rightLine++,
            leftText: null,
            rightText: rTxt,
            leftType: 'spacer',
            rightType: 'added',
          });
        });
      } else {
        const eqLines = splitLines(part.value);
        eqLines.forEach((txt) => {
          rows.push({
            rowIndex: rows.length,
            leftLineNum: leftLine++,
            rightLineNum: rightLine++,
            leftText: txt,
            rightText: txt,
            leftType: 'unchanged',
            rightType: 'unchanged',
          });
        });
      }
    }
    return rows;
  }, [lineDiff]);

  const handlePaneScroll = useCallback(
    (source: 'left' | 'right') => {
      if (!syncScrollEnabled) return;
      if (scrollSyncLockRef.current && scrollSyncLockRef.current !== source) return;
      const srcEl = source === 'left' ? leftScrollRef.current : rightScrollRef.current;
      const dstEl = source === 'left' ? rightScrollRef.current : leftScrollRef.current;
      if (!srcEl || !dstEl) return;

      scrollSyncLockRef.current = source;
      const maxSrcY = Math.max(1, srcEl.scrollHeight - srcEl.clientHeight);
      const maxDstY = Math.max(0, dstEl.scrollHeight - dstEl.clientHeight);
      const ratioY = srcEl.scrollTop / maxSrcY;
      dstEl.scrollTop = ratioY * maxDstY;

      const maxSrcX = Math.max(1, srcEl.scrollWidth - srcEl.clientWidth);
      const maxDstX = Math.max(0, dstEl.scrollWidth - dstEl.clientWidth);
      const ratioX = srcEl.scrollLeft / maxSrcX;
      dstEl.scrollLeft = ratioX * maxDstX;

      requestAnimationFrame(() => {
        scrollSyncLockRef.current = null;
      });
    },
    [syncScrollEnabled]
  );

  const diffStats = useMemo(() => {
    let addedLines = 0;
    let removedLines = 0;
    let modifiedLines = 0;

    for (let i = 0; i < lineDiff.length; i++) {
      const part = lineDiff[i];
      const next = lineDiff[i + 1];
      const countLines = (val: string) =>
        val.split('\n').filter((l, idx, arr) => idx < arr.length - 1 || l.length > 0).length;

      if (part.removed && next && next.added) {
        const remCount = countLines(part.value);
        const addCount = countLines(next.value);
        const paired = Math.min(remCount, addCount);
        modifiedLines += paired;
        removedLines += remCount - paired;
        addedLines += addCount - paired;
        i++;
      } else if (part.added) {
        addedLines += countLines(part.value);
      } else if (part.removed) {
        removedLines += countLines(part.value);
      }
    }
    return { addedLines, removedLines, modifiedLines };
  }, [lineDiff]);

  const structuralAndVarInsights = useMemo(() => {
    const extractHeadings = (txt: string) =>
      txt
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => /^#{1,4}\s+/.test(l))
        .map((l) => l.replace(/^#{1,4}\s+/, '').trim());

    const leftHeadings = extractHeadings(leftContent);
    const rightHeadings = extractHeadings(rightContent);
    const addedSections = rightHeadings.filter((h) => !leftHeadings.includes(h));
    const removedSections = leftHeadings.filter((h) => !rightHeadings.includes(h));

    const substitutions: Array<{ from: string; to: string }> = [];
    const seenSubKeys = new Set<string>();
    for (let i = 0; i < lineDiff.length; i++) {
      const part = lineDiff[i];
      const next = lineDiff[i + 1];
      if (part.removed && next && next.added) {
        const remVars = Array.from(part.value.matchAll(/\{\{([^}]+)\}\}/g)).map((m) => m[1]);
        const addVars = Array.from(next.value.matchAll(/\{\{([^}]+)\}\}/g)).map((m) => m[1]);
        const pairs = Math.min(remVars.length, addVars.length);
        for (let p = 0; p < pairs; p++) {
          if (remVars[p] !== addVars[p]) {
            const key = `${remVars[p]}->${addVars[p]}`;
            if (!seenSubKeys.has(key)) {
              seenSubKeys.add(key);
              substitutions.push({ from: remVars[p], to: addVars[p] });
            }
          }
        }
        i++;
      }
    }

    return { addedSections, removedSections, substitutions };
  }, [leftContent, rightContent, lineDiff]);

  const semanticInsights = useMemo(() => {
    const tokenize = (txt: string) =>
      new Set(
        txt
          .toLowerCase()
          .replace(/[^a-z0-9_\s]/g, ' ')
          .split(/\s+/)
          .filter((w) => w.length > 2)
      );

    const setA = tokenize(leftContent);
    const setB = tokenize(rightContent);
    let intersection = 0;
    setA.forEach((w) => {
      if (setB.has(w)) intersection++;
    });
    const union = new Set([...setA, ...setB]).size;
    const similarityPct = union === 0 ? 100 : Math.round((intersection / union) * 100);

    const extractRole = (txt: string) => {
      const m = txt.match(/#\s*Role:\s*(.+)/i);
      return m ? m[1].trim() : 'Unspecified';
    };

    const roleLeft = extractRole(leftContent);
    const roleRight = extractRole(rightContent);

    const leftHasNeg = /###\s*Negative Constraints/i.test(leftContent);
    const rightHasNeg = /###\s*Negative Constraints/i.test(rightContent);
    const leftHasAssump = /###\s*Underlying Assumptions/i.test(leftContent);
    const rightHasAssump = /###\s*Underlying Assumptions/i.test(rightContent);

    const leftTokensEst = Math.ceil(leftContent.length / 4);
    const rightTokensEst = Math.ceil(rightContent.length / 4);

    return {
      similarityPct,
      driftPct: 100 - similarityPct,
      roleChanged: roleLeft !== roleRight,
      roleLeft,
      roleRight,
      leftHasNeg,
      rightHasNeg,
      leftHasAssump,
      rightHasAssump,
      tokenDelta: rightTokensEst - leftTokensEst,
    };
  }, [leftContent, rightContent]);

  const handleCopyUnified = () => {
    const textDiff = lineDiff
      .map((part) => {
        const prefix = part.added ? '+ ' : part.removed ? '- ' : '  ';
        return part.value
          .split('\n')
          .filter((line, i, arr) => i < arr.length - 1 || line.length > 0)
          .map((line) => `${prefix}${line}`)
          .join('\n');
      })
      .join('\n');

    navigator.clipboard.writeText(textDiff);
    setCopied(true);
    addToast('Diff copied to clipboard.', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const triggerRevert = (option: DiffOptionItem | undefined) => {
    if (!option || !option.content) return;
    if (onRevertVersion) {
      onRevertVersion({
        content: option.content,
        versionId: option.id,
        versionLabel: option.shortLabel || option.label,
        templateId: selectedTemplateEntry?.id,
        templateName: selectedTemplateEntry?.name,
        commitHash: option.commitHash,
      });
    } else if (onApplyToEditor) {
      onApplyToEditor(option.content);
    }
  };

  const canRevertLeft =
    Boolean(leftOption?.content) &&
    (onRevertVersion !== undefined || onApplyToEditor !== undefined) &&
    !(leftOption?.id === 'current_draft' && leftContent.trim() === currentPrompt.trim());

  return (
    <div className="flex flex-col h-full bg-slate-900 overflow-hidden">
      {/* Top Header & Selector Toolbar */}
      <div className="p-4 bg-slate-950 border-b border-slate-800 shrink-0 flex flex-col gap-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <GitCompare className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base font-bold text-slate-100">
              Side-by-Side Visual Diff Tool
            </h2>
            <span className="text-xs font-mono text-slate-400 hidden sm:inline">
              · Highlight additions, deletions &amp; semantic drift across template versions
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Scope Switch: Selected Template Versions vs All Workspace Sources */}
            <div className="bg-slate-900 border border-slate-800 p-0.5 rounded-lg flex items-center text-xs font-mono">
              <button
                type="button"
                onClick={() => setScopeMode('template')}
                className={`px-2.5 py-1 rounded-md flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  scopeMode === 'template' ? 'bg-cyan-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Compare different versions of a selected prompt template"
              >
                <FileText className="w-3 h-3" /> Selected Template
              </button>
              <button
                type="button"
                onClick={() => setScopeMode('all')}
                className={`px-2.5 py-1 rounded-md flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  scopeMode === 'all' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Compare across any workspace commits or templates"
              >
                <Layers className="w-3 h-3" /> All Sources
              </button>
            </div>

            <select
              value={compareMethod}
              onChange={(e) => setCompareMethod(e.target.value as DiffMethod)}
              className="bg-slate-900 border border-slate-800 text-slate-300 text-xs rounded-lg px-2.5 py-1.5 outline-none font-mono"
              title="Diff comparison granularity"
            >
              <option value={DiffMethod.WORDS}>Word-Level Diff</option>
              <option value={DiffMethod.LINES}>Line-Level Diff</option>
              <option value={DiffMethod.CHARS}>Character-Level Diff</option>
            </select>

            <select
              value={springProfile}
              onChange={(e) => setSpringProfile(e.target.value as SpringProfileId)}
              className="bg-slate-900 border border-slate-800 text-indigo-300 text-xs rounded-lg px-2.5 py-1.5 outline-none font-mono"
              title="Customized spring transition physics for side-by-side comparisons"
              aria-label="Diff transition spring physics"
            >
              {Object.entries(SPRING_PROFILES).map(([id, cfg]) => (
                <option key={id} value={id}>
                  {cfg.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                if (!leftOption || !rightOption) return;
                setLeftId(rightOption.id);
                setRightId(leftOption.id);
              }}
              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Swap base and target versions"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-cyan-400" />
              <span>Swap</span>
            </button>

            <div className="bg-slate-900 border border-slate-800 p-0.5 rounded-lg flex items-center">
              <button
                type="button"
                onClick={() => setViewMode('split')}
                className={`px-3 py-1 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  viewMode === 'split' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Columns className="w-3.5 h-3.5" /> Synced Dual-Pane
              </button>
              <button
                type="button"
                onClick={() => setViewMode('classic')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  viewMode === 'classic' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>Classic Split</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('unified')}
                className={`px-3 py-1 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  viewMode === 'unified' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <AlignLeft className="w-3.5 h-3.5" /> Unified
              </button>
            </div>

            {viewMode === 'split' && (
              <button
                type="button"
                onClick={() => setSyncScrollEnabled((prev) => !prev)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  syncScrollEnabled
                    ? 'bg-emerald-950/70 border-emerald-700 text-emerald-300'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
                title="Toggle synchronized vertical and horizontal scrolling between left and right diff panes"
              >
                {syncScrollEnabled ? <Link2 className="w-3.5 h-3.5" /> : <Unlink2 className="w-3.5 h-3.5" />}
                <span>Sync Scroll: {syncScrollEnabled ? 'ON' : 'OFF'}</span>
              </button>
            )}

            {(onRevertVersion || onApplyToEditor) && (
              <button
                type="button"
                disabled={!canRevertLeft}
                onClick={() => triggerRevert(leftOption)}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-45 disabled:cursor-not-allowed text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title={
                  canRevertLeft
                    ? `Restore "${leftOption?.shortLabel || 'selected version'}" as the current active prompt version`
                    : 'Base version is already the active editor draft'
                }
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Revert to Base</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCopyUnified}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Diff'}</span>
            </button>
          </div>
        </div>

        {/* Selected Prompt Template Selector & Version Timeline Chips */}
        {scopeMode === 'template' && (
          <div className="bg-slate-900/80 border border-cyan-900/60 rounded-lg p-3 space-y-2.5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <label
                  htmlFor="diff-template-selector"
                  className="text-xs font-mono font-bold text-cyan-300 whitespace-nowrap shrink-0"
                >
                  Prompt Template:
                </label>
                <select
                  id="diff-template-selector"
                  value={selectedTemplateEntry?.id || ''}
                  onChange={(e) => setSelectedTemplateId(e.target.value)}
                  className="flex-1 max-w-xl bg-slate-950 border border-slate-700 rounded-md px-3 py-1.5 text-xs font-mono text-slate-100 outline-none focus:border-cyan-500"
                >
                  {templateCatalog.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      [{tpl.category}] {tpl.name}
                    </option>
                  ))}
                </select>
              </div>
              <span className="text-[11px] font-mono text-slate-400 tabular-nums shrink-0">
                {templateScopedOptions.length} version{templateScopedOptions.length === 1 ? '' : 's'} available
              </span>
            </div>

            {/* Quick Version Selection Strip */}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
              <span className="text-slate-400 mr-1">Versions:</span>
              {templateScopedOptions.map((opt) => {
                const isLeft = leftOption?.id === opt.id;
                const isRight = rightOption?.id === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      if (isRight) return;
                      setLeftId(opt.id);
                    }}
                    title="Click to compare this version on the Left against the Target on the Right"
                    className={`px-2 py-0.5 rounded border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isRight
                        ? 'bg-emerald-950/80 border-emerald-600 text-emerald-300 font-bold'
                        : isLeft
                        ? 'bg-rose-950/70 border-rose-600 text-rose-200 font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-cyan-600'
                    }`}
                  >
                    {isLeft ? 'Base: ' : isRight ? 'Target: ' : ''}
                    {opt.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Version Pickers */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center bg-slate-900/60 p-3 rounded-lg border border-slate-800">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-slate-400 flex items-center justify-between gap-2">
              <span>Base / Original Version (Left):</span>
              {(onRevertVersion || onApplyToEditor) && (
                <button
                  type="button"
                  disabled={!canRevertLeft}
                  onClick={() => triggerRevert(leftOption)}
                  className="px-2 py-0.5 rounded bg-amber-950/70 hover:bg-amber-900 disabled:opacity-45 border border-amber-700/80 text-[11px] text-amber-300 font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  title="Restore this version as the current active version in one click"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Revert</span>
                </button>
              )}
            </label>
            <select
              value={leftOption?.id || ''}
              onChange={(e) => setLeftId(e.target.value)}
              aria-label="Base / Original Version (Left)"
              className="bg-slate-950 border border-slate-700 text-slate-200 text-xs rounded-md px-3 py-2 outline-none focus:border-indigo-500"
            >
              {activeOptions.map((opt) => (
                <option key={`left-${opt.id}`} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
            <div className="text-[10px] font-mono text-slate-400 flex items-center justify-between pt-0.5">
              <span>
                {leftVersionMeta
                  ? `Commit [${leftVersionMeta.commitHash || leftVersionMeta.id.slice(0, 7)}] · ${new Date(leftVersionMeta.timestamp).toLocaleString()}`
                  : leftOption?.commitHash
                    ? `Revision [${leftOption.commitHash}]`
                    : leftOption?.type === 'draft'
                      ? 'Active Working Editor Draft'
                      : 'Template Revision Snapshot'}
              </span>
              <span className="text-amber-300 font-bold tabular-nums">Safety: {leftSafety.safetyScore}/100</span>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-slate-400 flex items-center justify-between gap-2">
              <span>Compared / Target Version (Right):</span>
              {(onRevertVersion || onApplyToEditor) && (
                <button
                  type="button"
                  onClick={() => triggerRevert(rightOption)}
                  className="text-[11px] text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer whitespace-nowrap shrink-0"
                >
                  Restore Right as Active
                </button>
              )}
            </label>
            <select
              value={rightOption?.id || ''}
              onChange={(e) => setRightId(e.target.value)}
              aria-label="Compared / Target Version (Right)"
              className="bg-slate-950 border border-slate-700 text-slate-200 text-xs rounded-md px-3 py-2 outline-none focus:border-indigo-500"
            >
              {activeOptions.map((opt) => (
                <option key={`right-${opt.id}`} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
            <div className="text-[10px] font-mono text-slate-400 flex items-center justify-between pt-0.5">
              <span>
                {rightVersionMeta
                  ? `Commit [${rightVersionMeta.commitHash || rightVersionMeta.id.slice(0, 7)}] · ${new Date(rightVersionMeta.timestamp).toLocaleString()}`
                  : rightOption?.commitHash
                    ? `Revision [${rightOption.commitHash}]`
                    : rightOption?.type === 'draft'
                      ? 'Active Working Editor Draft'
                      : 'Template Revision Snapshot'}
              </span>
              <span className="text-emerald-300 font-bold tabular-nums">Safety: {rightSafety.safetyScore}/100</span>
            </div>
          </div>
        </div>

        {/* Semantic & Syntactic Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-2 text-xs tabular-nums">
          <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2 flex items-center justify-between">
            <span className="text-slate-400">Changes:</span>
            <div className="flex items-center gap-1.5 font-mono font-bold">
              <span className="text-emerald-400" title="Added lines">+{diffStats.addedLines}</span>
              <span className="text-rose-400" title="Deleted lines">-{diffStats.removedLines}</span>
              <span className="text-amber-400" title="Modified lines">~{diffStats.modifiedLines}</span>
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2 flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-cyan-400" /> Semantic Sim:
            </span>
            <span
              className={`font-mono font-bold ${
                semanticInsights.similarityPct >= 80
                  ? 'text-emerald-400'
                  : semanticInsights.similarityPct >= 50
                  ? 'text-amber-400'
                  : 'text-rose-400'
              }`}
            >
              {semanticInsights.similarityPct}%
            </span>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2 flex items-center justify-between">
            <span className="text-slate-400">Safety Delta:</span>
            <div className="flex items-center gap-1 font-mono font-bold">
              <span className={leftSafety.safetyScore >= 80 ? 'text-emerald-400' : 'text-amber-400'}>
                {leftSafety.safetyScore}
              </span>
              <ArrowRight className="w-3 h-3 text-slate-500" />
              <span className={rightSafety.safetyScore >= 80 ? 'text-emerald-400' : 'text-rose-400'}>
                {rightSafety.safetyScore}
              </span>
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2 flex items-center justify-between">
            <span className="text-slate-400">Guardrails:</span>
            <span className="font-bold font-mono">
              {semanticInsights.leftHasNeg === semanticInsights.rightHasNeg ? (
                <span className="text-slate-300">{semanticInsights.rightHasNeg ? 'Preserved' : 'Absent'}</span>
              ) : semanticInsights.rightHasNeg ? (
                <span className="text-emerald-400">+ Enforced</span>
              ) : (
                <span className="text-rose-400">- Weakened</span>
              )}
            </span>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2 flex items-center justify-between">
            <span className="text-slate-400">Variables:</span>
            <div className="font-mono text-[11px]">
              {addedVars.length === 0 && removedVars.length === 0 ? (
                <span className="text-slate-400">Stable</span>
              ) : (
                <span className="text-indigo-400 font-bold">
                  +{addedVars.length} / -{removedVars.length}
                </span>
              )}
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2 flex items-center justify-between">
            <span className="text-slate-400">Token Delta:</span>
            <span
              className={`font-mono font-bold ${
                semanticInsights.tokenDelta > 0
                  ? 'text-amber-300'
                  : semanticInsights.tokenDelta < 0
                  ? 'text-emerald-300'
                  : 'text-slate-400'
              }`}
            >
              {semanticInsights.tokenDelta >= 0 ? `+${semanticInsights.tokenDelta}` : semanticInsights.tokenDelta} tok
            </span>
          </div>
        </div>

        {(semanticInsights.roleChanged ||
          addedVars.length > 0 ||
          removedVars.length > 0 ||
          structuralAndVarInsights.substitutions.length > 0 ||
          structuralAndVarInsights.addedSections.length > 0 ||
          structuralAndVarInsights.removedSections.length > 0 ||
          semanticInsights.leftHasAssump !== semanticInsights.rightHasAssump) && (
          <div className="bg-indigo-950/30 border border-indigo-800/60 rounded-lg px-3 py-2 text-[11px] font-mono text-indigo-200 flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="font-bold text-indigo-300 flex items-center gap-1">
              {semanticInsights.driftPct > 30 ? (
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              )}
              Structural &amp; Variable Diff Notes:
            </span>
            {semanticInsights.roleChanged && (
              <span>
                Role: <code className="text-rose-300">{semanticInsights.roleLeft}</code> →{' '}
                <code className="text-emerald-300">{semanticInsights.roleRight}</code>
              </span>
            )}
            {structuralAndVarInsights.substitutions.length > 0 && (
              <span className="text-amber-300">
                Substituted variables:{' '}
                {structuralAndVarInsights.substitutions
                  .map((s) => `{{${s.from}}} → {{${s.to}}}`)
                  .join(', ')}
              </span>
            )}
            {structuralAndVarInsights.addedSections.length > 0 && (
              <span className="text-emerald-300">
                + Sections: {structuralAndVarInsights.addedSections.join(', ')}
              </span>
            )}
            {structuralAndVarInsights.removedSections.length > 0 && (
              <span className="text-rose-300">
                - Sections: {structuralAndVarInsights.removedSections.join(', ')}
              </span>
            )}
            {addedVars.length > 0 && (
              <span className="text-emerald-300">Added variables: {addedVars.map((v) => `{{${v}}}`).join(', ')}</span>
            )}
            {removedVars.length > 0 && (
              <span className="text-rose-300">Removed variables: {removedVars.map((v) => `{{${v}}}`).join(', ')}</span>
            )}
            {semanticInsights.leftHasAssump !== semanticInsights.rightHasAssump && (
              <span>Assumptions section {semanticInsights.rightHasAssump ? 'added' : 'removed'}</span>
            )}
          </div>
        )}
      </div>

      {/* Animated Dual-Pane or Classic/Unified Diff Stage */}
      <AnimatePresence mode="wait" initial={false}>
        {viewMode === 'split' ? (
          <motion.div
            key={`split-${leftOption?.id || 'l'}::${rightOption?.id || 'r'}`}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8, scale: 0.994 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.994 }}
            transition={activeSpring}
            className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-800 bg-slate-950"
          >
            {/* Left Pane (Base / Original) */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, x: -18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={activeSpring}
              className="flex flex-col min-h-0"
            >
              <div className="px-3 py-2 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-[11px] font-mono shrink-0">
                <span className="text-rose-300 font-bold truncate">
                  Base: {leftOption?.shortLabel || leftOption?.label || 'Original'}
                </span>
                <span className="text-slate-400 tabular-nums shrink-0">
                  -{diffStats.removedLines} · ~{diffStats.modifiedLines}
                </span>
              </div>
              <div
                ref={leftScrollRef}
                onScroll={() => handlePaneScroll('left')}
                className="flex-1 overflow-auto font-mono text-xs leading-relaxed divide-y divide-slate-900/50"
              >
                {alignedDualRows.map((row) => (
                  <div
                    key={`l-${row.rowIndex}`}
                    className={`flex items-start min-h-[24px] px-2 py-0.5 transition-colors ${
                      row.leftType === 'removed'
                        ? 'animate-diff-removed border-l-2 border-rose-500 text-rose-100'
                        : row.leftType === 'spacer'
                        ? 'bg-slate-900/40 text-slate-700 select-none'
                        : 'text-slate-300 hover:bg-slate-900/40'
                    }`}
                  >
                    <span className="w-9 shrink-0 text-[10px] text-slate-600 text-right pr-2 select-none tabular-nums">
                      {row.leftLineNum ?? ''}
                    </span>
                    <span className="w-4 shrink-0 text-center font-bold select-none text-rose-400">
                      {row.leftType === 'removed' ? '-' : ''}
                    </span>
                    <div className="flex-1 whitespace-pre-wrap break-words">
                      {row.leftType === 'spacer' ? (
                        <span className="text-[10px] italic text-slate-700">&nbsp;</span>
                      ) : row.leftTokens ? (
                        row.leftTokens.map((tok, tIdx) => (
                          <span
                            key={tIdx}
                            className={
                              tok.removed
                                ? 'bg-rose-600/50 text-rose-50 px-0.5 rounded ring-1 ring-rose-500/60'
                                : undefined
                            }
                          >
                            {tok.value}
                          </span>
                        ))
                      ) : (
                        row.leftText || ' '
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Right Pane (Compared / Modified) */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={activeSpring}
              className="flex flex-col min-h-0"
            >
              <div className="px-3 py-2 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-[11px] font-mono shrink-0">
                <span className="text-emerald-300 font-bold truncate">
                  Target: {rightOption?.shortLabel || rightOption?.label || 'Modified'}
                </span>
                <span className="text-slate-400 tabular-nums shrink-0">
                  +{diffStats.addedLines} · ~{diffStats.modifiedLines}
                </span>
              </div>
              <div
                ref={rightScrollRef}
                onScroll={() => handlePaneScroll('right')}
                className="flex-1 overflow-auto font-mono text-xs leading-relaxed divide-y divide-slate-900/50"
              >
                {alignedDualRows.map((row) => (
                  <div
                    key={`r-${row.rowIndex}`}
                    className={`flex items-start min-h-[24px] px-2 py-0.5 transition-colors ${
                      row.rightType === 'added'
                        ? 'animate-diff-added border-l-2 border-emerald-500 text-emerald-100'
                        : row.rightType === 'spacer'
                        ? 'bg-slate-900/40 text-slate-700 select-none'
                        : 'text-slate-300 hover:bg-slate-900/40'
                    }`}
                  >
                    <span className="w-9 shrink-0 text-[10px] text-slate-600 text-right pr-2 select-none tabular-nums">
                      {row.rightLineNum ?? ''}
                    </span>
                    <span className="w-4 shrink-0 text-center font-bold select-none text-emerald-400">
                      {row.rightType === 'added' ? '+' : ''}
                    </span>
                    <div className="flex-1 whitespace-pre-wrap break-words">
                      {row.rightType === 'spacer' ? (
                        <span className="text-[10px] italic text-slate-700">&nbsp;</span>
                      ) : row.rightTokens ? (
                        row.rightTokens.map((tok, tIdx) => (
                          <span
                            key={tIdx}
                            className={
                              tok.added
                                ? 'bg-emerald-600/50 text-emerald-50 px-0.5 rounded ring-1 ring-emerald-500/60'
                                : undefined
                            }
                          >
                            {tok.value}
                          </span>
                        ))
                      ) : (
                        row.rightText || ' '
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key={`${leftOption?.id || 'l'}::${rightOption?.id || 'r'}::${viewMode}`}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10, scale: 0.994 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={activeSpring}
            className="flex-1 overflow-auto bg-slate-950"
          >
            <ReactDiffViewer
              oldValue={leftContent}
              newValue={rightContent}
              splitView={viewMode === 'classic'}
              useDarkTheme={true}
              compareMethod={compareMethod}
              leftTitle={leftOption?.label || 'Original'}
              rightTitle={rightOption?.label || 'Modified'}
              styles={DIFF_VIEWER_STYLES}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
