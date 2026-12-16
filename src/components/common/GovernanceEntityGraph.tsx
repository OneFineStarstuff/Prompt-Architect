import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import {
  Network,
  Search,
  Filter,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ShieldCheck,
  Building2,
  Cpu,
  Layers,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Info,
  Maximize2
} from 'lucide-react';
import { useGovernance } from '../../contexts/GovernanceContext';

export interface GovernanceEntityNode extends d3.SimulationNodeDatum {
  id: string;
  name: string;
  shortCode: string;
  tier: 'TIER_1_MULTILATERAL' | 'TIER_2_REGULATOR' | 'TIER_3_FINANCIAL_TEE' | 'TIER_4_AUTONOMOUS';
  jurisdiction: string;
  authorityLevel: 'Constitutional / Treaty-Grade' | 'Statutory Supervisory' | 'Sovereign Clearing TEE' | 'Autonomous Algorithmic';
  primaryFramework: string;
  activeInvariants: string[];
  telemetryHealth: 'NOMINAL' | 'ELEVATED' | 'CRITICAL_WATCH';
  connectedPeersCount: number;
  description: string;
  pqcAttestationId: string;
  val: number; // size weight
}

export interface GovernanceEntityLink extends d3.SimulationLinkDatum<GovernanceEntityNode> {
  source: string | GovernanceEntityNode;
  target: string | GovernanceEntityNode;
  relationship: string;
  mandateType: 'TREATY_COMPLIANCE' | 'SUPERVISORY_OVERSIGHT' | 'HARDWARE_ATTESTATION' | 'CIRCUIT_BREAKER_INTERLOCK';
}

