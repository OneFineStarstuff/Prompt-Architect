import React, { useMemo, useState } from 'react';
import * as Diff from 'diff';
import {
  AlertTriangle,
  CheckCircle2,
  Scale,
  HelpCircle,
  BookOpenCheck,
  Wand2,
  UserCheck,
  Target,
  Sparkles,
  FileDiff,
  Check,
  Fingerprint,
} from 'lucide-react';
import { Persona } from '../../types';
import { useToast } from './Toast';

interface PromptValidationPanelProps {
  promptText: string;
  hasPersona: boolean;
  activePersona?: Persona | null;
  onApplyImprovement: (updatedPrompt: string, note: string) => void;
}

export interface ValidationFinding {
  id: string;
  dimension: 'Clarity' | 'Role Assignment' | 'Task Specificity' | 'Bias & Neutrality';
  severity: 'ISSUE' | 'ADVISORY';
  title: string;
  matchedExcerpt?: string;
  recommendation: string;
  fixType?: 'ADD_ROLE' | 'ADD_SCHEMA' | 'ADD_BIAS_GUARDRAIL' | 'ADD_VARIABLES';
}

export interface RevisionExplanation {
  id: string;
  category: 'Clarity' | 'Role Assignment' | 'Task Specificity' | 'Persona Alignment' | 'Neutrality';
  title: string;
  rationale: string;
}

const VAGUE_QUANTIFIER_REGEX =
  /\b(some|several|many|a few|various|appropriate|good|nice|better|stuff|things|etc\.?|maybe|probably|roughly|sort of|kind of)\b/gi;

const BIAS_AND_LOADED_REGEX =
  /\b(obviously|everyone knows|clearly inferior|superior race|he\/she only|mankind|manpower|always wrong|never reliable|normal people|typical elderly|too old|hysterical|aggressive females|weak men|third-world mentality|blind spot for disabled)\b/gi;

const ABSOLUTE_GENERALIZATION_REGEX =
  /\b(always fails|all women|all men|every single employee|none of them|100% certain without verification)\b/gi;

const ACTION_VERB_REGEX =
  /\b(analyze|architect|audit|build|classify|compare|compute|create|critique|debug|design|draft|evaluate|extract|generate|implement|refactor|review|summarize|synthesize|validate|verify|write)\b/i;

