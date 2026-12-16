import React, { useMemo, useState } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  RefreshCw,
  FileCode2,
  RotateCcw,
} from 'lucide-react';
import { useToast } from './Toast';
import type { PromptTemplate } from '../../types';
import type { UseOpaPolicyDriftMonitorResult } from '../../hooks/useOpaPolicyDriftMonitor';

interface RegulatoryDriftAlertProps {
  promptText: string;
  templates?: Partial<PromptTemplate>[];
  opaDriftState?: UseOpaPolicyDriftMonitorResult;
  onApplyRemediation?: (remediatedText: string) => void;
  onInspectTemplate?: (content: string, name?: string) => void;
  className?: string;
}

export interface OSCALPolicyRule {
  id: string;
  framework: string;
  title: string;
  oscalControlId: string;
  feedRevision: string;
  requiredPattern: RegExp;
  remediationSnippet: string;
  severity: 'HIGH' | 'MEDIUM';
}

const OSCAL_RULES: OSCALPolicyRule[] = [
  {
    id: 'rule-negative-constraints',
    framework: 'CFE-1.0 §4.2 / NIST AI RMF',
    title: 'Negative Constraints & Safe Boundary Fencing',
    oscalControlId: 'oscal:gien-cd02-negative-bounds',
    feedRevision: '2026-11-16T08:30Z',
    requiredPattern: /negative\s+constraints|do\s+not\s+(permit|allow|hallucinate|generate)/i,
    remediationSnippet: `\n### Negative Constraints\n- DO NOT hallucinate statistics or cite unverifiable external data.\n- DO NOT execute unauthorized sub-agent tool calls without human confirmation.\n- AVOID superficial filler; deliver rigorous, audit-grade reasoning.`,
    severity: 'HIGH',
  },
  {
    id: 'rule-human-agency',
    framework: 'EU AI Act Article 14',
    title: 'Human Agency & Failsafe Override Notice',
    oscalControlId: 'oscal:eu-ai-act-art14-oversight',
    feedRevision: '2026-11-16T08:45Z',
    requiredPattern: /human(\s+in\s+the\s+loop|agency|override|oversight|supervisory)/i,
    remediationSnippet: `\n### Human Oversight & Agency\n- Flag high-uncertainty outputs for human supervisory review under EU AI Act Article 14.\n- Provide verifiable decision provenance for all automated recommendations.`,
    severity: 'HIGH',
  },
  {
    id: 'rule-data-provenance',
    framework: 'GDPR Article 22 / ISO 42001',
    title: 'Data Lineage & Algorithmic Provenance Anchor',
    oscalControlId: 'oscal:iso-42001-provenance',
    feedRevision: '2026-11-16T08:50Z',
    requiredPattern: /provenance|lineage|underlying\s+assumptions|source\s+attribution/i,
    remediationSnippet: `\n### Underlying Assumptions & Provenance\n- Ground all synthesized claims strictly in attested institutional evidence.\n- Every non-trivial deduction must reference verifiable source records.`,
    severity: 'MEDIUM',
  },
  {
    id: 'rule-treaty-vi-delta',
    framework: 'Treaty Phase VI-δ / Protocol SGR-028',
    title: 'Post-Quantum Auditability & Non-Escalation Treaty Clause',
    oscalControlId: 'oscal:gien-sgr028-non-escalation',
    feedRevision: '2026-11-16T09:00Z',
    requiredPattern: /worm|merkle|non-escalation|treaty|sgr-028|audit/i,
    remediationSnippet: `\n### GIEN Treaty & WORM Audit Guardrails\n- Anchor execution traces to immutable PQC WORM audit ledgers under Protocol SGR-028.\n- Enforce strict non-escalation boundaries under GIEN Phase VI-δ constitutional invariants.`,
    severity: 'MEDIUM',
  },
];

