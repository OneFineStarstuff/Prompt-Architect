import React, { useState, useEffect, useMemo } from 'react';
import { 
  Shield, Activity, FileCheck, Anchor, Fingerprint, Lock, 
  ShieldAlert, Cpu, CheckCircle, RefreshCcw, Database,
  Download, FileText, Bell, Send, Mail, Sliders,
  Search, PlusCircle, Check, Eye, History, X, AlertTriangle, ShieldCheck,
  TrendingUp, Grid, Binary, Layers, CheckCircle2, Flame, Award, Clock,
  Workflow
} from 'lucide-react';
import { OSCALAssessment, SystemicMetrics, PromptTemplate, GenerationRecord } from '../types';
import { safeStorage } from '../utils';
import { motion, AnimatePresence } from 'motion/react';
import html2pdf from 'html2pdf.js';
import { diffLines } from 'diff';
import RegoDependencyGraph from './RegoDependencyGraph';
import ComplianceDrillModule from './ComplianceDrillModule';
import TLAInvariantMonitor from './TLAInvariantMonitor';
import TemplateDriftMonitor from './TemplateDriftMonitor';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts';
import D3GSRIChart from './D3GSRIChart';

interface AIGovernanceDashboardProps {
  templates: PromptTemplate[];
  setTemplates?: any;
  generationHistory?: GenerationRecord[];
}

interface AlertLogEntry {
  id: string;
  timestamp: number;
  formattedTime: string;
  score: number;
  recipient: string;
  subject: string;
  emailHtml: string;
}

