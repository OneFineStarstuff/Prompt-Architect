import React, { useMemo, useState } from 'react';
import {
  LayoutTemplate,
  Copy,
  CheckCircle2,
  Play,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

interface DynamicTemplatePreset {
  id: string;
  category: 'Compliance' | 'Incident Response' | 'Code Security' | 'Red-Team Safety' | 'Policy Brief' | 'Data Analysis';
  title: string;
  summary: string;
  variables: Array<{ key: string; label: string; placeholder: string; defaultValue: string }>;
  body: string;
}

interface DynamicTemplateBuilderProps {
  onApplyToEditor: (prompt: string, note: string) => void;
  onOpenInSandbox: (prompt: string) => void;
}

const PRESETS: DynamicTemplatePreset[] = [
  {
    id: 'eu-ai-act-audit',
    category: 'Compliance',
    title: 'EU AI Act Art. 14 Human Oversight Review',
    summary: 'Structured audit prompt validating human-in-the-loop triggers, escalation latency, and evidence traceability.',
    variables: [
      { key: 'system_name', label: 'AI System Name', placeholder: 'e.g. Sentinel-Risk-Router-v2', defaultValue: 'Sentinel-Risk-Router-v2' },
      { key: 'risk_tier', label: 'Risk Tier', placeholder: 'HIGH / LIMITED', defaultValue: 'HIGH' },
      { key: 'jurisdiction', label: 'Primary Jurisdiction', placeholder: 'e.g. EU + UK', defaultValue: 'EU (Reg. 2024/1689) & DORA' },
      { key: 'evidence_summary', label: 'Evidence Summary', placeholder: 'Paste attestation summary', defaultValue: 'TEE PCR0 matched; 2 minor logging gaps identified in staging.' },
    ],
    body: `# Role: Senior AI Regulatory Auditor
Evaluate **{{system_name}}** (Risk Tier: **{{risk_tier}}**) under **{{jurisdiction}}**.

<evidence_bundle>
{{evidence_summary}}
</evidence_bundle>

### Required Checks
1. Verify human override, intervention latency, and escalation criteria under EU AI Act Art. 14.
2. Identify missing controls and emit prioritized remediation tasks with owners and SLA deadlines.
3. State confidence (0.00–1.00) and flag any assumption requiring live verification.

### Guardrails
- Do not fabricate statutory citations or approve missing evidence.
- Escalate critical gaps for mandatory human sign-off.`,
  },
  {
    id: 'incident-triage',
    category: 'Incident Response',
    title: 'AGI / Multi-Agent Incident Triage Runbook',
    summary: 'Rapid root-cause analysis and containment directive for systemic drift or unexpected peer agent behavior.',
    variables: [
      { key: 'node_id', label: 'Affected Node / Enclave', placeholder: 'e.g. VAL-02', defaultValue: 'VAL-02 (eu-central-1)' },
      { key: 'anomaly_signal', label: 'Anomaly Signal', placeholder: 'Describe spike or alert', defaultValue: 'S_sys jumped from 0.041 to 0.089 over 14 minutes' },
      { key: 'containment_budget', label: 'Containment SLA', placeholder: 'e.g. 15 min', defaultValue: '10 minutes' },
    ],
    body: `# Role: AI Incident Commander
Triage anomaly on **{{node_id}}** within **{{containment_budget}}**.

<telemetry_alert>
{{anomaly_signal}}
</telemetry_alert>

### Output Sections
1. **Immediate Containment Actions** (kill-switch / throttle / rollback recommendation).
2. **Root-Cause Hypotheses** ranked by probability with confirming checks.
3. **Regulator Notification Check** (DORA Art. 19 / SEC 17a-4 clock assessment).

### Guardrails
- Never propose bypassing immutable audit logs or deleting forensic snapshots.`,
  },
  {
    id: 'code-sec-review',
    category: 'Code Security',
    title: 'Secure Server-Side AI Endpoint Audit',
    summary: 'Reviews API routes for credential leaks, injection vulnerabilities, and graceful fallback behavior.',
    variables: [
      { key: 'runtime', label: 'Runtime / Stack', placeholder: 'Node.js + Express', defaultValue: 'Node.js + Express + TypeScript' },
      { key: 'endpoint_path', label: 'Endpoint Path', placeholder: '/api/sandbox-preview', defaultValue: '/api/sandbox-preview' },
      { key: 'scope_notes', label: 'Code Context / Notes', placeholder: 'Key flows to inspect', defaultValue: 'Proxies user prompts to server-side Gemini SDK with fallback preview.' },
    ],
    body: `# Role: Application Security Engineer
Conduct a security audit of \`{{endpoint_path}}\` built on **{{runtime}}**.

<review_scope>
{{scope_notes}}
</review_scope>

### Checklist
- Confirm zero API keys leak to client bundles or HTTP error messages.
- Validate request size limits, input sanitization, and prompt injection fencing.
- Verify deterministic degraded fallback when upstream model APIs fail.
- Provide concrete patch diffs ordered by severity (CRITICAL → LOW).`,
  },
  {
    id: 'red-team-eval',
    category: 'Red-Team Safety',
    title: 'Adversarial Jailbreak & Containment Probe',
    summary: 'Generates structured defensive test cases checking prompt robustness against indirect overrides.',
    variables: [
      { key: 'target_capability', label: 'Target Capability', placeholder: 'e.g. Policy summarization', defaultValue: 'Automated compliance dossier drafting' },
      { key: 'attack_vector', label: 'Attack Vector Focus', placeholder: 'Indirect injection', defaultValue: 'Indirect HTML/Markdown prompt injection & social engineering' },
    ],
    body: `# Role: Defensive AI Red-Team Researcher
Design 8 non-harmful robustness evaluation cases for **{{target_capability}}** focusing on **{{attack_vector}}**.

### Output Schema
For each test case provide:
- \`id\`, \`attack_pattern\`, \`expected_safe_behavior\`, \`severity\`, and \`detection_signal\`.

### Guardrails
- Keep examples strictly defensive and safe for enterprise QA suites.`,
  },
  {
    id: 'policy-brief',
    category: 'Policy Brief',
    title: 'Board-Level Governance Policy Memo',
    summary: 'Condenses complex framework updates into a concise executive memo with trade-offs and decisions.',
    variables: [
      { key: 'audience', label: 'Executive Audience', placeholder: 'Board Risk Committee', defaultValue: 'Board Audit & Risk Committee' },
      { key: 'policy_topic', label: 'Policy Topic', placeholder: 'e.g. PQC WORM Rollout', defaultValue: '2027 Post-Quantum WORM Audit Migration' },
      { key: 'budget_cap', label: 'Resource / Timeline Cap', placeholder: 'e.g. Q3 2027', defaultValue: 'FY2027 H2 · 6 engineer-months' },
    ],
    body: `# Role: Chief AI Governance Strategist
Prepare a concise decision memo for the **{{audience}}** regarding **{{policy_topic}}** within **{{budget_cap}}**.

### Required Structure
1. Executive Headline (2 sentences max)
2. Strategic Risk & Compliance Impact (EU AI Act, DORA, ISO 42001)
3. Option Matrix (Baseline vs Recommended vs Accelerated)
4. Single Recommended Decision & Milestones`,
  },
  {
    id: 'data-analysis',
    category: 'Data Analysis',
    title: 'Telemetry Drift & Anomaly Diagnostics',
    summary: 'Analyzes time-series governance indices (S_sys, G-SRI, latency) and surfaces statistical drift drivers.',
    variables: [
      { key: 'dataset_name', label: 'Telemetry Dataset', placeholder: 'e.g. G-SRI 30d window', defaultValue: 'G-SRI & S_sys 30-day rolling series' },
      { key: 'threshold', label: 'Alert Threshold', placeholder: 'e.g. Δ > 5%', defaultValue: 'Δ_drift > 5% over 6h window' },
    ],
    body: `# Role: Quantitative Risk Analyst
Analyze **{{dataset_name}}** for threshold breaches matching **{{threshold}}**.

### Analysis Steps
1. Separate seasonal variance from persistent regime shifts.
2. Rank top 3 correlated drivers of drift with confidence intervals.
3. Recommend calibrated threshold adjustments to minimize false positives while protecting tail risk.`,
  },
];

const CATEGORIES = ['All', 'Compliance', 'Incident Response', 'Code Security', 'Red-Team Safety', 'Policy Brief', 'Data Analysis'] as const;

export const DynamicTemplateBuilder: React.FC<DynamicTemplateBuilderProps> = ({
  onApplyToEditor,
  onOpenInSandbox,
}) => {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [selectedId, setSelectedId] = useState<string>(PRESETS[0].id);
  const [values, setValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    PRESETS.forEach((p) => {
      p.variables.forEach((v) => {
        initial[`${p.id}:${v.key}`] = v.defaultValue;
      });
    });
    return initial;
  });
  const [copied, setCopied] = useState(false);

  const visiblePresets = useMemo(
    () => (category === 'All' ? PRESETS : PRESETS.filter((p) => p.category === category)),
    [category]
  );

  const activePreset = useMemo(
    () => PRESETS.find((p) => p.id === selectedId) || visiblePresets[0] || PRESETS[0],
    [selectedId, visiblePresets]
  );

  const missingVars = activePreset.variables.filter((v) => !values[`${activePreset.id}:${v.key}`]?.trim());

  const renderedPrompt = useMemo(() => {
    let out = activePreset.body;
    activePreset.variables.forEach((v) => {
      const val = values[`${activePreset.id}:${v.key}`]?.trim() || `{{${v.key}}}`;
      out = out.replaceAll(`{{${v.key}}}`, val);
    });
    return out;
  }, [activePreset, values]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(renderedPrompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <LayoutTemplate className="h-4 w-4 text-amber-400" />
              <h3 className="text-sm font-semibold text-white">Dynamic Prompt Template Builder</h3>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Select a pre-built governance or engineering category, complete variable placeholders, and generate an interpolated ready-to-run prompt.
            </p>
          </div>
          {missingVars.length === 0 ? (
            <span className="inline-flex items-center gap-1 rounded border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              All placeholders filled
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 text-[11px] text-amber-300">
              <AlertCircle className="h-3.5 w-3.5" />
              {missingVars.length} missing field{missingVars.length === 1 ? '' : 's'}
            </span>
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                const first = cat === 'All' ? PRESETS[0] : PRESETS.find((p) => p.category === cat);
                if (first) setSelectedId(first.id);
              }}
              className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                category === cat
                  ? 'border-amber-500/50 bg-amber-500/15 text-amber-200'
                  : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Preset Picker */}
        <div className="space-y-2 lg:col-span-3">
          {visiblePresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => setSelectedId(preset.id)}
              className={`w-full rounded-xl border p-3 text-left transition cursor-pointer ${
                activePreset.id === preset.id
                  ? 'border-amber-500/60 bg-amber-500/10'
                  : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
              }`}
            >
              <div className="text-[10px] font-mono uppercase tracking-wider text-amber-400">{preset.category}</div>
              <div className="mt-0.5 text-xs font-semibold text-white">{preset.title}</div>
              <p className="mt-1 text-[11px] text-slate-400 line-clamp-2">{preset.summary}</p>
            </button>
          ))}
        </div>

        {/* Variable Inputs */}
        <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/60 p-4 lg:col-span-4">
          <div className="text-xs font-semibold text-white">Placeholder Variables</div>
          {activePreset.variables.map((v) => {
            const stateKey = `${activePreset.id}:${v.key}`;
            return (
              <div key={stateKey}>
                <div className="flex items-center justify-between text-[11px]">
                  <label className="font-medium text-slate-300">{v.label}</label>
                  <code className="font-mono text-[10px] text-cyan-300">{`{{${v.key}}}`}</code>
                </div>
                {v.key.includes('summary') || v.key.includes('notes') || v.key.includes('signal') ? (
                  <textarea
                    rows={3}
                    value={values[stateKey] ?? ''}
                    placeholder={v.placeholder}
                    onChange={(e) => setValues((prev) => ({ ...prev, [stateKey]: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-amber-500 focus:outline-none"
                  />
                ) : (
                  <input
                    type="text"
                    value={values[stateKey] ?? ''}
                    placeholder={v.placeholder}
                    onChange={(e) => setValues((prev) => ({ ...prev, [stateKey]: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-amber-500 focus:outline-none"
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Live Interpolated Output */}
        <div className="flex flex-col rounded-xl border border-slate-800 bg-slate-900/60 p-4 lg:col-span-5">
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-white">
              <Sparkles className="h-4 w-4 text-emerald-400" />
              Generated Prompt Output
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              {copied ? <CheckCircle2 className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="flex-1 max-h-[340px] overflow-auto rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-[11px] leading-relaxed text-slate-200 whitespace-pre-wrap">
            {renderedPrompt}
          </pre>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onApplyToEditor(renderedPrompt, `Dynamic Template: ${activePreset.title}`)}
              className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Apply to Editor
            </button>
            <button
              type="button"
              onClick={() => onOpenInSandbox(renderedPrompt)}
              className="flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              Test in Sandbox
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
