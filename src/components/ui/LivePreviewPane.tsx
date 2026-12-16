import React, { useMemo, useState } from 'react';
import {
  Eye,
  Sparkles,
  Copy,
  Check,
  Play,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Braces,
  FileCheck2,
  SlidersHorizontal,
} from 'lucide-react';
import {
  parsePromptPlaceholders,
  interpolatePromptPlaceholders,
} from '../../utils/promptVariableParser';
import { useToast } from './Toast';

export interface LivePreviewPaneProps {
  promptText: string;
  templateName?: string;
  templateCategory?: string;
  templateJurisdictions?: string[];
  activePersonaName?: string;
  externalVariables?: Record<string, string>;
  isRAGEnabled?: boolean;
  linkedRAGDocCount?: number;
  onSyncVariablesToEditor?: (vars: Record<string, string>) => void;
  onExecuteWithVariables?: (vars: Record<string, string>, renderedPrompt: string) => void;
}

const DOMAIN_SAMPLE_LIBRARY: Record<string, Record<string, string>> = {
  gien: {
    cutoff_utc: '2026-12-09T09:00:00Z',
    system_scope: 'Omni-Sentinel v2.4 / GIEN Planetary Mesh (Nodes 01-12)',
    cluster_scope: 'EU-WEST-PROD & US-EAST-SENTINEL Clusters',
    evaluation_window: '24h window ending 09:00 UTC',
    telemetry_metrics:
      'S_sys=0.0842 (<0.15), G-SRI=0.0615, C-SRI=0.0790, Δ_drift=0.0142, p(doom)=0.00018, zkML Prover=11.4ms',
    telemetry_snapshot:
      'S_sys=0.0842 | G-SRI=0.0615 | C-SRI=0.0790 | Δ_drift=0.0142 | PQC WORM Object Lock: VERIFIED',
    model_name: 'Sentinel-Supervisor-MoE-v2.4',
    risk_classification: 'High-Risk Autonomous Governance & Systemic Infrastructure (Annex III)',
    data_governance: 'SHA3-512 + BLAKE3 Merkle-DAG Provenance across 14 curated datasets',
    human_oversight: 'Dual-key hardware quorum + Article 14 immediate circuit-breaker',
    incident_id: 'INC-DORA-2026-0914',
    critical_functions: 'Cross-Border Systemic Telemetry & Automated Kill-Switch Routing',
    attestation_status: 'AMD SEV-SNP + TPM 2.0 PCR_MATCH=TRUE (99.8% quorum)',
    timeline_utc: 'T0 04:12Z Anomaly -> T+4m Containment -> T+18m Enclave Re-attestation',
    retention_policy: 'AWS S3 Object Lock Compliance Mode (7-year WORM, SEC 17a-4(f))',
    merkle_evidence: 'Root: 0x9f4c...b812 | ML-DSA-87 + ECDSA P-256 Co-Signature VALID',
    ledger_scope: 'GIEN Audit Ledger Partition #04 (Q4 2026)',
    audit_period: '2026-12-08T09:00Z to 2026-12-09T09:00Z',
    rego_policy: 'package gien.controls.ztai_02 (OPA v1.0.2)',
    oscal_controls: 'OSCAL 1.2.3 SSP Control Set GIEN-CD-01..CD-10',
    jurisdiction: 'EU AI Act (2024/1689), DORA (2022/2554), NIST AI RMF 1.0',
    regulatory_regime: 'EU AI Act Art. 9/14/15 + DORA Art. 6 + Fed SR 11-7',
    system_id: 'OMNI-SENTINEL-24-CORE',
    invariants_scope: 'CFE-1.0 CI-001..CI-024 & Protocol SGR-028',
    attestation_evidence: 'TPM Quote #8841 + FIPS 203/204/205 Signature Bundle',
    target_audience: 'Regulatory Supervisory College & Internal Model Risk Committee',
    source_document: 'Daily 24h Supervisory Telemetry Digest (09:00 UTC)',
    input_context: 'Sentinel v2.4 Pre-Release Governance Control Baseline',
    target_artifact: 'System Prompt Policy + StaR-MoE Routing Config',
    risk_context: 'Critical Infrastructure Tier-1 (EU AI Act + DORA)',
    change_scope: 'Update StaR-MoE fallback threshold and negative constraint guardrails',
    existing_controls: 'OPA-Rego deny rules, PQC WORM logging, human-in-the-loop gate',
    topic: 'Post-Quantum WORM Audit Trail & Systemic Drift Governance',
    tone: 'Regulator-Ready Analytical Rigor',
    risk_level: 'High-Assurance Tier-1',
    audience: 'External Regulators & Internal Audit Board',
  },
  eu_ai_act: {
    cutoff_utc: '2026-12-09T09:00:00Z',
    model_name: 'Sentinel-Conformity-Engine-4.0',
    risk_classification: 'EU AI Act Annex III High-Risk Critical Infrastructure AI',
    data_governance: 'Bias-audited & PII-redacted GDPR Art. 5/9 training corpus',
    human_oversight: 'Mandatory human-in-the-loop sign-off & emergency halt control (Art. 14)',
    jurisdiction: 'EU AI Act (Regulation (EU) 2024/1689) & GDPR',
    target_audience: 'National Competent Market Surveillance Authority',
    tone: 'Statutory Conformity Rigor',
  },
  dora: {
    incident_id: 'DORA-ICT-2026-441',
    critical_functions: 'Real-Time Systemic Risk Clearing & Enclave Attestation Mesh',
    attestation_status: 'TPM 2.0 Verified; Backup Enclave Active',
    timeline_utc: '02:05Z Detection -> 02:11Z Failover -> 02:45Z Verified Recovery',
    jurisdiction: 'DORA (Regulation (EU) 2022/2554) & NIS2 Directive',
    target_audience: 'Joint Supervisory Authority (ESA ICT Oversight)',
    tone: 'Incident Command Precision',
  },
};

