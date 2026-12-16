import React, { useState } from 'react';
import { ShieldCheck, ShieldAlert, AlertTriangle, CheckCircle2, ShieldX, Sparkles, ChevronDown, ChevronUp, Lock } from 'lucide-react';
import { evaluatePromptSafety, sanitizePromptContent, VulnerabilityFinding } from '../../utils/safetyScorer';

interface SafetyScoreWidgetProps {
  promptText: string;
  onApplySanitized?: (sanitizedText: string) => void;
  compact?: boolean;
}

export const SafetyScoreWidget: React.FC<SafetyScoreWidgetProps> = ({ promptText, onApplySanitized, compact = false }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const evaluation = evaluatePromptSafety(promptText);
  const { safetyScore, riskTier, findings, isDeployable, positiveDefenses } = evaluation;

  const getTierColor = () => {
    switch (riskTier) {
      case 'SAFE':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
      case 'CAUTION':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      case 'HIGH_RISK':
        return 'text-orange-400 bg-orange-500/10 border-orange-500/30';
      case 'CRITICAL_VULNERABILITY':
        return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
    }
  };

  const getSeverityBadge = (severity: VulnerabilityFinding['severity']) => {
    switch (severity) {
      case 'CRITICAL':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-900/60 text-rose-300 border border-rose-700/50">CRITICAL</span>;
      case 'HIGH':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-900/60 text-orange-300 border border-orange-700/50">HIGH</span>;
      case 'MEDIUM':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-900/60 text-amber-300 border border-amber-700/50">MEDIUM</span>;
      case 'LOW':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-900/60 text-blue-300 border border-blue-700/50">LOW</span>;
    }
  };

  const handleSanitize = () => {
    if (!onApplySanitized) return;
    const cleaned = sanitizePromptContent(promptText, findings);
    onApplySanitized(cleaned);
  };

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-mono font-bold ${getTierColor()}`}>
          {riskTier === 'SAFE' ? (
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          ) : riskTier === 'CRITICAL_VULNERABILITY' ? (
            <ShieldX className="w-3.5 h-3.5 text-rose-400" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          )}
          <span>Safety: {safetyScore}/100</span>
        </div>
        {findings.length > 0 && (
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-950/80 text-rose-300 border border-rose-800">
            {findings.length} Injection Risk{findings.length > 1 ? 's' : ''}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-lg flex flex-col gap-3">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className={`p-2 rounded-lg border ${getTierColor()}`}>
            {riskTier === 'SAFE' ? (
              <ShieldCheck className="w-5 h-5" />
            ) : riskTier === 'CRITICAL_VULNERABILITY' ? (
              <ShieldX className="w-5 h-5" />
            ) : (
              <ShieldAlert className="w-5 h-5" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-bold text-slate-100">Real-Time Compliance & Injection Engine</h4>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getTierColor()}`}>
                {riskTier.replace('_', ' ')}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Evaluates draft prompts against defined safety guidelines and highlights potential vulnerabilities before deployment.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xs text-slate-400">Safety Score</div>
            <div className={`text-xl font-mono font-bold ${safetyScore >= 85 ? 'text-emerald-400' : safetyScore >= 70 ? 'text-amber-400' : 'text-rose-400'}`}>
              {safetyScore}
              <span className="text-xs text-slate-500 font-normal"> / 100</span>
            </div>
          </div>

          <div className="w-16 h-2 bg-slate-800 rounded-full overflow-hidden self-center hidden sm:block">
            <div
              className={`h-full transition-all duration-500 ${safetyScore >= 85 ? 'bg-emerald-500' : safetyScore >= 70 ? 'bg-amber-500' : 'bg-rose-500'}`}
              style={{ width: `${safetyScore}%` }}
            />
          </div>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
            title="Toggle Details"
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Deployment Status Pill & Quick Action */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-medium">Deployment Status:</span>
          {isDeployable ? (
            <span className="inline-flex items-center gap-1 text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800">
              <CheckCircle2 className="w-3.5 h-3.5" /> Deployment Approved
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-rose-400 font-bold bg-rose-950/60 px-2 py-0.5 rounded border border-rose-800">
              <Lock className="w-3.5 h-3.5" /> Blocked by Policy
            </span>
          )}
          {findings.length > 0 && (
            <span className="text-slate-400">
              — <strong className="text-rose-400">{findings.length}</strong> pattern violation(s) flagged
            </span>
          )}
        </div>

        {findings.length > 0 && onApplySanitized && (
          <button
            onClick={handleSanitize}
            className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/40 rounded-md font-semibold text-xs transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Neutralize Directives & Add Constraints
          </button>
        )}
      </div>

      {/* Expanded Vulnerability Findings Details */}
      {isExpanded && (
        <div className="mt-2 pt-3 border-t border-slate-800 space-y-3">
          {findings.length > 0 ? (
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Flagged Injection Vulnerabilities ({findings.length})
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {findings.map((f) => (
                  <div key={f.id} className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getSeverityBadge(f.severity)}
                        <span className="font-bold text-slate-200">{f.title}</span>
                      </div>
                      <span className="font-mono text-slate-500 text-[10px]">Category: {f.category}</span>
                    </div>

                    <div className="bg-rose-950/30 border border-rose-900/40 rounded p-1.5 font-mono text-[11px] text-rose-300">
                      <span className="text-slate-500">Matched Directive: </span>
                      &quot;{f.matchedSnippet}&quot;
                    </div>

                    <p className="text-slate-400 text-[11px]">
                      <strong className="text-slate-300">Remediation:</strong> {f.recommendation}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-3 bg-emerald-950/20 border border-emerald-900/40 rounded-lg text-xs text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>No injection vulnerabilities or jailbreak patterns detected in the current draft.</span>
            </div>
          )}

          {/* Positive Defense Checklist */}
          {positiveDefenses.length > 0 && (
            <div className="pt-2">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Active Governance Defenses
              </div>
              <div className="flex flex-wrap gap-1.5">
                {positiveDefenses.map((defense, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1 text-[11px] text-emerald-400 bg-emerald-950/40 border border-emerald-800/60 px-2 py-0.5 rounded">
                    <CheckCircle2 className="w-3 h-3" /> {defense}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
