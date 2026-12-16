import React, { useState, useMemo } from 'react';
import {
  Calculator,
  DollarSign,
  Cpu,
  Layers,
  Zap,
  Clock,
  TrendingDown,
  Copy,
  CheckCircle2,
  Sliders,
  BarChart2,
  Download
} from 'lucide-react';
import { MODEL_PRICING_CATALOG } from '../../data/modelPricingCatalog';
import { ModelPricingConfig } from '../../types';
import { useToast } from './Toast';

interface TokenCostCalculatorProps {
  promptText: string;
  templateName?: string;
  onSelectModel?: (modelId: string) => void;
}

export const TokenCostCalculator: React.FC<TokenCostCalculatorProps> = ({
  promptText,
  templateName = 'Active Template',
  onSelectModel
}) => {
  const { addToast } = useToast();
  const [selectedModelId, setSelectedModelId] = useState<string>('gemini-2.0-flash');
  const [projectedOutputTokens, setProjectedOutputTokens] = useState<number>(1024);
  const [monthlyQueryVolume, setMonthlyQueryVolume] = useState<number>(50000);
  const [applyBatchDiscount, setApplyBatchDiscount] = useState<boolean>(false);

  // Template Complexity Analysis: evaluates structural depth, placeholders, JSON/code fencing, and governance constraints
  const complexityAnalysis = useMemo(() => {
    const trimmed = promptText.trim();
    const placeholders = Array.from(trimmed.matchAll(/\{\{([a-zA-Z0-9_.-]+)\}\}/g)).map((m) => m[1]);
    const uniquePlaceholders = new Set(placeholders).size;
    const sectionHeaders = (trimmed.match(/^#{1,4}\s/gm) || []).length;
    const bulletRules = (trimmed.match(/^\s*[-*0-9]+[.)]?\s/gm) || []).length;
    const hasReasoningOrSchema = /json|schema|yaml|typescript|step-by-step|chain-of-thought|deliverables/i.test(trimmed);
    const hasGovernanceGuards = /negative constraints|underlying assumptions|nist|eu ai act|worm/i.test(trimmed);

    const rawScore =
      Math.min(28, uniquePlaceholders * 6) +
      Math.min(24, sectionHeaders * 5) +
      Math.min(20, bulletRules * 2) +
      (hasReasoningOrSchema ? 16 : 0) +
      (hasGovernanceGuards ? 12 : 0);

    const score = trimmed.length === 0 ? 0 : Math.min(100, Math.max(12, rawScore));
    const tier = score >= 75 ? 'High Complexity' : score >= 45 ? 'Moderate Complexity' : 'Lightweight';
    const complexityMultiplier = parseFloat((1 + score / 200).toFixed(2));
    const recommendedOutput = Math.min(4096, Math.max(256, Math.round((384 + score * 14) / 128) * 128));

    return {
      score,
      tier,
      uniquePlaceholders,
      sectionHeaders,
      complexityMultiplier,
      recommendedOutput,
    };
  }, [promptText]);

  // Approximate tokens: English text is ~4 chars/token; code/json is ~3.3 chars/token; dynamic variables expand ~32 tokens each
  const estimatedInputTokens = useMemo(() => {
    if (!promptText.trim()) return 0;
    const len = promptText.length;
    const isCodeHeavy = promptText.includes('```') || promptText.includes('{') || promptText.includes('function');
    const ratio = isCodeHeavy ? 3.3 : 4.0;
    const variableExpansionTokens = complexityAnalysis.uniquePlaceholders * 32;
    return Math.max(1, Math.round(len / ratio) + variableExpansionTokens);
  }, [promptText, complexityAnalysis.uniquePlaceholders]);

  const effectiveOutputTokens = useMemo(() => {
    return Math.round(projectedOutputTokens * (0.85 + complexityAnalysis.score / 250));
  }, [projectedOutputTokens, complexityAnalysis.score]);

  const selectedModel = useMemo(() => {
    return MODEL_PRICING_CATALOG.find((m) => m.id === selectedModelId) || MODEL_PRICING_CATALOG[0];
  }, [selectedModelId]);

  // Pricing calculations
  const singleQueryCost = useMemo(() => {
    const discount = applyBatchDiscount ? 0.5 : 1.0;
    const inputCost = (estimatedInputTokens / 1_000_000) * selectedModel.inputCostPer1M;
    const outputCost = (effectiveOutputTokens / 1_000_000) * selectedModel.outputCostPer1M;
    return (inputCost + outputCost) * discount;
  }, [estimatedInputTokens, effectiveOutputTokens, selectedModel, applyBatchDiscount]);

  const monthlyProjectedCost = useMemo(() => {
    return singleQueryCost * monthlyQueryVolume;
  }, [singleQueryCost, monthlyQueryVolume]);

  // Latency estimation in ms
  const estimatedLatencyMs = useMemo(() => {
    const baseTTFT = selectedModel.tier === 'Fast / Lightweight' ? 180 : 450;
    const msPerOutputToken = selectedModel.tier === 'Fast / Lightweight' ? 8 : 22;
    return Math.round(baseTTFT + effectiveOutputTokens * msPerOutputToken);
  }, [selectedModel, effectiveOutputTokens]);

  const handleCopySummary = () => {
    const summary = `Token Cost Calculation for "${templateName}"\nModel: ${selectedModel.name}\nTemplate Complexity: ${complexityAnalysis.score}/100 (${complexityAnalysis.tier}, ${complexityAnalysis.uniquePlaceholders} vars)\nEst. Input Tokens: ${estimatedInputTokens.toLocaleString()} ($${selectedModel.inputCostPer1M}/1M)\nComplexity-Adjusted Output Tokens: ${effectiveOutputTokens.toLocaleString()} ($${selectedModel.outputCostPer1M}/1M)\nSingle Query: $${singleQueryCost.toFixed(6)}\nMonthly (${monthlyQueryVolume.toLocaleString()} calls): $${monthlyProjectedCost.toFixed(2)}\nEst. Latency: ${estimatedLatencyMs}ms`;
    navigator.clipboard.writeText(summary);
    addToast('Cost projection summary copied to clipboard.', 'success');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800 flex-wrap gap-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100 font-mono flex items-center gap-2 flex-wrap">
              <span>Token Cost Calculator &amp; Complexity Forecaster</span>
              <span className="text-[11px] font-mono text-emerald-300 tabular-nums">
                {selectedModel.name} · Complexity {complexityAnalysis.score}/100 ({complexityAnalysis.tier})
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Estimates input/output tokens and projected OpEx by factoring template structural complexity, variable expansion, and anticipated traffic volume.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setProjectedOutputTokens(complexityAnalysis.recommendedOutput);
              addToast(
                `Synced target output tokens to ${complexityAnalysis.recommendedOutput} based on template complexity (${complexityAnalysis.score}/100).`,
                'info'
              );
            }}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-colors border border-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5" /> Auto-Scale Output ({complexityAnalysis.recommendedOutput})
          </button>

          <button
            type="button"
            onClick={handleCopySummary}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-colors border border-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" /> Copy Summary
          </button>
        </div>
      </div>

      {/* Top Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 tabular-nums">
        <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
          <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-cyan-400" /> Est. Tokens (In / Out)
          </span>
          <div className="text-base font-bold font-mono text-slate-100">
            {estimatedInputTokens.toLocaleString()} / {effectiveOutputTokens.toLocaleString()}
          </div>
          <span className="text-[10px] text-slate-500 font-mono">
            {complexityAnalysis.uniquePlaceholders} vars · {complexityAnalysis.complexityMultiplier}x complexity
          </span>
        </div>

        <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
          <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
            <DollarSign className="w-3.5 h-3.5 text-emerald-400" /> Cost / Single Call
          </span>
          <div className="text-base font-bold font-mono text-emerald-300">
            ${singleQueryCost < 0.0001 ? singleQueryCost.toFixed(6) : singleQueryCost.toFixed(4)}
          </div>
          <span className="text-[10px] text-slate-500 font-mono">
            {applyBatchDiscount ? '50% Batch Discount' : 'Standard On-Demand'}
          </span>
        </div>

        <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
          <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-400" /> Est. Latency
          </span>
          <div className="text-base font-bold font-mono text-amber-300">
            {(estimatedLatencyMs / 1000).toFixed(2)}s
          </div>
          <span className="text-[10px] text-slate-500 font-mono">
            {estimatedLatencyMs}ms total turnaround
          </span>
        </div>

        <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
          <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-indigo-400" /> Monthly Projection
          </span>
          <div className="text-base font-bold font-mono text-indigo-300">
            ${monthlyProjectedCost.toFixed(2)}
          </div>
          <span className="text-[10px] text-slate-500 font-mono">
            At {monthlyQueryVolume.toLocaleString()} calls/mo
          </span>
        </div>
      </div>

      {/* Configuration Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        <div>
          <label className="text-xs font-mono text-slate-400 uppercase tracking-wider block mb-1 font-bold">
            Select Active LLM Provider
          </label>
          <select
            value={selectedModelId}
            onChange={(e) => {
              setSelectedModelId(e.target.value);
              if (onSelectModel) onSelectModel(e.target.value);
            }}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 font-mono focus:border-emerald-500 outline-none"
          >
            {MODEL_PRICING_CATALOG.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.provider}) · ${m.inputCostPer1M}/1M in · ${m.outputCostPer1M}/1M out
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-xs font-mono text-slate-400 uppercase tracking-wider font-bold">
              Target Output Tokens: {projectedOutputTokens}
            </label>
            <span className="text-[10px] font-mono text-cyan-400">
              ~{Math.round(projectedOutputTokens * 0.75)} words
            </span>
          </div>
          <input
            type="range"
            min="128"
            max="4096"
            step="128"
            value={projectedOutputTokens}
            onChange={(e) => setProjectedOutputTokens(parseInt(e.target.value, 10))}
            className="w-full accent-emerald-500 h-1.5 bg-slate-950 rounded cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-xs font-mono text-slate-400 uppercase tracking-wider font-bold">
              Monthly Volume: {monthlyQueryVolume.toLocaleString()}
            </label>
            <label className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={applyBatchDiscount}
                onChange={(e) => setApplyBatchDiscount(e.target.checked)}
                className="rounded bg-slate-950 border-slate-700 text-emerald-600 focus:ring-0"
              />
              <span>50% Batch API</span>
            </label>
          </div>
          <input
            type="range"
            min="1000"
            max="500000"
            step="5000"
            value={monthlyQueryVolume}
            onChange={(e) => setMonthlyQueryVolume(parseInt(e.target.value, 10))}
            className="w-full accent-emerald-500 h-1.5 bg-slate-950 rounded cursor-pointer"
          />
        </div>
      </div>

      {/* Multi-Provider Comparative Matrix */}
      <div className="pt-2">
        <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
          <BarChart2 className="w-3.5 h-3.5 text-emerald-400" />
          Multi-Provider Cost &amp; Latency Comparison
        </h4>
        <div className="rounded-lg border border-slate-800 bg-slate-950 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono text-left">
              <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 text-[11px]">
                <tr>
                  <th className="p-2.5">Model / Engine</th>
                  <th className="p-2.5">Provider</th>
                  <th className="p-2.5">Cost / Query</th>
                  <th className="p-2.5">Cost / 10k Calls</th>
                  <th className="p-2.5">Est. Latency</th>
                  <th className="p-2.5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {MODEL_PRICING_CATALOG.slice(0, 6).map((m) => {
                  const qCost =
                    (estimatedInputTokens / 1_000_000) * m.inputCostPer1M +
                    (projectedOutputTokens / 1_000_000) * m.outputCostPer1M;
                  const lat = m.tier === 'Fast / Lightweight' ? 180 + projectedOutputTokens * 8 : 450 + projectedOutputTokens * 22;
                  const isSelected = m.id === selectedModelId;

                  return (
                    <tr
                      key={m.id}
                      className={`hover:bg-slate-900/60 transition-colors ${
                        isSelected ? 'bg-emerald-950/20 text-emerald-200' : ''
                      }`}
                    >
                      <td className="p-2.5 font-bold flex items-center gap-2">
                        {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
                        {m.name}
                      </td>
                      <td className="p-2.5 text-slate-400">{m.provider}</td>
                      <td className="p-2.5 text-emerald-400 font-semibold">
                        ${qCost < 0.0001 ? qCost.toFixed(6) : qCost.toFixed(4)}
                      </td>
                      <td className="p-2.5">${(qCost * 10000).toFixed(2)}</td>
                      <td className="p-2.5 text-slate-400">{(lat / 1000).toFixed(2)}s</td>
                      <td className="p-2.5">
                        <button
                          onClick={() => {
                            setSelectedModelId(m.id);
                            if (onSelectModel) onSelectModel(m.id);
                            addToast(`Active configuration set to ${m.name}.`, 'info');
                          }}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all border ${
                            isSelected
                              ? 'bg-emerald-600 text-white border-emerald-500'
                              : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-white'
                          }`}
                        >
                          {isSelected ? 'Active' : 'Select'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
