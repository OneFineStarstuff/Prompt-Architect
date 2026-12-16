import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { COMPLIANCE_FRAMEWORKS, CONTROL_DOMAINS } from '../../data/gienData';
import { ComplianceFramework, ControlDomain } from '../../types/gien';
import {
  Network,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Filter,
  Layers,
  ShieldCheck,
  BookOpen,
  Info,
  Maximize2
} from 'lucide-react';

export interface HierarchyNode extends d3.SimulationNodeDatum {
  id: string;
  name: string;
  shortName: string;
  type: 'FRAMEWORK' | 'CONTROL_DOMAIN';
  category: string;
  scoreOrCount: number;
  status: 'COMPLIANT' | 'ELEVATED' | 'NOMINAL' | 'PARTIAL' | 'CRITICAL';
  description: string;
  radius: number;
}

export interface HierarchyLink extends d3.SimulationLinkDatum<HierarchyNode> {
  source: string | HierarchyNode;
  target: string | HierarchyNode;
  strength: number;
  obligationLabel: string;
}

// Canonical dependency mappings between Regulatory Frameworks and Control Domains
const FRAMEWORK_TO_DOMAIN_MAPPINGS: Array<{
  frameworkId: string;
  domainId: string;
  strength: number;
  obligationLabel: string;
}> = [
  // EU AI Act (CD-01, CD-02, CD-06, CD-07)
  { frameworkId: 'eu-ai-act', domainId: 'CD-01', strength: 0.95, obligationLabel: 'Art. 14 Human Oversight' },
  { frameworkId: 'eu-ai-act', domainId: 'CD-02', strength: 0.90, obligationLabel: 'Art. 15 Accuracy & Drift' },
  { frameworkId: 'eu-ai-act', domainId: 'CD-06', strength: 0.88, obligationLabel: 'Annex IV Tech Documentation' },
  { frameworkId: 'eu-ai-act', domainId: 'CD-07', strength: 0.85, obligationLabel: 'GPAI Systemic Risk Containment' },

  // NIST AI RMF 1.0 (CD-01, CD-02, CD-05)
  { frameworkId: 'nist-ai-rmf', domainId: 'CD-01', strength: 0.92, obligationLabel: 'GOVERN Function' },
  { frameworkId: 'nist-ai-rmf', domainId: 'CD-02', strength: 0.89, obligationLabel: 'MEASURE / MAP Functions' },
  { frameworkId: 'nist-ai-rmf', domainId: 'CD-05', strength: 0.86, obligationLabel: 'MANAGE Systemic Risk' },

  // NIST GenAI Profile 600-1 (CD-02, CD-07)
  { frameworkId: 'nist-ai-600', domainId: 'CD-02', strength: 0.94, obligationLabel: 'Adversarial Prompt Gating' },
  { frameworkId: 'nist-ai-600', domainId: 'CD-07', strength: 0.91, obligationLabel: 'Synthetic Content Attribution' },

  // ISO/IEC 42001 (CD-01, CD-06, CD-10)
  { frameworkId: 'iso-42001', domainId: 'CD-01', strength: 0.90, obligationLabel: 'AIMS Policy Leadership' },
  { frameworkId: 'iso-42001', domainId: 'CD-06', strength: 0.93, obligationLabel: 'Clause 9 Performance Eval' },
  { frameworkId: 'iso-42001', domainId: 'CD-10', strength: 0.87, obligationLabel: 'Clause 10 Continuous Assurance' },

  // Basel III/IV (CD-05, CD-08)
  { frameworkId: 'basel-iii-iv', domainId: 'CD-05', strength: 0.95, obligationLabel: 'Pillar 2 Supervisory Stress' },
  { frameworkId: 'basel-iii-iv', domainId: 'CD-08', strength: 0.88, obligationLabel: 'FRTB / SA-CCR Capital Buffer' },

  // Fed SR 11-7 (CD-02, CD-08)
  { frameworkId: 'fed-sr-11-7', domainId: 'CD-02', strength: 0.96, obligationLabel: 'Model Risk Validation' },
  { frameworkId: 'fed-sr-11-7', domainId: 'CD-08', strength: 0.85, obligationLabel: 'Conceptual Soundness' },

  // Fed SR 26-2 (CD-05, CD-07)
  { frameworkId: 'fed-sr-26-2', domainId: 'CD-05', strength: 0.93, obligationLabel: 'Algorithmic Trading Risk' },
  { frameworkId: 'fed-sr-26-2', domainId: 'CD-07', strength: 0.91, obligationLabel: 'Autonomous Agent Supervision' },

  // DORA (CD-04, CD-08)
  { frameworkId: 'dora', domainId: 'CD-04', strength: 0.97, obligationLabel: 'Art. 9 ICT Protection & TEE' },
  { frameworkId: 'dora', domainId: 'CD-08', strength: 0.90, obligationLabel: 'Art. 12 Resilience Simulation' },

  // NIS2 (CD-04, CD-06)
  { frameworkId: 'nis2', domainId: 'CD-04', strength: 0.91, obligationLabel: 'Art. 21 Supply Chain Security' },
  { frameworkId: 'nis2', domainId: 'CD-06', strength: 0.86, obligationLabel: 'Incident Notification' },

  // GDPR (CD-01, CD-02)
  { frameworkId: 'gdpr', domainId: 'CD-01', strength: 0.92, obligationLabel: 'Art. 22 Automated Profiling' },
  { frameworkId: 'gdpr', domainId: 'CD-02', strength: 0.88, obligationLabel: 'Art. 25 Privacy by Design' },

  // FCRA / ECOA (CD-02)
  { frameworkId: 'fcra-ecoa', domainId: 'CD-02', strength: 0.94, obligationLabel: 'Adverse Action & Non-Discrimination' },

  // MAS / HKMA FEAT (CD-01, CD-02)
  { frameworkId: 'mas-feat', domainId: 'CD-01', strength: 0.90, obligationLabel: 'Fairness & Accountability' },
  { frameworkId: 'mas-feat', domainId: 'CD-02', strength: 0.87, obligationLabel: 'Transparency in AI' },

  // FCA SMCR & Consumer Duty (CD-01, CD-09)
  { frameworkId: 'fca-smcr', domainId: 'CD-01', strength: 0.89, obligationLabel: 'Senior Executive Attestation' },
  { frameworkId: 'fca-smcr', domainId: 'CD-09', strength: 0.92, obligationLabel: 'Consumer Duty Good Outcomes' },

  // SEC Rule 17a-4 (CD-03)
  { frameworkId: 'sec-rule-17a4', domainId: 'CD-03', strength: 0.98, obligationLabel: 'WORM Non-Rewritable Records' },

  // Treaty CFE-1.0 & Protocol SGR-028 (CD-01, CD-03, CD-09)
  { frameworkId: 'cfe-1', domainId: 'CD-01', strength: 0.99, obligationLabel: 'Constitutional Invariant Core' },
  { frameworkId: 'cfe-1', domainId: 'CD-09', strength: 0.94, obligationLabel: 'Treaty-Grade Quorum Consensus' },
  { frameworkId: 'protocol-sgr-028', domainId: 'CD-03', strength: 0.98, obligationLabel: 'Continuous PQC Ledger Anchor' },
  { frameworkId: 'protocol-sgr-028', domainId: 'CD-05', strength: 0.95, obligationLabel: 'Systemic-Risk Telemetry Stream' }
];

