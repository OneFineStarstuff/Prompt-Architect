import React, { useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  Loader2,
  Wrench,
  CheckCircle2,
  Ban,
  Info,
  Download,
} from 'lucide-react';

interface ComplianceFinding {
  id: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  category: string;
  phrase: string;
  issue: string;
  remediation: string;
  suggestedRewrite?: string;
  frameworkRef: string;
}

interface ReviewResponse {
  mode: 'live-gemini' | 'fallback-simulated';
  modelUsed: string;
  templateName: string;
  verdict: 'APPROVED' | 'REVIEW_REQUIRED' | 'BLOCKED';
  score: number;
  summary: string;
  findings: ComplianceFinding[];
  fallbackReason?: string;
  reviewedAtUTC: string;
}

export interface ComplianceReviewSummary {
  verdict: 'APPROVED' | 'REVIEW_REQUIRED' | 'BLOCKED';
  score: number;
  mode: 'live-gemini' | 'fallback-simulated';
  reviewedAtUTC: string;
  findingsCount: number;
  promptSnapshot: string;
}

interface AutomatedComplianceReviewPanelProps {
  promptContent: string;
  templateName?: string;
  jurisdictions?: string[];
  onApplyRewrite: (updatedPrompt: string, reason: string) => void;
  onReviewComplete?: (summary: ComplianceReviewSummary) => void;
}

