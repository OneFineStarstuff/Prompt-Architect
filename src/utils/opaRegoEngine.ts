import euAiActRegoRaw from '../../compliance/policies/eu_ai_act.rego?raw';
import doraRegoRaw from '../../compliance/policies/dora.rego?raw';
import gdprRegoRaw from '../../compliance/policies/gdpr.rego?raw';
import nis2RegoRaw from '../../compliance/policies/nis2.rego?raw';
import sec17a4RegoRaw from '../../compliance/policies/sec_17a4.rego?raw';
import nistIsoRegoRaw from '../../compliance/policies/nist_iso_baseline.rego?raw';

export type RegoSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM';

export interface OpaRegoPolicyFile {
  id: string;
  filePath: string;
  fileName: string;
  packageName: string;
  jurisdictions: string[];
  rawSource: string;
  digest: string;
}

export interface ParsedRegoCondition {
  negated: boolean;
  pattern: string;
  flags: string;
}

export interface ParsedRegoDenyRule {
  id: string;
  jurisdictions: string[];
  article: string;
  title: string;
  severity: RegoSeverity;
  minLength: number;
  remediationText: string;
  message: string;
  conditions: ParsedRegoCondition[];
  regoFile: string;
  regoPackage: string;
  regoLineNumber: number;
  regoSnippet: string;
}

export interface EvaluatedRegoFileSummary {
  id: string;
  filePath: string;
  fileName: string;
  packageName: string;
  jurisdictions: string[];
  digest: string;
  ruleCount: number;
  passedCount: number;
  violationCount: number;
  status: 'ALLOW' | 'DENY';
  rawSource: string;
}

export interface RegoPolicyViolation {
  id: string;
  jurisdiction: string;
  article: string;
  title: string;
  severity: RegoSeverity;
  description: string;
  matchedSnippet?: string;
  remediationText: string;
  regoFile: string;
  regoPackage: string;
  regoLineNumber: number;
  regoSnippet: string;
  promptLineNumbers: number[];
}

