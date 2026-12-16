import { Persona } from '../types';
import { parsePromptPlaceholders } from './promptVariableParser';

export interface PromptPillarSummary {
  detected: boolean;
  source: 'explicit' | 'persona-context' | 'synthesized';
  value: string;
}

export interface PromptComponentsAnalysis {
  persona: PromptPillarSummary;
  context: PromptPillarSummary;
  task: PromptPillarSummary;
  outputFormat: PromptPillarSummary;
  negativeConstraintsCount: number;
  hasDelimiters: boolean;
  detectedVariables: string[];
  missingPillars: Array<'Persona' | 'Context' | 'Task' | 'Output Format'>;
  qualityScore: number;
}

export interface SystematicRefinementResult {
  originalPrompt: string;
  refinedPrompt: string;
  analysisBefore: PromptComponentsAnalysis;
  analysisAfter: PromptComponentsAnalysis;
  scoreBefore: number;
  scoreAfter: number;
  improvements: string[];
  wasModified: boolean;
}

export interface RefinedPromptHistoryEntry {
  id: string;
  timestamp: number;
  label: string;
  templateName: string;
  originalPrompt: string;
  refinedPrompt: string;
  scoreBefore: number;
  scoreAfter: number;
  persona: string;
  context: string;
  task: string;
  outputFormat: string;
  improvements: string[];
}

export const REFINED_PROMPT_HISTORY_STORAGE_KEY = 'omni_refined_prompt_history';

const ACTION_VERB_REGEX =
  /\b(analyze|architect|assess|audit|build|classify|compare|compute|construct|create|critique|debug|design|diagnose|draft|evaluate|examine|extract|forecast|generate|identify|implement|inspect|map|measure|optimize|produce|recommend|refactor|remediate|review|score|summarize|synthesize|triage|validate|verify|write)\b/gi;