export const AutomatedComplianceReviewPanel: React.FC<AutomatedComplianceReviewPanelProps> = ({
  promptContent,
  templateName = 'Active Draft',
  jurisdictions = ['EU-AI-ACT', 'DORA', 'NIST-AI-RMF'],
  onApplyRewrite,
  onReviewComplete,
}) => {
  const [isReviewing, setIsReviewing] = useState(false);
  const [result, setResult] = useState<ReviewResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runReview = async () => {
    if (!promptContent.trim()) {
      setError('Add prompt text before running the pre-deployment compliance review.');
      return;
    }
    setError(null);
    setIsReviewing(true);
    try {
      const resp = await fetch('/api/ai-compliance-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptContent,
          templateName,
          jurisdictions,
        }),
      });
      if (!resp.ok) {
        throw new Error(`Review endpoint returned HTTP ${resp.status}`);
      }
      const data = (await resp.json()) as ReviewResponse;
      setResult(data);
      onReviewComplete?.({
        verdict: data.verdict,
        score: data.score,
        mode: data.mode,
        reviewedAtUTC: data.reviewedAtUTC,
        findingsCount: data.findings.length,
        promptSnapshot: promptContent,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to execute compliance review.');
    } finally {
      setIsReviewing(false);
    }
  };

  const applySuggestedPatch = (finding: ComplianceFinding) => {
    if (!finding.suggestedRewrite || !finding.phrase) return;
    if (promptContent.includes(finding.phrase)) {
      const updated = promptContent.replace(finding.phrase, finding.suggestedRewrite);
      onApplyRewrite(updated, `AI compliance fix (${finding.frameworkRef}): replaced flagged phrase`);
      setResult((prev) =>
        prev
          ? {
              ...prev,
              findings: prev.findings.filter((f) => f.id !== finding.id),
            }
          : prev
      );
    } else {
      const updated = `${promptContent.trim()}\n\n### Compliance Remediation (${finding.frameworkRef})\n- ${finding.suggestedRewrite}`;
      onApplyRewrite(updated, `Appended compliance remediation (${finding.frameworkRef})`);
    }
  };

  const exportReviewJson = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${templateName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-ai-compliance-review.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const verdictMeta =
    result?.verdict === 'APPROVED'
      ? { label: 'DEPLOY APPROVED', icon: CheckCircle2, box: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300' }
      : result?.verdict === 'BLOCKED'
      ? { label: 'DEPLOY BLOCKED', icon: Ban, box: 'border-rose-500/40 bg-rose-500/10 text-rose-300' }
      : { label: 'REVIEW REQUIRED', icon: AlertTriangle, box: 'border-amber-500/40 bg-amber-500/10 text-amber-300' };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <ShieldAlert className="h-4 w-4 text-rose-400" />
              <h3 className="text-sm font-semibold text-white">Automated Pre-Deployment AI Compliance Review</h3>
              {result && (
                <span
                  className={`rounded border px-2 py-0.5 text-[10px] font-mono font-semibold ${
                    result.mode === 'live-gemini'
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                      : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                  }`}
                >
                  {result.mode === 'live-gemini' ? 'LIVE GEMINI REVIEW' : 'RULE-BASED FALLBACK'}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Scans <strong className="text-slate-200">{templateName}</strong> for non-compliant phrasing, missing human oversight clauses, overclaims, and secret/PII risks before promoting to production.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isReviewing}
              onClick={() => void runReview()}
              className="flex items-center gap-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-slate-950 cursor-pointer"
            >
              {isReviewing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              {isReviewing ? 'Scanning Prompt...' : 'Run Pre-Deploy Review'}
            </button>
            {result && (
              <button
                type="button"
                onClick={exportReviewJson}
                className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-3 py-2 text-xs text-slate-200 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                JSON
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
            {error}
          </div>
        )}

        {result && (
          <div className={`rounded-lg border p-3 flex flex-wrap items-center justify-between gap-3 ${verdictMeta.box}`}>
            <div className="flex items-start gap-2.5">
              <verdictMeta.icon className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-mono font-bold flex items-center gap-2">
                  <span>{verdictMeta.label}</span>
                  <span className="tabular-nums">· Score {result.score}/100</span>
                </div>
                <p className="text-xs opacity-90 mt-0.5">{result.summary}</p>
                {result.fallbackReason && (
                  <p className="text-[10px] font-mono opacity-75 mt-1">
                    Fallback reason: {result.fallbackReason}
                  </p>
                )}
              </div>
            </div>
            <span className="text-[10px] font-mono opacity-75 tabular-nums">{result.reviewedAtUTC}</span>
          </div>
        )}
      </div>

      {/* Findings */}
      {result && result.findings.length > 0 && (
        <div className="space-y-2.5">
          {result.findings.map((f) => {
            const style =
              f.severity === 'CRITICAL'
                ? 'border-rose-500/40 bg-rose-950/20'
                : f.severity === 'WARNING'
                ? 'border-amber-500/35 bg-amber-950/20'
                : 'border-slate-800 bg-slate-900/60';
            return (
              <div key={f.id} className={`rounded-xl border p-3.5 ${style}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {f.severity === 'CRITICAL' ? (
                        <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
                      ) : f.severity === 'WARNING' ? (
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                      ) : (
                        <Info className="h-3.5 w-3.5 text-cyan-400" />
                      )}
                      <span className="font-semibold text-white">{f.category}</span>
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300">
                        {f.frameworkRef}
                      </span>
                      <span className="font-mono text-[10px] text-slate-400 uppercase">{f.severity}</span>
                    </div>
                    {f.phrase && (
                      <div className="inline-block rounded border border-rose-700/50 bg-slate-950 px-2 py-0.5 font-mono text-[11px] text-rose-200">
                        Flagged: &ldquo;{f.phrase}&rdquo;
                      </div>
                    )}
                    <p className="text-xs text-slate-300">{f.issue}</p>
                    <p className="text-[11px] text-slate-400">
                      <strong className="text-slate-300">Remediation:</strong> {f.remediation}
                    </p>
                  </div>
                  {f.suggestedRewrite && (
                    <button
                      type="button"
                      onClick={() => applySuggestedPatch(f)}
                      className="flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-[11px] font-medium text-emerald-200 hover:bg-emerald-500/25 cursor-pointer shrink-0"
                    >
                      <Wrench className="h-3.5 w-3.5" />
                      Apply Rewrite
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {result && result.findings.length === 0 && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-5 flex items-center gap-3 text-emerald-300">
          <ShieldCheck className="h-5 w-5 shrink-0" />
          <div className="text-xs">
            <div className="font-semibold">Zero non-compliant phrasing detected</div>
            <p className="text-emerald-200/75 mt-0.5">
              This prompt template is clear for regulator-audited deployment.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