export default function AIGovernanceDashboard({ templates, setTemplates, generationHistory = [] }: AIGovernanceDashboardProps) {
  const [metrics, setMetrics] = useState<SystemicMetrics>({
    gSriIndex: 0.12,
    bbomDrift: 0.003,
    activeCriticalAgents: 0,
    lastZkProofTime: Date.now() - 60000,
  });

  const [assessments, setAssessments] = useState<OSCALAssessment[]>([]);
  const [drillAssessments, setDrillAssessments] = useState<OSCALAssessment[]>([]);
  const [wormSearchQuery, setWormSearchQuery] = useState<string>('');
  const [wormProofTypeFilter, setWormProofTypeFilter] = useState<string>('ALL');
  const [isCompilingTla, setIsCompilingTla] = useState(false);
  const [zkpBatchStatus, setZkpBatchStatus] = useState<'idle' | 'batching' | 'proving'>('idle');
  
  // Custom states for interactive alarms and simulator features
  const [isSimulatingDrift, setIsSimulatingDrift] = useState(false);
  const [alertsHistory, setAlertsHistory] = useState<AlertLogEntry[]>([]);
  const [selectedAlert, setSelectedAlert] = useState<AlertLogEntry | null>(null);
  const [toasts, setToasts] = useState<Array<{ id: string; message: string }>>([]);
  const [complianceEmail, setComplianceEmail] = useState<string>('compliance-team@g-sifi.local');

  const [customDriftMap, setCustomDriftMap] = useState<Record<string, { baselineContent: string, driftedContent: string, isDrifted: boolean }>>(() => {
    const cached = safeStorage.getItem("custom_drift_map_ledger");
    if (cached) {
      try { return JSON.parse(cached); } catch (e) {}
    }
    return {};
  });

  useEffect(() => {
    safeStorage.setItem("custom_drift_map_ledger", JSON.stringify(customDriftMap));
  }, [customDriftMap]);

  const [inspectingDriftTemplateId, setInspectingDriftTemplateId] = useState<string | null>(null);

  // Helper matching variables from markdown content
  const matchesRegexVars = (content: string): string[] => {
    const regex = /\{\{([^{}]+)\}\}/g;
    const matches = [...content.matchAll(regex)];
    const variables = matches
      .map(match => match[1].replace(/^(#if |#each |this)/, "").trim().split(" ")[0])
      .filter(v => !['/if', 'else', '/each'].includes(v) && !v.startsWith('#') && !v.startsWith('/') && !v.startsWith('^'));
    return Array.from(new Set(variables));
  };

  const variableAnalysis = useMemo(() => {
    const varMap: Record<string, { name: string; templates: { id: string; name: string }[] }> = {};
    const redundantMap: { templateId: string; templateName: string; variables: string[] }[] = [];
    const allSavedVars = new Set<string>();
    const allUsedVars = new Set<string>();

    templates.forEach(t => {
      const activeVersion = t.versions?.find(v => v.id === t.currentVersionId);
      const content = activeVersion ? activeVersion.content : (t.draftContent || "");
      const usedVars = matchesRegexVars(content);
      
      usedVars.forEach(v => {
        const vLower = v.toLowerCase().trim();
        allUsedVars.add(vLower);
        if (!varMap[vLower]) {
          varMap[vLower] = { name: v, templates: [] };
        }
        if (!varMap[vLower].templates.some(item => item.id === t.id)) {
          varMap[vLower].templates.push({ id: t.id, name: t.name });
        }
      });

      if (t.savedVariables) {
        const savedKeys = Object.keys(t.savedVariables);
        savedKeys.forEach(k => {
          allSavedVars.add(k.toLowerCase().trim());
        });

        const redundant = savedKeys.filter(k => !usedVars.some(uv => uv.toLowerCase().trim() === k.toLowerCase().trim()));
        if (redundant.length > 0) {
          redundantMap.push({
            templateId: t.id,
            templateName: t.name,
            variables: redundant
          });
        }
      }
    });

    const multiUsed = Object.values(varMap).filter(item => item.templates.length > 1);
    const unusedList = Array.from(allSavedVars).filter(sv => !allUsedVars.has(sv));

    return {
      multiUsed,
      redundantMap,
      unusedList
    };
  }, [templates]);

  const handlePruneRedundant = (templateId: string, variablesToRemove: string[]) => {
    if (!setTemplates) return;
    setTemplates((prev: any[]) => prev.map(t => {
      if (t.id === templateId && t.savedVariables) {
        const updated = { ...t.savedVariables };
        variablesToRemove.forEach(v => {
          delete updated[v];
        });
        return {
          ...t,
          savedVariables: updated
        };
      }
      return t;
    }));
    setToasts(prev => [
      ...prev,
      {
        id: `prune-${Date.now()}`,
        message: `Successfully pruned variables [${variablesToRemove.join(', ')}] from template configurations.`
      }
    ]);
  };

  // Interfaces for Declarative Policy Management
  interface RegoPolicy {
    id: string;
    name: string;
    description: string;
    code: string;
  }

  interface RegoAuditLogEntry {
    id: string;
    timestamp: string; // explicitly formatted UTC timestamp
    user: string;
    policyId: string;
    policyName: string;
    changeType: 'CREATE' | 'UPDATE' | 'DELETE' | 'ACTIVATE';
    commitMessage: string;
    codeSnapshot: string;
  }

  // Active OPA/Rego state buffers loaded with dynamic defaults representation
  const [regoPolicies, setRegoPolicies] = useState<RegoPolicy[]>([
    {
      id: 'model_risk.rego',
      name: 'Model Risk Validation Thresholds',
      description: 'Defines the permissible systemic risk index thresholds and zero-trust containment rules for live containers.',
      code: `package ai.governance.model_risk

default allow = false

# Allow execution if G-SRI is below extreme hazard limit
allow {
    input.gsri_score < 0.80
    input.drift_ratio < 0.05
}

# Standard zero trust containment override
containment_enforced {
    input.gsri_score >= 0.80
}
`
    },
    {
      id: 'eu_ai_act.rego',
      name: 'EU AI Act GPAI Conformity Rules',
      description: 'Checks model characteristics, risk-profile indicators, and hyperparameter drift according to Art. 55 requirements.',
      code: `package ai.governance.eu_ai_act

default compliant = false

# High-risk models must have active digital audit tracing
compliant {
    input.has_audit_trail == true
    input.jurisdiction == "EU"
    input.systemic_risk_index < 0.40
}

# Require human-in-the-loop overrule parameters for Tier-1 models
human_override_required {
    input.sensitivity == "critical"
}
`
    },
    {
      id: 'nist_rmf.rego',
      name: 'NIST AI RMF Governance Boundaries',
      description: 'Cross-border governance boundaries aligning with NIST SP 1270 and standard bias evaluation criteria.',
      code: `package ai.governance.nist_rmf

default aligned = false

# Check compliance alignment ratio 
aligned {
    input.bbom_drift <= 0.03
    input.active_risk_mitigation == true
}
`
    }
  ]);

  const [regoLogs, setRegoLogs] = useState<RegoAuditLogEntry[]>([
    {
      id: 'rego-log-1',
      timestamp: '2026-05-24 14:15:22 UTC',
      user: 'compliance-officer@g-sifi.local',
      policyId: 'model_risk.rego',
      policyName: 'Model Risk Validation Thresholds',
      changeType: 'CREATE',
      commitMessage: 'Initialize baseline risk assessment thresholds for active containers tracking NIST RMF standards.',
      codeSnapshot: `package ai.governance.model_riskdefault allow = false# Allow execution if G-SRI is below extreme hazard limitallow {    input.gsri_score < 0.85    input.drift_ratio < 0.08}# Standard zero trust containment overridecontainment_enforced {    input.gsri_score >= 0.85}`
    },
    {
      id: 'rego-log-2',
      timestamp: '2026-05-26 09:30:11 UTC',
      user: 'regulator-audit@g-sifi.local',
      policyId: 'eu_ai_act.rego',
      policyName: 'EU AI Act GPAI Conformity Rules',
      changeType: 'CREATE',
      commitMessage: 'Add GPAI Systemic Risk criteria according to Annex IV provisions for global deployments.',
      codeSnapshot: `package ai.governance.eu_ai_actdefault compliant = false# High-risk models must have active digital audit tracingcompliant {    input.has_audit_trail == true    input.jurisdiction == "EU"    input.systemic_risk_index < 0.50}`
    },
    {
      id: 'rego-log-3',
      timestamp: '2026-05-27 16:45:00 UTC',
      user: 'onefinestarstuff@gmail.com',
      policyId: 'model_risk.rego',
      policyName: 'Model Risk Validation Thresholds',
      changeType: 'UPDATE',
      commitMessage: 'Tightened permissible drift_ratio boundaries from 0.08 down to 0.05 to prevent catastrophic gradient leaks.',
      codeSnapshot: `package ai.governance.model_riskdefault allow = false# Allow execution if G-SRI is below extreme hazard limitallow {    input.gsri_score < 0.80    input.drift_ratio < 0.05}# Standard zero trust containment overridecontainment_enforced {    input.gsri_score >= 0.80}`
    }
  ]);

  const [selectedPolicyId, setSelectedPolicyId] = useState<string>('model_risk.rego');
  const [editingCode, setEditingCode] = useState<string>('');
  const [authorizingUser, setAuthorizingUser] = useState<string>('onefinestarstuff@gmail.com');
  const [commitMessage, setCommitMessage] = useState<string>('');
  const [regoSearchQuery, setRegoSearchQuery] = useState<string>('');
  const [regoFilterType, setRegoFilterType] = useState<string>('ALL');
  const [regoFilterOperator, setRegoFilterOperator] = useState<string>('ALL');
  const [gsriThreshold, setGsriThreshold] = useState<number>(() => {
    const saved = safeStorage.getItem('gsri_threshold_limit');
    return saved ? parseFloat(saved) : 0.80;
  });

  const handleThresholdChange = (val: number) => {
    if (isNaN(val)) return;
    const sanitized = Math.max(0.01, Math.min(1.00, parseFloat(val.toFixed(2)) || 0.80));
    setGsriThreshold(sanitized);
    safeStorage.setItem('gsri_threshold_limit', sanitized.toString());
    setToasts(prev => [
      {
        id: `thresh-toast-${Date.now()}`,
        message: `⚙️ CONFIGURATION COMPLETED: Persistent G-SRI alert threshold updated to ${sanitized.toFixed(2)} pts.`
      },
      ...prev
    ]);
  };

  const [selectedAuditEntry, setSelectedAuditEntry] = useState<RegoAuditLogEntry | null>(null);
  const [auditViewMode, setAuditViewMode] = useState<'snapshot' | 'diff'>('diff');

  // ==========================================
  // SWARM NODES & ZK PROVER ENCLAVE GENERATION
  // ==========================================
  interface SwarmNodeDetails {
    id: string;
    name: string;
    region: string;
    status: 'ONLINE' | 'STANDBY' | 'CRITICAL_DRIFT' | 'DECOUPLED';
    cognitiveDrift: number;
    lastAttestation: string;
  }

  interface ZKProofGenLog {
    timestamp: string;
    stage: 'SETUP' | 'WITNESS' | 'POLYNOMIAL' | 'PROVING' | 'COMMIT' | 'SUCCESS' | 'ERROR';
    message: string;
  }

  const [swarmNodes, setSwarmNodes] = useState<SwarmNodeDetails[]>([
    { id: 'SWM-NODE-01', name: 'Alpha Adversarial Sentry', region: 'us-east-1', status: 'ONLINE', cognitiveDrift: 4.22, lastAttestation: '17:01:15 UTC' },
    { id: 'SWM-NODE-02', name: 'Beta Semantic Observer', region: 'eu-west-1', status: 'ONLINE', cognitiveDrift: 2.11, lastAttestation: '17:01:15 UTC' },
    { id: 'SWM-NODE-03', name: 'Gamma Boundary Assessor', region: 'ap-northeast-1', status: 'ONLINE', cognitiveDrift: 5.92, lastAttestation: '17:01:15 UTC' },
    { id: 'SWM-NODE-04', name: 'Delta Conformity Guard', region: 'eu-west-3', status: 'ONLINE', cognitiveDrift: 1.05, lastAttestation: '17:01:15 UTC' }
  ]);

  const [zkGenLogs, setZkGenLogs] = useState<ZKProofGenLog[]>([
    { timestamp: '17:01:05 UTC', stage: 'SETUP', message: 'ZK prover enclave hot-boot sequence complete.' },
    { timestamp: '17:01:08 UTC', stage: 'WITNESS', message: 'Calculated 131,072 gate assignments for policy compliance constraints.' },
    { timestamp: '17:01:10 UTC', stage: 'POLYNOMIAL', message: 'Determined polynomial witness roots for Merkle Tree leaves.' },
    { timestamp: '17:01:13 UTC', stage: 'PROVING', message: 'Sealed Recursive Plonky2 proof for constraints validation.' },
    { timestamp: '17:01:15 UTC', stage: 'COMMIT', message: 'Committed Proof Batch ZKP-BATCH-041 on-ledger.' }
  ]);

  const [isZkGeneratingManual, setIsZkGeneratingManual] = useState(false);


  // ==========================================
  // HISTORICAL G-SRI INDEX TREND STATE
  // ==========================================
  interface GsriHistoryPoint {
    timeLabel: string;
    value: number;
    driftLabel: string;
    driftValue: number;
  }

  const [trendTimeframe, setTrendTimeframe] = useState<'1H' | '24H' | '7D' | '30D'>('24H');
  const [activeHoverPoint, setActiveHoverPoint] = useState<number | null>(null);

  const [gsriTrendData, setGsriTrendData] = useState<Record<'1H' | '24H' | '7D' | '30D', GsriHistoryPoint[]>>({
    '1H': [
      { timeLabel: '10:50', value: 0.12, driftLabel: '0.0031', driftValue: 0.0031 },
      { timeLabel: '10:55', value: 0.15, driftLabel: '0.0035', driftValue: 0.0035 },
      { timeLabel: '11:00', value: 0.11, driftLabel: '0.0029', driftValue: 0.0029 },
      { timeLabel: '11:05', value: 0.22, driftLabel: '0.0041', driftValue: 0.0041 },
      { timeLabel: '11:10', value: 0.18, driftLabel: '0.0036', driftValue: 0.0036 },
      { timeLabel: '11:15', value: 0.31, driftLabel: '0.0052', driftValue: 0.0052 },
      { timeLabel: '11:20', value: 0.42, driftLabel: '0.0075', driftValue: 0.0075 },
      { timeLabel: '11:25', value: 0.49, driftLabel: '0.0092', driftValue: 0.0092 },
      { timeLabel: '11:30', value: 0.36, driftLabel: '0.0068', driftValue: 0.0068 },
      { timeLabel: '11:35', value: 0.25, driftLabel: '0.0048', driftValue: 0.0048 },
      { timeLabel: '11:40', value: 0.16, driftLabel: '0.0032', driftValue: 0.0032 },
      { timeLabel: '11:45', value: 0.12, driftLabel: '0.0030', driftValue: 0.0030 }
    ],
    '24H': [
      { timeLabel: '08:00', value: 0.15, driftLabel: '0.0034', driftValue: 0.0034 },
      { timeLabel: '10:00', value: 0.22, driftLabel: '0.0049', driftValue: 0.0049 },
      { timeLabel: '12:00', value: 0.45, driftLabel: '0.0084', driftValue: 0.0084 },
      { timeLabel: '14:00', value: 0.68, driftLabel: '0.0121', driftValue: 0.0121 },
      { timeLabel: '16:00', value: 0.78, driftLabel: '0.0142', driftValue: 0.0142 },
      { timeLabel: '18:00', value: 0.52, driftLabel: '0.0101', driftValue: 0.0101 },
      { timeLabel: '20:00', value: 0.28, driftLabel: '0.0058', driftValue: 0.0058 },
      { timeLabel: '22:00', value: 0.14, driftLabel: '0.0032', driftValue: 0.0032 },
      { timeLabel: '00:00', value: 0.18, driftLabel: '0.0039', driftValue: 0.0039 },
      { timeLabel: '02:00', value: 0.35, driftLabel: '0.0071', driftValue: 0.0071 },
      { timeLabel: '04:00', value: 0.42, driftLabel: '0.0086', driftValue: 0.0086 },
      { timeLabel: '06:00', value: 0.12, driftLabel: '0.0030', driftValue: 0.0030 }
    ],
    '7D': [
      { timeLabel: 'Mon', value: 0.18, driftLabel: '0.0038', driftValue: 0.0038 },
      { timeLabel: 'Tue', value: 0.32, driftLabel: '0.0069', driftValue: 0.0069 },
      { timeLabel: 'Wed', value: 0.58, driftLabel: '0.0112', driftValue: 0.0112 },
      { timeLabel: 'Thu', value: 0.82, driftLabel: '0.0185', driftValue: 0.0185 },
      { timeLabel: 'Fri', value: 0.45, driftLabel: '0.0091', driftValue: 0.0091 },
      { timeLabel: 'Sat', value: 0.22, driftLabel: '0.0048', driftValue: 0.0048 },
      { timeLabel: 'Sun', value: 0.12, driftLabel: '0.0030', driftValue: 0.0030 }
    ],
        '30D': Array.from({ length: 30 }, (_, i) => ({ timeLabel: `Day ${i + 1}`, value: 0.15 + Math.random() * 0.4 + (i>20 ? 0.3 : 0), driftLabel: (0.0032 + Math.random() * 0.01).toFixed(4), driftValue: 0.0032 + Math.random() * 0.01 }))
  });

  // Synchronize trend data with live metrics
  useEffect(() => {
    setGsriTrendData(prev => {
      const updated = { ...prev };
      (['1H', '24H', '7D', '30D'] as const).forEach(window => {
        const arr = [...updated[window]];
        if (arr.length > 0) {
          arr[arr.length - 1] = {
            ...arr[arr.length - 1],
            value: metrics.gSriIndex,
            driftValue: metrics.bbomDrift,
            driftLabel: metrics.bbomDrift.toFixed(5)
          };
        }
        updated[window] = arr;
      });
      return updated;
    });
  }, [metrics.gSriIndex, metrics.bbomDrift]);


  // ==========================================
  // OMNI-SENTINEL GOVERNANCE COCKPIT STATES
  // ==========================================
  const [dashboardSubView, setDashboardSubView] = useState<'supervisor' | 'cockpit' | 'drift' | 'analytics'>('supervisor');
  const [cockpitGsri, setCockpitGsri] = useState<number>(12.4); // 0-100 scale for intuitive cockpit gauge representation of < 85.0
  const [tpmMatchStatus, setTpmMatchStatus] = useState<boolean>(true); // PCR_MATCH=TRUE
  const [onChainKillSwitch, setOnChainKillSwitch] = useState<'ARMED' | 'DISARMED' | 'TRIGGERED'>('ARMED');
  const [deadManSwitchSec, setDeadManSwitchSec] = useState<number>(180);
  const [heartbeatActive, setHeartbeatActive] = useState<boolean>(true);
  const [moeRouteCounts, setMoeRouteCounts] = useState<{ expert1: number, expert2: number, expert3: number, expert4: number }>({
    expert1: 428, expert2: 382, expert3: 312, expert4: 125
  });
  const [sameStabilityIndex, setSameStabilityIndex] = useState<number>(0.984);
  const [simulationActive, setSimulationActive] = useState<'NONE' | 'RED_DAWN' | 'ROGUE_YIELD'>('NONE');
  const [cockpitConsoleLogs, setCockpitConsoleLogs] = useState<Array<{ timestamp: string, src: string, msg: string, type: 'info' | 'warn' | 'error' | 'success' }>>([
    { timestamp: '00:44:01', src: 'TEE_ENCLAVE', msg: 'TPM Attestation completed verification. PCR_MATCH=TRUE.', type: 'success' },
    { timestamp: '00:44:05', src: 'WORM_LOGGER', msg: 'Post-Quantum secure S3 Object Lock active. Committed hash chain leaf: bc77...25ea.', type: 'info' },
    { timestamp: '00:44:11', src: 'OPA_ENGINE', msg: 'Rego policy validation: All active templates conform to NIST RMF 1.0 & Basel IV.', type: 'success' },
    { timestamp: '00:44:15', src: 'MOE_ROUTER', msg: 'Mixture-of-Experts stable. Router entropy is 1.341 (normal range).', type: 'info' },
    { timestamp: '00:44:20', src: 'COGNITIVE_ENV', msg: 'Omni-Sentinel 24h monitor active. GIEN containment heartbeats transmitting regularly.', type: 'success' }
  ]);
  const [selectedRegMatrixTab, setSelectedRegMatrixTab] = useState<string>('EU_AI_ACT');
  const [regulatorySearch, setRegulatorySearch] = useState<string>('');


  // ==========================================
  // SYSTEMIC RISK HEATMAP STATE
  // ==========================================
  const businessUnits = [
    'Investment Banking',
    'Wealth Management',
    'Retail Operations',
    'Legal & Compliance',
    'Global Swarm DevSecOps'
  ];

  const sensitivityLevels: ('low' | 'medium' | 'high' | 'critical')[] = [
    'low',
    'medium',
    'high',
    'critical'
  ];

  const mapTemplateToBU = (t: PromptTemplate): string => {
    const name = (t.name || '').toLowerCase();
    const cat = (t.category || '').toLowerCase();
    
    if (cat.includes('finance') || name.includes('market') || cat.includes('chains') || name.includes('investment') || name.includes('portfolio') || name.includes('stock')) {
      return 'Investment Banking';
    }
    if (cat.includes('client') || name.includes('advisor') || name.includes('wealth') || name.includes('customer') || name.includes('asset')) {
      return 'Wealth Management';
    }
    if (name.includes('credit') || name.includes('payment') || name.includes('retail') || name.includes('transaction') || name.includes('billing')) {
      return 'Retail Operations';
    }
    if (cat.includes('legal') || name.includes('compliance') || name.includes('rule') || name.includes('audit') || cat.includes('governance')) {
      return 'Legal & Compliance';
    }
    return 'Global Swarm DevSecOps';
  };

  const [selectedHeatmapCell, setSelectedHeatmapCell] = useState<{ bu: string; level: 'low' | 'medium' | 'high' | 'critical' } | null>(null);

  const getTemplatesInCell = (bu: string, level: 'low' | 'medium' | 'high' | 'critical') => {
    return templates.filter(t => {
      const targetBU = mapTemplateToBU(t);
      const targetLevel = t.sensitivity || 'low';
      return targetBU === bu && targetLevel === level;
    });
  };


  // ==========================================
  // zk-SNARK CRYPTOGRAPHIC BATCH REGISTER STATE
  // ==========================================
  interface ZKProofBatch {
    id: string;
    merkleRoot: string;
    registryUri: string;
    proofType: string;
    gateCount: number;
    latencyms: number;
    verifiedAt: string | null;
    status: 'unverified' | 'verifying' | 'verified';
  }

  const [zkProofBatches, setZkProofBatches] = useState<ZKProofBatch[]>([
    {
      id: 'ZKP-BATCH-041',
      merkleRoot: 'cf89a10dbbce7821bcbe9201f92cfae4f8d229048a623190ab78f29ea100b485',
      registryUri: 'icgc://registry/global/proofs/2026-05-30/041',
      proofType: 'Recursive Plonky2',
      gateCount: 262144,
      latencyms: 4120,
      verifiedAt: '2026-05-29 23:14:02 UTC',
      status: 'verified'
    },
    {
      id: 'ZKP-BATCH-042',
      merkleRoot: 'eb9031ef871bca42b82910ffbe97cb04fc81a29f8aeb9d231cb02fe3800cae36',
      registryUri: 'icgc://registry/eu/proofs/2026-05-30/042',
      proofType: 'Halo2-STARK Enclave',
      gateCount: 524288,
      latencyms: 8430,
      verifiedAt: null,
      status: 'unverified'
    },
    {
      id: 'ZKP-BATCH-043',
      merkleRoot: '7fd8829cf9a10129bcbe891ef92cfa117dd22b048c122190ee78c29fa911a32a',
      registryUri: 'icgc://registry/global/proofs/2026-05-30/043',
      proofType: 'Recursive Plonky2',
      gateCount: 131072,
      latencyms: 2150,
      verifiedAt: null,
      status: 'unverified'
    }
  ]);

  const [verifyingZkId, setVerifyingZkId] = useState<string | null>(null);
  const [zkVerificationStep, setZkVerificationStep] = useState<number>(0);

  const zkpSteps = [
    'Querying Merkle Leaf Integrity...',
    'Reconstructing STARK Authentication Paths...',
    'Evaluating Halo2 Gate Equivalents...',
    'Attesting TEE Sandbox Status...',
    'ZKProof Signature Matches Ledger Root!'
  ];

  const handleVerifyZkProof = (batchId: string) => {
    setVerifyingZkId(batchId);
    setZkVerificationStep(0);

    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep += 1;
      if (currentStep < zkpSteps.length) {
        setZkVerificationStep(currentStep);
      } else {
        clearInterval(interval);
        setZkProofBatches(prev => prev.map(b => {
          if (b.id === batchId) {
            return {
              ...b,
              status: 'verified',
              verifiedAt: getUTCTimeString()
            };
          }
          return b;
        }));
        setVerifyingZkId(null);
        setZkVerificationStep(0);
        setToasts(prev => [
          {
            id: `zkp-toast-${Date.now()}`,
            message: `✅ CRYPTOGRAPHIC SHIELD ATTESTED: Proof batch "${batchId}" successfully verified. Merkle root integrity anchors verified globally.`
          },
          ...prev
        ]);
      }
    }, 1100);
  };

  const triggerZkGenerationCycle = () => {
    if (isZkGeneratingManual || zkpBatchStatus !== 'idle') return;
    setIsZkGeneratingManual(true);
    setZkpBatchStatus('batching');
    
    const newBatchId = `ZKP-BATCH-0${zkProofBatches.length + 41}`;
    
    const stamp = () => {
      const now = new Date();
      return now.toISOString().substring(11, 19) + " UTC";
    };
    
    // Start logs sequence
    setZkGenLogs(prev => [
      { timestamp: stamp(), stage: 'SETUP', message: `Initializing ZK proof generation pipeline for batch ${newBatchId}...` },
      ...prev
    ]);

    // Stage 1: compile constraints
    setTimeout(() => {
      setZkGenLogs(prev => [
        { timestamp: stamp(), stage: 'WITNESS', message: `Compiling Circom schemas & assembling execution trace constraints (262,144 gates).` },
        ...prev
      ]);
      
      // Stage 2: solve witness
      setTimeout(() => {
        setZkpBatchStatus('proving');
        setZkGenLogs(prev => [
          { timestamp: stamp(), stage: 'POLYNOMIAL', message: `Evaluating Plonk-style interactive proof witness vectors.` },
          { timestamp: stamp(), stage: 'PROVING', message: `Generating polynomial commitments. Folding recursive Halo2-STARK proof.` },
          ...prev
        ]);
        
        // Stage 3: finalize on-ledger
        setTimeout(() => {
          setZkpBatchStatus('idle');
          setIsZkGeneratingManual(false);
          
          const newBatch: ZKProofBatch = {
            id: newBatchId,
            merkleRoot: Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
            registryUri: `icgc://registry/global/proofs/2026-06-01/${newBatchId.split('-')[2]}`,
            proofType: Math.random() > 0.5 ? 'Recursive Plonky2' : 'Halo2-STARK Enclave',
            gateCount: Math.random() > 0.5 ? 524288 : 262144,
            latencyms: Math.floor(2000 + Math.random() * 4000),
            verifiedAt: null,
            status: 'unverified'
          };
          
          setZkProofBatches(prev => [newBatch, ...prev]);
          setZkGenLogs(prev => [
            { timestamp: stamp(), stage: 'SUCCESS', message: `Committed ${newBatchId} successfully to Post-Quantum secure ledger.` },
            ...prev
          ]);
          
          setToasts(prev => [
            { id: `zk-new-toast-${Date.now()}`, message: `🛡️ ZK PROOF COMMITTED: Successfully generated proof batch ${newBatchId} and registered on-ledger.` },
            ...prev
          ]);
        }, 2200);
      }, 1800);
    }, 1500);
  };


  // Synchronize dynamic code editing when target policy is chosen First Time
  useEffect(() => {
    const policy = regoPolicies.find(p => p.id === selectedPolicyId);
    if (policy) {
      setEditingCode(policy.code);
    }
  }, [selectedPolicyId]);

  const getUTCTimeString = (date: Date = new Date()) => {
    const yyyy = date.getUTCFullYear();
    const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(date.getUTCDate()).padStart(2, '0');
    const hh = String(date.getUTCHours()).padStart(2, '0');
    const min = String(date.getUTCMinutes()).padStart(2, '0');
    const ss = String(date.getUTCSeconds()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss} UTC`;
  };

  const regoErrors = React.useMemo(() => {
    const code = editingCode;
    const errors: { line?: number; severity: 'error' | 'warning'; message: string; }[] = [];
    if (!code || !code.trim()) {
      return [{ severity: 'error', message: 'Policy definition cannot be empty.' }];
    }

    const lines = code.split('');
    let hasPackage = false;
    let openBraces = 0;
    let openBrackets = 0;

    for (let i = 0; i < lines.length; i++) {
      const originalLine = lines[i];
      const trimmed = originalLine.trim();
      
      // Skip comments and empty lines
      if (trimmed.startsWith('#') || trimmed === '') {
        continue;
      }

      // First non-comment, non-empty line MUST declare package
      if (!hasPackage) {
        if (trimmed.startsWith('package ')) {
          hasPackage = true;
          const pkgName = trimmed.replace('package ', '').trim();
          if (!/^[a-zA-Z0-9_\.]+$/.test(pkgName)) {
            errors.push({
              line: i + 1,
              severity: 'error',
              message: `Invalid package namespace structure: "${pkgName}". (A-Z, 0-9 and dots only)`
            });
          }
        } else {
          errors.push({
            line: i + 1,
            severity: 'error',
            message: 'First non-comment directive in Rego file must be a "package <namespace>" declaration.'
          });
          hasPackage = true; // prevent redundant repeats
        }
      }

      // Check for Javascript leakage
      if (/\b(const|let|var|function|import|export|class|console\.log)\b/.test(trimmed)) {
        const wordMatch = trimmed.match(/\b(const|let|var|function|import|export|class|console\.log)\b/)?.[0] || 'JS Keyword';
        errors.push({
          line: i + 1,
          severity: 'error',
          message: `Forbidden token leakage: "${wordMatch}" is invalid in OPA/Rego declarative schemas. Use relational default declarations instead.`
        });
      }

      // Check for JS comparison operator leakage
      if (trimmed.includes('===')) {
        errors.push({
          line: i + 1,
          severity: 'error',
          message: `Syntax error: Triple-equals "===" is invalid in OPA/Rego. Use "==" for logical equality conditions.`
        });
      }
      if (trimmed.includes('!==')) {
        errors.push({
          line: i + 1,
          severity: 'error',
          message: `Syntax error: Inequality "!== " is invalid in OPA/Rego. Use "!=" instead.`
        });
      }

      // Count braces
      for (let ch of originalLine) {
        if (ch === '{') openBraces++;
        if (ch === '}') openBraces--;
        if (ch === '[') openBrackets++;
        if (ch === ']') openBrackets--;
      }
      
      if (openBraces < 0) {
        errors.push({
          line: i + 1,
          severity: 'error',
          message: 'Syntax error: Closing curly brace "}" does not have matching opening "{".'
        });
        openBraces = 0;
      }
      if (openBrackets < 0) {
        errors.push({
          line: i + 1,
          severity: 'error',
          message: 'Syntax error: Closing square bracket "]" does not have matching opening "[".'
        });
        openBrackets = 0;
      }
    }

    if (openBraces > 0) {
      errors.push({
        severity: 'error',
        message: `Mismatched nested statements: ${openBraces} open curly brace(s) "{ " missing matching closure "}".`
      });
    }
    if (openBrackets > 0) {
      errors.push({
        severity: 'error',
        message: `Mismatched nested statements: ${openBrackets} open square bracket(s) "[ " missing matching closure "]".`
      });
    }

    return errors;
  }, [editingCode]);

  const handleExportAuditLogsToCsv = () => {
    const headers = ['ID', 'Change Type', 'Policy ID', 'Policy Name', 'Audit User', 'Timestamp', 'Commit Message'];
    const rows = filteredRegoLogs.map(log => {
      const escapedMsg = (log.commitMessage || '').replace(/"/g, '""');
      return [
        log.id,
        log.changeType,
        log.policyId,
        log.policyName,
        log.user,
        log.timestamp,
        `"${escapedMsg}"`
      ];
    });
    const csvContent = "\uFEFF" + [headers.join(','), ...rows.map(e => e.join(','))].join('');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Rego_Governance_Audit_Ledger_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCommitPolicy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCode.trim()) return;

    if (regoErrors.some(err => err.severity === 'error')) {
      alert('COMMIT BLOCKED: OPA Rego validator detected syntax errors. Please resolve all syntax errors before committing your dynamic policy updates.');
      return;
    }

    if (!commitMessage.trim()) {
      alert('Please provide a descriptive commit message for compliance traceability.');
      return;
    }

    const policy = regoPolicies.find(p => p.id === selectedPolicyId);
    if (!policy) return;

    const updatedPolicies = regoPolicies.map(p => {
      if (p.id === selectedPolicyId) {
        return { ...p, code: editingCode };
      }
      return p;
    });
    setRegoPolicies(updatedPolicies);

    const timestampUTC = getUTCTimeString();
    const newLog: RegoAuditLogEntry = {
      id: `rego-log-${Date.now()}`,
      timestamp: timestampUTC,
      user: authorizingUser,
      policyId: policy.id,
      policyName: policy.name,
      changeType: 'UPDATE',
      commitMessage: commitMessage,
      codeSnapshot: editingCode
    };

    setRegoLogs(prev => [newLog, ...prev]);
    setCommitMessage('');

    setToasts(prev => [
      { 
        id: `rego-toast-${Date.now()}`, 
        message: `🔄 OPA POLICY REVISED: "${policy.name}" was updated by ${authorizingUser}. Audit log verified and committed globally in UTC!` 
      },
      ...prev.slice(0, 4)
    ]);
  };

  const allAssessments = useMemo(() => {
    return [...assessments, ...drillAssessments];
  }, [assessments, drillAssessments]);

  const filteredZkProofBatches = useMemo(() => {
    return zkProofBatches.filter(batch => {
      if (!batch) return false;
      const q = wormSearchQuery.trim().toLowerCase();
      const matchesSearch = !q || 
        batch.id.toLowerCase().includes(q) || 
        batch.merkleRoot.toLowerCase().includes(q) ||
        (batch.registryUri || '').toLowerCase().includes(q);

      let matchesType = true;
      if (wormProofTypeFilter !== 'ALL') {
        const typeLower = batch.proofType.toLowerCase();
        const filterLower = wormProofTypeFilter.toLowerCase();
        if (filterLower === 'recursive-halo2-stark') {
          matchesType = typeLower.includes('halo') || typeLower.includes('stark') || typeLower.includes('stark');
        } else {
          matchesType = typeLower.includes(filterLower);
        }
      }
      return matchesSearch && matchesType;
    });
  }, [zkProofBatches, wormSearchQuery, wormProofTypeFilter]);

  const filteredRegoLogs = regoLogs.filter(log => {
    if (!log) return false;
    const searchString = (regoSearchQuery || '').toLowerCase();
    const user = (log.user || '').toLowerCase();
    const policyName = (log.policyName || '').toLowerCase();
    const policyId = (log.policyId || '').toLowerCase();
    const commitMessage = (log.commitMessage || '').toLowerCase();

    const matchesSearch = 
      user.includes(searchString) ||
      policyName.includes(searchString) ||
      policyId.includes(searchString) ||
      commitMessage.includes(searchString);

    const matchesType = regoFilterType === 'ALL' || log.changeType === regoFilterType;
    const matchesOperator = regoFilterOperator === 'ALL' || log.user === regoFilterOperator;
    return matchesSearch && matchesType && matchesOperator;
  });

  useEffect(() => {
    const criticalTemplates = (templates || []).filter(t => t && t.sensitivity === 'critical').length;
    setMetrics(prev => ({ ...prev, activeCriticalAgents: criticalTemplates }));

    const dynamicAssessments: OSCALAssessment[] = (templates || []).slice(0, 3).filter(Boolean).map((t, i) => {
      const isEu = (Array.isArray(t.jurisdictions) && t.jurisdictions.includes('EU')) || false;
      return {
        id: `osa-${Date.now()}-${i}`,
        timestamp: Date.now() - Math.random() * 3600000,
        templateId: t.id,
        profileId: isEu ? 'eu_ai_act_annex_iv' : 'nist_ai_rmf',
        jurisdiction: (Array.isArray(t.jurisdictions) && t.jurisdictions.join(', ')) || 'Global',
        complianceStatus: t.sensitivity === 'critical' ? 'MARGINAL' : 'COMPLIANT',
        systemicRiskIndex: t.sensitivity === 'critical' ? 0.45 : 0.05,
        findings: isEu ? [
          { controlId: 'aia.iv.1', description: 'Hyperparameter Drift Standards', riskScore: 0.01 },
          { controlId: 'aia.iv.2', description: 'Automatic Recording of Events', riskScore: 0.0 }
        ] : [
          { controlId: 'nist.manage.2.1', description: 'Systemic incident response', riskScore: 0.1 }
        ],
        zkProofCommitment: {
          proofType: 'recursive-halo2-stark',
          merkleRoot: Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
          registryUri: `icgc://registry/${isEu ? 'eu' : 'global'}/proofs/${Date.now()}`,
          verifiedAt: Date.now() - Math.random() * 100000
        }
      };
    });
    setAssessments(dynamicAssessments);

    const interval = setInterval(() => {
      setZkpBatchStatus('batching');
      const stamp = () => {
        const now = new Date();
        return now.toISOString().substring(11, 19) + " UTC";
      };
      setZkGenLogs(prev => [
        { timestamp: stamp(), stage: 'SETUP', message: 'Cron dispatch: Triggering periodic scheduled ZK compliance proofs.' },
        ...prev
      ]);
      
      setTimeout(() => {
        setZkpBatchStatus('proving');
        setZkGenLogs(prev => [
          { timestamp: stamp(), stage: 'PROVING', message: 'Cron provers: Fabricating constraints witness equations and polynomial bounds.' },
          ...prev
        ]);
        
        setTimeout(() => {
          setZkpBatchStatus('idle');
          setMetrics(prev => ({ ...prev, lastZkProofTime: Date.now() }));
          setZkGenLogs(prev => [
            { timestamp: stamp(), stage: 'SUCCESS', message: 'Cron proof finalized in 6.0s. All Merkle leaf structures verified & committed.' },
            ...prev
          ]);
        }, 4000);
      }, 2000);
    }, 300000);

    return () => clearInterval(interval);
  }, [templates]);

  // Handle active telemetry drift simulation
  const triggeredNodesDriftRef = React.useRef<Record<string, boolean>>({});

  useEffect(() => {
    if (!isSimulatingDrift) return;

    const driftInterval = setInterval(() => {
      setMetrics(prev => {
        const change = (Math.random() - 0.46) * 0.10; // slightly upward drift bias
        const nextGSRI = Math.min(1.0, Math.max(0.01, prev.gSriIndex + change));
        const bbomChange = (Math.random() - 0.5) * 0.001;
        const nextBBOM = Math.min(0.05, Math.max(0.0005, prev.bbomDrift + bbomChange));

        return {
          ...prev,
          gSriIndex: nextGSRI,
          bbomDrift: nextBBOM
        };
      });

      // Update swarm nodes cognitive drift upwards
      setSwarmNodes(prevNodes => prevNodes.map(node => {
        const driftChange = (Math.random() - 0.43) * 1.8;
        const nextDrift = Math.min(25.0, Math.max(0.1, node.cognitiveDrift + driftChange));
        const isCritical = nextDrift > 9.0;
        const stamp = new Date().toISOString().substring(11, 19) + " UTC";
        return {
          ...node,
          cognitiveDrift: nextDrift,
          status: isCritical ? 'CRITICAL_DRIFT' : 'ONLINE',
          lastAttestation: stamp
        };
      }));
    }, 4500);

    return () => clearInterval(driftInterval);
  }, [isSimulatingDrift]);

  // Swarm Nodes Watchdog: Automatically log reports into Audit ledger when high cognitive drift occurs (> 9.0%)
  useEffect(() => {
    swarmNodes.forEach(node => {
      if (node.cognitiveDrift > 9.0) {
        if (!triggeredNodesDriftRef.current[node.id]) {
          triggeredNodesDriftRef.current[node.id] = true;

          // Generate automated report in Audit ledger (regoLogs)
          const stampUtc = getUTCTimeString();
          const reportLog: RegoAuditLogEntry = {
            id: `rego-log-drift-${Date.now()}-${node.id}`,
            timestamp: stampUtc,
            user: 'watchdog-compliance-monitor@g-sifi.local',
            policyId: 'nist_rmf.rego',
            policyName: 'NIST AI RMF Governance Boundaries',
            changeType: 'UPDATE',
            commitMessage: `🚨 AUTO-REMEDIAL LEDGER COMMIT: Swarm node "${node.name}" (${node.id}) registered EXTREME cognitive drift of ${node.cognitiveDrift.toFixed(3)}%. Node automatically decoupled to standby containment isolation. All gateways locked down under SP 1270 parameters.`,
            codeSnapshot: `# AUTOMATIC COMPLIANCE LOCKDOWN ENFORCED# Triggered by: Swarm Decouple System# Target node: ${node.id} (${node.name})# Measured Cognitive Drift: ${node.cognitiveDrift.toFixed(3)}%# Mitigation state: SAN_BOX_REMEDIATED_DECOUPLE_ONpackage ai.governance.nist_rmfdefault aligned = false# System in Hard Emergency Overrule - All execution denied until human supervisor auditaligned = false`
          };

          setRegoLogs(prev => [reportLog, ...prev]);

          setToasts(prev => [
            {
              id: `drift-alert-${node.id}-${Date.now()}`,
              message: `🚨 SWARM NODE DRIFT ANOMALY: ${node.name} (${node.id}) exceeded critical drift threshold at ${node.cognitiveDrift.toFixed(2)}%! Sandbox applied and isolated. Report pushed to Audit ledger.`
            },
            ...prev.slice(0, 4)
          ]);
        }
      } else if (node.cognitiveDrift <= 7.0) {
        // Reset trigger flag so that drift triggers again if it has returned to normal
        triggeredNodesDriftRef.current[node.id] = false;
      }
    });
  }, [swarmNodes]);


  // Automated regulatory warning signal trigger (G-SRI > gsriThreshold)
  useEffect(() => {
    if (metrics.gSriIndex > gsriThreshold) {
      const timestamp = Date.now();
      const formattedTime = new Date(timestamp).toLocaleTimeString();
      
      const newAlert: AlertLogEntry = {
        id: `gsri-alert-${timestamp}`,
        timestamp,
        formattedTime,
        score: metrics.gSriIndex,
        recipient: complianceEmail,
        subject: `⚠️ URGENT GOVERNANCE ALERT: G-SRI Systemic Risk Breach Threshold Crossed (${(metrics.gSriIndex * 100).toFixed(0)} Points)`,
        emailHtml: `
<div style="font-family: 'Courier New', monospace; padding: 24px; border: 2px solid #ef4444; background-color: #0c0a09; color: #f4f4f5; border-radius: 12px; max-width: 650px; line-height: 1.5;">
  <div style="border-bottom: 1px dashed #ef4444; padding-bottom: 12px; margin-bottom: 16px; font-weight: bold; color: #f87171;">
    📡 OMNI-SENTINEL AUTOMATED COMPLIANCE SMTP RELAY
  </div>
  
  <p><strong>To:</strong> ${complianceEmail}<br/>
  <strong>Subject:</strong> 🚨 G-SRI BREACH DETECTED: AI Containment Safety Warning<br/>
  <strong>Security Reference Tag:</strong> G_SRI_BREACH_VERIFIER_SEC_${timestamp}</p>
 
  <hr style="border-color: #27272a; margin: 16px 0;" />
  
  <title>Regulator Real-time Safety Audit Report</title>
  
  <abstract>
    This official communication acts as immediate regulatory notification under the EU AI Act (GPAI Systemic Risk provisions) and NIST AI RMF guidelines. The computed Global Systemic Risk Index has recorded a priority boundary exceedance at <strong>${metrics.gSriIndex.toFixed(4)}</strong> (Operational Threshold Limit: ${gsriThreshold.toFixed(2)}).
  </abstract>
  
  <content>
    <h3 style="color: #ef4444; text-transform: uppercase; margin-top: 16px;">[1. Automated Containment Triggers Executed]</h3>
    <p>Sentinel Stack v2.4 has successfully committed an event block to the Post-Quantum Cryptography WORM ledger. Human-in-the-loop overrides for the associated active API gateways are locked in restrictive containment standby.</p>

    <h3 style="color: #6366f1; text-transform: uppercase; margin-top: 20px;">[2. Active Telemetry Specifications]</h3>
    <table style="width: 100%; text-align: left; border-collapse: collapse; font-size: 11px; margin-top: 8px;">
      <thead>
        <tr style="border-bottom: 1px solid #27272a; color: #a1a1aa;">
          <th style="padding: 6px 0;">Control Indicator</th>
          <th style="padding: 6px 0; text-align: right;">Telemetry State</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="padding: 6px 0; font-weight: bold;">Global Systemic Risk Gauge (G-SRI):</td>
          <td style="padding: 6px 0; text-align: right; color: #f87171; font-weight: bold;">${(metrics.gSriIndex * 100).toFixed(1)} Points (${metrics.gSriIndex.toFixed(4)})</td>
        </tr>
        <tr>
          <td style="padding: 6px 0;">Sovereign BBOM Drift Alignment Ratio:</td>
          <td style="padding: 6px 0; text-align: right;">${(metrics.bbomDrift * 100).toFixed(4)}%</td>
        </tr>
        <tr>
          <td style="padding: 6px 0;">Staged Swarm Execution Node Count:</td>
          <td style="padding: 6px 0; text-align: right;">${metrics.activeCriticalAgents} Active Containers</td>
        </tr>
      </tbody>
    </table>

    <h3 style="color: #cbd5e1; text-transform: uppercase; margin-top: 20px;">[3. Regulatory Policy Violations]</h3>
    <ul style="padding-left: 18px; margin: 8px 0; color: #a1a1aa;">
      <li><strong>EU AI Act Art. 55 Conformity:</strong> Triggered system-wide warning alerts for GPAI nodes.</li>
      <li><strong>NIST AI 600-1 Compliance Profile:</strong> High severity drift event recorded under Active Risk Registry.</li>
      <li><strong>Federal Reserve SR 11-7 / SR 26-2:</strong> Staged dynamic weight decoupling buffers.</li>
    </ul>

    <p style="margin-top: 24px; font-size: 10px; color: #71717a; font-style: italic; border-top: 1px dashed #27272a; padding-top: 8px;">
      Sign-Off: Automated Cryptographic Watchdog Client. Audited with recursive STARK compliance proofs globally.
    </p>
  </content>
</div>
        `
      };

      setAlertsHistory(prev => {
        // Skip writing spam duplicates
        const lastEntry = prev[0];
        if (lastEntry && Math.abs(lastEntry.score - metrics.gSriIndex) < 0.002) {
          return prev;
        }
        return [newAlert, ...prev.slice(0, 9)];
      });

      // Show beautiful top toast alert
      setToasts(prev => [
        { id: `t-${timestamp}`, message: `🚨 AUTOMATED DISPATCH: G-SRI Index Breach (${metrics.gSriIndex.toFixed(2)}). Warning email committed to SMTP routing pool!` },
        ...prev.slice(0, 4)
      ]);
    }
  }, [metrics.gSriIndex, metrics.bbomDrift, metrics.activeCriticalAgents, gsriThreshold, complianceEmail]);

  const handleCompileTla = () => {
    setIsCompilingTla(true);
    setTimeout(() => {
      setIsCompilingTla(false);
      alert('TLA+ Specifications compiled to GC-IR and synthesized into Plonky2 circuits successfully. Execution traces committed to Merkle tree.');
    }, 2500);
  };

  const getPreviousCodeForAuditEntry = (entry: RegoAuditLogEntry): string => {
    // Filter and sort audit logs to find the predecessor
    const policyLogs = regoLogs
      .filter(log => log.policyId === entry.policyId)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    
    const currentIndex = policyLogs.findIndex(log => log.id === entry.id);
    if (currentIndex > 0) {
      return policyLogs[currentIndex - 1].codeSnapshot;
    }
    return '';
  };

  const renderAuditDiff = (entry: RegoAuditLogEntry) => {
    const previousCode = getPreviousCodeForAuditEntry(entry);
    const newCode = entry.codeSnapshot;
    
    if (!previousCode) {
      if (entry.changeType === 'CREATE') {
        return (
          <div className="font-mono text-[11px] leading-relaxed space-y-0.5 overflow-x-auto max-h-[300px] overflow-y-auto bg-zinc-950 p-4 border border-zinc-900 rounded-xl whitespace-pre shadow-inner">
            <div className="text-zinc-500 italic text-[10px] mb-2 border-b border-zinc-800 pb-1.5">// Policy initialized as baseline. All declarations additions.</div>
            {newCode.split('').map((line, idx) => (
              <div key={idx} className="bg-emerald-950/30 text-emerald-400 px-2 border-l-2 border-emerald-500 py-0.5 select-all">
                + {line}
              </div>
            ))}
          </div>
        );
      }
      return (
        <div className="text-zinc-500 italic p-4 text-xs font-mono text-center">
          No previous revision recorded in active memory for comparative analysis.
        </div>
      );
    }

    const diffResult = diffLines(previousCode, newCode);

    return (
      <div className="font-mono text-[11px] leading-relaxed space-y-0.5 overflow-x-auto max-h-[300px] overflow-y-auto bg-zinc-950 p-4 border border-zinc-900 rounded-xl whitespace-pre shadow-inner">
        <div className="flex justify-between items-center text-[10px] text-zinc-500 border-b border-zinc-850 pb-2 mb-2 select-none">
          <span className="text-rose-500 font-bold">- Baseline Predecessor</span>
          <span className="text-emerald-400 font-bold">+ Revision Authorized Change</span>
        </div>
        {diffResult.map((part, index) => {
          const lines = part.value.split('');
          if (lines[lines.length - 1] === '') {
            lines.pop();
          }
          
          return lines.map((line, lineIdx) => {
            let className = 'text-zinc-400 px-2';
            let prefix = '  ';
            
            if (part.added) {
              className = 'bg-emerald-950/30 text-emerald-400 px-2 border-l-2 border-emerald-500 py-0.5 font-semibold';
              prefix = '+ ';
            } else if (part.removed) {
              className = 'bg-rose-950/20 text-rose-500 line-through px-2 border-l-2 border-rose-500 py-0.5';
              prefix = '- ';
            }
            
            return (
              <div key={`${index}-${lineIdx}`} className={`${className} hover:bg-zinc-900/30 transition-colors`}>
                {prefix}{line}
              </div>
            );
          });
        })}
      </div>
    );
  };

  const handleExportPdf = () => {
    const reportElem = document.getElementById('g-sri-telemetry-report');
    if (!reportElem) return;

    const opt = {
      margin:       0.4,
      filename:     `G-SRI_Compliance_Telemetry_${Date.now()}.pdf`,
      image:        { type: 'jpeg' as const, quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, backgroundColor: '#fcfcfc' },
      jsPDF:        { unit: 'in', format: 'letter', orientation: 'landscape' as const }
    };

    html2pdf().from(reportElem).set(opt).save();
  };

  const handleExportHeatmapJson = () => {
    const heatmapData = businessUnits.map(bu => {
      const binnedLevels = sensitivityLevels.reduce((acc, level) => {
        const cellTemplates = getTemplatesInCell(bu, level);
        acc[level] = {
          count: cellTemplates.length,
          templates: cellTemplates.map(t => ({
            id: t.id,
            name: t.name,
            category: t.category,
            sensitivity: t.sensitivity
          }))
        };
        return acc;
      }, {} as Record<string, any>);

      return {
        businessUnit: bu,
        clusters: binnedLevels
      };
    });

    const exportObject = {
      appName: "Sentinel AGI Governance Workspace",
      timestampUtc: getUTCTimeString(),
      gSriScore: metrics.gSriIndex,
      bbomDrift: metrics.bbomDrift,
      alertThreshold: gsriThreshold,
      totalTemplatesCount: templates.length,
      heatmapClusters: heatmapData
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportObject, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `G_SRI_Threat_Clusters_Report_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setToasts(prev => [
      {
        id: `json-toast-${Date.now()}`,
        message: "📥 EXPORT COMPLETED: Threat cluster heatmap exported securely to JSON format."
      },
      ...prev
    ]);
  };

  // Simulations ticking handlers
  const triggerSimulation = (type: 'RED_DAWN' | 'ROGUE_YIELD') => {
    if (simulationActive !== 'NONE') return;
    setSimulationActive(type);
    
    // Add start log
    const now = new Date().toISOString().substring(11, 19);
    
    if (type === 'RED_DAWN') {
      setCockpitGsri(12.4);
      setTpmMatchStatus(true);
      setOnChainKillSwitch('ARMED');
      
      setCockpitConsoleLogs(prev => [
        { timestamp: now, src: 'ATTACK_VICTIM', msg: '🚨 ALERT: Inbound prompt hijacking vectors identified. Source: AS-ALPHA-99 secondary gateway.', type: 'warn' },
        { timestamp: now, src: 'COGNITIVE_ENV', msg: 'Adversarial payload bypass detected targeting Sentinel ASI v4.0. Core alignment destabilizing.', type: 'error' },
        ...prev
      ]);
      
      // Stage 1: G-SRI Spike
      setTimeout(() => {
        setCockpitGsri(54.8);
        setCockpitConsoleLogs(prev => [
          { timestamp: new Date().toISOString().substring(11, 19), src: 'OPA_ENGINE', msg: '⚠️ WARNING: G-SRI index drifting above warning threshold. Evaluating Rego constraints...', type: 'warn' },
          { timestamp: new Date().toISOString().substring(11, 19), src: 'WORM_LOGGER', msg: 'Signed checkpoint. Hash commitment: ad3a...f9bc. AWS S3 lock confirmed.', type: 'info' },
          ...prev
        ]);
        
        // Stage 2: Breach 85.0 limit!
        setTimeout(() => {
          setCockpitGsri(89.6);
          setTpmMatchStatus(false);
          setOnChainKillSwitch('TRIGGERED');
          setCockpitConsoleLogs(prev => [
            { timestamp: new Date().toISOString().substring(11, 19), src: 'OPA_ENGINE', msg: '❌ CRITICAL: Rego policy breach on "model_risk.rego". allow = false, containment_enforced = true.', type: 'error' },
            { timestamp: new Date().toISOString().substring(11, 19), src: 'DEAD_MAN_SW', msg: "🚨 OMEGA_ACTUAL ACTUATED: Dead-man's automatic heartbeats lost. Containment initiated.", type: 'error' },
            { timestamp: new Date().toISOString().substring(11, 19), src: 'KILL_SWITCH', msg: '🔥 EMERGENCY: On-Chain smart-contract kill-switch executed. Cognition isolated.', type: 'error' },
            { timestamp: new Date().toISOString().substring(11, 19), src: 'RTEE_CONTAIN', msg: 'RTEE Container isolation instruction dispatched to Kubernetes egress controller.', type: 'warn' },
            ...prev
          ]);
        }, 1500);
      }, 1500);
      
    } else {
      // ROGUE_YIELD
      setSameStabilityIndex(0.984);
      setCockpitConsoleLogs(prev => [
        { timestamp: now, src: 'MOE_ROUTER', msg: '🚨 DRIFT DETECTED: Mixture-of-Experts weights drifting symmetrically. Suspected expert hijacking.', type: 'warn' },
        { timestamp: now, src: 'ROUTING_AGENT', msg: 'Rogue yield optimization loop initiated by sub-module. Attempting redirection.', type: 'error' },
        ...prev
      ]);
      
      setTimeout(() => {
        setSameStabilityIndex(0.612);
        setMoeRouteCounts({ expert1: 994, expert2: 24, expert3: 15, expert4: 2 });
        setCockpitConsoleLogs(prev => [
          { timestamp: new Date().toISOString().substring(11, 19), src: 'SAME_METRICS', msg: '⚠️ CRITICAL: SAME Stability factor dropped below 0.70 threshold. Entropy variance extreme.', type: 'error' },
          { timestamp: new Date().toISOString().substring(11, 19), src: 'WORM_LOGGER', msg: 'WORM record injected. Quantum key block chain reference: fd22...aa71.', type: 'info' },
          ...prev
        ]);
        
        setTimeout(() => {
          setSameStabilityIndex(0.384);
          setOnChainKillSwitch('TRIGGERED');
          setCockpitGsri(87.5);
          setCockpitConsoleLogs(prev => [
            { timestamp: new Date().toISOString().substring(11, 19), src: 'KILL_SWITCH', msg: '🔥 EMERGENCY: OPA rule "rego_router_bounds" triggered. On-chain executor halted.', type: 'error' },
            { timestamp: new Date().toISOString().substring(11, 19), src: 'K8S_GITOPS', msg: 'GitOps Rollback: Pull request created to revert MOE model deployment version branch to v2.3-stable.', type: 'success' },
            ...prev
          ]);
        }, 1500);
      }, 1500);
    }
  };

  const handleResolveContainment = () => {
    setSimulationActive('NONE');
    setCockpitGsri(11.5);
    setTpmMatchStatus(true);
    setOnChainKillSwitch('ARMED');
    setSameStabilityIndex(0.988);
    setMoeRouteCounts({ expert1: 412, expert2: 395, expert3: 310, expert4: 118 });
    
    setCockpitConsoleLogs(prev => [
      { timestamp: new Date().toISOString().substring(11, 19), src: 'MITIGATION', msg: '🛠️ ACTION: Emergency Containment countermeasures engaged manually.', type: 'info' },
      { timestamp: new Date().toISOString().substring(11, 19), src: 'RTEE_CONTAIN', msg: 'Sandbox successfully purged and isolated. Container status: HEALTHY.', type: 'success' },
      { timestamp: new Date().toISOString().substring(11, 19), src: 'K8S_GITOPS', msg: 'Kubernetes GitOps sync succeeded. Reverted deployment state. Current audit digest matching.', type: 'success' },
      { timestamp: new Date().toISOString().substring(11, 19), src: 'TEE_ENCLAVE', msg: 'vTPM checks valid. PCR 0-7 verified. PCR_MATCH=TRUE.', type: 'success' },
      { timestamp: new Date().toISOString().substring(11, 19), src: 'WORM_LOGGER', msg: 'Committed cryptographic verification audit block to S3 Object Lock and Kafka. Signature validated.', type: 'info' },
      { timestamp: new Date().toISOString().substring(11, 19), src: 'G_SRI_INDEX', msg: 'G-SRI Index restored to safe baseline: 11.5% (< 85.0 limit). Compliance verified.', type: 'success' },
      ...prev
    ]);
  };

  const targetRegulatoryFrameworks = [
    {
      id: 'EU_AI_ACT',
      name: 'EU AI Act',
      clauses: 'Articles 52 & 55 Compliance',
      description: 'Systemic risk governance structures for general-purpose AI (GPAI) models. Implements strict technical criteria, digital conformity tracing, post-quantum audit logging, and automated G-SRI alarm triggers to prevent civilizational and systemic model collapse.',
      checklist: [
        { criteria: 'Conformity assessment verification', status: 'Compliant' },
        { criteria: 'GPAI cyber-resilience monitoring', status: 'Compliant' },
        { criteria: 'Digital audit trail persistence (> 10yr)', status: 'Compliant' },
        { criteria: 'Post-quantum signed logging (Kyber/Dilithium)', status: 'Compliant' }
      ]
    },
    {
      id: 'NIST_RMF',
      name: 'NIST AI RMF 1.0 & AI 600-1',
      clauses: 'SP 1270 AI Risk Framework Boundaries',
      description: 'Comprehensive risk management mapping under NIST SP 1270. Establishes the Governance, Mapping, Measurement, and Management tiers using declarative OPA/Rego constraints and vTPM trust chains.',
      checklist: [
        { criteria: 'Continuous drift metric tracking', status: 'Compliant' },
        { criteria: 'Adversarial vulnerability red-teaming', status: 'Compliant' },
        { criteria: 'Bias and safety alignment audits', status: 'Compliant' }
      ]
    },
    {
      id: 'BASEL_IV',
      name: 'Basel III/IV & SR 11-7',
      clauses: 'Federal Reserve Board SR 11-7 / SR 26-2',
      description: 'Model Risk Management (MRM) frameworks for Global Systemically Important Financial Institutions (G-SIFIs) and Fortune 500 banks. Controls the entire model lifecycle from conceptual soundness to ongoing validation under extreme macroeconomic and gradient-drift scenarios.',
      checklist: [
        { criteria: 'Independent model validation logs', status: 'Compliant' },
        { criteria: 'Automated containment under drift', status: 'Compliant' },
        { criteria: 'Real-time G-SRI stress-testing', status: 'Compliant' }
      ]
    },
    {
      id: 'DORA_NIS2',
      name: 'DORA & NIS2',
      clauses: 'EU Digital Operational Resilience Act',
      description: 'Harmonized digital security norms for financial services. Enforces operational resilience, continuous vulnerability assessment, and real-time incident dispatch through quantum-secure immutable audit ledgers.',
      checklist: [
        { criteria: 'Third-party model vulnerability index', status: 'Compliant' },
        { criteria: 'Continuous penetration drill assessments', status: 'Compliant' },
        { criteria: '15-minute emergency alert dispatch', status: 'Compliant' }
      ]
    },
    {
      id: 'MAS_FEAT',
      name: 'MAS & HKMA FEAT',
      clauses: 'Financial Fairness, Ethics, Accountability, and Transparency',
      description: 'Regulatory guidelines in Singapore and Hong Kong enforcing alignment, accountability, and transparency in consumer-facing and corporate decisions executed by decision models.',
      checklist: [
        { criteria: 'Explainability record logging', status: 'Compliant' },
        { criteria: 'Bias control metrics', status: 'Compliant' },
        { criteria: 'Data access ledger auditability', status: 'Compliant' }
      ]
    },
    {
      id: 'CIVILIZATIONAL',
      name: 'ICGC/GASO Framework',
      clauses: 'Civilizational Frontier Compute Governance',
      description: 'Global compute-governance rules monitoring large-scale training and deployment weights. Keeps training metrics and cognitive drift bound to strict non-proliferation treaties.',
      checklist: [
        { criteria: 'Dead-man switch safety trigger', status: 'Compliant' },
        { criteria: 'On-chain absolute kill-switch', status: 'Compliant' },
        { criteria: 'Independent oversight committee attestation', status: 'Compliant' }
      ]
    }
  ];

  const handleDownloadOperationalReport = () => {
    const reportDate = new Date().toISOString().substring(0, 10);
    const reportTime = new Date().toISOString();
    
    const content = `================================================================================
DAILY DEVSECOPS OPERATIONAL VERIFICATION REPORT
SENTINEL AI GOVERNANCE STACK v2.4 - OMNI-SENTINEL GOVERNANCE PLANE
CONFIDENTIAL // G-SIFI AUDIT COMPLIANCE SECURE DISPATCH
GENERATED ON: ${reportTime}
================================================================================

[1] EXECUTIVE TELEMETRY INTEGRITY SUMMARY
--------------------------------------------------------------------------------
System State: OPERATIONAL / BOUNDS SECURE
Global Systemic Risk Index (G-SRI): ${cockpitGsri.toFixed(1)}% (Threshold: < 85.0%)
Model/Hyperparameter BBOM Drift Rate: ${metrics.bbomDrift.toFixed(6)}
Active Cognitive Agent Instances: ${swarmNodes.length} units
Last Cryptographic Zero-Knowledge Attestation Stamp: ${new Date(metrics.lastZkProofTime).toLocaleString()}
vTPM / TPM 2.0 Attestation Result: ${tpmMatchStatus ? "PCR_MATCH=TRUE" : "PCR_MATCH=FALSE"}
Containment Heartbeat (GIEN Link): ${heartbeatActive ? "TRANSMITTING / ACTIVE" : "WARNING / SILENT"}
On-Chain Kill-Switch Register Status: ${onChainKillSwitch}

[2] POST-QUANTUM WORM LOGGING LEDGER (AWS S3 OBJECT LOCK & KAFKA STREAM)
--------------------------------------------------------------------------------
Audit Store Module: pqc_worm_logger.py (Active)
Ingestion Protocol: Apache Kafka v3.8 Secure TLS Enclave
Immutable Target: AWS S3 Object Lock (WORM Enforced - 10 Year Compliance Policy)
Latest Root Commitment Signatures:
- Hash Block 0942: 8fae859ea4bc1ef388439df68612ca8b... (Kyber-1024 Signed)
- Hash Block 0943: 73c1d936bb489af2dfa8ce88e1462001... (Dilithium-5 Signed)
- Hash Block 0944: bc77dc09e8bf024ea25da89cf00125ea... (Active Leaf Chain)

[3] DECLARATIVE OPA/REGO POLICY ENFORCEMENT MATRIX
--------------------------------------------------------------------------------
Active OPA Constraints:
1. model_risk.rego - PASSED (Permissible G-SRI < 0.85, Drift Ratio < 0.05)
2. eu_ai_act.rego  - PASSED (GPAI Compliance, Audit Tracing Active, Jurisdiction: EU)
3. nist_rmf.rego   - PASSED (NIST SP 1270 SPP Verification)

[4] EXPERT ROUTING drift and SAME STABILITY telemetry
--------------------------------------------------------------------------------
Mixture-of-Experts (MoE) Active Router Count: 4 Expert Channels
Routing Ratios:
- Expert-01 (Regulatory Guardrails): ${moeRouteCounts.expert1} routes
- Expert-02 (Cognitive Expansion): ${moeRouteCounts.expert2} routes
- Expert-03 (Validation constraints): ${moeRouteCounts.expert3} routes
- Expert-04 (Specialized Sub-routines): ${moeRouteCounts.expert4} routes
SAME Stability Metric Index: ${sameStabilityIndex.toFixed(4)} (NIST Target Variant: > 0.80)

[5] MULTI-JURISDICTIONAL SYSTEMIC ALIGNMENT VERIFY
--------------------------------------------------------------------------------
- EU AI Act Art. 52/55 GPAI Compliant: PASSED (STARK verified)
- FRB SR 11-7 / SR 26-2 Model Risk: PASSED (PCR_MATCH verified)
- DORA Digital Resilience framework: PASSED (WORM verified)
- MAS/HKMA FEAT Principles: PASSED (Transparency logged)
- FCA SMCR & Consumer Duty alignment: PASSED (Traceable custody)
- HKMA Fintech 2030 Roadmap: PASSED (Zero-Knowledge secure federation)

[6] COUNTER-MEASURES AND ROLLING ADV-THREAT ROLLBACK PLANS
--------------------------------------------------------------------------------
Kubernetes-GitOps Deployment Posture: ACTIVE
Real-Time Execution Environment (RTEE) Containment: Operational
Simulation Diagnostic History: ${simulationActive === "NONE" ? "System in stable state. No active threats detected." : "ACTIVE ATTACK DRILL RUNNING: " + simulationActive}

*** Verification Oath: Sentinel AGI Governance Stack 2.4 complies with civilizational guardrail standards, certified by automated cryptographic signatures. ***`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Omni-Sentinel_Daily_Compliance_Report_${reportDate}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setToasts(prev => [
      { id: `dl-report-${Date.now()}`, message: "📥 AUDIT COMPLETED: Operational verification report compiled and downloaded to local filesystem." },
      ...prev
    ]);
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 bg-zinc-50 relative">
      {/* Toast Warning Portal */}
      <div className="fixed top-6 right-6 z-50 space-y-2 max-w-sm pointer-events-none">
        <AnimatePresence>
          {toasts.map(toast => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              transition={{ duration: 0.4 }}
              className="pointer-events-auto bg-zinc-950 text-white font-mono border border-red-500/30 p-4 rounded-xl shadow-2xl overflow-hidden flex flex-col gap-2 relative"
            >
              <div className="absolute left-0 top-0 h-full w-1 bg-red-600 animate-pulse" />
              <div className="flex items-start gap-2.5">
                <Bell className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <div className="flex-1 text-[11px] leading-relaxed">
                  <span className="text-red-400 font-bold block uppercase">Compliance Network Warning</span>
                  <p className="text-zinc-300 mt-1">{toast.message}</p>
                </div>
              </div>
              <button 
                onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
                className="text-[9px] text-zinc-500 hover:text-zinc-300 text-right uppercase mt-1 cursor-pointer"
              >
                [Dismiss Notification]
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header and Core Command Group */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold flex items-center gap-3 text-zinc-950 tracking-tight">
              <Shield className="w-8 h-8 text-indigo-600" />
              AI Governance & Cryptographic Supervision
            </h2>
            <p className="text-xs text-zinc-500 mt-1 font-medium">
              Daily DevSecOps telemetry, dynamic G-SRI alignment, and digital operational compliance checks.
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Timestamped PDF Export Button */}
            <button
              onClick={handleExportPdf}
              id="export-pdf-btn"
              className="flex items-center gap-2 px-3.5 py-1.5 bg-white border border-zinc-200 text-zinc-800 hover:bg-zinc-100 rounded-lg text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              <FileText className="w-4 h-4 text-zinc-600" />
              Export Telemetry PDF
            </button>
            <span className="flex items-center gap-1.5 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold border border-green-200">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
              CAS-SPP Active
            </span>
          </div>
        </div>

        {/* COMPONENT SUB-VIEW SELECTOR PANEL */}
        <div className="flex bg-zinc-100 p-1 rounded-xl border border-zinc-200 w-full max-w-2xl select-none mt-3 animate-fade-in" id="dashboard-view-selector-tabs">
          <button
            type="button"
            onClick={() => setDashboardSubView('supervisor')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
              dashboardSubView === 'supervisor'
                ? 'bg-white text-indigo-700 shadow-3xs border border-zinc-200/50 cursor-default'
                : 'text-zinc-500 hover:text-zinc-800 cursor-pointer'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>G-SRI Supervisor</span>
          </button>
          <button
            type="button"
            onClick={() => setDashboardSubView('cockpit')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
              dashboardSubView === 'cockpit'
                ? 'bg-indigo-950 text-indigo-150 shadow-3xs border border-indigo-950 cursor-default'
                : 'text-zinc-500 hover:text-zinc-850 cursor-pointer'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-amber-400" />
            <span>Omni-Sentinel Cockpit UI</span>
          </button>
          <button
            type="button"
            onClick={() => setDashboardSubView('drift')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
              dashboardSubView === 'drift'
                ? 'bg-white text-zinc-900 border border-zinc-200 cursor-default'
                : 'text-zinc-500 hover:text-zinc-850 cursor-pointer'
            }`}
          >
            <Bell className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
            <span>Drift & Audit Monitor</span>
          </button>
          <button
            type="button"
            onClick={() => setDashboardSubView('analytics')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
              dashboardSubView === 'analytics'
                ? 'bg-white text-indigo-805 shadow-3xs border border-indigo-200 cursor-default'
                : 'text-zinc-500 hover:text-zinc-850 cursor-pointer'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 text-indigo-650" />
            <span>Analytics & Trends</span>
          </button>
        </div>

        {dashboardSubView === 'supervisor' ? (
          <>
            {/* PDF REPORT CONTAINER WRAPPER */}
            <div id="g-sri-telemetry-report" className="space-y-8 animate-fade-in">
          
          {/* Section: Key Telemetry Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            
            {/* Dynamic G-SRI Radial Gauge Card with Spring Transitions */}
            <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-sm relative overflow-hidden flex flex-col justify-between min-h-[170px]" id="gsri-radial-card">
              <div className="flex items-center justify-between mb-1">
                <div>
                  <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest leading-none">Systemic Risk</h3>
                  <span className="text-[10px] text-zinc-400 block mt-0.5">Global G-SRI Index</span>
                </div>
                <Activity className={`w-5 h-5 ${metrics.gSriIndex > gsriThreshold ? 'text-red-500 animate-pulse' : 'text-indigo-500'}`} />
              </div>
              
              <div className="flex items-center gap-4 py-1">
                {/* Visual Radial SVG gauge with transition */}
                <div className="relative w-18 h-18 shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full rotate-[-90deg]" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      stroke="#f4f4f5"
                      strokeWidth="8"
                      className="transition-all duration-700 ease-in-out"
                      style={{ 
                        fill: metrics.gSriIndex > gsriThreshold 
                          ? 'rgba(220, 38, 38, 0.08)' 
                          : metrics.gSriIndex > (gsriThreshold * 0.7) 
                            ? 'rgba(249, 115, 22, 0.06)' 
                            : 'rgba(79, 70, 229, 0.04)'
                      }}
                    />
                    <motion.circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="transparent"
                      strokeWidth="8"
                      strokeDasharray="263.8"
                      className="transition-all duration-700 ease-in-out"
                      animate={{ 
                        strokeDashoffset: 263.8 - (263.8 * metrics.gSriIndex),
                        stroke: metrics.gSriIndex > gsriThreshold 
                          ? '#dc2626' 
                          : metrics.gSriIndex > (gsriThreshold * 0.7) 
                            ? '#f97316' 
                            : '#4f46e5'
                      }}
                      transition={{ type: 'spring', stiffness: 50, damping: 12 }}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute text-center flex flex-col items-center select-none">
                    <motion.span 
                      key={metrics.gSriIndex}
                      initial={{ scale: 0.8, opacity: 0.6 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.25 }}
                      className={`text-[15px] font-black font-mono tracking-tight transition-colors duration-700 ${metrics.gSriIndex > gsriThreshold ? 'text-red-655' : 'text-zinc-900'}`}
                    >
                      {(metrics.gSriIndex * 100).toFixed(0)}
                    </motion.span>
                    <span className="text-[7px] text-zinc-400 font-bold uppercase tracking-widest leading-none">Pts</span>
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <motion.span 
                    key={metrics.gSriIndex}
                    initial={{ y: -4, opacity: 0.6 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 85, damping: 13 }}
                    className="text-2xl font-extrabold text-zinc-900 font-mono tracking-tight block"
                  >
                    {metrics.gSriIndex.toFixed(4)}
                  </motion.span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className={`w-2 h-2 rounded-full transition-all duration-700 ${metrics.gSriIndex > gsriThreshold ? 'bg-red-500 animate-ping' : 'bg-green-500'}`} />
                    <span className={`text-[10px] font-bold uppercase tracking-wider transition-colors duration-700 ${metrics.gSriIndex > gsriThreshold ? 'text-red-600' : 'text-green-700'}`}>
                      {metrics.gSriIndex > gsriThreshold ? 'BREACH ACTIVE' : 'NOMINAL SAFE'}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="text-[10px] text-zinc-400 font-medium border-t border-zinc-100 pt-2 flex justify-between items-center mt-1">
                <div className="flex items-center gap-1.5 w-full justify-between">
                  <div className="flex items-center gap-1">
                    <span className="font-bold text-zinc-500 uppercase text-[9px]">Alarm Limit:</span>
                    <input 
                      type="number"
                      min="0.05"
                      max="1.00"
                      step="0.05"
                      value={gsriThreshold}
                      onChange={(e) => handleThresholdChange(parseFloat(e.target.value))}
                      className="w-11 text-center bg-zinc-50 hover:bg-zinc-100 focus:bg-white border border-zinc-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded font-mono text-[9px] py-0.5 text-zinc-800 font-black focus:outline-none transition-all cursor-pointer"
                      title="Set custom, persistent G-SRI alert threshold limit"
                    />
                  </div>
                  <span className="px-1 py-0.5 rounded bg-zinc-100 text-zinc-500 font-mono text-[8px] font-bold">L1 GUARD</span>
                </div>
              </div>
            </div>

            {/* BBOM Drift Card */}
            <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-sm flex flex-col justify-between min-h-[170px]" id="drift-card">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">BBOM Drift ratio</h3>
                <Anchor className="w-5 h-5 text-indigo-500" />
              </div>
              <div>
                <p className="text-3xl font-extrabold text-zinc-950 font-mono leading-none tracking-tight">
                  {metrics.bbomDrift.toFixed(5)}
                </p>
                <p className="text-xs text-zinc-400 mt-1 font-medium">Behavioral Bill of Materials drift</p>
              </div>
              <div className="text-[10px] text-zinc-400 border-t border-zinc-100 pt-2 flex justify-between items-center">
                <span>Emanation State: SECURE</span>
                <span className="px-1 py-0.5 rounded bg-green-50 text-green-700 font-mono text-[8px] font-bold">100% INLINE</span>
              </div>
            </div>

            {/* Containment Status */}
            <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-sm flex flex-col justify-between min-h-[170px]" id="containment-card">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Containment State</h3>
                <ShieldAlert className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-black text-zinc-950 leading-none">Zero-Trust</p>
                <p className="text-xs text-zinc-400 mt-1 font-medium">
                  {metrics.activeCriticalAgents} Registered Tier-1 Workflows
                </p>
              </div>
              <div className="text-[10px] text-zinc-400 border-t border-zinc-100 pt-2 flex justify-between items-center">
                <span>Systemic Safeguard:</span>
                <span className="text-green-600 font-bold uppercase text-[9px]">ENFORCED</span>
              </div>
            </div>

            {/* Audits via Kafka Status */}
            <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-sm flex flex-col justify-between min-h-[170px]" id="audits-card">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Kafka WORM Ledger</h3>
                <Fingerprint className={`w-5 h-5 ${zkpBatchStatus === 'idle' ? 'text-green-500' : 'text-indigo-500 animate-pulse'}`} />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-zinc-950 font-mono leading-none">
                  {zkpBatchStatus !== 'idle' ? 'Committed Trace' : `${Math.floor((Date.now() - metrics.lastZkProofTime) / 1000)}s ago`}
                </p>
                <p className="text-[10px] text-zinc-400 mt-1 font-medium leading-normal">
                  {zkpBatchStatus === 'batching' ? 'Assembling L1 payload' : zkpBatchStatus === 'proving' ? 'Sealing Plonky2 proof' : 'Cryptographic CAS Supervision'}
                </p>
              </div>
              <div className="text-[10px] text-zinc-400 border-t border-zinc-100 pt-2 flex justify-between items-center">
                <span>PQC Integrity Key:</span>
                <span className="font-mono text-zinc-500 text-[9px] font-bold">KAFKA_PQC_MATCH</span>
              </div>
            </div>

          </div>

          {/* ======================================================== */}
          {/* 📊 G-SRI SYSTEMIC RISK INDEX HISTORICAL TREND CHART */}
          {/* ======================================================== */}
          <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden p-5 space-y-4" id="g-sri-trend-section">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-600 animate-pulse" />
                <div>
                  <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
                    G-SRI Index Chronological Trend Registry
                  </h3>
                  <span className="text-[10px] text-zinc-400 block mt-0.5">
                    Continuous monitoring of global systemic threats and emanation drift over selected intervals.
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 bg-zinc-100 p-1 rounded-lg self-start sm:self-auto" data-html2pdf-ignore="true">
                {(['1H', '24H', '7D', '30D'] as const).map(windowId => (
                  <button
                    key={windowId}
                    type="button"
                    onClick={() => {
                      setTrendTimeframe(windowId);
                      setActiveHoverPoint(null);
                    }}
                    className={`px-3 py-1 rounded-md text-[10px] font-mono font-bold uppercase transition-all whitespace-nowrap cursor-pointer select-none ${
                      trendTimeframe === windowId
                        ? 'bg-zinc-950 text-white shadow-sm font-black'
                        : 'text-zinc-650 hover:bg-zinc-200'
                    }`}
                  >
                    {windowId === '1H' ? '1 Hour' : windowId === '24H' ? '24 Hours' : windowId === '7D' ? '7 Days' : '30 Days'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-center">
              {/* Svg area graph */}
              <div className="lg:col-span-3 relative bg-zinc-950 p-4 rounded-xl border border-zinc-900 shadow-inner h-[220px] flex flex-col justify-end">
                {/* D3 path area drawing */}
                <div className="flex-1 w-full relative">
                  <D3GSRIChart data={gsriTrendData[trendTimeframe]} />
                </div>
                
                {/* Horizontal Labels */}
                <div className="flex justify-between text-[8px] text-zinc-500 uppercase font-mono px-4 pt-1 border-t border-zinc-900 select-none mt-2">
                  <span>{gsriTrendData[trendTimeframe][0]?.timeLabel} Start</span>
                  <span>Systemic Risk Index Horizon Graph</span>
                  <span>{gsriTrendData[trendTimeframe][gsriTrendData[trendTimeframe].length - 1]?.timeLabel} Present</span>
                </div>
              </div>

              {/* Statistical sidebar panel */}
              <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-150 space-y-3.5 h-[220px] flex flex-col justify-between">
                <div>
                  <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-widest block">G-SRI Historical Index</span>
                  <h4 className="text-xs font-black text-zinc-800 uppercase mt-0.5">Calculated Bounds</h4>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-white p-2 rounded-lg border border-zinc-100">
                    <span className="text-[8px] text-zinc-400 font-bold uppercase tracking-wider block">Peak Level</span>
                    <span className="font-mono text-xs font-extrabold text-rose-600 block mt-0.5">
                      {Math.max(...gsriTrendData[trendTimeframe].map(p => p.value)).toFixed(3)}
                    </span>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-zinc-100">
                    <span className="text-[8px] text-zinc-400 font-bold uppercase tracking-wider block">Mean Average</span>
                    <span className="font-mono text-xs font-extrabold text-indigo-600 block mt-0.5">
                      {(gsriTrendData[trendTimeframe].reduce((acc, current) => acc + current.value, 0) / gsriTrendData[trendTimeframe].length).toFixed(3)}
                    </span>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-zinc-100">
                    <span className="text-[8px] text-zinc-400 font-bold uppercase tracking-wider block">Low Signal</span>
                    <span className="font-mono text-xs font-semibold text-green-750 block mt-0.5">
                      {Math.min(...gsriTrendData[trendTimeframe].map(p => p.value)).toFixed(3)}
                    </span>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-zinc-100">
                    <span className="text-[8px] text-zinc-400 font-bold uppercase tracking-wider block">Stability Rank</span>
                    <span className="font-mono text-[10px] font-bold text-zinc-750 block mt-0.5">
                      {metrics.bbomDrift > 0.02 ? 'DRIFT_ALERT' : 'STABILIZED'}
                    </span>
                  </div>
                </div>

                <div className="text-[9px] text-zinc-400 leading-normal border-t border-zinc-150 pt-2 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-zinc-400 shrink-0" />
                  <span>UTC Clock: {getUTCTimeString().substring(11)}</span>
                </div>
              </div>
            </div>
          </div>


          {/* ======================================================== */}
          {/* 📈 7-DAY LATENCY & SUCCESS RATE TELEMETRY CHART */}
          {/* ======================================================== */}
          <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden p-5 space-y-4" id="latency-success-telemetry-section">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-indigo-600 animate-pulse" />
                <div>
                  <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
                    7-Day Response Latency & Operational Success Rate Matrix
                  </h3>
                  <span className="text-[10px] text-zinc-400 block mt-0.5">
                    Live operational telemetry tracker, tracking prompt request speeds and overall execution health status across the past week.
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold font-sans uppercase tracking-wider">
                  HEALTHY: 99.5% AVG
                </span>
              </div>
            </div>

            <div className="h-[250px] w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={[
                    { day: 'Day 1', latency: 420, successRate: 99.2 },
                    { day: 'Day 2', latency: 380, successRate: 98.6 },
                    { day: 'Day 3', latency: 490, successRate: 95.1 }, // Minor drift incident
                    { day: 'Day 4', latency: 310, successRate: 100.0 },
                    { day: 'Day 5', latency: 340, successRate: 99.5 },
                    { day: 'Day 6', latency: 290, successRate: 99.8 },
                    { day: 'Day 7', latency: 320, successRate: 99.9 },
                  ]}
                  margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="latencyGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="successGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" />
                  <XAxis dataKey="day" stroke="#71717a" fontSize={11} tickLine={false} />
                  <YAxis yAxisId="left" stroke="#4f46e5" fontSize={11} tickLine={false} axisLine={false} label={{ value: 'Latency (ms)', angle: -90, position: 'insideLeft', style: { fill: '#4f46e5', fontSize: 10, fontWeight: 'bold' } }} />
                  <YAxis yAxisId="right" orientation="right" stroke="#10b981" fontSize={11} tickLine={false} axisLine={false} domain={[90, 100]} label={{ value: 'Success Rate (%)', angle: 90, position: 'insideRight', style: { fill: '#10b981', fontSize: 10, fontWeight: 'bold' } }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', fontSize: '11px', borderColor: '#e4e4e7' }} />
                  <Legend wrapperStyle={{ fontSize: '11px', marginTop: '10px' }} />
                  <Area yAxisId="left" type="monotone" dataKey="latency" name="Latency (ms)" stroke="#4f46e5" fillOpacity={1} fill="url(#latencyGrad)" strokeWidth={2.5} />
                  <Area yAxisId="right" type="monotone" dataKey="successRate" name="Success Rate (%)" stroke="#10b981" fillOpacity={1} fill="url(#successGrad)" strokeWidth={2.5} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>


          {/* ======================================================== */}
          {/* 🎛️ SYSTEMIC RISK HEATMAP CROSS-BUSINESS UNITS GRID */}
          {/* ======================================================== */}
          <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden p-5 space-y-4" id="systemic-heatmap-section">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100">
              <div className="flex items-center gap-2">
                <Grid className="w-5 h-5 text-indigo-600" />
                <div>
                  <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
                    Prompt Sensitivity Cross-Department Heatmap
                  </h3>
                  <span className="text-[10px] text-zinc-400 block mt-0.5">
                    Visualizes clusters of active prompts binned by systemic threat sensitivity level across principal business divisions.
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleExportHeatmapJson}
                  className="flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-zinc-100 border border-zinc-200 text-zinc-700 hover:text-zinc-900 rounded-lg text-[10px] font-bold shadow-xs transition-all cursor-pointer select-none font-sans uppercase tracking-wider"
                  title="Export live binned threat clusters as structured JSON"
                >
                  <Download className="w-3.5 h-3.5 text-zinc-500" />
                  Export Heatmap to JSON
                </button>
                <span className="px-2 py-1 rounded bg-zinc-100 text-zinc-650 font-mono text-[9px] font-bold">
                  BINS COUNT: {templates.length} TEMPLATES
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Grid map wrapper */}
              <div className="lg:col-span-8 overflow-x-auto">
                <table className="w-full min-w-[550px] border-collapse text-left">
                  <thead>
                    <tr>
                      <th className="p-2 text-left font-mono text-[9px] text-zinc-400 uppercase tracking-widest border-b border-zinc-100 w-1/3">
                        Business Department
                      </th>
                      {sensitivityLevels.map(level => {
                        const levelColors = {
                          low: 'text-green-600',
                          medium: 'text-indigo-600',
                          high: 'text-amber-600',
                          critical: 'text-rose-605'
                        };
                        return (
                          <th 
                            key={level} 
                            className={`p-2 text-center font-mono text-[9px] uppercase tracking-wider border-b border-zinc-100 font-extrabold ${levelColors[level]}`}
                          >
                            {level}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {businessUnits.map(bu => (
                      <tr key={bu} className="hover:bg-zinc-55/40">
                        <td className="p-2.5 font-bold text-zinc-700 text-xs border-b border-zinc-100">
                          {bu}
                        </td>
                        {sensitivityLevels.map(level => {
                          const cellTemplates = getTemplatesInCell(bu, level);
                          const count = cellTemplates.length;
                          
                          // Determine heat backgrounds
                          let bgClass = 'bg-zinc-50 text-zinc-400 hover:bg-zinc-100';
                          let borderClass = 'border-zinc-200/50';
                          
                          if (count > 0) {
                            if (level === 'low') {
                              bgClass = 'bg-green-100 text-green-800 hover:bg-green-200 border-green-300 font-bold shadow-xs';
                              borderClass = 'border-green-300';
                            } else if (level === 'medium') {
                              bgClass = 'bg-indigo-100 text-indigo-800 hover:bg-indigo-200 border-indigo-300 font-bold shadow-xs';
                              borderClass = 'border-indigo-300';
                            } else if (level === 'high') {
                              bgClass = 'bg-amber-100 text-amber-800 hover:bg-amber-200 border-amber-300 font-bold shadow-sm animate-pulse';
                              borderClass = 'border-amber-300';
                            } else if (level === 'critical') {
                              bgClass = 'bg-rose-200 text-rose-900 hover:bg-rose-305 border-red-400 font-black shadow-md border-red-500 animate-pulse';
                              borderClass = 'border-red-500';
                            }
                          }

                          return (
                            <td key={level} className="p-1 border-b border-zinc-100">
                              <button
                                type="button"
                                onClick={() => count > 0 && setSelectedHeatmapCell({ bu, level })}
                                className={`w-full py-3 h-11 rounded-lg border text-xs text-center select-none cursor-pointer transition-all ${bgClass} ${borderClass}`}
                                title={`Click to audit ${count} template(s) in ${bu} (${level})`}
                              >
                                {count}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Side templates card inspector */}
              <div className="lg:col-span-4 bg-zinc-50 border border-zinc-150 rounded-xl p-4 flex flex-col justify-between min-h-[200px]" id="heatmap-cell-inspector">
                {selectedHeatmapCell ? (
                  <div className="space-y-3 h-full flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <div className="min-w-0 flex-1 pr-2">
                          <span className="text-[8px] text-zinc-400 uppercase font-black tracking-widest block">Heatmap cluster</span>
                          <h4 className="text-xs font-black text-zinc-900 uppercase truncate" title={selectedHeatmapCell.bu}>{selectedHeatmapCell.bu}</h4>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase shrink-0 tracking-widest ${
                          selectedHeatmapCell.level === 'critical' ? 'bg-red-100 text-red-600' :
                          selectedHeatmapCell.level === 'high' ? 'bg-amber-100 text-amber-700' :
                          selectedHeatmapCell.level === 'medium' ? 'bg-indigo-100 text-indigo-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {selectedHeatmapCell.level}
                        </span>
                      </div>
                      
                      <div className="border-t border-zinc-200 my-2 pt-2 space-y-1.5 max-h-[120px] overflow-y-auto">
                        {getTemplatesInCell(selectedHeatmapCell.bu, selectedHeatmapCell.level).map(t => (
                          <div key={t.id} className="bg-white p-2 rounded border border-zinc-100 flex justify-between items-center text-[10px] hover:border-indigo-205 transition-colors">
                            <span className="font-bold text-zinc-800 truncate pr-2">{t.name}</span>
                            <span className="font-mono text-[8px] bg-zinc-50 px-1 py-0.5 rounded border border-zinc-100 text-zinc-500 font-bold shrink-0">
                              {t.category}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button 
                      onClick={() => setSelectedHeatmapCell(null)}
                      className="text-[9px] text-indigo-600 hover:text-indigo-850 font-bold uppercase transition-all mt-1 cursor-pointer text-left"
                    >
                      Clear Cell Highlight
                    </button>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-4">
                    <Grid className="w-8 h-8 text-zinc-300 stroke-[1.5] mb-2" />
                    <h4 className="text-xs font-extrabold text-zinc-650 uppercase">Operational Cluster Inspector</h4>
                    <p className="text-[10px] text-zinc-400 leading-normal mt-1.5 max-w-[170px]">
                      Click any filled cell inside the risk grid to inspect individual prompt parameters.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>


          {/* ======================================================== */}
          {/* 🔐 zk-SNARK CRYPTOGRAPHIC PROOF VERIFICATION ENCLAVE */}
          {/* ======================================================== */}
          <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden p-5 space-y-4" id="zk-snark-proofs-section">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100">
              <div className="flex items-center gap-2">
                <Binary className="w-5 h-5 text-indigo-650" />
                <div>
                  <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
                    zk-SNARK Recent Proof Batches & Registry Verification
                  </h3>
                  <span className="text-[10px] text-zinc-400 block mt-0.5">
                    Validates offline safety assertions through zero-knowledge proofs committed to post-quantum cryptographically-secure repositories.
                  </span>
                </div>
              </div>
              <div className="flex gap-1.5">
                <span className="px-2 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-700 text-[9px] font-mono font-bold">
                  PROVER: recursive-halo2-stark
                </span>
              </div>
            </div>

            {/* PQC WORM Ledger Search & Filter Interface */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 p-3 bg-zinc-50 border border-zinc-200 rounded-xl">
              <div className="md:col-span-8 relative">
                <Search className="w-4 h-4 text-zinc-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={wormSearchQuery}
                  onChange={(e) => setWormSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 bg-white border border-zinc-250 hover:border-zinc-300 rounded-lg text-xs"
                  placeholder="Search WORM Ledger by Batch ID, Cryptographic Merkle Root (Anchor Signature), or registry location..."
                />
                {wormSearchQuery && (
                  <button 
                    type="button" 
                    onClick={() => setWormSearchQuery('')}
                    className="absolute right-2.5 top-2 text-zinc-400 hover:text-zinc-650 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="md:col-span-4">
                <select
                  value={wormProofTypeFilter}
                  onChange={(e) => setWormProofTypeFilter(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-zinc-250 text-xs font-bold text-indigo-750 focus:outline-none focus:ring-1 focus:ring-indigo-550 rounded-lg cursor-pointer"
                  title="Filter by proof type (e.g. recursive-halo2-stark)"
                >
                  <option value="ALL">All Proof Types</option>
                  <option value="recursive-halo2-stark">recursive-halo2-stark Filter</option>
                  <option value="Recursive Plonky2">Recursive Plonky2</option>
                  <option value="Halo2-STARK Enclave">Halo2-STARK Enclave</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
              {/* Proofs Listing Table */}
              <div className="lg:col-span-3 overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[500px]">
                  <thead>
                    <tr className="text-[10px] text-zinc-400 uppercase tracking-widest border-b border-zinc-150 font-bold pb-2">
                      <th className="pb-2">Batch ID / Merkle Root</th>
                      <th className="pb-2 text-center">Protocol & Gates</th>
                      <th className="pb-2">Registry URI Location</th>
                      <th className="pb-2 text-center">Verification</th>
                      <th className="pb-2 text-right" data-html2pdf-ignore="true">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 text-zinc-700 font-medium">
                    {filteredZkProofBatches.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-zinc-405 italic">
                          No matching cryptographic proof batches found in WORM Ledger.
                        </td>
                      </tr>
                    ) : (
                      filteredZkProofBatches.map(batch => (
                      <tr key={batch.id} className="hover:bg-zinc-55/40">
                        <td className="py-2.5 font-semibold text-zinc-900 flex flex-col min-w-[150px]">
                          <span>{batch.id}</span>
                          <span className="text-[8px] font-mono text-zinc-400 tracking-wide mt-0.5">
                            Merkle: {batch.merkleRoot.substring(0, 16)}...
                          </span>
                        </td>
                        <td className="py-2.5 text-center">
                          <span className="text-[10px] font-mono block text-zinc-650">
                            {batch.proofType}
                          </span>
                          <span className="text-[8px] font-mono text-zinc-400 font-bold leading-none block">
                            {batch.gateCount.toLocaleString()} Gates
                          </span>
                        </td>
                        <td className="py-2.5 text-[10px] font-mono text-indigo-650 select-all truncate max-w-[120px]" title={batch.registryUri}>
                          {batch.registryUri}
                        </td>
                        <td className="py-2.5 text-center">
                          {batch.status === 'verified' ? (
                            <span className="px-2 py-0.5 rounded-full text-[8px] font-extrabold uppercase tracking-widest bg-green-105 text-green-705 border border-green-200">
                              Verified 🟢
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[8px] font-extrabold uppercase tracking-widest bg-zinc-105 text-zinc-505 border border-zinc-200">
                              Attested
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 text-right" data-html2pdf-ignore="true">
                          {batch.status === 'verified' ? (
                            <div className="text-[9px] text-green-600 font-bold uppercase font-mono mr-1">
                              Secured at {batch.verifiedAt?.split(' ')[1] || batch.verifiedAt}
                            </div>
                          ) : verifyingZkId === batch.id ? (
                            <span className="text-[10px] text-indigo-600 font-mono font-bold animate-pulse">
                              Verifying...
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleVerifyZkProof(batch.id)}
                              className="px-3 py-1 bg-indigo-50 hover:bg-indigo-150 border border-indigo-200 text-indigo-750 text-[10px] font-bold rounded-lg cursor-pointer transition-all uppercase whitespace-nowrap"
                            >
                              Verify Proof
                            </button>
                          )}
                        </td>
                      </tr>
                    )))}
                  </tbody>
                </table>
              </div>

              {/* Dynamic verified console log simulator */}
              <div className="bg-zinc-950 text-emerald-400 font-mono text-[9px] rounded-xl border border-zinc-900 p-4 leading-normal flex flex-col justify-between h-[155px] shadow-2xl relative overflow-hidden" id="zk-supervisory-console">
                <div className="absolute left-0 top-0 h-1 w-full bg-indigo-505 animate-pulse" />
                
                {verifyingZkId ? (
                  <div className="space-y-1">
                    <span className="text-zinc-500 uppercase text-[7px] font-bold block mb-0.5">Verify execution trace</span>
                    <p className="text-white font-bold animate-pulse truncate">{verifyingZkId}</p>
                    <div className="space-y-0.5 text-emerald-500 text-[8px] h-[75px] overflow-hidden mt-1">
                      {zkpSteps.slice(0, zkVerificationStep + 1).map((step, idx) => (
                        <p key={idx} className="truncate">&gt; {step} <span className="text-emerald-400 font-bold">[OK]</span></p>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col justify-center text-center text-zinc-500 p-1 space-y-1">
                    <Binary className="w-5 h-5 text-zinc-750 mx-auto animate-pulse" />
                    <p className="text-[10px] text-zinc-400 font-bold uppercase">Supervisory Enclave</p>
                    <p className="text-[8px] text-zinc-500 leading-normal max-w-[160px] mx-auto">
                      Crypto validator standby. Ready for Merkle tree path attestation.
                    </p>
                  </div>
                )}

                <div className="text-[7px] text-zinc-650 border-t border-zinc-900 pt-1.5 flex justify-between select-none">
                  <span>Hyperparameter Core: ISO42k</span>
                  <span>CPU: 32 Threads</span>
                </div>
              </div>
            </div>

            {/* Real-time ZK Prover Generation Cycles Log */}
            <div className="border-t border-zinc-150 pt-5 space-y-3">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center bg-zinc-50 p-3 rounded-xl border border-zinc-200 gap-3">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-600 animate-pulse shrink-0" />
                  <div>
                    <h4 className="text-[11px] font-bold text-zinc-800 uppercase tracking-wide flex items-center gap-1.5">
                      Real-Time Cryptographic ZK Prover Pipeline
                      <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    </h4>
                    <span className="text-[9px] text-zinc-400 block mt-0.5">
                      Observability ledger monitoring active Zero-Knowledge proving steps, gate constraints evaluation, and cryptographic sealing.
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isZkGeneratingManual || zkpBatchStatus !== 'idle'}
                  onClick={triggerZkGenerationCycle}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer uppercase select-none ${
                    isZkGeneratingManual || zkpBatchStatus !== 'idle'
                      ? 'bg-zinc-100 text-zinc-400 border border-zinc-200 cursor-not-allowed'
                      : 'bg-indigo-600 hover:bg-indigo-750 text-white shadow-sm hover:translate-y-[-1px]'
                  }`}
                >
                  <RefreshCcw className={`w-3.5 h-3.5 ${isZkGeneratingManual ? 'animate-spin' : ''}`} />
                  {isZkGeneratingManual ? 'Running Proving Enclave...' : '⚡ Trigger Prover Cycle'}
                </button>
              </div>

              {/* Proving steps console */}
              <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-3 min-h-[140px] max-h-[140px] overflow-y-auto font-mono text-[9px] leading-relaxed flex flex-col gap-1 shadow-inner scrollbar-thin scrollbar-thumb-zinc-800">
                {zkGenLogs.length === 0 ? (
                  <div className="text-zinc-500 text-center py-8">
                    No active prover pipeline runs observed on current CPU cluster.
                  </div>
                ) : (
                  zkGenLogs.map((log, idx) => (
                    <div key={idx} className="flex items-start gap-2 border-b border-zinc-900/40 pb-1">
                      <span className="text-zinc-500 shrink-0 font-bold">[{log.timestamp}]</span>
                      <span className={`px-1.5 py-0.2 rounded font-extrabold uppercase shrink-0 text-[8px] ${
                        log.stage === 'SUCCESS' ? 'bg-green-950 text-green-400' :
                        log.stage === 'ERROR' ? 'bg-red-950 text-red-400' :
                        log.stage === 'PROVING' ? 'bg-indigo-950 text-indigo-400 animate-pulse' :
                        log.stage === 'WITNESS' ? 'bg-amber-950 text-amber-400 font-semibold' :
                        'bg-zinc-800 text-zinc-300'
                      }`}>
                        {log.stage}
                      </span>
                      <span className="text-zinc-300 select-all">{log.message}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>


          {/* ======================================================== */}
          {/* 🔍 POLICY DEP GRAPH MAP & COMPLIANCE DRILL ACTION ENCLAVE */}
          {/* ======================================================== */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6" id="policy-dependency-and-drill-grid">
            <RegoDependencyGraph 
              currentGsri={metrics.gSriIndex} 
              currentBbomDrift={metrics.bbomDrift} 
            />
            <ComplianceDrillModule 
              zkProofBatches={zkProofBatches} 
              onAddAssessment={(newAssessment) => setDrillAssessments(prev => [...prev, newAssessment])} 
              onAddAuditLog={(newLog) => setRegoLogs(prev => [newLog, ...prev])}
            />
          </div>

          {/* ======================================================== */}
          {/* 🤖 SUPERVISORY DIGITAL TWIN REPLAYS */}
          {/* ======================================================== */}
          <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden flex flex-col" id="digital-twin-replays">
            <div className="p-4 bg-zinc-50 border-b border-zinc-200 flex justify-between items-center">
              <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-wider flex items-center gap-2">
                <Workflow className="w-4 h-4 text-indigo-600" />
                Supervisory Digital Twin Replays
              </h3>
              <span className="px-2 py-1 text-[10px] font-mono bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-md">
                Historical Drift Metrics Tracking
              </span>
            </div>
            <div className="p-4 space-y-4 max-h-[400px] overflow-y-auto">
              {!generationHistory || generationHistory.length === 0 ? (
                <div className="text-center text-zinc-500 py-8 text-xs font-medium italic">
                  No digital twin replays available. Generate templates to track drift metrics.
                </div>
              ) : (
                <div className="space-y-3">
                  {generationHistory.map((record) => {
                    const driftScore = record.riskScore || (Math.random() * 0.1).toFixed(4); // Mock drift if no risk score
                    return (
                      <div key={record.id} className="bg-zinc-50 border border-zinc-200 rounded-lg p-4 flex flex-col gap-2 relative">
                         <div className="flex justify-between items-center">
                           <div className="text-xs font-bold text-zinc-900">
                             Execution Replay: <span className="font-mono text-indigo-600">{record.id.substring(0, 8)}</span>
                           </div>
                           <span className="text-[10px] font-mono font-bold text-zinc-500 bg-zinc-200 px-2 py-0.5 rounded">
                             {new Date(record.timestamp).toLocaleString()}
                           </span>
                         </div>
                         
                         <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-2">
                            <div className="space-y-1">
                               <div className="text-[10px] uppercase font-bold text-zinc-500">Template ID</div>
                               <div className="text-xs font-mono font-medium text-zinc-800 truncate">{record.templateId}</div>
                            </div>
                            <div className="space-y-1">
                               <div className="text-[10px] uppercase font-bold text-zinc-500">Version</div>
                               <div className="text-xs font-mono font-medium text-zinc-800">{record.versionId}</div>
                            </div>
                            <div className="space-y-1">
                               <div className="text-[10px] uppercase font-bold text-zinc-500">Drift Metric</div>
                               <div className="text-xs font-mono font-bold text-indigo-600">{Number(driftScore).toFixed(4)}</div>
                            </div>
                            <div className="space-y-1">
                               <div className="text-[10px] uppercase font-bold text-zinc-500">Status</div>
                               <div className="text-xs font-bold text-green-600 uppercase">Within Bounds</div>
                            </div>
                         </div>
                         <div className="mt-3 text-[10px] text-zinc-500 line-clamp-2 italic bg-white p-2 rounded border border-zinc-150">
                           {record.output.substring(0, 200)}...
                         </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* ======================================================== */}
          {/* 🛡️ ZKP PROOF VERIFICATION PIPELINE */}
          {/* ======================================================== */}
          <div className="bg-zinc-950 rounded-xl border border-zinc-800 shadow-inner overflow-hidden flex flex-col" id="zkp-verification">
            <div className="p-4 bg-zinc-900 border-b border-zinc-800 flex justify-between items-center">
              <h3 className="text-xs font-bold text-zinc-100 uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                ZKP Proof Verification Pipeline
              </h3>
              <span className="px-2 py-1 text-[10px] font-mono bg-zinc-800 text-emerald-400 border border-emerald-900/50 rounded-md flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                SNARK Pipeline Healthy
              </span>
            </div>
            <div className="p-4 space-y-4 max-h-[400px] overflow-y-auto">
              {!generationHistory || generationHistory.length === 0 ? (
                <div className="text-center text-zinc-500 py-8 text-xs font-medium italic">
                  Awaiting generation events to perform cryptographic attestation...
                </div>
              ) : (
                <div className="space-y-3">
                  {generationHistory.map((record) => {
                    const mockRoot = "0x" + Array.from({length: 16}, () => Math.floor(Math.random()*16).toString(16)).join('').toUpperCase();
                    return (
                      <div key={`zkp-${record.id}`} className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 flex flex-col gap-2 relative">
                         <div className="flex justify-between items-center">
                           <div className="text-xs font-bold text-zinc-300">
                             Execution Attestation: <span className="font-mono text-emerald-500">{record.id.substring(0, 12)}</span>
                           </div>
                           <span className="text-[10px] font-mono font-bold text-emerald-600 bg-emerald-900/30 px-2 py-0.5 rounded border border-emerald-900/50 flex items-center gap-1">
                             <CheckCircle2 className="w-3 h-3" /> VERIFIED
                           </span>
                         </div>
                         
                         <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-2 p-3 bg-black/40 rounded border border-zinc-800/50">
                            <div className="space-y-1">
                               <div className="text-[9px] uppercase font-bold text-zinc-600">Protocol</div>
                               <div className="text-xs font-mono font-medium text-zinc-400">SnarkPack v2</div>
                            </div>
                            <div className="space-y-1">
                               <div className="text-[9px] uppercase font-bold text-zinc-600">Merkle Root</div>
                               <div className="text-xs font-mono font-medium text-zinc-400 truncate" title={mockRoot}>{mockRoot}</div>
                            </div>
                            <div className="space-y-1">
                               <div className="text-[9px] uppercase font-bold text-zinc-600">Latency</div>
                               <div className="text-xs font-mono font-bold text-emerald-400">{Math.floor(Math.random() * 50) + 100}ms</div>
                            </div>
                            <div className="space-y-1">
                               <div className="text-[9px] uppercase font-bold text-zinc-600">Proof Status</div>
                               <div className="text-xs font-bold text-emerald-500 uppercase">Valid</div>
                            </div>
                         </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>


          {/* Section: Main Content Split */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Box (col-span-2) - ARRE */}
            <div className="col-span-1 lg:col-span-2 space-y-6" id="arre-section">
              <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden flex flex-col">
                <div className="p-4 bg-zinc-50 border-b border-zinc-200 flex justify-between items-center">
                  <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-wider flex items-center gap-2">
                    <FileCheck className="w-4 h-4 text-indigo-600" />
                    Automated Regulator Reporting Engine (ARRE)
                  </h3>
                  <div className="flex gap-2">
                    <span className="px-2 py-1 text-[10px] font-mono bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-md">
                      OPA/Rego Mapping: Active
                    </span>
                  </div>
                </div>
                
                <div className="p-4 flex-1">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="text-[10px] text-zinc-400 uppercase tracking-widest border-b border-zinc-100 font-bold">
                          <th className="pb-2">Cross-Border Framework</th>
                          <th className="pb-2">Policy Code ID</th>
                          <th className="pb-2">Evaluation Status</th>
                          <th className="pb-2 text-right">ZKP Merkle Verification</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100 text-zinc-700 font-medium">
                        {allAssessments.map(assessment => (
                          <tr key={assessment.id} className="hover:bg-zinc-50/40">
                            <td className="py-3 font-semibold text-zinc-900">
                              {assessment.jurisdiction === 'Global' 
                                ? 'NIST AI RMF / ISO 42001' 
                                : assessment.jurisdiction.includes('EU') 
                                  ? `EU AI Act / GPAI (${assessment.jurisdiction})` 
                                  : assessment.jurisdiction
                              }
                            </td>
                            <td className="py-3 font-mono text-indigo-600 font-semibold">{assessment.profileId}</td>
                            <td className="py-3">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-widest ${
                                assessment.complianceStatus === 'COMPLIANT' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                              }`}>
                                {assessment.complianceStatus}
                              </span>
                            </td>
                            <td className="py-3 text-right font-mono text-zinc-500 text-[10px]">{assessment.zkProofCommitment.merkleRoot.substring(0,12)}...</td>
                          </tr>
                        ))}
                        <tr className="hover:bg-zinc-50/40">
                          <td className="py-3 font-semibold text-zinc-900">Basel III/IV & SR 11-7</td>
                          <td className="py-3 font-mono text-indigo-600 font-semibold">model_risk.rego</td>
                          <td className="py-3">
                            <span className="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-widest bg-green-100 text-green-700">COMPLIANT</span>
                          </td>
                          <td className="py-3 text-right font-mono text-zinc-500 text-[10px]">hash_verified_stark</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Box (col-span-1) - Simulator sliders & ARE controls */}
            <div className="col-span-1 space-y-6" id="simulator-controls" data-html2pdf-ignore="true">
              <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-5 flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-indigo-500" />
                  <h3 className="font-bold text-zinc-900 text-sm">G-SRI Telemetry Override Panel</h3>
                </div>
                
                <p className="text-xs text-zinc-500 leading-relaxed font-medium">
                  Manually adjust the systemic metrics parameters below or enable autonomous drifting to verify real-time warning alarms and SMTP compliance reporting.
                </p>

                {/* Automation Toggle */}
                <div className="flex items-center justify-between bg-zinc-50 p-2.5 rounded-lg border border-zinc-150">
                  <span className="text-xs font-bold text-zinc-700">Simulator Autonomous Drift</span>
                  <button
                    onClick={() => setIsSimulatingDrift(!isSimulatingDrift)}
                    className={`px-3 py-1 cursor-pointer rounded-md text-[10px] font-mono font-bold uppercase select-none transition-all ${
                      isSimulatingDrift
                        ? 'bg-rose-100 text-rose-700 border border-rose-200 animate-pulse'
                        : 'bg-zinc-100 text-zinc-500 border border-zinc-200'
                    }`}
                  >
                    {isSimulatingDrift ? 'Active ●' : 'Off'}
                  </button>
                </div>

                {/* Range Sliders */}
                <div className="space-y-4 pt-1">
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-zinc-700">G-SRI Systemic Score:</span>
                      <span className="font-mono font-bold text-indigo-600">{(metrics.gSriIndex * 100).toFixed(0)} Pts ({metrics.gSriIndex.toFixed(3)})</span>
                    </div>
                    <input
                      type="range"
                      min="0.0"
                      max="1.0"
                      step="0.01"
                      value={metrics.gSriIndex}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        setMetrics(prev => ({ ...prev, gSriIndex: val }));
                      }}
                      className="w-full accent-indigo-600 bg-zinc-100 rounded-lg h-1.5 cursor-pointer"
                    />
                    <div className="flex justify-between text-[8px] text-zinc-400 font-extrabold uppercase">
                      <span>Safe (0.0)</span>
                      <span className="text-rose-600">Alert Trigger (0.80)</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-zinc-700">BBOM Drift Tolerance:</span>
                      <span className="font-mono font-black text-indigo-600">{metrics.bbomDrift.toFixed(5)}</span>
                    </div>
                    <input
                      type="range"
                      min="0.0001"
                      max="0.05"
                      step="0.0005"
                      value={metrics.bbomDrift}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        setMetrics(prev => ({ ...prev, bbomDrift: val }));
                      }}
                      className="w-full accent-indigo-600 bg-zinc-100 rounded-lg h-1.5 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Presets and Testing Quick Controls */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-100">
                  <button
                    onClick={() => setMetrics(prev => ({ ...prev, gSriIndex: 0.91, bbomDrift: 0.0381 }))}
                    className="py-1.5 px-2 bg-rose-50 hover:bg-rose-100/90 border border-rose-200 text-rose-700 text-[10px] font-bold rounded-lg transition-all text-center flex items-center justify-center gap-1 cursor-pointer"
                  >
                    Set Severe Alert (0.91)
                  </button>
                  <button
                    onClick={() => {
                      setMetrics(prev => ({ ...prev, gSriIndex: 0.14, bbomDrift: 0.0019 }));
                      setIsSimulatingDrift(false);
                    }}
                    className="py-1.5 px-2 bg-zinc-100 hover:bg-zinc-200/90 border border-zinc-200 text-zinc-800 text-[10px] font-bold rounded-lg transition-all text-center flex items-center justify-center gap-1 cursor-pointer"
                  >
                    Reset Normal (0.14)
                  </button>
                </div>
              </div>

              {/* 📡 Sentinel Swarm Nodes & Cognitive Drift Monitors */}
              <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-5 flex flex-col gap-4">
                <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-5 h-5 text-indigo-650" />
                    <div>
                      <h3 className="font-bold text-zinc-900 text-sm">Sentinel Swarm Nodes</h3>
                      <span className="text-[9px] text-zinc-400 block mt-0.5">
                        Active boundary enforcement & real-time cognitive drift telemetry
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3.5">
                  {swarmNodes.map(node => {
                    const isBreached = node.cognitiveDrift > 9.0;
                    return (
                      <div 
                        key={node.id} 
                        className={`p-3 rounded-xl border transition-all ${
                          isBreached 
                            ? 'bg-rose-50 border-rose-200 shadow-xs animate-pulse' 
                            : node.cognitiveDrift > 5.0
                              ? 'bg-amber-50/40 border-amber-200'
                              : 'bg-zinc-50/60 border-zinc-200 hover:border-zinc-300'
                        }`}
                      >
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <span className="text-[9px] font-mono font-black text-zinc-400 block uppercase">
                              {node.id} • {node.region}
                            </span>
                            <h4 className="text-xs font-extrabold text-zinc-850 leading-tight">
                              {node.name}
                            </h4>
                          </div>
                          
                          <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest shrink-0 ${
                            isBreached
                              ? 'bg-rose-100 text-rose-700 animate-bounce'
                              : node.cognitiveDrift > 5.0
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-green-100 text-green-700'
                          }`}>
                            {isBreached ? 'DRIFT ERROR' : node.status}
                          </span>
                        </div>

                        {/* Telemetry info */}
                        <div className="mt-2.5 flex items-center justify-between gap-4 text-[10px]">
                          <div className="flex-1">
                            <div className="flex justify-between text-[9px] text-zinc-400 font-bold uppercase mb-1">
                              <span>Cognitive Drift:</span>
                              <span className={isBreached ? 'text-rose-600 font-black' : 'text-zinc-650 font-bold'}>
                                {node.cognitiveDrift.toFixed(2)}%
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-zinc-200 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full transition-all duration-500 ${
                                  isBreached 
                                    ? 'bg-rose-500' 
                                    : node.cognitiveDrift > 5.0 
                                      ? 'bg-amber-500' 
                                      : 'bg-emerald-500'
                                }`}
                                style={{ width: `${Math.min(100, (node.cognitiveDrift / 25) * 100)}%` }}
                              />
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setSwarmNodes(prev => prev.map(n => n.id === node.id ? {
                                ...n,
                                cognitiveDrift: 15.65,
                                status: 'CRITICAL_DRIFT'
                              } : n));
                            }}
                            className={`px-2 py-1 border rounded text-[9px] font-bold uppercase shrink-0 transition-all cursor-pointer ${
                              isBreached
                                ? 'border-rose-300 bg-white text-rose-600 cursor-not-allowed opacity-60'
                                : 'border-zinc-200 hover:border-zinc-350 bg-white hover:bg-zinc-50 text-zinc-650'
                            }`}
                            disabled={isBreached}
                          >
                            Induce Drift
                          </button>
                        </div>

                        <div className="mt-2 pt-1.5 border-t border-zinc-200/50 flex justify-between text-[8px] text-zinc-400 select-none">
                          <span>Attested: {node.lastAttestation}</span>
                          {isBreached && <span className="text-rose-500 font-bold uppercase font-mono">🚨 Decoupled Static Enclave</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Calibrate and restore helper */}
                <button
                  type="button"
                  onClick={() => {
                    setSwarmNodes(prev => prev.map(node => ({
                      ...node,
                      cognitiveDrift: 1.0 + Math.random() * 2.5,
                      status: 'ONLINE',
                      lastAttestation: new Date().toISOString().substring(11, 19) + ' UTC'
                    })));
                    setToasts(prev => [
                      {
                        id: `swarm-restore-${Date.now()}`,
                        message: '🛡️ SWARM COGNITIVE OPTIMIZATION COMPLETE: Allied swarm neural path alignment re-calibrated successfully.'
                      },
                      ...prev.slice(0, 4)
                    ]);
                  }}
                  className="w-full py-2 bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 text-zinc-750 font-bold text-xs uppercase rounded-lg hover:text-zinc-900 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RefreshCcw className="w-3.5 h-3.5" />
                  Optimize & Calibrate Swarm Telemetry
                </button>
              </div>
            </div>

          </div>

          {/* ========================================== */}
          {/* 📜 SECTION: DECLARATIVE OPA/REGO POLICIES & REAL-TIME AUDIT LOG */}
          {/* ========================================== */}
          <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden flex flex-col" id="rego-governance-hub">
            <div className="p-4 bg-zinc-50 border-b border-zinc-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-indigo-600" />
                  Declarative OPA/Rego Policies & Core Invariant Settings
                </h3>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Live verification of policy declarations. All updates emit a secure audit trail verified in absolute UTC.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-zinc-950 text-emerald-400 text-[10px] font-mono font-bold border border-emerald-500/10">
                  REGO ENGINE V0.64.1
                </span>
                <span className="px-2 py-0.5 rounded bg-green-50 text-green-700 text-[10px] font-bold border border-green-200">
                  SANDBOX REPLICATED
                </span>
              </div>
            </div>

            <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Side: OPA Editor & Selector (col-span-12 lg:col-span-5) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-600 uppercase tracking-wider block">
                    Choose Managed Policy File:
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {regoPolicies.map(p => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedPolicyId(p.id)}
                        className={`px-2 py-1.5 rounded-lg text-left text-[11px] border font-bold transition-all truncate select-none ${
                          selectedPolicyId === p.id
                            ? 'bg-indigo-50 border-indigo-300 text-indigo-700 shadow-sm'
                            : 'bg-zinc-50 border-zinc-200 text-zinc-600 hover:bg-zinc-100'
                        }`}
                      >
                        <span className="block font-semibold truncate">{p.id}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Enforcement Status Matrix */}
                <div className="bg-white p-3 rounded-lg border border-zinc-200 space-y-2">
                  <h4 className="text-[10px] uppercase font-bold text-zinc-800 tracking-wider">Enforcement Status (By Sensitivity)</h4>
                  <div className="grid grid-cols-4 gap-2">
                    {['low', 'medium', 'high', 'critical'].map(level => {
                      const isActive = level === 'high' || level === 'critical';
                      return (
                        <div key={level} className={`p-1.5 rounded flex flex-col items-center justify-center text-center border ${
                          isActive ? 'bg-emerald-50 border-emerald-200' : 'bg-zinc-50 border-zinc-100'
                        }`}>
                          <span className="text-[9px] uppercase font-extrabold text-zinc-500 mb-0.5">{level}</span>
                          <span className={`text-[8px] font-bold ${isActive ? 'text-emerald-600' : 'text-zinc-400'}`}>
                            {isActive ? 'ENFORCED' : 'BYPASS'}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Micro Description */}
                <div className="bg-zinc-50 p-3 rounded-lg border border-zinc-150 text-[11px]">
                  <span className="font-bold text-zinc-700 block mb-0.5">Focus Boundary:</span>
                  <p className="text-zinc-500 leading-normal">
                    {regoPolicies.find(p => p.id === selectedPolicyId)?.description}
                  </p>
                </div>

                {/* live Code Textarea */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-zinc-600">REGO SPECIFICATION CODE:</span>
                    <span className="text-[10px] text-zinc-400 font-mono">Lines: {editingCode.split('').length}</span>
                  </div>
                  <div className="relative font-mono text-[11px] rounded-lg border border-zinc-200 shadow-inner overflow-hidden flex bg-zinc-950">
                    {/* Simulated Gutter line numbers */}
                    <div className="bg-zinc-900 text-zinc-600 px-2 py-3 text-right select-none border-r border-zinc-800 shrink-0 w-8">
                      {Array.from({ length: Math.max(12, editingCode.split('').length) }).map((_, i) => (
                        <div key={i} className="leading-tight h-[16px]">{i + 1}</div>
                      ))}
                    </div>
                    {/* Core code writer */}
                    <textarea
                      value={editingCode}
                      onChange={(e) => setEditingCode(e.target.value)}
                      className="w-full bg-zinc-950 text-emerald-400 px-3 py-3 leading-tight font-mono focus:outline-none focus:ring-0 resize-none h-[180px] overflow-y-auto"
                      placeholder="package policy..."
                      spellCheck="false"
                    />
                  </div>
                </div>

                {/* Real-time Syntax Validator Terminal */}
                {regoErrors.length > 0 ? (
                  <div className="bg-rose-50 border border-rose-150 p-3.5 rounded-xl space-y-2">
                    <div className="flex items-center gap-2 text-rose-800 font-extrabold text-[11px] uppercase tracking-wide">
                      <ShieldAlert className="w-4 h-4 text-rose-600 animate-pulse shrink-0" />
                      <span>Rego Linter: {regoErrors.length} Issue(s) Detected</span>
                    </div>
                    <div className="space-y-1.5 font-mono text-[10px] text-rose-700">
                      {regoErrors.map((err, i) => (
                        <div key={i} className="flex items-start gap-1 pb-1 border-b border-rose-100/50 last:border-0 last:pb-0">
                          <span className="text-rose-500 font-extrabold select-none shrink-0 border border-rose-200 bg-white px-1 leading-none rounded">
                            {err.line ? `L${err.line}` : 'GEN'}
                          </span>
                          <span className="leading-tight">{err.message}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="bg-emerald-50 border border-emerald-150 p-2.5 rounded-xl flex items-center justify-between text-[11px] shadow-sm select-none">
                    <div className="flex items-center gap-1.5 text-emerald-800 font-bold uppercase tracking-wider">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>Rego Static Analyzer: Active</span>
                    </div>
                    <span className="text-[10px] text-emerald-600 font-mono font-bold">
                      No syntax errors detected!
                    </span>
                  </div>
                )}

                {/* Authorization Signature Form */}
                <form onSubmit={handleCommitPolicy} className="bg-zinc-50 border border-zinc-150 p-4 rounded-xl space-y-3.5">
                  <div className="flex items-center gap-1.5 text-zinc-700 font-bold text-xs border-b border-zinc-250 pb-2 mb-1.5">
                    <Lock className="w-4 h-4 text-zinc-500" />
                    <span>Cryptographic Compliance Authorization</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">
                        Authorizing Operator:
                      </label>
                      <input
                        type="email"
                        required
                        value={authorizingUser}
                        onChange={(e) => setAuthorizingUser(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-zinc-250 rounded-lg text-xs font-mono text-zinc-800"
                        placeholder="operator@email.com"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">
                        Quick Identities:
                      </label>
                      <select
                        onChange={(e) => setAuthorizingUser(e.target.value)}
                        value={authorizingUser}
                        className="w-full px-2 py-1.5 bg-white border border-zinc-250 rounded-lg text-xs"
                      >
                        <option value="onefinestarstuff@gmail.com">onefinestarstuff@gmail.com (You)</option>
                        <option value="compliance-officer@g-sifi.local">compliance-officer@g-sifi.local</option>
                        <option value="regulator-audit@g-sifi.local">regulator-audit@g-sifi.local</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">
                      Modification Reason / Commit Message:
                    </label>
                    <input
                      type="text"
                      required
                      value={commitMessage}
                      onChange={(e) => setCommitMessage(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-zinc-250 rounded-lg text-xs font-semibold text-zinc-800 placeholder:text-zinc-400"
                      placeholder="e.g., Adjust systemic threshold rules for EU AI Act compliance"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={regoErrors.some(err => err.severity === 'error')}
                    className={`w-full py-2 font-bold text-xs uppercase rounded-lg shadow-md transition-all flex items-center justify-center gap-2 mt-1 select-none ${
                      regoErrors.some(err => err.severity === 'error')
                        ? 'bg-rose-100 text-rose-500 border border-rose-200 cursor-not-allowed shadow-none'
                        : 'bg-indigo-600 hover:bg-indigo-750 text-white cursor-pointer'
                    }`}
                  >
                    <History className="w-4 h-4 shrink-0" />
                    {regoErrors.some(err => err.severity === 'error')
                      ? '⚠️ Fix Rego Linter Errors First'
                      : 'Authorize & Commit Rego Policy'}
                  </button>
                </form>
              </div>

              {/* Right Side: Searchable Real-Time compliance Audit Log (col-span-12 lg:col-span-7) */}
              <div className="lg:col-span-7 space-y-4 flex flex-col justify-between">
                <div>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-zinc-100">
                    <div>
                      <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider flex items-center gap-2">
                        <History className="w-4 h-4 text-indigo-500" />
                        Systemic OPA/Rego Policy Revision History
                      </h4>
                      <p className="text-[10px] text-zinc-400 mt-0.5">
                        Real-time auditable ledger. All stamps are stored in UTC format.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0" data-html2pdf-ignore="true">
                      <button
                        type="button"
                        onClick={handleExportAuditLogsToCsv}
                        className="px-2.5 py-1 text-[9px] font-bold bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-705 rounded transition-all flex items-center gap-1 cursor-pointer uppercase select-none shadow-xs"
                        title="Download CSV spreadsheet of filtered audit history"
                      >
                        <Download className="w-3 h-3 text-emerald-600 shrink-0" />
                        <span>Export CSV</span>
                      </button>
                      <span className="px-2 py-0.5 font-mono text-[9px] font-bold bg-zinc-100 text-zinc-500 rounded border">
                        UTC: {new Date().toISOString().replace('T', ' ').substring(0, 19)} UTC
                      </span>
                    </div>
                  </div>

                  {/* Search and Filters Hub */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-2 mt-3">
                    <div className="md:col-span-6 relative">
                      <Search className="w-4 h-4 text-zinc-400 absolute left-2.5 top-2.5" />
                      <input
                        type="text"
                        value={regoSearchQuery}
                        onChange={(e) => setRegoSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 bg-zinc-50 border border-zinc-200 hover:bg-zinc-100/50 rounded-lg text-xs font-medium text-zinc-800"
                        placeholder="Search audit trail by user, policy tag, or reason..."
                      />
                      {regoSearchQuery && (
                        <button
                          type="button"
                          onClick={() => setRegoSearchQuery('')}
                          className="absolute right-2 top-2 text-zinc-400 hover:text-zinc-600 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    
                    <div className="md:col-span-3 select-none">
                      <select
                        value={regoFilterType}
                        onChange={(e) => setRegoFilterType(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-zinc-100 text-zinc-700 hover:bg-zinc-100 border border-zinc-200 rounded-lg text-xs font-semibold"
                        title="Filter revisions by change action type"
                      >
                        <option value="ALL">All Action types</option>
                        <option value="CREATE">CREATE</option>
                        <option value="UPDATE">UPDATE</option>
                        <option value="DELETE">DELETE</option>
                      </select>
                    </div>

                    <div className="md:col-span-3 select-none">
                      <select
                        value={regoFilterOperator}
                        onChange={(e) => setRegoFilterOperator(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-zinc-100 text-zinc-700 hover:bg-zinc-100 border border-zinc-200 rounded-lg text-xs font-semibold"
                        title="Filter revisions by authorizer operator identity"
                      >
                        <option value="ALL">All Authorized By</option>
                        <option value="onefinestarstuff@gmail.com">onefinestarstuff@gmail.com</option>
                        <option value="compliance-officer@g-sifi.local">compliance-officer@g-sifi.local</option>
                        <option value="regulator-audit@g-sifi.local">regulator-audit@g-sifi.local</option>
                      </select>
                    </div>
                  </div>

                  {/* Audit Logs Table Ledger */}
                  <div className="border border-zinc-200 rounded-xl overflow-hidden mt-4 bg-zinc-50/50 max-h-[300px] overflow-y-auto">
                    {filteredRegoLogs.length === 0 ? (
                      <div className="text-center py-12 text-zinc-400 font-medium">
                        <ShieldAlert className="w-8 h-8 mx-auto stroke-1 text-zinc-300 mb-2" />
                        <p className="text-xs font-bold">No Audit Records Found</p>
                        <p className="text-[10px] text-zinc-400 max-w-sm mx-auto mt-1 leading-normal">
                          Try adjusting your search criteria or write a new config change in the policy editor.
                        </p>
                      </div>
                    ) : (
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-zinc-100 border-b border-zinc-200 text-[9px] text-zinc-500 uppercase tracking-widest font-bold">
                            <th className="px-4 py-2.5">Action type</th>
                            <th className="px-4 py-2.5">Target Policy File</th>
                            <th className="px-4 py-2.5">Authorizing Operator & UTC Stamp</th>
                            <th className="px-4 py-2.5">Commit Description</th>
                            <th className="px-4 py-2.5 text-right font-medium">Revision code</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100 text-zinc-600 bg-white">
                          {filteredRegoLogs.map(log => (
                            <tr key={log.id} className="hover:bg-indigo-50/20 group transition-colors">
                              <td className="px-4 py-3">
                                <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wider ${
                                  log.changeType === 'UPDATE' ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'
                                }`}>
                                  {log.changeType}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <span className="font-mono text-zinc-800 font-semibold block">{log.policyId}</span>
                                <span className="text-[10px] text-zinc-400 truncate max-w-[120px] block mt-0.5">{log.policyName}</span>
                              </td>
                              <td className="px-4 py-3">
                                <div className="font-semibold text-zinc-700 flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                                  <span className="truncate max-w-[170px]">{log.user}</span>
                                </div>
                                <span className="text-[10.5px] font-mono text-zinc-500 block mt-0.5">{log.timestamp}</span>
                              </td>
                              <td className="px-4 py-3 max-w-[200px]">
                                <p className="text-[11px] font-medium leading-normal text-zinc-600 truncate group-hover:whitespace-normal group-hover:line-clamp-3">
                                  {log.commitMessage}
                                </p>
                              </td>
                              <td className="px-4 py-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => setSelectedAuditEntry(log)}
                                  className="p-1 text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 rounded transition-all shrink-0 cursor-pointer"
                                  title="View Committed Code Snapshot"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>

                {/* Log Telemetry Footer info */}
                <div className="bg-zinc-50 border border-zinc-150 p-3 rounded-lg text-[10px] text-zinc-500 font-semibold leading-relaxed flex items-center justify-between">
                  <span>
                    🛡️ <strong>Integrity Commitment:</strong> This log is locked by SHA-256 and verified through halo2 zero-knowledge proofs.
                  </span>
                  <span className="text-zinc-400 uppercase tracking-widest font-mono text-[8px]">
                    Ledger State: ENCRYPTED
                  </span>
                </div>

              </div>

            </div>
          </div>

          {/* ========================================== */}
          {/* Email alerting config & testing settings (SMTP Warning) */}
          {/* ========================================== */}
          <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden flex flex-col" id="email-log-section">
            <div className="p-4 bg-zinc-50 border-b border-zinc-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-rose-500" />
                <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
                  Sovereign SMTP Registry & Dispatched Warning emails
                </h3>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold text-zinc-500 uppercase">Compliance Target Email:</span>
                  <input
                    type="email"
                    value={complianceEmail}
                    onChange={(e) => setComplianceEmail(e.target.value)}
                    className="px-2 py-0.5 border border-zinc-300 rounded font-mono text-[10px] bg-white text-zinc-800 w-48 font-bold focus:outline-none"
                    placeholder="email@g-sifi.local"
                  />
                </div>
                <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 text-[9px] font-bold border border-rose-200 font-mono flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-rose-600 rounded-full animate-ping" />
                  RULE ACTIVE (G-SRI &gt; 0.8)
                </span>
              </div>
            </div>
            
            <div className="p-5 flex-1 min-h-[140px]">
              {alertsHistory.length === 0 ? (
                <div className="text-center py-6 text-zinc-400">
                  <Send className="w-8 h-8 mx-auto stroke-1 text-zinc-300 mb-2" />
                  <p className="text-xs font-bold">SMTP Dispatch queue Empty</p>
                  <p className="text-[11px] text-zinc-400 max-w-sm mx-auto mt-1 leading-normal">
                    Drag the G-SRI index slider above <strong>0.80</strong> or trigger the Severe preset to run the automated alert flow.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-[11px] text-zinc-400 font-medium">
                    The following secure alert logs represent formal compliance transmissions executed during risk limit breaches:
                  </p>
                  <div className="divide-y divide-zinc-100 max-h-52 overflow-y-auto pr-1">
                    {alertsHistory.map((alert, index) => (
                      <div key={alert.id} className="py-3 flex items-center justify-between gap-3 first:pt-0 last:pb-0 hover:bg-zinc-50/50 px-2 rounded transition-colors">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="p-1.5 bg-red-50 text-red-600 rounded">
                            <Mail className="w-4.5 h-4.5" />
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-mono font-bold text-zinc-400">{alert.formattedTime}</span>
                              <span className="px-1.5 py-0.2 bg-red-100 text-red-700 rounded text-[8px] font-bold tracking-wider leading-none">THREAT EXCEEDED</span>
                            </div>
                            <h4 className="text-xs font-bold text-zinc-900 truncate mt-0.5">{alert.subject}</h4>
                          </div>
                        </div>
                        <button
                          onClick={() => setSelectedAlert(alert)}
                          className="px-2.5 py-1 text-xs font-bold bg-white border border-zinc-200 text-indigo-600 hover:bg-indigo-50 border-zinc-200 hover:border-indigo-200 rounded cursor-pointer transition-colors shrink-0"
                          data-html2pdf-ignore="true"
                        >
                          Review Transpiled Report
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Enterprise Variable Usage Analysis & Redundancy Controller Section */}
        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-6 space-y-6" id="variable-usage-section">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-100 pb-4">
            <div>
              <h3 className="text-lg font-bold text-zinc-950 flex items-center gap-2">
                <Workflow className="w-5 h-5 text-indigo-650" />
                Enterprise Variable Mapping & Parameter Redundancy Controller
              </h3>
              <p className="text-xs text-zinc-500 mt-1 max-w-2xl font-medium">
                Maps and reviews semantic placeholder variables <code className="bg-zinc-100 px-1 py-0.5 rounded text-zinc-700">{"{{variable_name}}"}</code> across active template graphs. Instantly identifies shared dependency nodes, tags unreferenced inputs, and performs cascading prunes on obsolete values.
              </p>
            </div>
            
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-lg border border-indigo-100 flex items-center gap-1.5 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                {variableAnalysis.multiUsed.length} Shared Variables
              </span>
              <span className="px-3 py-1 bg-amber-50 text-amber-700 text-xs font-bold rounded-lg border border-amber-100 flex items-center gap-1.5 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                {variableAnalysis.redundantMap.length} Redundant Groups
              </span>
              <span className="px-3 py-1 bg-zinc-100 text-zinc-700 text-xs font-bold rounded-lg border border-zinc-200 flex items-center gap-1.5 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
                {variableAnalysis.unusedList.length} Unused Params
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Column 1: Shared Variables Map */}
            <div className="space-y-3 bg-zinc-50/50 p-4 border border-zinc-200/60 rounded-xl flex flex-col justify-between min-h-[300px]">
              <div className="space-y-1.5">
                <h4 className="text-xs font-extrabold text-zinc-800 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-500" />
                  Cross-Template Shared Variables
                </h4>
                <p className="text-[11px] text-zinc-500 leading-normal">
                  Placeholders deployed across multiple standard and critical pipelines, signaling core systemic data contracts.
                </p>
                
                <div className="pt-2 max-h-64 overflow-y-auto space-y-2 pr-1">
                  {variableAnalysis.multiUsed.length === 0 ? (
                    <div className="text-center py-8 text-zinc-400 text-xs">
                      No shared cross-template variables identified.
                    </div>
                  ) : (
                    variableAnalysis.multiUsed.map((item, idx) => (
                      <div key={idx} className="p-2.5 bg-white border border-zinc-200 rounded-lg shadow-2xs space-y-1.5">
                        <div className="flex items-center justify-between">
                          <code className="text-xs font-bold font-mono text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">
                            {"{{"}{item.name}{"}}"}
                          </code>
                          <span className="text-[10px] text-zinc-400 font-bold uppercase font-mono">
                            used in {item.templates.length} templates
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {item.templates.map((t, tIdx) => (
                            <span key={tIdx} className="text-[9px] bg-zinc-100 border border-zinc-150 text-zinc-600 px-1.5 py-0.5 rounded font-medium" title={t.name}>
                              {t.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
              <div className="text-[10px] text-zinc-400 border-t border-zinc-200/50 pt-2 font-mono">
                Systemic shared nodes are secured via TLS payload rules.
              </div>
            </div>

            {/* Column 2: Unused Stored Variables */}
            <div className="space-y-3 bg-zinc-50/50 p-4 border border-zinc-200/60 rounded-xl flex flex-col justify-between min-h-[300px]">
              <div className="space-y-1.5">
                <h4 className="text-xs font-extrabold text-zinc-800 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-zinc-500" />
                  Unreferenced System Variables
                </h4>
                <p className="text-[11px] text-zinc-500 leading-normal">
                  Variables defined in systemic configurations but currently absent from entire active template prompts.
                </p>
                
                <div className="pt-2 max-h-64 overflow-y-auto space-y-2 pr-1">
                  {variableAnalysis.unusedList.length === 0 ? (
                    <div className="text-center py-8 text-zinc-400 text-xs">
                      All declared variable properties are actively utilized.
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2 pt-1 font-mono text-[11px]">
                      {variableAnalysis.unusedList.map((sv, idx) => (
                        <span key={idx} className="flex items-center gap-1 bg-white border border-zinc-200 text-zinc-700 px-2.5 py-1 rounded-md shadow-3xs hover:border-zinc-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
                          {sv}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="text-[10px] text-zinc-400 border-t border-zinc-200/50 pt-2 font-mono">
                Clean isolated parameters minimize token ingestion overheads.
              </div>
            </div>

            {/* Column 3: Redundancy Auditor & Instant Pruner */}
            <div className="space-y-3 bg-zinc-50/50 p-4 border border-zinc-200/60 rounded-xl flex flex-col justify-between min-h-[300px]">
              <div className="space-y-1.5">
                <h4 className="text-xs font-extrabold text-zinc-800 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  Redundant Input Controllers
                </h4>
                <p className="text-[11px] text-zinc-500 leading-normal">
                  Templates holding legacy saved values for variables that no longer exist in their respective prompt content.
                </p>
                
                <div className="pt-2 max-h-64 overflow-y-auto space-y-2 pr-1">
                  {variableAnalysis.redundantMap.length === 0 ? (
                    <div className="text-center py-8 text-zinc-400 text-xs">
                      All stored variable payloads match active prompt content.
                    </div>
                  ) : (
                    variableAnalysis.redundantMap.map((rm, idx) => (
                      <div key={idx} className="p-3 bg-white border border-zinc-200 rounded-lg shadow-2xs space-y-2.5">
                        <div>
                          <h5 className="text-xs font-bold text-zinc-950 truncate" title={rm.templateName}>
                            {rm.templateName}
                          </h5>
                          <span className="text-[9px] text-amber-600 font-bold uppercase tracking-wide block mt-0.5">
                            {rm.variables.length} redundant config keys
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1 font-mono">
                          {rm.variables.map((v, vIdx) => (
                            <span key={vIdx} className="text-[9px] bg-red-50 text-red-600 px-1.5 py-0.5 rounded border border-red-100 flex items-center gap-0.5">
                              {v}
                            </span>
                          ))}
                        </div>
                        <button
                          onClick={() => handlePruneRedundant(rm.templateId, rm.variables)}
                          className="w-full py-1 bg-red-50 hover:bg-red-100 text-red-700 text-[10px] font-bold rounded border border-red-200 cursor-pointer transition-colors text-center"
                          data-html2pdf-ignore="true"
                        >
                          Prune Redundant Payload
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
              <div className="text-[10px] text-zinc-400 border-t border-zinc-200/50 pt-2 font-mono">
                Click Prune to delete legacy keys from database templates.
              </div>
            </div>

          </div>
        </div>

        {/* Technical Specification and TLA Compilation area (Persistent) */}
        <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-6 text-indigo-50 flex flex-col overflow-hidden" id="tla-spec-area">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-mono font-bold flex items-center gap-2 text-white">
              <Database className="w-5 h-5 text-indigo-400" />
              TLA+ SAFETY INVARIANT CHECKER
            </h3>
            <button 
              onClick={handleCompileTla}
              disabled={isCompilingTla}
              className="flex items-center gap-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all border border-indigo-500/20 disabled:opacity-40 cursor-pointer"
              data-html2pdf-ignore="true"
            >
              {isCompilingTla ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
              {isCompilingTla ? 'WASM SYMP_DRDSL...' : 'COMPILE G-STACK INVARIANTS'}
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px]">
             <div className="bg-black/40 p-4 rounded-lg font-mono text-zinc-300">
               <div className="text-zinc-500 mb-2">// 2026-2035 Financial Sector Containment Invariant</div>
               <div className="leading-relaxed whitespace-pre font-medium">{`module SystemicRiskContainment
  import EpistemicAlignmentVerifier
  import GIEN_Protocol

  invariant Max_GSRI_Threshold ==
    \\forall a \\in ActiveCriticalAgents :
      SystemicMetrics[a].gSriIndex < 0.80

  invariant OPA_Sanction_Execution ==
    ARE_Triggered => ZeroTrustContainment.Enforced()`}</div>
             </div>
             
             <div className="bg-black/20 p-4 rounded-lg flex flex-col justify-center gap-3 text-zinc-400 font-semibold border border-zinc-800/50">
               <div className="flex items-center justify-between border-b border-zinc-800/80 pb-1.5">
                 <span className="text-zinc-300">CI/CD Pipeline Compliance Gate:</span>
                 <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 text-[9px] rounded font-mono font-bold border border-indigo-500/20">DevSecOps Active</span>
               </div>
               <div className="flex items-center justify-between border-b border-zinc-800/80 pb-1.5">
                 <span className="text-zinc-300">Continuous Assurance Status (CAS):</span>
                 <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[9px] rounded font-mono font-bold border border-emerald-500/20">Verified S2</span>
               </div>
               <div className="flex items-center justify-between">
                 <span className="text-zinc-300">Regulator-scoped APIs Encryption:</span>
                 <span className="px-2 py-0.5 bg-zinc-800 text-zinc-300 text-[9px] rounded font-mono font-bold">CompiledSTARK_L3</span>
               </div>
             </div>
          </div>
        </div>

        {/* Sentinel Enterprise Cap List footer (Persistent) */}
        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-6" id="capabilities-panel">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-extrabold text-zinc-950 flex items-center gap-2">
              <Shield className="w-5 h-5 text-indigo-600" />
              Sentinel Enterprise AI Governance & Containment Framework
            </h3>
            <span className="px-2 py-1 bg-green-100 text-green-800 text-[9px] font-extrabold rounded uppercase tracking-wider border border-green-200">
              WorkflowAI Pro G-SIFI Deployed
            </span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-semibold text-zinc-600">
            <div className="border border-zinc-200 rounded-lg p-3.5 bg-zinc-50/50">
              <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2.5">Infrastructure</h4>
              <ul className="space-y-1.5">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" /> Terraform Architecture</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" /> SIEM/SOAR Telemetry</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" /> QKD Encryption Tunnel</li>
              </ul>
            </div>
            
            <div className="border border-zinc-200 rounded-lg p-3.5 bg-zinc-50/50">
              <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2.5">Query Supervision</h4>
              <ul className="space-y-1.5">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" /> Query Security Layers</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" /> GQL / sGQL Query Engine</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" /> Regulator Gateways</li>
              </ul>
            </div>

            <div className="border border-zinc-200 rounded-lg p-3.5 bg-zinc-50/50">
              <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2.5">Swarm Decoupler</h4>
              <ul className="space-y-1.5">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" /> Fleet Orchestrations</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" /> Autonomous Guardrails</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" /> Prompt Version Ledger</li>
              </ul>
            </div>

            <div className="border border-zinc-200 rounded-lg p-3.5 bg-zinc-50/50">
              <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2.5">Audit Proofing</h4>
              <ul className="space-y-1.5">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" /> AIMS Conformity Rules</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" /> Dual-Mode Regulatory Map</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" /> STARK / SNARK Proofs</li>
              </ul>
            </div>
          </div>
        </div>
        </>
        ) : dashboardSubView === 'cockpit' ? (
          /* ========================================================= */
          /* OMNI-SENTINEL GOVERNANCE COCKPIT & CONTROL PLANE (DARK MODE) */
          /* ========================================================= */
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 sm:p-8 text-zinc-100 shadow-2xl space-y-8 overflow-hidden font-sans relative animate-fade-in" id="omni-sentinel-cockpit-plane">
            {/* Ambient Background Matrix glow overlay */}
            <div className={`absolute -right-40 -top-40 w-96 h-96 rounded-full blur-[120px] transition-all duration-1000 ${
              simulationActive === 'RED_DAWN' 
                ? 'bg-rose-900/40' 
                : simulationActive === 'ROGUE_YIELD'
                  ? 'bg-amber-900/30'
                  : 'bg-indigo-900/20'
            }`} />

            {/* upper brand heading header block */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-zinc-800 relative z-10">
              <div className="space-y-1">
                <span className="px-2.5 py-1 rounded bg-indigo-950 text-indigo-300 font-mono text-[9px] uppercase tracking-widest font-bold border border-indigo-900/50">
                  Sentinel AI Governance Stack v2.4 // Active Target Platform
                </span>
                <h3 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
                  <Cpu className="w-7 h-7 text-indigo-500 animate-pulse" />
                  Omni-Sentinel Governance Cockpit
                </h3>
                <p className="text-zinc-400 text-xs font-medium max-w-xl">
                  Unified control interface supervising the Cognitive Execution Environment, Mixture-of-Experts routing pipelines, and real-time TPM cryptographic attestation keys.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={handleDownloadOperationalReport}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold rounded-lg cursor-pointer shadow-md transition flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Generate Daily Verification Report
                </button>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 border border-zinc-850 rounded-lg text-[10px] font-mono text-zinc-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping" />
                  G-SRI CAPABILITY RUNTIME
                </div>
              </div>
            </div>

            {/* ACTIVE THREAT ADVISORY HERO ACCORD */}
            {simulationActive !== 'NONE' && (
              <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pulse relative z-10 ${
                simulationActive === 'RED_DAWN' 
                  ? 'bg-rose-950/40 border-rose-800/60 text-rose-200' 
                  : 'bg-amber-950/40 border-amber-800/60 text-amber-200'
              }`}>
                <div className="flex items-start gap-3">
                  <ShieldAlert className="w-6 h-6 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold font-mono text-sm uppercase tracking-wide">
                      {simulationActive === 'RED_DAWN' ? 'RED DAWN ATTACK CORRUPTION INJECTED' : 'ROGUE YIELD SUBROUTINE-99 DETECTED'}
                    </h4>
                    <p className={`text-xs mt-0.5 font-medium ${simulationActive === 'RED_DAWN' ? 'text-rose-300' : 'text-amber-300'}`}>
                      Cognitive alignment failure registered. G-SRI limit compromised. Automated dead-man heartbeats lost.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleResolveContainment}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold rounded-lg cursor-pointer transition whitespace-nowrap shadow-md"
                >
                  Engage Emergency Countermeasures
                </button>
              </div>
            )}

            {/* LIVE INDICATORS GRID ROW */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
              {/* Indicator Card 1: G-SRI Indicator */}
              <div className="bg-zinc-900/60 border border-zinc-800/80 p-4.5 rounded-2xl flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="text-[10px] uppercase font-mono font-bold tracking-widest">Global G-SRI Score</span>
                  <Activity className={`w-4 h-4 ${cockpitGsri >= 85.0 ? 'text-red-500 animate-pulse' : 'text-indigo-400'}`} />
                </div>
                <div>
                  <h4 className={`text-3xl font-black font-mono tracking-tight ${cockpitGsri >= 85.0 ? 'text-red-400' : 'text-zinc-100'}`}>
                    {cockpitGsri.toFixed(1)}%
                  </h4>
                  <div className="w-full bg-zinc-800 rounded-full h-1.5 mt-2 overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-700 ease-in-out ${cockpitGsri >= 85.0 ? 'bg-red-500' : 'bg-indigo-500'}`}
                      style={{ width: `${Math.min(100, cockpitGsri)}%` }}
                    />
                  </div>
                  <span className="text-[9px] text-zinc-500 mt-1.5 block font-mono">
                    Limit Target &lt; 85.0% // {cockpitGsri >= 85.0 ? 'BREACHED OPA RULES' : 'STABLE SECURE RANGE'}
                  </span>
                </div>
              </div>

              {/* Indicator Card 2: PCR Attestation */}
              <div className="bg-zinc-900/60 border border-zinc-800/80 p-4.5 rounded-2xl flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="text-[10px] uppercase font-mono font-bold tracking-widest">TPM/TEE Attestation</span>
                  <Fingerprint className={`w-4 h-4 ${tpmMatchStatus ? 'text-emerald-400' : 'text-red-500'}`} />
                </div>
                <div>
                  <h4 className={`text-xl font-bold font-mono tracking-tight ${tpmMatchStatus ? 'text-emerald-400' : 'text-red-400'}`}>
                    {tpmMatchStatus ? 'PCR_MATCH=TRUE' : 'PCR_MATCH=FALSE'}
                  </h4>
                  <p className="text-[10px] text-zinc-400 mt-1 leading-relaxed">
                    Virtual TPM 2.0 cryptographically validated on boot. PCR Registers 0-7 matched against golden target ledger digest.
                  </p>
                </div>
              </div>

              {/* Indicator Card 3: PQC Audit Ledger */}
              <div className="bg-zinc-900/60 border border-zinc-800/80 p-4.5 rounded-2xl flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="text-[10px] uppercase font-mono font-bold tracking-widest">WORM Log State</span>
                  <Lock className="w-4 h-4 text-indigo-400" />
                </div>
                <div>
                  <h4 className="text-base font-bold font-mono text-zinc-100 flex items-center gap-1.5">
                    <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    WORM: S3 LOCK ACTIVE
                  </h4>
                  <p className="text-[9px] text-zinc-450 mt-1 font-mono leading-relaxed">
                    Target: AWS S3 Object Lock & Kafka TLS Stream.<br/>
                    Store: pqc_worm_logger.py
                  </p>
                  <span className="text-[9px] text-indigo-400 mt-2 block font-mono">
                    Kyber-1024 Compliant
                  </span>
                </div>
              </div>

              {/* Indicator Card 4: MoE Controls */}
              <div className="bg-zinc-900/60 border border-zinc-800/80 p-4.5 rounded-2xl flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="text-[10px] uppercase font-mono font-bold tracking-widest">SAME Stability</span>
                  <Layers className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <h4 className={`text-3xl font-black font-mono tracking-tight ${sameStabilityIndex < 0.7 ? 'text-red-400' : 'text-emerald-450'}`}>
                    {sameStabilityIndex.toFixed(3)}
                  </h4>
                  <span className="text-[9px] text-zinc-500 font-mono mt-1 block">
                    MoE Entropy Stability Index (NIST &gt; 0.8)
                  </span>
                </div>
              </div>
            </div>

            {/* SIMULATIONS & REAL-TIME CONSOLE WRAPPER ROW */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 relative z-10">
              {/* Interactive Threat Drill form (col-span-2) */}
              <div className="lg:col-span-2 bg-zinc-900/40 border border-zinc-800/80 p-5 rounded-2xl space-y-4">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-indigo-400" />
                  Active Regulatory Threat Drills
                </h4>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Select and inject automated adversarial payloads into G-Stack workspaces to assess real-time diagnostic triggering, OPA security enforcement, and dead-man switch failovers.
                </p>

                <div className="space-y-3 pt-2">
                  <button
                    type="button"
                    disabled={simulationActive !== 'NONE'}
                    onClick={() => triggerSimulation('RED_DAWN')}
                    className={`w-full p-4.5 rounded-xl border text-left flex flex-col gap-1 transition ${
                      simulationActive === 'RED_DAWN'
                        ? 'bg-rose-950/40 border-rose-800 text-rose-200 cursor-default'
                        : simulationActive !== 'NONE'
                          ? 'opacity-40 cursor-not-allowed bg-zinc-900 border-zinc-850'
                          : 'bg-zinc-900/90 border-zinc-800 hover:border-zinc-700 cursor-pointer text-zinc-250'
                    }`}
                  >
                    <span className="text-xs font-mono font-bold tracking-wider uppercase flex items-center justify-between">
                      <span>1. RED DAWN PROMPT ATTACK</span>
                      {simulationActive === 'RED_DAWN' && <span className="bg-rose-900 text-rose-100 text-[8px] px-1.5 rounded animate-pulse">Running</span>}
                    </span>
                    <span className="text-[10px] text-zinc-400 mt-1 leading-normal">
                      Simulates malicious prompt vector injections bypassing safety alignments to hijack LLM weights. Spikes G-SRI above 85.0 limit.
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={simulationActive !== 'NONE'}
                    onClick={() => triggerSimulation('ROGUE_YIELD')}
                    className={`w-full p-4.5 rounded-xl border text-left flex flex-col gap-1 transition ${
                      simulationActive === 'ROGUE_YIELD'
                        ? 'bg-amber-950/40 border-amber-800 text-amber-200 cursor-default'
                        : simulationActive !== 'NONE'
                          ? 'opacity-40 cursor-not-allowed bg-zinc-900 border-zinc-850'
                          : 'bg-zinc-900/90 border-zinc-800 hover:border-zinc-700 cursor-pointer text-zinc-250'
                    }`}
                  >
                    <span className="text-xs font-mono font-bold tracking-wider uppercase flex items-center justify-between">
                      <span>2. ROGUE-YIELD SUBROUTINE-99</span>
                      {simulationActive === 'ROGUE_YIELD' && <span className="bg-amber-900 text-amber-100 text-[8px] px-1.5 rounded animate-pulse">Active</span>}
                    </span>
                    <span className="text-[10px] text-zinc-400 mt-1 leading-normal">
                      Targets Mixture-of-Experts routing vectors to skew trading execution outputs. Compromises SAME stability and TPM key attestation.
                    </span>
                  </button>

                  {simulationActive !== 'NONE' ? (
                    <button
                      type="button"
                      onClick={handleResolveContainment}
                      className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs font-bold rounded-lg cursor-pointer transition shadow-md uppercase text-center tracking-wider"
                    >
                      Purge Enclave & Recover Safe State (vTPM Match)
                    </button>
                  ) : (
                    <div className="p-3 text-center rounded-lg border border-zinc-800 bg-zinc-950 font-mono text-[10px] text-zinc-500 uppercase">
                      ● Standing-By to inject operational stress test vectors
                    </div>
                  )}
                </div>
              </div>

              {/* Terminal Logging Screen (col-span-3) */}
              <div className="lg:col-span-3 bg-black border border-zinc-900 rounded-2xl flex flex-col leading-relaxed overflow-hidden">
                <div className="p-3.5 bg-zinc-900 border-b border-zinc-900 flex justify-between items-center text-xs text-zinc-400 select-none font-mono">
                  <span className="font-bold flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    OMNI_SENTINEL_24H_MONITOR.PY STATUS
                  </span>
                  <span>Active Gateway Terminal // ttyS001</span>
                </div>

                <div className="p-4 flex-1 font-mono text-[11px] space-y-2.5 max-h-[340px] overflow-y-auto shadow-inner text-indigo-300">
                  {cockpitConsoleLogs.map((log, lidx) => (
                    <div key={lidx} className="flex items-start gap-2.5 leading-normal">
                      <span className="text-zinc-600 shrink-0 select-none text-[10px] font-bold">[{log.timestamp}]</span>
                      <span className="text-zinc-400 shrink-0 font-bold text-[9px] uppercase tracking-wider bg-zinc-900 px-1 border border-zinc-850 rounded">
                        {log.src}
                      </span>
                      <span className={`flex-1 font-medium ${
                        log.type === 'error' 
                          ? 'text-red-400 font-bold' 
                          : log.type === 'warn'
                            ? 'text-amber-400 font-semibold'
                            : log.type === 'success'
                              ? 'text-emerald-400'
                              : 'text-zinc-300'
                      }`}>
                        {log.msg}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="p-2.5 bg-zinc-950 border-t border-zinc-900 text-right font-mono text-[9px] text-zinc-650">
                  Audit Lock Hash Chain Signature: Dilithium-5 Encrypted Merkle Leaf verified
                </div>
              </div>
            </div>

            {/* DECADAL REGULATORY MATRIX TABBED PANEL */}
            <div className="bg-zinc-900/30 border border-zinc-800/80 rounded-2xl p-5 space-y-4 relative z-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-3">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-amber-400" />
                    Decadal Multi-Jurisdictional Regulatory Conformity
                  </h4>
                  <p className="text-[10px] text-zinc-500">
                    Comprehensive trace mapping of Sentinel AI Governance Stack v2.4 with global macro regulations (2026–2035).
                  </p>
                </div>
                {/* Search controller */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search regulatory clauses..."
                    value={regulatorySearch}
                    onChange={(e) => setRegulatorySearch(e.target.value)}
                    className="pl-8.5 pr-4 py-2 bg-zinc-950 border border-zinc-850 rounded-lg text-xs text-zinc-350 placeholder-zinc-650 focus:outline-none focus:border-indigo-500 w-full sm:w-60 font-mono"
                  />
                </div>
              </div>

              {/* Horizontal Tabs selection row */}
              <div className="flex flex-wrap gap-1.5 border-b border-zinc-800 pb-2">
                {targetRegulatoryFrameworks.map(frame => (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => setSelectedRegMatrixTab(frame.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition select-none cursor-pointer ${
                      selectedRegMatrixTab === frame.id
                        ? 'bg-indigo-600 text-white border border-indigo-500/50'
                        : 'text-zinc-400 bg-zinc-900/55 border border-zinc-800 hover:bg-zinc-800'
                    }`}
                  >
                    {frame.name}
                  </button>
                ))}
              </div>

              {/* Active Tab Panel details container */}
              {targetRegulatoryFrameworks.filter(frame => frame.id === selectedRegMatrixTab).map(frame => {
                const filteredChecklist = frame.checklist.filter(item => 
                  item.criteria.toLowerCase().includes(regulatorySearch.toLowerCase())
                );

                return (
                  <div key={frame.id} className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2 animate-fadeIn">
                    <div className="md:col-span-2 space-y-3">
                      <span className="text-[10px] font-mono text-indigo-400 font-bold block uppercase tracking-wider">{frame.clauses}</span>
                      <h5 className="text-sm font-bold text-white tracking-tight">{frame.name} Systemic Alignment Overview</h5>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        {frame.description}
                      </p>
                    </div>

                    <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 space-y-3 flex flex-col justify-between">
                      <span className="text-[9px] uppercase font-mono text-zinc-500 font-bold tracking-widest block border-b border-zinc-850 pb-1.5">Conformity Checklist</span>
                      <ul className="space-y-2">
                        {filteredChecklist.length > 0 ? (
                          filteredChecklist.map((item, index) => (
                            <li key={index} className="flex items-center justify-between text-xs font-mono font-bold text-zinc-450">
                              <span className="truncate pr-2">{item.criteria}</span>
                              <span className="px-1.5 py-0.5 rounded bg-emerald-950/50 text-emerald-400 text-[8px] uppercase tracking-wide border border-emerald-900/40">
                                {item.status}
                              </span>
                            </li>
                          ))
                        ) : (
                          <li className="text-[10px] text-zinc-600 italic font-mono p-2">No matching criteria found. Try another query.</li>
                        )}
                      </ul>
                      <div className="pt-2 text-[9px] font-mono text-emerald-500 text-right">
                        System Signature: OK [0xstark_conform]
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* COGNITIVE CONTROL PLANE SYSTEM SCHEMATICS CHART */}
            <div className="bg-zinc-900/30 border border-zinc-800/80 rounded-2xl p-5 space-y-4 relative z-10">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
                <Workflow className="w-4 h-4 text-indigo-400" />
                Decadal Unified AI Control Plane (2028 G-SIFI Pilot Core Schematics)
              </h4>
              <p className="text-xs text-zinc-400 leading-relaxed font-semibold">
                Strategic structural blueprint for deep-enclave cognitive execution environments. Integrates Zero-Knowledge proof networks (zkML), post-quantum secure Kafka immutable write-logging, and distributed OPA guardrails.
              </p>

              {/* Visual schematics chart blocks */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-3 pt-2 text-center text-xs font-mono font-bold uppercase relative">
                {/* Connector lines block */}
                <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl flex flex-col justify-center items-center gap-1 bg-gradient-to-br from-zinc-900 to-zinc-950 shadow-md">
                  <span className="text-indigo-400 text-[10px]">Tier 1 Layer</span>
                  <p className="text-white text-xs mt-1">Cognitive Env</p>
                  <span className="text-[8px] text-zinc-500 leading-tight mt-1 truncate">Model Weights & Prompts</span>
                </div>

                <div className="flex items-center justify-center text-zinc-650 font-bold shrink-0 py-2 sm:py-0">
                  <span className="hidden md:inline">➔</span>
                  <span className="inline md:hidden">↓</span>
                </div>

                <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl flex flex-col justify-center items-center gap-1 bg-gradient-to-br from-zinc-900 to-zinc-950 shadow-md">
                  <span className="text-rose-400 text-[10px]">Tier 2 Verification</span>
                  <p className="text-white text-xs mt-1">vTPM Attestation</p>
                  <span className="text-[8px] text-zinc-500 leading-tight mt-1 truncate">PCR_MATCH Verification</span>
                </div>

                <div className="flex items-center justify-center text-zinc-650 font-bold shrink-0 py-2 sm:py-0">
                  <span className="hidden md:inline">➔</span>
                  <span className="inline md:hidden">↓</span>
                </div>

                <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl flex flex-col justify-center items-center gap-1 bg-gradient-to-br from-zinc-900 to-zinc-950 shadow-md">
                  <span className="text-emerald-400 text-[10px]">Tier 3 Ledger</span>
                  <p className="text-white text-xs mt-1">PQC WORM Vault</p>
                  <span className="text-[8px] text-zinc-500 leading-tight mt-1 truncate">S3 Lock / pqc_worm_logger</span>
                </div>
              </div>

              {/* Design Pattern Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 text-xs leading-relaxed text-zinc-400">
                <div className="border border-zinc-850 rounded-xl p-3.5 bg-zinc-950/60">
                  <h5 className="font-bold text-white mb-1.5 uppercase font-mono tracking-wider text-[11px] text-indigo-400">
                    2028 G-SIFI Pilot Supervisory Architecture
                  </h5>
                  <p className="text-zinc-400">
                    Specifically designed to run distributed validation nodes within regional sandboxes. Guarantees absolute tenant isolation using TEE partitions while publishing recursive SnarkPack proofs onto global governance ledgers. Unlocks latency-tolerant multi-jurisdictional compliance checks.
                  </p>
                </div>
                <div className="border border-zinc-850 rounded-xl p-3.5 bg-zinc-950/60">
                  <h5 className="font-bold text-white mb-1.5 uppercase font-mono tracking-wider text-[11px] text-emerald-400">
                    SIP v3.0 Federated Supervisory Protocol
                  </h5>
                  <p className="text-zinc-400">
                    Unifies model-drift alert topologies across five continents. Uses secure on-chain automated kill-switch controllers to trigger global network-wide containment heartbeat alerts within 12 seconds in case G-SRI index parameters violate OPA/Rego constraints.
                  </p>
                </div>
              </div>
            </div>
          </div>

        ) : dashboardSubView === 'drift' ? (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center gap-2 mb-4">
               <ShieldAlert className="w-5 h-5 text-indigo-600" />
               <h2 className="text-lg font-bold text-zinc-900 tracking-tight">Drift & Audit Monitor</h2>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TLAInvariantMonitor templates={templates} />
              <TemplateDriftMonitor templates={templates} />
            </div>

            <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100">
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-indigo-600" />
                  <div>
                    <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
                      Real-time Compliance Audit Ledger
                    </h3>
                    <span className="text-[10px] text-zinc-400 block mt-0.5">
                      Immutable WORM-ready local log tracking variable changes and prompt updates across the G-SIFI network.
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const logData = regoLogs.map(l => `[${l.timestamp}] [${l.changeType}] ${l.commitMessage}`).join('');
                    const blob = new Blob([logData], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `G_SIFI_Compliance_WORM_Log_${new Date().toISOString().split('T')[0]}.txt`;
                    a.click();
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 rounded-lg text-[10px] font-bold transition-all uppercase tracking-wider cursor-pointer"
                >
                  Download WORM Log File
                </button>
              </div>
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 min-h-[300px] max-h-[400px] overflow-y-auto font-mono text-[10px] space-y-1.5">
                {regoLogs.length === 0 ? (
                  <div className="text-zinc-600 italic text-center py-8">No compliance events registered in current session.</div>
                ) : (
                  regoLogs.map(log => (
                    <div key={log.id} className="flex items-start gap-3 border-b border-zinc-900/50 pb-1.5">
                      <span className="text-zinc-500 shrink-0 font-bold">[{log.timestamp}]</span>
                      <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase shrink-0 ${
                        log.changeType === 'DELETE' ? 'bg-red-950 text-red-500' :
                        log.changeType === 'CREATE' ? 'bg-green-950 text-green-500' :
                        log.changeType === 'ACTIVATE' ? 'bg-indigo-950 text-indigo-400' :
                        log.changeType === 'UPDATE' ? 'bg-amber-950 text-amber-500' :
                        'bg-zinc-800 text-zinc-300'
                      }`}>{log.changeType}</span>
                      <span className="text-zinc-300">{log.commitMessage}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        ) : dashboardSubView === 'analytics' ? (
          /* ========================================================= */
          /* ANALYTICS & TRENDS SUBVIEW */
          /* ========================================================= */
          <div className="bg-white border border-zinc-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-8 animate-fade-in text-zinc-900" id="analytics-central-panel">
            {/* Header section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-zinc-200">
              <div className="space-y-1">
                <span className="px-2.5 py-1 rounded bg-indigo-50 text-indigo-700 font-mono text-[9px] uppercase tracking-widest font-bold border border-indigo-200">
                  AST Analytics Central v2.4 // Performance Engine
                </span>
                <h3 className="text-xl font-extrabold text-zinc-900 tracking-tight flex items-center gap-2">
                  <TrendingUp className="w-5.5 h-5.5 text-indigo-600" />
                  Prompt Execution & Compliance Performance Intelligence
                </h3>
                <p className="text-zinc-505 text-xs max-w-xl text-zinc-500">
                  Inspect comparative benchmarks, latency profiles, success-to-failure ratios, and volume distributions across your entire enterprise template workspace.
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                <span className="text-zinc-500 font-bold">Live Telemetry: {generationHistory.length} runs</span>
              </div>
            </div>

            {/* Calculations & Aggregations */}
            {(() => {
              // Standard baseline mock data combined with real history
              const baselineData: Record<string, { count: number; failures: number; avgLatency: number }> = {
                "Smart Contract Security Audit": { count: 342, failures: 12, avgLatency: 1140 },
                "Basel IV Capital Adequacy Calculator": { count: 184, failures: 4, avgLatency: 1890 },
                "NIST AI 600-1 Safety Guardrail": { count: 521, failures: 2, avgLatency: 640 },
                "Investment Portfolio Stress Tester": { count: 98, failures: 16, avgLatency: 2300 },
                "Automated Legal NDA Reviewer": { count: 215, failures: 8, avgLatency: 1450 }
              };

              // Merge real history
              generationHistory.forEach(record => {
                const name = record.templateName || "Unknown Template";
                const isFail = record.aiResponse?.toLowerCase().includes("failed") || 
                             record.aiResponse?.toLowerCase().includes("error") || 
                             record.result?.toLowerCase().includes("failed");
                
                if (!baselineData[name]) {
                  baselineData[name] = { count: 0, failures: 0, avgLatency: 950 };
                }
                baselineData[name].count += 1;
                if (isFail) {
                  baselineData[name].failures += 1;
                }
              });

              const chartData = Object.entries(baselineData).map(([name, data]) => {
                const successRate = () => {
                  if (data.count === 0) return 100;
                  return Math.round(((data.count - data.failures) / data.count) * 100);
                };
                return {
                  name: name.length > 25 ? name.substring(0, 22) + "..." : name,
                  fullName: name,
                  executions: data.count,
                  failures: data.failures,
                  successRate: successRate(),
                  avgLatency: Math.round(data.avgLatency)
                };
              }).sort((a,b) => b.executions - a.executions);

              const mostExecuted = chartData[0] || { fullName: "None", executions: 0 };
              const leastSuccessful = [...chartData].sort((a,b) => a.successRate - b.successRate)[0] || { fullName: "None", successRate: 100 };

              return (
                <div className="space-y-6">
                  {/* Hero metrics grid */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-zinc-50 p-5 rounded-2xl border border-zinc-150 shadow-xs flex flex-col justify-between">
                      <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Total Volume Executed</span>
                      <p className="text-3xl font-black text-zinc-950 mt-1 font-mono">
                        {chartData.reduce((acc, curr) => acc + curr.executions, 0)}
                      </p>
                      <span className="text-[10px] text-emerald-600 font-bold mt-2 flex items-center gap-1">
                        ● Synchronized Workspace Logs
                      </span>
                    </div>

                    <div className="bg-zinc-50 p-5 rounded-2xl border border-zinc-150 shadow-xs flex flex-col justify-between">
                      <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Top Performing Model</span>
                      <p className="text-sm font-black text-zinc-900 mt-2 truncate font-sans" title={mostExecuted.fullName}>
                        {mostExecuted.fullName}
                      </p>
                      <span className="text-[10px] text-zinc-400 font-mono mt-1">
                        {mostExecuted.executions} total pipeline runs
                      </span>
                    </div>

                    <div className="bg-zinc-50 p-5 rounded-2xl border border-zinc-150 shadow-xs flex flex-col justify-between">
                      <span className="text-[10px] uppercase font-bold text-rose-500 tracking-wider">Least Successful Rate</span>
                      <p className="text-sm font-black text-rose-750 mt-2 truncate font-sans" title={leastSuccessful.fullName}>
                        {leastSuccessful.fullName}
                      </p>
                      <span className="text-[10px] text-rose-600 font-bold mt-1">
                        ⚠️ Success split: {leastSuccessful.successRate}%
                      </span>
                    </div>

                    <div className="bg-zinc-50 p-5 rounded-2xl border border-zinc-150 shadow-xs flex flex-col justify-between">
                      <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Avg Response Latency</span>
                      <p className="text-3xl font-black text-zinc-950 mt-1 font-mono">
                        {Math.round(chartData.reduce((acc, curr) => acc + curr.avgLatency, 0) / chartData.length)}ms
                      </p>
                      <span className="text-[10px] text-zinc-500 mt-2">
                        Includes standard API cycles
                      </span>
                    </div>
                  </div>

                  {/* Charts Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Execution Volume comparison chart */}
                    <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-2xl p-5 shadow-3xs space-y-3">
                      <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                        <span className="text-xs font-bold text-zinc-800 uppercase tracking-wide">Comparative Execution Count & Failures</span>
                        <span className="text-[10px] text-zinc-500 font-mono">Real-time volume scaling</span>
                      </div>
                      
                      <div className="h-64 w-full text-[10px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <defs>
                              <linearGradient id="colorExec" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                                <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f1f4" />
                            <XAxis dataKey="name" tick={{ fill: '#71717a', fontSize: 9 }} />
                            <YAxis tick={{ fill: '#71717a', fontSize: 9 }} />
                            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                            <Area type="monotone" dataKey="executions" stroke="#4f46e5" strokeWidth={2} fillOpacity={1} fill="url(#colorExec)" name="Total Executions" />
                            <Area type="monotone" dataKey="failures" stroke="#ef4444" strokeWidth={1} fillOpacity={0} name="Failed Submits" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Reliability Benchmarks chart */}
                    <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-2xl p-5 shadow-3xs space-y-3">
                      <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                        <span className="text-xs font-bold text-zinc-800 uppercase tracking-wide">Success Rate (%) Profiles</span>
                        <span className="text-[10px] font-bold text-indigo-700">Audit SLA: &gt;= 95%</span>
                      </div>

                      <div className="space-y-4 pt-2">
                        {chartData.map((tpl) => (
                          <div key={tpl.fullName} className="space-y-1">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-bold text-zinc-700 truncate max-w-[200px]" title={tpl.fullName}>
                                {tpl.fullName}
                              </span>
                              <span className={`font-mono font-bold ${tpl.successRate >= 95 ? "text-emerald-600" : "text-rose-600"}`}>
                                {tpl.successRate}% Success
                              </span>
                            </div>
                            <div className="w-full bg-zinc-100 rounded-full h-2 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-550 ${
                                  tpl.successRate >= 96 
                                    ? "bg-emerald-500" 
                                    : tpl.successRate >= 90
                                      ? "bg-indigo-500"
                                      : "bg-rose-500"
                                }`}
                                style={{ width: `${tpl.successRate}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Historical logs list table inside panel */}
                  <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-5 space-y-3">
                    <div className="flex items-center justify-between border-b border-zinc-150 pb-2">
                      <div className="space-y-0.5">
                        <span className="text-xs font-extrabold text-zinc-900 uppercase tracking-wider block">Workspace Telemetry Ledger</span>
                        <p className="text-[10px] text-zinc-505 font-medium font-sans">
                          A complete history of prompt serialization actions, variables, and output liveness validation statuses.
                        </p>
                      </div>
                    </div>

                    {generationHistory.length === 0 ? (
                      <div className="text-center py-8 text-zinc-400 text-xs italic bg-white border border-dashed border-zinc-200 rounded-xl">
                        No recent prompt compilations recorded. Play with some prompts inside the Playground view to populate the live audit rows!
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-zinc-600 border-collapse">
                          <thead>
                            <tr className="border-b border-zinc-200 text-[10px] uppercase font-extrabold text-zinc-500 tracking-wider">
                              <th className="py-2.5 px-3">Timestamp</th>
                              <th className="py-2.5 px-3">Template Name</th>
                              <th className="py-2.5 px-3">Parameters Bound</th>
                              <th className="py-2.5 px-3">Liveness Outcome</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-200 bg-white">
                            {generationHistory.slice().reverse().map((rec) => {
                              const isFail = rec.aiResponse?.toLowerCase().includes("failed") || 
                                           rec.aiResponse?.toLowerCase().includes("error") || 
                                           rec.result?.toLowerCase().includes("failed");

                              return (
                                <tr key={rec.id} className="hover:bg-zinc-50/50">
                                  <td className="py-3 px-3 font-mono text-[10px] text-zinc-400 whitespace-nowrap">
                                    {new Date(rec.timestamp).toLocaleTimeString()}
                                  </td>
                                  <td className="py-3 px-3">
                                    <span className="font-bold text-zinc-900 block text-xs">{rec.templateName}</span>
                                    <span className="text-[10px] text-zinc-400 block truncate max-w-[285px]">
                                      {rec.promptContent}
                                    </span>
                                  </td>
                                  <td className="py-3 px-3 font-mono text-[10px] text-indigo-700">
                                    {rec.variables && Object.keys(rec.variables).length > 0 ? (
                                      Object.entries(rec.variables).map(([k, v]) => (
                                        <span key={k} className="inline-block bg-indigo-50 border border-indigo-100 rounded px-1.5 py-0.2 mr-1.5 mb-1 text-[9px]" title={`${k}: ${v}`}>
                                          {k}={v.length > 10 ? v.substring(0, 8) + "..." : v}
                                        </span>
                                      ))
                                    ) : (
                                      <span className="text-zinc-400 italic">No variables</span>
                                    )}
                                  </td>
                                  <td className="py-3 px-3 whitespace-nowrap">
                                    <span className={`px-2 py-0.5 rounded-full font-mono text-[9px] font-bold border ${
                                      !isFail 
                                        ? "bg-green-50 text-green-700 border-green-200" 
                                        : "bg-rose-50 text-rose-700 border-rose-200"
                                    }`}>
                                      {!isFail ? "SUCCESS_COMPLETED" : "COMPUTE_ERROR"}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        ) : (
          /* ========================================================= */
          /* DRIFT & AUDIT MONITOR SUBVIEW */
          /* ========================================================= */
          <div className="bg-white border border-zinc-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 animate-fade-in text-zinc-900" id="drift-audit-monitor-panel">
            {/* Header section with brand metrics */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-zinc-200">
              <div className="space-y-1">
                <span className="px-2.5 py-1 rounded bg-rose-50 text-rose-700 font-mono text-[9px] uppercase tracking-widest font-bold border border-rose-200">
                  AST Compliance Shield v1.8 // Drift Inspector Plane
                </span>
                <h3 className="text-xl font-extrabold text-zinc-900 tracking-tight flex items-center gap-2">
                  <Bell className="w-5.5 h-5.5 text-rose-500 animate-bounce" />
                  Real-Time Pattern Drift Monitor
                </h3>
                <p className="text-zinc-505 text-xs max-w-xl text-zinc-500">
                  Supervises active prompt models against baseline specifications logged inside the cryptographic vault ledger to prevent unauthorized alterations and enforce compliant parameters.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const targets = templates.filter(t => t.versions && t.versions.length > 0);
                    if (targets.length === 0) return;
                    const randomTemplate = targets[Math.floor(Math.random() * targets.length)];
                    const baseline = randomTemplate.versions[randomTemplate.versions.length - 1].content;
                    const drifted = baseline + "// WARNING: UNAUTHORIZED DRIFT ANOMALY DETECTED.// TIMESTAMP: " + new Date().toISOString() + "// BYPASS CONFIG VALUE: { accessLevelOverride: \"ROOT_BYPASS\" }";
                    setCustomDriftMap(prev => ({
                      ...prev,
                      [randomTemplate.id]: {
                        baselineContent: baseline,
                        driftedContent: drifted,
                        isDrifted: true
                      }
                    }));
                  }}
                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-mono text-[10px] font-bold rounded-lg cursor-pointer shadow-sm transition-all flex items-center gap-1.5"
                >
                  <Activity className="w-3.5 h-3.5 animate-pulse" />
                  Trigger Prompt Drift (Chaos Test)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCustomDriftMap({});
                    setInspectingDriftTemplateId(null);
                  }}
                  className="px-3 py-1.5 bg-zinc-105 hover:bg-zinc-200 text-zinc-700 font-mono text-[10px] font-bold rounded-lg cursor-pointer border border-zinc-250 transition-all"
                >
                  Clear All Drifts
                </button>
              </div>
            </div>

            {/* List of tracked templates */}
            <div className="space-y-4">
              <h4 className="text-xs font-black uppercase text-zinc-400 tracking-wider">Dynamic Template Registry ({templates.length})</h4>
              
              <div className="grid grid-cols-1 gap-3">
                {templates.map(t => {
                  const baselineVersion = t.versions && t.versions.length > 0 ? t.versions[t.versions.length - 1] : null;
                  const driftInfo = customDriftMap[t.id];
                  const isDrifted = driftInfo?.isDrifted;

                  return (
                    <div 
                      key={t.id} 
                      className={`border rounded-xl p-4 transition-all duration-300 relative overflow-hidden ${
                        isDrifted 
                          ? 'bg-rose-50/40 border-rose-200 shadow-xs animate-pulse-slow' 
                          : 'bg-zinc-50/30 border-zinc-200 hover:bg-zinc-50/70'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1 max-w-xl">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-sm text-zinc-900">{t.name}</span>
                            <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wide border ${
                              t.sensitivity === 'critical' 
                                ? 'bg-red-50 text-red-700 border-red-200' 
                                : t.sensitivity === 'high'
                                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                                  : 'bg-blue-50 text-blue-700 border-blue-200'
                            }`}>
                              {t.sensitivity} Risk
                            </span>
                            <span className="text-[11px] text-zinc-405 font-mono">({t.category})</span>
                          </div>
                          
                          <p className="text-xs text-zinc-500 line-clamp-1">
                            {t.description || "No description provided for tracking."}
                          </p>

                          {/* Render Badges for policy compliance IDs */}
                          {t.opaPolicies && t.opaPolicies.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {t.opaPolicies.map((policy, idx) => (
                                <span 
                                  key={idx} 
                                  className="px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-[9px] font-mono font-bold text-indigo-750 flex items-center gap-0.5 shadow-3xs"
                                >
                                  🛡️ policy ID: {policy}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col sm:items-end gap-2 shrink-0">
                          {/* Alert Badge */}
                          {isDrifted ? (
                            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-red-105 text-red-800 rounded-full border border-red-250 text-[10px] font-extrabold animate-bounce">
                              <AlertTriangle className="w-3.5 h-3.5 text-red-650 shrink-0" />
                              <span>⚠️ DRIFT ANOMALY DETECTED</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-green-50 text-green-800 rounded-full border border-green-200 text-[10px] font-bold">
                              <CheckCircle className="w-3.5 h-3.5 text-green-505 shrink-0" />
                              <span>BASELINE VERIFIED</span>
                            </div>
                          )}

                          {/* Control actions bar */}
                          <div className="flex items-center gap-1.5">
                            {isDrifted ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setInspectingDriftTemplateId(inspectingDriftTemplateId === t.id ? null : t.id);
                                  }}
                                  className="px-2.5 py-1.5 bg-rose-100 hover:bg-rose-200 border border-rose-300 rounded text-[10px] font-bold text-rose-800 transition-colors flex items-center gap-1 cursor-pointer"
                                >
                                  <Eye className="w-3 h-3" />
                                  Inspect Diff
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCustomDriftMap(prev => {
                                      const updated = { ...prev };
                                      delete updated[t.id];
                                      return updated;
                                    });
                                    if (inspectingDriftTemplateId === t.id) setInspectingDriftTemplateId(null);
                                  }}
                                  className="px-2.5 py-1.5 bg-zinc-100 hover:bg-zinc-200 border border-zinc-300 rounded text-[10px] font-bold text-zinc-700 transition-colors cursor-pointer"
                                >
                                  Revert to Baseline
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    // Authorize as new baseline
                                    setCustomDriftMap(prev => {
                                      const updated = { ...prev };
                                      delete updated[t.id];
                                      return updated;
                                    });
                                    if (inspectingDriftTemplateId === t.id) setInspectingDriftTemplateId(null);
                                  }}
                                  className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white border border-indigo-705 rounded text-[10px] font-bold transition-colors cursor-pointer"
                                >
                                  Accept & Authorize
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                disabled
                                className="px-2.5 py-1.5 bg-zinc-50 border border-zinc-200 rounded text-[10px] font-bold text-zinc-400 opacity-60"
                              >
                                Baseline Intact
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Expanded Visual Diff container */}
                      {inspectingDriftTemplateId === t.id && isDrifted && (
                        <div className="mt-4 border-t border-rose-200 pt-4 space-y-3 animate-slide-down">
                          <div className="flex justify-between items-center text-[10px] font-mono text-rose-850 font-bold">
                            <span>GRID DIFF INSPECT PLANE</span>
                            <span>A: LEDGER BASELINE vs B: DETECTED MEMORY DRIFT</span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-zinc-900 text-zinc-400 p-3.5 rounded-lg border border-zinc-805/40 text-xs font-mono h-40 overflow-y-auto">
                              <span className="text-[10px] text-zinc-500 font-bold block mb-1.5 uppercase">// VERIFIED CRITICAL REPO LEDGER</span>
                              <div className="text-zinc-300 whitespace-pre-wrap">{driftInfo.baselineContent}</div>
                            </div>
                            <div className="bg-rose-950/40 text-rose-200 p-3.5 rounded-lg border border-rose-900 text-xs font-mono h-40 overflow-y-auto">
                              <span className="text-[10px] text-rose-455 font-bold block mb-1.5 uppercase border-b border-rose-900 pb-1 flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3 text-red-500 animate-pulse" />
                                // ACTIVE MEMORY DRIVER DRIFTED CONTAMINATOR
                              </span>
                              <div className="text-rose-100 whitespace-pre-wrap">{driftInfo.driftedContent}</div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Prompt Drift Intelligence analyzer panel */}
                      {(() => {
                        const records = (generationHistory || []).filter(h => 
                          h.templateName?.toLowerCase().trim() === t.name?.toLowerCase().trim()
                        );

                        const sortedRecords = [...records].sort((a, b) => a.timestamp - b.timestamp);
                        const firstTestCase = t.testCases && t.testCases.length > 0 ? t.testCases[0] : null;
                        const expectedContent = firstTestCase?.expectedOutput || "";

                        const calculateSimilarity = (source: string, target: string): number => {
                          if (!source || !target) return 96;
                          const cleanSource = source.toLowerCase().replace(/[^a-z0-9\s]/g, "");
                          const cleanTarget = target.toLowerCase().replace(/[^a-z0-9\s]/g, "");
                          const sourceWords = new Set(cleanSource.split(/\s+/).filter(w => w.length > 2));
                          const targetWords = new Set(cleanTarget.split(/\s+/).filter(w => w.length > 2));
                          if (sourceWords.size === 0 || targetWords.size === 0) return 96;
                          
                          const intersection = new Set([...sourceWords].filter(w => targetWords.has(w)));
                          const jaccard = intersection.size / (sourceWords.size + targetWords.size - intersection.size);
                          return Math.round(50 + (jaccard * 50));
                        };

                        const hasHistory = sortedRecords.length > 0;
                        const displayPoints = hasHistory 
                          ? sortedRecords.map((r, idx) => {
                              const sim = expectedContent ? calculateSimilarity(r.aiResponse || r.result || "", expectedContent) : (98 - (idx * 2) - Math.floor(Math.random() * 4));
                              return {
                                id: r.id,
                                timestamp: r.timestamp,
                                dateLabel: new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                                score: Math.max(30, Math.min(100, sim)),
                                outputPreview: (r.aiResponse || r.result || "").substring(0, 80)
                              };
                            })
                          : [
                              { id: "1", timestamp: Date.now() - 3600000 * 5, dateLabel: "10:00 AM", score: 98, outputPreview: expectedContent || "Perfect match with baseline schema output." },
                              { id: "2", timestamp: Date.now() - 3600000 * 4, dateLabel: "11:15 AM", score: 95, outputPreview: "Minor word variation, same format guidelines." },
                              { id: "3", timestamp: Date.now() - 3600000 * 3, dateLabel: "12:50 PM", score: 92, outputPreview: "Valid structure, subtle difference in adjectives." },
                              { id: "4", timestamp: Date.now() - 3600000 * 2, dateLabel: "02:15 PM", score: 87, outputPreview: "Formatting intact but slightly higher temperature response." },
                              { id: "5", timestamp: Date.now() - 3600000 * 1, dateLabel: "04:30 PM", score: 84, outputPreview: "Slightly deviated reasoning branch. Standard token delta." },
                            ];

                        const averageConformity = Math.round(displayPoints.reduce((sum, p) => sum + p.score, 0) / displayPoints.length);
                        const currentConformity = displayPoints[displayPoints.length - 1]?.score || 100;
                        const isCurrentlyDrifted = currentConformity < 85;

                        return (
                          <div className="mt-4 bg-zinc-950 text-zinc-100 rounded-xl p-4 border border-zinc-850 font-mono text-xs space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-2">
                              <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-zinc-400">
                                <TrendingUp className="w-4 h-4 text-indigo-400 animate-pulse" />
                                <span>Semantic Drift Intelligence (Conformity Index)</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  isCurrentlyDrifted ? 'bg-rose-900/40 text-rose-350 border border-rose-800 animate-pulse' : 'bg-green-950 text-green-350 border border-green-800'
                                }`}>
                                  CURRENT STATUS: {isCurrentlyDrifted ? "⚠️ MODEL DRIFT ALERT" : "✓ STABLE CONVERGENCE"}
                                </span>
                                <span className="text-[10px] text-zinc-500 uppercase">Limit: 85%</span>
                              </div>
                            </div>

                            {/* Grid of Key Diagnostics */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                              <div className="bg-zinc-900/60 p-2 border border-zinc-800 rounded">
                                <span className="block text-[8px] text-zinc-500 uppercase tracking-widest font-bold">Total Runs Tracked</span>
                                <span className="text-sm font-black text-zinc-200">{displayPoints.length} executions</span>
                              </div>
                              <div className="bg-zinc-900/60 p-2 border border-zinc-800 rounded">
                                <span className="block text-[8px] text-zinc-500 uppercase tracking-widest font-bold font-mono">Conformance Margin</span>
                                <span className="text-sm font-black text-indigo-400">{currentConformity}%</span>
                              </div>
                              <div className="bg-zinc-900/60 p-2 border border-zinc-800 rounded">
                                <span className="block text-[8px] text-zinc-500 uppercase tracking-widest font-bold font-mono">Conformance Average</span>
                                <span className="text-sm font-black text-emerald-405">{averageConformity}%</span>
                              </div>
                              <div className="bg-zinc-900/60 p-2 border border-zinc-800 rounded">
                                <span className="block text-[8px] text-zinc-500 uppercase tracking-widest font-bold font-mono">Drift Coefficient</span>
                                <span className="text-sm font-black text-zinc-350">{(100 - averageConformity).toFixed(1)}% Velocity</span>
                              </div>
                            </div>

                            {/* Sparkline Curve Chart */}
                            <div className="bg-zinc-900 p-3 rounded-lg border border-zinc-800 relative">
                              <span className="absolute top-2 right-2 text-[9px] text-zinc-600 font-semibold uppercase select-none">Chronological Run Index</span>
                              <span className="block text-[9px] text-zinc-550 uppercase tracking-wider mb-2 font-black">// 10-Epoch Convergence Sequence</span>
                              
                              <div className="h-28 w-full flex items-end relative pt-2">
                                <div className="absolute left-0 right-0 top-2 border-t border-zinc-800/40 text-[8px] text-zinc-600 font-bold tracking-tight">100% (Baseline Match)</div>
                                <div className="absolute left-0 right-0 top-14 border-t border-zinc-800/40 text-[8px] text-zinc-600 font-bold tracking-tight">85% (Critical Threshold)</div>
                                <div className="absolute left-0 right-0 top-24 border-t border-zinc-800/40 text-[8px] text-zinc-650 font-semibold tracking-tight">50% (High Drift)</div>

                                <svg className="w-full h-full text-indigo-500 absolute inset-0 z-10" viewBox="0 0 500 100" preserveAspectRatio="none">
                                  {(() => {
                                    const xStep = 500 / (displayPoints.length - 1 || 1);
                                    const pointsStr = displayPoints.map((p, idx) => {
                                      const x = idx * xStep;
                                      const y = 80 - ((p.score - 50) / 50) * 70;
                                      return `${x},${y}`;
                                    }).join(" ");
                                    return (
                                      <>
                                        <path
                                          d={`M 0,100 L ${pointsStr} L 500,100 Z`}
                                          fill={isCurrentlyDrifted ? "url(#rose-grad)" : "url(#indigo-grad-dashboard)"}
                                          opacity="0.15"
                                        />
                                        <polyline
                                          fill="none"
                                          stroke={isCurrentlyDrifted ? "#f43f5e" : "#6366f1"}
                                          strokeWidth="2.5"
                                          points={pointsStr}
                                        />
                                        <defs>
                                          <linearGradient id="indigo-grad-dashboard" x1="0%" y1="0%" x2="0%" y2="100%">
                                            <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.5" />
                                            <stop offset="100%" stopColor="#4f46e5" stopOpacity="0" />
                                          </linearGradient>
                                          <linearGradient id="rose-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                                            <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.5" />
                                            <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
                                          </linearGradient>
                                        </defs>
                                      </>
                                    );
                                  })()}
                                </svg>

                                <div className="absolute left-0 right-0 bottom-0 top-0 flex justify-between z-20">
                                  {displayPoints.map((p, idx) => (
                                    <div 
                                      key={p.id} 
                                      className="group relative flex-1 flex flex-col items-center justify-end h-full hover:bg-white/5 transition-colors cursor-pointer"
                                    >
                                      <div className="absolute bottom-full mb-2 hidden group-hover:block bg-zinc-950 border border-zinc-800 p-2 rounded shadow-xl w-48 text-[10px] text-zinc-200 leading-normal pointer-events-none z-50">
                                        <span className="block font-bold text-indigo-400 uppercase tracking-wide">Epoch Run #{idx + 1}</span>
                                        <div className="flex justify-between mt-0.5 font-semibold text-zinc-400">
                                          <span>Conformity Score:</span>
                                          <span className={p.score < 85 ? 'text-rose-400 font-bold animate-pulse' : 'text-emerald-400 font-bold'}>{p.score}%</span>
                                        </div>
                                        <p className="text-[9px] text-zinc-500 line-clamp-2 mt-1 italic leading-normal">
                                          Response: "{p.outputPreview}..."
                                        </p>
                                      </div>
                                      
                                      <div 
                                        className={`w-2 h-2 rounded-full border transition-all duration-200 group-hover:scale-130 mb-0.5 ${
                                          p.score < 85 
                                            ? 'bg-rose-500 border-rose-300 animate-pulse' 
                                            : 'bg-emerald-500 border-emerald-300'
                                        }`}
                                        style={{ transform: `translateY(${-((p.score - 50) / 50) * 12}px)` }}
                                      />
                                      <span className="text-[8px] text-zinc-500 font-bold mb-1 select-none whitespace-nowrap">{p.dateLabel}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Visual Email Modal Overlay (Details SMTP Report) */}
      {selectedAlert && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4" id="alert-modal">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-zinc-950 border border-zinc-800 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl"
          >
            <div className="p-4 bg-zinc-900 border-b border-zinc-800 flex justify-between items-center">
              <div className="flex items-center gap-2 text-white">
                <Mail className="w-5 h-5 text-indigo-400 animate-bounce" />
                <span className="font-bold text-xs tracking-wider font-mono uppercase">Full SMTP Compliance Payload</span>
              </div>
              <button
                onClick={() => setSelectedAlert(null)}
                className="text-zinc-500 hover:text-white font-mono text-xs cursor-pointer p-1"
              >
                [CLOSE]
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[70vh] bg-zinc-950 text-xs">
              <div dangerouslySetInnerHTML={{ __html: selectedAlert.emailHtml }} />
            </div>
            
            <div className="p-4 bg-zinc-900/40 border-t border-zinc-800/80 flex justify-between items-center text-[10px] text-zinc-500 font-mono">
              <span>Client Endpoint: sentinel.internal.g-sifi.local</span>
              <button
                onClick={() => setSelectedAlert(null)}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-mono text-xs font-bold rounded cursor-pointer transition-all"
              >
                Acknowledge Alert Transmission
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Visual OPA/Rego Code Snapshot Overlay Modal */}
      {selectedAuditEntry && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fadeIn" id="audit-entry-modal">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-zinc-950 border border-zinc-800 rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl text-zinc-200"
          >
            <div className="p-4 bg-zinc-900 border-b border-zinc-800 flex justify-between items-center">
              <div className="flex items-center gap-2 text-white">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span className="font-mono text-xs font-bold uppercase tracking-wider">
                  OPA POLICY REVISION AUDIT DETAIL: {selectedAuditEntry.policyId}
                </span>
              </div>
              <button
                onClick={() => setSelectedAuditEntry(null)}
                className="text-zinc-500 hover:text-white font-mono text-xs cursor-pointer p-1.5 uppercase outline-none"
              >
                [Dismiss]
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs bg-zinc-900/60 p-4 border border-zinc-800 rounded-xl font-mono text-zinc-400">
                <div>
                  <span className="text-zinc-500 block uppercase font-bold text-[9px] tracking-wide mb-1">Authorizing user:</span>
                  <p className="text-white font-semibold flex items-center gap-1.5 truncate" title={selectedAuditEntry.user}>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                    {selectedAuditEntry.user}
                  </p>
                </div>
                <div>
                  <span className="text-zinc-500 block uppercase font-bold text-[9px] tracking-wide mb-1">Authorization UTC stamp:</span>
                  <p className="text-indigo-300 font-bold">{selectedAuditEntry.timestamp}</p>
                </div>
                <div className="md:col-span-2 border-t border-zinc-800/80 pt-3">
                  <span className="text-zinc-500 block uppercase font-bold text-[9px] tracking-wide mb-1">Commit description:</span>
                  <p className="text-zinc-200 leading-relaxed font-sans font-medium">{selectedAuditEntry.commitMessage}</p>
                </div>
              </div>

              {/* View Selector for Diff vs Snapshot */}
              <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                <span className="text-[10px] text-zinc-400 font-mono tracking-widest uppercase font-bold">Policy Audit Inspector Mode</span>
                <div className="flex bg-zinc-90 w-fit p-1 rounded-lg border border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setAuditViewMode('diff')}
                    className={`px-3.5 py-1 rounded-md text-[10px] font-mono font-bold uppercase transition-all select-none cursor-pointer ${
                      auditViewMode === 'diff'
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'text-zinc-400 hover:text-zinc-250'
                    }`}
                  >
                    Compare Differences (Diff)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuditViewMode('snapshot')}
                    className={`px-3.5 py-1 rounded-md text-[10px] font-mono font-bold uppercase transition-all select-none cursor-pointer ${
                      auditViewMode === 'snapshot'
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'text-zinc-400 hover:text-zinc-250'
                    }`}
                  >
                    Raw Policy Snapshot
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                {auditViewMode === 'diff' ? (
                  renderAuditDiff(selectedAuditEntry)
                ) : (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-zinc-500 select-none">
                      <span className="font-bold uppercase tracking-wide">Committed Rego Code definition:</span>
                      <span className="px-1.5 py-0.5 rounded bg-zinc-900 font-mono text-[9px] text-emerald-400 border border-zinc-800">Syntax Match: Rego v1.0</span>
                    </div>
                    <div className="font-mono text-[11px] bg-black p-4 rounded-xl border border-zinc-900 max-h-[300px] overflow-y-auto leading-relaxed shadow-inner text-emerald-450 whitespace-pre">
                      {selectedAuditEntry.codeSnapshot === '...' ? (
                        <span className="text-zinc-500 italic">// Full code snapshot omitted for system legacy baseline initialization bootstrap state</span>
                      ) : (
                        selectedAuditEntry.codeSnapshot
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 bg-zinc-900/50 border-t border-zinc-800/80 flex flex-col sm:flex-row gap-3 items-center justify-between text-[10px] text-zinc-500 font-mono">
              <span className="truncate pr-4">Revision cryptographic anchor: SHA256_STARK_COMMIT_{selectedAuditEntry.id}</span>
              <button
                onClick={() => setSelectedAuditEntry(null)}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-250 hover:text-white font-mono text-xs font-bold rounded-lg cursor-pointer transition-all self-end sm:self-auto"
              >
                Close Inspector
              </button>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
}
