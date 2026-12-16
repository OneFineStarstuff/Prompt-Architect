import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Calendar, Clock, AlertCircle, CheckCircle2, ChevronRight, Filter, ZoomIn, RotateCcw, ShieldCheck, ExternalLink, FileDown } from 'lucide-react';
import { exportMilestoneTimelinePDF } from '../../utils/reportExporter';
import { useToast } from './Toast';

export interface Milestone {
  id: string;
  code: string;
  name: string;
  category: 'Banking & Model Risk' | 'Cybersecurity & Resilience' | 'AI & Systemic Risk';
  targetDate: Date;
  status: 'COMPLETED' | 'ON_TRACK' | 'UPCOMING' | 'AT_RISK';
  authority: string;
  score: string;
  summary: string;
  keyArtifacts: string[];
  opaRules: number;
  criticality: 'CRITICAL' | 'HIGH' | 'MEDIUM';
}

export const MILESTONE_DATA: Milestone[] = [
  {
    id: 'ms-sr117',
    code: 'SR 11-7 / SR 26-2',
    name: 'Fed/OCC Model Risk Management Audit',
    category: 'Banking & Model Risk',
    targetDate: new Date('2026-06-30T00:00:00Z'),
    status: 'COMPLETED',
    authority: 'US Federal Reserve / OCC',
    score: '98.1%',
    summary: 'Comprehensive validation of autonomous agent decision boundaries, challenger model benchmark suite, and continuous drift monitoring.',
    keyArtifacts: ['Model Validation Dossier v3.2', 'Challenger Variance Report', 'Negative Constraint Audit'],
    opaRules: 31,
    criticality: 'CRITICAL'
  },
  {
    id: 'ms-eu-ai-act',
    code: 'EU AI Act Art. 51-55',
    name: 'GPAI Systemic Risk Compliance Enforcement',
    category: 'AI & Systemic Risk',
    targetDate: new Date('2026-08-02T00:00:00Z'),
    status: 'COMPLETED',
    authority: 'European AI Office',
    score: '96.2%',
    summary: 'Mandatory registration for frontier models (>10^26 FLOPs), adversarial red-teaming reports, and downstream supply-chain documentation.',
    keyArtifacts: ['Article 53 Technical File', 'Red-Teaming Evaluation Bundle', 'Copyright Policy Schema'],
    opaRules: 47,
    criticality: 'CRITICAL'
  },
  {
    id: 'ms-nis2',
    code: 'NIS2 Directive',
    name: 'EU Network & Information Security Transposition',
    category: 'Cybersecurity & Resilience',
    targetDate: new Date('2026-10-17T00:00:00Z'),
    status: 'ON_TRACK',
    authority: 'ENISA / Member State CSIRTs',
    score: '98.5%',
    summary: 'Critical infrastructure supply-chain security verification, 24h incident early warning telemetry, and board-level cyber accountability.',
    keyArtifacts: ['Critical Entity Registration', '24h CSIRT Broadcast Hook', 'Supply Chain Attestation Log'],
    opaRules: 28,
    criticality: 'HIGH'
  },
  {
    id: 'ms-dora',
    code: 'DORA Regulation',
    name: 'Digital Operational Resilience Act Enforcement',
    category: 'Cybersecurity & Resilience',
    targetDate: new Date('2026-11-15T00:00:00Z'),
    status: 'ON_TRACK',
    authority: 'EBA / ESMA / EIOPA',
    score: '99.1%',
    summary: 'Mandatory Threat-Led Penetration Testing (TLPT), ICT third-party provider concentration tracking, and multi-region failover resilience.',
    keyArtifacts: ['TLPT Execution Log', 'ICT Third-Party Register', 'Disaster Recovery RTO/RPO Proofs'],
    opaRules: 42,
    criticality: 'CRITICAL'
  },
  {
    id: 'ms-iso42001',
    code: 'ISO/IEC 42001:2023',
    name: 'AI Management System Annual Surveillance',
    category: 'AI & Systemic Risk',
    targetDate: new Date('2026-12-15T00:00:00Z'),
    status: 'UPCOMING',
    authority: 'Accredited Registrar / ANAB',
    score: '97.0%',
    summary: 'Surveillance audit of organizational AI objectives, risk treatment plan, and continuous improvement metrics under Clauses 6-10.',
    keyArtifacts: ['AIMS Internal Audit Report', 'Statement of Applicability v2', 'Impact Assessment (ISO 42005)'],
    opaRules: 39,
    criticality: 'HIGH'
  },
  {
    id: 'ms-basel4',
    code: 'Basel III / IV',
    name: 'BCBS 239 & Model Output Floors',
    category: 'Banking & Model Risk',
    targetDate: new Date('2027-01-01T00:00:00Z'),
    status: 'UPCOMING',
    authority: 'Basel Committee / National Supervisors',
    score: '97.4%',
    summary: 'Capital adequacy floor compliance, automated risk data aggregation, and real-time stress test reporting across financial hubs.',
    keyArtifacts: ['BCBS Risk Data Schema', 'Output Floor Simulation Deck', 'Supervisory Pillar 2 Review'],
    opaRules: 58,
    criticality: 'CRITICAL'
  }
];

