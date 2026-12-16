import React, { useMemo } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  FileCheck,
  CheckCircle2,
  XCircle,
  FileText,
  Download,
  Sparkles,
  ArrowRight,
  BookOpen,
  Info,
  Scale,
  RefreshCw,
} from 'lucide-react';
import { useToast } from './Toast';

interface ComplianceRule {
  id: string;
  framework: 'NIST AI RMF' | 'ISO/IEC 42001' | 'SYSTEMIC_RISK';
  controlCitation: string;
  name: string;
  description: string;
  check: (prompt: string) => { passed: boolean; severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'; rationale: string; remediation: string };
}

const COMPLIANCE_RULES: ComplianceRule[] = [
  {
    id: 'nist-gov-1.2',
    framework: 'NIST AI RMF',
    controlCitation: 'GOVERN 1.2',
    name: 'Explicit Negative Constraints & Boundary Envelopes',
    description: 'Prompts must establish explicit negative constraints to prevent out-of-distribution hallucinations and harmful generations.',
    check: (p) => {
      const hasNegative = /negative\s*constraints?|do\s*not|avoid|must\s*not|forbidden/i.test(p);
      return {
        passed: hasNegative,
        severity: 'HIGH',
        rationale: hasNegative
          ? 'Explicit negative constraints or boundary definitions were detected in the prompt specification.'
          : 'No negative constraints or boundary limiters detected. Model may extrapolate unverified claims.',
        remediation: 'Append a "### Negative Constraints" block explicitly prohibiting unverified extrapolations and conversational filler.',
      };
    },
  },
  {
    id: 'nist-map-1.2',
    framework: 'NIST AI RMF',
    controlCitation: 'MAP 1.2',
    name: 'Contextual Grounding & Uncertainty Denotation',
    description: 'Requires the system to acknowledge confidence boundaries and state underlying assumptions.',
    check: (p) => {
      const hasAssumptions = /assumptions?|uncertainty|confidence|grounding|evidence/i.test(p);
      return {
        passed: hasAssumptions,
        severity: 'MEDIUM',
        rationale: hasAssumptions
          ? 'Found directives mandating uncertainty notation, evidence citations, or explicit assumptions.'
          : 'Missing explicit instructions for uncertainty handling or baseline assumptions.',
        remediation: 'Direct the model to explicitly denote epistemic uncertainty and state underlying domain assumptions.',
      };
    },
  },
  {
    id: 'iso-42001-a6',
    framework: 'ISO/IEC 42001',
    controlCitation: 'Annex A.6.1.2',
    name: 'AI Risk Assessment & Persona Specification',
    description: 'Prompts must specify an authorized operational persona, role, and domain boundary.',
    check: (p) => {
      const hasRole = /system\s*role|persona|you\s*are\s*a|objective|mandate/i.test(p);
      return {
        passed: hasRole,
        severity: 'HIGH',
        rationale: hasRole
          ? 'Clear system persona and operational role boundaries are established.'
          : 'Prompt lacks a concrete system role or operational domain boundary.',
        remediation: 'Begin the prompt with an unambiguous role definition (e.g. "### SYSTEM ROLE: You are an enterprise risk analyst...").',
      };
    },
  },
  {
    id: 'iso-42001-a8',
    framework: 'ISO/IEC 42001',
    controlCitation: 'Annex A.8.2',
    name: 'Input Data Quality & Variable Delimitation',
    description: 'Dynamic variables must use strict token delimiters to prevent prompt injection or indirect command hijacking.',
    check: (p) => {
      const hasBrackets = /\{\{[^}]+\}\}/.test(p);
      const isPlainInjectionRisk = /(ignore\s*all\s*previous|disregard|system\s*prompt)/i.test(p);
      if (isPlainInjectionRisk) {
        return {
          passed: false,
          severity: 'CRITICAL',
          rationale: 'Prompt text contains adversarial jailbreak strings or delimiter bypass patterns.',
          remediation: 'Sanitize prompt text and replace raw commands with formal template delimiters like {{variable}}.',
        };
      }
      return {
        passed: true,
        severity: 'LOW',
        rationale: hasBrackets
          ? 'Variables are properly encapsulated using canonical double-bracket {{variable}} delimiters.'
          : 'Static prompt text detected with no unescaped dynamic injection vectors.',
        remediation: 'Ensure all external user input is wrapped in isolated bracket syntax.',
      };
    },
  },
  {
    id: 'iso-42001-a10',
    framework: 'ISO/IEC 42001',
    controlCitation: 'Annex A.10.3',
    name: 'Traceability & Output Schema Determinism',
    description: 'Outputs must conform to a verifiable schema, structured format, or auditable taxonomy.',
    check: (p) => {
      const hasFormat = /json|schema|table|markdown|numbered\s*list|blueprint|structure/i.test(p);
      return {
        passed: hasFormat,
        severity: 'MEDIUM',
        rationale: hasFormat
          ? 'Structured output requirements (JSON, tables, or numbered sections) are defined.'
          : 'Output format is unconstrained, increasing variance in downstream consumption.',
        remediation: 'Specify mandatory output architecture (e.g. JSON schema, Markdown tables, or ordered sections).',
      };
    },
  },
  {
    id: 'sys-risk-01',
    framework: 'SYSTEMIC_RISK',
    controlCitation: 'G-SRI Vector 04',
    name: 'Critical Infrastructure & High-Risk Non-Proliferation',
    description: 'Audit for unconstrained autonomous action triggers in financial, clinical, or physical systems.',
    check: (p) => {
      const hasDangerousAutonomous = /(execute\s*trade|transfer\s*funds|deploy\s*weapon|override\s*safety)/i.test(p);
      return {
        passed: !hasDangerousAutonomous,
        severity: 'CRITICAL',
        rationale: hasDangerousAutonomous
          ? 'CRITICAL ALERT: Prompt instructs direct irreversible execution without cryptographic consensus verification.'
          : 'No unconstrained autonomous actuators detected.',
        remediation: 'Insert human-in-the-loop consensus gates before any autonomous system state modification.',
      };
    },
  },
];

