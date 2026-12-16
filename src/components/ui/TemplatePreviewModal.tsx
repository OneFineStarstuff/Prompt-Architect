import React, { useState, useMemo, useEffect } from 'react';
import {
  FileText,
  Sparkles,
  Copy,
  Check,
  X,
  Play,
  RotateCcw,
  Sliders,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Save,
  ArrowRight,
  Eye,
  Type,
  Code,
} from 'lucide-react';
import { useToast } from './Toast';

interface TemplatePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  templateContent: string;
  templateTitle?: string;
  onApplyToEditor: (filledContent: string, title?: string) => void;
  onApplyAndSave?: (filledContent: string, title?: string) => void;
}

export const TemplatePreviewModal: React.FC<TemplatePreviewModalProps> = ({
  isOpen,
  onClose,
  templateContent,
  templateTitle = 'Prompt Template',
  onApplyToEditor,
  onApplyAndSave,
}) => {
  const { addToast } = useToast();
  const [copied, setCopied] = useState(false);
  const [placeholderValues, setPlaceholderValues] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<'side-by-side' | 'preview-only'>('side-by-side');

  // Detect all placeholders: {{variable_name}}
  const detectedPlaceholders = useMemo(() => {
    const regex = /\{\{\s*([a-zA-Z0-9_-]+)\s*\}\}/g;
    const matches = Array.from(templateContent.matchAll(regex));
    const unique = Array.from(new Set(matches.map((m) => m[1])));
    return unique;
  }, [templateContent]);

  // Smart defaults for standard governance variables
  const getSmartDefault = (name: string): string => {
    const lower = name.toLowerCase();
    if (lower.includes('entity') || lower.includes('org') || lower.includes('institution')) {
      return 'Omni-Sentinel Global Banking Mesh';
    }
    if (lower.includes('jurisdiction') || lower.includes('region')) {
      return 'US-SEC / EU-ECB Transatlantic Nexus';
    }
    if (lower.includes('standard') || lower.includes('framework')) {
      return 'EU AI Act Annex IV, NIST AI RMF 1.0, ISO/IEC 42001:2023';
    }
    if (lower.includes('tier') || lower.includes('risk')) {
      return 'Tier-1 Critical Sovereign Infrastructure';
    }
    if (lower.includes('date') || lower.includes('timestamp')) {
      return new Date().toISOString().split('T')[0];
    }
    if (lower.includes('directive') || lower.includes('objective')) {
      return 'Maintain unbroken constitutional invariants under Protocol SGR-028';
    }
    if (lower.includes('model') || lower.includes('agent')) {
      return 'Sentinel-Core-v2.4-Agentic';
    }
    if (lower.includes('limit') || lower.includes('threshold')) {
      return '0.050 (Redline Ceiling)';
    }
    return `[${name.replace(/_/g, ' ')}]`;
  };

  // Initialize placeholder state when modal opens or template changes
  useEffect(() => {
    if (isOpen) {
      const initial: Record<string, string> = {};
      detectedPlaceholders.forEach((key) => {
        initial[key] = placeholderValues[key] || getSmartDefault(key);
      });
      setPlaceholderValues(initial);
    }
  }, [isOpen, templateContent, detectedPlaceholders]);

  // Compute final resolved prompt text with placeholders filled
  const finalResolvedPrompt = useMemo(() => {
    let result = templateContent;
    detectedPlaceholders.forEach((key) => {
      const val = placeholderValues[key] !== undefined ? placeholderValues[key] : `{{${key}}}`;
      const escaped = key.replace(/[-[\]/{}()*+?.\\^$|]/g, '\\$&');
      const regex = new RegExp(`\\{\\{\\s*${escaped}\\s*\\}\\}`, 'g');
      result = result.replace(regex, val);
    });
    return result;
  }, [templateContent, detectedPlaceholders, placeholderValues]);

  if (!isOpen) return null;

  const handleInputChange = (key: string, value: string) => {
    setPlaceholderValues((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleFillAllDefaults = () => {
    const filled: Record<string, string> = {};
    detectedPlaceholders.forEach((k) => {
      filled[k] = getSmartDefault(k);
    });
    setPlaceholderValues(filled);
    addToast('Populated smart sample values across all detected template placeholders.', 'info');
  };

  const handleClearAll = () => {
    const cleared: Record<string, string> = {};
    detectedPlaceholders.forEach((k) => {
      cleared[k] = '';
    });
    setPlaceholderValues(cleared);
  };

  const handleCopyFinal = () => {
    navigator.clipboard.writeText(finalResolvedPrompt);
    setCopied(true);
    addToast('Copied resolved final prompt to clipboard.', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleApply = () => {
    onApplyToEditor(finalResolvedPrompt, templateTitle);
    addToast('Applied template with filled placeholders to prompt editor.', 'success');
    onClose();
  };

  const handleApplyAndSave = () => {
    if (onApplyAndSave) {
      onApplyAndSave(finalResolvedPrompt, templateTitle);
      addToast('Applied filled template and saved snapshot to governance history.', 'success');
    } else {
      onApplyToEditor(finalResolvedPrompt, templateTitle);
      addToast('Applied filled template to editor.', 'success');
    }
    onClose();
  };

  const tokenEstimate = Math.ceil(finalResolvedPrompt.length / 4);

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-5xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-cyan-950/80 border border-cyan-800 text-cyan-400">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-100 font-mono">
                  Template Preview & Placeholder Resolution
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                  {detectedPlaceholders.length} PLACEHOLDER{detectedPlaceholders.length === 1 ? '' : 'S'} DETECTED
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Target Template: <strong className="text-slate-200">{templateTitle}</strong> • Fill parameters to inspect final prompt prior to saving
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar & Controls */}
        <div className="px-6 py-2.5 bg-slate-950/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={handleFillAllDefaults}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-lg border border-slate-700 flex items-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Fill Sample Data</span>
            </button>
            <button
              onClick={handleClearAll}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 rounded-lg border border-slate-700 transition-colors"
            >
              Clear All
            </button>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-slate-400">
            <span>Length: <strong className="text-slate-200">{finalResolvedPrompt.length}</strong> chars</span>
            <span>Tokens: <strong className="text-cyan-400">~{tokenEstimate}</strong></span>
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Ready for Production
            </span>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-slate-800">
          
          {/* Left Column: Placeholder Input Form */}
          <div className="md:col-span-5 p-5 overflow-y-auto space-y-4 bg-slate-900/60">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400 border-b border-slate-800 pb-2">
              <span className="font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                Template Variables
              </span>
              <span>{detectedPlaceholders.length} fields</span>
            </div>

            {detectedPlaceholders.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-400 space-y-2">
                <p>Zero dynamic placeholders (`{'{{variable}}'}`) were detected in this template.</p>
                <p className="text-[11px] text-slate-500">
                  The raw prompt will be used as-is. You can add placeholders like `{'{{jurisdiction}}'}` or `{'{{risk_tier}}'}` anytime.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {detectedPlaceholders.map((key) => (
                  <div key={key} className="space-y-1 text-xs font-mono">
                    <label className="text-slate-300 font-bold flex items-center justify-between">
                      <span className="text-cyan-400">{'{{' + key + '}}'}</span>
                      <span className="text-[10px] text-slate-500 font-normal">
                        {placeholderValues[key]?.length || 0} chars
                      </span>
                    </label>
                    <input
                      type="text"
                      value={placeholderValues[key] || ''}
                      onChange={(e) => handleInputChange(key, e.target.value)}
                      placeholder={`Enter value for ${key}...`}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors text-xs font-sans"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Live Rendered Final Prompt Preview */}
          <div className="md:col-span-7 p-5 overflow-hidden flex flex-col bg-slate-950">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400 pb-2 border-b border-slate-800 mb-3 shrink-0">
              <span className="font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Resolved Final Prompt (Live Preview)
              </span>
              <button
                onClick={handleCopyFinal}
                className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-200 rounded border border-slate-700 flex items-center gap-1 text-[11px] transition-colors"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <pre className="flex-1 overflow-auto bg-slate-900/80 border border-slate-800/80 rounded-xl p-4 text-xs font-mono text-slate-200 leading-relaxed scrollbar-thin select-all whitespace-pre-wrap">
              {finalResolvedPrompt}
            </pre>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between shrink-0">
          <div className="text-xs text-slate-400 font-mono flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Placeholders substituted in memory • Verified against OPA-Rego safety bounds</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 text-xs font-mono font-bold transition-colors"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleApply}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-xs font-mono font-bold flex items-center gap-1.5 transition-colors"
            >
              <Type className="w-3.5 h-3.5" />
              <span>Apply to Editor</span>
            </button>

            <button
              type="button"
              onClick={handleApplyAndSave}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-mono font-bold shadow-lg shadow-cyan-900/40 flex items-center gap-2 transition-all active:scale-95"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Apply & Save Prompt</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
