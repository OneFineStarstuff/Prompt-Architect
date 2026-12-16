import React, { useEffect, useState } from 'react';
import { calculatePromptScore } from '../../utils/promptScorer';
import { ShieldAlert, CheckCircle, AlertTriangle } from 'lucide-react';

interface Props {
  promptText: string;
  hasPersona: boolean;
  onScoreUpdate: (score: number) => void;
}

export const PromptAnalysisComponent: React.FC<Props> = ({ promptText, hasPersona, onScoreUpdate }) => {
  const [analysis, setAnalysis] = useState<{ score: number, issues: string[] }>({ score: 100, issues: [] });

  useEffect(() => {
    const result = calculatePromptScore(promptText, hasPersona);
    setAnalysis(result);
    onScoreUpdate(result.score);
  }, [promptText, hasPersona, onScoreUpdate]);

  const tokenCount = Math.floor(promptText.length / 4);
  const { score, issues } = analysis;

  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-4 px-4 py-3 bg-slate-950 border-t border-slate-800">
      <div className="flex items-center gap-4">
        <div className="text-xs text-slate-500 font-mono">
          Tokens: <span className="text-slate-300 font-bold">~{tokenCount}</span> / 8192
        </div>
        <div className="flex items-center gap-2">
           <span className="text-xs font-bold text-slate-500 uppercase">Governance Readiness:</span>
           <div className="w-24 h-2 bg-slate-800 rounded-full overflow-hidden">
             <div className={`h-full transition-all duration-500 ${score < 50 ? 'bg-red-500' : score < 80 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${score}%` }} />
           </div>
           <span className={`text-xs font-mono font-bold ${score < 50 ? 'text-red-400' : score < 80 ? 'text-amber-400' : 'text-emerald-400'}`}>{score}/100</span>
        </div>
      </div>
      
      {/* Issues tooltip or summary */}
      {issues.length > 0 ? (
        <div className="group relative flex items-center gap-1 cursor-pointer">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-bold text-amber-500">{issues.length} Warning(s)</span>
          <div className="absolute bottom-full right-0 mb-2 w-64 bg-slate-800 border border-slate-700 p-3 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
            <h4 className="text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">Analysis Issues</h4>
            <ul className="text-xs text-slate-400 space-y-1 list-disc pl-4 marker:text-slate-600">
              {issues.map((issue, idx) => <li key={idx}>{issue}</li>)}
            </ul>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-1">
          <CheckCircle className="w-4 h-4 text-emerald-500" />
          <span className="text-xs font-bold text-emerald-500">Fully Compliant</span>
        </div>
      )}
    </div>
  );
};
