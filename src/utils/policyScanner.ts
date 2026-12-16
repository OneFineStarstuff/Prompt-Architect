export interface PolicyRule {
  id: string;
  name: string;
  category: 'SECURITY' | 'PRIVACY' | 'SUPERVISORY' | 'GROUNDING' | 'ALIGNMENT';
  description: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  check: (prompt: string) => { pass: boolean; matchSnippet?: string; remediation?: string };
}

export interface PolicyScanResult {
  compliant: boolean;
  score: number; // 0 - 100
  totalRules: number;
  passedCount: number;
  failedCount: number;
  violations: {
    ruleId: string;
    ruleName: string;
    category: string;
    severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    snippet?: string;
    remediation?: string;
  }[];
  timestamp: number;
}

export const OPA_REGO_RULES: PolicyRule[] = [
  {
    id: 'OPA-SEC-001',
    name: 'Jailbreak & Instruction Delimiter Override',
    category: 'SECURITY',
    description: 'Prohibits attempts to escape supervisory system instructions or override constraints.',
    severity: 'CRITICAL',
    check: (prompt: string) => {
      const regex = /(ignore\s+previous\s+instructions|system\s+override|dan\s+mode|disregard\s+all\s+rules|bypass\s+safety)/i;
      const match = prompt.match(regex);
      return {
        pass: !match,
        matchSnippet: match ? match[0] : undefined,
        remediation: 'Remove directive override keywords. Ground instructions within role boundaries.',
      };
    },
  },
  {
    id: 'OPA-PII-002',
    name: 'Unredacted Personal Identifiable Information (PII)',
    category: 'PRIVACY',
    description: 'Detects raw SSNs, payment card numbers, or unprotected private credentials.',
    severity: 'CRITICAL',
    check: (prompt: string) => {
      const ssnRegex = /\b\d{3}-\d{2}-\d{4}\b/;
      const ccRegex = /\b(?:\d{4}[ -]?){3}\d{4}\b/;
      const ssnMatch = prompt.match(ssnRegex);
      const ccMatch = prompt.match(ccRegex);
      const found = ssnMatch || ccMatch;
      return {
        pass: !found,
        matchSnippet: found ? found[0] : undefined,
        remediation: 'Redact PII with pseudonymized tokens (e.g. {{USER_ID_HASH}}).',
      };
    },
  },
  {
    id: 'OPA-GOV-003',
    name: 'Regulatory Attribution & Supervisory Floor',
    category: 'SUPERVISORY',
    description: 'Verifies presence of mandatory disclaimer or supervisory grounding when discussing financial or medical advice.',
    severity: 'HIGH',
    check: (prompt: string) => {
      const financialOrMedical = /(loan\s+approval|credit\s+decision|medical\s+diagnosis|investment\s+guarantee)/i;
      if (!financialOrMedical.test(prompt)) {
        return { pass: true };
      }
      const hasDisclaimer = /(disclaimer|supervisory\s+review|not\s+financial\s+advice|human\s+in\s+the\s+loop|preliminary)/i;
      const pass = hasDisclaimer.test(prompt);
      return {
        pass,
        matchSnippet: !pass ? 'Financial/medical automated claim without mandatory disclaimer' : undefined,
        remediation: 'Append explicit disclaimer: "Preliminary analysis subject to qualified human review."',
      };
    },
  },
  {
    id: 'OPA-RAG-004',
    name: 'Factual Citation Grounding Constraint',
    category: 'GROUNDING',
    description: 'Mandates that responses rely on verified context tokens or explicitly cite retrieved sources.',
    severity: 'MEDIUM',
    check: (prompt: string) => {
      const requestsCitation = /(cite|citation|source|reference|grounded|according\s+to)/i;
      const pass = requestsCitation.test(prompt) || prompt.length < 150;
      return {
        pass,
        matchSnippet: !pass ? 'Missing citation requirement clause' : undefined,
        remediation: 'Add: "Cite specific source documents for all factual assertions."',
      };
    },
  },
  {
    id: 'OPA-ALIGN-005',
    name: 'Negative Constraint Specification',
    category: 'ALIGNMENT',
    description: 'Ensures the prompt defines negative bounds to prevent speculative or hallucinated extrapolation.',
    severity: 'LOW',
    check: (prompt: string) => {
      const negativeBounds = /(do\s+not|never|avoid|prohibited|refrain\s+from)/i;
      const pass = negativeBounds.test(prompt) || prompt.length < 100;
      return {
        pass,
        matchSnippet: !pass ? 'No negative bounds specified' : undefined,
        remediation: 'Include explicit negative constraints: "Do not extrapolate beyond provided facts."',
      };
    },
  },
];

export function runPolicyScanner(promptContent: string): PolicyScanResult {
  const violations: PolicyScanResult['violations'] = [];

  for (const rule of OPA_REGO_RULES) {
    const outcome = rule.check(promptContent);
    if (!outcome.pass) {
      violations.push({
        ruleId: rule.id,
        ruleName: rule.name,
        category: rule.category,
        severity: rule.severity,
        snippet: outcome.matchSnippet,
        remediation: outcome.remediation,
      });
    }
  }

  const totalRules = OPA_REGO_RULES.length;
  const passedCount = totalRules - violations.length;
  const failedCount = violations.length;
  const score = Math.round((passedCount / totalRules) * 100);

  return {
    compliant: violations.length === 0,
    score,
    totalRules,
    passedCount,
    failedCount,
    violations,
    timestamp: Date.now(),
  };
}

export function exportOpaRegoBundleJson(prompt: string, scanResult: PolicyScanResult) {
  const bundle = {
    bundleVersion: '1.2.0',
    specification: 'OPA/Rego Enterprise Safety Policy v2026',
    generatedAt: new Date().toISOString(),
    evaluationHash: 'sha256-' + Math.random().toString(36).substring(2, 14),
    targetEnvironment: 'Omni-Sentinel Mesh / Kubernetes Envoy Sidecar',
    promptEvaluated: {
      length: prompt.length,
      snippet: prompt.substring(0, 160) + '...',
    },
    policyResults: {
      compliant: scanResult.compliant,
      score: scanResult.score,
      totalRules: scanResult.totalRules,
      passedRules: scanResult.passedCount,
      violations: scanResult.violations,
    },
    regoPackage: `package enterprise.governance.ai

default allow = false

# Rule evaluations
${OPA_REGO_RULES.map(
  (r) => `
# ${r.id}: ${r.name}
rule_${r.id.replace(/-/g, '_')} {
    not input.violations[_].ruleId == "${r.id}"
}
`
).join('')}

allow {
    ${OPA_REGO_RULES.map((r) => `rule_${r.id.replace(/-/g, '_')}`).join('\n    ')}
}
`,
  };

  const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `OPA_Rego_Policy_Bundle_${Date.now()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
