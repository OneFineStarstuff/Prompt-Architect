import React, { useState, useMemo } from 'react';
import {
  Calculator,
  ChevronDown,
  DollarSign,
  Cpu,
  Layers,
  Sparkles,
  Zap,
  TrendingDown,
  X,
  Sliders,
  CheckCircle2,
  Copy,
  Info,
} from 'lucide-react';
import { MODEL_PRICING_CATALOG } from '../../data/modelPricingCatalog';
import { ModelPricingConfig } from '../../types';
import { useToast } from './Toast';

interface TokenEstimatorProps {
  text: string;
  ragContextSnippet?: string;
  isRAGEnabled?: boolean;
  defaultModelId?: string;
  className?: string;
}

export const TokenEstimator: React.FC<TokenEstimatorProps> = ({
  text,
  ragContextSnippet = '',
  isRAGEnabled = false,
  defaultModelId = 'gemini-2.0-flash',
  className = '',
}) => {
  const { addToast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedModelId, setSelectedModelId] = useState<string>(() => {
    return localStorage.getItem('omni_estimator_model') || defaultModelId;
  });
  const [projectedOutputTokens, setProjectedOutputTokens] = useState<number>(() => {
    const saved = localStorage.getItem('omni_estimator_output_tokens');
    return saved ? parseInt(saved, 10) : 1024;
  });
  const [executionVolume, setExecutionVolume] = useState<number>(1000);
  const [useBatchApiDiscount, setUseBatchApiDiscount] = useState<boolean>(false);
  const [includeRAG, setIncludeRAG] = useState<boolean>(isRAGEnabled);

  // Sync includeRAG if prop changes
  React.useEffect(() => {
    setIncludeRAG(isRAGEnabled);
  }, [isRAGEnabled]);

  const selectedModel: ModelPricingConfig = useMemo(() => {
    return (
      MODEL_PRICING_CATALOG.find((m) => m.id === selectedModelId) ||
      MODEL_PRICING_CATALOG[0]
    );
  }, [selectedModelId]);

  // Robust token estimation:
  // Standard tokenization heuristic for modern frontier LLMs:
  // ~4 English characters per token, or ~0.75 words per token + special tokens + formatting
  const calculateTokens = (content: string): number => {
    if (!content || !content.trim()) return 0;
    const charCount = content.length;
    const wordCount = content.trim().split(/\s+/).length;
    // Blend character-based and word-based estimation for high precision
    const charEstimate = charCount / 3.85;
    const wordEstimate = wordCount * 1.32;
    return Math.max(1, Math.ceil((charEstimate + wordEstimate) / 2));
  };

  const promptInputTokens = useMemo(() => calculateTokens(text), [text]);
  const ragTokens = useMemo(
    () => (includeRAG && ragContextSnippet ? calculateTokens(ragContextSnippet) : 0),
    [includeRAG, ragContextSnippet]
  );

  const totalInputTokens = promptInputTokens + ragTokens;

  // Cost calculations
  const singleInputCost = (totalInputTokens / 1_000_000) * selectedModel.inputCostPer1M;
  const singleOutputCost = (projectedOutputTokens / 1_000_000) * selectedModel.outputCostPer1M;
  const singleRequestCost = singleInputCost + singleOutputCost;

  const discountMultiplier = useBatchApiDiscount && selectedModel.batchDiscountPercentage
    ? (100 - selectedModel.batchDiscountPercentage) / 100
    : 1.0;

  const volumeTotalCost = singleRequestCost * executionVolume * discountMultiplier;

  // Context window occupancy
  const contextOccupancyPercent = (totalInputTokens / selectedModel.contextWindow) * 100;

  const handleModelChange = (modelId: string) => {
    setSelectedModelId(modelId);
    localStorage.setItem('omni_estimator_model', modelId);
  };

  const handleOutputTokensChange = (val: number) => {
    setProjectedOutputTokens(val);
    localStorage.setItem('omni_estimator_output_tokens', val.toString());
  };

  const handleCopySummary = () => {
    const summary = `Prompt Cost Projection:
Model: ${selectedModel.name} (${selectedModel.provider})
Input Tokens: ${totalInputTokens.toLocaleString()} (${promptInputTokens.toLocaleString()} prompt${ragTokens ? ` + ${ragTokens.toLocaleString()} RAG` : ''})
Projected Output: ${projectedOutputTokens.toLocaleString()} tokens
Cost per Single Execution: $${singleRequestCost.toFixed(6)}
Projected Cost for ${executionVolume.toLocaleString()} calls: $${volumeTotalCost.toFixed(4)}${useBatchApiDiscount ? ' (Batch 50% applied)' : ''}
Context Usage: ${contextOccupancyPercent.toFixed(3)}% of ${(selectedModel.contextWindow / 1000).toFixed(0)}k limit`;

    navigator.clipboard.writeText(summary);
    addToast('Cost projection summary copied to clipboard.', 'success');
  };

  return (
    <div className={`relative ${className}`}>
      {/* Compact Status Indicator Bar */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="pointer-events-auto flex items-center gap-2.5 text-xs font-mono bg-slate-900/95 hover:bg-slate-850 border border-slate-700/80 hover:border-cyan-500/80 rounded-lg px-3 py-1.5 shadow-xl backdrop-blur-md cursor-pointer transition-all select-none group"
        title="Click to configure model pricing parameters and detailed real-time cost breakdown"
      >
        <div className="flex items-center gap-1.5 text-cyan-400">
          <Calculator className="w-3.5 h-3.5 text-cyan-400 group-hover:rotate-12 transition-transform" />
          <span className="font-bold text-slate-200">
            ~{totalInputTokens.toLocaleString()}{' '}
            <span className="text-[10px] text-slate-400 font-normal">in</span>
          </span>
        </div>

        <div className="w-px h-3.5 bg-slate-700" />

        <div className="flex items-center gap-1 text-[11px] text-indigo-300">
          <Cpu className="w-3 h-3 text-indigo-400" />
          <span className="truncate max-w-[110px] hidden sm:inline">{selectedModel.name}</span>
        </div>

        <div className="w-px h-3.5 bg-slate-700" />

        <div className="flex items-center gap-1 text-emerald-400 font-bold">
          <DollarSign className="w-3 h-3 -mr-0.5" />
          <span>
            {singleRequestCost < 0.0001
              ? singleRequestCost.toFixed(6)
              : singleRequestCost.toFixed(4)}
          </span>
          <span className="text-[9px] text-slate-400 font-normal">/call</span>
        </div>

        <ChevronDown
          className={`w-3 h-3 text-slate-400 group-hover:text-cyan-400 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </div>

      {/* Expanded Interactive Configuration Popover */}
      {isOpen && (
        <div className="pointer-events-auto absolute bottom-10 right-0 z-50 w-[420px] max-w-[92vw] bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-4 flex flex-col gap-3.5 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-2 duration-150">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <div className="flex items-center gap-2">
              <Calculator className="w-4 h-4 text-cyan-400" />
              <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider font-mono">
                Real-Time Token &amp; Cost Estimator
              </h4>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Model Selector */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-semibold text-slate-300 flex items-center justify-between">
              <span className="flex items-center gap-1">
                <Cpu className="w-3 h-3 text-cyan-400" /> Target Model Architecture
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                ${selectedModel.inputCostPer1M.toFixed(2)} in / ${selectedModel.outputCostPer1M.toFixed(2)} out (per 1M)
              </span>
            </label>
            <select
              value={selectedModelId}
              onChange={(e) => handleModelChange(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-cyan-500 font-mono transition-colors"
            >
              {MODEL_PRICING_CATALOG.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.provider}) &bull; ${m.inputCostPer1M}/1M in, ${m.outputCostPer1M}/1M out &bull; [
                  {m.tier}]
                </option>
              ))}
            </select>
          </div>

          {/* Token Breakdown Metric Cards */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 flex flex-col">
              <span className="text-[10px] text-slate-400 font-mono">Prompt Tokens</span>
              <span className="text-xs font-bold text-slate-100 font-mono mt-0.5">
                {promptInputTokens.toLocaleString()}
              </span>
              <span className="text-[9px] text-slate-500 font-mono mt-auto">
                ${singleInputCost.toFixed(6)}
              </span>
            </div>

            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 flex flex-col">
              <span className="text-[10px] text-slate-400 font-mono flex items-center justify-between">
                <span>RAG Tokens</span>
                {ragContextSnippet && (
                  <button
                    type="button"
                    onClick={() => setIncludeRAG(!includeRAG)}
                    className={`text-[8px] px-1 rounded uppercase font-bold ${
                      includeRAG
                        ? 'bg-emerald-950 text-emerald-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {includeRAG ? 'ON' : 'OFF'}
                  </button>
                )}
              </span>
              <span className="text-xs font-bold text-cyan-300 font-mono mt-0.5">
                {ragTokens.toLocaleString()}
              </span>
              <span className="text-[9px] text-slate-500 font-mono mt-auto">
                {includeRAG ? 'Attached' : 'Bypassed'}
              </span>
            </div>

            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 flex flex-col">
              <span className="text-[10px] text-slate-400 font-mono">Proj. Output</span>
              <span className="text-xs font-bold text-indigo-300 font-mono mt-0.5">
                {projectedOutputTokens.toLocaleString()}
              </span>
              <span className="text-[9px] text-slate-500 font-mono mt-auto">
                ${singleOutputCost.toFixed(6)}
              </span>
            </div>
          </div>

          {/* Projected Output Tokens Slider & Presets */}
          <div className="flex flex-col gap-1.5 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
              <span className="flex items-center gap-1">
                <Sliders className="w-3 h-3 text-indigo-400" /> Projected Generation Length:
              </span>
              <span className="text-indigo-300 font-mono font-bold">
                {projectedOutputTokens.toLocaleString()} tokens
              </span>
            </div>

            <input
              type="range"
              min="128"
              max={Math.min(8192, selectedModel.recommendedMaxOutput)}
              step="128"
              value={projectedOutputTokens}
              onChange={(e) => handleOutputTokensChange(parseInt(e.target.value, 10))}
              className="w-full accent-indigo-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
            />

            <div className="flex items-center gap-1.5 pt-1">
              {[256, 512, 1024, 2048, 4096].map((tok) => (
                <button
                  key={tok}
                  type="button"
                  onClick={() => handleOutputTokensChange(tok)}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors ${
                    projectedOutputTokens === tok
                      ? 'bg-indigo-600 text-white font-bold'
                      : 'bg-slate-850 hover:bg-slate-800 text-slate-400'
                  }`}
                >
                  {tok >= 1024 ? `${tok / 1024}k` : tok}
                </button>
              ))}
            </div>
          </div>

          {/* Context Window Capacity Meter */}
          <div className="flex flex-col gap-1">
            <div className="flex justify-between text-[10px] font-mono text-slate-400">
              <span>Context Capacity:</span>
              <span>
                {totalInputTokens.toLocaleString()} / {(selectedModel.contextWindow / 1000).toLocaleString()}k ({contextOccupancyPercent.toFixed(3)}%)
              </span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  contextOccupancyPercent > 80
                    ? 'bg-rose-500'
                    : contextOccupancyPercent > 40
                    ? 'bg-amber-400'
                    : 'bg-emerald-400'
                }`}
                style={{ width: `${Math.min(100, Math.max(1, contextOccupancyPercent))}%` }}
              />
            </div>
          </div>

          {/* Batch Volume & Pricing Projection */}
          <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex flex-col gap-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-slate-300 flex items-center gap-1">
                <Layers className="w-3 h-3 text-emerald-400" /> Batch Projection:
              </span>
              <div className="flex items-center gap-1 font-mono text-[10px]">
                {[1, 100, 1000, 10000, 50000].map((vol) => (
                  <button
                    key={vol}
                    type="button"
                    onClick={() => setExecutionVolume(vol)}
                    className={`px-1.5 py-0.5 rounded ${
                      executionVolume === vol
                        ? 'bg-emerald-600 text-white font-bold'
                        : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {vol >= 1000 ? `${vol / 1000}k` : vol}
                  </button>
                ))}
              </div>
            </div>

            {selectedModel.batchDiscountPercentage && (
              <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
                <label className="flex items-center gap-1.5 text-[10px] text-slate-400 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={useBatchApiDiscount}
                    onChange={(e) => setUseBatchApiDiscount(e.target.checked)}
                    className="rounded bg-slate-900 border-slate-700 text-emerald-500 focus:ring-0"
                  />
                  <span>Apply Batch API (50% Off Asynchronous Queue)</span>
                </label>
                {useBatchApiDiscount && (
                  <span className="text-[10px] text-emerald-400 font-mono font-bold flex items-center gap-0.5">
                    <TrendingDown className="w-3 h-3" /> -50% Savings
                  </span>
                )}
              </div>
            )}

            <div className="flex items-baseline justify-between pt-1 text-slate-200 border-t border-slate-800/80">
              <span className="text-xs font-mono text-slate-400">
                Projected Cost ({executionVolume.toLocaleString()} calls):
              </span>
              <span className="text-sm font-bold font-mono text-emerald-400">
                ${volumeTotalCost < 0.01 ? volumeTotalCost.toFixed(5) : volumeTotalCost.toFixed(3)}
              </span>
            </div>
          </div>

          {/* Action Footer */}
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={handleCopySummary}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white rounded text-[11px] font-mono flex items-center gap-1.5 transition-colors border border-slate-700"
            >
              <Copy className="w-3 h-3 text-cyan-400" /> Copy Estimate Summary
            </button>
            <span className="text-[10px] text-slate-500 font-mono">Real-time tokenizer calc</span>
          </div>
        </div>
      )}
    </div>
  );
};
