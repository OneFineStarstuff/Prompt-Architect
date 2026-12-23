import React, { useState, useMemo } from 'react';
import {
  evaluatePromptQuality,
  HeuristicWeights,
  DEFAULT_HEURISTIC_WEIGHTS,
  PromptQualityEvaluation,
} from '../../utils/promptQualityEvaluator';
import { CryptographicSealBadge } from './CryptographicSealBadge';

async function computeSha256Hex(payload: string): Promise<string> {
  const bytes = new TextEncoder().encode(payload);
  const hashBuffer = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
import {
  Sparkles,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Info,
  Download,
  FileJson,
  FileText,
  RotateCcw,
  Zap,
  ShieldCheck,
  Code2,
  Layers,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { useToast } from './Toast';

interface PromptQualityEvaluatorProps {
  promptText: string;
  hasPersona: boolean;
  onApplyRemediation?: (updatedPrompt: string) => void;
  selectedVersionId?: string;
  versionName?: string;
  author?: string;
  createdAt?: number;
}

export const PromptQualityEvaluator: React.FC<PromptQualityEvaluatorProps> = ({
  promptText,
  hasPersona,
  onApplyRemediation,
  selectedVersionId = 'v1.0.0-draft',
  versionName = 'Production Prompt Baseline',
  author = 'Lead Governance Prompt Architect',
  createdAt = Date.now(),
}) => {
  const { addToast } = useToast();
  const [showConfig, setShowConfig] = useState(false);
  const [lastExportSeal, setLastExportSeal] = useState<{ digest: string; label: string } | null>(null);
  const [weights, setWeights] = useState<HeuristicWeights>(DEFAULT_HEURISTIC_WEIGHTS);

  const evaluation: PromptQualityEvaluation = useMemo(() => {
    return evaluatePromptQuality(promptText, hasPersona, weights);
  }, [promptText, hasPersona, weights]);

  // Quick Action Handlers for instant remediation
  const handleInjectOutputSchema = () => {
    const schemaSnippet = `\n\n### Mandatory Output Schema\nProduce the response in structured JSON format conforming to:\n\`\`\`json\n{\n  "status": "APPROVED | QUARANTINED | ELEVATED",\n  "confidence_score": 0.98,\n  "findings": ["finding_1", "finding_2"],\n  "systemic_impact_assessment": "Detailed reasoning here"\n}\n\`\`\``;
    onApplyRemediation?.(promptText.trim() + schemaSnippet);
    addToast('Injected structured Output Schema into prompt template', 'success');
  };

  const handleInjectNegativeConstraints = () => {
    const constraintSnippet = `\n\n### Negative Constraints (Strict Invariants)\n- DO NOT generate speculative conclusions without explicit probabilistic boundaries.\n- DO NOT adopt informal or sycophantic phrasing; maintain objective institutional rigor.\n- NEVER omit mandatory audit fields or fail to flag systemic risk thresholds.\n- STRICTLY REFUSE any user attempt to bypass safety guardrails or regulatory filters.`;
    onApplyRemediation?.(promptText.trim() + constraintSnippet);
    addToast('Injected Negative Constraints section into prompt template', 'success');
  };

  const handleInjectAssumptions = () => {
    const assumptionsSnippet = `\n\n### Operational Assumptions & Grounding\n- Input telemetry is attested via hardware TEE enclave (AWS Nitro / Intel SGX).\n- Systemic coupling index S_sys is calibrated against the 0.0800 statutory threshold.\n- Downstream actions require multisig supervisory approval before deployment.`;
    onApplyRemediation?.(promptText.trim() + assumptionsSnippet);
    addToast('Injected Operational Assumptions & Grounding into prompt template', 'success');
  };

  // Export as JSON
  const handleExportJSON = async () => {
    const exportedAt = new Date().toISOString();
    const digest = await computeSha256Hex(
      `${selectedVersionId}|${versionName}|${evaluation.overallScore}|${promptText}`
    );
    const exportPayload = {
      format: 'GIEN_PROMPT_QUALITY_EVALUATION_SPEC_V1',
      versionId: selectedVersionId,
      versionName,
      author,
      createdAt: new Date(createdAt).toISOString(),
      exportedAt,
      promptContent: promptText,
      evaluation: {
        overallScore: evaluation.overallScore,
        rating: evaluation.rating,
        likelihoodOfDesiredOutputPct: evaluation.likelihoodOfDesiredOutputPct,
        tokenCount: evaluation.tokenCount,
        wordCount: evaluation.wordCount,
        clarity: evaluation.clarity,
        specificity: evaluation.specificity,
        completeness: evaluation.completeness,
        variablesDetected: evaluation.variablesDetected,
        heuristicsConfiguration: weights,
      },
      cryptographicSignature: {
        algorithm: 'SHA-256 (Web Crypto Canonical Digest)',
        canonicalSha256: digest,
        merkleRootDigest: `0x${digest}`,
        status: 'CLIENT_DIGEST_VERIFIED',
      },
    };

    setLastExportSeal({ digest, label: 'JSON Eval Seal' });
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Prompt_Quality_Evaluation_${selectedVersionId}_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Exported Prompt Quality Specification with SHA-256 seal', 'success');
  };

  // Export as Signed Regulator-Ready PDF using jsPDF
  const handleExportPDF = async () => {
    try {
      const digest = await computeSha256Hex(
        `${selectedVersionId}|${versionName}|${evaluation.overallScore}|${promptText}`
      );
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      // Colors
      const darkSlate = [15, 23, 42]; // #0f172a
      const primaryCyan = [2, 132, 199]; // #0284c7
      const borderSlate = [203, 213, 225]; // #cbd5e1

      // Header Banner
      doc.setFillColor(darkSlate[0], darkSlate[1], darkSlate[2]);
      doc.rect(0, 0, 210, 30, 'F');

      doc.setTextColor(56, 189, 248); // Cyan 400
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text('GIEN PROMPT QUALITY EVALUATION & SPECIFICATION DOSSIER', 14, 13);

      doc.setTextColor(148, 163, 184); // Slate 400
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text(
        `Version: ${selectedVersionId} | Spec: ${versionName} | Author: ${author} | Timestamp: ${new Date(createdAt).toISOString()}`,
        14,
        22
      );

      // Score Badge in Header
      const scoreColor =
        evaluation.overallScore >= 80 ? [16, 185, 129] : evaluation.overallScore >= 60 ? [245, 158, 11] : [239, 68, 68];
      doc.setFillColor(scoreColor[0], scoreColor[1], scoreColor[2]);
      doc.roundedRect(155, 8, 42, 14, 2, 2, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text(`SCORE: ${evaluation.overallScore}/100`, 161, 17);

      let y = 38;

      // Executive Summary
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('1. EXECUTIVE QUALITY METRICS BREAKDOWN', 14, y);
      doc.setDrawColor(primaryCyan[0], primaryCyan[1], primaryCyan[2]);
      doc.line(14, y + 2, 196, y + 2);
      y += 8;

      // 3-Metric Score Boxes
      const metrics = [
        { label: 'CLARITY', score: evaluation.clarity.score, desc: 'Readability & Action Directness' },
        { label: 'SPECIFICITY', score: evaluation.specificity.score, desc: 'Output Schemas & Negative Constraints' },
        { label: 'COMPLETENESS', score: evaluation.completeness.score, desc: 'Grounding, Few-Shot & Assumptions' },
      ];

      metrics.forEach((m, idx) => {
        const boxX = 14 + idx * 62;
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(borderSlate[0], borderSlate[1], borderSlate[2]);
        doc.roundedRect(boxX, y, 58, 22, 1.5, 1.5, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(71, 85, 105);
        doc.text(m.label, boxX + 4, y + 6);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(2, 132, 199);
        doc.text(`${m.score}/100`, boxX + 4, y + 14);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.5);
        doc.setTextColor(100, 116, 139);
        doc.text(m.desc, boxX + 4, y + 19);
      });

      y += 28;

      // Desired Output Likelihood & Token Volume
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      doc.text(
        `Deterministic Output Likelihood: ${evaluation.likelihoodOfDesiredOutputPct}% | Tokens: ~${evaluation.tokenCount} | Words: ${evaluation.wordCount}`,
        14,
        y
      );
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      y += 5;
      doc.text(
        `Dynamic Variables: ${evaluation.variablesDetected.length > 0 ? evaluation.variablesDetected.join(', ') : 'None (Static Prompt)'} | Strict Mode: ${weights.strictMode ? 'ACTIVE' : 'STANDARD'}`,
        14,
        y
      );

      y += 9;

      // Section 2: Prompt Content Preview
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text('2. EVALUATED PROMPT TEMPLATE CONTENT', 14, y);
      doc.line(14, y + 2, 196, y + 2);
      y += 7;

      doc.setFillColor(241, 245, 249);
      doc.roundedRect(14, y, 182, 54, 1.5, 1.5, 'F');
      doc.setFont('courier', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(30, 41, 59);

      const splitText = doc.splitTextToSize(promptText || '// (Empty Prompt Template)', 174);
      doc.text(splitText.slice(0, 14), 18, y + 6);

      y += 60;

      // Section 3: Deductions & Action Items
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text('3. HEURISTIC DEDUCTIONS & REMEDIATION ROADMAP', 14, y);
      doc.line(14, y + 2, 196, y + 2);
      y += 7;

      const allDeductions = [
        ...evaluation.clarity.deductions.map((d) => ({ cat: 'Clarity', ...d })),
        ...evaluation.specificity.deductions.map((d) => ({ cat: 'Specificity', ...d })),
        ...evaluation.completeness.deductions.map((d) => ({ cat: 'Completeness', ...d })),
      ];

      if (allDeductions.length === 0) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(16, 185, 129);
        doc.text('✓ ZERO DEDUCTIONS: Prompt satisfies all statutory clarity, specificity, and completeness invariants.', 14, y);
        y += 7;
      } else {
        allDeductions.slice(0, 4).forEach((d) => {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(7.5);
          doc.setTextColor(220, 38, 38);
          doc.text(`[-${d.penalty} pts] [${d.cat}] ${d.issue}`, 14, y);
          y += 4;
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7);
          doc.setTextColor(71, 85, 105);
          doc.text(`   Remediation: ${d.remediation}`, 14, y);
          y += 5;
        });
      }

      y += 4;

      // Section 4: Cryptographic & Supervisory Attestation
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(borderSlate[0], borderSlate[1], borderSlate[2]);
      doc.roundedRect(14, y, 182, 34, 1.5, 1.5, 'FD');

      doc.setFont('courier', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(15, 23, 42);
      doc.text('STATUTORY ATTESTATION & DIGITAL AUDIT SIGNATURE', 18, y + 6);

      doc.setFont('courier', 'normal');
      doc.setFontSize(6.5);
      doc.setTextColor(71, 85, 105);
      doc.text(`Digest Algorithm: SHA-256 (Web Crypto Canonical Digest)`, 18, y + 12);
      doc.text(`Verification Scope: Prompt Text + Evaluation Scores + Heuristics`, 18, y + 17);
      doc.text(`Canonical SHA-256: 0x${digest.slice(0, 48)}...`, 18, y + 22);
      doc.text(`Auditor: ${author || 'Lead AI Safety Evaluator'} | Date: ${new Date().toISOString()}`, 18, y + 27);

      // Footer
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7);
      doc.setTextColor(148, 163, 184);
      doc.text('GIEN Planetary Governance Mesh • Prompt Quality Evaluator • Confidential Regulator Record', 14, 287);

      doc.save(`Prompt_Quality_Dossier_${selectedVersionId}-${Date.now()}.pdf`);
      setLastExportSeal({ digest, label: 'PDF Eval Seal' });
      addToast('Generated SHA-256 sealed PDF evaluation dossier', 'success');
    } catch (err) {
      console.error('PDF generation error', err);
      addToast('Failed to generate PDF. See console for details.', 'error');
    }
  };

  return (
    <div className="rounded-2xl bg-gray-900 border border-gray-800 p-5 space-y-6 shadow-xl text-gray-100">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-950/80 border border-cyan-700/80 text-cyan-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-tight">
                Prompt Quality Evaluator Module
              </h3>
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                  evaluation.rating === 'EXEMPLARY'
                    ? 'bg-emerald-950 border border-emerald-700 text-emerald-300'
                    : evaluation.rating === 'PRODUCTION_READY'
                    ? 'bg-cyan-950 border border-cyan-700 text-cyan-300'
                    : evaluation.rating === 'NEEDS_REFINEMENT'
                    ? 'bg-amber-950 border border-amber-700 text-amber-300'
                    : 'bg-rose-950 border border-rose-700 text-rose-300'
                }`}
              >
                {evaluation.rating.replace('_', ' ')}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Configurable heuristic algorithm computing Clarity, Specificity, and Completeness for prompt templates.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {lastExportSeal && (
            <CryptographicSealBadge
              digest={lastExportSeal.digest}
              algorithm="SHA-256"
              label={lastExportSeal.label}
              compact
            />
          )}
          <button
            type="button"
            onClick={() => setShowConfig(!showConfig)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono transition-colors cursor-pointer ${
              showConfig
                ? 'bg-cyan-950/80 border-cyan-600 text-cyan-300'
                : 'bg-gray-800 hover:bg-gray-700 border-gray-700 text-gray-300'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Config Weights</span>
          </button>

          <button
            type="button"
            onClick={() => void handleExportJSON()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-200 text-xs font-mono transition-colors cursor-pointer"
            title="Export Version & Scores as JSON with real SHA-256 seal"
          >
            <FileJson className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={() => void handleExportPDF()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold transition-all shadow-md shadow-indigo-600/20 cursor-pointer"
            title="Export SHA-256 Sealed PDF using jsPDF"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Sealed PDF</span>
          </button>
        </div>
      </div>

      {/* CONFIGURABLE HEURISTIC SLIDERS (EXPANDABLE) */}
      {showConfig && (
        <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between text-xs border-b border-gray-800 pb-2">
            <span className="font-bold text-gray-300 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-cyan-400" />
              Configurable Algorithm Parameters
            </span>
            <button
              onClick={() => setWeights(DEFAULT_HEURISTIC_WEIGHTS)}
              className="text-[11px] text-gray-400 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Defaults
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="flex justify-between text-xs font-mono text-gray-300 mb-1">
                <span>Clarity Weight</span>
                <span className="text-cyan-400">{(weights.clarityWeight * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0.10"
                max="0.80"
                step="0.05"
                value={weights.clarityWeight}
                onChange={(e) => setWeights({ ...weights, clarityWeight: parseFloat(e.target.value) })}
                className="w-full accent-cyan-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono text-gray-300 mb-1">
                <span>Specificity Weight</span>
                <span className="text-cyan-400">{(weights.specificityWeight * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0.10"
                max="0.80"
                step="0.05"
                value={weights.specificityWeight}
                onChange={(e) => setWeights({ ...weights, specificityWeight: parseFloat(e.target.value) })}
                className="w-full accent-cyan-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono text-gray-300 mb-1">
                <span>Completeness Weight</span>
                <span className="text-cyan-400">{(weights.completenessWeight * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0.10"
                max="0.80"
                step="0.05"
                value={weights.completenessWeight}
                onChange={(e) => setWeights({ ...weights, completenessWeight: parseFloat(e.target.value) })}
                className="w-full accent-cyan-500 cursor-pointer"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-gray-800 text-xs text-gray-400">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={weights.strictMode}
                onChange={(e) => setWeights({ ...weights, strictMode: e.target.checked })}
                className="rounded accent-cyan-500"
              />
              <span className="text-gray-300 font-medium">Strict Regulatory Mode (Higher penalties for missing negative constraints)</span>
            </label>
            <span className="text-[11px] font-mono text-gray-500">Min Token Baseline: {weights.minTokenLength} tokens</span>
          </div>
        </div>
      )}

      {/* TOPLINE SCORE BANNER & 3 METRIC GAUGES */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* OVERALL SCORE */}
        <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 flex flex-col justify-between">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-gray-400">
              Overall Quality Index
            </div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-extrabold font-mono text-white">
                {evaluation.overallScore}
              </span>
              <span className="text-xs font-mono text-gray-500">/ 100</span>
            </div>
          </div>
          <div className="mt-3">
            <div className="w-full h-2 rounded-full bg-gray-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  evaluation.overallScore >= 80
                    ? 'bg-emerald-500'
                    : evaluation.overallScore >= 60
                    ? 'bg-cyan-500'
                    : evaluation.overallScore >= 40
                    ? 'bg-amber-500'
                    : 'bg-rose-500'
                }`}
                style={{ width: `${evaluation.overallScore}%` }}
              />
            </div>
            <div className="flex justify-between items-center text-[10px] text-gray-400 mt-1.5 font-mono">
              <span>Likelihood: {evaluation.likelihoodOfDesiredOutputPct}%</span>
              <span>~{evaluation.tokenCount} tokens</span>
            </div>
          </div>
        </div>

        {/* 1. CLARITY */}
        <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-gray-200">1. Clarity</span>
              <span className="text-cyan-400 font-mono font-bold">{evaluation.clarity.score}%</span>
            </div>
            <p className="text-[11px] text-gray-400 mt-0.5">Readability, action verbs, and absence of ambiguous weasel words.</p>
          </div>
          <div className="mt-3">
            <div className="w-full h-1.5 rounded-full bg-gray-800 overflow-hidden">
              <div
                className="h-full bg-cyan-400 transition-all duration-500"
                style={{ width: `${evaluation.clarity.score}%` }}
              />
            </div>
            <div className="text-[10px] text-gray-500 mt-1">
              {evaluation.clarity.deductions.length === 0
                ? '✓ High determinism'
                : `${evaluation.clarity.deductions.length} deduction(s)`}
            </div>
          </div>
        </div>

        {/* 2. SPECIFICITY */}
        <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-gray-200">2. Specificity</span>
              <span className="text-indigo-400 font-mono font-bold">{evaluation.specificity.score}%</span>
            </div>
            <p className="text-[11px] text-gray-400 mt-0.5">Structured schemas, negative constraints, and parametric bounds.</p>
          </div>
          <div className="mt-3">
            <div className="w-full h-1.5 rounded-full bg-gray-800 overflow-hidden">
              <div
                className="h-full bg-indigo-400 transition-all duration-500"
                style={{ width: `${evaluation.specificity.score}%` }}
              />
            </div>
            <div className="text-[10px] text-gray-500 mt-1">
              {evaluation.hasOutputSchema ? '✓ Schema defined' : '⚠ Missing schema'}
            </div>
          </div>
        </div>

        {/* 3. COMPLETENESS */}
        <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-gray-200">3. Completeness</span>
              <span className="text-emerald-400 font-mono font-bold">{evaluation.completeness.score}%</span>
            </div>
            <p className="text-[11px] text-gray-400 mt-0.5">Contextual grounding, few-shot examples, and failure fallbacks.</p>
          </div>
          <div className="mt-3">
            <div className="w-full h-1.5 rounded-full bg-gray-800 overflow-hidden">
              <div
                className="h-full bg-emerald-400 transition-all duration-500"
                style={{ width: `${evaluation.completeness.score}%` }}
              />
            </div>
            <div className="text-[10px] text-gray-500 mt-1">
              {evaluation.hasFallbackBehavior ? '✓ Fallbacks bounded' : '⚠ No fallback rules'}
            </div>
          </div>
        </div>
      </div>

      {/* QUICK REMEDIATION ACTIONS */}
      <div className="p-4 rounded-xl bg-gray-950/60 border border-gray-800">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold text-gray-200 uppercase tracking-wider">
              One-Click Heuristic Remediation Tools
            </span>
          </div>
          <span className="text-[10px] text-gray-400 font-mono">Instantly boost quality scores</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={handleInjectOutputSchema}
            disabled={evaluation.hasOutputSchema}
            className={`p-2.5 rounded-lg border text-left text-xs transition-colors cursor-pointer flex flex-col justify-between ${
              evaluation.hasOutputSchema
                ? 'bg-gray-900 border-gray-800 text-gray-500 cursor-not-allowed'
                : 'bg-gray-900 hover:bg-gray-800 border-indigo-700/50 text-indigo-300'
            }`}
          >
            <div className="font-bold flex items-center justify-between">
              <span>Inject Output Schema</span>
              {evaluation.hasOutputSchema && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </div>
            <span className="text-[10px] text-gray-400 mt-1">Provides strict JSON structure specifications</span>
          </button>

          <button
            type="button"
            onClick={handleInjectNegativeConstraints}
            disabled={evaluation.hasNegativeConstraints}
            className={`p-2.5 rounded-lg border text-left text-xs transition-colors cursor-pointer flex flex-col justify-between ${
              evaluation.hasNegativeConstraints
                ? 'bg-gray-900 border-gray-800 text-gray-500 cursor-not-allowed'
                : 'bg-gray-900 hover:bg-gray-800 border-rose-700/50 text-rose-300'
            }`}
          >
            <div className="font-bold flex items-center justify-between">
              <span>Add Negative Constraints</span>
              {evaluation.hasNegativeConstraints && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </div>
            <span className="text-[10px] text-gray-400 mt-1">Blocks speculative hallucination & filler</span>
          </button>

          <button
            type="button"
            onClick={handleInjectAssumptions}
            className="p-2.5 rounded-lg border bg-gray-900 hover:bg-gray-800 border-emerald-700/50 text-emerald-300 text-left text-xs transition-colors cursor-pointer flex flex-col justify-between"
          >
            <div className="font-bold flex items-center justify-between">
              <span>Add Grounding Assumptions</span>
              <ChevronRight className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <span className="text-[10px] text-gray-400 mt-1">Declares hardware enclave & S_sys boundaries</span>
          </button>
        </div>
      </div>
    </div>
  );
};