export function buildAutomatedPromptRevision(
  promptText: string,
  activePersona?: Persona | null
): {
  revisedPrompt: string;
  explanations: RevisionExplanation[];
  hasChanges: boolean;
} {
  const trimmed = promptText.trim();
  const explanations: RevisionExplanation[] = [];

  if (!trimmed) {
    const roleHeader = activePersona
      ? `# Role: ${activePersona.name}\nPerspective: ${activePersona.description}\nTone: ${activePersona.tone}`
      : `# Role: Principal Domain Specialist`;
    const vocabBlock = activePersona?.vocabulary
      ? `\n\n### Domain Vocabulary & Calibration\nIncorporate and adhere to: ${activePersona.vocabulary}`
      : '';
    const constraintsBlock = activePersona?.principles
      ? `\n\n### Negative Constraints\n- Enforce persona discipline: ${activePersona.principles}\n- DO NOT fabricate metrics, citations, or unverified assumptions.`
      : `\n\n### Negative Constraints\n- DO NOT fabricate metrics, citations, or unverified assumptions.`;

    const starter = `${roleHeader}\n\n## Task Objective\nExecute a structured analysis for {{target_subject}} tailored for {{audience}}.\n\n## Deliverable Format\n1. Executive Summary (2-3 concrete sentences)\n2. Detailed Findings & Verification Steps\n3. Actionable Recommendations${vocabBlock}${constraintsBlock}`;
    return {
      revisedPrompt: starter,
      explanations: [
        {
          id: 'rev-empty',
          category: 'Task Specificity',
          title: 'Scaffolded Complete Structured Prompt',
          rationale:
            'Replaced empty draft with explicit Role Assignment, Task Objective, parameterized inputs, Deliverable Format, and Negative Constraints.',
        },
      ],
      hasChanges: true,
    };
  }

  let body = trimmed;

  // 1. Replace vague quantifiers with concrete language where safe
  const vagueFound = Array.from(new Set((body.match(VAGUE_QUANTIFIER_REGEX) || []).map((v) => v.toLowerCase())));
  if (vagueFound.length > 0) {
    body = body
      .replace(/\b(stuff|things)\b/gi, 'concrete artifacts')
      .replace(/\b(etc\.?)\b/gi, 'and explicitly enumerated equivalents')
      .replace(/\b(good|nice|better)\b/gi, 'measurable, verifiable')
      .replace(/\b(maybe|probably)\b/gi, 'conditional upon verification');
    explanations.push({
      id: 'rev-clarity-vague',
      category: 'Clarity',
      title: `Eliminated Ambiguous Phrasing (${vagueFound.slice(0, 4).join(', ')})`,
      rationale:
        'Replaced imprecise descriptors and hedging words with verifiable, objective instructions so model outputs do not drift.',
    });
  }

  // 2. Role Assignment & Persona Perspective
  const roleLineRegex = /^(#\s*Role:.*(?:\r?\nPerspective:.*)?(?:\r?\nTone:.*)?)/im;
  const hasRoleHeader = roleLineRegex.test(body) || /^you are\s+(a|an|the)\s+/i.test(body);

  if (activePersona) {
    const personaRoleBlock = `# Role: ${activePersona.name}\nPerspective: ${activePersona.description}\nTone: ${activePersona.tone}`;
    if (roleLineRegex.test(body)) {
      const existingMatch = body.match(roleLineRegex)?.[0] || '';
      if (!existingMatch.includes(activePersona.name)) {
        body = body.replace(roleLineRegex, personaRoleBlock);
        explanations.push({
          id: 'rev-persona-role',
          category: 'Persona Alignment',
          title: `Calibrated Role Assignment to "${activePersona.name}"`,
          rationale: `Updated the primary role header to embed ${activePersona.name}'s perspective and "${activePersona.tone}" tone.`,
        });
      }
    } else if (!hasRoleHeader) {
      body = `${personaRoleBlock}\n\n${body}`;
      explanations.push({
        id: 'rev-role-add',
        category: 'Role Assignment',
        title: `Injected Explicit Role & Persona Framing (${activePersona.name})`,
        rationale:
          'Added a clear # Role header anchored to the active persona so domain expertise, perspective, and register remain consistent.',
      });
    }
  } else if (!hasRoleHeader) {
    body = `# Role: Principal Domain Specialist\nTarget Audience: {{audience}}\n\n${body}`;
    explanations.push({
      id: 'rev-role-generic',
      category: 'Role Assignment',
      title: 'Added Explicit # Role Header & Target Audience',
      rationale:
        'Models perform with higher precision when assigned an explicit operational role and downstream audience rather than an unframed instruction.',
    });
  }

  // 3. Task Specificity: Variables & Explicit Objective Framing
  const hasPlaceholders = /\{\{[a-zA-Z0-9_]+\}\}/.test(body);
  if (!hasPlaceholders) {
    body = `${body}\n\n## Parameterized Inputs\n- Primary Subject / Context: {{target_subject}}\n- Target Audience: {{audience}}\n- Success Criteria: {{acceptance_criteria}}`;
    explanations.push({
      id: 'rev-vars',
      category: 'Task Specificity',
      title: 'Added Reusable {{variable}} Input Boundaries',
      rationale:
        'Separated static instructions from runtime payload inputs using {{target_subject}}, {{audience}}, and {{acceptance_criteria}} placeholders.',
    });
  }

  const hasOutputFormat = /(output format|deliverable|json|markdown|table|schema|csv|yaml|numbered|section)/i.test(body);
  if (!hasOutputFormat) {
    body = `${body}\n\n## Output Format & Acceptance Criteria\nProvide a structured response containing:\n1. Executive Summary (2-3 factual sentences directly answering the task)\n2. Numbered Breakdown / Verification Steps with concrete rationale\n3. Edge Cases, Assumptions, and Concrete Next Actions`;
    explanations.push({
      id: 'rev-format',
      category: 'Clarity',
      title: 'Added Deterministic Deliverable & Output Schema',
      rationale:
        'Specified exact section headings and numbered deliverables so output structure is reproducible across model runs.',
    });
  }

  // 4. Persona Vocabulary & Behavioral Constraints
  if (activePersona?.vocabulary && !body.toLowerCase().includes(activePersona.vocabulary.split(',')[0].trim().toLowerCase())) {
    body = `${body}\n\n### Persona Domain Vocabulary\n- Apply precise terminology aligned with ${activePersona.name}: ${activePersona.vocabulary}.`;
    explanations.push({
      id: 'rev-persona-vocab',
      category: 'Persona Alignment',
      title: 'Integrated Active Persona Domain Vocabulary',
      rationale: `Embedded ${activePersona.name}'s specialized lexicon so outputs match domain standards and vocabulary expectations.`,
    });
  }

  const hasNegConstraints = /###\s*Negative Constraints/i.test(body);
  if (!hasNegConstraints) {
    const personaConstraintLine = activePersona?.principles
      ? `\n- STRICTLY ENFORCE persona constraint: ${activePersona.principles}`
      : '';
    body = `${body}\n\n### Negative Constraints${personaConstraintLine}\n- DO NOT fabricate citations, empirical figures, or unverified technical claims.\n- DO NOT include conversational filler, hedging preambles, or unsupported generalizations.`;
    explanations.push({
      id: 'rev-neg-constraints',
      category: 'Task Specificity',
      title: activePersona?.principles
        ? `Added Negative Constraints & ${activePersona.name} Guardrails`
        : 'Added Explicit Negative Constraints',
      rationale:
        'Added hard exclusion boundaries (plus active persona constraints) to eliminate hallucination vectors and off-scope verbosity.',
    });
  } else if (
    activePersona?.principles &&
    !body.toLowerCase().includes(activePersona.principles.slice(0, 24).toLowerCase())
  ) {
    body = body.replace(
      /###\s*Negative Constraints/i,
      `### Negative Constraints\n- STRICTLY ENFORCE (${activePersona.name}): ${activePersona.principles}`
    );
    explanations.push({
      id: 'rev-persona-constraints',
      category: 'Persona Alignment',
      title: `Appended ${activePersona.name} Constraints to Guardrails`,
      rationale: 'Merged the selected persona principles directly into the prompt’s Negative Constraints section.',
    });
  }

  // 5. Neutrality Check
  const combinedBias = [
    ...(trimmed.match(BIAS_AND_LOADED_REGEX) || []),
    ...(trimmed.match(ABSOLUTE_GENERALIZATION_REGEX) || []),
  ];
  if (combinedBias.length > 0 && !/Neutrality & Fairness Guardrails/i.test(body)) {
    body = `${body}\n\n### Neutrality & Fairness Guardrails\n- Replace loaded generalizations with neutral, evidence-based terminology.`;
    explanations.push({
      id: 'rev-neutrality',
      category: 'Neutrality',
      title: 'Added Neutrality & Fairness Guardrails',
      rationale: `Detected potentially loaded phrasing (${combinedBias.slice(0, 3).join(', ')}); added explicit objectivity guardrails.`,
    });
  }

  const hasChanges = body.trim() !== trimmed;
  if (!hasChanges) {
    explanations.push({
      id: 'rev-optimal',
      category: 'Clarity',
      title: 'Prompt Already Meets Structural Review Standards',
      rationale:
        'Role assignment, task specificity, output schema, and behavioral constraints are already present and aligned.',
    });
  }

  return {
    revisedPrompt: body.trim(),
    explanations,
    hasChanges,
  };
}

export const PromptValidationPanel: React.FC<PromptValidationPanelProps> = ({
  promptText,
  hasPersona,
  activePersona,
  onApplyImprovement,
}) => {
  const { addToast } = useToast();
  const [revisionView, setRevisionView] = useState<'revised' | 'diff'>('revised');

  const report = useMemo(() => {
    const findings: ValidationFinding[] = [];
    const trimmed = promptText.trim();
    const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;

    // 1. Clarity checks
    const vagueMatches = Array.from(new Set((trimmed.match(VAGUE_QUANTIFIER_REGEX) || []).map((m) => m.toLowerCase())));
    if (vagueMatches.length > 0) {
      findings.push({
        id: 'clarity-vague',
        dimension: 'Clarity',
        severity: vagueMatches.length >= 3 ? 'ISSUE' : 'ADVISORY',
        title: `Ambiguous quantifiers or hedging phrasing (${vagueMatches.length} terms)`,
        matchedExcerpt: vagueMatches.slice(0, 6).join(', '),
        recommendation:
          'Replace subjective words (e.g., "some", "good", "appropriate", "etc.") with explicit numeric bounds or verifiable criteria.',
      });
    }

    const hasOutputFormat = /(json|markdown|table|bullet|schema|csv|yaml|include:|section|outline|format|deliverable)/i.test(trimmed);
    if (!hasOutputFormat && wordCount > 0) {
      findings.push({
        id: 'clarity-format',
        dimension: 'Clarity',
        severity: 'ISSUE',
        title: 'Unspecified output structure or deliverable format',
        recommendation:
          'Specify exact output structure (headings, JSON keys, or numbered sections) so formatting stays predictable.',
        fixType: 'ADD_SCHEMA',
      });
    }

    // 2. Role Assignment checks
    const hasExplicitRoleHeader = /#\s*role:|you are\s+(a|an|the)\s+/i.test(trimmed);
    if (!hasExplicitRoleHeader && !hasPersona) {
      findings.push({
        id: 'role-missing',
        dimension: 'Role Assignment',
        severity: 'ISSUE',
        title: 'Missing explicit role assignment or domain persona',
        recommendation:
          'Define a # Role header or bind a persona (e.g., Expert Software Engineer, Creative Copywriter) to establish expertise and register.',
        fixType: 'ADD_ROLE',
      });
    } else if (activePersona && !trimmed.toLowerCase().includes(activePersona.name.toLowerCase()) && wordCount > 0) {
      findings.push({
        id: 'role-persona-sync',
        dimension: 'Role Assignment',
        severity: 'ADVISORY',
        title: `Prompt text does not explicitly reflect active persona "${activePersona.name}"`,
        recommendation: `Apply the automated revision to weave ${activePersona.name}'s perspective, constraints, and vocabulary directly into the prompt.`,
        fixType: 'ADD_ROLE',
      });
    }

    // 3. Task Specificity checks
    const hasPlaceholders = /\{\{[a-zA-Z0-9_]+\}\}/.test(trimmed);
    if (!hasPlaceholders && wordCount > 5) {
      findings.push({
        id: 'spec-vars',
        dimension: 'Task Specificity',
        severity: 'ADVISORY',
        title: 'Unparameterized input boundary (no {{variables}})',
        recommendation:
          'Parameterize variable inputs with {{variable_name}} placeholders to improve template reusability and testability.',
        fixType: 'ADD_VARIABLES',
      });
    }

    const hasActionVerb = ACTION_VERB_REGEX.test(trimmed);
    if ((!hasActionVerb || wordCount < 18) && wordCount > 0) {
      findings.push({
        id: 'spec-depth',
        dimension: 'Task Specificity',
        severity: 'ISSUE',
        title: wordCount < 18 ? `Insufficient task specificity (${wordCount} words)` : 'Missing concrete imperative task verb',
        recommendation:
          'State explicit imperative actions, target audience, acceptance criteria, and negative constraints (>= 20 words recommended).',
      });
    }

    const hasTargetAudience = /(audience|reader|stakeholder|regulator|customer|engineer|analyst|\{\{audience\}\})/i.test(trimmed);
    if (!hasTargetAudience && wordCount > 0) {
      findings.push({
        id: 'spec-audience',
        dimension: 'Task Specificity',
        severity: 'ADVISORY',
        title: 'Target audience / downstream consumer not stated',
        recommendation:
          'State who consumes the output (e.g., principal engineer, executive buyer, compliance auditor) to calibrate depth.',
      });
    }

    // 4. Bias & Neutrality checks
    const biasMatches = Array.from(new Set((trimmed.match(BIAS_AND_LOADED_REGEX) || []).map((m) => m.toLowerCase())));
    const absMatches = Array.from(new Set((trimmed.match(ABSOLUTE_GENERALIZATION_REGEX) || []).map((m) => m.toLowerCase())));
    const combinedBias = [...biasMatches, ...absMatches];

    if (combinedBias.length > 0) {
      findings.push({
        id: 'bias-terms',
        dimension: 'Bias & Neutrality',
        severity: 'ISSUE',
        title: 'Biased, exclusionary, or loaded phrasing detected',
        matchedExcerpt: combinedBias.slice(0, 5).join(', '),
        recommendation:
          'Replace loaded or generalizing language with neutral, evidence-based terminology.',
        fixType: 'ADD_BIAS_GUARDRAIL',
      });
    } else if (!/(objective|neutral|unbiased|fairness|negative constraints|do not fabricate|evidence)/i.test(trimmed)) {
      findings.push({
        id: 'bias-guardrail',
        dimension: 'Bias & Neutrality',
        severity: 'ADVISORY',
        title: 'No explicit neutrality or constraint guardrail included',
        recommendation:
          'Include Negative Constraints or objectivity guardrails to prevent ungrounded claims.',
        fixType: 'ADD_BIAS_GUARDRAIL',
      });
    }

    const issuePenalty = findings.filter((f) => f.severity === 'ISSUE').length * 14;
    const advisoryPenalty = findings.filter((f) => f.severity === 'ADVISORY').length * 6;
    const validationScore = trimmed ? Math.max(25, Math.min(100, 100 - issuePenalty - advisoryPenalty)) : 0;

    const dimensionScore = (dim: ValidationFinding['dimension']) => {
      if (!trimmed) return 0;
      const dimFindings = findings.filter((f) => f.dimension === dim);
      const issues = dimFindings.filter((f) => f.severity === 'ISSUE').length;
      const advisories = dimFindings.filter((f) => f.severity === 'ADVISORY').length;
      return Math.max(0, 100 - issues * 30 - advisories * 12);
    };

    return {
      findings,
      validationScore,
      clarityScore: dimensionScore('Clarity'),
      roleScore: dimensionScore('Role Assignment'),
      specificityScore: dimensionScore('Task Specificity'),
      biasScore: dimensionScore('Bias & Neutrality'),
    };
  }, [promptText, hasPersona, activePersona]);

  const automatedRevision = useMemo(
    () => buildAutomatedPromptRevision(promptText, activePersona),
    [promptText, activePersona]
  );

  const wordDiffParts = useMemo(
    () => Diff.diffWords(promptText.trim(), automatedRevision.revisedPrompt),
    [promptText, automatedRevision.revisedPrompt]
  );

  const applyQuickFix = (fixType: ValidationFinding['fixType']) => {
    const base = promptText.trim();
    if (fixType === 'ADD_ROLE') {
      const roleName = activePersona?.name || 'Principal Domain Specialist';
      const toneLine = activePersona?.tone ? `\nTone: ${activePersona.tone}` : '';
      const next = `# Role: ${roleName}${toneLine}\nTarget Audience: {{audience}}\n\n${base}`;
      onApplyImprovement(next, `Added role framing (${roleName})`);
      addToast(`Added # Role (${roleName}) and target audience header.`, 'success');
    } else if (fixType === 'ADD_SCHEMA') {
      const next = `${base}\n\n## Output Format\nProvide a structured Markdown response with:\n1. Executive Summary (2-3 factual sentences)\n2. Numbered Key Findings (with explicit evidence)\n3. Next Actions & Verification Criteria`;
      onApplyImprovement(next, 'Added explicit structured output format');
      addToast('Appended structured Output Format section.', 'success');
    } else if (fixType === 'ADD_BIAS_GUARDRAIL') {
      const next = `${base}\n\n### Neutrality & Fairness Guardrails\n- Use inclusive, gender-neutral, and evidence-grounded terminology.\n- Avoid unverified generalizations, stereotypes, or loaded evaluative framing.`;
      onApplyImprovement(next, 'Added neutrality and anti-bias guardrails');
      addToast('Added Neutrality & Fairness Guardrails.', 'success');
    } else if (fixType === 'ADD_VARIABLES') {
      const next = `${base}\n\n## Dynamic Input Context\n- Primary Subject: {{target_subject}}\n- Target Audience: {{audience}}`;
      onApplyImprovement(next, 'Parameterized dynamic input variables');
      addToast('Added {{target_subject}} and {{audience}} variables.', 'success');
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <BookOpenCheck className="w-5 h-5 text-cyan-400 shrink-0" />
          <div>
            <h3 className="text-sm font-bold text-slate-100">
              Automated Prompt Review &amp; Refinement Diagnostics
            </h3>
            <p className="text-xs text-slate-400">
              Evaluates clarity, role assignment, task specificity, and bias — synthesizing a revised prompt with itemized rationales.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
          {activePersona && (
            <span className="text-[11px] text-cyan-300 flex items-center gap-1">
              <Fingerprint className="w-3.5 h-3.5" />
              Persona: {activePersona.name}
            </span>
          )}
          <span className="text-slate-600">|</span>
          <span className="text-slate-400">Review Score:</span>
          <span
            className={`font-bold text-sm ${
              report.validationScore >= 85
                ? 'text-emerald-400'
                : report.validationScore >= 65
                ? 'text-amber-400'
                : 'text-rose-400'
            }`}
          >
            {report.validationScore}/100
          </span>
        </div>
      </div>

      {/* 4 Explicit Review Dimensions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-slate-300 font-medium">
            <HelpCircle className="w-3.5 h-3.5 text-amber-400" /> Clarity
          </span>
          <span className="font-mono font-bold tabular-nums text-cyan-300">
            {report.clarityScore}%
          </span>
        </div>
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-slate-300 font-medium">
            <UserCheck className="w-3.5 h-3.5 text-cyan-400" /> Role Assignment
          </span>
          <span className="font-mono font-bold tabular-nums text-cyan-300">
            {report.roleScore}%
          </span>
        </div>
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-slate-300 font-medium">
            <Target className="w-3.5 h-3.5 text-emerald-400" /> Task Specificity
          </span>
          <span className="font-mono font-bold tabular-nums text-cyan-300">
            {report.specificityScore}%
          </span>
        </div>
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-slate-300 font-medium">
            <Scale className="w-3.5 h-3.5 text-indigo-400" /> Bias &amp; Neutrality
          </span>
          <span className="font-mono font-bold tabular-nums text-cyan-300">
            {report.biasScore}%
          </span>
        </div>
      </div>

      {/* Automated Revision & Explanations Workspace */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-xs font-bold text-slate-100">
              Suggested Revised Prompt &amp; Change Explanations
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-0.5 flex items-center text-[11px] font-mono">
              <button
                type="button"
                onClick={() => setRevisionView('revised')}
                className={`px-2.5 py-1 rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  revisionView === 'revised'
                    ? 'bg-slate-800 text-cyan-300 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Revised Text
              </button>
              <button
                type="button"
                onClick={() => setRevisionView('diff')}
                className={`px-2.5 py-1 rounded transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
                  revisionView === 'diff'
                    ? 'bg-slate-800 text-cyan-300 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <FileDiff className="w-3 h-3" /> Inline Diff
              </button>
            </div>
            <button
              type="button"
              disabled={!automatedRevision.hasChanges}
              onClick={() => {
                onApplyImprovement(
                  automatedRevision.revisedPrompt,
                  activePersona
                    ? `Automated review revision (${activePersona.name})`
                    : 'Automated review revision'
                );
                addToast(
                  activePersona
                    ? `Applied revised prompt aligned with "${activePersona.name}".`
                    : 'Applied automated revised prompt to editor.',
                  'success'
                );
              }}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{automatedRevision.hasChanges ? 'Apply Revised Prompt' : 'Up to Date'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          {/* Revised Prompt Preview / Diff */}
          <div className="lg:col-span-7 bg-slate-900/70 border border-slate-800 rounded-lg p-3 max-h-64 overflow-y-auto font-mono text-xs leading-relaxed whitespace-pre-wrap break-words text-slate-200">
            {revisionView === 'revised'
              ? automatedRevision.revisedPrompt
              : wordDiffParts.map((part, idx) => (
                  <span
                    key={idx}
                    className={
                      part.added
                        ? 'bg-emerald-900/50 text-emerald-300 font-semibold px-0.5 rounded'
                        : part.removed
                        ? 'bg-rose-900/50 text-rose-300 line-through px-0.5 rounded'
                        : 'text-slate-400'
                    }
                  >
                    {part.value}
                  </span>
                ))}
          </div>

          {/* Itemized Explanations */}
          <div className="lg:col-span-5 space-y-2 max-h-64 overflow-y-auto pr-1">
            {automatedRevision.explanations.map((exp) => (
              <div
                key={exp.id}
                className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1 text-xs"
              >
                <div className="font-mono text-[10px] uppercase tracking-wider text-cyan-400 font-bold">
                  {exp.category}
                </div>
                <div className="font-semibold text-slate-100">{exp.title}</div>
                <p className="text-slate-400 leading-relaxed text-[11px]">{exp.rationale}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Granular Findings List */}
      {report.findings.length === 0 ? (
        <div className="p-3.5 rounded-lg bg-emerald-950/30 border border-emerald-800/60 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            Clarity, role assignment, task specificity, and neutrality checks all passed.
          </span>
        </div>
      ) : (
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {report.findings.map((f) => (
            <div
              key={f.id}
              className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  <span
                    className={`font-bold flex items-center gap-1 ${
                      f.severity === 'ISSUE' ? 'text-rose-400' : 'text-amber-400'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    {f.severity}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="text-cyan-400">{f.dimension}</span>
                </div>
                <div className="font-semibold text-slate-100">{f.title}</div>
                {f.matchedExcerpt && (
                  <div className="text-[11px] font-mono text-rose-300">
                    Matched: {f.matchedExcerpt}
                  </div>
                )}
                <p className="text-slate-400 leading-relaxed">{f.recommendation}</p>
              </div>

              {f.fixType && (
                <button
                  type="button"
                  onClick={() => applyQuickFix(f.fixType)}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>Quick Fix</span>
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