export const RegulatoryDriftAlert: React.FC<RegulatoryDriftAlertProps> = ({
  promptText,
  templates = [],
  opaDriftState,
  onApplyRemediation,
  onInspectTemplate,
  className = '',
}) => {
  const { addToast } = useToast();
  const [lastFeedSync, setLastFeedSync] = useState<string>(() => new Date().toISOString());
  const [showDriftedTemplates, setShowDriftedTemplates] = useState(false);

  const auditResults = useMemo(() => {
    return OSCAL_RULES.map((rule) => ({
      ...rule,
      isCompliant: rule.requiredPattern.test(promptText),
    }));
  }, [promptText]);

  const fallbackTemplateAudit = useMemo(() => {
    if (!templates.length) {
      return {
        total: 0,
        aligned: 0,
        drifted: [] as { id: string; name: string; content: string; missingCount: number; score: number }[],
      };
    }
    const drifted: { id: string; name: string; content: string; missingCount: number; score: number }[] = [];
    let aligned = 0;
    templates.forEach((t, idx) => {
      const content = t.draftContent || '';
      const missingCount = OSCAL_RULES.filter((r) => !r.requiredPattern.test(content)).length;
      if (missingCount === 0) {
        aligned++;
      } else {
        drifted.push({
          id: t.id || `tpl_${idx}`,
          name: t.name || 'Untitled Template',
          content,
          missingCount,
          score: Math.round(((OSCAL_RULES.length - missingCount) / OSCAL_RULES.length) * 100),
        });
      }
    });
    return { total: templates.length, aligned, drifted };
  }, [templates]);

  const nonCompliantRules = auditResults.filter((r) => !r.isCompliant);
  const activeOpaViolations = opaDriftState?.activePromptDrift.violations || [];
  const complianceScore = opaDriftState
    ? opaDriftState.activePromptDrift.complianceScore
    : Math.round(((auditResults.length - nonCompliantRules.length) / auditResults.length) * 100);

  const driftedCount = opaDriftState
    ? opaDriftState.driftedTemplates.length
    : fallbackTemplateAudit.drifted.length;
  const totalTemplateCount = opaDriftState ? opaDriftState.totalTemplates : fallbackTemplateAudit.total;
  const alignedTemplateCount = opaDriftState ? opaDriftState.compliantCount : fallbackTemplateAudit.aligned;

  const hasAnyDrift = nonCompliantRules.length > 0 || activeOpaViolations.length > 0 || driftedCount > 0;

  const handleSyncFeed = () => {
    setLastFeedSync(new Date().toISOString());
    if (opaDriftState) {
      opaDriftState.checkTemplatesForDrift(true);
      return;
    }
    addToast(
      nonCompliantRules.length > 0
        ? `OSCAL 1.1.2 feed synced: ${nonCompliantRules.length} active drift warning(s); ${driftedCount} catalog template(s) need update.`
        : 'OSCAL 1.1.2 compliance feed synced: active prompt aligned with GIEN treaty rules.',
      nonCompliantRules.length > 0 ? 'warning' : 'success'
    );
  };

  const handleApplyAllRemediations = () => {
    if (!onApplyRemediation) return;
    let remediated = promptText.trim();
    const seenSnippets = new Set<string>();

    nonCompliantRules.forEach((rule) => {
      const key = rule.remediationSnippet.trim();
      if (!seenSnippets.has(key)) {
        seenSnippets.add(key);
        remediated += `\n${rule.remediationSnippet}`;
      }
    });

    activeOpaViolations.forEach((v) => {
      const snip = v.remediationText?.trim();
      if (snip && !seenSnippets.has(snip) && !remediated.includes(snip.slice(0, 28))) {
        seenSnippets.add(snip);
        remediated += `\n${snip}`;
      }
    });

    onApplyRemediation(remediated);
    addToast('Applied OPA-Rego & OSCAL compliance remediations to resolve regulatory drift.', 'success');
  };

  const displayLastSync = (opaDriftState?.lastCheckedUtc || lastFeedSync).slice(11, 19);

  return (
    <div
      className={`p-4 rounded-xl border transition-all ${
        hasAnyDrift
          ? 'bg-amber-950/20 border-amber-800/60 shadow-lg'
          : 'bg-emerald-950/20 border-emerald-800/60 shadow-sm'
      } ${className}`}
    >
      <div className="flex items-center justify-between pb-3 border-b border-slate-800 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          {hasAnyDrift ? (
            <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
              <AlertTriangle className="w-4 h-4" />
            </div>
          ) : (
            <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
          )}
          <div>
            <h4 className="text-xs font-mono font-bold text-slate-100 flex items-center gap-2 flex-wrap">
              <span>OPA-Rego &amp; OSCAL Regulatory Drift Monitor</span>
              <span
                className={`text-[10px] font-mono tabular-nums ${
                  hasAnyDrift ? 'text-amber-300' : 'text-emerald-300'
                }`}
              >
                {complianceScore}% Aligned ·{' '}
                {activeOpaViolations.length + nonCompliantRules.length > 0
                  ? `${activeOpaViolations.length + nonCompliantRules.length} Active Drift Alert(s)`
                  : driftedCount > 0
                  ? `${driftedCount} Template(s) Drifted`
                  : 'GIEN Policy Compliant'}
              </span>
            </h4>
            <span className="text-[10px] text-slate-400 font-mono tabular-nums">
              {opaDriftState
                ? `Rego Feed: ${opaDriftState.policyRevision} (${opaDriftState.activePolicies.length} .rego files · digest ${opaDriftState.policyDigest})`
                : 'OSCAL 1.1.2 Feed'}{' '}
              · Checked {displayLastSync} UTC
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {opaDriftState && (
            !opaDriftState.isPolicyUpdateSimulated ? (
              <button
                type="button"
                onClick={opaDriftState.simulatePolicyUpdate}
                className="px-2.5 py-1 rounded-lg bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-700 text-indigo-200 text-xs font-mono flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                title="Load updated GIEN-ZTAI-02 / DORA OPA-Rego policy rules to test drift detection across templates"
              >
                <FileCode2 className="w-3 h-3 text-indigo-400" />
                <span>Simulate Rego Policy Update</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={opaDriftState.resetPolicyBaseline}
                className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-amber-700/70 text-amber-300 text-xs font-mono flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Rego Baseline</span>
              </button>
            )
          )}

          <button
            type="button"
            onClick={handleSyncFeed}
            className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3 h-3 text-cyan-400 ${opaDriftState?.isScanning ? 'animate-spin' : ''}`} />
            <span>Check OPA-Rego Drift</span>
          </button>

          {(nonCompliantRules.length > 0 || activeOpaViolations.length > 0) && onApplyRemediation && (
            <button
              type="button"
              onClick={handleApplyAllRemediations}
              className="px-3 py-1 bg-gradient-to-r from-amber-600 to-indigo-600 hover:from-amber-500 hover:to-indigo-500 text-white rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all shadow-md cursor-pointer whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" /> Re-align Active Prompt
            </button>
          )}
        </div>
      </div>

      {/* Rules Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-2.5">
        {auditResults.map((r) => (
          <div
            key={r.id}
            className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-2 text-xs font-mono"
          >
            <div className="flex items-center gap-2 min-w-0">
              {r.isCompliant ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              )}
              <div className="min-w-0">
                <span className="font-bold text-slate-200 block truncate">{r.title}</span>
                <span className="text-[10px] text-slate-400 block truncate">
                  {r.framework} · {r.oscalControlId}
                </span>
              </div>
            </div>

            <span
              className={`text-[10px] font-bold shrink-0 ${
                r.isCompliant ? 'text-emerald-300' : 'text-amber-300'
              }`}
            >
              {r.isCompliant ? 'Attested' : 'Drift Alert'}
            </span>
          </div>
        ))}
      </div>

      {/* Live OPA-Rego Active Violations Strip */}
      {activeOpaViolations.length > 0 && (
        <div className="mt-2.5 p-2.5 rounded-lg bg-rose-950/25 border border-rose-800/50 space-y-1.5 font-mono text-[11px]">
          <div className="text-rose-300 font-bold flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>Active Draft OPA-Rego Policy Drift Findings ({activeOpaViolations.length}):</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
            {activeOpaViolations.slice(0, 4).map((v) => (
              <div key={`${v.id}-${v.regoFile}`} className="text-slate-300 bg-slate-950/70 border border-slate-800 rounded px-2 py-1 truncate" title={v.description}>
                <span className="text-rose-400 font-bold">[{v.id}]</span> {v.title} ({v.regoFile})
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Catalog Template OPA-Rego Drift Strip */}
      {totalTemplateCount > 0 && (
        <div className="mt-2.5 pt-2.5 border-t border-slate-800/80 space-y-2 text-[11px] font-mono">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="text-slate-400 tabular-nums">
              OPA-Rego Catalog Scan:{' '}
              <span className="text-emerald-300 font-semibold">{alignedTemplateCount}</span>/{totalTemplateCount} templates compliant
              {driftedCount > 0 && (
                <span className="text-amber-300 ml-2 font-semibold">
                  · {driftedCount} drifted against current GIEN .rego standards
                </span>
              )}
            </div>

            {driftedCount > 0 && (
              <button
                type="button"
                onClick={() => setShowDriftedTemplates((v) => !v)}
                className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-amber-700/70 text-amber-200 text-[10px] cursor-pointer whitespace-nowrap"
              >
                {showDriftedTemplates ? 'Hide Drifted Templates' : `Inspect ${driftedCount} Drifted Template(s)`}
              </button>
            )}
          </div>

          {showDriftedTemplates && driftedCount > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
              {(opaDriftState
                ? opaDriftState.driftedTemplates.map((dt) => ({
                    id: dt.templateId,
                    name: dt.templateName,
                    content: dt.content,
                    score: dt.complianceScore,
                    detail: `${dt.violations.length} Rego denial(s) · ${dt.failedPolicyFiles[0] || 'policy.rego'}`,
                  }))
                : fallbackTemplateAudit.drifted.map((dt) => ({
                    id: dt.id,
                    name: dt.name,
                    content: dt.content,
                    score: dt.score,
                    detail: `${dt.missingCount} missing OSCAL control(s)`,
                  }))
              ).map((dt) => (
                <div
                  key={dt.id}
                  className="p-2 rounded-lg bg-slate-950/90 border border-amber-800/50 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-slate-200 font-semibold truncate">{dt.name}</div>
                    <div className="text-[10px] text-amber-300/90 tabular-nums truncate">
                      Score {dt.score}% · {dt.detail}
                    </div>
                  </div>
                  {onInspectTemplate && (
                    <button
                      type="button"
                      onClick={() => onInspectTemplate(dt.content, dt.name)}
                      className="px-2 py-1 rounded bg-amber-950/70 hover:bg-amber-900 border border-amber-700 text-amber-200 text-[10px] font-bold cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Remediate
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
