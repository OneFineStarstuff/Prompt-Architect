/**
 * Prompt Quality Evaluator Engine
 * Configurable heuristic evaluation algorithm for prompt templates in the GIEN Prompt Architect.
 * Computes granular scores for Clarity, Specificity, and Completeness, plus actionable remediation suggestions.
 */

export interface HeuristicWeights {
  clarityWeight: number; // default 0.35
  specificityWeight: number; // default 0.35
  completenessWeight: number; // default 0.30
  strictMode: boolean; // if true, enforces strict regulatory and negative constraints
  minTokenLength: number; // minimum recommended token count
  ambiguitySensitivity: number; // penalty multiplier (1.0 to 2.5)
}

export const DEFAULT_HEURISTIC_WEIGHTS: HeuristicWeights = {
  clarityWeight: 0.35,
  specificityWeight: 0.35,
  completenessWeight: 0.30,
  strictMode: false,
  minTokenLength: 25,
  ambiguitySensitivity: 1.0,
};

export interface QualityMetricBreakdown {
  score: number; // 0 - 100
  positiveFactors: string[];
  deductions: { issue: string; penalty: number; remediation: string }[];
}

export interface PromptQualityEvaluation {
  overallScore: number; // 0 - 100
  rating: 'EXEMPLARY' | 'PRODUCTION_READY' | 'NEEDS_REFINEMENT' | 'INSUFFICIENT';
  clarity: QualityMetricBreakdown;
  specificity: QualityMetricBreakdown;
  completeness: QualityMetricBreakdown;
  tokenCount: number;
  wordCount: number;
  variablesDetected: string[];
  hasNegativeConstraints: boolean;
  hasOutputSchema: boolean;
  hasRoleOrPersona: boolean;
  hasExamples: boolean;
  hasFallbackBehavior: boolean;
  likelihoodOfDesiredOutputPct: number;
  suggestedActionItems: string[];
  evaluatedAt: string;
}

// Ambiguous or weasel terms that degrade model determinism
const WEASEL_WORDS = [
  'maybe', 'perhaps', 'somehow', 'kind of', 'sort of', 'basically', 'actually',
  'roughly', 'pretty much', 'stuff', 'things', 'etc', 'and so on', 'as you see fit',
  'feel free to', 'try to', 'whenever possible', 'if you want', 'generally speaking'
];

// Concrete imperative action verbs
const ACTION_VERBS = [
  'analyze', 'synthesize', 'extract', 'format', 'validate', 'audit', 'evaluate',
  'compute', 'generate', 'classify', 'parse', 'verify', 'construct', 'summarize',
  'compare', 'enforce', 'benchmark', 'reconcile', 'certify', 'quarantine'
];

/**
 * Evaluates the quality of a prompt text using configurable heuristic algorithms.
 */
