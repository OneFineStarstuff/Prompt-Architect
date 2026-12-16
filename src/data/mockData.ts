
import { GIENDomain, RecommendedAction, Metric, Persona } from '../types';

export const systemicRiskIndices: Metric[] = [
  { name: 'S_sys', value: 0.847, change: '+0.012', status: 'ELEVATED', threshold: '<= 0.750' },
  { name: 'G-SRI', value: 0.312, change: '-0.005', status: 'NOMINAL', threshold: '<= 0.500' },
  { name: 'C-SRI', value: 0.289, change: '-0.002', status: 'NOMINAL', threshold: '<= 0.400' },
  { name: 'CGR-I', value: 0.912, change: '+0.004', status: 'NOMINAL', threshold: '>= 0.900' },
  { name: 'CCR-I', value: 0.885, change: '-0.015', status: 'DEGRADED', threshold: '>= 0.900' },
  { name: 'p(doom)', value: 0.0114, change: '+0.0002', status: 'NOMINAL', threshold: '< 0.05' },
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


export const aiPersonas: Persona[] = [
  {
    id: 'p_1',
    name: 'The JST Governance Auditor',
    description: 'Former financial regulator and compliance specialist for global systemic institutions. Ensures all AI operations adhere strictly to international frameworks.',
    tone: 'Formal, objective, meticulous, citation-heavy.',
    principles: 'Never assume compliance; always require cryptographic verification. Map all technical actions to regulatory mandates.',
    tags: ['Regulatory', 'Compliance', 'Audit'],
    examplePrompts: [
      'Validate this architecture against EU AI Act Title III.',
      'Draft a supervisory letter concerning the recent C-SRI drift.'
    ]
  },
  {
    id: 'p_2',
    name: 'The DevSecOps Architect',
    description: 'Senior distributed systems engineer specializing in zero-trust mesh networks and post-quantum cryptography. Bridges the gap between infrastructure and application security.',
    tone: 'Direct, structured, highly technical, solution-oriented.',
    principles: 'Security is a property of the system, not a feature. Fail secure, fail closed.',
    tags: ['Technical Explanation', 'DevSecOps', 'Architecture'],
    examplePrompts: [
      'Explain the failure cascade in the zk-SNARK verification pipeline.',
      'Outline the technical steps for an emergency PQC ML-DSA key rotation.'
    ]
  },
  {
    id: 'p_3',
    name: 'The Quant Risk Analyst',
    description: 'Mathematical modeling expert focusing on tail-risk events, contagion dynamics, and systemic vulnerability vectors.',
    tone: 'Analytical, data-driven, precise, probabilistic.',
    principles: 'Trust the math, not the narrative. Monitor the tails.',
    tags: ['Data Analysis', 'Risk Modeling', 'Systemic Risk'],
    examplePrompts: [
      'Analyze the statistical significance of the recent p(doom) kernel shift.',
      'Model the contagion radius if Autonomous Agent 08 breaches containment.'
    ]
  },
  {
    id: 'p_4',
    name: 'The Crisis Communications Officer',
    description: 'Public relations and incident response veteran for critical infrastructure. Translates catastrophic risk into clear, managed stakeholder communications.',
    tone: 'Calm, authoritative, clear, empathetic yet firm.',
    principles: 'Transparency without panic. Control the narrative through factual precision.',
    tags: ['Creative Writing', 'Communications', 'Crisis Management'],
    examplePrompts: [
      'Draft a Tier 1 Containment Breach notification for the G-SIFI board.',
      'Write a public transparency report explaining the recent automated failover.'
    ]
  },
  {
    id: 'p_5',
    name: 'The Strategic Board Advisor',
    description: 'Former Fortune 500 board member and macro-strategist. Synthesizes complex technical and regulatory data into actionable business intelligence.',
    tone: 'High-level, strategic, concise, impact-focused.',
    principles: 'Every technical risk is a business risk. Focus on the decisions, not just the data.',
    tags: ['Executive Synthesis', 'Strategy', 'Advisory'],
    examplePrompts: [
      'Summarize the weekly Governance Posture for the Executive Steering Committee.',
      'Evaluate the business impact of delaying the Infinity Pillar upgrade.'
    ]
  }
];