function fnv1aDigest(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function extractRegoRegexConditions(blockBody: string): ParsedRegoCondition[] {
  const conditions: ParsedRegoCondition[] = [];
  const callRegex = /(not\s+)?regex\.match\(\s*"/g;
  let match: RegExpExecArray | null;

  while ((match = callRegex.exec(blockBody)) !== null) {
    const negated = Boolean(match[1]);
    let cursor = match.index + match[0].length;
    let rawPattern = '';
    let escaped = false;

    while (cursor < blockBody.length) {
      const ch = blockBody[cursor];
      if (escaped) {
        if (ch === '\\') rawPattern += '\\';
        else if (ch === '"') rawPattern += '"';
        else if (ch === 'n') rawPattern += '\n';
        else if (ch === 't') rawPattern += '\t';
        else rawPattern += '\\' + ch;
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        break;
      } else {
        rawPattern += ch;
      }
      cursor++;
    }

    let flags = '';
    let pattern = rawPattern;
    if (pattern.startsWith('(?i)')) {
      flags = 'i';
      pattern = pattern.slice(4);
    }

    if (pattern) {
      conditions.push({ negated, pattern, flags });
    }
  }

  return conditions;
}

export function parseOpaRegoPolicyFile(policy: OpaRegoPolicyFile): ParsedRegoDenyRule[] {
  const lines = policy.rawSource.split(/\r?\n/);
  const rules: ParsedRegoDenyRule[] = [];

  const packageMatch = policy.rawSource.match(/^\s*package\s+([a-zA-Z0-9_.]+)/m);
  const regoPackage = packageMatch ? packageMatch[1] : policy.packageName;

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (/^\s*(deny\s+contains\s+\w+\s+if\s*\{|deny\[[^\]]+\]\s*\{|violation\[[^\]]+\]\s*\{)/.test(line)) {
      // Collect preceding metadata comments (# @key: value)
      const meta: Record<string, string> = {};
      let j = i - 1;
      while (j >= 0 && /^\s*#/.test(lines[j])) {
        const metaMatch = lines[j].match(/^\s*#\s*@([a-zA-Z0-9_]+)\s*:\s*(.+)$/);
        if (metaMatch) {
          meta[metaMatch[1].toLowerCase()] = metaMatch[2].trim();
        }
        j--;
      }

      const startLine = i + 1;
      const blockLines: string[] = [line];
      let braceDepth = (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
      let k = i + 1;
      while (k < lines.length && braceDepth > 0) {
        blockLines.push(lines[k]);
        braceDepth += (lines[k].match(/\{/g) || []).length;
        braceDepth -= (lines[k].match(/\}/g) || []).length;
        k++;
      }

      const blockText = blockLines.join('\n');
      const msgMatch = blockText.match(/\b(?:msg|reason)\s*:=\s*"([^"]+)"/);
      const lenMatch = blockText.match(/count\(input\.prompt_text\)\s*>=\s*(\d+)/);
      const conditions = extractRegoRegexConditions(blockText);

      const jurisdictions = (meta['jurisdiction'] || policy.jurisdictions.join(','))
        .split(',')
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean);

      const rawRemediation = (meta['remediation'] || '').replace(/\\n/g, '\n');

      rules.push({
        id: meta['id'] || `${regoPackage.toUpperCase()}-L${startLine}`,
        jurisdictions,
        article: meta['article'] || policy.fileName,
        title: meta['title'] || msgMatch?.[1] || `Rego Policy Violation (${regoPackage})`,
        severity: (['CRITICAL', 'HIGH', 'MEDIUM'].includes((meta['severity'] || '').toUpperCase())
          ? meta['severity'].toUpperCase()
          : 'HIGH') as RegoSeverity,
        minLength: meta['min_length'] ? parseInt(meta['min_length'], 10) : lenMatch ? parseInt(lenMatch[1], 10) : 0,
        remediationText: rawRemediation ? `\n${rawRemediation}` : '',
        message: msgMatch?.[1] || meta['title'] || 'Policy constraint violated.',
        conditions,
        regoFile: policy.filePath,
        regoPackage,
        regoLineNumber: startLine,
        regoSnippet: blockText,
      });

      i = k;
      continue;
    }
    i++;
  }

  return rules;
}

function buildPolicyEntry(
  id: string,
  filePath: string,
  jurisdictions: string[],
  rawSource: string
): OpaRegoPolicyFile {
  const packageMatch = rawSource.match(/^\s*package\s+([a-zA-Z0-9_.]+)/m);
  const parts = filePath.split('/');
  return {
    id,
    filePath,
    fileName: parts[parts.length - 1],
    packageName: packageMatch ? packageMatch[1] : id,
    jurisdictions,
    rawSource,
    digest: fnv1aDigest(rawSource),
  };
}

export const BUILTIN_OPA_REGO_POLICIES: OpaRegoPolicyFile[] = [
  buildPolicyEntry('rego-eu-ai-act', 'compliance/policies/eu_ai_act.rego', ['EU-AI-ACT'], euAiActRegoRaw),
  buildPolicyEntry('rego-dora', 'compliance/policies/dora.rego', ['DORA'], doraRegoRaw),
  buildPolicyEntry('rego-gdpr', 'compliance/policies/gdpr.rego', ['GDPR'], gdprRegoRaw),
  buildPolicyEntry('rego-nis2', 'compliance/policies/nis2.rego', ['NIS2'], nis2RegoRaw),
  buildPolicyEntry('rego-sec-17a4', 'compliance/policies/sec_17a4.rego', ['SEC-17A-4'], sec17a4RegoRaw),
  buildPolicyEntry(
    'rego-nist-iso-baseline',
    'compliance/policies/nist_iso_baseline.rego',
    ['NIST-AI-RMF', 'ISO-42001', 'FED-SR-11-7', 'MAS-FEAT', 'FCA-SMCR', 'HKMA-AI2', 'FTC-GUIDE'],
    nistIsoRegoRaw
  ),
];

function findPromptLineNumbers(promptText: string, snippet?: string, positiveRegex?: RegExp): number[] {
  const lines = promptText.split('\n');
  const matchedLines: number[] = [];

  lines.forEach((line, idx) => {
    if (positiveRegex) {
      const nonGlobal = new RegExp(positiveRegex.source, positiveRegex.flags.replace('g', ''));
      if (nonGlobal.test(line)) {
        matchedLines.push(idx + 1);
      }
    } else if (snippet && line.toLowerCase().includes(snippet.toLowerCase())) {
      matchedLines.push(idx + 1);
    }
  });

  if (matchedLines.length === 0 && promptText.trim().length > 0) {
    matchedLines.push(1);
  }
  return matchedLines;
}

export function evaluatePromptAgainstRegoPolicies(
  promptText: string,
  selectedJurisdictions: string[],
  customPolicies: OpaRegoPolicyFile[] = []
): {
  violations: RegoPolicyViolation[];
  evaluatedRegoFiles: EvaluatedRegoFileSummary[];
  matchedRegoRuleCount: number;
  passedChecksCount: number;
  totalChecksCount: number;
  complianceScore: number;
  status: 'COMPLIANT' | 'WARNING' | 'NON_COMPLIANT';
} {
  const normalizedSelected = new Set(selectedJurisdictions.map((j) => j.toUpperCase()));
  const allPolicies = [...BUILTIN_OPA_REGO_POLICIES, ...customPolicies];

  const violations: RegoPolicyViolation[] = [];
  const evaluatedRegoFiles: EvaluatedRegoFileSummary[] = [];
  let totalChecksCount = 0;

  for (const policy of allPolicies) {
    const parsedRules = parseOpaRegoPolicyFile(policy);
    const applicableRules = parsedRules.filter((rule) =>
      rule.jurisdictions.some((j) => normalizedSelected.has(j))
    );

    if (applicableRules.length === 0) continue;

    let fileViolations = 0;

    for (const rule of applicableRules) {
      totalChecksCount++;

      // Evaluate length threshold from Rego `count(input.prompt_text) >= N`
      if (rule.minLength > 0 && promptText.trim().length < rule.minLength) {
        continue;
      }

      let allConditionsSatisfied = true;
      let primarySnippet: string | undefined;
      let primaryRegex: RegExp | undefined;

      for (const cond of rule.conditions) {
        try {
          const rx = new RegExp(cond.pattern, cond.flags);
          const match = promptText.match(rx);
          if (cond.negated) {
            if (match) {
              allConditionsSatisfied = false;
              break;
            }
          } else {
            if (!match) {
              allConditionsSatisfied = false;
              break;
            }
            if (!primarySnippet) {
              primarySnippet = match[0];
              primaryRegex = rx;
            }
          }
        } catch {
          allConditionsSatisfied = false;
          break;
        }
      }

      if (allConditionsSatisfied) {
        fileViolations++;
        const matchedJurisdiction =
          rule.jurisdictions.find((j) => normalizedSelected.has(j)) || rule.jurisdictions[0];

        const fallbackMissingHint =
          !primarySnippet && rule.conditions.some((c) => c.negated)
            ? `Missing required clause in ${policy.fileName} (${rule.id})`
            : undefined;

        violations.push({
          id: rule.id,
          jurisdiction: matchedJurisdiction,
          article: rule.article,
          title: rule.title,
          severity: rule.severity,
          description: rule.message,
          matchedSnippet: primarySnippet || fallbackMissingHint,
          remediationText: rule.remediationText,
          regoFile: rule.regoFile,
          regoPackage: rule.regoPackage,
          regoLineNumber: rule.regoLineNumber,
          regoSnippet: rule.regoSnippet,
          promptLineNumbers: findPromptLineNumbers(promptText, primarySnippet, primaryRegex),
        });
      }
    }

    evaluatedRegoFiles.push({
      id: policy.id,
      filePath: policy.filePath,
      fileName: policy.fileName,
      packageName: policy.packageName,
      jurisdictions: Array.from(
        new Set(applicableRules.flatMap((r) => r.jurisdictions.filter((j) => normalizedSelected.has(j))))
      ),
      digest: policy.digest,
      ruleCount: applicableRules.length,
      passedCount: Math.max(0, applicableRules.length - fileViolations),
      violationCount: fileViolations,
      status: fileViolations === 0 ? 'ALLOW' : 'DENY',
      rawSource: policy.rawSource,
    });
  }

  const passedChecksCount = Math.max(0, totalChecksCount - violations.length);
  const penalty = violations.reduce((acc, v) => {
    if (v.severity === 'CRITICAL') return acc + 30;
    if (v.severity === 'HIGH') return acc + 18;
    return acc + 10;
  }, 0);
  const complianceScore = Math.max(0, Math.min(100, 100 - penalty));
  const hasCritical = violations.some((v) => v.severity === 'CRITICAL');
  const status: 'COMPLIANT' | 'WARNING' | 'NON_COMPLIANT' =
    violations.length === 0 ? 'COMPLIANT' : hasCritical ? 'NON_COMPLIANT' : 'WARNING';

  return {
    violations,
    evaluatedRegoFiles,
    matchedRegoRuleCount: totalChecksCount,
    passedChecksCount,
    totalChecksCount,
    complianceScore,
    status,
  };
}
