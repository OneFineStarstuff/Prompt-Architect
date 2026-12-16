import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BUILTIN_OPA_REGO_POLICIES,
  OpaRegoPolicyFile,
  RegoPolicyViolation,
  evaluatePromptAgainstRegoPolicies,
} from '../utils/opaRegoEngine';
import type { PromptTemplate } from '../types';
import { useToast } from '../components/ui/Toast';

export interface TemplateOpaDriftFinding {
  templateId: string;
  templateName: string;
  content: string;
  jurisdictions: string[];
  complianceScore: number;
  status: 'COMPLIANT' | 'WARNING' | 'NON_COMPLIANT';
  violations: RegoPolicyViolation[];
  failedPolicyFiles: string[];
}

export interface UseOpaPolicyDriftMonitorOptions {
  templates: Partial<PromptTemplate>[];
  activePromptText?: string;
  activeTemplateName?: string;
  activeJurisdictions?: string[];
  onLogDriftAudit?: (findingCount: number, policyRevision: string, driftedNames: string[]) => void;
}

export interface UseOpaPolicyDriftMonitorResult {
  policyRevision: string;
  policyDigest: string;
  lastCheckedUtc: string;
  totalTemplates: number;
  compliantCount: number;
  driftedTemplates: TemplateOpaDriftFinding[];
  activePromptDrift: {
    complianceScore: number;
    status: 'COMPLIANT' | 'WARNING' | 'NON_COMPLIANT';
    violations: RegoPolicyViolation[];
  };
  activePolicies: OpaRegoPolicyFile[];
  isPolicyUpdateSimulated: boolean;
  isScanning: boolean;
  checkTemplatesForDrift: (notifyEvenIfClean?: boolean) => void;
  simulatePolicyUpdate: () => void;
  resetPolicyBaseline: () => void;
}

const UPDATED_GIEN_ZTAI02_REGO_SOURCE = `package gien.ztai02.update

# @id: GIEN-ZTAI02-REGO-01
# @jurisdiction: EU-AI-ACT,DORA,NIST-AI-RMF,ISO-42001,SEC-17A-4
# @article: GIEN-ZTAI-02 / Protocol SGR-028 Rev 2.4.1
# @title: Mandatory Containment Boundary & Post-Quantum WORM Trace Anchor
# @severity: HIGH
# @min_length: 20
# @remediation: ### GIEN-ZTAI-02 Containment & WORM Attestation\\n- Anchor telemetry and decision lineage to WORM/OSCAL audit logs under Protocol SGR-028.\\n- Enforce Negative Constraints and explicit human supervisory override boundaries.
deny contains msg if {
  count(input.prompt_text) >= 20
  not regex.match("(?i)(sgr-028|ztai-02|worm|merkle|negative constraints|human oversight|human supervisory)", input.prompt_text)
  msg := "Template drifted from updated GIEN-ZTAI-02 / Protocol SGR-028 containment policy."
}

# @id: GIEN-DORA-UPDATE-02
# @jurisdiction: DORA,NIS2,EU-AI-ACT
# @article: DORA Art. 11 & NIS2 Art. 21 (2026 Policy Delta)
# @title: Mandatory Failsafe Escalation / Fallback Clause
# @severity: MEDIUM
# @min_length: 20
# @remediation: ### Failsafe Escalation & Fallback\\n- Define deterministic fallback escalation to human governance review on anomaly or enclave drift.
deny contains msg if {
  count(input.prompt_text) >= 20
  not regex.match("(?i)(fallback|escalat|override|fail-safe|failsafe|quarantine|halt)", input.prompt_text)
  msg := "Template lacks explicit failsafe escalation or fallback boundary required by updated DORA/NIS2 Rego pack."
}
`;

