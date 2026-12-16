import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import {
  ShieldAlert,
  AlertTriangle,
  Activity,
  CheckCircle2,
  Zap,
  RefreshCw,
  Sliders,
  Volume2,
  Lock,
  ArrowUpRight,
  TrendingUp,
  Info
} from 'lucide-react';
import { useGovernance } from '../../contexts/GovernanceContext';
import { StatusBadge } from './StatusBadge';

export interface ThreatVector {
  id: string;
  name: string;
  category: 'AUTONOMOUS_DRIFT' | 'FINANCIAL_CONTAGION' | 'HARDWARE_RTEE' | 'MODEL_ENTROPY' | 'TREATY_GAP';
  severity: 'NOMINAL' | 'ELEVATED' | 'CRITICAL';
  currentScore: number; // 0 to 100
  delta1h: number; // e.g. +3.4%
  primaryIndex: string; // e.g. "S_sys", "C-SRI"
  affectedEnclaves: number;
  statutoryRef: string;
  remediationAction: string;
}

export const INITIAL_THREAT_VECTORS: ThreatVector[] = [
  {
    id: 'tv-s-sys-surge',
    name: 'Inter-Firm Agentic Coupling Surge (S_sys)',
    category: 'AUTONOMOUS_DRIFT',
    severity: 'ELEVATED',
    currentScore: 41.2,
    delta1h: 2.4,
    primaryIndex: 'S_sys (0.0412 / 0.1500)',
    affectedEnclaves: 14,
    statutoryRef: 'EU AI Act Art. 14 / SR 11-7',
    remediationAction: 'Contrastive semantic vector steering clamp armed'
  },
  {
    id: 'tv-c-sri-contagion',
    name: 'Cross-Jurisdictional Liquidity Cascade (C-SRI)',
    category: 'FINANCIAL_CONTAGION',
    severity: 'NOMINAL',
    currentScore: 31.8,
    delta1h: -1.2,
    primaryIndex: 'C-SRI (0.0318 / 0.0800)',
    affectedEnclaves: 6,
    statutoryRef: 'Basel IV Pillar 2 ICAAP / SR 26-2',
    remediationAction: 'Prudential liquidity buffer neutral'
  },
  {
    id: 'tv-star-moe-entropy',
    name: 'StaR-MoE Routing Entropy Variance (H_route)',
    category: 'MODEL_ENTROPY',
    severity: 'NOMINAL',
    currentScore: 18.5,
    delta1h: -4.8,
    primaryIndex: 'H_route (4.187 / 4.200 nats)',
    affectedEnclaves: 2,
    statutoryRef: 'HKMA FEAT Principle 3',
    remediationAction: 'Load-balancing coefficient α_bal at 0.025'
  },
  {
    id: 'tv-rtee-attestation',
    name: 'Confidential RTEE Jitter & Side-Channel',
    category: 'HARDWARE_RTEE',
    severity: 'ELEVATED',
    currentScore: 54.0,
    delta1h: 6.1,
    primaryIndex: 'GIEN-ZTAI-02 (89% patched)',
    affectedEnclaves: 2084,
    statutoryRef: 'DORA Art. 9 / NIST AI 600-1',
    remediationAction: 'Constant-time speculative decoding microcode rollout'
  },
  {
    id: 'tv-treaty-invariants',
    name: 'Constitutional Invariant Drift (CI-001..024)',
    category: 'TREATY_GAP',
    severity: 'NOMINAL',
    currentScore: 8.2,
    delta1h: 0.0,
    primaryIndex: 'p(doom)_kernel (0.0000)',
    affectedEnclaves: 0,
    statutoryRef: 'Protocol SGR-028 / CFE-1.0',
    remediationAction: 'TLA+ inductive proofs valid across all 24 invariants'
  }
];