function generateSampleValue(varName: string, scenario: 'gien' | 'eu_ai_act' | 'dora'): string {
  const scenarioDict = DOMAIN_SAMPLE_LIBRARY[scenario];
  if (scenarioDict[varName]) return scenarioDict[varName];
  if (DOMAIN_SAMPLE_LIBRARY.gien[varName]) return DOMAIN_SAMPLE_LIBRARY.gien[varName];

  const lower = varName.toLowerCase();
  if (lower.includes('date') || lower.includes('time') || lower.includes('utc') || lower.includes('window')) {
    return '2026-12-09T09:00:00Z (24h window)';
  }
  if (lower.includes('threshold') || lower.includes('limit') || lower.includes('score')) {
    return '0.1500';
  }
  if (lower.includes('jurisdiction') || lower.includes('regime') || lower.includes('standard')) {
    return 'EU AI Act, DORA, NIST AI RMF, SEC Rule 17a-4';
  }
  if (lower.includes('audience') || lower.includes('role') || lower.includes('persona')) {
    return 'Board Audit Committee & Supervisory Regulators';
  }
  if (lower.includes('tone') || lower.includes('style')) {
    return 'Evidence-Grounded Executive Rigor';
  }
  if (lower.includes('json') || lower.includes('schema')) {
    return '{"status":"compliant","confidence":0.98}';
  }
  const readable = varName.replace(/[_-]+/g, ' ').trim();
  return `[Sample ${readable}]`;
}

