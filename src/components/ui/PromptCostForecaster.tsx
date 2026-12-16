import React, { useState, useMemo } from 'react';
import { TrendingUp, Check } from 'lucide-react';
import { MODEL_PRICING_CATALOG } from '../../data/modelPricingCatalog';

interface PromptCostForecasterProps {
  promptText: string;
  className?: string;
}

export const PromptCostForecaster: React.FC<PromptCostForecasterProps> = ({
  promptText,
  className = ''
}) => {
  const [qpm, setQpm] = useState<number>(30);
  const [avgOutputTokens, setAvgOutputTokens] = useState<number>(850);
  const [selectedModelIds, setSelectedModelIds] = useState<string[]>([
    'gemini-2.0-flash',
    'claude-3-5-sonnet',
    'gpt-4o',
  ]);

  // Input tokens & structural complexity estimation from active template
  const inputTokens = useMemo(() => {
    return Math.max(1, Math.round((promptText || '').length / 3.8));
  }, [promptText]);

  const complexityScore = useMemo(() => {
    const placeholderCount = (promptText.match(/\{\{[^}]+\}\}/g) || []).length;
    const sectionCount = (promptText.match(/^#{1,3}\s+/gm) || []).length;
    const raw =
      (inputTokens / 1200) * 45 +
      placeholderCount * 7 +
      sectionCount * 6 +
      (avgOutputTokens / 1500) * 25;
    return Math.min(100, Math.max(12, Math.round(raw)));
  }, [promptText, inputTokens, avgOutputTokens]);

  const dailyQueries = qpm * 60 * 24;
  const monthlyQueries = dailyQueries * 30;

  const toggleProvider = (id: string) => {
    setSelectedModelIds((prev) => {
      if (prev.includes(id)) {
        return prev.length === 1 ? prev : prev.filter((m) => m !== id);
      }
      return [...prev, id];
    });
  };

  const forecasts = useMemo(() => {
    return MODEL_PRICING_CATALOG.filter((m) => selectedModelIds.includes(m.id)).map((model) => {
      const singleCost =
        (inputTokens / 1_000_000) * model.inputCostPer1M +
        (avgOutputTokens / 1_000_000) * model.outputCostPer1M;
      const dailyCost = singleCost * dailyQueries;
      const monthlyCost = singleCost * monthlyQueries;
      const estTTFT =
        model.tier === 'Fast / Lightweight' ? 140 : model.tier === 'Reasoning' ? 520 : 340;
      const perTokenMs =
        model.tier === 'Fast / Lightweight' ? 6 : model.tier === 'Reasoning' ? 24 : 16;
      const complexityOverheadMs = Math.round(complexityScore * 2.2);
      const estTotalLatencyMs = estTTFT + Math.round(avgOutputTokens * perTokenMs) + complexityOverheadMs;

      return {
        model,
        singleCost,
        dailyCost,
        monthlyCost,
        estTTFT,
        estTotalLatencyMs,
      };
    });
  }, [selectedModelIds, inputTokens, avgOutputTokens, dailyQueries, monthlyQueries, complexityScore]);

  const primaryForecast = forecasts[0];

  return (
    <div className={`p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-xl space-y-4 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wider">
              Prompt Cost &amp; Latency Forecaster
            </h4>
            <span className="text-[11px] text-slate-400 font-mono tabular-nums">
              Complexity Score: {complexityScore}/100 · {inputTokens} est. input tokens · {monthlyQueries.toLocaleString()} calls/mo
            </span>
          </div>
        </div>
      </div>

      {/* Multi-Provider Selection Chips */}
      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
        {MODEL_PRICING_CATALOG.map((m) => {
          const active = selectedModelIds.includes(m.id);
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => toggleProvider(m.id)}
              className={`px-2.5 py-1 rounded-lg border flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-indigo-600/20 border-indigo-500 text-indigo-200 font-bold'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {active && <Check className="w-3 h-3 text-indigo-400" />}
              <span>{m.name}</span>
            </button>
          );
        })}
      </div>

      {/* Primary Summary Strip */}
      {primaryForecast && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 font-mono tabular-nums">
          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
            <span className="text-[10px] text-slate-400 block">Primary Single Query</span>
            <span className="text-sm font-bold text-emerald-400">
              ${primaryForecast.singleCost < 0.001 ? primaryForecast.singleCost.toFixed(5) : primaryForecast.singleCost.toFixed(4)}
            </span>
            <span className="text-[10px] text-slate-500 block">
              {inputTokens} in / {avgOutputTokens} out
            </span>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
            <span className="text-[10px] text-slate-400 block">Daily OpEx ({primaryForecast.model.name.split(' ')[0]})</span>
            <span className="text-sm font-bold text-indigo-300">
              ${primaryForecast.dailyCost.toFixed(2)}
            </span>
            <span className="text-[10px] text-slate-500 block">
              {dailyQueries.toLocaleString()} calls/day
            </span>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
            <span className="text-[10px] text-slate-400 block">Monthly Run Rate</span>
            <span className="text-sm font-bold text-amber-300">
              ${primaryForecast.monthlyCost.toFixed(2)}
            </span>
            <span className="text-[10px] text-slate-500 block">
              {monthlyQueries.toLocaleString()} calls/mo
            </span>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
            <span className="text-[10px] text-slate-400 block">Est. API Latency</span>
            <span className="text-sm font-bold text-cyan-300">
              {(primaryForecast.estTotalLatencyMs / 1000).toFixed(2)}s
            </span>
            <span className="text-[10px] text-slate-500 block">
              TTFT: {primaryForecast.estTTFT}ms
            </span>
          </div>
        </div>
      )}

      {/* Multi-Provider Forecast Table */}
      <div className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950">
        <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 text-[11px]">
              <th className="py-2 px-3">LLM Provider</th>
              <th className="py-2 px-3 text-right">TTFT</th>
              <th className="py-2 px-3 text-right">Est. Latency</th>
              <th className="py-2 px-3 text-right">Daily OpEx</th>
              <th className="py-2 px-3 text-right">Monthly OpEx</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {forecasts.map((f) => (
              <tr key={f.model.id} className="hover:bg-slate-900/60">
                <td className="py-2 px-3">
                  <div className="font-semibold text-slate-100">{f.model.name}</div>
                  <div className="text-[10px] text-slate-500">{f.model.provider} · {f.model.tier}</div>
                </td>
                <td className="py-2 px-3 text-right text-slate-300">{f.estTTFT} ms</td>
                <td className="py-2 px-3 text-right text-cyan-300">
                  {(f.estTotalLatencyMs / 1000).toFixed(2)} s
                </td>
                <td className="py-2 px-3 text-right text-indigo-300">${f.dailyCost.toFixed(2)}</td>
                <td className="py-2 px-3 text-right text-emerald-400 font-bold">${f.monthlyCost.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Traffic & Concurrency Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        <div>
          <div className="flex justify-between items-center text-xs font-mono text-slate-300 mb-1 tabular-nums">
            <span>Anticipated Load: <strong>{qpm} QPM</strong></span>
            <span className="text-slate-400">{(qpm / 60).toFixed(2)} QPS</span>
          </div>
          <input
            type="range"
            min="1"
            max="300"
            step="5"
            value={qpm}
            onChange={(e) => setQpm(parseInt(e.target.value, 10))}
            className="w-full accent-indigo-500 h-1.5 bg-slate-950 rounded cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between items-center text-xs font-mono text-slate-300 mb-1 tabular-nums">
            <span>Avg Output Length: <strong>{avgOutputTokens} Tokens</strong></span>
            <span className="text-slate-400">~{Math.round(avgOutputTokens * 0.75)} words</span>
          </div>
          <input
            type="range"
            min="100"
            max="3000"
            step="50"
            value={avgOutputTokens}
            onChange={(e) => setAvgOutputTokens(parseInt(e.target.value, 10))}
            className="w-full accent-indigo-500 h-1.5 bg-slate-950 rounded cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};