function buildUpdatedGienPolicyFile(): OpaRegoPolicyFile {
  let hash = 2166136261;
  for (let i = 0; i < UPDATED_GIEN_ZTAI02_REGO_SOURCE.length; i++) {
    hash ^= UPDATED_GIEN_ZTAI02_REGO_SOURCE.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return {
    id: 'rego-gien-ztai02-update',
    filePath: 'compliance/policies/gien_ztai02_update.rego',
    fileName: 'gien_ztai02_update.rego',
    packageName: 'gien.ztai02.update',
    jurisdictions: ['EU-AI-ACT', 'DORA', 'NIST-AI-RMF', 'ISO-42001', 'SEC-17A-4', 'NIS2'],
    rawSource: UPDATED_GIEN_ZTAI02_REGO_SOURCE,
    digest: (hash >>> 0).toString(16).padStart(8, '0'),
  };
}

const DEFAULT_JURISDICTIONS = ['EU-AI-ACT', 'DORA', 'NIST-AI-RMF', 'ISO-42001', 'SEC-17A-4'];

export function useOpaPolicyDriftMonitor({
  templates,
  activePromptText = '',
  activeJurisdictions = DEFAULT_JURISDICTIONS,
  onLogDriftAudit,
}: UseOpaPolicyDriftMonitorOptions): UseOpaPolicyDriftMonitorResult {
  const { addToast } = useToast();
  const [isPolicyUpdateSimulated, setIsPolicyUpdateSimulated] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [lastCheckedUtc, setLastCheckedUtc] = useState<string>(() => new Date().toISOString());
  const prevDriftSignatureRef = useRef<string>('');
  const initialMountRef = useRef<boolean>(true);

  const customPolicies = useMemo<OpaRegoPolicyFile[]>(
    () => (isPolicyUpdateSimulated ? [buildUpdatedGienPolicyFile()] : []),
    [isPolicyUpdateSimulated]
  );

  const activePolicies = useMemo(
    () => [...BUILTIN_OPA_REGO_POLICIES, ...customPolicies],
    [customPolicies]
  );

  const policyRevision = isPolicyUpdateSimulated
    ? 'OPA-Rego-2026.11.29-ZTAI02-Rev2.4.1'
    : 'OPA-Rego-2026.11.28-Baseline-v2.4';

  const policyDigest = useMemo(
    () => activePolicies.map((p) => p.digest.slice(0, 4)).join('-'),
    [activePolicies]
  );

  const scanTemplates = useMemo(() => {
    const findings: TemplateOpaDriftFinding[] = [];
    let compliantCount = 0;

    templates.forEach((tpl, idx) => {
      const content = tpl.draftContent || tpl.versions?.[0]?.content || '';
      const jurisdictions =
        tpl.jurisdictions && tpl.jurisdictions.length > 0 ? tpl.jurisdictions : DEFAULT_JURISDICTIONS;

      const evalResult = evaluatePromptAgainstRegoPolicies(content, jurisdictions, customPolicies);
      if (evalResult.violations.length === 0) {
        compliantCount += 1;
      } else {
        findings.push({
          templateId: tpl.id || `tpl_${idx}`,
          templateName: tpl.name || `Template ${idx + 1}`,
          content,
          jurisdictions,
          complianceScore: evalResult.complianceScore,
          status: evalResult.status,
          violations: evalResult.violations,
          failedPolicyFiles: Array.from(new Set(evalResult.violations.map((v) => v.regoFile))),
        });
      }
    });

    findings.sort((a, b) => a.complianceScore - b.complianceScore);
    return {
      totalTemplates: templates.length,
      compliantCount,
      driftedTemplates: findings,
    };
  }, [templates, customPolicies]);

  const activePromptDrift = useMemo(() => {
    const evalResult = evaluatePromptAgainstRegoPolicies(
      activePromptText,
      activeJurisdictions.length > 0 ? activeJurisdictions : DEFAULT_JURISDICTIONS,
      customPolicies
    );
    return {
      complianceScore: evalResult.complianceScore,
      status: evalResult.status,
      violations: evalResult.violations,
    };
  }, [activePromptText, activeJurisdictions, customPolicies]);

  // Automatic drift notification whenever newly drifted templates appear under latest OPA-Rego feed
  useEffect(() => {
    const sig = `${policyRevision}:${scanTemplates.driftedTemplates
      .map((d) => `${d.templateId}:${d.violations.length}`)
      .join('|')}`;

    if (initialMountRef.current) {
      initialMountRef.current = false;
      prevDriftSignatureRef.current = sig;
      if (scanTemplates.driftedTemplates.length > 0) {
        addToast(
          `OPA-Rego Policy Monitor: ${scanTemplates.driftedTemplates.length} template(s) exhibit GIEN compliance drift.`,
          'warning'
        );
      }
      return;
    }

    if (sig !== prevDriftSignatureRef.current) {
      prevDriftSignatureRef.current = sig;
      setLastCheckedUtc(new Date().toISOString());
      if (scanTemplates.driftedTemplates.length > 0) {
        addToast(
          `OPA-Rego Policy Drift Detected (${policyRevision}): ${scanTemplates.driftedTemplates.length} of ${scanTemplates.totalTemplates} template(s) require remediation.`,
          'warning'
        );
        onLogDriftAudit?.(
          scanTemplates.driftedTemplates.length,
          policyRevision,
          scanTemplates.driftedTemplates.map((d) => d.templateName)
        );
      } else {
        addToast(
          `OPA-Rego Policy Monitor: All ${scanTemplates.totalTemplates} templates align with ${policyRevision}.`,
          'success'
        );
      }
    }
  }, [
    policyRevision,
    scanTemplates.driftedTemplates,
    scanTemplates.totalTemplates,
    addToast,
    onLogDriftAudit,
  ]);

  const checkTemplatesForDrift = useCallback(
    (notifyEvenIfClean = true) => {
      setIsScanning(true);
      setLastCheckedUtc(new Date().toISOString());
      setTimeout(() => setIsScanning(false), 260);

      if (scanTemplates.driftedTemplates.length > 0) {
        addToast(
          `OPA-Rego Drift Check (${policyRevision}): ${scanTemplates.driftedTemplates.length} template(s) drifted out of ${scanTemplates.totalTemplates}.`,
          'warning'
        );
        onLogDriftAudit?.(
          scanTemplates.driftedTemplates.length,
          policyRevision,
          scanTemplates.driftedTemplates.map((d) => d.templateName)
        );
      } else if (notifyEvenIfClean) {
        addToast(
          `OPA-Rego Drift Check Complete: 100% of ${scanTemplates.totalTemplates} templates comply with ${policyRevision}.`,
          'success'
        );
      }
    },
    [policyRevision, scanTemplates, addToast, onLogDriftAudit]
  );

  const simulatePolicyUpdate = useCallback(() => {
    setIsPolicyUpdateSimulated(true);
    setLastCheckedUtc(new Date().toISOString());
  }, []);

  const resetPolicyBaseline = useCallback(() => {
    setIsPolicyUpdateSimulated(false);
    setLastCheckedUtc(new Date().toISOString());
    addToast('Reverted OPA-Rego drift monitor to baseline GIEN v2.4 policy pack.', 'info');
  }, [addToast]);

  return {
    policyRevision,
    policyDigest,
    lastCheckedUtc,
    totalTemplates: scanTemplates.totalTemplates,
    compliantCount: scanTemplates.compliantCount,
    driftedTemplates: scanTemplates.driftedTemplates,
    activePromptDrift,
    activePolicies,
    isPolicyUpdateSimulated,
    isScanning,
    checkTemplatesForDrift,
    simulatePolicyUpdate,
    resetPolicyBaseline,
  };
}