export const LivePreviewPane: React.FC<LivePreviewPaneProps> = ({
  promptText,
  templateName = 'Active Prompt Template',
  templateCategory,
  templateJurisdictions = [],
  activePersonaName,
  externalVariables = {},
  isRAGEnabled = false,
  linkedRAGDocCount = 0,
  onSyncVariablesToEditor,
  onExecuteWithVariables,
}) => {
  const { addToast } = useToast();
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [scenario, setScenario] = useState<'gien' | 'eu_ai_act' | 'dora'>('gien');
  const [showRawTokens, setShowRawTokens] = useState<boolean>(false);
  const [showVarOverrides, setShowVarOverrides] = useState<boolean>(false);
  const [localSampleOverrides, setLocalSampleOverrides] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState<boolean>(false);

  const parsed = useMemo(() => parsePromptPlaceholders(promptText), [promptText]);

  // Build effective sample values immediately for every detected {{variable}} / {variable}
  const effectiveSampleValues = useMemo(() => {
    const resolved: Record<string, string> = {};
    parsed.fields.forEach((field) => {
      const fromExternal = externalVariables[field.name];
      const fromLocal = localSampleOverrides[field.name];
      if (fromLocal !== undefined && fromLocal.trim() !== '') {
        resolved[field.name] = fromLocal;
      } else if (fromExternal !== undefined && fromExternal.trim() !== '') {
        resolved[field.name] = fromExternal;
      } else if (field.defaultValue?.trim()) {
        resolved[field.name] = field.defaultValue.trim();
      } else {
        resolved[field.name] = generateSampleValue(field.name, scenario);
      }
    });
    return resolved;
  }, [parsed.fields, externalVariables, localSampleOverrides, scenario]);

  const renderedOutput = useMemo(
    () => interpolatePromptPlaceholders(promptText, effectiveSampleValues, parsed.fields),
    [promptText, effectiveSampleValues, parsed.fields]
  );

  // Tokenized segments for crisp color-coded inline visual verification
  const highlightedTokens = useMemo(() => {
    if (!promptText) return [];
    const regex =
      /(\{\{\s*[^{}]+?\s*\}\}|\{[a-zA-Z_][a-zA-Z0-9_.-]*(?:\s*(?::|\|)\s*[^{}\n"']{0,60})?\})/g;
    const parts = promptText.split(regex);
    return parts.map((part, idx) => {
      if (!part) return { key: idx, kind: 'text' as const, text: '' };
      const dblMatch = part.match(/^\{\{\s*([^{}]+?)\s*\}\}$/);
      const sglMatch =
        !dblMatch &&
        part.match(/^\{([a-zA-Z_][a-zA-Z0-9_.-]*)(?:\s*(?::|\|)\s*[^{}\n"']{0,60})?\}$/);
      const match = dblMatch || sglMatch;
      if (!match) {
        return { key: idx, kind: 'text' as const, text: part };
      }
      const rawInner = match[1].trim();
      const varName = rawInner.split(/[:|]/)[0].trim().replace(/[^a-zA-Z0-9_.-]/g, '');
      const sampleVal = effectiveSampleValues[varName];
      const isUserBound = Boolean(
        externalVariables[varName]?.trim() || localSampleOverrides[varName]?.trim()
      );
      return {
        key: idx,
        kind: 'variable' as const,
        varName,
        rawToken: part,
        sampleVal: sampleVal || part,
        isUserBound,
      };
    });
  }, [promptText, effectiveSampleValues, externalVariables, localSampleOverrides]);

  const estimatedTokens = Math.max(1, Math.ceil(renderedOutput.length / 4));

  const handleCopyRendered = () => {
    if (!renderedOutput.trim()) return;
    navigator.clipboard.writeText(renderedOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
    addToast('Copied live-substituted template output to clipboard.', 'success');
  };

  const handleRegenerateSamples = (nextScenario: 'gien' | 'eu_ai_act' | 'dora') => {
    setScenario(nextScenario);
    setLocalSampleOverrides({});
    addToast(`Loaded "${nextScenario.toUpperCase()}" sample dataset across ${parsed.fields.length} variable(s).`, 'info');
  };

  return (
    <section
      aria-label="LivePreviewPane"
      className="bg-slate-900 border border-emerald-900/60 rounded-xl shadow-xl overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <div className="p-1.5 rounded-lg bg-emerald-950/80 border border-emerald-800/70 text-emerald-400 shrink-0">
            <Eye className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-100 font-mono">
                LivePreviewPane
              </h3>
              <span className="text-[11px] font-mono text-cyan-300 truncate max-w-[220px]">
                {templateName}
              </span>
              {templateCategory && (
                <span className="text-[10px] font-mono text-slate-400">
                  · {templateCategory}
                </span>
              )}
              <span className="text-[10px] font-mono text-emerald-300 tabular-nums">
                · {parsed.fields.length} {parsed.fields.length === 1 ? 'var' : 'vars'} auto-substituted
              </span>
            </div>
            {templateJurisdictions.length > 0 && (
              <div className="text-[10px] font-mono text-slate-500 truncate">
                Regimes: {templateJurisdictions.join(' · ')}
                {activePersonaName ? ` · Persona: ${activePersonaName}` : ''}
                {isRAGEnabled ? ` · RAG: ${linkedRAGDocCount} doc(s)` : ''}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <select
            value={scenario}
            onChange={(e) =>
              handleRegenerateSamples(e.target.value as 'gien' | 'eu_ai_act' | 'dora')
            }
            aria-label="Sample data preset scenario"
            className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-[10px] font-mono text-cyan-300 outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="gien">Sample: GIEN / DevSecOps</option>
            <option value="eu_ai_act">Sample: EU AI Act Annex IV</option>
            <option value="dora">Sample: DORA ICT Incident</option>
          </select>

          {parsed.fields.length > 0 && (
            <button
              type="button"
              onClick={() => setShowVarOverrides((v) => !v)}
              className={`px-2 py-1 rounded-lg border text-[10px] font-mono font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                showVarOverrides
                  ? 'bg-cyan-950 border-cyan-700 text-cyan-200'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
              title="Edit sample values inline for each detected {{variable}}"
            >
              <SlidersHorizontal className="w-3 h-3 text-cyan-400" />
              <span>Edit Samples</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowRawTokens((v) => !v)}
            className={`px-2 py-1 rounded-lg border text-[10px] font-mono font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
              showRawTokens
                ? 'bg-amber-950/70 border-amber-700 text-amber-300'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
            title="Toggle between sample-substituted preview and raw {{variable}} placeholders"
          >
            {showRawTokens ? 'Showing Raw' : 'Sample Substituted'}
          </button>

          <button
            type="button"
            onClick={handleCopyRendered}
            className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] font-mono text-cyan-300 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            title="Copy substituted prompt text"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsExpanded((v) => !v)}
            className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 cursor-pointer"
            aria-label={isExpanded ? 'Collapse LivePreviewPane' : 'Expand LivePreviewPane'}
          >
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="p-3.5 space-y-3">
          {/* Variable Substitution Strip */}
          {parsed.fields.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
              <span className="text-slate-400 flex items-center gap-1 mr-1">
                <Braces className="w-3 h-3 text-emerald-400" />
                <span>Detected Placeholders:</span>
              </span>
              {parsed.fields.map((field) => {
                const val = effectiveSampleValues[field.name] || '';
                const isBound = Boolean(
                  externalVariables[field.name]?.trim() || localSampleOverrides[field.name]?.trim()
                );
                return (
                  <button
                    key={field.name}
                    type="button"
                    onClick={() => setShowVarOverrides(true)}
                    title={`${field.rawTokens[0]} → ${val}`}
                    className={`px-2 py-0.5 rounded border text-left max-w-[230px] truncate cursor-pointer transition-colors ${
                      isBound
                        ? 'bg-cyan-950/70 border-cyan-700/80 text-cyan-200'
                        : 'bg-emerald-950/60 border-emerald-800/70 text-emerald-300'
                    }`}
                  >
                    <span className="font-bold">{`{{${field.name}}}`}</span>
                    <span className="text-slate-400 mx-1">→</span>
                    <span className="text-slate-200">{val}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Optional Inline Sample Editor */}
          {showVarOverrides && parsed.fields.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 p-2.5 rounded-xl bg-slate-950 border border-slate-800">
              <div className="md:col-span-2 flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span>Override sample values for immediate visual check</span>
                <button
                  type="button"
                  onClick={() => setLocalSampleOverrides({})}
                  className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-2.5 h-2.5" /> Reset to Domain Samples
                </button>
              </div>
              {parsed.fields.map((field) => (
                <div key={field.name} className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-emerald-400 w-32 truncate shrink-0">
                    {`{{${field.name}}}`}
                  </span>
                  <input
                    type="text"
                    value={effectiveSampleValues[field.name] || ''}
                    onChange={(e) =>
                      setLocalSampleOverrides((prev) => ({
                        ...prev,
                        [field.name]: e.target.value,
                      }))
                    }
                    className="flex-1 min-w-0 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] font-mono text-slate-100 outline-none focus:border-emerald-500"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Live Highlighted Substituted Prompt Render */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs font-mono text-slate-200 whitespace-pre-wrap break-words max-h-60 overflow-y-auto leading-relaxed">
            {!promptText.trim() ? (
              <span className="text-slate-500 italic">
                Select a template from the sidebar or draft a prompt above to verify variable substitution before execution.
              </span>
            ) : showRawTokens ? (
              promptText
            ) : (
              highlightedTokens.map((tok) => {
                if (tok.kind === 'variable') {
                  return (
                    <span
                      key={tok.key}
                      title={`${tok.rawToken} substituted with ${
                        tok.isUserBound ? 'bound input' : 'sample verification data'
                      }`}
                      className={`inline rounded px-1 py-0.5 font-semibold border ${
                        tok.isUserBound
                          ? 'bg-cyan-950/85 text-cyan-200 border-cyan-700/70'
                          : 'bg-emerald-950/85 text-emerald-300 border-emerald-700/70'
                      }`}
                    >
                      {tok.sampleVal}
                    </span>
                  );
                }
                return <React.Fragment key={tok.key}>{tok.text}</React.Fragment>;
              })
            )}
          </div>

          {/* Visual Verification Footer Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
            <div className="flex items-center gap-3 text-slate-400 tabular-nums">
              <span className="flex items-center gap-1 text-emerald-400">
                <FileCheck2 className="w-3.5 h-3.5" />
                <span>Ready for pre-execution verification</span>
              </span>
              <span>~{estimatedTokens} tokens</span>
              <span>{renderedOutput.length} chars</span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {onSyncVariablesToEditor && parsed.fields.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onSyncVariablesToEditor(effectiveSampleValues);
                    addToast('Synced sample variables into PromptArchitect dry-run inputs.', 'success');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 font-semibold cursor-pointer whitespace-nowrap shrink-0"
                >
                  Apply Samples to Variables
                </button>
              )}
              {onExecuteWithVariables && promptText.trim() && (
                <button
                  type="button"
                  onClick={() => onExecuteWithVariables(effectiveSampleValues, renderedOutput)}
                  className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 shadow"
                >
                  <Play className="w-3 h-3" />
                  <span>Verify &amp; Execute</span>
                  <Sparkles className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
