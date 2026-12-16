import os

os.makedirs('src/types', exist_ok=True)
os.makedirs('src/data', exist_ok=True)
os.makedirs('src/components/layout', exist_ok=True)
os.makedirs('src/components/ui', exist_ok=True)
os.makedirs('src/pages', exist_ok=True)

with open('src/types/index.ts', 'w') as f:
    f.write("""
export type StatusType = 'NOMINAL' | 'DEGRADED' | 'CRITICAL' | 'ELEVATED' | 'BASELINE' | 'GREEN' | 'AMBER' | 'RED' | 'ACTIVE' | 'PENDING' | 'PASS' | 'COMPLETE' | 'IN REVIEW' | 'OPEN' | 'CLOSED' | 'VALIDATED';
export type PriorityType = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export interface GIENDomain {
  id: string;
  name: string;
  status: StatusType;
  lastVerified: string;
  sparkline: number[];
}

export interface RecommendedAction {
  id: string;
  priority: PriorityType;
  text: string;
  assignee: string;
}

export interface Metric {
  name: string;
  value: string | number;
  change: string | number;
  status: StatusType;
  threshold?: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}
""")

with open('src/data/mockData.ts', 'w') as f:
    f.write("""
import { GIENDomain, RecommendedAction, Metric } from '../types';

export const systemicRiskIndices: Metric[] = [
  { name: 'S_sys', value: 0.847, change: '+0.012', status: 'ELEVATED', threshold: '<= 0.750' },
  { name: 'G-SRI', value: 0.312, change: '-0.005', status: 'NOMINAL', threshold: '<= 0.500' },
  { name: 'C-SRI', value: 0.289, change: '-0.002', status: 'NOMINAL', threshold: '<= 0.400' },
  { name: 'p(doom)_kernel [2026-2035]', value: 0.0023, change: '0.0000', status: 'NOMINAL', threshold: '< 0.01' },
  { name: 'p(doom)_kernel [2035-2100+]', value: 0.0071, change: '+0.0001', status: 'NOMINAL', threshold: '< 0.01' },
  { name: 'Δ_drift', value: 0.003, change: '+0.001', status: 'DEGRADED', threshold: '0.000' },
  { name: 'Δ_OSCAL', value: -0.001, change: '-0.001', status: 'NOMINAL', threshold: '0.000' }
];

export const gienDomains: GIENDomain[] = [
  { id: '01', name: 'Constitutional Invariants', status: 'NOMINAL', lastVerified: '2026-09-02T08:55Z', sparkline: [1,2,1,1,2,1,1] },
  { id: '02', name: 'Zero-Trust Attestation', status: 'DEGRADED', lastVerified: '2026-09-02T08:42Z', sparkline: [5,6,8,7,6,5,4] },
  { id: '03', name: 'zkML Proof Pipeline', status: 'NOMINAL', lastVerified: '2026-09-02T08:59Z', sparkline: [1,1,1,2,1,1,1] },
  { id: '04', name: 'PQC Ledger Integrity', status: 'NOMINAL', lastVerified: '2026-09-02T08:59Z', sparkline: [0,0,0,0,0,0,0] },
  { id: '05', name: 'OSCAL Compliance Engine', status: 'NOMINAL', lastVerified: '2026-09-02T08:30Z', sparkline: [2,2,3,2,2,2,2] },
  { id: '06', name: 'Supervisory Digital Twin', status: 'NOMINAL', lastVerified: '2026-09-02T08:00Z', sparkline: [1,2,3,4,3,2,1] },
  { id: '07', name: 'Compute Governance Allocation', status: 'NOMINAL', lastVerified: '2026-09-02T08:59Z', sparkline: [4,4,4,4,4,4,4] },
  { id: '08', name: 'Autonomous Agent Containment', status: 'NOMINAL', lastVerified: '2026-09-02T08:59Z', sparkline: [0,0,0,0,0,0,0] },
  { id: '09', name: 'Vulnerability Remediation', status: 'DEGRADED', lastVerified: '2026-09-02T06:00Z', sparkline: [8,7,6,5,5,4,3] },
  { id: '10', name: 'Guardian Attestation Registry', status: 'NOMINAL', lastVerified: '2026-09-02T08:50Z', sparkline: [1,1,1,1,1,1,1] },
];

export const recommendedActions: RecommendedAction[] = [
  { id: 'a1', priority: 'CRITICAL', text: 'Escalate GIEN-ZTAI-02 remediation', assignee: 'G-SIFI Security Operations' },
  { id: 'a2', priority: 'HIGH', text: 'Complete RTEE attestation density gap closure before 2026-09-30T23:59Z', assignee: 'JST' },
  { id: 'a3', priority: 'HIGH', text: 'Submit OSCAL 1.1.2 assessment-results bundle to EU AI Act supervisory portal', assignee: 'Treaty Secretariat' },
  { id: 'a4', priority: 'MEDIUM', text: 'Review DRILL-047 Black-Unicorn-7 replay findings — SDT Panel 15', assignee: 'JST' },
  { id: 'a5', priority: 'MEDIUM', text: 'Confirm Infinity Pillar failover test scheduled for 2026-09-29', assignee: 'G-SIFI Board' }
];
""")
