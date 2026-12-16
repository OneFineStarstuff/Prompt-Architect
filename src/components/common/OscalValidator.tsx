import React, { useState } from 'react';
import {
  FileJson,
  Upload,
  ShieldCheck,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  FileCode2,
  X,
  Sparkles,
} from 'lucide-react';
import { COMPLIANCE_FRAMEWORKS, CONTROL_DOMAINS } from '../../data/gienData';
import { useGovernance } from '../../contexts/GovernanceContext';
import { useToast } from '../ui/Toast';

export interface OscalValidationDiscrepancy {
  id: string;
  severity: 'ERROR' | 'WARNING';
  jsonPath: string;
  rule: string;
  message: string;
  remediation: string;
}

const VALID_SAMPLE_OSCAL = {
  'oscal-version': '1.1.2',
  'system-security-plan': {
    id: 'ssp-gien-phase-vi-delta',
    metadata: {
      title: 'GIEN Phase VI-δ System Security Plan & Cross-Jurisdictional Mapping',
      published: '2026-11-14T09:00:00Z',
      version: '4.0.1',
      'oscal-version': '1.1.2',
    },
    'frameworks-aligned': COMPLIANCE_FRAMEWORKS.map((f) => ({
      id: f.id,
      name: f.name,
      status: 'COMPLIANT',
    })),
    'control-implementation': {
      description: 'Continuous OPA-Rego + PQC verification across CD-01 through CD-10',
      'total-controls-evaluated': 560,
      'compliance-ratio': 0.987,
      'control-domains': CONTROL_DOMAINS.map((d) => d.id),
    },
  },
};

const DISCREPANCY_SAMPLE_OSCAL = {
  'oscal-version': '1.0.4',
  'system-security-plan': {
    id: 'ssp-legacy-draft',
    metadata: {
      title: 'Unverified Legacy Cluster SSP',
      version: '1.0.0',
    },
    'frameworks-aligned': [
      { id: 'eu-ai-act', name: 'EU AI Act', status: 'COMPLIANT' },
      { id: 'unknown-framework-x', name: 'Deprecated Spec', status: 'PARTIAL' },
    ],
    'control-implementation': {
      'total-controls-evaluated': 120,
      'compliance-ratio': 1.42,
      'control-domains': ['CD-01', 'CD-04', 'CD-99'],
    },
  },
};

