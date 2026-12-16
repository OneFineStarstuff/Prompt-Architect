import React, { useMemo } from 'react';
import {
  Terminal,
  Wand2,
  RotateCcw,
  Copy,
  Check,
  ArrowRight,
  Braces,
} from 'lucide-react';
import {
  parsePromptPlaceholders,
  interpolatePromptPlaceholders,
} from '../../utils/promptVariableParser';

interface TemplateLibraryLivePreviewProps {
  templateId: string;
  templateTitle: string;
  promptContent: string;
  parameters?: string[];
  parameterDescriptions?: Record<string, string>;
  placeholderValues: Record<string, string>;
  onPlaceholderChange: (param: string, value: string) => void;
  onResetPlaceholders: () => void;
  onFillSamplePlaceholders: (detectedParams: string[]) => void;
  onCopyCompiled: (compiledText: string) => void;
  onUseCompiledPrompt?: (compiledText: string) => void;
  copied?: boolean;
}

export const TemplateLibraryLivePreview: React.FC<TemplateLibraryLivePreviewProps> = ({
  templateTitle,
  promptContent,
  parameters = [],
  parameterDescriptions = {},
  placeholderValues,
  onPlaceholderChange,
  onResetPlaceholders,
  onFillSamplePlaceholders,
  onCopyCompiled,
  onUseCompiledPrompt,
  copied = false,
}) => {
  const parsed = useMemo(() => parsePromptPlaceholders(promptContent), [promptContent]);

  const effectiveParams = useMemo(() => {
    const merged = new Set<string>(parameters);
    parsed.fields.forEach((f) => merged.add(f.name));
    return Array.from(merged);
  }, [parameters, parsed.fields]);

  const compiledPrompt = useMemo(
    () => interpolatePromptPlaceholders(promptContent, placeholderValues, parsed.fields),
    [promptContent, placeholderValues, parsed.fields]
  );

  const previewTokens = useMemo(() => {
    if (!promptContent) return [];
    const regex = /(\{\{\s*[a-zA-Z0-9_.-]+(?:\s*(?::|\|)\s*[^{}\n]+)?\s*\}\}|\{[a-zA-Z_][a-zA-Z0-9_.-]*(?:\s*(?::|\|)\s*[^{}\n"']{0,60})?\})/g;
    const parts = promptContent.split(regex);
    return parts.map((part, idx) => {
      if (!part) return { key: idx, type: 'text' as const, text: '' };
      const doubleMatch = part.match(/^\{\{\s*([a-zA-Z0-9_.-]+)(?:\s*(?::|\|)\s*([^{}\n]+))?\s*\}\}$/);
      const singleMatch =
        !doubleMatch && part.match(/^\{([a-zA-Z_][a-zA-Z0-9_.-]*)(?:\s*(?::|\|)\s*([^{}\n"']{0,60}))?\}$/);
      const match = doubleMatch || singleMatch;
      if (!match) {
        return { key: idx, type: 'text' as const, text: part };
      }
      const paramName = match[1].trim();
      const fieldMeta = parsed.fields.find((f) => f.name === paramName);
      const userVal = placeholderValues[paramName]?.trim();
      const resolvedVal = userVal || fieldMeta?.defaultValue?.trim() || '';
      if (resolvedVal) {
        return {
          key: idx,
          type: 'filled' as const,
          param: paramName,
          text: resolvedVal,
          isDefault: !userVal && Boolean(fieldMeta?.defaultValue),
        };
      }
      return { key: idx, type: 'missing' as const, param: paramName, text: part };
    });
  }, [promptContent, placeholderValues, parsed.fields]);

  const filledCount = useMemo(
    () =>
      effectiveParams.filter((p) => {
        const val = placeholderValues[p]?.trim();
        const def = parsed.fields.find((f) => f.name === p)?.defaultValue?.trim();
        return Boolean(val || def);
      }).length,
    [effectiveParams, placeholderValues, parsed.fields]
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-xs font-bold text-slate-200 font-mono flex items-center gap-1.5 tabular-nums">
          <Terminal className="w-3.5 h-3.5 text-emerald-400" />
          <span>
            Live Variable Injection Preview ({filledCount}/{effectiveParams.length} filled)
          </span>
        </span>
        <div className="flex items-center gap-2">
          {effectiveParams.length > 0 && (
            <button
              type="button"
              onClick={() => onFillSamplePlaceholders(effectiveParams)}
              className="px-2 py-0.5 rounded bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-700 text-indigo-300 text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
              title="Populate all placeholders with realistic domain sample values"
            >
              <Wand2 className="w-3 h-3" />
              <span>Fill Sample Values</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onCopyCompiled(compiledPrompt)}
            className="text-[11px] font-mono text-cyan-400 hover:text-white flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Copy Compiled</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Live Placeholder Substitution Inputs */}
      {effectiveParams.length > 0 ? (
        <div className="grid grid-cols-1 gap-1.5 bg-slate-900/70 border border-slate-800 rounded-xl p-2.5">
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
            <span className="flex items-center gap-1">
              <Braces className="w-3 h-3 text-cyan-400" />
              <span>Detected Template Variables — edit to preview final prompt</span>
            </span>
            <button
              type="button"
              onClick={onResetPlaceholders}
              className="text-slate-400 hover:text-slate-200 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-2.5 h-2.5" /> Reset
            </button>
          </div>
          {effectiveParams.map((param) => {
            const val = placeholderValues[param] || '';
            const fieldMeta = parsed.fields.find((f) => f.name === param);
            const desc = parameterDescriptions[param] || fieldMeta?.hint || `Enter ${param}...`;
            return (
              <div key={param} className="flex items-center gap-2">
                <span
                  className="text-[10px] font-mono text-emerald-400 w-36 truncate shrink-0"
                  title={desc}
                >
                  {`{{${param}}}`}
                </span>
                {fieldMeta?.inputType === 'textarea' ? (
                  <textarea
                    rows={2}
                    value={val}
                    onChange={(e) => onPlaceholderChange(param, e.target.value)}
                    placeholder={desc}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-200 outline-none focus:border-emerald-500 font-mono resize-y"
                  />
                ) : (
                  <input
                    type={fieldMeta?.inputType === 'number' ? 'number' : 'text'}
                    value={val}
                    onChange={(e) => onPlaceholderChange(param, e.target.value)}
                    placeholder={desc}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-200 outline-none focus:border-emerald-500 font-mono"
                  />
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="px-3 py-2 rounded-lg bg-slate-900/60 border border-slate-800 text-[11px] font-mono text-slate-400">
          No <code>{'{{variables}}'}</code> detected in &quot;{templateTitle}&quot; — static prompt ready for immediate use.
        </div>
      )}

      {/* Highlighted Live Rendered Prompt Output */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-xs font-mono text-slate-200 whitespace-pre-wrap max-h-72 overflow-y-auto leading-relaxed">
        {previewTokens.map((tok) => {
          if (tok.type === 'filled') {
            return (
              <span
                key={tok.key}
                title={`Substituted {{${tok.param}}}${tok.isDefault ? ' (default)' : ''}`}
                className="bg-emerald-950/80 text-emerald-300 border border-emerald-700/70 rounded px-1 py-0.5 font-semibold"
              >
                {tok.text}
              </span>
            );
          }
          if (tok.type === 'missing') {
            return (
              <span
                key={tok.key}
                title={`Unfilled variable: {{${tok.param}}}`}
                className="bg-amber-950/70 text-amber-300 border border-amber-700/70 rounded px-1 py-0.5"
              >
                {tok.text}
              </span>
            );
          }
          return <React.Fragment key={tok.key}>{tok.text}</React.Fragment>;
        })}
      </div>

      {onUseCompiledPrompt && (
        <div className="flex items-center justify-between gap-2 pt-1 text-[11px] font-mono">
          <span className="text-slate-400 tabular-nums">
            ~{Math.max(1, Math.ceil(compiledPrompt.length / 4))} estimated tokens after substitution
          </span>
          <button
            type="button"
            onClick={() => onUseCompiledPrompt(compiledPrompt)}
            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Use Injected Prompt</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
};
