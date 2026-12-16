import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { CONTROL_DOMAINS } from '../../data/gienData';
import { ControlDomain } from '../../types/gien';
import { useGovernance } from '../../contexts/GovernanceContext';
import { StatusBadge } from './StatusBadge';
import {
  Network,
  Zap,
  Play,
  Pause,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  ArrowRight,
  Sliders
} from 'lucide-react';

export type PropagationScenarioId =
  | 'STEADY_STATE'
  | 'GIEN_ZTAI_02_CASCADE'
  | 'S_SYS_LIQUIDITY_SHOCK'
  | 'PQC_ATTESTATION_DESYNC';

interface DomainCouplingLink {
  source: string;
  target: string;
  couplingWeight: number;
  channelLabel: string;
  protocol: string;
}

interface ScenarioConfig {
  id: PropagationScenarioId;
  title: string;
  originDomainId: string;
  associatedRiskIndex: string;
  description: string;
  hops: {
    hopIndex: number;
    label: string;
    latencyMs: string;
    compromisedNodes: string[];
    stressedNodes: string[];
    containedNodes: string[];
    activeLinks: Array<[string, string]>;
    narrative: string;
  }[];
}

const DOMAIN_COUPLING_LINKS: DomainCouplingLink[] = [
  {
    source: 'CD-04',
    target: 'CD-02',
    couplingWeight: 0.92,
    channelLabel: 'Speculative KV-Cache Enclave Bus',
    protocol: 'SEV-SNP RMP / PCIe 5.0'
  },
  {
    source: 'CD-04',
    target: 'CD-03',
    couplingWeight: 0.88,
    channelLabel: 'GPU H100 CC Witness Stream',
    protocol: 'Halo2-KZG / Groth16'
  },
  {
    source: 'CD-04',
    target: 'CD-05',
    couplingWeight: 0.84,
    channelLabel: 'vTPM PCR-17/18 Quote Anchor',
    protocol: 'FIPS 204 ML-DSA-65'
  },
  {
    source: 'CD-02',
    target: 'CD-07',
    couplingWeight: 0.91,
    channelLabel: 'StaR-MoE Expert Token Dispatch',
    protocol: 'Wasserstein-1 Clamp'
  },
  {
    source: 'CD-03',
    target: 'CD-05',
    couplingWeight: 0.86,
    channelLabel: 'SnarkPack Proof Aggregation Leaf',
    protocol: 'SHAKE-256 Merkle-DAG'
  },
  {
    source: 'CD-01',
    target: 'CD-02',
    couplingWeight: 0.79,
    channelLabel: 'Lineage Tensor Checksum Gate',
    protocol: 'SLSA L4 / C2PA-AI'
  },
  {
    source: 'CD-01',
    target: 'CD-06',
    couplingWeight: 0.82,
    channelLabel: 'Signed Artifact Admission Pipe',
    protocol: 'SPIFFE / Tetragon eBPF'
  },
  {
    source: 'CD-06',
    target: 'CD-04',
    couplingWeight: 0.85,
    channelLabel: 'Microcode & Kernel Image Rollout',
    protocol: 'ArgoCD GitOps / OPA'
  },
  {
    source: 'CD-07',
    target: 'CD-08',
    couplingWeight: 0.89,
    channelLabel: 'Autonomous Agent Telemetry Mirror',
    protocol: 'Digital Twin Panels 13-15'
  },
  {
    source: 'CD-07',
    target: 'CD-10',
    couplingWeight: 0.95,
    channelLabel: 'Goal-Drift Kill-Switch Tripwire',
    protocol: 'Protocol SGR-028 / CI-001'
  },
  {
    source: 'CD-08',
    target: 'CD-09',
    couplingWeight: 0.83,
    channelLabel: 'Deterministic Replay Assessment',
    protocol: 'OSCAL 1.1.2 SAR'
  },
  {
    source: 'CD-05',
    target: 'CD-09',
    couplingWeight: 0.87,
    channelLabel: 'Immutable Statutory Audit Proof',
    protocol: 'SEC 17a-4 / EU Annex IV'
  },
  {
    source: 'CD-09',
    target: 'CD-10',
    couplingWeight: 0.90,
    channelLabel: 'Treaty Constitutional Invariant Gate',
    protocol: 'CFE-1.0 / TLA+ TLC'
  },
  {
    source: 'CD-10',
    target: 'CD-04',
    couplingWeight: 0.94,
    channelLabel: 'Hardware FIDO2 L3 Enclave Halt',
    protocol: '8.4ms Quorum Revocation'
  }
];