export const OscalValidator: React.FC = () => {
  const { recordAuditEvent } = useGovernance();
  const { addToast } = useToast();

  const [fileName, setFileName] = useState<string | null>(null);
  const [rawJson, setRawJson] = useState<string>('');
  const [discrepancies, setDiscrepancies] = useState<OscalValidationDiscrepancy[]>([]);
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);
  const [hasValidated, setHasValidated] = useState(false);

  const validateOscalPayload = (jsonText: string, sourceName: string) => {
    const found: OscalValidationDiscrepancy[] = [];
    setFileName(sourceName);
    setRawJson(jsonText);

    let parsed: any;
    try {
      parsed = JSON.parse(jsonText);
    } catch (err: any) {
      found.push({
        id: 'disc-parse',
        severity: 'ERROR',
        jsonPath: '$',
        rule: 'JSON_SYNTAX',
        message: `Malformed JSON payload: ${err?.message || 'Unable to parse file'}`,
        remediation: 'Ensure the uploaded OSCAL file is valid UTF-8 JSON without trailing commas.',
      });
      setDiscrepancies(found);
      setHasValidated(true);
      setIsSidePanelOpen(true);
      return;
    }

    // 1. Check OSCAL 1.1.2 version
    const oscalVersion = parsed['oscal-version'] || parsed?.['system-security-plan']?.metadata?.['oscal-version'];
    if (oscalVersion !== '1.1.2') {
      found.push({
        id: 'disc-version',
        severity: 'ERROR',
        jsonPath: '$["oscal-version"]',
        rule: 'NIST_OSCAL_VERSION_1_1_2',
        message: `Expected oscal-version "1.1.2", found "${oscalVersion || 'undefined'}".`,
        remediation: 'Upgrade schema root and metadata.oscal-version to NIST OSCAL 1.1.2.',
      });
    }

    // 2. Check SSP or Assessment Results root object
    const ssp = parsed['system-security-plan'] || parsed['assessment-results'];
    if (!ssp || typeof ssp !== 'object') {
      found.push({
        id: 'disc-root',
        severity: 'ERROR',
        jsonPath: '$.system-security-plan',
        rule: 'REQUIRED_OSCAL_ROOT',
        message: 'Missing required "system-security-plan" or "assessment-results" top-level container.',
        remediation: 'Wrap metadata and control-implementation under a valid OSCAL SSP or SAR root key.',
      });
    } else {
      // 3. Metadata checks
      if (!ssp.metadata?.title || !ssp.metadata?.published || !ssp.metadata?.version) {
        found.push({
          id: 'disc-meta',
          severity: 'WARNING',
          jsonPath: '$.system-security-plan.metadata',
          rule: 'OSCAL_METADATA_COMPLETENESS',
          message: 'Metadata is missing one or more required fields (title, published ISO timestamp, or version).',
          remediation: 'Populate metadata.title, metadata.published, and metadata.version.',
        });
      }

      // 4. Framework alignment checks against active GIEN schema (20 frameworks)
      const aligned: any[] = Array.isArray(ssp['frameworks-aligned']) ? ssp['frameworks-aligned'] : [];
      if (aligned.length === 0) {
        found.push({
          id: 'disc-fw-empty',
          severity: 'ERROR',
          jsonPath: '$.system-security-plan.frameworks-aligned',
          rule: 'ACTIVE_FRAMEWORK_COVERAGE',
          message: 'No aligned frameworks declared against active 20-regime GIEN Compliance Matrix.',
          remediation: 'Include frameworks-aligned array mapped to COMPLIANCE_FRAMEWORKS IDs.',
        });
      } else {
        const validIds = new Set(COMPLIANCE_FRAMEWORKS.map((f) => f.id));
        aligned.forEach((fw, idx) => {
          if (!validIds.has(fw.id)) {
            found.push({
              id: `disc-fw-unknown-${idx}`,
              severity: 'ERROR',
              jsonPath: `$.system-security-plan.frameworks-aligned[${idx}].id`,
              rule: 'UNKNOWN_FRAMEWORK_ID',
              message: `Framework ID "${fw.id}" does not exist in active GIEN compliance mapping schema.`,
              remediation: 'Map to an authoritative GIEN framework ID (e.g., eu-ai-act, dora, nist-ai-rmf, sec-rule-17a4).',
            });
          }
        });

        const alignedIds = new Set(aligned.map((f) => f.id));
        const missingCritical = ['eu-ai-act', 'dora', 'nist-ai-rmf', 'sec-rule-17a4'].filter((id) => !alignedIds.has(id));
        if (missingCritical.length > 0) {
          found.push({
            id: 'disc-fw-missing-core',
            severity: 'WARNING',
            jsonPath: '$.system-security-plan.frameworks-aligned',
            rule: 'MANDATORY_TREATY_AND_STATUTE_COVERAGE',
            message: `Missing mandatory core regimes: ${missingCritical.join(', ')}.`,
            remediation: 'Add mappings for all core EU/US statutory regimes before production attestation.',
          });
        }
      }

      // 5. Control Implementation & Compliance Ratio check
      const ctrl = ssp['control-implementation'];
      if (!ctrl) {
        found.push({
          id: 'disc-ctrl-missing',
          severity: 'ERROR',
          jsonPath: '$.system-security-plan.control-implementation',
          rule: 'CONTROL_IMPLEMENTATION_REQUIRED',
          message: 'Missing control-implementation section.',
          remediation: 'Provide control-implementation with compliance-ratio and control-domains.',
        });
      } else {
        const ratio = ctrl['compliance-ratio'];
        if (typeof ratio !== 'number' || ratio < 0 || ratio > 1) {
          found.push({
            id: 'disc-ratio',
            severity: 'ERROR',
            jsonPath: '$.system-security-plan.control-implementation.compliance-ratio',
            rule: 'COMPLIANCE_RATIO_BOUNDS',
            message: `Invalid compliance-ratio "${ratio}". Must be a normalized float between 0.0 and 1.0.`,
            remediation: 'Normalize compliance-ratio into [0.000, 1.000].',
          });
        }

        const domains: string[] = Array.isArray(ctrl['control-domains']) ? ctrl['control-domains'] : [];
        const validDomains = new Set(CONTROL_DOMAINS.map((d) => d.id));
        domains.forEach((dId, idx) => {
          if (!validDomains.has(dId)) {
            found.push({
              id: `disc-dom-${idx}`,
              severity: 'ERROR',
              jsonPath: `$.system-security-plan.control-implementation.control-domains[${idx}]`,
              rule: 'INVALID_CONTROL_DOMAIN',
              message: `Unknown control domain "${dId}" (valid range: CD-01 through CD-10).`,
              remediation: 'Replace with valid GIEN Control Domain identifiers (CD-01..CD-10).',
            });
          }
        });
      }
    }

    setDiscrepancies(found);
    setHasValidated(true);
    setIsSidePanelOpen(true);

    if (found.length === 0) {
      addToast(`OSCAL 1.1.2 validation passed with 0 discrepancies (${sourceName}).`, 'success');
    } else {
      addToast(`OSCAL Validator flagged ${found.length} schema discrepancies in ${sourceName}.`, 'warning');
    }

    void recordAuditEvent({
      eventType: 'COMPLIANCE_MODIFICATION',
      severity: found.some((d) => d.severity === 'ERROR') ? 'ELEVATED' : 'NOMINAL',
      targetResource: `/compliance/oscal-validator (${sourceName})`,
      actionSummary: `Validated uploaded OSCAL JSON (${sourceName}): ${found.length} discrepancy(ies) detected against GIEN OSCAL 1.1.2 schema.`,
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = String(ev.target?.result || '');
      validateOscalPayload(content, file.name);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const errorCount = discrepancies.filter((d) => d.severity === 'ERROR').length;
  const warningCount = discrepancies.filter((d) => d.severity === 'WARNING').length;

  return (
    <>
      <div className="rounded-xl bg-gray-900 border border-cyan-800/60 p-5 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-950 border border-cyan-800 text-cyan-300">
              <FileCode2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-gray-100 uppercase tracking-wider font-mono">
                  OSCAL 1.1.2 Schema &amp; Mapping Validator
                </h2>
                {hasValidated && (
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                      discrepancies.length === 0
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                        : 'bg-rose-950 text-rose-300 border-rose-700'
                    }`}
                  >
                    {discrepancies.length === 0 ? 'SCHEMA VALID' : `${discrepancies.length} DISCREPANCIES`}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                Upload an OSCAL JSON System Security Plan (SSP) or Assessment Results artifact to validate against the active 20-framework &amp; CD-01–CD-10 mapping schema.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                validateOscalPayload(JSON.stringify(VALID_SAMPLE_OSCAL, null, 2), 'sample-valid-oscal-1.1.2.json')
              }
              className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 text-emerald-300 text-xs font-mono cursor-pointer"
            >
              Test Valid Sample
            </button>
            <button
              type="button"
              onClick={() =>
                validateOscalPayload(
                  JSON.stringify(DISCREPANCY_SAMPLE_OSCAL, null, 2),
                  'sample-flawed-oscal.json'
                )
              }
              className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 text-amber-300 text-xs font-mono cursor-pointer"
            >
              Test Discrepancy Sample
            </button>

            <label className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold flex items-center gap-2 shadow-md cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload OSCAL JSON</span>
              <input type="file" accept=".json,application/json" onChange={handleFileUpload} className="hidden" />
            </label>

            {hasValidated && (
              <button
                type="button"
                onClick={() => setIsSidePanelOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-indigo-950 hover:bg-indigo-900 border border-indigo-700 text-indigo-200 text-xs font-mono font-bold cursor-pointer"
              >
                Open Findings Side-Panel
              </button>
            )}
          </div>
        </div>

        {/* Summary Bar */}
        {hasValidated && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
            <div className="p-3 rounded-lg bg-gray-950 border border-gray-800">
              <span className="text-gray-500 block text-[10px]">Last Validated File</span>
              <span className="text-gray-200 font-bold truncate block">{fileName}</span>
            </div>
            <div className="p-3 rounded-lg bg-gray-950 border border-gray-800">
              <span className="text-gray-500 block text-[10px]">Schema Errors</span>
              <span className={`font-bold ${errorCount > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {errorCount} Critical Errors
              </span>
            </div>
            <div className="p-3 rounded-lg bg-gray-950 border border-gray-800">
              <span className="text-gray-500 block text-[10px]">Schema Warnings</span>
              <span className={`font-bold ${warningCount > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                {warningCount} Mapping Warnings
              </span>
            </div>
          </div>
        )}
      </div>

      {/* DEDICATED DISCREPANCY SIDE-PANEL */}
      {isSidePanelOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-lg bg-gray-950 border-l border-gray-800 h-full flex flex-col shadow-2xl">
            <div className="p-4 bg-gray-900 border-b border-gray-800 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-sm font-bold text-gray-100 font-mono flex items-center gap-2">
                  <FileJson className="w-4 h-4 text-cyan-400" />
                  <span>OSCAL Validation Side-Panel</span>
                </h3>
                <p className="text-[11px] font-mono text-gray-400 mt-0.5 truncate max-w-sm">
                  Artifact: {fileName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsSidePanelOpen(false)}
                className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {discrepancies.length === 0 ? (
                <div className="p-5 rounded-xl bg-emerald-950/30 border border-emerald-800/70 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                  <div className="text-sm font-bold text-emerald-300 font-mono">
                    100% Schema Compliant (NIST OSCAL 1.1.2)
                  </div>
                  <p className="text-xs text-gray-300">
                    All framework IDs, control domains (CD-01–CD-10), metadata headers, and compliance ratios match the active GIEN mapping schema.
                  </p>
                </div>
              ) : (
                discrepancies.map((d) => (
                  <div
                    key={d.id}
                    className={`p-3.5 rounded-xl border space-y-2 ${
                      d.severity === 'ERROR'
                        ? 'bg-rose-950/25 border-rose-800/80'
                        : 'bg-amber-950/25 border-amber-800/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold flex items-center gap-1 ${
                          d.severity === 'ERROR'
                            ? 'bg-rose-900/80 text-rose-200'
                            : 'bg-amber-900/80 text-amber-200'
                        }`}
                      >
                        {d.severity === 'ERROR' ? (
                          <XCircle className="w-3 h-3" />
                        ) : (
                          <AlertTriangle className="w-3 h-3" />
                        )}
                        {d.severity} • {d.rule}
                      </span>
                    </div>

                    <div className="text-[11px] font-mono text-cyan-300 bg-gray-900 px-2 py-1 rounded border border-gray-800 break-all">
                      Path: {d.jsonPath}
                    </div>

                    <p className="text-xs text-gray-200 leading-relaxed">{d.message}</p>

                    <div className="text-[11px] text-emerald-300 bg-emerald-950/30 border border-emerald-900/60 rounded p-2 font-mono">
                      Remediation: {d.remediation}
                    </div>
                  </div>
                ))
              )}

              {rawJson && (
                <div className="pt-2 space-y-1.5">
                  <span className="text-[10px] font-mono uppercase text-gray-400 font-bold block">
                    Uploaded JSON Preview
                  </span>
                  <pre className="p-3 rounded-lg bg-gray-900 border border-gray-800 text-[10px] font-mono text-gray-300 max-h-56 overflow-auto whitespace-pre-wrap">
                    {rawJson}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
