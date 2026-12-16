import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  evaluatePromptAgainstRegoPolicies,
  EvaluatedRegoFileSummary,
  OpaRegoPolicyFile,
  RegoPolicyViolation,
  RegoSeverity,
} from '../utils/opaRegoEngine';

export type RegulatorySeverity = RegoSeverity;

export type RegulatoryViolation = RegoPolicyViolation;

export interface RegulatoryValidationState {
  isChecking: boolean;
  lastCheckedAt: number | null;
  activeJurisdictions: string[];
  usingDefaultBaseline: boolean;
  violations: RegulatoryViolation[];
  evaluatedRegoFiles: EvaluatedRegoFileSummary[];
  matchedRegoRuleCount: number;
  passedChecksCount: number;
  totalChecksCount: number;
  complianceScore: number;
  status: 'COMPLIANT' | 'WARNING' | 'NON_COMPLIANT';
  runImmediateCheck: () => void;
}

export function useRegulatoryValidation(
  promptText: string,
  selectedJurisdictions: string[],
  debounceMs = 260,
  customRegoPolicies: OpaRegoPolicyFile[] = []
): RegulatoryValidationState {
  const usingDefaultBaseline = selectedJurisdictions.length === 0;

  const activeJurisdictions = useMemo(() => {
    if (selectedJurisdictions.length > 0) {
      return Array.from(new Set(selectedJurisdictions.map((j) => j.toUpperCase())));
    }
    return ['EU-AI-ACT', 'DORA'];
  }, [selectedJurisdictions]);

  const [isChecking, setIsChecking] = useState<boolean>(false);
  const [lastCheckedAt, setLastCheckedAt] = useState<number | null>(() => Date.now());
  const [result, setResult] = useState(() =>
    evaluatePromptAgainstRegoPolicies(promptText, activeJurisdictions, customRegoPolicies)
  );

  const runImmediateCheck = useCallback(() => {
    setResult(
      evaluatePromptAgainstRegoPolicies(promptText, activeJurisdictions, customRegoPolicies)
    );
    setLastCheckedAt(Date.now());
    setIsChecking(false);
  }, [promptText, activeJurisdictions, customRegoPolicies]);

  useEffect(() => {
    setIsChecking(true);
    const timer = window.setTimeout(() => {
      setResult(
        evaluatePromptAgainstRegoPolicies(promptText, activeJurisdictions, customRegoPolicies)
      );
      setLastCheckedAt(Date.now());
      setIsChecking(false);
    }, debounceMs);

    return () => window.clearTimeout(timer);
  }, [promptText, activeJurisdictions, debounceMs, customRegoPolicies]);

  return {
    isChecking,
    lastCheckedAt,
    activeJurisdictions,
    usingDefaultBaseline,
    violations: result.violations,
    evaluatedRegoFiles: result.evaluatedRegoFiles,
    matchedRegoRuleCount: result.matchedRegoRuleCount,
    passedChecksCount: result.passedChecksCount,
    totalChecksCount: result.totalChecksCount,
    complianceScore: result.complianceScore,
    status: result.status,
    runImmediateCheck,
  };
}