const ENTITY_NODES: GovernanceEntityNode[] = [
  // TIER 1: MULTILATERAL & PLANETARY COUNCILS
  {
    id: 'GIEN-COUNCIL-01',
    name: 'GIEN Planetary Supervisory Council',
    shortCode: 'GIEN-PSC',
    tier: 'TIER_1_MULTILATERAL',
    jurisdiction: 'Global / Multiversal Treaty Domain',
    authorityLevel: 'Constitutional / Treaty-Grade',
    primaryFramework: 'CFE-1.0 / Protocol SGR-028',
    activeInvariants: ['S_sys < 0.1000', 'p(doom) < 0.0200', 'Delta_OSCAL = 0'],
    telemetryHealth: 'NOMINAL',
    connectedPeersCount: 7,
    description: 'Supreme constitutional organ coordinating planetary systemic risk thresholds and multiversal AI boundary containment.',
    pqcAttestationId: 'FIPS-204-ML-DSA-87-0x991A',
    val: 28,
  },
  {
    id: 'INTERSTELLAR-ACCORD-02',
    name: 'Interstellar AI Governance Accord Directorate',
    shortCode: 'IAG-ACCORD',
    tier: 'TIER_1_MULTILATERAL',
    jurisdiction: 'Pan-Planetary Treaty Mesh',
    authorityLevel: 'Constitutional / Treaty-Grade',
    primaryFramework: 'Interstellar Accord Art. IX',
    activeInvariants: ['Delta_drift < 0.0350', 'Gamma_coupling < 0.050'],
    telemetryHealth: 'NOMINAL',
    connectedPeersCount: 5,
    description: 'Autonomous treaty verification node for planetary compute limits, energy quotas, and existential risk fences.',
    pqcAttestationId: 'FIPS-204-ML-DSA-87-0x882C',
    val: 24,
  },

  // TIER 2: GLOBAL & REGIONAL REGULATORY AUTHORITIES
  {
    id: 'REG-EU-AI-OFFICE',
    name: 'European AI Office (DG-CONNECT)',
    shortCode: 'EU-AIO',
    tier: 'TIER_2_REGULATOR',
    jurisdiction: 'European Union (Brussels)',
    authorityLevel: 'Statutory Supervisory',
    primaryFramework: 'EU AI Act (2024/1689)',
    activeInvariants: ['Art 5 Prohibition Check', 'Art 51 GPAI Systemic Risk', 'Art 14 Human Agency'],
    telemetryHealth: 'NOMINAL',
    connectedPeersCount: 4,
    description: 'Enforces general-purpose AI transparency, red-teaming attestations, and systemic containment rules across EU member states.',
    pqcAttestationId: 'FIPS-204-ML-DSA-87-0x773D',
    val: 20,
  },
  {
    id: 'REG-US-FED-OCC',
    name: 'Federal Reserve Board & OCC AI Oversight Joint Council',
    shortCode: 'US-FED-OCC',
    tier: 'TIER_2_REGULATOR',
    jurisdiction: 'United States (Washington D.C.)',
    authorityLevel: 'Statutory Supervisory',
    primaryFramework: 'Fed SR 11-7 / SR 26-2 / NIST AI 600-1',
    activeInvariants: ['Model Risk Management Validation', 'CCR-I Counterparty Ceiling', 'Soundness Attestation'],
    telemetryHealth: 'NOMINAL',
    connectedPeersCount: 5,
    description: 'Regulates banking and capital market foundation model deployments, algorithmic systemic liquidity, and automated clearing safety.',
    pqcAttestationId: 'FIPS-204-ML-DSA-87-0x664E',
    val: 20,
  },
  {
    id: 'REG-UK-BOE-FCA',
    name: 'Bank of England PRA & FCA Supervised Directorate',
    shortCode: 'UK-BOE-FCA',
    tier: 'TIER_2_REGULATOR',
    jurisdiction: 'United Kingdom (London)',
    authorityLevel: 'Statutory Supervisory',
    primaryFramework: 'FCA SMCR / CP 23/30 AI / Consumer Duty',
    activeInvariants: ['Senior Managers Algorithmic Liability', 'Systemic Outage Circuit-Breakers'],
    telemetryHealth: 'NOMINAL',
    connectedPeersCount: 4,
    description: 'Supervises critical third-party algorithmic financial infrastructure and operational resilience under SS1/21.',
    pqcAttestationId: 'FIPS-204-ML-DSA-87-0x555F',
    val: 18,
  },
  {
    id: 'REG-MAS-HKMA',
    name: 'MAS & HKMA Pan-Asian AI Governance College',
    shortCode: 'MAS-HKMA',
    tier: 'TIER_2_REGULATOR',
    jurisdiction: 'Singapore & Hong Kong SAR',
    authorityLevel: 'Statutory Supervisory',
    primaryFramework: 'MAS FEAT Principles / HKMA AI² Framework',
    activeInvariants: ['Fairness Metric > 0.85', 'Traceability Verification', 'Cross-Border Sandbox Auth'],
    telemetryHealth: 'NOMINAL',
    connectedPeersCount: 4,
    description: 'Oversees algorithmic fairness, credit underwriting model integrity, and cross-border API data flows across APAC.',
    pqcAttestationId: 'FIPS-204-ML-DSA-87-0x446A',
    val: 18,
  },
  {
    id: 'REG-SEC-WORM',
    name: 'US Securities and Exchange Commission (Division of Trading)',
    shortCode: 'SEC-WORM',
    tier: 'TIER_2_REGULATOR',
    jurisdiction: 'United States (Washington D.C.)',
    authorityLevel: 'Statutory Supervisory',
    primaryFramework: 'SEC Rule 17a-4 / WORM Retention',
    activeInvariants: ['10-Yr Immutable Write-Once Record', 'Merkle Root Integrity', 'FIPS 204 PQC Seal'],
    telemetryHealth: 'NOMINAL',
    connectedPeersCount: 4,
    description: 'Validates immutable broker-dealer prompt modifications, algorithmic dispatch logs, and non-erasable ledger storage.',
    pqcAttestationId: 'FIPS-204-ML-DSA-87-0x337B',
    val: 18,
  },

  // TIER 3: FINANCIAL G-SIFI NODES & CONFIDENTIAL TEE COMPUTATION
  {
    id: 'TEE-FRANKFURT-01',
    name: 'Frankfurt Euro-Clearing Confidential TEE Cluster',
    shortCode: 'TEE-FRA-01',
    tier: 'TIER_3_FINANCIAL_TEE',
    jurisdiction: 'Frankfurt / EU Sovereign Cloud',
    authorityLevel: 'Sovereign Clearing TEE',
    primaryFramework: 'DORA Article 30 / ISO/IEC 42001',
    activeInvariants: ['Intel SGX / AMD SEV Attestation', 'Memory Latency < 45ms', 'Zero Plaintext Exfiltration'],
    telemetryHealth: 'NOMINAL',
    connectedPeersCount: 4,
    description: 'Hardware-isolated enclave hosting real-time pan-European settlement models and algorithmic collateral engines.',
    pqcAttestationId: 'FIPS-204-ML-DSA-87-0x228C',
    val: 16,
  },
  {
    id: 'TEE-ZURICH-02',
    name: 'Zurich Private Wealth & Stability Enclave',
    shortCode: 'TEE-ZRH-02',
    tier: 'TIER_3_FINANCIAL_TEE',
    jurisdiction: 'Zurich / Swiss Jurisdiction',
    authorityLevel: 'Sovereign Clearing TEE',
    primaryFramework: 'FINMA Circ. 23/1 / Basel IV Pillar 3',
    activeInvariants: ['S_sys < 0.0800', 'Confidential Multi-Party Enclave', 'GDPR Art 22 Auto-Audit'],
    telemetryHealth: 'NOMINAL',
    connectedPeersCount: 3,
    description: 'Confidential federated enclave executing risk aggregation across cross-border private banking nodes.',
    pqcAttestationId: 'FIPS-204-ML-DSA-87-0x119D',
    val: 15,
  },
  {
    id: 'TEE-NY-CLEARING-03',
    name: 'New York G-SIFI Real-Time Clearing Hub',
    shortCode: 'TEE-NYC-03',
    tier: 'TIER_3_FINANCIAL_TEE',
    jurisdiction: 'New York (Metro Enclave)',
    authorityLevel: 'Sovereign Clearing TEE',
    primaryFramework: 'Basel III/IV / SEC Rule 17a-4',
    activeInvariants: ['Throughput > 1.2M txn/sec', 'Latency jitter < 2ms', 'Real-Time Merkle Proofs'],
    telemetryHealth: 'ELEVATED',
    connectedPeersCount: 4,
    description: 'Processes Tier-1 interbank liquidity flows under supervisory scrutiny with automated micro-circuit breakers.',
    pqcAttestationId: 'FIPS-204-ML-DSA-87-0x00AE',
    val: 17,
  },
  {
    id: 'TEE-TOKYO-04',
    name: 'Tokyo Quantum AI Settlement Enclave',
    shortCode: 'TEE-TYO-04',
    tier: 'TIER_3_FINANCIAL_TEE',
    jurisdiction: 'Tokyo / JP Cloud Mesh',
    authorityLevel: 'Sovereign Clearing TEE',
    primaryFramework: 'JFSA AI Guidance / ISO/IEC 42001',
    activeInvariants: ['Post-Quantum Kyber-1024 Handshake', 'CGR-I Cross-Border Drift < 0.02'],
    telemetryHealth: 'NOMINAL',
    connectedPeersCount: 3,
    description: 'Autonomous FX hedging and quantum-resistant settlement cluster operating under JFSA supervised regime.',
    pqcAttestationId: 'FIPS-204-ML-DSA-87-0xFFBF',
    val: 15,
  },

  // TIER 4: AUTONOMOUS RUNTIME GOVERNANCE & CONTAINMENT STACKS
  {
    id: 'STACK-SENTINEL-GUARD',
    name: 'Sentinel Guard v2.4 Runtime Orchestrator',
    shortCode: 'SENTINEL-v24',
    tier: 'TIER_4_AUTONOMOUS',
    jurisdiction: 'Embedded Mesh Core',
    authorityLevel: 'Autonomous Algorithmic',
    primaryFramework: 'OPA-Rego Engine / Protocol SGR-028',
    activeInvariants: ['Zero-Bypass Policy Enforcement', 'Automated Kill-Switch Latency < 10ms'],
    telemetryHealth: 'NOMINAL',
    connectedPeersCount: 5,
    description: 'Stateless declarative policy evaluator enforcing high-frequency admission control and telemetry tripwires.',
    pqcAttestationId: 'FIPS-204-ML-DSA-87-0xEECA',
    val: 14,
  },
  {
    id: 'STACK-CIRCUIT-BREAKER',
    name: 'Multiversal Hardware Interlock & Emergency Stop',
    shortCode: 'INTERLOCK-STOP',
    tier: 'TIER_4_AUTONOMOUS',
    jurisdiction: 'Hardware Interlock Layer',
    authorityLevel: 'Autonomous Algorithmic',
    primaryFramework: 'CFE-1.0 §9 / Hardware TEE Failsafe',
    activeInvariants: ['Physical Power Interlock Relay', 'Zero-Software Override Protocol'],
    telemetryHealth: 'NOMINAL',
    connectedPeersCount: 4,
    description: 'Hardened electro-optical relay capable of severing high-frequency compute clusters when S_sys breaches critical limit.',
    pqcAttestationId: 'FIPS-204-ML-DSA-87-0xDDDB',
    val: 16,
  },
  {
    id: 'STACK-STAR-ROUTER',
    name: 'StaR-MoE Dynamic Routing & Fairness Gate',
    shortCode: 'STAR-MOE-GATE',
    tier: 'TIER_4_AUTONOMOUS',
    jurisdiction: 'Inference Fabric Routing',
    authorityLevel: 'Autonomous Algorithmic',
    primaryFramework: 'NIST AI RMF (MEASURE 2.6)',
    activeInvariants: ['Demographic Parity > 0.88', 'Embedding Drift Delta < 0.040'],
    telemetryHealth: 'NOMINAL',
    connectedPeersCount: 3,
    description: 'Inspects real-time prompt tokens, persona compliance embeddings, and dispatches requests to audited LLM backends.',
    pqcAttestationId: 'FIPS-204-ML-DSA-87-0xCCEC',
    val: 13,
  },
  {
    id: 'STACK-WORM-STORAGE',
    name: 'SEC 17a-4 WORM Cryptographic Storage Engine',
    shortCode: 'WORM-ENGINE',
    tier: 'TIER_4_AUTONOMOUS',
    jurisdiction: 'Storage Subsystem (Distributed)',
    authorityLevel: 'Autonomous Algorithmic',
    primaryFramework: 'SEC 17a-4 / FINRA Rule 4511',
    activeInvariants: ['Write-Once Read-Many Guarantee', 'NIST FIPS 204 Signature Verify'],
    telemetryHealth: 'NOMINAL',
    connectedPeersCount: 3,
    description: 'Continuous tamper-evident Merkle hash tree generator sealing every prompt commit and telemetry metric snapshot.',
    pqcAttestationId: 'FIPS-204-ML-DSA-87-0xBBFD',
    val: 13,
  }
];