const PROPAGATION_SCENARIOS: Record<PropagationScenarioId, ScenarioConfig> = {
  STEADY_STATE: {
    id: 'STEADY_STATE',
    title: 'Nominal Mesh Posture (Steady-State Baseline)',
    originDomainId: 'CD-04',
    associatedRiskIndex: 'Δ_OSCAL (0.0042) · GIEN-ZTAI-02 (89% Patched)',
    description:
      'Baseline 24-hour evaluation topology. 9 of 10 Control Domains operate at 100% nominal assurance; CD-04 displays localized elevated status while the final 11% of AMD SEV-SNP sockets complete speculative decoding microcode patching.',
    hops: [
      {
        hopIndex: 0,
        label: 'Steady-State Baseline',
        latencyMs: 'T+0.0 ms',
        compromisedNodes: [],
        stressedNodes: ['CD-04'],
        containedNodes: ['CD-01', 'CD-02', 'CD-03', 'CD-05', 'CD-06', 'CD-07', 'CD-08', 'CD-09', 'CD-10'],
        activeLinks: [
          ['CD-06', 'CD-04'],
          ['CD-04', 'CD-02']
        ],
        narrative:
          'CD-06 Zero-Trust GitOps streams microcode patch v3.14.2-snp into CD-04 Confidential Compute enclaves. Speculative KV-cache pre-fetching is disabled via OPA-Rego on unpatched nodes.'
      }
    ]
  },
  GIEN_ZTAI_02_CASCADE: {
    id: 'GIEN_ZTAI_02_CASCADE',
    title: 'GIEN-ZTAI-02 Speculative Side-Channel Cascade',
    originDomainId: 'CD-04',
    associatedRiskIndex: 'C-SRI (0.0089 → 0.0640) · DORA Art. 9',
    description:
      'Simulates an unmitigated cache-timing transient execution leak originating in CD-04 (Confidential Compute) and propagating across shared tensor memory into StaR-MoE routing (CD-02) and zkML witness generation (CD-03).',
    hops: [
      {
        hopIndex: 0,
        label: 'Hop 0: Enclave Origin (CD-04)',
        latencyMs: 'T+0.0 ms',
        compromisedNodes: ['CD-04'],
        stressedNodes: ['CD-02', 'CD-03'],
        containedNodes: ['CD-01', 'CD-05', 'CD-06', 'CD-07', 'CD-08', 'CD-09', 'CD-10'],
        activeLinks: [
          ['CD-04', 'CD-02'],
          ['CD-04', 'CD-03']
        ],
        narrative:
          'Adversarial speculative decoding batch triggers L3 cache-timing leakage inside an unpatched RTEE node (CD-04), exposing KV-cache token embeddings along the PCIe 5.0 enclave bus.'
      },
      {
        hopIndex: 1,
        label: 'Hop 1: MoE & zkML Spillover',
        latencyMs: 'T+11.4 ms',
        compromisedNodes: ['CD-04', 'CD-02'],
        stressedNodes: ['CD-03', 'CD-07', 'CD-05'],
        containedNodes: ['CD-01', 'CD-06', 'CD-08', 'CD-09', 'CD-10'],
        activeLinks: [
          ['CD-04', 'CD-02'],
          ['CD-04', 'CD-03'],
          ['CD-02', 'CD-07'],
          ['CD-03', 'CD-05']
        ],
        narrative:
          'Corrupted KV-cache embeddings perturb StaR-MoE Top-2 expert gating entropy in CD-02 and delay Groth16 witness proving in CD-03, elevating Wasserstein-1 drift toward CD-07.'
      },
      {
        hopIndex: 2,
        label: 'Hop 2: Agent Drift & Twin Alert',
        latencyMs: 'T+19.8 ms',
        compromisedNodes: ['CD-04', 'CD-02', 'CD-07'],
        stressedNodes: ['CD-03', 'CD-08', 'CD-10'],
        containedNodes: ['CD-01', 'CD-05', 'CD-06', 'CD-09'],
        activeLinks: [
          ['CD-02', 'CD-07'],
          ['CD-07', 'CD-08'],
          ['CD-07', 'CD-10']
        ],
        narrative:
          'Autonomous Supervisory Agents in CD-07 register semantic drift Δ_drift > 0.041, triggering high-priority anomaly telemetry into Digital Twin Panel 13 (CD-08) and Constitutional Invariant gate CD-10.'
      },
      {
        hopIndex: 3,
        label: 'Hop 3: CFE-1.0 Quorum Quarantine',
        latencyMs: 'T+28.2 ms',
        compromisedNodes: [],
        stressedNodes: ['CD-04'],
        containedNodes: ['CD-01', 'CD-02', 'CD-03', 'CD-05', 'CD-06', 'CD-07', 'CD-08', 'CD-09', 'CD-10'],
        activeLinks: [
          ['CD-10', 'CD-04'],
          ['CD-06', 'CD-04'],
          ['CD-05', 'CD-09']
        ],
        narrative:
          'CD-10 executes Protocol SGR-028 hardware FIDO2 L3 enclave isolation in 8.4 ms, revoking MKTME keys on affected CD-04 sockets and sealing the post-incident forensic proof in CD-05 WORM storage.'
      }
    ]
  },
  S_SYS_LIQUIDITY_SHOCK: {
    id: 'S_SYS_LIQUIDITY_SHOCK',
    title: 'S_sys Cross-G-SIFI Algorithmic Liquidity Contagion',
    originDomainId: 'CD-02',
    associatedRiskIndex: 'S_sys (0.0412 → 0.1680) · Basel IV / SR 11-7',
    description:
      'Simulates a synchronized flash-crash correlation wave across 1,420 G-SIFI autonomous treasury routing enclaves, testing StaR-MoE expert load balancing (CD-02) and Digital Twin circuit-breakers (CD-08).',
    hops: [
      {
        hopIndex: 0,
        label: 'Hop 0: MoE Routing Polarization (CD-02)',
        latencyMs: 'T+0.0 ms',
        compromisedNodes: ['CD-02'],
        stressedNodes: ['CD-07', 'CD-01'],
        containedNodes: ['CD-03', 'CD-04', 'CD-05', 'CD-06', 'CD-08', 'CD-09', 'CD-10'],
        activeLinks: [
          ['CD-02', 'CD-07'],
          ['CD-01', 'CD-02']
        ],
        narrative:
          'Simultaneous macro-volatility shock drives expert utilization variance σ²_load above 0.05 in CD-02, concentrating 68% of G-SIFI order flow onto a single expert cluster.'
      },
      {
        hopIndex: 1,
        label: 'Hop 1: Multi-Agent Coupling Surge (CD-07)',
        latencyMs: 'T+14.0 ms',
        compromisedNodes: ['CD-02', 'CD-07'],
        stressedNodes: ['CD-08', 'CD-09', 'CD-10'],
        containedNodes: ['CD-01', 'CD-03', 'CD-04', 'CD-05', 'CD-06'],
        activeLinks: [
          ['CD-02', 'CD-07'],
          ['CD-07', 'CD-08'],
          ['CD-07', 'CD-10']
        ],
        narrative:
          'Cross-agent covariance matrix λ_max breaches S_sys = 0.1500 across CD-07 enclaves. Digital Twin Panel 13 (CD-08) initiates emergency liquidity dampening simulation.'
      },
      {
        hopIndex: 2,
        label: 'Hop 2: Statutory Circuit-Breaker Ratification',
        latencyMs: 'T+31.5 ms',
        compromisedNodes: [],
        stressedNodes: ['CD-02', 'CD-08'],
        containedNodes: ['CD-01', 'CD-03', 'CD-04', 'CD-05', 'CD-06', 'CD-07', 'CD-09', 'CD-10'],
        activeLinks: [
          ['CD-08', 'CD-09'],
          ['CD-09', 'CD-10'],
          ['CD-10', 'CD-04']
        ],
        narrative:
          'CD-08 and CD-10 inject orthant steering damping and throttle inter-enclave order cadence by 40%, restoring S_sys to 0.0412 and emitting automated Basel IV / DORA notices via CD-09.'
      }
    ]
  },
  PQC_ATTESTATION_DESYNC: {
    id: 'PQC_ATTESTATION_DESYNC',
    title: 'Quantum-Adversarial vTPM & Merkle-DAG Desynchronization',
    originDomainId: 'CD-05',
    associatedRiskIndex: 'CCR-I (0.0115 → 0.0590) · NIST FIPS 204 / SEC 17a-4',
    description:
      'Simulates a Byzantine clock-skew and forged classical signature injection targeting the CD-05 Post-Quantum WORM Ledger and CD-09 Cross-Jurisdictional OSCAL Compliance Engine.',
    hops: [
      {
        hopIndex: 0,
        label: 'Hop 0: Forged Signature Injection (CD-05)',
        latencyMs: 'T+0.0 ms',
        compromisedNodes: ['CD-05'],
        stressedNodes: ['CD-04', 'CD-09'],
        containedNodes: ['CD-01', 'CD-02', 'CD-03', 'CD-06', 'CD-07', 'CD-08', 'CD-10'],
        activeLinks: [
          ['CD-04', 'CD-05'],
          ['CD-05', 'CD-09']
        ],
        narrative:
          'Adversarial relay attempts to append a non-PQC ECDSA block to the CD-05 Merkle-DAG ledger while inducing a 19ms PTPv2 clock-skew across CD-04 vTPM quote verifiers.'
      },
      {
        hopIndex: 1,
        label: 'Hop 1: Dual-Signature FIPS 204/205 Rejection',
        latencyMs: 'T+9.2 ms',
        compromisedNodes: [],
        stressedNodes: ['CD-05'],
        containedNodes: ['CD-01', 'CD-02', 'CD-03', 'CD-04', 'CD-06', 'CD-07', 'CD-08', 'CD-09', 'CD-10'],
        activeLinks: [
          ['CD-03', 'CD-05'],
          ['CD-05', 'CD-09'],
          ['CD-09', 'CD-10']
        ],
        narrative:
          'CD-05 rejects the classical signature via mandatory hybrid ML-DSA-65 + SLH-DSA-SHAKE-256 verification, preserving 100% WORM immutability and zero state-root forks.'
      }
    ]
  }
};