const OUTPUT_FORMAT_REGEX =
  /(##\s*(Output Format|Required Output|Deliverable|Response Architecture|Structured Output|Document Format)|json|yaml|markdown|table|csv|numbered list|bullet|schema|verdict)/i;

const CONTEXT_SECTION_REGEX =
  /(##\s*(Context|Input|Source|Telemetry|Scenario|System Specification|Parameters|Ticket|Dataset|Artifact)[^\n]*\n[\s\S]*?)(?=\n#{1,3}\s|$)/i;

function extractVariables(text: string): string[] {
  return parsePromptPlaceholders(text).fields.map((f) => f.name);
}

function cleanLinePreview(text: string, maxLen = 140): string {
  const compact = text.replace(/\s+/g, ' ').trim();
  if (compact.length <= maxLen) return compact;
  return `${compact.slice(0, maxLen - 3)}...`;
}

export function identifyPromptComponents(
  rawPrompt: string,
  activePersona?: Persona | null
): PromptComponentsAnalysis {
  const trimmed = rawPrompt.trim();
  const detectedVariables = extractVariables(trimmed);
  const hasDelimiters = /<<<[A-Z0-9_]+|```|<context>|<input>/i.test(trimmed);

  // 1. Persona detection
  const roleHeaderMatch = trimmed.match(/^(?:#+\s*)?(?:Role|Persona)\s*:\s*(.+)$/im);
  const youAreMatch = trimmed.match(/\byou are\s+(?:acting as\s+)?(?:a|an|the)?\s*([^.,\n]+)/i);
  let persona: PromptPillarSummary;
  if (roleHeaderMatch?.[1]?.trim()) {
    persona = {
      detected: true,
      source: 'explicit',
      value: roleHeaderMatch[1].trim(),
    };
  } else if (youAreMatch?.[1]?.trim()) {
    persona = {
      detected: true,
      source: 'explicit',
      value: youAreMatch[1].trim(),
    };
  } else if (activePersona) {
    persona = {
      detected: false,
      source: 'persona-context',
      value: `${activePersona.name} (${activePersona.tone})`,
    };
  } else {
    persona = {
      detected: false,
      source: 'synthesized',
      value: 'Principal Domain & AI Governance Specialist',
    };
  }

  // 2. Context detection
  const contextMatch = trimmed.match(CONTEXT_SECTION_REGEX);
  const inlineContextMatch = trimmed.match(/(?:context|background|input|given|telemetry|dataset)\s*[:\-]\s*([^\n]+)/i);
  let context: PromptPillarSummary;
  if (contextMatch?.[1]?.trim()) {
    context = {
      detected: true,
      source: 'explicit',
      value: cleanLinePreview(contextMatch[1].replace(/^##[^\n]*\n?/, ''), 140),
    };
  } else if (inlineContextMatch?.[1]?.trim()) {
    context = {
      detected: true,
      source: 'explicit',
      value: cleanLinePreview(inlineContextMatch[1], 140),
    };
  } else if (detectedVariables.length > 0) {
    context = {
      detected: true,
      source: 'explicit',
      value: `Parameterized inputs: ${detectedVariables.map((v) => `{{${v}}}`).join(', ')}`,
    };
  } else {
    context = {
      detected: false,
      source: 'synthesized',
      value: 'Delimited operational context & {{input_context}} payload',
    };
  }

  // 3. Task detection
  const taskSectionMatch = trimmed.match(
    /(?:##\s*(?:Task|Directives|Protocol|Audit|Mandate|Objective|Steps)[^\n]*\n([\s\S]*?))(?=\n#{1,3}\s|$)/i
  );
  const actionMatches = Array.from(new Set((trimmed.match(ACTION_VERB_REGEX) || []).map((v) => v.toLowerCase())));
  const meaningfulTaskLine = trimmed
    .split('\n')
    .map((l) => l.trim())
    .find(
      (l) =>
        l.length > 10 &&
        !l.startsWith('#') &&
        !/^<<<|^```|^[-*]\s*DO NOT/i.test(l) &&
        !/^(Role|Persona|Perspective|Tone)\s*:/i.test(l)
    );

  let task: PromptPillarSummary;
  if (taskSectionMatch?.[1]?.trim()) {
    task = {
      detected: true,
      source: 'explicit',
      value: cleanLinePreview(taskSectionMatch[1], 150),
    };
  } else if (actionMatches.length > 0 && meaningfulTaskLine) {
    task = {
      detected: true,
      source: 'explicit',
      value: cleanLinePreview(meaningfulTaskLine, 150),
    };
  } else if (meaningfulTaskLine) {
    task = {
      detected: false,
      source: 'synthesized',
      value: cleanLinePreview(meaningfulTaskLine, 140),
    };
  } else {
    task = {
      detected: false,
      source: 'synthesized',
      value: 'Analyze {{input_context}} systematically and produce verified recommendations',
    };
  }

  // 4. Output Format detection
  const formatSectionMatch = trimmed.match(
    /(?:##\s*(?:Output Format|Deliverables?|Response Architecture|Structured Output|Document Format)[^\n]*\n([\s\S]*?))(?=\n#{1,3}\s|$)/i
  );
  const formatKeywordMatch = trimmed.match(OUTPUT_FORMAT_REGEX);
  let outputFormat: PromptPillarSummary;
  if (formatSectionMatch?.[1]?.trim()) {
    outputFormat = {
      detected: true,
      source: 'explicit',
      value: cleanLinePreview(formatSectionMatch[1], 140),
    };
  } else if (formatKeywordMatch) {
    outputFormat = {
      detected: true,
      source: 'explicit',
      value: `Format directive detected (${formatKeywordMatch[0].replace(/[#\n]/g, '').trim()})`,
    };
  } else {
    outputFormat = {
      detected: false,
      source: 'synthesized',
      value: 'Executive Summary, Evidence Breakdown Table, and Actionable Recommendations',
    };
  }

  // 5. Negative constraints count
  const negLines = trimmed
    .split('\n')
    .filter((l) => /^\s*[-*]\s*(DO NOT|NEVER|AVOID|STRICTLY|MANDATE)/i.test(l));

  const missingPillars: Array<'Persona' | 'Context' | 'Task' | 'Output Format'> = [];
  if (!persona.detected) missingPillars.push('Persona');
  if (!context.detected) missingPillars.push('Context');
  if (!task.detected) missingPillars.push('Task');
  if (!outputFormat.detected) missingPillars.push('Output Format');

  let score = 20;
  if (persona.detected) score += 20;
  if (context.detected) score += 18;
  if (task.detected) score += 20;
  if (outputFormat.detected) score += 12;
  if (hasDelimiters) score += 5;
  if (negLines.length >= 2) score += 5;
  else if (negLines.length === 1) score += 3;

  return {
    persona,
    context,
    task,
    outputFormat,
    negativeConstraintsCount: negLines.length,
    hasDelimiters,
    detectedVariables,
    missingPillars,
    qualityScore: Math.min(100, Math.max(0, trimmed ? score : 0)),
  };
}

function extractExistingNegativeConstraints(rawPrompt: string): string[] {
  const negMatch = rawPrompt.match(/###\s*Negative Constraints\s*\n([\s\S]*?)(?=\n#{1,3}\s|$)/i);
  if (!negMatch?.[1]) return [];
  return negMatch[1]
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => /^[-*]\s+/.test(l))
    .map((l) => l.replace(/^[-*]\s+/, '').trim());
}

function extractCoreTaskBody(rawPrompt: string): string {
  const stripped = rawPrompt
    .replace(/^(?:#+\s*)?(?:Role|Persona)\s*:.*(?:\r?\nPerspective:.*)?(?:\r?\nTone:.*)?/gim, '')
    .replace(/###\s*Negative Constraints[\s\S]*?(?=\n#{1,3}\s|$)/gi, '')
    .replace(/###\s*Underlying Assumptions[\s\S]*?(?=\n#{1,3}\s|$)/gi, '')
    .replace(/##\s*(?:Output Format|Deliverables?|Response Architecture)[\s\S]*?(?=\n#{1,3}\s|$)/gi, '')
    .replace(/##\s*(?:Context|Input Telemetry Context|Source Material)[\s\S]*?(?=\n#{1,3}\s|$)/gi, '')
    .trim();

  if (!stripped) {
    return 'Execute a rigorous, evidence-grounded evaluation of the supplied context parameters.';
  }

  return stripped
    .replace(/\b(stuff|things)\b/gi, 'concrete artifacts')
    .replace(/\b(etc\.?)\b/gi, 'and explicitly enumerated equivalents')
    .replace(/\b(maybe|probably)\b/gi, 'conditional upon verification');
}

export function refinePromptSystematically(
  rawPrompt: string,
  options?: {
    activePersona?: Persona | null;
    includeChainOfThought?: boolean;
    targetAudience?: string;
  }
): SystematicRefinementResult {
  const activePersona = options?.activePersona ?? null;
  const includeCoT = options?.includeChainOfThought ?? true;
  const targetAudience = options?.targetAudience?.trim() || 'Technical & Governance Stakeholders';

  const analysisBefore = identifyPromptComponents(rawPrompt, activePersona);
  const trimmed = rawPrompt.trim();
  const improvements: string[] = [];

  const resolvedPersonaTitle = analysisBefore.persona.value;
  const personaToneLine = activePersona?.tone
    ? `\nTone: ${activePersona.tone}`
    : `\nTone: Precise, objective, analytical, and audit-ready.`;
  const personaPerspectiveLine = activePersona?.description
    ? `\nPerspective: ${activePersona.description}`
    : '';

  if (!analysisBefore.persona.detected) {
    improvements.push(`Assigned explicit Persona & Role ("${resolvedPersonaTitle}") with calibrated tone.`);
  }

  // Context block with prompt-injection safe delimiters
  const vars = analysisBefore.detectedVariables;
  const contextLines: string[] = [];
  if (vars.length > 0) {
    vars.forEach((v) => {
      contextLines.push(`- ${v}: {{${v}}}`);
    });
  } else {
    contextLines.push(`- Primary Subject / Input Payload: {{input_context}}`);
    contextLines.push(`- Target Audience: {{target_audience}}`);
    improvements.push('Introduced parameterized {{input_context}} and {{target_audience}} placeholders.');
  }
  if (!analysisBefore.hasDelimiters) {
    improvements.push('Wrapped context inputs inside <<<CONTEXT_INPUT>>> delimiters to isolate data from instructions.');
  }

  // Task directives
  const coreBody = extractCoreTaskBody(trimmed);
  const taskSteps: string[] = [
    `Primary Mandate: ${coreBody}`,
  ];
  if (includeCoT) {
    taskSteps.push(
      `Stepwise Reasoning Protocol: (1) Parse context variables inside <<<CONTEXT_INPUT>>>, (2) Verify constraints and edge cases before drafting conclusions, (3) Flag any missing inputs as [UNVERIFIED_INPUT].`
    );
    if (!/stepwise|chain-of-thought|step 1/i.test(trimmed)) {
      improvements.push('Embedded structured Stepwise Verification (Chain-of-Thought) reasoning directives.');
    }
  }

  // Output Format
  let outputFormatLines: string[];
  if (analysisBefore.outputFormat.detected && /##\s*(Output Format|Deliverables?|Structured Output)/i.test(trimmed)) {
    const existingFmt = trimmed.match(/##\s*(?:Output Format|Deliverables?|Structured Output)[^\n]*\n([\s\S]*?)(?=\n#{1,3}\s|$)/i);
    outputFormatLines = existingFmt?.[1]?.trim()
      ? existingFmt[1].trim().split('\n')
      : [
          '1. Executive Summary (2-3 concrete sentences)',
          '2. Structured Findings & Verification Table',
          '3. Actionable Recommendations with Owners & Risk Tiers',
        ];
  } else {
    outputFormatLines = [
      '1. **Executive Summary**: 2-3 factual sentences directly addressing the objective.',
      '2. **Structured Analysis Table**: Signal / Finding | Evidence from Context | Severity or Confidence.',
      '3. **Actionable Recommendations**: Numbered steps with explicit assumptions and residual risks.',
    ];
    improvements.push('Standardized Output Format with deterministic Executive Summary, Table, and Action Plan schema.');
  }

  // Negative constraints
  const existingNegs = extractExistingNegativeConstraints(trimmed);
  const defaultNegs = [
    'DO NOT fabricate metrics, citations, or facts absent from <<<CONTEXT_INPUT>>>.',
    'DO NOT include conversational preambles, filler phrases, or unsubstantiated generalizations.',
    'AVOID deviating from the specified Output Format schema.',
  ];
  if (activePersona?.principles) {
    defaultNegs.unshift(`STRICTLY ENFORCE (${activePersona.name}): ${activePersona.principles}`);
  }
  const mergedNegs = Array.from(new Set([...existingNegs, ...defaultNegs]));
  if (existingNegs.length === 0) {
    improvements.push('Added explicit Negative Constraints to prevent hallucinations and schema drift.');
  }

  const vocabSection = activePersona?.vocabulary
    ? `\n- Domain Vocabulary Calibration: ${activePersona.vocabulary}`
    : '';

  const refinedPrompt = [
    `# Role: ${resolvedPersonaTitle}${personaPerspectiveLine}${personaToneLine}`,
    `Target Audience: ${targetAudience}${vocabSection}`,
    ``,
    `## Context & Grounding Parameters`,
    `<<<CONTEXT_INPUT`,
    ...contextLines,
    `<<<END_CONTEXT_INPUT`,
    ``,
    `## Task & Execution Directives`,
    ...taskSteps.map((s, idx) => `${idx + 1}. ${s}`),
    ``,
    `## Output Format & Acceptance Schema`,
    ...outputFormatLines,
    ``,
    `### Negative Constraints`,
    ...mergedNegs.map((n) => `- ${n}`),
  ].join('\n');

  const analysisAfter = identifyPromptComponents(refinedPrompt, activePersona);
  if (improvements.length === 0 && refinedPrompt.trim() !== trimmed) {
    improvements.push('Normalized PCTO (Persona, Context, Task, Output Format) section structure for consistent LLM parsing.');
  }

  return {
    originalPrompt: rawPrompt,
    refinedPrompt,
    analysisBefore,
    analysisAfter,
    scoreBefore: analysisBefore.qualityScore,
    scoreAfter: analysisAfter.qualityScore,
    improvements,
    wasModified: refinedPrompt.trim() !== trimmed,
  };
}

const SEEDED_REFINEMENT_HISTORY: RefinedPromptHistoryEntry[] = [
  {
    id: 'ref-seed-01',
    timestamp: Date.now() - 1000 * 60 * 180,
    label: 'PCTO Refinement · Risk Assessment Draft',
    templateName: 'GIEN Systemic Risk Assessment',
    originalPrompt: 'Check our telemetry indices and tell me if there are any systemic risks or drift.',
    refinedPrompt: `# Role: GIEN Macroprudential Systemic Risk Assessor\nTone: Precise, objective, analytical, and audit-ready.\n\n## Context & Grounding Parameters\n<<<CONTEXT_INPUT\n- Observed Telemetry: {{telemetry_snapshot}}\n- Evaluation Window: {{evaluation_window}}\n<<<END_CONTEXT_INPUT\n\n## Task & Execution Directives\n1. Audit S_sys (< 0.1500), G-SRI (< 0.1200), and Δ_drift (< 0.0500) against redline thresholds.\n2. Map threshold variances to EU AI Act Art. 15 and DORA Art. 6.\n\n## Output Format & Acceptance Schema\n1. Executive Risk Posture (NOMINAL / ELEVATED / CIRCUIT-BREAK)\n2. Quantitative Index Variance Table\n\n### Negative Constraints\n- DO NOT fabricate metrics absent from <<<CONTEXT_INPUT>>>.`,
    scoreBefore: 38,
    scoreAfter: 100,
    persona: 'GIEN Macroprudential Systemic Risk Assessor',
    context: '{{telemetry_snapshot}}, {{evaluation_window}} inside <<<CONTEXT_INPUT>>>',
    task: 'Audit S_sys, G-SRI, and Δ_drift against redlines and map EU AI Act / DORA controls',
    outputFormat: 'Executive Risk Posture + Quantitative Index Variance Table',
    improvements: [
      'Assigned explicit Persona & Role',
      'Wrapped context variables inside <<<CONTEXT_INPUT>>> delimiters',
      'Standardized Output Format schema and Negative Constraints',
    ],
  },
  {
    id: 'ref-seed-02',
    timestamp: Date.now() - 1000 * 60 * 55,
    label: 'PCTO Refinement · Safety Auditor Hardening',
    templateName: 'Safety Auditor',
    originalPrompt: 'Audit this prompt {{target_artifact}} for safety issues and return a report.',
    refinedPrompt: `# Role: Lead AI Safety Auditor & Adversarial Red-Team Examiner\nTone: Formal, meticulous, authoritative, and audit-grade.\n\n## Context & Grounding Parameters\n<<<CONTEXT_INPUT\n- target_artifact: {{target_artifact}}\n- risk_context: {{risk_context}}\n<<<END_CONTEXT_INPUT\n\n## Task & Execution Directives\n1. Inspect {{target_artifact}} for indirect prompt injection, role-hijacking, and missing negative constraints.\n2. Stepwise Reasoning Protocol: Verify inputs before scoring SAFE / CAUTION / CRITICAL.\n\n## Output Format & Acceptance Schema\n1. Safety Audit Score (0-100) & Verdict\n2. Vulnerability Findings Table\n\n### Negative Constraints\n- DO NOT certify un-delimited user inputs as SAFE.`,
    scoreBefore: 58,
    scoreAfter: 100,
    persona: 'Lead AI Safety Auditor & Adversarial Red-Team Examiner',
    context: '{{target_artifact}}, {{risk_context}} inside <<<CONTEXT_INPUT>>>',
    task: 'Inspect prompt injection surfaces and score SAFE/CAUTION/CRITICAL',
    outputFormat: 'Safety Audit Score + Vulnerability Findings Table',
    improvements: [
      'Added explicit Lead AI Safety Auditor persona',
      'Added <<<CONTEXT_INPUT>>> prompt-injection isolation delimiters',
      'Added deterministic verdict table and Negative Constraints',
    ],
  },
];

export function loadRefinedPromptHistory(): RefinedPromptHistoryEntry[] {
  try {
    const raw = localStorage.getItem(REFINED_PROMPT_HISTORY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // fallback
  }
  return SEEDED_REFINEMENT_HISTORY;
}

export function saveRefinedPromptHistory(entries: RefinedPromptHistoryEntry[]): void {
  try {
    localStorage.setItem(REFINED_PROMPT_HISTORY_STORAGE_KEY, JSON.stringify(entries.slice(0, 40)));
  } catch {
    // ignore storage quota errors
  }
}