const ENTITY_LINKS: GovernanceEntityLink[] = [
  // Tier 1 to Tier 2
  { source: 'GIEN-COUNCIL-01', target: 'INTERSTELLAR-ACCORD-02', relationship: 'Constitutional Ratification', mandateType: 'TREATY_COMPLIANCE' },
  { source: 'GIEN-COUNCIL-01', target: 'REG-EU-AI-OFFICE', relationship: 'Supervisory Directive Delegated', mandateType: 'SUPERVISORY_OVERSIGHT' },
  { source: 'GIEN-COUNCIL-01', target: 'REG-US-FED-OCC', relationship: 'Macroprudential Mandate Sync', mandateType: 'SUPERVISORY_OVERSIGHT' },
  { source: 'GIEN-COUNCIL-01', target: 'REG-UK-BOE-FCA', relationship: 'Cross-Jurisdictional College', mandateType: 'SUPERVISORY_OVERSIGHT' },
  { source: 'GIEN-COUNCIL-01', target: 'REG-MAS-HKMA', relationship: 'APAC Supervisory Accord', mandateType: 'SUPERVISORY_OVERSIGHT' },
  { source: 'GIEN-COUNCIL-01', target: 'REG-SEC-WORM', relationship: 'Statutory Retention Mandate', mandateType: 'SUPERVISORY_OVERSIGHT' },

  // Tier 2 Regulators to Tier 3 TEEs
  { source: 'REG-EU-AI-OFFICE', target: 'TEE-FRANKFURT-01', relationship: 'DORA Art. 30 Attestation', mandateType: 'HARDWARE_ATTESTATION' },
  { source: 'REG-US-FED-OCC', target: 'TEE-NY-CLEARING-03', relationship: 'Fed SR 11-7 Real-Time Audit', mandateType: 'SUPERVISORY_OVERSIGHT' },
  { source: 'REG-UK-BOE-FCA', target: 'TEE-FRANKFURT-01', relationship: 'Operational Resilience Link', mandateType: 'SUPERVISORY_OVERSIGHT' },
  { source: 'REG-UK-BOE-FCA', target: 'TEE-ZURICH-02', relationship: 'Bilateral Financial Conduit', mandateType: 'SUPERVISORY_OVERSIGHT' },
  { source: 'REG-MAS-HKMA', target: 'TEE-TOKYO-04', relationship: 'Cross-Border Clearing Gateway', mandateType: 'SUPERVISORY_OVERSIGHT' },
  { source: 'REG-SEC-WORM', target: 'STACK-WORM-STORAGE', relationship: '10-Yr Legal Hold Supervision', mandateType: 'TREATY_COMPLIANCE' },

  // Tier 3 TEEs to Autonomous Tier 4 Stacks
  { source: 'TEE-FRANKFURT-01', target: 'STACK-SENTINEL-GUARD', relationship: 'Policy Admission Hook', mandateType: 'HARDWARE_ATTESTATION' },
  { source: 'TEE-NY-CLEARING-03', target: 'STACK-CIRCUIT-BREAKER', relationship: 'Hardware Emergency Killswitch', mandateType: 'CIRCUIT_BREAKER_INTERLOCK' },
  { source: 'TEE-NY-CLEARING-03', target: 'STACK-WORM-STORAGE', relationship: 'Continuous Ledger Ingestion', mandateType: 'TREATY_COMPLIANCE' },
  { source: 'TEE-ZURICH-02', target: 'STACK-SENTINEL-GUARD', relationship: 'Policy Enforcement Protocol', mandateType: 'HARDWARE_ATTESTATION' },
  { source: 'TEE-TOKYO-04', target: 'STACK-STAR-ROUTER', relationship: 'Low-Latency Prompt Dispatch', mandateType: 'HARDWARE_ATTESTATION' },

  // Tier 4 Stacks Interconnections
  { source: 'STACK-SENTINEL-GUARD', target: 'STACK-CIRCUIT-BREAKER', relationship: 'Telemetry Breach Signal', mandateType: 'CIRCUIT_BREAKER_INTERLOCK' },
  { source: 'STACK-STAR-ROUTER', target: 'STACK-SENTINEL-GUARD', relationship: 'Pre-Flight Token Interception', mandateType: 'SUPERVISORY_OVERSIGHT' },
  { source: 'STACK-SENTINEL-GUARD', target: 'STACK-WORM-STORAGE', relationship: 'Attestation Snapshot Logging', mandateType: 'TREATY_COMPLIANCE' },
  { source: 'INTERSTELLAR-ACCORD-02', target: 'STACK-CIRCUIT-BREAKER', relationship: 'Constitutional Failsafe Interlock', mandateType: 'CIRCUIT_BREAKER_INTERLOCK' }
];

