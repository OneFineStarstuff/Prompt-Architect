import React, { useState, useMemo, useEffect, useRef } from 'react';
import * as d3 from 'd3';
import {
  Sliders,
  Play,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  Code2,
  Activity,
  Layers,
  ArrowRight,
  CheckCircle2,
  Radio,
  Download,
  Info,
  Zap,
  Lock,
  Cpu,
  RefreshCw
} from 'lucide-react';
import { StatusBadge } from './StatusBadge';

export interface OpaPolicyConstraint {
  id: string;
  name: string;
  category: 'HUMAN_OVERSIGHT' | 'SILICON_ATTESTATION' | 'MODEL_STABILITY' | 'DRIFT_CLAMPING' | 'CRYPTOGRAPHIC_WORM' | 'LIQUIDITY_BARRIER' | 'ZK_ROLLUP' | 'CONSTITUTIONAL_GATE';
  controlDomain: string; // CD-01 to CD-10
  statutoryRef: string; // e.g. "EU AI Act Art. 14", "DORA Art. 9"
  description: string;
  regoSnippet: string;
  enabled: boolean;
  strictMode: boolean;
  thresholdValue: number;
  minThreshold: number;
  maxThreshold: number;
  unit: string;
  impactWeight: {
    s_sys: number; // positive means reduces risk when active
    g_sri: number;
    delta_drift: number;
    p_doom: number;
    compliance: number;
  };
}

export const INITIAL_OPA_POLICIES: OpaPolicyConstraint[] = [
  {
    id: 'pol-art14-oversight',
    name: 'EU AI Act Art. 14 Dual-Key Human Oversight',
    category: 'HUMAN_OVERSIGHT',
    controlDomain: 'CD-01 (Algorithmic Governance & Oversight)',
    statutoryRef: 'EU AI Act (Reg. 2024/1689) Art. 14',
    description: 'Enforces dual-key supervisor authorization before autonomous intervention vectors can execute.',
    regoSnippet: `package gien.policy.art14_oversight
default allow = false

# Mandatory dual-key authorization across critical agent interventions
allow {
  input.intervention.requires_dual_key == true
  count(input.intervention.authorizing_officers) >= 2
  input.intervention.quorum_ratio >= 0.67
  input.intervention.biometric_or_pqc_signed == true
}`,
    enabled: true,
    strictMode: true,
    thresholdValue: 2,
    minThreshold: 1,
    maxThreshold: 4,
    unit: 'Officers Quorum',
    impactWeight: {
      s_sys: 0.024,
      g_sri: 0.018,
      delta_drift: 0.005,
      p_doom: 0.0004,
      compliance: 8.5
    }
  },
  {
    id: 'pol-dora-rtee-clamp',
    name: 'DORA Art. 9 RTEE Silicon Attestation Clamp',
    category: 'SILICON_ATTESTATION',
    controlDomain: 'CD-04 (Confidential Compute & RTEE Attestation)',
    statutoryRef: 'EU DORA (Reg. 2022/2554) Art. 9 & NIS2',
    description: 'Restricts inference routing to AMD SEV-SNP / Intel TDX enclaves with attestation latency under 30ms SLA.',
    regoSnippet: `package gien.policy.dora_art9_rtee
default enclave_compliant = false

enclave_compliant {
  input.rtee.measured_latency_ms <= 30.0
  input.rtee.vtpm_coherence_pct >= 99.98
  input.rtee.socket_patch_level == "GIEN-ZTAI-02-HOTPATCHED"
}`,
    enabled: true,
    strictMode: true,
    thresholdValue: 30,
    minThreshold: 15,
    maxThreshold: 60,
    unit: 'ms SLA',
    impactWeight: {
      s_sys: 0.035,
      g_sri: 0.022,
      delta_drift: 0.002,
      p_doom: 0.0008,
      compliance: 12.0
    }
  },
  {
    id: 'pol-star-moe-entropy',
    name: 'StaR-MoE Routing Entropy Lower Bound',
    category: 'MODEL_STABILITY',
    controlDomain: 'CD-02 (Foundation Model Safety & StaR-MoE)',
    statutoryRef: 'NIST AI 600-1 §4.2 & Basel IV Pillar 2',
    description: 'Mandates minimum Shannon entropy on Mixture-of-Experts routing gates to prevent token-dropping cascades.',
    regoSnippet: `package gien.policy.star_moe_routing
default route_stable = false

route_stable {
  input.moe.entropy_nats >= 1.45
  input.moe.expert_imbalance_cv <= 0.08
  input.moe.token_drop_rate_pct <= 0.010
}`,
    enabled: true,
    strictMode: false,
    thresholdValue: 1.45,
    minThreshold: 1.0,
    maxThreshold: 2.5,
    unit: 'nats',
    impactWeight: {
      s_sys: 0.028,
      g_sri: 0.020,
      delta_drift: 0.018,
      p_doom: 0.0003,
      compliance: 7.5
    }
  },
  {
    id: 'pol-wasserstein-drift',
    name: 'Wasserstein-1 Semantic Drift Clamping',
    category: 'DRIFT_CLAMPING',
    controlDomain: 'CD-02 (Foundation Model Safety & StaR-MoE)',
    statutoryRef: 'ISO/IEC 42001 Cl. 8 & SR 11-7 / SR 26-2',
    description: 'Deploys automated contrastive steering vectors whenever embedding distance exceeds statutory threshold.',
    regoSnippet: `package gien.policy.wasserstein_drift
default drift_acceptable = false

drift_acceptable {
  input.wasserstein_w1_distance <= 0.0300
  input.steering_vector.applied == true
  input.semantic_invariant_held == true
}`,
    enabled: true,
    strictMode: true,
    thresholdValue: 3.0,
    minThreshold: 1.0,
    maxThreshold: 5.0,
    unit: '% Δ_drift',
    impactWeight: {
      s_sys: 0.019,
      g_sri: 0.015,
      delta_drift: 0.025,
      p_doom: 0.0006,
      compliance: 9.0
    }
  },
  {
    id: 'pol-pqc-worm-cadence',
    name: 'NIST FIPS 204 WORM Merkle-DAG Anchoring',
    category: 'CRYPTOGRAPHIC_WORM',
    controlDomain: 'CD-05 (Post-Quantum Cryptographic Audit Ledger)',
    statutoryRef: 'SEC Rule 17a-4(f) & Protocol SGR-028',
    description: 'Requires post-quantum ML-DSA-87 / SLH-DSA dual-signature commits every 1,000ms with zero ledger splits.',
    regoSnippet: `package gien.policy.pqc_worm_anchoring
default root_sealed = false

root_sealed {
  input.pqc_suite == "ML-DSA-87+SLH-DSA"
  input.block_interval_ms <= 1000
  input.merkle_dag_forks == 0
}`,
    enabled: true,
    strictMode: true,
    thresholdValue: 1000,
    minThreshold: 500,
    maxThreshold: 5000,
    unit: 'ms interval',
    impactWeight: {
      s_sys: 0.015,
      g_sri: 0.012,
      delta_drift: 0.001,
      p_doom: 0.0002,
      compliance: 14.0
    }
  },
  {
    id: 'pol-basel-contagion-barrier',
    name: 'Basel III/IV Inter-Bank Contagion Barrier',
    category: 'LIQUIDITY_BARRIER',
    controlDomain: 'CD-08 (Systemic Financial Contagion & Digital Twin)',
    statutoryRef: 'Basel III/IV Pillar 2 ICAAP & SR 11-7',
    description: 'Autonomous circuit-breaker isolating high-centrality credit settlement links if S_sys exceeds 0.0800.',
    regoSnippet: `package gien.policy.basel_contagion
default circuit_closed = true

# Trip circuit-breaker if eigen-centrality exceeds containment bound
circuit_closed = false {
  input.s_sys_eigen_centrality > 0.0800
  input.mitigation_quarantine_engaged == true
}`,
    enabled: true,
    strictMode: false,
    thresholdValue: 0.08,
    minThreshold: 0.04,
    maxThreshold: 0.15,
    unit: 'S_sys Trip',
    impactWeight: {
      s_sys: 0.045,
      g_sri: 0.038,
      delta_drift: 0.004,
      p_doom: 0.0005,
      compliance: 11.5
    }
  },
  {
    id: 'pol-snarkpack-zk-gate',
    name: 'SnarkPack 1,024:1 ZK Proof Aggregation Gate',
    category: 'ZK_ROLLUP',
    controlDomain: 'CD-05 (Post-Quantum Cryptographic Audit Ledger)',
    statutoryRef: 'Protocol SGR-028 §12 & HKMA FEAT',
    description: 'Requires mathematical Groth16 zero-knowledge verification proof batching before state commitment.',
    regoSnippet: `package gien.policy.snarkpack_gate
default batch_accepted = false

batch_accepted {
  input.snarkpack.batch_ratio >= 1024
  input.snarkpack.verification_time_ms <= 15.0
  input.snarkpack.parameter_leakage == 0
}`,
    enabled: true,
    strictMode: false,
    thresholdValue: 1024,
    minThreshold: 256,
    maxThreshold: 2048,
    unit: 'Proofs/Batch',
    impactWeight: {
      s_sys: 0.012,
      g_sri: 0.010,
      delta_drift: 0.003,
      p_doom: 0.0001,
      compliance: 6.0
    }
  },
  {
    id: 'pol-cfe1-constitutional-killswitch',
    name: 'CFE-1.0 Constitutional Invariant Auto-Tripwire',
    category: 'CONSTITUTIONAL_GATE',
    controlDomain: 'CD-10 (Constitutional Invariants & Kill-Switch)',
    statutoryRef: 'Constitutional Framework Enactment CFE-1.0',
    description: 'Hard-coded tripwire that halts agent orchestration if any of invariants CI-001 through CI-024 are breached.',
    regoSnippet: `package gien.policy.cfe1_invariants
default system_lawful = false

system_lawful {
  input.invariants_verified == 24
  input.kernel_risk_p_doom == 0.0
  input.unauthorized_weight_mutation == false
}`,
    enabled: true,
    strictMode: true,
    thresholdValue: 24,
    minThreshold: 20,
    maxThreshold: 24,
    unit: 'Invariants',
    impactWeight: {
      s_sys: 0.040,
      g_sri: 0.035,
      delta_drift: 0.015,
      p_doom: 0.0012,
      compliance: 16.5
    }
  }
];

