import React from 'react';
import { BellRing, ShieldAlert, CheckCircle, Activity } from 'lucide-react';
import { PromptTemplate, PromptVersion } from '../types';
import { PromptDriftMonitor } from './ui/PromptDriftMonitor';

interface TemplateDriftMonitorProps {
  templates: PromptTemplate[];
  onSelectVersion?: (version: PromptVersion) => void;
}

export default function TemplateDriftMonitor({ templates, onSelectVersion }: TemplateDriftMonitorProps) {
  // Aggregate versions from templates or generate standard trajectory
  const aggregatedVersions = React.useMemo(() => {
    const list: PromptVersion[] = [];
    templates.forEach((t) => {
      if (t.versions && t.versions.length > 0) {
        list.push(...t.versions);
      }
    });
    if (list.length === 0) {
      return [
        {
          id: 'v_init_0',
          content: 'Baseline prompt without system bounds or negative constraints.',
          timestamp: Date.now() - 86400000 * 6,
          description: 'v0.9 Initial Baseline Alpha',
          safetyScore: 56,
          refinementNote: 'Initial alpha draft without system prompt bounds',
          responseConsistencyScore: 58,
          driftPercentage: 0,
        },
        {
          id: 'v_init_1',
          content: 'Baseline prompt with negative constraints and strict tone.',
          timestamp: Date.now() - 86400000 * 4,
          description: 'v1.0 Added Negative Constraints',
          safetyScore: 78,
          refinementNote: 'Bound negative constraints: zero speculation and forbidden hallucinations',
          responseConsistencyScore: 72,
          driftPercentage: 8,
        },
        {
          id: 'v_init_2',
          content: 'Structured JSON schema output format with field validations.',
          timestamp: Date.now() - 86400000 * 2,
          description: 'v1.1 Strict JSON Schema',
          safetyScore: 89,
          refinementNote: 'Mandated structured JSON schema with explicit milestone fields',
          responseConsistencyScore: 85,
          driftPercentage: 11,
        },
        {
          id: 'v_init_3',
          content: 'Injected OPA/NIST grounding context and calibrated temperature.',
          timestamp: Date.now() - 86400000 * 1,
          description: 'v2.0 Production Master',
          safetyScore: 95,
          refinementNote: 'Injected OPA/NIST context grounding and tuned sampling temperature to 0.2',
          responseConsistencyScore: 94,
          driftPercentage: 14,
        },
      ];
    }
    return list;
  }, [templates]);

  return (
    <div className="space-y-4">
      <PromptDriftMonitor
        versions={aggregatedVersions}
        onSelectVersion={onSelectVersion}
      />
    </div>
  );
}