export const GovernanceEntityGraph: React.FC = () => {
  const { liveRiskIndices, role } = useGovernance();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [selectedNode, setSelectedNode] = useState<GovernanceEntityNode | null>(ENTITY_NODES[0]);
  const [tierFilter, setTierFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [transformState, setTransformState] = useState<{ k: number; x: number; y: number }>({ k: 1, x: 0, y: 0 });

  // Filtered nodes
  const filteredNodes = useMemo(() => {
    return ENTITY_NODES.filter((node) => {
      if (tierFilter !== 'ALL' && node.tier !== tierFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          node.name.toLowerCase().includes(q) ||
          node.shortCode.toLowerCase().includes(q) ||
          node.jurisdiction.toLowerCase().includes(q) ||
          node.primaryFramework.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [tierFilter, searchQuery]);

  const activeNodeIds = useMemo(() => new Set(filteredNodes.map((n) => n.id)), [filteredNodes]);

  const filteredLinks = useMemo(() => {
    return ENTITY_LINKS.filter((l) => {
      const srcId = typeof l.source === 'string' ? l.source : (l.source as any).id;
      const tgtId = typeof l.target === 'string' ? l.target : (l.target as any).id;
      return activeNodeIds.has(srcId) && activeNodeIds.has(tgtId);
    });
  }, [activeNodeIds]);

  // Color mappings per tier
  const tierColorMap: Record<string, { fill: string; stroke: string; badge: string; text: string }> = {
    TIER_1_MULTILATERAL: {
      fill: '#6366f1', // Indigo
      stroke: '#818cf8',
      badge: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
      text: 'Multilateral & Treaty Council'
    },
    TIER_2_REGULATOR: {
      fill: '#06b6d4', // Cyan
      stroke: '#22d3ee',
      badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
      text: 'Supervisory Regulatory Body'
    },
    TIER_3_FINANCIAL_TEE: {
      fill: '#10b981', // Emerald
      stroke: '#34d399',
      badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      text: 'Sovereign Clearing TEE Cluster'
    },
    TIER_4_AUTONOMOUS: {
      fill: '#f59e0b', // Amber
      stroke: '#fbbf24',
      badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      text: 'Autonomous Guard & Interlock'
    }
  };

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 860;
    const height = 540;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    // Defs for glowing filters and arrow markers
    const defs = svg.append('defs');

    // Arrow marker
    defs.append('marker')
      .attr('id', 'entity-arrow')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 22)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', '#4b5563');

    // Glow filter
    const filter = defs.append('filter')
      .attr('id', 'glow')
      .attr('x', '-50%')
      .attr('y', '-50%')
      .attr('width', '200%')
      .attr('height', '200%');
    filter.append('feGaussianBlur').attr('stdDeviation', '4').attr('result', 'coloredBlur');
    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    const mainGroup = svg.append('g').attr('class', 'main-canvas');

    // Zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 3])
      .on('zoom', (event) => {
        mainGroup.attr('transform', event.transform);
        setTransformState({ k: event.transform.k, x: event.transform.x, y: event.transform.y });
      });

    svg.call(zoom);

    // Deep copy data for D3 mutation
    const nodesData: GovernanceEntityNode[] = filteredNodes.map((d) => ({ ...d }));
    const linksData: GovernanceEntityLink[] = filteredLinks.map((d) => ({
      ...d,
      source: typeof d.source === 'string' ? d.source : (d.source as any).id,
      target: typeof d.target === 'string' ? d.target : (d.target as any).id
    }));

    // Simulation
    const simulation = d3.forceSimulation<GovernanceEntityNode>(nodesData)
      .force('link', d3.forceLink<GovernanceEntityNode, GovernanceEntityLink>(linksData)
        .id((d) => d.id)
        .distance((d) => (d.mandateType === 'TREATY_COMPLIANCE' ? 120 : 90))
        .strength(0.6))
      .force('charge', d3.forceManyBody().strength(-350))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collide', d3.forceCollide().radius((d) => (d as any).val + 24));

    // Links render
    const linkGroup = mainGroup.append('g').attr('class', 'links');
    const link = linkGroup.selectAll('line')
      .data(linksData)
      .enter()
      .append('line')
      .attr('stroke', (d) => {
        if (d.mandateType === 'CIRCUIT_BREAKER_INTERLOCK') return '#ef4444';
        if (d.mandateType === 'TREATY_COMPLIANCE') return '#818cf8';
        if (d.mandateType === 'HARDWARE_ATTESTATION') return '#10b981';
        return '#4b5563';
      })
      .attr('stroke-width', (d) => (d.mandateType === 'CIRCUIT_BREAKER_INTERLOCK' ? 2.5 : 1.5))
      .attr('stroke-dasharray', (d) => (d.mandateType === 'CIRCUIT_BREAKER_INTERLOCK' ? '4 3' : 'none'))
      .attr('opacity', 0.65)
      .attr('marker-end', 'url(#entity-arrow)');

    // Nodes render
    const nodeGroup = mainGroup.append('g').attr('class', 'nodes');
    const node = nodeGroup.selectAll<SVGGElement, GovernanceEntityNode>('g')
      .data(nodesData)
      .enter()
      .append('g')
      .attr('class', 'node-item cursor-pointer')
      .call(
        d3.drag<SVGGElement, GovernanceEntityNode>()
          .on('start', (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on('drag', (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on('end', (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          })
      )
      .on('click', (_event, d) => {
        setSelectedNode(d);
      });

    // Outer pulsating halo for Tier 1 or critical nodes
    node.filter((d) => d.tier === 'TIER_1_MULTILATERAL' || d.telemetryHealth === 'ELEVATED')
      .append('circle')
      .attr('r', (d) => d.val + 8)
      .attr('fill', 'none')
      .attr('stroke', (d) => tierColorMap[d.tier]?.stroke || '#6366f1')
      .attr('stroke-width', 1.5)
      .attr('opacity', 0.4)
      .attr('stroke-dasharray', '3 3');

    // Main Circle
    node.append('circle')
      .attr('r', (d) => d.val)
      .attr('fill', (d) => tierColorMap[d.tier]?.fill || '#3b82f6')
      .attr('stroke', (d) => (selectedNode?.id === d.id ? '#ffffff' : tierColorMap[d.tier]?.stroke || '#60a5fa'))
      .attr('stroke-width', (d) => (selectedNode?.id === d.id ? 3 : 1.5))
      .attr('filter', (d) => (selectedNode?.id === d.id ? 'url(#glow)' : 'none'))
      .attr('class', 'transition-all duration-200');

    // Inner icon symbol or text
    node.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '.35em')
      .attr('font-size', (d) => (d.val > 20 ? '11px' : '9px'))
      .attr('font-family', 'ui-monospace, monospace')
      .attr('font-weight', '700')
      .attr('fill', '#ffffff')
      .text((d) => d.shortCode.split('-')[0]);

    // Bottom Node Label
    node.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', (d) => d.val + 14)
      .attr('font-size', '10px')
      .attr('font-family', 'sans-serif')
      .attr('font-weight', '500')
      .attr('fill', '#d1d5db')
      .text((d) => d.shortCode);

    // Simulation Tick
    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      node.attr('transform', (d) => `translate(${d.x},${d.y})`);
    });

    return () => {
      simulation.stop();
    };
  }, [filteredNodes, filteredLinks, selectedNode?.id]);

  const handleResetZoom = () => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.transition().duration(400).call(
      d3.zoom<SVGSVGElement, unknown>().transform as any,
      d3.zoomIdentity
    );
  };

  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900/90 shadow-2xl overflow-hidden">
      {/* Header Bar */}
      <div className="p-4 bg-gray-900 border-b border-gray-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <Network className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-gray-100 font-mono tracking-wide">
                GIEN Governance Entity & Supervisory Topology Graph
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-950/80 text-indigo-300 border border-indigo-800">
                D3.js Force Hierarchy
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Interactive structural mapping of multilateral councils, statutory regulators, sovereign TEEs, and autonomous containment interlocks.
            </p>
          </div>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-1.5 bg-gray-950 border border-gray-800 rounded-lg p-1">
          <button
            onClick={handleResetZoom}
            className="p-1.5 text-gray-400 hover:text-gray-100 hover:bg-gray-800 rounded transition-colors"
            title="Reset Zoom & Pan"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <div className="h-4 w-px bg-gray-800" />
          <span className="text-[10px] font-mono text-gray-400 px-1">
            Zoom: {(transformState.k * 100).toFixed(0)}%
          </span>
        </div>
      </div>

      {/* Control Filter Toolbar */}
      <div className="px-4 py-3 bg-gray-950/60 border-b border-gray-800/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono text-gray-400 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-gray-500" />
            Tier Filter:
          </span>
          {[
            { id: 'ALL', label: 'All Tiers (15 Entities)' },
            { id: 'TIER_1_MULTILATERAL', label: 'Tier 1: Multilateral Councils' },
            { id: 'TIER_2_REGULATOR', label: 'Tier 2: Global Regulators' },
            { id: 'TIER_3_FINANCIAL_TEE', label: 'Tier 3: Sovereign TEEs' },
            { id: 'TIER_4_AUTONOMOUS', label: 'Tier 4: Autonomous Stacks' }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTierFilter(t.id)}
              className={`px-2.5 py-1 rounded text-xs font-mono transition-all border ${
                tierFilter === t.id
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                  : 'bg-gray-900 text-gray-400 border-gray-800 hover:bg-gray-800 hover:text-gray-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-gray-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search entity, code, or law..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-gray-900 border border-gray-800 rounded-lg pl-8 pr-3 py-1 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-indigo-500 font-mono"
          />
        </div>
      </div>

      {/* Visual Workspace: Left SVG Canvas, Right Inspection Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
        {/* D3 Canvas Container */}
        <div ref={containerRef} className="lg:col-span-8 relative bg-gray-950/80 border-r border-gray-800/80 flex items-center justify-center overflow-hidden">
          <svg
            ref={svgRef}
            viewBox="0 0 860 540"
            className="w-full h-[540px] select-none"
          />

          {/* Canvas Legend */}
          <div className="absolute bottom-3 left-3 bg-gray-900/90 backdrop-blur-md border border-gray-800 p-2.5 rounded-lg space-y-1.5 text-[10px] font-mono">
            <span className="text-gray-400 block font-semibold mb-1">Topology Legend</span>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block" />
              <span className="text-gray-300">Tier 1: Multilateral Treaty Councils</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 inline-block" />
              <span className="text-gray-300">Tier 2: Statutory Global Regulators</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
              <span className="text-gray-300">Tier 3: Sovereign Confidential TEE Nodes</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
              <span className="text-gray-300">Tier 4: Autonomous Containment & Interlock</span>
            </div>
            <div className="flex items-center gap-2 pt-1 border-t border-gray-800">
              <span className="w-4 h-0.5 bg-red-500 inline-block" />
              <span className="text-red-400 font-bold">Red Dashed: Hardware Failsafe Interlock</span>
            </div>
          </div>
        </div>

        {/* Right Entity Details Inspection Card */}
        <div className="lg:col-span-4 p-5 bg-gray-900/95 flex flex-col justify-between overflow-y-auto">
          {selectedNode ? (
            <div className="space-y-4">
              {/* Header */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono border font-semibold ${tierColorMap[selectedNode.tier]?.badge}`}>
                    {tierColorMap[selectedNode.tier]?.text}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-800">
                    Status: {selectedNode.telemetryHealth}
                  </span>
                </div>
                <h3 className="text-base font-bold text-gray-100 font-mono">
                  {selectedNode.name}
                </h3>
                <span className="text-xs font-mono text-indigo-400 font-bold">
                  {selectedNode.shortCode} · {selectedNode.jurisdiction}
                </span>
              </div>

              {/* Description */}
              <p className="text-xs text-gray-300 leading-relaxed bg-gray-950/70 p-3 rounded-lg border border-gray-800/80">
                {selectedNode.description}
              </p>

              {/* Attributes Grid */}
              <div className="space-y-2 text-xs font-mono">
                <div className="p-2.5 rounded bg-gray-950/50 border border-gray-800 flex justify-between items-center">
                  <span className="text-gray-400">Authority Level:</span>
                  <span className="text-gray-200 font-semibold">{selectedNode.authorityLevel}</span>
                </div>
                <div className="p-2.5 rounded bg-gray-950/50 border border-gray-800 flex justify-between items-center">
                  <span className="text-gray-400">Primary Legal Mandate:</span>
                  <span className="text-cyan-300 font-semibold">{selectedNode.primaryFramework}</span>
                </div>
                <div className="p-2.5 rounded bg-gray-950/50 border border-gray-800 flex justify-between items-center">
                  <span className="text-gray-400">PQC Attestation Hash:</span>
                  <span className="text-emerald-400 text-[11px] truncate max-w-[170px]" title={selectedNode.pqcAttestationId}>
                    {selectedNode.pqcAttestationId}
                  </span>
                </div>
              </div>

              {/* Active Governance Invariants */}
              <div>
                <span className="text-[11px] font-mono font-bold text-gray-400 uppercase tracking-wider block mb-1.5">
                  Active Constitutional Invariants ({selectedNode.activeInvariants.length})
                </span>
                <div className="space-y-1.5">
                  {selectedNode.activeInvariants.map((inv, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 p-2 rounded bg-indigo-950/30 border border-indigo-800/40 text-indigo-200 text-xs font-mono"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span>{inv}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Connected Peers Summary */}
              <div className="pt-2 border-t border-gray-800">
                <span className="text-[11px] font-mono text-gray-400 block mb-1">
                  Active Real-Time Topology Links: {selectedNode.connectedPeersCount} peers
                </span>
                <p className="text-[11px] text-gray-400">
                  Continuous telemetry heartbeat verified via quantum-resistant mutual TLS (mTLS) with live S_sys cross-link monitoring.
                </p>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-500">
              <Network className="w-10 h-10 mb-2 opacity-50" />
              <p className="text-xs font-mono">Select any node in the topology graph to inspect regulatory mandates, invariants, and attestation proofs.</p>
            </div>
          )}

          {/* Bottom Footer Action */}
          <div className="pt-4 mt-4 border-t border-gray-800/80 flex items-center justify-between text-xs font-mono text-gray-400">
            <span>Mesh Node: {selectedNode?.id || 'N/A'}</span>
            <span className="text-emerald-400 flex items-center gap-1 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" /> FIPS 204 Validated
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
