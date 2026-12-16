import React, { useState, useMemo } from 'react';
import {
  Eye,
  Copy,
  Check,
  Download,
  Sparkles,
  RotateCcw,
  Sliders,
  FileCode,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  FileText,
  FileJson,
  Layers,
  Zap,
  BookOpen,
} from 'lucide-react';
import { useToast } from './Toast';
import { parsePromptPlaceholders, interpolatePromptPlaceholders } from '../../utils/promptVariableParser';

export interface PromptLivePreviewProps {
  promptText: string;
  knownVariables?: string[];
  activePersonaName?: string;
  onApplyToEditor?: (text: string) => void;
  className?: string;
  isRAGEnabled?: boolean;
  linkedRAGDocCount?: number;
  ragContextSnippet?: string;
}

interface ScenarioPreset {
  id: string;
  name: string;
  category: string;
  description: string;
  values: Record<string, string>;
}

const PRESET_SCENARIOS: ScenarioPreset[] = [
  {
    id: 'gov_infra',
    name: '2026 Critical Infrastructure & DevSecOps',
    category: 'Gov & Infra',
    description: 'NIST 2026 Profile & Zero-Trust Telemetry configuration',
    values: {
      topic: 'Autonomous SCADA Isolation and Quantum-Resistant Grid Telemetry',
      target_audience: 'National Cyber Security Directorate & Industrial SRE Leads',
      compliance_standard: 'NIST AI RMF 1.0 & 2026 Critical Infrastructure Profile',
      risk_level: 'Critical Tier-1 (C-SRI: 0.284)',
      system_id: 'GRID-SENTINEL-ALPHA-09',
      data_input: 'East Synchronous Grid: 59.984 Hz, Packet Drop 0.002%, ML-DSA Active',
      negative_constraints: 'Zero unverified commands; prohibit emergency bypass without dual-key quorum',
      deployment_config: 'TEE Enclave: AMD SEV-SNP, WORM Commit: AWS S3 Object Lock Compliance',
    },
  },
  {
    id: 'hft_fin',
    name: 'Financial HFT & Liquidity Risk',
    category: 'Finance',
    description: 'SEC 15c3-5, ESMA MAR & MiFID II algorithmic safeguards',
    values: {
      topic: 'Intraday Flash Liquidity Drain & Cross-Asset Volatility Arbitrage',
      target_audience: 'Senior Quantitative Execution Committee & Chief Risk Officer',
      compliance_standard: 'SEC Rule 15c3-5, Basel IV & DORA Resilience Framework',
      risk_level: 'Tier-1 High-Frequency Market Risk',
      system_id: 'HFT-DESK-OMEGA-04',
      data_input: 'Order Book Velocity: 168k msg/sec, 99% 1-day VaR: $4,850,000, Leverage: 3.2x',
      negative_constraints: 'Do not extrapolate speculative leverage; zero ungrounded bid/ask fills',
      deployment_config: 'Low-latency kernel bypass, RFC 3161 WORM timestamping',
    },
  },
  {
    id: 'agi_safeguard',
    name: 'Civilizational AGI Safety & Planetary Mesh',
    category: 'AGI Safety',
    description: 'AAP-1 Assurance, CR-5 Criteria & StaR-MoE Entropy Tripwire',
    values: {
      topic: 'Planetary Governance Mesh Tripwire & Autonomous Replication Containment',
      target_audience: 'UN/IAEA High-Level AI Governance Commission & Civilizational Safety Board',
      compliance_standard: 'AGI Assurance Profile (AAP-1), CR-5 Criteria, ISO/IEC TS 42119-2:2025',
      risk_level: 'Civilizational Tier (p(doom): 0.00014%)',
      system_id: 'GIEN-IASOS-NODE-01',
      data_input: 'StaR-MoE Entropy: 0.003, Mesh Quorum: 99.4%, ZK Proving Latency: 12.8ms',
      negative_constraints: 'Prohibit external network synthesis; enforce physical air-gap interlock',
      deployment_config: 'FIPS 204 ML-DSA-87, Merkle-DAG WORM immutable logging',
    },
  },
  {
    id: 'clinical_diag',
    name: 'Healthcare & Clinical Decision Support',
    category: 'Clinical',
    description: 'HIPAA & ISO 42005 Clinical AI Impact Assessment',
    values: {
      topic: 'Acute Post-Operative Pulmonary Assessment & Critical Rule-Out',
      target_audience: 'Attending Intensive Care Physician & Surgical Team',
      compliance_standard: 'FDA SaMD Tier-II, HIPAA Security Rule, ISO/IEC 42005:2025',
      risk_level: 'High Clinical Impact',
      patient_symptoms: 'Acute onset pleuritic chest discomfort, mild tachypnea, diaphoresis',
      historical_vitals: 'BP 138/86 mmHg, HR 96 bpm, SpO2 95% on ambient air, Temp 37.2°C',
      clinical_context: 'Post-operative day 5 following robotic-assisted laparoscopic resection',
      negative_constraints: 'Do not finalize definitive diagnosis without physician clinical verification',
    },
  },
];