export const ComplianceMilestoneTimeline: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(MILESTONE_DATA[2]); // Default NIS2
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [containerWidth, setContainerWidth] = useState<number>(800);
  const [isExportingPDF, setIsExportingPDF] = useState<boolean>(false);
  const { addToast } = useToast();

  const handleExportPDF = () => {
    setIsExportingPDF(true);
    addToast('Generating cryptographically signed Compliance Milestones PDF Dossier...', 'info');
    try {
      exportMilestoneTimelinePDF(filteredData, selectedMilestone?.id);
      addToast('Signed Compliance Milestone Dossier PDF generated successfully.', 'success');
    } catch (err) {
      console.error(err);
      addToast('Failed to generate PDF dossier.', 'error');
    } finally {
      setIsExportingPDF(false);
    }
  };

  const filteredData = filterCategory === 'ALL' 
    ? MILESTONE_DATA 
    : MILESTONE_DATA.filter(m => m.category === filterCategory);

  // Resize observer
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          setContainerWidth(entry.contentRect.width);
        }
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // D3 Horizontal Timeline Chart Render
  useEffect(() => {
    if (!containerRef.current || containerWidth <= 0) return;

    // Clear previous SVG
    d3.select(containerRef.current).selectAll('*').remove();

    const margin = { top: 40, right: 40, bottom: 40, left: 40 };
    const width = containerWidth - margin.left - margin.right;
    const height = 220 - margin.top - margin.bottom;

    const svg = d3.select(containerRef.current)
      .append('svg')
      .attr('width', '100%')
      .attr('height', 220)
      .attr('viewBox', `0 0 ${width + margin.left + margin.right} ${height + margin.top + margin.bottom}`)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Time Scale (From May 2026 to Feb 2027)
    const startDate = new Date('2026-05-01T00:00:00Z');
    const endDate = new Date('2027-02-01T00:00:00Z');

    const xScale = d3.scaleTime()
      .domain([startDate, endDate])
      .range([0, width]);

    // Center horizontal timeline baseline
    const yCenter = height / 2;

    // Gradient for timeline track
    const defs = svg.append('defs');
    const gradient = defs.append('linearGradient')
      .attr('id', 'timeline-gradient')
      .attr('x1', '0%').attr('y1', '0%')
      .attr('x2', '100%').attr('y2', '0%');
    gradient.append('stop').attr('offset', '0%').attr('stop-color', '#10b981'); // past / completed
    gradient.append('stop').attr('offset', '50%').attr('stop-color', '#06b6d4'); // current
    gradient.append('stop').attr('offset', '100%').attr('stop-color', '#8b5cf6'); // future

    // Main timeline track
    svg.append('line')
      .attr('x1', 0)
      .attr('y1', yCenter)
      .attr('x2', width)
      .attr('y2', yCenter)
      .attr('stroke', 'url(#timeline-gradient)')
      .attr('stroke-width', 3)
      .attr('stroke-linecap', 'round');

    // Horizontal Axis
    const xAxis = d3.axisBottom(xScale)
      .ticks(d3.timeMonth.every(1))
      .tickFormat(d => d3.timeFormat('%b %Y')(d as Date));

    const axisG = svg.append('g')
      .attr('transform', `translate(0, ${yCenter + 42})`)
      .call(xAxis);

    axisG.select('.domain').remove();
    axisG.selectAll('.tick line').attr('stroke', '#334155').attr('stroke-dasharray', '2,2').attr('y2', -84);
    axisG.selectAll('.tick text')
      .attr('fill', '#94a3b8')
      .style('font-size', '10px')
      .style('font-family', 'monospace');

    // Today's vertical marker (Sep 2026)
    const today = new Date('2026-09-20T00:00:00Z');
    const todayX = xScale(today);

    svg.append('line')
      .attr('x1', todayX)
      .attr('y1', 5)
      .attr('x2', todayX)
      .attr('y2', height + 20)
      .attr('stroke', '#f59e0b')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '4,3');

    svg.append('rect')
      .attr('x', todayX - 35)
      .attr('y', 0)
      .attr('width', 70)
      .attr('height', 16)
      .attr('rx', 4)
      .attr('fill', '#78350f')
      .attr('stroke', '#f59e0b')
      .attr('stroke-width', 1);

    svg.append('text')
      .attr('x', todayX)
      .attr('y', 11)
      .attr('text-anchor', 'middle')
      .attr('fill', '#fbbf24')
      .style('font-size', '9px')
      .style('font-weight', 'bold')
      .style('font-family', 'monospace')
      .text('CURRENT DATE');

    // Render Milestone Nodes
    filteredData.forEach((m, idx) => {
      const cx = xScale(m.targetDate);
      // Alternate top and bottom labels to avoid collision
      const isTop = idx % 2 === 0;
      const cy = yCenter;
      const labelY = isTop ? yCenter - 38 : yCenter + 28;

      const isSelected = selectedMilestone?.id === m.id;

      // Vertical connecting line to label
      svg.append('line')
        .attr('x1', cx)
        .attr('y1', cy)
        .attr('x2', cx)
        .attr('y2', isTop ? labelY + 12 : labelY - 4)
        .attr('stroke', isSelected ? '#38bdf8' : '#475569')
        .attr('stroke-width', isSelected ? 1.5 : 1)
        .attr('stroke-dasharray', isSelected ? 'none' : '2,2');

      // Status color
      const statusColor = 
        m.status === 'COMPLETED' ? '#10b981' :
        m.status === 'ON_TRACK' ? '#38bdf8' :
        m.status === 'UPCOMING' ? '#a855f7' : '#f43f5e';

      // Outer glow if selected
      if (isSelected) {
        svg.append('circle')
          .attr('cx', cx)
          .attr('cy', cy)
          .attr('r', 12)
          .attr('fill', statusColor)
          .attr('opacity', 0.25);
      }

      // Center node circle
      const nodeCircle = svg.append('circle')
        .attr('cx', cx)
        .attr('cy', cy)
        .attr('r', isSelected ? 7 : 5)
        .attr('fill', statusColor)
        .attr('stroke', '#0f172a')
        .attr('stroke-width', 2)
        .attr('cursor', 'pointer')
        .on('click', () => setSelectedMilestone(m));

      // Label background pill
      const labelGroup = svg.append('g')
        .attr('transform', `translate(${cx}, ${labelY})`)
        .attr('cursor', 'pointer')
        .on('click', () => setSelectedMilestone(m));

      const labelText = m.code;
      const textWidth = Math.max(labelText.length * 6.8 + 14, 56);

      labelGroup.append('rect')
        .attr('x', -textWidth / 2)
        .attr('y', -9)
        .attr('width', textWidth)
        .attr('height', 18)
        .attr('rx', 4)
        .attr('fill', isSelected ? '#1e293b' : '#090d16')
        .attr('stroke', isSelected ? '#38bdf8' : statusColor)
        .attr('stroke-width', isSelected ? 1.5 : 1);

      labelGroup.append('text')
        .attr('x', 0)
        .attr('y', 3.5)
        .attr('text-anchor', 'middle')
        .attr('fill', isSelected ? '#38bdf8' : '#e2e8f0')
        .style('font-size', '9.5px')
        .style('font-weight', 'bold')
        .style('font-family', 'monospace')
        .text(labelText);
    });

  }, [filteredData, selectedMilestone, containerWidth]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-5">
      {/* Header & Category Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-slate-100">
              Upcoming Compliance Milestones Timeline (SR 11-7 • NIS2 • DORA)
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Horizontal D3 chronological roadmap tracking enforcement windows, supervisory deadlines, and OPA policy convergence.
          </p>
        </div>

        {/* Category Filters & Export Button */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
            {['ALL', 'Banking & Model Risk', 'Cybersecurity & Resilience', 'AI & Systemic Risk'].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap text-xs ${
                  filterCategory === cat
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 font-bold'
                    : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
                }`}
              >
                {cat === 'ALL' ? 'All Milestones' : cat}
              </button>
            ))}
          </div>

          <button
            onClick={handleExportPDF}
            disabled={isExportingPDF}
            className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-all shadow-md active:scale-95 disabled:opacity-50"
            title="Download Cryptographically Signed PDF Dossier"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Export Signed Dossier (PDF)</span>
          </button>
        </div>
      </div>

      {/* Legend & Stats Quickbar */}
      <div className="flex flex-wrap items-center justify-between text-xs gap-3 font-mono">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-slate-400">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Completed
          </div>
          <div className="flex items-center gap-1.5 text-slate-400">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span> On Track / Active
          </div>
          <div className="flex items-center gap-1.5 text-slate-400">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-400"></span> Upcoming Gate
          </div>
          <div className="flex items-center gap-1.5 text-slate-400">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span> Current Horizon (Sep 2026)
          </div>
        </div>
        <div className="text-slate-500 text-[11px]">
          Showing {filteredData.length} of {MILESTONE_DATA.length} major statutory gates
        </div>
      </div>

      {/* D3.js Timeline Canvas */}
      <div 
        ref={containerRef} 
        className="w-full bg-slate-950/80 border border-slate-800 rounded-lg p-2 relative overflow-hidden"
      />

      {/* Selected Milestone Inspection Detail Card */}
      {selectedMilestone && (
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 h-1 w-full bg-gradient-to-r from-emerald-500 via-cyan-500 to-purple-500" />
          
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-800">
                  {selectedMilestone.code}
                </span>
                <span className={`px-2 py-0.5 rounded text-[11px] font-bold font-mono ${
                  selectedMilestone.status === 'COMPLETED' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                  selectedMilestone.status === 'ON_TRACK' ? 'bg-cyan-950 text-cyan-400 border border-cyan-800' :
                  'bg-purple-950 text-purple-400 border border-purple-800'
                }`}>
                  {selectedMilestone.status}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  Target: <strong className="text-slate-200">{selectedMilestone.targetDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</strong>
                </span>
              </div>

              <h3 className="text-base font-bold text-slate-100">{selectedMilestone.name}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">{selectedMilestone.summary}</p>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 gap-3 shrink-0 font-mono text-xs">
              <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-lg">
                <div className="text-[10px] uppercase text-slate-500 font-bold">Compliance Score</div>
                <div className="text-lg font-bold text-emerald-400">{selectedMilestone.score}</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-lg">
                <div className="text-[10px] uppercase text-slate-500 font-bold">OPA/Rego Rules</div>
                <div className="text-lg font-bold text-cyan-400">{selectedMilestone.opaRules} Active</div>
              </div>
            </div>
          </div>

          {/* Key Deliverables & Supervisory Artifacts */}
          <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                Required Regulatory Artifacts:
              </span>
              <div className="flex flex-wrap gap-2">
                {selectedMilestone.keyArtifacts.map((art, idx) => (
                  <span key={idx} className="px-2 py-1 bg-slate-900 border border-slate-800 rounded font-mono text-[11px] text-slate-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" /> {art}
                  </span>
                ))}
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="text-[10px] text-slate-500 font-mono block">Enforcement Authority</span>
              <span className="text-xs font-semibold text-slate-300">{selectedMilestone.authority}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