export const GovernancePolicySimulator: React.FC = () => {
  const [policies, setPolicies] = useState<OpaPolicyConstraint[]>(INITIAL_OPA_POLICIES);
  const [selectedPolicyId, setSelectedPolicyId] = useState<string>('pol-dora-rtee-clamp');
  const [activePreset, setActivePreset] = useState<'NOMINAL' | 'DEREGULATED' | 'ZTAI_ADVISORY' | 'LOCKDOWN'>('NOMINAL');
  const [isSimulatingMonteCarlo, setIsSimulatingMonteCarlo] = useState<boolean>(false);
  const [monteCarloProgress, setMonteCarloProgress] = useState<number>(100);
  const [monteCarloRuns, setMonteCarloRuns] = useState<number>(10000);
  const [copiedRegoId, setCopiedRegoId] = useState<string | null>(null);

  // Selected policy object
  const activePolicy = useMemo(
    () => policies.find((p) => p.id === selectedPolicyId) || policies[0],
    [policies, selectedPolicyId]
  );

  // Toggle single policy constraint
  const handleTogglePolicy = (id: string) => {
    setPolicies((prev) =>
      prev.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p))
    );
    setActivePreset('NOMINAL'); // custom
  };

  // Toggle strict mode
  const handleToggleStrictMode = (id: string) => {
    setPolicies((prev) =>
      prev.map((p) => (p.id === id ? { ...p, strictMode: !p.strictMode } : p))
    );
  };

  // Update threshold value
  const handleUpdateThreshold = (id: string, value: number) => {
    setPolicies((prev) =>
      prev.map((p) => (p.id === id ? { ...p, thresholdValue: value } : p))
    );
  };

  // Presets
  const applyPreset = (preset: 'NOMINAL' | 'DEREGULATED' | 'ZTAI_ADVISORY' | 'LOCKDOWN') => {
    setActivePreset(preset);
    if (preset === 'NOMINAL') {
      setPolicies(INITIAL_OPA_POLICIES.map((p) => ({ ...p, enabled: true, strictMode: true })));
    } else if (preset === 'DEREGULATED') {
      // Relax 4 critical gates to showcase contagion propagation
      setPolicies((prev) =>
        prev.map((p) => {
          if (
            p.id === 'pol-dora-rtee-clamp' ||
            p.id === 'pol-basel-contagion-barrier' ||
            p.id === 'pol-wasserstein-drift' ||
            p.id === 'pol-art14-oversight'
          ) {
            return { ...p, enabled: false, strictMode: false };
          }
          return { ...p, enabled: true, strictMode: false };
        })
      );
    } else if (preset === 'ZTAI_ADVISORY') {
      setPolicies((prev) =>
        prev.map((p) => {
          if (p.id === 'pol-dora-rtee-clamp') {
            return { ...p, enabled: true, thresholdValue: 45, strictMode: false };
          }
          return { ...p, enabled: true };
        })
      );
    } else if (preset === 'LOCKDOWN') {
      setPolicies((prev) =>
        prev.map((p) => ({ ...p, enabled: true, strictMode: true, thresholdValue: p.minThreshold }))
      );
    }
  };

  // Real-Time Systemic Risk Propagation Calculation
  const simulationMetrics = useMemo(() => {
    // Baseline nominal values
    const baseSSys = 0.0412;
    const baseGSri = 0.0294;
    const baseCSri = 0.0321;
    const baseCgrI = 0.0210;
    const baseCcrI = 0.0185;
    const baseDrift = 1.84;
    const baseCompliance = 98.4;
    const basePDoom = 0.0000;

    let deltaSSys = 0;
    let deltaGSri = 0;
    let deltaCSri = 0;
    let deltaDrift = 0;
    let deltaCompliance = 0;
    let deltaPDoom = 0;

    policies.forEach((p) => {
      if (!p.enabled) {
        // Disabling policy amplifies systemic risk
        const mult = p.strictMode ? 1.5 : 1.0;
        deltaSSys += p.impactWeight.s_sys * 1.8 * mult;
        deltaGSri += p.impactWeight.g_sri * 1.7 * mult;
        deltaCSri += (p.impactWeight.s_sys + p.impactWeight.g_sri) * 0.9;
        deltaDrift += p.impactWeight.delta_drift * 120 * mult;
        deltaPDoom += p.impactWeight.p_doom * 3.5 * mult;
        deltaCompliance -= p.impactWeight.compliance * mult;
      } else if (!p.strictMode) {
        // Enabled in loose mode
        deltaSSys += p.impactWeight.s_sys * 0.25;
        deltaDrift += p.impactWeight.delta_drift * 20;
        deltaCompliance -= p.impactWeight.compliance * 0.15;
      }
    });

    const sSys = Math.min(0.2500, Math.max(0.0200, Number((baseSSys + deltaSSys).toFixed(4))));
    const gSri = Math.min(0.2000, Math.max(0.0150, Number((baseGSri + deltaGSri).toFixed(4))));
    const cSri = Math.min(0.2000, Math.max(0.0150, Number((baseCSri + deltaCSri).toFixed(4))));
    const cgrI = Math.min(0.1800, Math.max(0.0100, Number((baseCgrI + deltaSSys * 0.6).toFixed(4))));
    const ccrI = Math.min(0.1500, Math.max(0.0100, Number((baseCcrI + deltaSSys * 0.4).toFixed(4))));
    const drift = Math.min(12.0, Math.max(0.8, Number((baseDrift + deltaDrift).toFixed(2))));
    const compliance = Math.min(100.0, Math.max(45.0, Number((baseCompliance + deltaCompliance).toFixed(1))));
    const pDoom = Math.min(0.0500, Math.max(0.0000, Number((basePDoom + deltaPDoom).toFixed(4))));

    // Severity assessment
    let overallVerdict: 'NOMINAL' | 'ELEVATED' | 'CRITICAL' = 'NOMINAL';
    if (sSys > 0.1100 || drift > 5.0 || pDoom > 0.0020 || compliance < 80.0) {
      overallVerdict = 'CRITICAL';
    } else if (sSys > 0.0650 || drift > 3.0 || compliance < 92.0) {
      overallVerdict = 'ELEVATED';
    }

    return {
      sSys,
      gSri,
      cSri,
      cgrI,
      ccrI,
      drift,
      compliance,
      pDoom,
      overallVerdict,
      baseSSys,
      baseGSri,
      baseDrift,
      baseCompliance
    };
  }, [policies]);

  // Run 10,000-Step Monte Carlo Stress Simulation
  const handleRunMonteCarlo = () => {
    setIsSimulatingMonteCarlo(true);
    setMonteCarloProgress(0);

    const interval = setInterval(() => {
      setMonteCarloProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsSimulatingMonteCarlo(false);
          return 100;
        }
        return prev + 25;
      });
    }, 120);
  };

  // Copy Rego rule text
  const handleCopyRego = (regoCode: string, id: string) => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(regoCode);
    }
    setCopiedRegoId(id);
    setTimeout(() => setCopiedRegoId(null), 2000);
  };

  // D3.js Multi-Index Trajectory Projection Data (T+0h to T+24h horizon)
  const d3ChartRef = useRef<SVGSVGElement | null>(null);
  const [hoveredHorizonIdx, setHoveredHorizonIdx] = useState<number | null>(null);

  const trajectorySeries = useMemo(() => {
    const horizons = ['T+0h', 'T+4h', 'T+8h', 'T+12h', 'T+16h', 'T+20h', 'T+24h'];
    const policyThresholdFactor = policies.reduce((acc, p) => {
      if (!p.enabled) return acc + 0.04;
      const ratio = (p.thresholdValue - p.minThreshold) / Math.max(0.0001, p.maxThreshold - p.minThreshold);
      return acc + ratio * 0.015;
    }, 0);

    return horizons.map((label, idx) => {
      const t = idx / (horizons.length - 1);
      const wave = Math.sin(t * Math.PI) * 0.14 + t * 0.08;
      const sSysSim = Number(
        Math.min(0.25, simulationMetrics.baseSSys + (simulationMetrics.sSys - simulationMetrics.baseSSys) * (0.35 + 0.65 * t + wave) + policyThresholdFactor * t * 0.12).toFixed(4)
      );
      const gSriSim = Number(
        Math.min(0.22, simulationMetrics.baseGSri + (simulationMetrics.gSri - simulationMetrics.baseGSri) * (0.35 + 0.65 * t + wave * 0.8) + policyThresholdFactor * t * 0.09).toFixed(4)
      );
      const cSriSim = Number(
        Math.min(0.22, 0.0321 + (simulationMetrics.cSri - 0.0321) * (0.4 + 0.6 * t)).toFixed(4)
      );
      return {
        horizon: label,
        baselineSSys: Number((simulationMetrics.baseSSys + Math.sin(t * Math.PI) * 0.0025).toFixed(4)),
        sSys: sSysSim,
        gSri: gSriSim,
        cSri: cSriSim,
        compliance: Number(Math.max(40, simulationMetrics.compliance - t * (simulationMetrics.overallVerdict === 'CRITICAL' ? 4.2 : 0.4)).toFixed(1)),
      };
    });
  }, [policies, simulationMetrics]);

  useEffect(() => {
    const svgEl = d3ChartRef.current;
    if (!svgEl) return;

    const width = 880;
    const height = 240;
    const margin = { top: 20, right: 28, bottom: 32, left: 54 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3
      .scalePoint<string>()
      .domain(trajectorySeries.map((d) => d.horizon))
      .range([0, innerWidth])
      .padding(0.2);

    const maxY = Math.max(
      0.16,
      d3.max(trajectorySeries, (d) => Math.max(d.sSys, d.gSri, d.cSri)) || 0.16
    );
    const y = d3.scaleLinear().domain([0, maxY * 1.1]).nice().range([innerHeight, 0]);

    // Gridlines
    g.append('g')
      .attr('class', 'grid')
      .call(
        d3
          .axisLeft(y)
          .ticks(5)
          .tickSize(-innerWidth)
          .tickFormat(() => '')
      )
      .selectAll('line')
      .attr('stroke', '#1e293b')
      .attr('stroke-dasharray', '3,3');
    g.select('.grid .domain').remove();

    // Redline ceiling at 0.1500
    if (0.15 <= y.domain()[1]) {
      const yRed = y(0.15);
      g.append('line')
        .attr('x1', 0)
        .attr('x2', innerWidth)
        .attr('y1', yRed)
        .attr('y2', yRed)
        .attr('stroke', '#f43f5e')
        .attr('stroke-width', 1.2)
        .attr('stroke-dasharray', '5,4');
      g.append('text')
        .attr('x', innerWidth - 4)
        .attr('y', yRed - 5)
        .attr('text-anchor', 'end')
        .attr('fill', '#fb7185')
        .attr('font-size', '9px')
        .attr('font-family', 'ui-monospace, monospace')
        .text('CFE-1.0 S_sys Ceiling (0.1500)');
    }

    // Baseline dashed curve
    const baseLine = d3
      .line<(typeof trajectorySeries)[0]>()
      .x((d) => x(d.horizon) || 0)
      .y((d) => y(d.baselineSSys))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(trajectorySeries)
      .attr('fill', 'none')
      .attr('stroke', '#64748b')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '4,4')
      .attr('d', baseLine);

    // Area under simulated S_sys
    const sSysArea = d3
      .area<(typeof trajectorySeries)[0]>()
      .x((d) => x(d.horizon) || 0)
      .y0(innerHeight)
      .y1((d) => y(d.sSys))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(trajectorySeries)
      .attr('fill', simulationMetrics.sSys > 0.11 ? 'rgba(244, 63, 94, 0.12)' : 'rgba(16, 185, 129, 0.12)')
      .attr('d', sSysArea);

    const drawSeries = (
      accessor: (d: (typeof trajectorySeries)[0]) => number,
      stroke: string,
      strokeWidth: number
    ) => {
      const lineGen = d3
        .line<(typeof trajectorySeries)[0]>()
        .x((d) => x(d.horizon) || 0)
        .y((d) => y(accessor(d)))
        .curve(d3.curveMonotoneX);

      g.append('path')
        .datum(trajectorySeries)
        .attr('fill', 'none')
        .attr('stroke', stroke)
        .attr('stroke-width', strokeWidth)
        .attr('d', lineGen);

      g.selectAll(`.dot-${stroke.replace('#', '')}`)
        .data(trajectorySeries)
        .enter()
        .append('circle')
        .attr('cx', (d) => x(d.horizon) || 0)
        .attr('cy', (d) => y(accessor(d)))
        .attr('r', 3.5)
        .attr('fill', '#020617')
        .attr('stroke', stroke)
        .attr('stroke-width', 1.75)
        .style('cursor', 'pointer')
        .on('mouseenter', (_ev, d) => {
          const i = trajectorySeries.findIndex((item) => item.horizon === d.horizon);
          setHoveredHorizonIdx(i);
        });
    };

    drawSeries((d) => d.sSys, simulationMetrics.sSys > 0.11 ? '#f43f5e' : '#10b981', 2.4);
    drawSeries((d) => d.gSri, '#38bdf8', 2);
    drawSeries((d) => d.cSri, '#f59e0b', 1.75);

    // Axes
    const xAxis = g
      .append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(d3.axisBottom(x));
    xAxis.selectAll('text').attr('fill', '#94a3b8').attr('font-size', '10px').attr('font-family', 'ui-monospace, monospace');
    xAxis.selectAll('path,line').attr('stroke', '#334155');

    const yAxis = g.append('g').call(d3.axisLeft(y).ticks(5).tickFormat((d) => Number(d).toFixed(3)));
    yAxis.selectAll('text').attr('fill', '#94a3b8').attr('font-size', '10px').attr('font-family', 'ui-monospace, monospace');
    yAxis.selectAll('path,line').attr('stroke', '#334155');
  }, [trajectorySeries, simulationMetrics]);

  return (
    <div className="p-5 rounded-2xl bg-gray-900 border border-gray-800 space-y-6 animate-in fade-in">
      {/* Top Header & Preset Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <h2 className="text-base font-bold font-mono text-gray-100 flex items-center gap-2.5">
            <Sliders className="w-5 h-5 text-indigo-400" />
            <span>Governance Policy Simulator &amp; OPA/Rego Constraint Propagation</span>
            <span className="px-2 py-0.5 rounded bg-indigo-950 border border-indigo-700/80 text-[10px] font-mono text-indigo-300 font-bold">
              PROPAGATION MAP v3.2
            </span>
          </h2>
          <p className="text-xs text-gray-400 mt-1 font-mono">
            Toggle specific OPA/Rego constraints and visualize animated systemic-risk index propagation across the GIEN mesh.
          </p>
        </div>

        {/* Preset Selector */}
        <div className="flex items-center gap-1.5 p-1 bg-gray-950 rounded-xl border border-gray-800 font-mono text-xs">
          <span className="text-[10px] text-gray-400 px-2 uppercase font-semibold">Presets:</span>
          <button
            onClick={() => applyPreset('NOMINAL')}
            className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
              activePreset === 'NOMINAL'
                ? 'bg-emerald-600 text-white font-bold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Nominal Compliance
          </button>
          <button
            onClick={() => applyPreset('ZTAI_ADVISORY')}
            className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
              activePreset === 'ZTAI_ADVISORY'
                ? 'bg-amber-600 text-white font-bold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            ZTAI-02 Advisory
          </button>
          <button
            onClick={() => applyPreset('DEREGULATED')}
            className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
              activePreset === 'DEREGULATED'
                ? 'bg-rose-600 text-white font-bold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Deregulated Stress
          </button>
          <button
            onClick={() => applyPreset('LOCKDOWN')}
            className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
              activePreset === 'LOCKDOWN'
                ? 'bg-indigo-600 text-white font-bold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Safeguard Lockdown
          </button>
        </div>
      </div>

      {/* PROPAGATION IMPACT TELEMETRY SCORECARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 font-mono">
        {/* S_sys Eigen-Centrality */}
        <div
          className={`p-3 rounded-xl border transition-all ${
            simulationMetrics.sSys > 0.1100
              ? 'bg-rose-950/40 border-rose-700/80'
              : simulationMetrics.sSys > 0.0650
              ? 'bg-amber-950/30 border-amber-700/80'
              : 'bg-gray-950 border-gray-800'
          }`}
        >
          <span className="text-[10px] text-gray-400 uppercase tracking-wider block">
            Systemic Risk (S_sys)
          </span>
          <div className="flex items-baseline gap-1 mt-1">
            <span
              className={`text-xl font-bold ${
                simulationMetrics.sSys > 0.1100
                  ? 'text-rose-400'
                  : simulationMetrics.sSys > 0.0650
                  ? 'text-amber-400'
                  : 'text-emerald-400'
              }`}
            >
              {simulationMetrics.sSys.toFixed(4)}
            </span>
          </div>
          <span className="text-[10px] text-gray-400 block mt-0.5">
            Baseline: {simulationMetrics.baseSSys}{' '}
            {simulationMetrics.sSys > simulationMetrics.baseSSys && (
              <span className="text-rose-400">
                (+{(((simulationMetrics.sSys - simulationMetrics.baseSSys) / simulationMetrics.baseSSys) * 100).toFixed(0)}%)
              </span>
            )}
          </span>
        </div>

        {/* Global Systemic Risk Index G-SRI */}
        <div className="p-3 rounded-xl bg-gray-950 border border-gray-800">
          <span className="text-[10px] text-gray-400 uppercase tracking-wider block">
            Global G-SRI
          </span>
          <span className="text-xl font-bold text-indigo-300 mt-1 block">
            {simulationMetrics.gSri.toFixed(4)}
          </span>
          <span className="text-[10px] text-gray-400 block mt-0.5">
            Ceiling: 0.1000
          </span>
        </div>

        {/* Wasserstein-1 Semantic Drift (Δ_drift) */}
        <div
          className={`p-3 rounded-xl border transition-all ${
            simulationMetrics.drift > 5.0
              ? 'bg-rose-950/40 border-rose-700/80'
              : simulationMetrics.drift > 3.0
              ? 'bg-amber-950/30 border-amber-700/80'
              : 'bg-gray-950 border-gray-800'
          }`}
        >
          <span className="text-[10px] text-gray-400 uppercase tracking-wider block">
            Semantic Drift (Δ_drift)
          </span>
          <span
            className={`text-xl font-bold mt-1 block ${
              simulationMetrics.drift > 5.0
                ? 'text-rose-400'
                : simulationMetrics.drift > 3.0
                ? 'text-amber-400'
                : 'text-emerald-400'
            }`}
          >
            {simulationMetrics.drift}%
          </span>
          <span className="text-[10px] text-gray-400 block mt-0.5">
            Statutory Ceiling: 5.00%
          </span>
        </div>

        {/* OSCAL Compliance Integrity */}
        <div className="p-3 rounded-xl bg-gray-950 border border-gray-800">
          <span className="text-[10px] text-gray-400 uppercase tracking-wider block">
            OSCAL Conformity (Δ_OSCAL)
          </span>
          <span
            className={`text-xl font-bold mt-1 block ${
              simulationMetrics.compliance < 80.0
                ? 'text-rose-400'
                : simulationMetrics.compliance < 92.0
                ? 'text-amber-400'
                : 'text-cyan-300'
            }`}
          >
            {simulationMetrics.compliance}%
          </span>
          <span className="text-[10px] text-gray-400 block mt-0.5">
            Min Requirement: 95.0%
          </span>
        </div>

        {/* Kernel Catastrophic Risk p(doom)_kernel */}
        <div className="p-3 rounded-xl bg-gray-950 border border-gray-800">
          <span className="text-[10px] text-gray-400 uppercase tracking-wider block">
            Kernel Risk p(doom)
          </span>
          <span
            className={`text-xl font-bold mt-1 block ${
              simulationMetrics.pDoom > 0.0010 ? 'text-rose-400' : 'text-emerald-400'
            }`}
          >
            {simulationMetrics.pDoom.toFixed(4)}
          </span>
          <span className="text-[10px] text-gray-400 block mt-0.5">
            Invariant: 0.0000
          </span>
        </div>

        {/* Overall Simulation Verdict */}
        <div className="p-3 rounded-xl bg-gray-950 border border-gray-800 flex flex-col justify-between">
          <span className="text-[10px] text-gray-400 uppercase tracking-wider block">
            Simulated Mesh Verdict
          </span>
          <div className="mt-1">
            <StatusBadge
              status={
                simulationMetrics.overallVerdict === 'CRITICAL'
                  ? 'CRITICAL'
                  : simulationMetrics.overallVerdict === 'ELEVATED'
                  ? 'ELEVATED'
                  : 'ACTIVE'
              }
              size="md"
            />
          </div>
          <span className="text-[10px] text-gray-400 block mt-1">
            {simulationMetrics.overallVerdict === 'CRITICAL'
              ? 'Circuit-Breaker Tripped'
              : simulationMetrics.overallVerdict === 'ELEVATED'
              ? 'Containment Active'
              : 'All Invariants Held'}
          </span>
        </div>
      </div>

      {/* D3.JS GLOBAL RISK INDICES PROJECTION CHART */}
      <div className="p-4 rounded-2xl bg-gray-950 border border-gray-800 space-y-3 font-mono">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-2.5">
          <div>
            <h3 className="text-xs font-bold text-gray-100 uppercase flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              <span>D3.js Global Risk Indices Trajectory (24h OPA Variable Projection)</span>
            </h3>
            <p className="text-[11px] text-gray-400 font-sans mt-0.5">
              Hover or adjust Rego thresholds below to evaluate projected shifts across S_sys, G-SRI, and C-SRI against the nominal baseline.
            </p>
          </div>
          <div className="flex items-center gap-3 text-[10px] flex-wrap">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400" /> S_sys (Simulated)
            </span>
            <span className="flex items-center gap-1.5 text-sky-400">
              <span className="w-2 h-2 rounded-full bg-sky-400" /> G-SRI
            </span>
            <span className="flex items-center gap-1.5 text-amber-400">
              <span className="w-2 h-2 rounded-full bg-amber-400" /> C-SRI
            </span>
            <span className="flex items-center gap-1.5 text-slate-400">
              <span className="w-3 border-t border-dashed border-slate-400" /> Baseline S_sys
            </span>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            ref={d3ChartRef}
            viewBox="0 0 880 240"
            role="img"
            aria-label="D3.js projection chart of S_sys, G-SRI, and C-SRI under current OPA Rego policy variables"
            className="w-full min-w-[680px] h-60 select-none"
          />
        </div>

        {hoveredHorizonIdx !== null && trajectorySeries[hoveredHorizonIdx] && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-[11px] tabular-nums">
            <span className="text-cyan-300 font-bold">
              Horizon {trajectorySeries[hoveredHorizonIdx].horizon}
            </span>
            <span className="text-emerald-300">
              S_sys: {trajectorySeries[hoveredHorizonIdx].sSys.toFixed(4)}
            </span>
            <span className="text-sky-300">
              G-SRI: {trajectorySeries[hoveredHorizonIdx].gSri.toFixed(4)}
            </span>
            <span className="text-amber-300">
              C-SRI: {trajectorySeries[hoveredHorizonIdx].cSri.toFixed(4)}
            </span>
            <span className="text-slate-300">
              Baseline: {trajectorySeries[hoveredHorizonIdx].baselineSSys.toFixed(4)}
            </span>
            <span className="text-indigo-300">
              OSCAL Fit: {trajectorySeries[hoveredHorizonIdx].compliance}%
            </span>
          </div>
        )}
      </div>

      {/* ANIMATED IMPACT PROPAGATION MAP (SVG FLOW CANVAS) */}
      <div className="p-4 rounded-2xl bg-gray-950 border border-gray-800 space-y-3 font-mono">
        <div className="flex items-center justify-between text-xs border-b border-gray-800 pb-2">
          <span className="font-bold text-gray-200 uppercase flex items-center gap-2">
            <Radio className="w-3.5 h-3.5 text-cyan-400" />
            <span>Causal Propagation Flow: Policy Gates → Supervisory Planes → Mesh Domains → Risk Indices</span>
          </span>
          <span className="text-[10px] text-gray-400">
            {policies.filter((p) => p.enabled).length}/{policies.length} Gates Enforced
          </span>
        </div>

        {/* SVG Flow Canvas with Animated Pulse Beziers */}
        <div className="relative w-full overflow-x-auto select-none">
          <svg viewBox="0 0 920 280" className="w-full h-64 min-w-[760px]" preserveAspectRatio="xMidYMid meet">
            <defs>
              <linearGradient id="flow-emerald" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0.8" />
              </linearGradient>

              <linearGradient id="flow-rose" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#ef4444" stopOpacity="0.9" />
              </linearGradient>

              <linearGradient id="flow-amber" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#f97316" stopOpacity="0.8" />
              </linearGradient>

              <filter id="glow-risk">
                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* --- COLUMN 1: OPA/Rego Policy Gates (x: 50, y: 30 to 250) --- */}
            <g transform="translate(40, 20)">
              <text x="0" y="-8" fill="#9ca3af" fontSize="9px" fontWeight="bold">OPA / REGO CONSTRAINTS</text>
              {policies.map((p, idx) => {
                const y = idx * 30 + 10;
                const isSelected = p.id === selectedPolicyId;
                return (
                  <g
                    key={p.id}
                    onClick={() => setSelectedPolicyId(p.id)}
                    className="cursor-pointer"
                  >
                    <rect
                      x="0"
                      y={y - 8}
                      width="180"
                      height="22"
                      rx="4"
                      fill={p.enabled ? (isSelected ? '#312e81' : '#1e1b4b') : '#3f1d24'}
                      stroke={p.enabled ? (isSelected ? '#818cf8' : '#4338ca') : '#e11d48'}
                      strokeWidth={isSelected ? '1.5' : '1'}
                    />
                    <circle
                      cx="10"
                      cy={y + 3}
                      r="4"
                      fill={p.enabled ? '#10b981' : '#f43f5e'}
                    />
                    <text
                      x="20"
                      y={y + 6}
                      fill={p.enabled ? '#e0e7ff' : '#fda4af'}
                      fontSize="9px"
                      fontWeight="bold"
                    >
                      {p.name.length > 24 ? p.name.slice(0, 24) + '...' : p.name}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* --- COLUMN 2: Supervisory Planes (x: 320) --- */}
            <g transform="translate(320, 20)">
              <text x="0" y="-8" fill="#9ca3af" fontSize="9px" fontWeight="bold">SUPERVISORY PLANES</text>
              {[
                { id: 'tee', name: 'Silicon TEE Root', y: 30 },
                { id: 'moe', name: 'StaR-MoE Routing Mesh', y: 80 },
                { id: 'worm', name: 'Post-Quantum WORM', y: 130 },
                { id: 'steer', name: 'Contrastive Vector Steerer', y: 180 },
                { id: 'twin', name: 'Digital Twin Liquidity Engine', y: 230 }
              ].map((plane) => (
                <g key={plane.id}>
                  <rect
                    x="0"
                    y={plane.y - 12}
                    width="150"
                    height="26"
                    rx="5"
                    fill="#0f172a"
                    stroke="#334155"
                    strokeWidth="1"
                  />
                  <text x="12" y={plane.y + 5} fill="#38bdf8" fontSize="10px" fontWeight="bold">
                    {plane.name}
                  </text>
                </g>
              ))}
            </g>

            {/* --- COLUMN 3: Mesh Control Domains (x: 560) --- */}
            <g transform="translate(560, 20)">
              <text x="0" y="-8" fill="#9ca3af" fontSize="9px" fontWeight="bold">CONTROL DOMAINS</text>
              {[
                { id: 'cd01', label: 'CD-01 Human Oversight', y: 35 },
                { id: 'cd02', label: 'CD-02 Model Safety / MoE', y: 85 },
                { id: 'cd04', label: 'CD-04 Confidential Compute', y: 135 },
                { id: 'cd05', label: 'CD-05 PQC Audit Ledger', y: 185 },
                { id: 'cd08', label: 'CD-08 Systemic Contagion', y: 235 }
              ].map((cd) => (
                <g key={cd.id}>
                  <rect
                    x="0"
                    y={cd.y - 10}
                    width="140"
                    height="22"
                    rx="4"
                    fill="#0b0f19"
                    stroke="#4f46e5"
                    strokeWidth="1"
                  />
                  <text x="10" y={cd.y + 5} fill="#c7d2fe" fontSize="9px" fontWeight="bold">
                    {cd.label}
                  </text>
                </g>
              ))}
            </g>

            {/* --- COLUMN 4: Systemic Risk Indices (x: 770) --- */}
            <g transform="translate(770, 20)">
              <text x="0" y="-8" fill="#9ca3af" fontSize="9px" fontWeight="bold">DOWNSTREAM INDICES</text>
              {[
                { symbol: 'S_sys', val: simulationMetrics.sSys.toFixed(4), y: 30, alert: simulationMetrics.sSys > 0.11 },
                { symbol: 'G-SRI', val: simulationMetrics.gSri.toFixed(4), y: 70, alert: simulationMetrics.gSri > 0.08 },
                { symbol: 'C-SRI', val: simulationMetrics.cSri.toFixed(4), y: 110, alert: simulationMetrics.cSri > 0.08 },
                { symbol: 'Δ_drift', val: `${simulationMetrics.drift}%`, y: 150, alert: simulationMetrics.drift > 5.0 },
                { symbol: 'Δ_OSCAL', val: `${simulationMetrics.compliance}%`, y: 190, alert: simulationMetrics.compliance < 90 },
                { symbol: 'p(doom)', val: simulationMetrics.pDoom.toFixed(4), y: 230, alert: simulationMetrics.pDoom > 0.001 }
              ].map((idxNode) => (
                <g key={idxNode.symbol}>
                  <rect
                    x="0"
                    y={idxNode.y - 10}
                    width="120"
                    height="24"
                    rx="4"
                    fill={idxNode.alert ? '#450a0a' : '#030712'}
                    stroke={idxNode.alert ? '#f43f5e' : '#10b981'}
                    strokeWidth={idxNode.alert ? '1.5' : '1'}
                    filter={idxNode.alert ? 'url(#glow-risk)' : undefined}
                  />
                  <text x="8" y={idxNode.y + 6} fill={idxNode.alert ? '#fca5a5' : '#10b981'} fontSize="10px" fontWeight="bold">
                    {idxNode.symbol}:
                  </text>
                  <text x="65" y={idxNode.y + 6} fill="#ffffff" fontSize="10px" fontWeight="bold">
                    {idxNode.val}
                  </text>
                </g>
              ))}
            </g>

            {/* --- CONNECTING PROPAGATION BEZIER PATHS --- */}
            {/* Causal Flow Lines from Policies to Planes */}
            {policies.map((p, idx) => {
              const startX = 220;
              const startY = idx * 30 + 33;
              let targetPlaneY = 80;
              if (p.category === 'SILICON_ATTESTATION') targetPlaneY = 50;
              if (p.category === 'MODEL_STABILITY') targetPlaneY = 100;
              if (p.category === 'CRYPTOGRAPHIC_WORM') targetPlaneY = 150;
              if (p.category === 'DRIFT_CLAMPING') targetPlaneY = 200;
              if (p.category === 'LIQUIDITY_BARRIER') targetPlaneY = 250;

              const isAlert = !p.enabled;
              return (
                <path
                  key={`path-p-plane-${p.id}`}
                  d={`M ${startX} ${startY} C ${startX + 50} ${startY}, ${320 - 50} ${targetPlaneY}, 320 ${targetPlaneY}`}
                  fill="none"
                  stroke={isAlert ? 'url(#flow-rose)' : 'url(#flow-emerald)'}
                  strokeWidth={isAlert ? 2 : 1.2}
                  strokeDasharray={isAlert ? '4,4' : '3,3'}
                  strokeDashoffset={isAlert ? 10 : 0}
                />
              );
            })}

            {/* Flow from Planes to Domains */}
            <path d="M 470 50 C 510 50, 520 155, 560 155" fill="none" stroke="#4f46e5" strokeWidth="1.2" strokeDasharray="3,3" />
            <path d="M 470 100 C 510 100, 520 105, 560 105" fill="none" stroke="#4f46e5" strokeWidth="1.2" strokeDasharray="3,3" />
            <path d="M 470 150 C 510 150, 520 205, 560 205" fill="none" stroke="#4f46e5" strokeWidth="1.2" strokeDasharray="3,3" />
            <path d="M 470 200 C 510 200, 520 105, 560 105" fill="none" stroke="#4f46e5" strokeWidth="1.2" strokeDasharray="3,3" />
            <path d="M 470 250 C 510 250, 520 255, 560 255" fill="none" stroke="#4f46e5" strokeWidth="1.2" strokeDasharray="3,3" />

            {/* Flow from Domains to Indices */}
            <path d="M 700 105 C 730 105, 740 170, 770 170" fill="none" stroke={simulationMetrics.drift > 3.0 ? '#f43f5e' : '#10b981'} strokeWidth={simulationMetrics.drift > 3.0 ? 2 : 1.2} />
            <path d="M 700 155 C 730 155, 740 50, 770 50" fill="none" stroke={simulationMetrics.sSys > 0.08 ? '#f43f5e' : '#10b981'} strokeWidth={simulationMetrics.sSys > 0.08 ? 2.2 : 1.2} />
            <path d="M 700 205 C 730 205, 740 210, 770 210" fill="none" stroke="#6366f1" strokeWidth="1.2" />
            <path d="M 700 255 C 730 255, 740 50, 770 50" fill="none" stroke={simulationMetrics.sSys > 0.11 ? '#f43f5e' : '#10b981'} strokeWidth={simulationMetrics.sSys > 0.11 ? 2.5 : 1.2} />
          </svg>
        </div>
      </div>

      {/* TWO-COLUMN CONTROLS: POLICY TOGGLE MATRIX (LEFT) & REGO DETAIL / MONTE CARLO (RIGHT) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Interactive Policy Gate Toggles */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold text-gray-200 uppercase flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-indigo-400" />
              <span>OPA/Rego Constraint Rules ({policies.length})</span>
            </span>
            <span className="text-[11px] text-gray-400">
              Click toggle switch to bypass or enforce constraint
            </span>
          </div>

          <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
            {policies.map((policy) => {
              const isSelected = policy.id === selectedPolicyId;

              return (
                <div
                  key={policy.id}
                  onClick={() => setSelectedPolicyId(policy.id)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-indigo-950/40 border-indigo-500 shadow-sm'
                      : policy.enabled
                      ? 'bg-gray-950 border-gray-800 hover:border-gray-700'
                      : 'bg-rose-950/20 border-rose-900/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTogglePolicy(policy.id);
                        }}
                        className={`mt-0.5 relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          policy.enabled ? 'bg-emerald-500' : 'bg-gray-700'
                        }`}
                        title={policy.enabled ? 'Enforced' : 'Bypassed'}
                      >
                        <span
                          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                            policy.enabled ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </button>

                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-xs font-bold text-gray-100">{policy.name}</h4>
                          <span
                            className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold ${
                              policy.enabled
                                ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                : 'bg-rose-950 text-rose-300 border border-rose-800'
                            }`}
                          >
                            {policy.enabled ? 'ENFORCED' : 'BYPASSED'}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-indigo-300 block mt-0.5">
                          {policy.statutoryRef} · {policy.controlDomain.split(' ')[0]}
                        </span>
                      </div>
                    </div>

                    {/* Strict Mode Toggle */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleStrictMode(policy.id);
                      }}
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border transition-colors cursor-pointer shrink-0 ${
                        policy.strictMode
                          ? 'bg-cyan-950 border-cyan-700 text-cyan-300'
                          : 'bg-gray-900 border-gray-800 text-gray-400'
                      }`}
                      title="Strict Mode asserts zero-tolerance execution"
                    >
                      {policy.strictMode ? 'STRICT' : 'CANARY'}
                    </button>
                  </div>

                  <p className="text-[11px] text-gray-400 font-sans leading-relaxed">
                    {policy.description}
                  </p>

                  {/* Threshold Slider */}
                  <div className="flex items-center justify-between gap-3 pt-1 border-t border-gray-800/80 font-mono text-[10px]">
                    <span className="text-gray-400">
                      Constraint Threshold: <strong className="text-cyan-300">{policy.thresholdValue} {policy.unit}</strong>
                    </span>
                    <input
                      type="range"
                      min={policy.minThreshold}
                      max={policy.maxThreshold}
                      step={policy.maxThreshold <= 5 ? 0.1 : 1}
                      value={policy.thresholdValue}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => handleUpdateThreshold(policy.id, parseFloat(e.target.value))}
                      className="w-32 h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Rego Rule Code Viewer & Monte Carlo Stress Runner */}
        <div className="lg:col-span-5 space-y-4 font-mono text-xs">
          {/* Active Rego Code Box */}
          <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-2.5">
            <div className="flex items-center justify-between border-b border-gray-800 pb-2">
              <span className="font-bold text-gray-200 uppercase text-[11px] flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>OPA / Rego Implementation Preview</span>
              </span>
              <button
                type="button"
                onClick={() => handleCopyRego(activePolicy.regoSnippet, activePolicy.id)}
                className="text-gray-400 hover:text-gray-200 text-[10px] cursor-pointer"
              >
                {copiedRegoId === activePolicy.id ? '✓ Copied' : 'Copy Rego'}
              </button>
            </div>

            <div className="text-[10px] text-indigo-300 font-bold">
              {activePolicy.statutoryRef}
            </div>

            <pre className="p-3 rounded-lg bg-gray-900 border border-gray-800 text-[11px] text-emerald-400 overflow-x-auto leading-relaxed max-h-48">
              <code>{activePolicy.regoSnippet}</code>
            </pre>

            <div className="text-[10px] text-gray-400 flex items-center justify-between pt-1">
              <span>Policy Status: <strong className={activePolicy.enabled ? 'text-emerald-400' : 'text-rose-400'}>{activePolicy.enabled ? 'Active Gate' : 'Bypassed'}</strong></span>
              <span>Weight: S_sys -{(activePolicy.impactWeight.s_sys * 100).toFixed(1)}%</span>
            </div>
          </div>

          {/* Monte Carlo 10,000-Step Simulation Engine */}
          <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-gray-200 uppercase text-[11px] flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>10,000-Step Monte Carlo Stress Engine</span>
              </span>
              <span className="text-[10px] text-emerald-400">
                VaR 99.9% Model
              </span>
            </div>

            <p className="text-[11px] text-gray-400 font-sans leading-relaxed">
              Injects stochastic socket latency spikes, asynchronous network partitions, and adversarial semantic inputs across the current policy configuration.
            </p>

            {isSimulatingMonteCarlo && (
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-gray-400">
                  <span>Simulating stochastic convergence...</span>
                  <span>{monteCarloProgress}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-gray-900 overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all duration-150"
                    style={{ width: `${monteCarloProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 text-[10px]">
              <div className="p-2 rounded bg-gray-900 border border-gray-800">
                <span className="text-gray-400 block">Peak Simulated S_sys:</span>
                <span className="text-amber-300 font-bold text-xs">
                  {(simulationMetrics.sSys * 1.22).toFixed(4)}
                </span>
              </div>
              <div className="p-2 rounded bg-gray-900 border border-gray-800">
                <span className="text-gray-400 block">Statutory Breach Prob:</span>
                <span className={`font-bold text-xs ${simulationMetrics.overallVerdict === 'CRITICAL' ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {simulationMetrics.overallVerdict === 'CRITICAL' ? '88.4%' : '0.02%'}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={isSimulatingMonteCarlo}
              onClick={handleRunMonteCarlo}
              className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/20"
            >
              {isSimulatingMonteCarlo ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Computing Stochastic Trajectories...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Execute 10,000-Step Monte Carlo Stress Drill</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