export const PromptLivePreview: React.FC<PromptLivePreviewProps> = ({
  promptText,
  knownVariables = [],
  activePersonaName,
  onApplyToEditor,
  className = '',
  isRAGEnabled = false,
  linkedRAGDocCount = 0,
  ragContextSnippet = '',
}) => {
  const { addToast } = useToast();
  const [includeRAGInPreview, setIncludeRAGInPreview] = useState<boolean>(true);

  // Extract variables with exact positions and names ({var} and {{var}})
  const parsedPlaceholders = useMemo(() => parsePromptPlaceholders(promptText), [promptText]);

  const detectedVariables = useMemo(() => {
    return parsedPlaceholders.fields.map((f) => f.name);
  }, [parsedPlaceholders]);

  // Initial variable values state
  const [variableValues, setVariableValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    PRESET_SCENARIOS[0].values;
    return initial;
  });

  const [highlightVariables, setHighlightVariables] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'rendered' | 'variables' | 'json'>('rendered');
  const [copied, setCopied] = useState<boolean>(false);

  // Auto-fill defaults for detected variables that are empty
  const handleAutoFillDefaults = () => {
    const updated = { ...variableValues };
    detectedVariables.forEach((v) => {
      if (!updated[v]) {
        // Look in preset scenarios first
        for (const preset of PRESET_SCENARIOS) {
          if (preset.values[v]) {
            updated[v] = preset.values[v];
            return;
          }
        }
        // Fallback intelligent format
        updated[v] = `[Sample ${v.replace(/_/g, ' ')}]`;
      }
    });
    setVariableValues(updated);
    addToast('Populated sample data for detected variables.', 'success');
  };

  const handleApplyPreset = (preset: ScenarioPreset) => {
    const updated = { ...variableValues };
    Object.entries(preset.values).forEach(([k, v]) => {
      updated[k] = v;
    });
    setVariableValues(updated);
    addToast(`Loaded "${preset.name}" preset scenario.`, 'info');
  };

  const handleClearVariables = () => {
    setVariableValues({});
    addToast('Cleared all variable inputs.', 'info');
  };

  const handleVariableChange = (key: string, val: string) => {
    setVariableValues((prev) => ({
      ...prev,
      [key]: val,
    }));
  };

  // Compute interpolated prompt text
  const interpolatedText = useMemo(() => {
    if (!promptText) return '';
    return interpolatePromptPlaceholders(promptText, variableValues, parsedPlaceholders.fields);
  }, [promptText, variableValues, parsedPlaceholders.fields]);

  // Count unfilled variables
  const unfilledCount = useMemo(() => {
    return detectedVariables.filter((v) => !variableValues[v] || variableValues[v].trim() === '').length;
  }, [detectedVariables, variableValues]);

  // Metrics
  const templateWordCount = useMemo(() => (promptText.trim() ? promptText.trim().split(/\s+/).length : 0), [promptText]);
  const populatedWordCount = useMemo(
    () => (interpolatedText.trim() ? interpolatedText.trim().split(/\s+/).length : 0),
    [interpolatedText]
  );
  const templateTokenEstimate = Math.ceil((promptText.length || 0) / 4);
  const populatedTokenEstimate = Math.ceil((interpolatedText.length || 0) / 4);
  const tokenDelta = populatedTokenEstimate - templateTokenEstimate;

  const handleCopyPopulated = () => {
    if (!interpolatedText) {
      addToast('No populated prompt text to copy.', 'warning');
      return;
    }
    navigator.clipboard.writeText(interpolatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    addToast('Populated prompt copied to clipboard!', 'success');
  };

  const handleDownloadText = () => {
    if (!interpolatedText) return;
    const blob = new Blob([interpolatedText], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `populated-prompt-${Date.now()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    addToast('Downloaded populated prompt as Markdown.', 'success');
  };

  const handleDownloadJSON = () => {
    const payload = {
      timestamp: new Date().toISOString(),
      persona: activePersonaName || 'Unassigned',
      templatePrompt: promptText,
      detectedVariables,
      variableValues,
      populatedPrompt: interpolatedText,
      metrics: {
        templateTokens: templateTokenEstimate,
        populatedTokens: populatedTokenEstimate,
        unfilledVariables: unfilledCount,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prompt-payload-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    addToast('Exported complete prompt JSON payload.', 'success');
  };

  // Render tokens with highlighting for replaced variables
  const renderHighlightedInterpolation = () => {
    if (!promptText) {
      return (
        <div className="text-slate-500 italic p-6 text-center text-xs">
          Draft a prompt template in the editor to see real-time populated preview.
        </div>
      );
    }

    const lines = promptText.split('\n');

    // Combine rendered lines with optional RAG context
    const renderedContent = (
      <>
        {lines.map((line, lIdx) => {
          // Split by {{variable}} or {variable}
          const parts = line.split(/(\{\{\s*[a-zA-Z0-9_.-]+\s*\}\}|\{[a-zA-Z_][a-zA-Z0-9_.-]*(?:\s*(?::|\|)\s*[^{}\n"']{0,60})?\})/g);

          return (
            <div key={lIdx} className="min-h-[1.4rem]">
              {parts.map((part, pIdx) => {
                const dblMatch = part.match(/^\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}$/);
                const sglMatch = !dblMatch
                  ? part.match(/^\{([a-zA-Z_][a-zA-Z0-9_.-]*)(?:\s*(?::|\|)\s*([^{}\n"']{0,60}))?\}$/)
                  : null;
                const match = dblMatch || sglMatch;
                if (match) {
                  const varName = match[1];
                  const value = variableValues[varName];
                  const isFilled = value !== undefined && value !== '';

                  if (highlightVariables) {
                    if (isFilled) {
                      return (
                        <span
                          key={pIdx}
                          className="inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded text-xs font-mono font-semibold bg-emerald-950/90 text-emerald-300 border border-emerald-700/60 shadow-xs"
                          title={`Variable: ${part}`}
                        >
                          {value}
                        </span>
                      );
                    } else {
                      return (
                        <span
                          key={pIdx}
                          className="inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded text-xs font-mono font-semibold bg-amber-950/90 text-amber-300 border border-amber-600/60"
                          title={`Unassigned Variable: ${part}`}
                        >
                          {part} (UNFILLED)
                        </span>
                      );
                    }
                  } else {
                    return (
                      <span key={pIdx} className={isFilled ? 'text-slate-100 font-medium' : 'text-amber-400 font-mono'}>
                        {isFilled ? value : part}
                      </span>
                    );
                  }
                }

                // Normal text styling
                if (line.startsWith('#')) {
                  return (
                    <span key={pIdx} className="text-slate-100 font-bold">
                      {part}
                    </span>
                  );
                }
                if (/Negative Constraints/i.test(part) || /DO NOT|AVOID|PROHIBIT/i.test(part)) {
                  return (
                    <span key={pIdx} className="text-amber-200">
                      {part}
                    </span>
                  );
                }
                if (/Underlying Assumptions/i.test(part)) {
                  return (
                    <span key={pIdx} className="text-indigo-300">
                      {part}
                    </span>
                  );
                }

                return (
                  <span key={pIdx} className="text-slate-300">
                    {part}
                  </span>
                );
              })}
            </div>
          );
        })}

        {/* Attached RAG Governance Context Block in Preview */}
        {isRAGEnabled && ragContextSnippet && includeRAGInPreview && (
          <div className="mt-6 pt-4 border-t border-slate-800 bg-slate-900/60 -mx-6 px-6 py-4 rounded-b-xl">
            <div className="flex items-center justify-between gap-2 mb-2 pb-1 border-b border-slate-800">
              <span className="text-[11px] font-mono font-bold text-emerald-400 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" /> Attached RAG Context ({linkedRAGDocCount} Documents Bound)
              </span>
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                Grounded Ingestion
              </span>
            </div>
            <pre className="text-xs font-mono text-slate-300/90 whitespace-pre-wrap leading-relaxed">
              {ragContextSnippet}
            </pre>
          </div>
        )}
      </>
    );

    return renderedContent;
  };

  return (
    <div
      className={`flex flex-col h-full bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-2xl ${className}`}
    >
      {/* Top Header */}
      <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
            Real-Time Populated Preview
          </h3>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
            {detectedVariables.length} Dynamic {detectedVariables.length === 1 ? 'Var' : 'Vars'}
          </span>
          {unfilledCount === 0 && detectedVariables.length > 0 ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-800">
              <CheckCircle2 className="w-3 h-3" /> Fully Populated
            </span>
          ) : unfilledCount > 0 ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950/60 text-amber-400 border border-amber-800">
              <AlertTriangle className="w-3 h-3" /> {unfilledCount} Unfilled
            </span>
          ) : null}
        </div>

          {/* View switcher & Actions */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {isRAGEnabled && linkedRAGDocCount > 0 && (
            <button
              type="button"
              onClick={() => setIncludeRAGInPreview(!includeRAGInPreview)}
              className={`px-2 py-1 rounded text-[10px] font-mono font-bold flex items-center gap-1 transition-colors ${
                includeRAGInPreview
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
              title="Toggle display of attached RAG context in live preview"
            >
              <BookOpen className="w-3 h-3 text-cyan-400" />
              <span>RAG: {includeRAGInPreview ? `${linkedRAGDocCount} Bound` : 'Hidden'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveTab('rendered')}
            className={`px-2.5 py-1 rounded text-[11px] font-bold transition-colors ${
              activeTab === 'rendered'
                ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60 shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            Rendered
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('variables')}
            className={`px-2.5 py-1 rounded text-[11px] font-bold transition-colors ${
              activeTab === 'variables'
                ? 'bg-indigo-950 text-indigo-300 border border-indigo-700/60 shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            Variables ({detectedVariables.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('json')}
            className={`px-2.5 py-1 rounded text-[11px] font-bold transition-colors ${
              activeTab === 'json'
                ? 'bg-slate-800 text-cyan-300 border border-slate-700 shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            Payload JSON
          </button>

          <div className="h-4 w-px bg-slate-800 mx-1" />

          {/* Copy Button */}
          <button
            type="button"
            onClick={handleCopyPopulated}
            className="px-2.5 py-1 rounded text-xs font-bold flex items-center gap-1 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-750 transition-colors border border-slate-700"
            title="Copy populated prompt text to clipboard"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          {/* Download Text */}
          <button
            type="button"
            onClick={handleDownloadText}
            className="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            title="Download populated prompt as Markdown"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Quick Preset Selector & Toolbar */}
      <div className="px-4 py-2 bg-slate-900/60 border-b border-slate-800/80 flex items-center justify-between text-xs flex-wrap gap-2 shrink-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] uppercase font-bold text-slate-500 font-mono flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-cyan-400" /> Presets:
          </span>
          {PRESET_SCENARIOS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleApplyPreset(preset)}
              className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800/80 hover:bg-slate-750 text-slate-300 hover:text-cyan-300 border border-slate-700/60 transition-colors"
              title={preset.description}
            >
              {preset.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAutoFillDefaults}
            className="text-[10px] font-mono text-cyan-400 hover:text-cyan-300 hover:underline flex items-center gap-1"
          >
            <Zap className="w-3 h-3" /> Auto-fill Defaults
          </button>
          <span className="text-slate-700">&bull;</span>
          <button
            type="button"
            onClick={handleClearVariables}
            className="text-[10px] font-mono text-slate-500 hover:text-rose-400 transition-colors flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
          <span className="text-slate-700">&bull;</span>
          <label className="flex items-center gap-1 text-[10px] text-slate-400 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={highlightVariables}
              onChange={(e) => setHighlightVariables(e.target.checked)}
              className="rounded bg-slate-800 border-slate-700 text-emerald-500 focus:ring-0 w-3 h-3 cursor-pointer"
            />
            <span>Highlight Variables</span>
          </label>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 relative font-mono text-xs leading-relaxed">
        {activeTab === 'rendered' && (
          <div className="whitespace-pre-wrap break-words text-slate-300 select-text">
            {renderHighlightedInterpolation()}
          </div>
        )}

        {activeTab === 'variables' && (
          <div className="space-y-4 font-sans">
            <div className="flex justify-between items-center text-xs text-slate-400 border-b border-slate-800 pb-2">
              <span className="font-medium">
                Configure sample inputs for dynamic parameters defined in your template.
              </span>
              <span className="font-mono text-[11px] text-slate-500">
                {detectedVariables.length} parameters identified
              </span>
            </div>

            {detectedVariables.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs">
                <FileCode className="w-8 h-8 mx-auto mb-2 opacity-30 text-indigo-400" />
                No variables detected in current draft.
                <p className="text-[11px] text-slate-600 mt-1">
                  Type <code className="text-emerald-400 font-mono">&#123;&#123;variable_name&#125;&#125;</code> in the editor
                  to define dynamic parameters.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {detectedVariables.map((varKey) => {
                  const val = variableValues[varKey] || '';
                  const isLong = val.length > 60 || varKey.includes('data') || varKey.includes('constraints');

                  return (
                    <div
                      key={varKey}
                      className="p-3 bg-slate-900 border border-slate-800 rounded-lg space-y-1.5 focus-within:border-indigo-500/60 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1">
                          &#123;&#123;{varKey}&#125;&#125;
                        </label>
                        <span className="text-[10px] text-slate-500 font-mono">{val.length} chars</span>
                      </div>

                      {isLong ? (
                        <textarea
                          rows={2}
                          value={val}
                          onChange={(e) => handleVariableChange(varKey, e.target.value)}
                          placeholder={`Enter sample value for ${varKey}...`}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-hidden focus:border-cyan-500 font-mono resize-y"
                        />
                      ) : (
                        <input
                          type="text"
                          value={val}
                          onChange={(e) => handleVariableChange(varKey, e.target.value)}
                          placeholder={`Enter sample value for ${varKey}...`}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-hidden focus:border-cyan-500 font-mono"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'json' && (
          <div className="space-y-3 font-mono text-xs">
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-[11px] text-slate-500">Machine-Readable Execution Payload</span>
              <button
                type="button"
                onClick={handleDownloadJSON}
                className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
              >
                <FileJson className="w-3.5 h-3.5" /> Export JSON
              </button>
            </div>
            <pre className="p-3 bg-slate-900/90 rounded-lg border border-slate-800 overflow-x-auto text-[11px] text-slate-300">
              {JSON.stringify(
                {
                  version: '2026.4',
                  timestamp: new Date().toISOString(),
                  boundPersona: activePersonaName || 'Unassigned',
                  template: promptText,
                  variables: variableValues,
                  renderedPrompt: interpolatedText,
                  metrics: {
                    templateTokenEstimate,
                    populatedTokenEstimate,
                    tokenDelta,
                    unfilledVariablesCount: unfilledCount,
                  },
                },
                null,
                2
              )}
            </pre>
          </div>
        )}
      </div>

      {/* Telemetry Comparison Footer */}
      <div className="px-4 py-2.5 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 shrink-0 font-mono flex-wrap gap-2">
        <div className="flex items-center gap-4 flex-wrap text-[11px]">
          <div>
            <span className="text-slate-500">Words: </span>
            <span className="text-slate-300 font-bold">{populatedWordCount}</span>
            <span className="text-slate-500 ml-1">
              (template: {templateWordCount})
            </span>
          </div>

          <div>
            <span className="text-slate-500">Estimated Tokens: </span>
            <span className="text-emerald-400 font-bold">~{populatedTokenEstimate}</span>
            <span className={`text-[10px] ml-1.5 ${tokenDelta >= 0 ? 'text-cyan-400' : 'text-slate-500'}`}>
              ({tokenDelta >= 0 ? `+${tokenDelta}` : tokenDelta} tokens)
            </span>
          </div>

          <div>
            <span className="text-slate-500">Characters: </span>
            <span className="text-slate-300 font-bold">{interpolatedText.length}</span>
          </div>
        </div>

        {onApplyToEditor && (
          <button
            type="button"
            onClick={() => onApplyToEditor(interpolatedText)}
            className="text-[11px] font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-sans"
          >
            Apply Populated to Editor &rarr;
          </button>
        )}
      </div>
    </div>
  );
};
