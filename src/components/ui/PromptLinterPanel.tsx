import React, { useMemo, useState } from 'react';
import {
  ShieldAlert,
  Braces,
  Coins,
  CheckCircle2,
  AlertTriangle,
  Info,
  Wrench,
  Sparkles,
  Download,
  Filter,
} from 'lucide-react';
import {
  applyAllSafeLintFixes,
  lintPromptTemplate,
  type LintCategory,
  type LintSeverity,
} from '../../utils/promptLinter';

interface PromptLinterPanelProps {
  promptContent: string;
  templateName?: string;
  onApplyPrompt: (updated: string, reason: string) => void;
}

export const PromptLinterPanel: React.FC<PromptLinterPanelProps> = ({
  promptContent,
  templateName = 'Active Prompt',
  onApplyPrompt,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'all' | LintCategory>('all');
  const [severityFilter, setSeverityFilter] = useState<'all' | LintSeverity>('all');

  const report = useMemo(() => lintPromptTemplate(promptContent), [promptContent]);

  const filteredIssues = useMemo(
    () =>
      report.issues.filter((issue) => {
        if (categoryFilter !== 'all' && issue.category !== categoryFilter) return false;
        if (severityFilter !== 'all' && issue.severity !== severityFilter) return false;
        return true;
      }),
    [report.issues, categoryFilter, severityFilter]
  );

  const safeFixCount = report.issues.filter((i) => i.safeAutoFix && i.applyFix).length;

  const handleExportReport = () => {
    const payload = {
      templateName,
      generatedAt: new Date().toISOString(),
      score: report.score,
      estimatedTokens: report.estimatedTokens,
      estimatedWasteTokens: report.estimatedWasteTokens,
      variablesDetected: report.variablesDetected,
      counts: {
        critical: report.criticalCount,
        warning: report.warningCount,
        info: report.infoCount,
      },
      issues: report.issues.map(({ applyFix: _fn, ...rest }) => rest),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${templateName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-lint-report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const scoreTone =
    report.score >= 85
      ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
      : report.score >= 65
        ? 'text-amber-400 border-amber-500/30 bg-amber-500/10'
        : 'text-rose-400 border-rose-500/30 bg-rose-500/10';

  return (
    <div className="space-y-4">
      {/* Header Summary Strip */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-cyan-400" />
              <h3 className="text-sm font-semibold text-white">Real-Time Prompt Linting Engine</h3>
              <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold tabular-nums ${scoreTone}`}>
                Score {report.score}/100
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Continuous static checks for variable schema safety, injection vectors, PII leaks, and token waste.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {safeFixCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  const { updated, appliedCount } = applyAllSafeLintFixes(promptContent);
                  if (appliedCount > 0) {
                    onApplyPrompt(updated, `Applied ${appliedCount} automated lint fix(es)`);
                  }
                }}
                className="flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/25"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Auto-Fix Safe ({safeFixCount})
              </button>
            )}
            <button
              type="button"
              onClick={handleExportReport}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-700/80"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-5">
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
            <div className="text-[11px] uppercase tracking-wider text-slate-500">Critical</div>
            <div className="mt-1 text-lg font-semibold text-rose-400 tabular-nums">{report.criticalCount}</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
            <div className="text-[11px] uppercase tracking-wider text-slate-500">Warnings</div>
            <div className="mt-1 text-lg font-semibold text-amber-400 tabular-nums">{report.warningCount}</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
            <div className="text-[11px] uppercase tracking-wider text-slate-500">Base Tokens</div>
            <div className="mt-1 text-lg font-semibold text-cyan-300 tabular-nums">{report.estimatedTokens}</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
            <div className="text-[11px] uppercase tracking-wider text-slate-500">Token Waste</div>
            <div className="mt-1 text-lg font-semibold text-amber-300 tabular-nums">
              {report.estimatedWasteTokens} <span className="text-xs text-slate-500">({report.wastePercentage}%)</span>
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
            <div className="text-[11px] uppercase tracking-wider text-slate-500">Variables</div>
            <div className="mt-1 text-lg font-semibold text-slate-100 tabular-nums">{report.variablesDetected.length}</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Filter className="mr-1 h-3.5 w-3.5 text-slate-500" />
          {(
            [
              { id: 'all', label: `All (${report.issues.length})` },
              { id: 'security', label: `Security (${report.categoryCounts.security})` },
              { id: 'variable', label: `Variables (${report.categoryCounts.variable})` },
              { id: 'cost', label: `Token Cost (${report.categoryCounts.cost})` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCategoryFilter(item.id)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
                categoryFilter === item.id
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 border border-transparent hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {(['all', 'critical', 'warning', 'info'] as const).map((sev) => (
            <button
              key={sev}
              type="button"
              onClick={() => setSeverityFilter(sev)}
              className={`rounded-md px-2 py-1 text-[11px] capitalize transition ${
                severityFilter === sev
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-500 hover:bg-slate-800/80 hover:text-slate-300'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Findings List */}
      <div className="space-y-2.5">
        {filteredIssues.length === 0 ? (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-5 text-emerald-300">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <div>
              <div className="text-sm font-medium">No findings matching active filter</div>
              <p className="text-xs text-emerald-200/70">
                Your prompt satisfies all active variable schema, security, and token efficiency rules.
              </p>
            </div>
          </div>
        ) : (
          filteredIssues.map((issue) => {
            const sevStyles =
              issue.severity === 'critical'
                ? 'border-rose-500/35 bg-rose-500/5'
                : issue.severity === 'warning'
                  ? 'border-amber-500/30 bg-amber-500/5'
                  : 'border-slate-800 bg-slate-900/60';

            const catIcon =
              issue.category === 'security' ? (
                <ShieldAlert className="h-4 w-4 text-rose-400" />
              ) : issue.category === 'variable' ? (
                <Braces className="h-4 w-4 text-cyan-400" />
              ) : (
                <Coins className="h-4 w-4 text-amber-400" />
              );

            return (
              <div key={issue.id} className={`rounded-xl border p-3.5 ${sevStyles}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5">{catIcon}</div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-white">{issue.title}</span>
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                          {issue.ruleId}
                        </span>
                        <span className="text-[10px] text-slate-500 tabular-nums">Line {issue.line}</span>
                        <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-400">
                          {issue.severity === 'critical' ? (
                            <AlertTriangle className="h-3 w-3 text-rose-400" />
                          ) : issue.severity === 'warning' ? (
                            <AlertTriangle className="h-3 w-3 text-amber-400" />
                          ) : (
                            <Info className="h-3 w-3 text-cyan-400" />
                          )}
                          {issue.severity}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-300">{issue.message}</p>
                      {issue.snippet && (
                        <code className="mt-1.5 inline-block rounded border border-slate-700 bg-slate-950 px-2 py-0.5 font-mono text-[11px] text-amber-200">
                          {issue.snippet}
                        </code>
                      )}
                      <p className="mt-1.5 text-[11px] text-slate-400">
                        <span className="font-medium text-slate-300">Fix guidance:</span> {issue.suggestion}
                      </p>
                    </div>
                  </div>
                  {issue.applyFix && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = issue.applyFix!(promptContent);
                        onApplyPrompt(next, `Applied lint rule ${issue.ruleId}: ${issue.title}`);
                      }}
                      className="flex shrink-0 items-center gap-1.5 rounded-lg border border-cyan-500/35 bg-cyan-500/15 px-2.5 py-1.5 text-[11px] font-medium text-cyan-200 transition hover:bg-cyan-500/25"
                    >
                      <Wrench className="h-3 w-3" />
                      {issue.fixLabel || 'Apply Fix'}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Detected Variables Pill Strip */}
      {report.variablesDetected.length > 0 && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">
          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Detected Runtime Variables ({report.variablesDetected.length})
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {report.variablesDetected.map((v) => (
              <span
                key={v}
                className="rounded-md border border-slate-700 bg-slate-950 px-2 py-0.5 font-mono text-[11px] text-cyan-300"
              >
                {`{{${v}}}`}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