export const SystemicRiskAlert: React.FC = () => {
  const { role, recordAuditEvent } = useGovernance();
  const svgRef = useRef<SVGSVGElement>(null);
  const [threatVectors, setThreatVectors] = useState<ThreatVector[]>(INITIAL_THREAT_VECTORS);
  const [selectedVector, setSelectedVector] = useState<ThreatVector | null>(INITIAL_THREAT_VECTORS[0]);
  const [isSimulatingSurge, setIsSimulatingSurge] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>(new Date().toISOString().substring(11, 19) + ' UTC');

  // Compute composite systemic threat score (0 to 100)
  const compositeThreatScore = useMemo(() => {
    const total = threatVectors.reduce((acc, tv) => acc + tv.currentScore, 0);
    return Math.round(total / threatVectors.length);
  }, [threatVectors]);

  // Determine threat level state
  const threatLevelMeta = useMemo(() => {
    if (compositeThreatScore < 25) {
      return { level: 'NOMINAL', color: '#10B981', label: 'Condition Green (Nominal Mesh)', badge: 'DEFCON 5' };
    } else if (compositeThreatScore < 45) {
      return { level: 'GUARDED', color: '#06B6D4', label: 'Condition Cyan (Guarded Vigilance)', badge: 'DEFCON 4' };
    } else if (compositeThreatScore < 70) {
      return { level: 'ELEVATED', color: '#F59E0B', label: 'Condition Amber (Elevated Telemetry)', badge: 'DEFCON 3' };
    } else {
      return { level: 'CRITICAL', color: '#F43F5E', label: 'Condition Red (Critical Systemic Risk)', badge: 'DEFCON 1' };
    }
  }, [compositeThreatScore]);

  // Real-time subtle fluctuation or surge simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setThreatVectors((prev) =>
        prev.map((tv) => {
          const jitter = isSimulatingSurge
            ? (Math.random() * 4 + 1)
            : ((Math.random() - 0.49) * 1.5);
          const nextScore = Math.max(5, Math.min(98, +(tv.currentScore + jitter).toFixed(1)));
          const nextSeverity = nextScore >= 65 ? 'CRITICAL' : nextScore >= 40 ? 'ELEVATED' : 'NOMINAL';
          return {
            ...tv,
            currentScore: nextScore,
            severity: nextSeverity
          };
        })
      );
      setLastUpdated(new Date().toISOString().substring(11, 19) + ' UTC');
    }, 3200);

    return () => clearInterval(interval);
  }, [isSimulatingSurge]);

  // D3.js Gauge and Radar Threat Visualization
  useEffect(() => {
    if (!svgRef.current) return;

    const width = 360;
    const height = 220;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const g = svg
      .append('g')
      .attr('transform', `translate(${width / 2}, ${height - 30})`);

    // Radius parameters for radial threat arc
    const innerRadius = 90;
    const outerRadius = 125;

    // Background arc (full 180 degrees: -PI/2 to PI/2)
    const arcBg = d3
      .arc()
      .innerRadius(innerRadius)
      .outerRadius(outerRadius)
      .startAngle(-Math.PI / 2)
      .endAngle(Math.PI / 2)
      .cornerRadius(6);

    g.append('path')
      .attr('d', arcBg as unknown as string)
      .attr('fill', '#1F2937'); // Gray-800

    // Gradient definition for gauge arc
    const defs = svg.append('defs');
    const gradient = defs
      .append('linearGradient')
      .attr('id', 'threat-gauge-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '0%');

    gradient.append('stop').attr('offset', '0%').attr('stop-color', '#10B981');
    gradient.append('stop').attr('offset', '35%').attr('stop-color', '#06B6D4');
    gradient.append('stop').attr('offset', '70%').attr('stop-color', '#F59E0B');
    gradient.append('stop').attr('offset', '100%').attr('stop-color', '#F43F5E');

    // Foreground active threat arc
    const targetAngle = -Math.PI / 2 + (compositeThreatScore / 100) * Math.PI;
    const arcFg = d3
      .arc()
      .innerRadius(innerRadius)
      .outerRadius(outerRadius)
      .startAngle(-Math.PI / 2)
      .endAngle(targetAngle)
      .cornerRadius(6);

    g.append('path')
      .attr('d', arcFg as unknown as string)
      .attr('fill', 'url(#threat-gauge-gradient)')
      .transition()
      .duration(750)
      .attrTween('d', function () {
        const interpolate = d3.interpolate(-Math.PI / 2, targetAngle);
        return function (t) {
          const dynamicArc = d3
            .arc()
            .innerRadius(innerRadius)
            .outerRadius(outerRadius)
            .startAngle(-Math.PI / 2)
            .endAngle(interpolate(t))
            .cornerRadius(6);
          return dynamicArc as unknown as string;
        };
      });

    // Needle pivot circle
    g.append('circle')
      .attr('r', 8)
      .attr('fill', threatLevelMeta.color)
      .attr('stroke', '#030712')
      .attr('stroke-width', 3);

    // Needle pointer line
    const needleLength = 80;
    const needleAngle = -Math.PI / 2 + (compositeThreatScore / 100) * Math.PI;
    const needleX = Math.cos(needleAngle) * needleLength;
    const needleY = Math.sin(needleAngle) * needleLength;

    g.append('line')
      .attr('x1', 0)
      .attr('y1', 0)
      .attr('x2', needleX)
      .attr('y2', needleY)
      .attr('stroke', '#F9FAFB')
      .attr('stroke-width', 2.5)
      .attr('stroke-linecap', 'round')
      .attr('filter', 'drop-shadow(0px 2px 4px rgba(0,0,0,0.6))');

    // Scale tick marks (0%, 25%, 50%, 75%, 100%)
    const ticks = [0, 25, 50, 75, 100];
    ticks.forEach((tickVal) => {
      const angle = -Math.PI / 2 + (tickVal / 100) * Math.PI;
      const x1 = Math.cos(angle) * (outerRadius + 3);
      const y1 = Math.sin(angle) * (outerRadius + 3);
      const x2 = Math.cos(angle) * (outerRadius + 8);
      const y2 = Math.sin(angle) * (outerRadius + 8);

      g.append('line')
        .attr('x1', x1)
        .attr('y1', y1)
        .attr('x2', x2)
        .attr('y2', y2)
        .attr('stroke', '#6B7280')
        .attr('stroke-width', 1.5);

      const labelX = Math.cos(angle) * (outerRadius + 18);
      const labelY = Math.sin(angle) * (outerRadius + 18);

      g.append('text')
        .attr('x', labelX)
        .attr('y', labelY + 3)
        .attr('text-anchor', 'middle')
        .attr('fill', '#9CA3AF')
        .attr('font-size', '9px')
        .attr('font-family', 'monospace')
        .text(`${tickVal}`);
    });
  }, [compositeThreatScore, threatLevelMeta]);

  const handleSimulateSurgeToggle = () => {
    const nextState = !isSimulatingSurge;
    setIsSimulatingSurge(nextState);
    void recordAuditEvent({
      eventType: 'USER_INTERVENTION',
      severity: nextState ? 'CRITICAL' : 'NOMINAL',
      targetResource: 'SYSTEMIC_RISK_THREAT_SURGE_ENGINE',
      actionSummary: `${nextState ? 'ENGAGED' : 'STAND-DOWN'} simulated multi-vector systemic risk surge under ${role.toUpperCase()} role.`
    });
  };

  const handleApplyContainmentClamp = () => {
    setThreatVectors((prev) =>
      prev.map((tv) => ({
        ...tv,
        currentScore: Math.max(8, Math.round(tv.currentScore * 0.65)),
        severity: 'NOMINAL',
        delta1h: -12.4
      }))
    );
    void recordAuditEvent({
      eventType: 'USER_INTERVENTION',
      severity: 'NOMINAL',
      targetResource: 'ALL_ACTIVE_THREAT_VECTORS',
      actionSummary: `Applied algorithmic containment clamp across all 5 systemic threat vectors. Score reduced by 35%.`
    });
  };

  return (
    <div className="p-5 rounded-2xl bg-gray-900 border border-gray-800 shadow-xl space-y-5 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-800 pb-4">
        <div className="flex items-center gap-3">
          <div
            className="p-2.5 rounded-xl border flex items-center justify-center transition-colors"
            style={{
              backgroundColor: `${threatLevelMeta.color}15`,
              borderColor: `${threatLevelMeta.color}40`,
              color: threatLevelMeta.color
            }}
          >
            <ShieldAlert className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold tracking-tight text-gray-100 uppercase font-mono">
                Systemic Risk Threat Alert & Threat Level Radar
              </h3>
              <span
                className="px-2 py-0.5 rounded text-[10px] font-mono font-bold border"
                style={{
                  backgroundColor: `${threatLevelMeta.color}20`,
                  color: threatLevelMeta.color,
                  borderColor: `${threatLevelMeta.color}50`
                }}
              >
                {threatLevelMeta.badge}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              D3.js real-time multi-dimensional threat gauge tracking autonomous drift, systemic contagion, and hardware enclaves
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleSimulateSurgeToggle}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors border ${
              isSimulatingSurge
                ? 'bg-rose-950 text-rose-300 border-rose-700 animate-pulse'
                : 'bg-gray-800 hover:bg-gray-700 text-gray-300 border-gray-700'
            }`}
            title="Toggle simulated systemic risk anomaly surge"
          >
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>{isSimulatingSurge ? 'HALT SURGE DRILL' : 'SIMULATE SURGE'}</span>
          </button>

          <button
            onClick={handleApplyContainmentClamp}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/40 text-xs font-mono font-medium transition-all"
            title="Deploy automated semantic clamping across all vectors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>DEPLOY CLAMP</span>
          </button>
        </div>
      </div>

      {/* Main Grid: D3 Gauge (Left) + Threat Vector Detail List (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Left: D3 Gauge Chart */}
        <div className="lg:col-span-5 p-4 rounded-xl bg-gray-950 border border-gray-800 flex flex-col items-center justify-center space-y-2">
          <div className="w-full flex items-center justify-between text-[11px] font-mono text-gray-400 px-2">
            <span>D3.js Threat Arc</span>
            <span>Sync: {lastUpdated}</span>
          </div>

          <div className="relative">
            <svg
              ref={svgRef}
              width={360}
              height={200}
              className="overflow-visible"
              viewBox="0 0 360 200"
            />
            {/* Center Gauge Reading */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-center pointer-events-none">
              <span className="text-3xl font-extrabold font-mono text-gray-100">
                {compositeThreatScore}
              </span>
              <span className="text-xs font-mono text-gray-400">/100</span>
              <div
                className="text-xs font-mono font-bold mt-0.5 tracking-wider uppercase"
                style={{ color: threatLevelMeta.color }}
              >
                {threatLevelMeta.label}
              </div>
            </div>
          </div>

          <div className="w-full pt-2 border-t border-gray-800/80 flex items-center justify-around text-[10px] font-mono text-gray-400">
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>0–24 Nominal</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              <span>25–44 Guarded</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span>45–69 Elevated</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-400" />
              <span>70+ Critical</span>
            </div>
          </div>
        </div>

        {/* Right: Threat Vectors Interactive Table */}
        <div className="lg:col-span-7 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-gray-400 px-1">
            <span>ACTIVE SYSTEMIC RISK THREAT VECTORS (5)</span>
            <span className="text-[11px] text-indigo-400">Select vector for drill-down</span>
          </div>

          <div className="space-y-2">
            {threatVectors.map((tv) => {
              const isSelected = selectedVector?.id === tv.id;
              const isCritical = tv.severity === 'CRITICAL';
              const isElevated = tv.severity === 'ELEVATED';

              return (
                <div
                  key={tv.id}
                  onClick={() => setSelectedVector(tv)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-950/40 border-indigo-600 shadow-sm shadow-indigo-600/20'
                      : 'bg-gray-950 border-gray-800 hover:border-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-mono">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isCritical
                            ? 'bg-rose-400 animate-ping'
                            : isElevated
                            ? 'bg-amber-400'
                            : 'bg-emerald-400'
                        }`}
                      />
                      <span className="font-bold text-gray-200">{tv.name}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs font-bold ${
                          isCritical
                            ? 'text-rose-400'
                            : isElevated
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                        }`}
                      >
                        {tv.currentScore}/100
                      </span>
                      <span
                        className={`text-[10px] ${
                          tv.delta1h > 0 ? 'text-rose-400' : 'text-emerald-400'
                        }`}
                      >
                        {tv.delta1h > 0 ? `+${tv.delta1h}%` : `${tv.delta1h}%`}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 mt-2 pt-1 border-t border-gray-800/60 text-[11px] font-mono text-gray-400">
                    <div>
                      <span>Telemetry: </span>
                      <strong className="text-gray-200">{tv.primaryIndex}</strong>
                    </div>
                    <div>
                      <span>Enclaves: </span>
                      <span className="text-cyan-300 font-bold">{tv.affectedEnclaves}</span>
                    </div>
                    <div>
                      <span>Statutory: </span>
                      <span className="text-indigo-300">{tv.statutoryRef}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Drill-down detail drawer for selected threat vector */}
          {selectedVector && (
            <div className="p-3.5 rounded-xl bg-gray-950/90 border border-indigo-900/60 text-xs font-mono space-y-1.5 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <span className="font-bold text-indigo-300 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Remediation Protocol: {selectedVector.name}</span>
                </span>
                <span className="text-[10px] text-gray-400">Category: {selectedVector.category}</span>
              </div>
              <p className="text-gray-300 text-[11px] leading-relaxed">
                {selectedVector.remediationAction}. Cross-referenced against <strong>{selectedVector.statutoryRef}</strong> with automated OPA-Rego circuit-breakers active.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