interface SimNode extends d3.SimulationNodeDatum {
  id: string;
  name: string;
  complianceScore: number;
  activeControlsCount: number;
  baseStatus: string;
}

interface SimLink extends d3.SimulationLinkDatum<SimNode> {
  source: string | SimNode;
  target: string | SimNode;
  couplingWeight: number;
  channelLabel: string;
  protocol: string;
}

export const ControlDomainForceGraph: React.FC = () => {
  const { triggerSimulatedIndexBreach, recordAuditEvent } = useGovernance();
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [scenarioId, setScenarioId] = useState<PropagationScenarioId>('GIEN_ZTAI_02_CASCADE');
  const [hopIndex, setHopIndex] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [selectedDomainId, setSelectedDomainId] = useState<string>('CD-04');

  const activeScenario = PROPAGATION_SCENARIOS[scenarioId];
  const safeHopIdx = Math.min(hopIndex, activeScenario.hops.length - 1);
  const currentHop = activeScenario.hops[safeHopIdx];

  const selectedDomain: ControlDomain = useMemo(
    () =>
      CONTROL_DOMAINS.find((d) => d.id === selectedDomainId) ||
      CONTROL_DOMAINS[3] ||
      CONTROL_DOMAINS[0],
    [selectedDomainId]
  );

  // Auto-advance propagation hops when playing
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setHopIndex((prev) => {
        const next = prev + 1;
        if (next >= activeScenario.hops.length) {
          return 0;
        }
        return next;
      });
    }, 2400);
    return () => clearInterval(timer);
  }, [isPlaying, activeScenario.hops.length]);

  const handleSelectScenario = (nextId: PropagationScenarioId) => {
    setScenarioId(nextId);
    setHopIndex(0);
    setIsPlaying(false);
    const origin = PROPAGATION_SCENARIOS[nextId].originDomainId;
    setSelectedDomainId(origin);

    void recordAuditEvent({
      eventType: 'USER_INTERVENTION',
      severity: nextId === 'STEADY_STATE' ? 'NOMINAL' : 'ELEVATED',
      targetResource: `Control Domain Force Graph (${nextId})`,
      actionSummary: `Executed D3 force-directed vulnerability propagation simulation for scenario ${PROPAGATION_SCENARIOS[nextId].title}.`
    });
  };

  // D3 Force-Directed Graph Rendering & Simulation
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const width = 760;
    const height = 460;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    // Prepare nodes and links copies for D3 mutation
    const nodes: SimNode[] = CONTROL_DOMAINS.map((d, idx) => {
      const angle = (idx / CONTROL_DOMAINS.length) * 2 * Math.PI;
      return {
        id: d.id,
        name: d.name,
        complianceScore: d.complianceScore,
        activeControlsCount: d.activeControlsCount,
        baseStatus: d.status,
        x: width / 2 + Math.cos(angle) * 155,
        y: height / 2 + Math.sin(angle) * 145
      };
    });

    const links: SimLink[] = DOMAIN_COUPLING_LINKS.map((l) => ({
      ...l
    }));

    // Definitions: Arrowhead markers & glow filter
    const defs = svg.append('defs');

    const createMarker = (id: string, color: string) => {
      defs
        .append('marker')
        .attr('id', id)
        .attr('viewBox', '0 -5 10 10')
        .attr('refX', 28)
        .attr('refY', 0)
        .attr('markerWidth', 6)
        .attr('markerHeight', 6)
        .attr('orient', 'auto')
        .append('path')
        .attr('d', 'M0,-5L10,0L0,5')
        .attr('fill', color);
    };

    createMarker('arrow-nominal', '#475569');
    createMarker('arrow-active', '#EF4444');
    createMarker('arrow-contained', '#10B981');

    // Subtle radial background grid for topology spatial context
    const bgGroup = svg.append('g').attr('class', 'topology-grid');
    [90, 165, 235].forEach((r) => {
      bgGroup
        .append('circle')
        .attr('cx', width / 2)
        .attr('cy', height / 2)
        .attr('r', r)
        .attr('fill', 'none')
        .attr('stroke', '#1E293B')
        .attr('stroke-dasharray', '3,5')
        .attr('stroke-width', 1);
    });

    const isLinkActive = (srcId: string, tgtId: string): boolean => {
      return currentHop.activeLinks.some(
        ([s, t]) => (s === srcId && t === tgtId) || (s === tgtId && t === srcId)
      );
    };

    const getNodeVisualState = (nodeId: string): 'COMPROMISED' | 'STRESSED' | 'CONTAINED' => {
      if (currentHop.compromisedNodes.includes(nodeId)) return 'COMPROMISED';
      if (currentHop.stressedNodes.includes(nodeId)) return 'STRESSED';
      return 'CONTAINED';
    };

    // Force simulation
    const simulation = d3
      .forceSimulation<SimNode>(nodes)
      .force(
        'link',
        d3
          .forceLink<SimNode, SimLink>(links)
          .id((d) => d.id)
          .distance((d) => 145 - d.couplingWeight * 30)
          .strength((d) => d.couplingWeight * 0.55)
      )
      .force('charge', d3.forceManyBody().strength(-420))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collide', d3.forceCollide().radius(42))
      .force('x', d3.forceX(width / 2).strength(0.06))
      .force('y', d3.forceY(height / 2).strength(0.08));

    // Link lines
    const linkGroup = svg.append('g').attr('class', 'links');
    const linkElements = linkGroup
      .selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('stroke', (d) => {
        const sId = typeof d.source === 'string' ? d.source : d.source.id;
        const tId = typeof d.target === 'string' ? d.target : d.target.id;
        if (isLinkActive(sId, tId)) {
          return currentHop.compromisedNodes.length > 0 ? '#EF4444' : '#10B981';
        }
        return '#334155';
      })
      .attr('stroke-opacity', (d) => {
        const sId = typeof d.source === 'string' ? d.source : d.source.id;
        const tId = typeof d.target === 'string' ? d.target : d.target.id;
        return isLinkActive(sId, tId) ? 0.95 : 0.45;
      })
      .attr('stroke-width', (d) => {
        const sId = typeof d.source === 'string' ? d.source : d.source.id;
        const tId = typeof d.target === 'string' ? d.target : d.target.id;
        return isLinkActive(sId, tId) ? 3.2 : d.couplingWeight * 2;
      })
      .attr('stroke-dasharray', (d) => {
        const sId = typeof d.source === 'string' ? d.source : d.source.id;
        const tId = typeof d.target === 'string' ? d.target : d.target.id;
        return isLinkActive(sId, tId) ? '6,3' : 'none';
      })
      .attr('marker-end', (d) => {
        const sId = typeof d.source === 'string' ? d.source : d.source.id;
        const tId = typeof d.target === 'string' ? d.target : d.target.id;
        if (isLinkActive(sId, tId)) {
          return currentHop.compromisedNodes.length > 0
            ? 'url(#arrow-active)'
            : 'url(#arrow-contained)';
        }
        return 'url(#arrow-nominal)';
      });

    // Coupling weight labels on active links
    const linkLabelGroup = svg.append('g').attr('class', 'link-labels');
    const linkLabels = linkLabelGroup
      .selectAll('text')
      .data(links)
      .enter()
      .append('text')
      .attr('font-family', 'JetBrains Mono, monospace')
      .attr('font-size', '9px')
      .attr('fill', (d) => {
        const sId = typeof d.source === 'string' ? d.source : d.source.id;
        const tId = typeof d.target === 'string' ? d.target : d.target.id;
        return isLinkActive(sId, tId) ? '#FCA5A5' : '#64748B';
      })
      .attr('text-anchor', 'middle')
      .text((d) => {
        const sId = typeof d.source === 'string' ? d.source : d.source.id;
        const tId = typeof d.target === 'string' ? d.target : d.target.id;
        return isLinkActive(sId, tId) ? `w=${d.couplingWeight.toFixed(2)}` : '';
      });

    // Node groups
    const nodeGroup = svg.append('g').attr('class', 'nodes');
    const nodeElements = nodeGroup
      .selectAll<SVGGElement, SimNode>('g')
      .data(nodes)
      .enter()
      .append('g')
      .style('cursor', 'pointer')
      .on('click', (_event, d) => {
        setSelectedDomainId(d.id);
      })
      .call(
        d3
          .drag<SVGGElement, SimNode>()
          .on('start', (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on('drag', (event, d) => {
            d.fx = Math.max(36, Math.min(width - 36, event.x));
            d.fy = Math.max(36, Math.min(height - 36, event.y));
          })
          .on('end', (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          })
      );

    // Outer pulse ring for compromised/stressed or selected nodes
    nodeElements
      .append('circle')
      .attr('r', (d) => {
        const state = getNodeVisualState(d.id);
        if (state === 'COMPROMISED') return 31;
        if (state === 'STRESSED' || d.id === selectedDomainId) return 27;
        return 22;
      })
      .attr('fill', 'none')
      .attr('stroke', (d) => {
        const state = getNodeVisualState(d.id);
        if (state === 'COMPROMISED') return '#EF4444';
        if (state === 'STRESSED') return '#F59E0B';
        if (d.id === selectedDomainId) return '#6366F1';
        return 'transparent';
      })
      .attr('stroke-width', (d) => (d.id === selectedDomainId ? 2.5 : 1.8))
      .attr('stroke-dasharray', (d) =>
        getNodeVisualState(d.id) === 'COMPROMISED' ? '4,2' : 'none'
      )
      .attr('opacity', 0.85);

    // Main domain node circle
    nodeElements
      .append('circle')
      .attr('r', 21)
      .attr('fill', (d) => {
        const state = getNodeVisualState(d.id);
        if (state === 'COMPROMISED') return '#7F1D1D';
        if (state === 'STRESSED') return '#78350F';
        return '#0F172A';
      })
      .attr('stroke', (d) => {
        const state = getNodeVisualState(d.id);
        if (state === 'COMPROMISED') return '#F87171';
        if (state === 'STRESSED') return '#FBBF24';
        return '#10B981';
      })
      .attr('stroke-width', 2.2);

    // Domain ID label inside circle (e.g., CD-04)
    nodeElements
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '-1px')
      .attr('font-family', 'JetBrains Mono, monospace')
      .attr('font-size', '10px')
      .attr('font-weight', '700')
      .attr('fill', '#F8FAFC')
      .text((d) => d.id);

    // Compliance score inside circle
    nodeElements
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '10px')
      .attr('font-family', 'JetBrains Mono, monospace')
      .attr('font-size', '8px')
      .attr('fill', (d) => {
        const state = getNodeVisualState(d.id);
        if (state === 'COMPROMISED') return '#FCA5A5';
        if (state === 'STRESSED') return '#FDE68A';
        return '#6EE7B7';
      })
      .text((d) => `${d.complianceScore}%`);

    // Domain short name label beneath node
    nodeElements
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '35px')
      .attr('font-family', 'Inter, sans-serif')
      .attr('font-size', '10px')
      .attr('font-weight', '600')
      .attr('fill', '#CBD5E1')
      .text((d) => (d.name.length > 22 ? d.name.slice(0, 20) + '…' : d.name));

    simulation.on('tick', () => {
      nodes.forEach((n) => {
        n.x = Math.max(44, Math.min(width - 44, n.x || width / 2));
        n.y = Math.max(40, Math.min(height - 44, n.y || height / 2));
      });

      linkElements
        .attr('x1', (d) => (d.source as SimNode).x || 0)
        .attr('y1', (d) => (d.source as SimNode).y || 0)
        .attr('x2', (d) => (d.target as SimNode).x || 0)
        .attr('y2', (d) => (d.target as SimNode).y || 0);

      linkLabels
        .attr(
          'x',
          (d) => (((d.source as SimNode).x || 0) + ((d.target as SimNode).x || 0)) / 2
        )
        .attr(
          'y',
          (d) => (((d.source as SimNode).y || 0) + ((d.target as SimNode).y || 0)) / 2 - 4
        );

      nodeElements.attr('transform', (d) => `translate(${d.x || 0},${d.y || 0})`);
    });

    return () => {
      simulation.stop();
    };
  }, [scenarioId, safeHopIdx, selectedDomainId, currentHop]);

  // Connected edges for the currently selected domain
  const connectedEdges = useMemo(
    () =>
      DOMAIN_COUPLING_LINKS.filter(
        (l) => l.source === selectedDomain.id || l.target === selectedDomain.id
      ),
    [selectedDomain.id]
  );

  const selectedNodeState: 'CRITICAL' | 'ELEVATED' | 'NOMINAL' =
    currentHop.compromisedNodes.includes(selectedDomain.id)
      ? 'CRITICAL'
      : currentHop.stressedNodes.includes(selectedDomain.id)
      ? 'ELEVATED'
      : 'NOMINAL';

  return (
    <section className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-800 pb-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-lg bg-indigo-950 text-indigo-400 border border-indigo-800/70">
            <Network className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-gray-100 font-mono uppercase tracking-wider">
                D3.js Force-Directed Control Domain Topology &amp; Vulnerability Propagation Simulator
              </h3>
              <StatusBadge
                status={
                  currentHop.compromisedNodes.length > 0
                    ? 'CRITICAL'
                    : currentHop.stressedNodes.length > 0
                    ? 'ELEVATED'
                    : 'NOMINAL'
                }
                size="sm"
              />
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Interactive force-directed network of GIEN Control Domains (CD-01–CD-10) modeling structural coupling weights and real-time blast-radius propagation during simulated systemic risk events.
            </p>
          </div>
        </div>

        {/* Scenario Selector Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-gray-950 rounded-lg border border-gray-800 text-xs font-mono">
          {(
            [
              { id: 'STEADY_STATE', label: 'Steady-State' },
              { id: 'GIEN_ZTAI_02_CASCADE', label: 'GIEN-ZTAI-02 Cascade' },
              { id: 'S_SYS_LIQUIDITY_SHOCK', label: 'S_sys Liquidity Shock' },
              { id: 'PQC_ATTESTATION_DESYNC', label: 'PQC WORM Desync' }
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleSelectScenario(tab.id)}
              className={`px-2.5 py-1.5 rounded-md transition-colors cursor-pointer ${
                scenarioId === tab.id
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scenario Control & Wave Stepper Bar */}
      <div className="p-3.5 rounded-xl bg-gray-950 border border-gray-800 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="text-indigo-400 font-bold uppercase">
              Scenario: {activeScenario.title}
            </span>
            <span className="text-gray-600">·</span>
            <span className="text-cyan-300">{activeScenario.associatedRiskIndex}</span>
          </div>
          <p className="text-xs text-gray-300 leading-relaxed">{ currentHop.narrative }</p>
        </div>

        {/* Hop Stepper Controls */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          {activeScenario.hops.map((h) => (
            <button
              key={h.hopIndex}
              onClick={() => {
                setIsPlaying(false);
                setHopIndex(h.hopIndex);
              }}
              className={`px-2.5 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                safeHopIdx === h.hopIndex
                  ? 'bg-rose-950/90 border-rose-600 text-rose-200 font-bold'
                  : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-gray-200'
              }`}
            >
              {h.label} ({h.latencyMs})
            </button>
          ))}

          {activeScenario.hops.length > 1 && (
            <button
              onClick={() => setIsPlaying((prev) => !prev)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pause Wave' : 'Animate Cascade'}</span>
            </button>
          )}

          <button
            onClick={() => {
              triggerSimulatedIndexBreach(
                scenarioId === 'S_SYS_LIQUIDITY_SHOCK' ? 's_sys' : 'c_sri'
              );
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-950/80 hover:bg-amber-900 border border-amber-700/80 text-amber-200 font-semibold cursor-pointer"
            title="Fire corresponding systemic risk index breach into the global dashboard watchdog"
          >
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>Fire Watchdog Alert</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Left D3 Force Graph SVG + Right Domain Blast-Radius Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Interactive D3 Force-Directed SVG Canvas */}
        <div className="lg:col-span-7 rounded-xl bg-gray-950 border border-gray-800 p-3 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-2 border-b border-gray-800/80 text-[11px] font-mono text-gray-400">
            <span>Drag nodes to test spring-coupling tension · Click any node to inspect</span>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-rose-400">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
                Breach Propagation ({currentHop.compromisedNodes.length})
              </span>
              <span className="flex items-center gap-1 text-amber-400">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                Coupling Stress ({currentHop.stressedNodes.length})
              </span>
              <span className="flex items-center gap-1 text-emerald-400">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
                Contained ({currentHop.containedNodes.length})
              </span>
            </div>
          </div>

          <div className="w-full overflow-hidden flex items-center justify-center">
            <svg
              ref={svgRef}
              viewBox="0 0 760 460"
              className="w-full h-auto max-h-[460px] select-none"
            />
          </div>
        </div>

        {/* Right: Selected Control Domain Propagation & Coupling Inspector */}
        <div className="lg:col-span-5 rounded-xl bg-gray-950 border border-gray-800 p-4 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2 border-b border-gray-800 pb-3">
              <div>
                <div className="flex items-center gap-2 font-mono text-xs text-indigo-400 font-bold">
                  <Sliders className="w-3.5 h-3.5" />
                  <span>{selectedDomain.id} · BLAST-RADIUS INSPECTOR</span>
                </div>
                <h4 className="text-base font-bold text-gray-100 mt-0.5">
                  {selectedDomain.name}
                </h4>
                <span className="text-xs font-mono text-gray-400">
                  Lead Architect: {selectedDomain.leadArchitect}
                </span>
              </div>
              <StatusBadge status={selectedNodeState} size="sm" />
            </div>

            <p className="text-xs text-gray-300 leading-relaxed">
              {selectedDomain.shortDescription}
            </p>

            {/* Telemetry Metrics Row */}
            <div className="grid grid-cols-3 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-gray-900 border border-gray-800">
                <span className="text-[10px] text-gray-400 block">Assurance Score</span>
                <strong className="text-sm text-emerald-400">
                  {selectedDomain.complianceScore}%
                </strong>
              </div>
              <div className="p-2.5 rounded-lg bg-gray-900 border border-gray-800">
                <span className="text-[10px] text-gray-400 block">Active Controls</span>
                <strong className="text-sm text-gray-100">
                  {selectedDomain.activeControlsCount}
                </strong>
              </div>
              <div className="p-2.5 rounded-lg bg-gray-900 border border-gray-800">
                <span className="text-[10px] text-gray-400 block">Coupled Edges</span>
                <strong className="text-sm text-cyan-300">
                  {connectedEdges.length} Channels
                </strong>
              </div>
            </div>

            {/* Structural Coupling & Vulnerability Propagation Channels */}
            <div className="space-y-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-gray-400 block">
                Direct Inter-Domain Coupling Vectors ({connectedEdges.length})
              </span>
              <div className="space-y-1.5 max-h-[195px] overflow-y-auto pr-1">
                {connectedEdges.map((edge, idx) => {
                  const neighborId =
                    edge.source === selectedDomain.id ? edge.target : edge.source;
                  const directionLabel =
                    edge.source === selectedDomain.id
                      ? `${selectedDomain.id} → ${neighborId}`
                      : `${neighborId} → ${selectedDomain.id}`;
                  const isEdgeHot = currentHop.activeLinks.some(
                    ([s, t]) =>
                      (s === edge.source && t === edge.target) ||
                      (s === edge.target && t === edge.source)
                  );

                  return (
                    <div
                      key={`${edge.source}-${edge.target}-${idx}`}
                      onClick={() => setSelectedDomainId(neighborId)}
                      className={`p-2.5 rounded-lg border text-xs font-mono transition-colors cursor-pointer ${
                        isEdgeHot
                          ? 'bg-rose-950/40 border-rose-700/80 text-rose-200'
                          : 'bg-gray-900 hover:bg-gray-800/80 border-gray-800 text-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-indigo-300">{directionLabel}</span>
                        <span className="text-[11px] text-cyan-300">
                          Coupling w={edge.couplingWeight.toFixed(2)}
                        </span>
                      </div>
                      <div className="text-[11px] text-gray-300 font-sans mt-0.5">
                        {edge.channelLabel}
                      </div>
                      <div className="text-[10px] text-gray-400 mt-0.5">
                        Protocol Gate: {edge.protocol}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Containment Invariant Footer */}
          <div className="p-3 rounded-lg bg-gray-900 border border-gray-800 flex items-center justify-between text-xs font-mono">
            <div className="flex items-center gap-2 text-gray-300">
              {selectedNodeState === 'CRITICAL' ? (
                <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              )}
              <span>
                {selectedNodeState === 'CRITICAL'
                  ? 'Circuit-Breaker CI-001 Isolation Armed (8.4ms)'
                  : 'OPA-Rego & TLA+ Containment Invariants Verified'}
              </span>
            </div>
            <button
              onClick={() => handleSelectScenario('STEADY_STATE')}
              className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
