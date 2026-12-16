new_scorer = """export const calculatePromptScore = (prompt: string, hasPersona: boolean): { score: number, issues: string[] } => {
  let score = 100;
  const issues: string[] = [];

  if (!prompt || prompt.trim().length === 0) {
    return { score: 0, issues: ["Prompt is empty"] };
  }

  const tokenCount = Math.floor(prompt.length / 4);
  if (tokenCount < 10) {
    score -= 20;
    issues.push("Prompt is too brief, may lack necessary context.");
  }

  const ambiguityRegex = /\\b(maybe|perhaps|somehow|kind of|sort of|stuff|things|basically|actually)\\b/gi;
  const ambiguityMatches = prompt.match(ambiguityRegex);
  if (ambiguityMatches && ambiguityMatches.length > 0) {
    const penalty = Math.min(ambiguityMatches.length * 5, 20);
    score -= penalty;
    issues.push(`Found ${ambiguityMatches.length} ambiguous/weasel word(s).`);
  }

  const questionMatches = prompt.match(/\\?/g);
  if (questionMatches && questionMatches.length > 3) {
    score -= 15;
    issues.push("High complexity: Found more than 3 questions.");
  }

  const clearInstructionRegex = /\\b(create|write|analyze|summarize|explain|format|extract|generate|output|review|assess|evaluate)\\b/i;
  if (!clearInstructionRegex.test(prompt)) {
    score -= 10;
    issues.push("Missing clear action verbs.");
  }

  if (!hasPersona) {
    score -= 10;
    issues.push("No persona selected for behavioral alignment.");
  }

  // Negative Constraints Check
  const hasNegativeConstraints = /(negative constraints?|avoid|do not|never|exclude|prohibit|forbidden|must not)/i.test(prompt);
  if (!hasNegativeConstraints) {
    score -= 15;
    issues.push("Missing Negative Constraints: Specify what the AI should actively avoid (e.g. topics, tones, formats).");
  }

  // Underlying Assumptions Check
  const hasAssumptions = /(assumptions?|underlying assumptions?|prerequisites?|context conditions?|core beliefs?)/i.test(prompt);
  if (!hasAssumptions) {
    score -= 10;
    issues.push("Missing Underlying Assumptions: Detail conditions that must be true for prompt validity.");
  }

  return { score: Math.max(0, Math.min(100, score)), issues };
};
"""

with open('src/utils/promptScorer.ts', 'w') as f:
    f.write(new_scorer)

print("Updated promptScorer.ts")