export function evaluatePromptQuality(
  promptText: string,
  hasPersona: boolean = false,
  weights: HeuristicWeights = DEFAULT_HEURISTIC_WEIGHTS
): PromptQualityEvaluation {
  const text = promptText.trim();
  const wordCount = text.length === 0 ? 0 : text.split(/\s+/).length;
  const tokenCount = Math.floor(text.length / 4);

  // Extract variables in {{variable}} format
  const varMatches = Array.from(text.matchAll(/\{\{([^}]+)\}\}/g));
  const variablesDetected = Array.from(new Set(varMatches.map((m) => m[1].trim())));

  // Detect negative constraints
  const hasNegativeConstraints = /(negative constraints?|avoid|do not|never|exclude|prohibit|forbidden|must not|shall not|do not hallucinate)/i.test(text);

  // Detect output schema / formatting specification
  const hasOutputSchema = /(output schema|json format|markdown table|return a json|xml format|strict structure|response schema|field specifications?|yaml structure)/i.test(text);

  // Detect role or persona anchoring
  const hasRoleOrPersona = hasPersona || /(you are an?|act as|your persona is|as a certified|role:\s*[a-z]|system prompt:\s*[a-z])/i.test(text);

  // Detect few-shot examples or concrete demonstrations
  const hasExamples = /(example\s*1|for example|input:\s*.*output:|sample response|few-shot|demonstration:)/i.test(text);

  // Detect fallback or edge case handling
  const hasFallbackBehavior = /(if unverified|fallback|in case of missing|if unable to|when ambiguous|error handling|default behavior)/i.test(text);

  // ==========================================
  // 1. CLARITY SCORING (Readability & Cohesion)
  // ==========================================
  let clarityScore = 100;
  const clarityPositives: string[] = [];
  const clarityDeductions: QualityMetricBreakdown['deductions'] = [];

  if (wordCount < 10) {
    const penalty = 35;
    clarityScore -= penalty;
    clarityDeductions.push({
      issue: 'Excessively brief prompt (<10 words)',
      penalty,
      remediation: 'Expand the prompt with explicit domain objectives and instructions.',
    });
  } else {
    clarityPositives.push('Sufficient lexical volume for contextual reasoning');
  }

  // Count weasel words
  const foundWeasels: string[] = [];
  WEASEL_WORDS.forEach((word) => {
    const regex = new RegExp(`\\b${word}\\b`, 'gi');
    const matches = text.match(regex);
    if (matches) {
      foundWeasels.push(`${word} (${matches.length}x)`);
    }
  });

  if (foundWeasels.length > 0) {
    const penalty = Math.min(28, Math.round(foundWeasels.length * 6 * weights.ambiguitySensitivity));
    clarityScore -= penalty;
    clarityDeductions.push({
      issue: `Ambiguous / weasel phrasing detected: ${foundWeasels.slice(0, 3).join(', ')}`,
      penalty,
      remediation: 'Replace open-ended or hedging qualifiers with deterministic, verifiable criteria.',
    });
  } else {
    clarityPositives.push('Zero ambiguous hedging phrases detected (deterministic phrasing)');
  }

  // Action verb check
  const hasActionVerb = ACTION_VERBS.some((verb) => new RegExp(`\\b${verb}\\b`, 'i').test(text));
  if (hasActionVerb) {
    clarityPositives.push('Anchored with strong, unambiguous imperative action verbs');
  } else {
    const penalty = 15;
    clarityScore -= penalty;
    clarityDeductions.push({
      issue: 'Missing definitive imperative verbs (e.g., analyze, validate, extract, synthesize)',
      penalty,
      remediation: 'State the primary analytical action clearly using direct imperative verbs.',
    });
  }

  // Check role anchoring
  if (hasRoleOrPersona) {
    clarityPositives.push('Clear agent role or persona perspective established');
  } else {
    const penalty = 12;
    clarityScore -= penalty;
    clarityDeductions.push({
      issue: 'Unanchored perspective: No persona or system role explicitly bound',
      penalty,
      remediation: 'Assign a domain persona or explicitly define the system identity.',
    });
  }

  clarityScore = Math.max(0, Math.min(100, clarityScore));

  // ==========================================
  // 2. SPECIFICITY SCORING (Precision & Boundaries)
  // ==========================================
  let specificityScore = 100;
  const specificityPositives: string[] = [];
  const specificityDeductions: QualityMetricBreakdown['deductions'] = [];

  // Output Schema
  if (hasOutputSchema) {
    specificityPositives.push('Explicit output format/schema requested (e.g. JSON, table, structured tags)');
  } else {
    const penalty = weights.strictMode ? 25 : 18;
    specificityScore -= penalty;
    specificityDeductions.push({
      issue: 'Missing output schema or syntax format specifications',
      penalty,
      remediation: 'Explicitly specify expected output layout (e.g. JSON schema, Markdown tables, or XML tags).',
    });
  }

  // Parametric / Template Variables
  if (variablesDetected.length > 0) {
    specificityPositives.push(`Dynamic template variables declared: {{${variablesDetected.slice(0, 3).join('}}, {{')}}}`);
  } else {
    const penalty = 10;
    specificityScore -= penalty;
    specificityDeductions.push({
      issue: 'No dynamic template variables (e.g. {{user_query}}, {{threshold}})',
      penalty,
      remediation: 'Parameterized placeholders improve prompt reusability and operational calibration.',
    });
  }

  // Quantitative constraints / numbers
  const hasNumbersOrUnits = /\b(\d+(\.\d+)?%?|\d+\s*(tokens?|words?|items?|seconds?|ms|usd|eur))\b/i.test(text);
  if (hasNumbersOrUnits) {
    specificityPositives.push('Bounded with quantitative metrics or explicit length/rate limits');
  } else {
    const penalty = 12;
    specificityScore -= penalty;
    specificityDeductions.push({
      issue: 'No quantitative constraints or length limits provided',
      penalty,
      remediation: 'Provide numerical bounds (e.g., "max 250 words", "confidence >= 0.85").',
    });
  }

  // Negative Constraints
  if (hasNegativeConstraints) {
    specificityPositives.push('Negative constraints actively bound unacceptable failure modes');
  } else {
    const penalty = weights.strictMode ? 25 : 18;
    specificityScore -= penalty;
    specificityDeductions.push({
      issue: 'Missing negative constraints ("DO NOT", "Never speculate", "Avoid filler")',
      penalty,
      remediation: 'Add a "Negative Constraints" section stating prohibited topics, styles, and speculative behaviors.',
    });
  }

  specificityScore = Math.max(0, Math.min(100, specificityScore));

  // ==========================================
  // 3. COMPLETENESS SCORING (Robustness & Grounding)
  // ==========================================
  let completenessScore = 100;
  const completenessPositives: string[] = [];
  const completenessDeductions: QualityMetricBreakdown['deductions'] = [];

  // Minimum token length
  if (tokenCount < weights.minTokenLength) {
    const penalty = Math.min(30, (weights.minTokenLength - tokenCount) * 2);
    completenessScore -= penalty;
    completenessDeductions.push({
      issue: `Below target token baseline (~${tokenCount} tokens vs min ${weights.minTokenLength})`,
      penalty,
      remediation: 'Add grounding domain context, reference guidelines, or baseline assumptions.',
    });
  } else {
    completenessPositives.push(`Robust token density (~${tokenCount} tokens meets statutory threshold)`);
  }

  // Few-shot or demonstration examples
  if (hasExamples) {
    completenessPositives.push('Few-shot input/output demonstrations provided for in-context learning');
  } else {
    const penalty = 15;
    completenessScore -= penalty;
    completenessDeductions.push({
      issue: 'No few-shot demonstrations or canonical example pairs',
      penalty,
      remediation: 'Provide 1-2 few-shot input/output examples to maximize deterministic compliance.',
    });
  }

  // Fallback and edge case instructions
  if (hasFallbackBehavior) {
    completenessPositives.push('Fallback behaviors and graceful degradation rules defined');
  } else {
    const penalty = 15;
    completenessScore -= penalty;
    completenessDeductions.push({
      issue: 'Missing fallback behavior for incomplete input or ambiguous data',
      penalty,
      remediation: 'Instruct the model how to respond when key data points are absent or contradictory.',
    });
  }

  // Grounding & assumptions
  const hasAssumptionsOrCitations = /(assumptions?|source data|context:|grounding|citations?|rag reference)/i.test(text);
  if (hasAssumptionsOrCitations) {
    completenessPositives.push('Grounding data context or operational assumptions explicitly documented');
  } else {
    const penalty = 12;
    completenessScore -= penalty;
    completenessDeductions.push({
      issue: 'Missing operational assumptions or reference context boundaries',
      penalty,
      remediation: 'Add an "Underlying Assumptions" section detailing prerequisite facts and environment invariants.',
    });
  }

  completenessScore = Math.max(0, Math.min(100, completenessScore));

  // ==========================================
  // 4. OVERALL AGGREGATION & LIKELIHOOD
  // ==========================================
  const totalWeight = weights.clarityWeight + weights.specificityWeight + weights.completenessWeight;
  const normalizedClarityW = weights.clarityWeight / totalWeight;
  const normalizedSpecW = weights.specificityWeight / totalWeight;
  const normalizedCompW = weights.completenessWeight / totalWeight;

  const overallScore = Math.round(
    clarityScore * normalizedClarityW +
    specificityScore * normalizedSpecW +
    completenessScore * normalizedCompW
  );

  let rating: PromptQualityEvaluation['rating'] = 'INSUFFICIENT';
  if (overallScore >= 88) rating = 'EXEMPLARY';
  else if (overallScore >= 72) rating = 'PRODUCTION_READY';
  else if (overallScore >= 50) rating = 'NEEDS_REFINEMENT';

  // Likelihood of achieving desired output from an enterprise LLM
  const likelihoodOfDesiredOutputPct = Math.min(
    99.2,
    Math.max(12.5, Math.round(overallScore * 0.94 + (hasOutputSchema ? 3 : 0) + (hasNegativeConstraints ? 3 : 0)))
  );

  // Compile prioritized action items
  const suggestedActionItems: string[] = [];
  if (!hasOutputSchema) suggestedActionItems.push('Define explicit Output Schema (JSON / Markdown)');
  if (!hasNegativeConstraints) suggestedActionItems.push('Inject Negative Constraints (prohibit hallucination and filler)');
  if (foundWeasels.length > 0) suggestedActionItems.push(`Eliminate ambiguous words: ${foundWeasels.slice(0, 2).join(', ')}`);
  if (!hasFallbackBehavior) suggestedActionItems.push('Specify fallback error behavior for missing variables');
  if (!hasExamples) suggestedActionItems.push('Add 1 canonical few-shot input/output demonstration');
  if (!hasRoleOrPersona) suggestedActionItems.push('Assign a specialized AI Persona from the library');

  return {
    overallScore,
    rating,
    clarity: {
      score: clarityScore,
      positiveFactors: clarityPositives,
      deductions: clarityDeductions,
    },
    specificity: {
      score: specificityScore,
      positiveFactors: specificityPositives,
      deductions: specificityDeductions,
    },
    completeness: {
      score: completenessScore,
      positiveFactors: completenessPositives,
      deductions: completenessDeductions,
    },
    tokenCount,
    wordCount,
    variablesDetected,
    hasNegativeConstraints,
    hasOutputSchema,
    hasRoleOrPersona,
    hasExamples,
    hasFallbackBehavior,
    likelihoodOfDesiredOutputPct,
    suggestedActionItems,
    evaluatedAt: new Date().toISOString(),
  };
}