export const GovernanceHierarchy: React.FC = () => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  const [filterType, setFilterType] = useState<'ALL' | 'STATUTORY' | 'STANDARD' | 'TREATY'>('ALL');
  const [selectedNode, setSelectedNode] = useState<HierarchyNode | null>(null);
  const [hoveredNode, setHoveredNode] = useState<HierarchyNode | null>(null);

  // Construct nodes and links
  const { initialNodes, initialLinks } = useMemo(() => {
    const nodes: HierarchyNode[] = [];
    const nodeIds = new Set<string>();

    // 1. Control Domain Nodes (Hubs)
    CONTROL_DOMAINS.forEach((cd) => {
      nodes.push({
        id: cd.id,
        name: cd.name,
        shortName: cd.id,
        type: 'CONTROL_DOMAIN',
        category: 'Control Domain',
        scoreOrCount: cd.complianceScore,
        status: cd.status,
        description: cd.shortDescription,
        radius: 26
      });
      nodeIds.add(cd.id);
    });

    // 2. Regulatory Framework Nodes
    COMPLIANCE_FRAMEWORKS.forEach((fw) => {
      nodes.push({
        id: fw.id,
        name: fw.name,
        shortName: fw.shortName,
        type: 'FRAMEWORK',
        category: fw.type.toUpperCase(),
        scoreOrCount: fw.totalControls,
        status: fw.nonCompliantCount > 0 ? 'PARTIAL' : 'COMPLIANT',
        description: fw.description,
        radius: fw.type === 'treaty' ? 22 : 18
      });
      nodeIds.add(fw.id);
    });

    // 3. Links between Frameworks and Domains
    const links: HierarchyLink[] = FRAMEWORK_TO_DOMAIN_MAPPINGS.filter(
      (m) => nodeIds.has(m.frameworkId) && nodeIds.has(m.domainId)
    ).map((m) => ({
      source: m.frameworkId,
      target: m.domainId,
      strength: m.strength,
      obligationLabel: m.obligationLabel
    }));

    return { initialNodes: nodes, initialLinks: links };
  }, []);

  // Filtered nodes & links based on filterType
  const { currentNodes, currentLinks } = useMemo(() => {
    if (filterType === 'ALL') {
      return { currentNodes: initialNodes, currentLinks: initialLinks };
    }

    const targetTypeMap: Record<string, string> = {
      STATUTORY: 'STATUTORY',
      STANDARD: 'STANDARD',
      TREATY: 'TREATY'
    };

    const activeFrameworkIds = new Set(
      initialNodes
        .filter((n) => n.type === 'CONTROL_DOMAIN' || n.category === targetTypeMap[filterType])
        .map((n) => n.id)
    );

    const filteredNodes = initialNodes.filter((n) => activeFrameworkIds.has(n.id));
    const filteredLinks = initialLinks.filter(
      (l) =>
        activeFrameworkIds.has(typeof l.source === 'string' ? l.source : (l.source as HierarchyNode).id) &&
        activeFrameworkIds.has(typeof l.target === 'string' ? l.target : (l.target as HierarchyNode).id)
    );

    return { currentNodes: filteredNodes, currentLinks: filteredLinks };
  }, [initialNodes, initialLinks, filterType]);

  // D3 Force Simulation
  useEffect(() => {
    if (!svgRef.current || currentNodes.length === 0) return;

    const width = 860;
    const height = 540;

    d3.select(svgRef.current).selectAll('*').remove();

    const svg = d3.select(svgRef.current)
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('preserveAspectRatio', 'xMidYMid meet');

    // Defs for glowing markers and gradients
    const defs = svg.append('defs');

    // Arrow marker
    defs.append('marker')
      .attr('id', 'hierarchy-arrow')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 22)
      .attr('refY', 0)
      .attr('markerWidth', 5)
      .attr('markerHeight', 5)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', '#4f46e5');

    const g = svg.append('g').attr('class', 'hierarchy-graph-container');

    // Zoom setup
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 3])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);
    zoomBehaviorRef.current = zoom;

    // Simulation
    const simulation = d3.forceSimulation<HierarchyNode>(currentNodes)
      .force(
        'link',
        d3.forceLink<HierarchyNode, HierarchyLink>(currentLinks)
          .id((d) => d.id)
          .distance((d) => 120 - d.strength * 40)
      )
      .force('charge', d3.forceManyBody().strength(-380))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide<HierarchyNode>().radius((d) => d.radius + 18));

    // Links
    const linkGroup = g.append('g').attr('class', 'links');
    const link = linkGroup
      .selectAll<SVGLineElement, HierarchyLink>('line')
      .data(currentLinks)
      .enter()
      .append('line')
      .attr('stroke', '#334155')
      .attr('stroke-width', (d) => Math.max(1, d.strength * 2.2))
      .attr('stroke-opacity', 0.6)
      .attr('stroke-dasharray', (d) => (d.strength < 0.9 ? '4 2' : 'none'));

    // Nodes
    const nodeGroup = g.append('g').attr('class', 'nodes');
    const node = nodeGroup
      .selectAll<SVGGElement, HierarchyNode>('g')
      .data(currentNodes)
      .enter()
      .append('g')
      .attr('class', 'node')
      .style('cursor', 'pointer')
      .call(
        d3.drag<SVGGElement, HierarchyNode>()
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
      );

    // Node Outer Ring
    node
      .append('circle')
      .attr('r', (d) => d.radius + 3)
      .attr('fill', 'transparent')
      .attr('stroke', (d) => {
        if (d.type === 'CONTROL_DOMAIN') {
          return d.status === 'ELEVATED' ? '#f59e0b' : '#10b981';
        }
        if (d.category === 'TREATY') return '#a855f7';
        if (d.category === 'STATUTORY') return '#3b82f6';
        return '#06b6d4';
      })
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', (d) => (d.type === 'CONTROL_DOMAIN' ? 'none' : '3 2'))
      .attr('opacity', 0.7);

    // Node Base Circle
    node
      .append('circle')
      .attr('r', (d) => d.radius)
      .attr('fill', (d) => {
        if (d.type === 'CONTROL_DOMAIN') return '#0f172a';
        if (d.category === 'TREATY') return '#2e1065';
        if (d.category === 'STATUTORY') return '#172554';
        return '#083344';
      })
      .attr('stroke', (d) => {
        if (d.type === 'CONTROL_DOMAIN') return '#6366f1';
        if (d.category === 'TREATY') return '#c084fc';
        if (d.category === 'STATUTORY') return '#60a5fa';
        return '#22d3ee';
      })
      .attr('stroke-width', 2);

    // Text Label inside circle
    node
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', 4)
      .text((d) => (d.type === 'CONTROL_DOMAIN' ? d.id : d.shortName.slice(0, 8)))
      .style('fill', '#f8fafc')
      .style('font-family', 'monospace')
      .style('font-size', (d) => (d.type === 'CONTROL_DOMAIN' ? '10px' : '8.5px'))
      .style('font-weight', 'bold')
      .style('pointer-events', 'none');

    // Title / Hover text
    node.append('title').text((d) => `${d.name} (${d.category})\n${d.description}`);

    // Click & Hover Events
    node.on('click', (_event, d) => {
      setSelectedNode(d);
    });

    node.on('mouseenter', (_event, hovered) => {
      setHoveredNode(hovered);

      // Find connected node IDs
      const connected = new Set<string>([hovered.id]);
      currentLinks.forEach((l) => {
        const sId = typeof l.source === 'string' ? l.source : (l.source as HierarchyNode).id;
        const tId = typeof l.target === 'string' ? l.target : (l.target as HierarchyNode).id;
        if (sId === hovered.id) connected.add(tId);
        if (tId === hovered.id) connected.add(sId);
      });

      // Dim non-connected nodes & links
      node.style('opacity', (d) => (connected.has(d.id) ? 1 : 0.2));
      link
        .attr('stroke', (l) => {
          const sId = typeof l.source === 'string' ? l.source : (l.source as HierarchyNode).id;
          const tId = typeof l.target === 'string' ? l.target : (l.target as HierarchyNode).id;
          return sId === hovered.id || tId === hovered.id ? '#38bdf8' : '#334155';
        })
        .attr('stroke-width', (l) => {
          const sId = typeof l.source === 'string' ? l.source : (l.source as HierarchyNode).id;
          const tId = typeof l.target === 'string' ? l.target : (l.target as HierarchyNode).id;
          return sId === hovered.id || tId === hovered.id ? 3 : 1;
        })
        .style('opacity', (l) => {
          const sId = typeof l.source === 'string' ? l.source : (l.source as HierarchyNode).id;
          const tId = typeof l.target === 'string' ? l.target : (l.target as HierarchyNode).id;
          return sId === hovered.id || tId === hovered.id ? 1 : 0.15;
        });
    });

    node.on('mouseleave', () => {
      setHoveredNode(null);
      node.style('opacity', 1);
      link
        .attr('stroke', '#334155')
        .attr('stroke-width', (d) => Math.max(1, d.strength * 2.2))
        .style('opacity', 0.6);
    });

    // Tick update
    simulation.on('tick', () => {
      link
        .attr('x1', (d) => (d.source as HierarchyNode).x || 0)
        .attr('y1', (d) => (d.source as HierarchyNode).y || 0)
        .attr('x2', (d) => (d.target as HierarchyNode).x || 0)
        .attr('y2', (d) => (d.target as HierarchyNode).y || 0);

      node.attr('transform', (d) => `translate(${d.x || 0},${d.y || 0})`);
    });

    return () => {
      simulation.stop();
    };
  }, [currentNodes, currentLinks]);

  // Zoom control helpers
  const handleZoomIn = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().duration(300).call(zoomBehaviorRef.current.scaleBy, 1.3);
    }
  };

  const handleZoomOut = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().duration(300).call(zoomBehaviorRef.current.scaleBy, 0.7);
    }
  };

  const handleResetZoom = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current)
        .transition()
        .duration(400)
        .call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
    }
  };

  // Mapped connections for the selected node
  const activeMappedConnections = useMemo(() => {
    if (!selectedNode) return [];
    return FRAMEWORK_TO_DOMAIN_MAPPINGS.filter(
      (m) => m.frameworkId === selectedNode.id || m.domainId === selectedNode.id
    );
  }, [selectedNode]);

  return (
    <div
      ref={containerRef}
      className="p-5 rounded-xl bg-gray-950 border border-gray-800 space-y-4 font-mono text-xs shadow-2xl"
    >
      {/* Header & Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <Network className="w-4 h-4 text-cyan-400" />
            <h3 className="font-bold text-gray-100 uppercase tracking-wide">
              GovernanceHierarchy: Framework-to-Control-Domain Topology
            </h3>
          </div>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Interactive D3 force-directed dependency graph mapping 20 regulatory frameworks to GIEN Control Domains CD-01 through CD-10.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Category Filter */}
          <div className="flex items-center gap-1 bg-gray-900 p-1 rounded-lg border border-gray-800 text-[10px]">
            <Filter className="w-3 h-3 text-gray-400 ml-1" />
            {(['ALL', 'STATUTORY', 'STANDARD', 'TREATY'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterType(cat)}
                className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                  filterType === cat
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Zoom Buttons */}
          <div className="flex items-center gap-1 bg-gray-900 p-1 rounded-lg border border-gray-800">
            <button
              type="button"
              onClick={handleZoomIn}
              className="p-1 text-gray-400 hover:text-white rounded hover:bg-gray-800 cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleZoomOut}
              className="p-1 text-gray-400 hover:text-white rounded hover:bg-gray-800 cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleResetZoom}
              className="p-1 text-gray-400 hover:text-white rounded hover:bg-gray-800 cursor-pointer"
              title="Reset View"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main SVG Graph Canvas */}
      <div className="relative rounded-lg bg-gray-900/60 border border-gray-800/80 overflow-hidden">
        <svg ref={svgRef} className="w-full h-[460px]" />

        {/* Legend Overlay */}
        <div className="absolute bottom-3 left-3 p-2.5 rounded-lg bg-gray-950/90 backdrop-blur-xs border border-gray-800 text-[10px] space-y-1.5 pointer-events-none">
          <div className="text-gray-400 font-bold uppercase tracking-wider text-[9px] mb-1">
            Hierarchy Legend
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-900 border-2 border-indigo-500" />
            <span className="text-gray-300">Control Domain (CD-01 to CD-10)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-950 border-2 border-blue-400" />
            <span className="text-gray-300">Statutory Law (EU AI Act, DORA, etc.)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-950 border-2 border-cyan-400" />
            <span className="text-gray-300">Technical Standard (NIST, ISO 42001)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-950 border-2 border-purple-400" />
            <span className="text-gray-300">Treaty Accord (CFE-1.0, SGR-028)</span>
          </div>
        </div>

        {/* Hover Tooltip overlay */}
        {hoveredNode && (
          <div className="absolute top-3 right-3 p-3 rounded-lg bg-gray-950/95 border border-indigo-500/80 text-[11px] max-w-xs space-y-1 shadow-xl animate-in fade-in">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-cyan-300">{hoveredNode.name}</span>
              <span className="px-1.5 py-0.2 rounded bg-indigo-950 text-indigo-300 text-[9px] border border-indigo-800">
                {hoveredNode.category}
              </span>
            </div>
            <p className="text-gray-400 line-clamp-2 text-[10px] leading-relaxed">
              {hoveredNode.description}
            </p>
            <div className="text-[10px] text-gray-500 pt-1 border-t border-gray-800">
              Click node to pin and inspect complete mapped requirements.
            </div>
          </div>
        )}
      </div>

      {/* Selected Node Inspector Drawer / Card */}
      {selectedNode && (
        <div className="p-4 rounded-xl bg-gray-900 border border-indigo-600/70 space-y-3 animate-in fade-in">
          <div className="flex items-start justify-between gap-3 border-b border-gray-800 pb-2">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <h4 className="font-bold text-gray-100 text-sm">{selectedNode.name}</h4>
                <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 text-[10px] border border-indigo-800">
                  {selectedNode.category}
                </span>
              </div>
              <p className="text-xs text-gray-300 mt-1">{selectedNode.description}</p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedNode(null)}
              className="px-2 py-1 rounded bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white text-xs cursor-pointer"
            >
              ✕ Close
            </button>
          </div>

          <div>
            <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-2">
              Mapped Inter-Jurisdictional Dependencies ({activeMappedConnections.length}):
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {activeMappedConnections.map((conn, idx) => {
                const targetIsDomain = selectedNode.type === 'FRAMEWORK';
                const counterpartyId = targetIsDomain ? conn.domainId : conn.frameworkId;
                return (
                  <div
                    key={idx}
                    className="p-2.5 rounded-lg bg-gray-950 border border-gray-800 space-y-1"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-indigo-400">{counterpartyId}</span>
                      <span className="text-emerald-400 font-mono text-[10px]">
                        {(conn.strength * 100).toFixed(0)}% Coupling
                      </span>
                    </div>
                    <div className="text-gray-300 text-[10px]">{conn.obligationLabel}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