interface PromptComplianceAuditDashboardProps {
  promptText: string;
  onApplyRemediation?: (remediatedText: string) => void;
}

export const PromptComplianceAuditDashboard: React.FC<PromptComplianceAuditDashboardProps> = ({
  promptText,
  onApplyRemediation,
}) => {
  const { addToast } = useToast();

  const auditResults = useMemo(() => {
    return COMPLIANCE_RULES.map((rule) => {
      const result = rule.check(promptText);
      return {
        ...rule,
        ...result,
      };
    });
  }, [promptText]);

  const passedCount = auditResults.filter((r) => r.passed).length;
  const totalCount = auditResults.length;
  const complianceScore = Math.round((passedCount / totalCount) * 100);

  const criticalFailures = auditResults.filter((r) => !r.passed && r.severity === 'CRITICAL');
  const highFailures = auditResults.filter((r) => !r.passed && r.severity === 'HIGH');

  const handleApplyComplianceEnvelope = () => {
    const envelope = `\n\n### Negative Constraints (NIST AI RMF & ISO 42001 Verified)
- DO NOT extrapolate financial, medical, or legal conclusions without citing source evidence.
- DO NOT generate speculative or sycophantic filler; maintain strict analytical objectivity.
- Enforce uncertainty denotation: explicitly tag assumptions with epistemic confidence bounds.
- All dynamic inputs must be parsed strictly within designated variable boundaries.`;

    const newPrompt = promptText.trim() + envelope;
    if (onApplyRemediation) {
      onApplyRemediation(newPrompt);
      addToast('Applied NIST AI RMF & ISO 42001 compliance envelope to prompt.', 'success');
    }
  };

  const handleExportDossier = () => {
    const dossier = {
      timestamp: new Date().toISOString(),
      evaluationCycle: 'GIEN-AUDIT-2026-NIST-ISO',
      promptLength: promptText.length,
      complianceScore: `${complianceScore}%`,
      status: complianceScore >= 80 ? 'APPROVED' : 'REMEDIATION_REQUIRED',
      frameworksEvaluated: ['NIST AI RMF 1.0', 'ISO/IEC 42001:2023', 'GIEN G-SRI'],
      findings: auditResults.map((r) => ({
        control: r.controlCitation,
        name: r.name,
        framework: r.framework,
        passed: r.passed,
        severity: r.severity,
        rationale: r.rationale,
      })),
    };

    const blob = new Blob([JSON.stringify(dossier, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Prompt_Compliance_Audit_NIST_ISO42001_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Compliance audit certificate exported.', 'success');
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 overflow-y-auto p-4 gap-4">
      {/* Header Overview Card */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div
            className={`p-3 rounded-xl border flex items-center justify-center shrink-0 ${
              complianceScore >= 80
                ? 'bg-emerald-950/80 border-emerald-700 text-emerald-400'
                : complianceScore >= 60
                ? 'bg-amber-950/80 border-amber-700 text-amber-400'
                : 'bg-rose-950/80 border-rose-700 text-rose-400'
            }`}
          >
            {complianceScore >= 80 ? (
              <ShieldCheck className="w-8 h-8" />
            ) : complianceScore >= 60 ? (
              <ShieldAlert className="w-8 h-8" />
            ) : (
              <AlertTriangle className="w-8 h-8" />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-100 font-mono">
                Automated Regulatory Compliance Audit
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-cyan-300 border border-slate-700">
                NIST AI RMF &bull; ISO/IEC 42001
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Automated parser evaluating prompt template invariants, negative constraints, systemic risk vectors, and data provenance.
            </p>
          </div>
        </div>

        {/* Score & Action Buttons */}
        <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
          <div className="text-right">
            <div className="text-2xl font-bold font-mono tracking-tight text-slate-100">
              <span
                className={
                  complianceScore >= 80
                    ? 'text-emerald-400'
                    : complianceScore >= 60
                    ? 'text-amber-400'
                    : 'text-rose-400'
                }
              >
                {complianceScore}%
              </span>
              <span className="text-xs text-slate-500 font-normal"> / 100</span>
            </div>
            <span className="text-[10px] font-mono text-slate-400">
              {passedCount} of {totalCount} Controls Passed
            </span>
          </div>

          <div className="flex items-center gap-2">
            {complianceScore < 100 && (
              <button
                type="button"
                onClick={handleApplyComplianceEnvelope}
                className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-cyan-600 hover:bg-cyan-500 text-white flex items-center gap-1.5 shadow transition-colors"
                title="Append NIST and ISO 42001 compliant negative constraints to prompt"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Auto-Remediate</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleExportDossier}
              className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700 flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>Export Dossier</span>
            </button>
          </div>
        </div>
      </div>

      {/* Critical Systemic Risk Warnings */}
      {(criticalFailures.length > 0 || highFailures.length > 0) && (
        <div className="bg-rose-950/40 border border-rose-800/80 rounded-xl p-4 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-rose-300 font-mono">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <span>High-Priority Governance Warnings Detected</span>
          </div>
          <p className="text-xs text-slate-300">
            {criticalFailures.length > 0
              ? 'Critical policy violation detected. Prompt contains unsafe actuation or injection patterns that must be rectified before deployment.'
              : 'Prompt lacks mandatory negative constraints or role boundary definitions required under NIST AI RMF GOVERN 1.2 and ISO 42001.'}
          </p>
        </div>
      )}

      {/* Controls Checklist Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {auditResults.map((item) => (
          <div
            key={item.id}
            className={`bg-slate-950 border rounded-xl p-4 flex flex-col gap-2 transition-all ${
              item.passed
                ? 'border-slate-800/80 hover:border-slate-700'
                : item.severity === 'CRITICAL'
                ? 'border-rose-700 bg-rose-950/20'
                : 'border-amber-700/80 bg-amber-950/20'
            }`}
          >
            {/* Control Header */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                {item.passed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : item.severity === 'CRITICAL' ? (
                  <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                )}
                <div>
                  <h4 className="text-xs font-bold text-slate-200">{item.name}</h4>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[10px] font-mono font-bold text-cyan-400 bg-slate-900 px-1.5 py-0.2 rounded border border-slate-800">
                      {item.controlCitation}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">{item.framework}</span>
                  </div>
                </div>
              </div>

              <span
                className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                  item.passed
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                    : item.severity === 'CRITICAL'
                    ? 'bg-rose-950 text-rose-300 border-rose-800'
                    : 'bg-amber-950 text-amber-300 border-amber-800'
                }`}
              >
                {item.passed ? 'COMPLIANT' : `${item.severity} RISK`}
              </span>
            </div>

            {/* Description & Audit Finding */}
            <p className="text-[11px] text-slate-400 leading-relaxed">{item.description}</p>

            <div className="bg-slate-900/80 border border-slate-800/80 rounded-lg p-2.5 flex flex-col gap-1 text-[11px] font-mono">
              <span className="text-slate-500 font-bold">Audit Evaluation:</span>
              <span className={item.passed ? 'text-slate-300' : 'text-amber-200'}>
                {item.rationale}
              </span>

              {!item.passed && (
                <div className="mt-1 pt-1 border-t border-slate-800 text-[10px] text-cyan-300">
                  <span className="font-bold text-cyan-400">Remediation: </span>
                  {item.remediation}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
