import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import {
  Network,
  AlertTriangle,
  Database,
  Braces,
  FileText,
  Maximize2,
  RotateCcw,
  ShieldAlert,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { PromptTemplate, RAGDocument } from '../../types';
import { DEFAULT_RAG_DOCUMENTS } from '../../data/ragDocumentationLibrary';
import { parsePromptPlaceholders } from '../../utils/promptVariableParser';

export interface TemplateDependencyGraphProps {
  templates: Partial<PromptTemplate>[];
  currentPrompt: string;
  activeTemplateId?: string | null;
  activeTemplateName?: string;
  linkedRAGDocIds: string[];
  ragDocuments?: RAGDocument[];
  onLoadTemplate?: (content: string, templateName: string) => void;
  onExpandFullGraph?: () => void;
}

type SidebarNodeKind = 'knowledge' | 'variable' | 'template';

interface SidebarGraphNode extends d3.SimulationNodeDatum {
  id: string;
  kind: SidebarNodeKind;
  label: string;
  shortLabel: string;
  subtitle: string;
  usageCount?: number;
  rawContent?: string;
  isFocusedTemplate?: boolean;
}

interface SidebarGraphEdge {
  id: string;
  from: string;
  to: string;
  relation: 'grounds' | 'parameterizes' | 'feeds-variable';
}

function inferDocPattern(doc: RAGDocument): RegExp {
  switch (doc.category) {
    case 'OPA_REGO':
      return /(opa|rego|invariant|negative constraint|guardrail|policy|bypass)/i;
    case 'EU_AI_ACT':
      return /(eu[-_\s]?ai[-_\s]?act|gpai|annex[-_\s]?iv|article\s*5[1-5]|conformity)/i;
    case 'NIST':
      return /(nist|ai[-_\s]?rmf|600-1|govern|injection|jailbreak|red[-_\s]?team)/i;
    case 'ISO':
      return /(iso|42001|a\.?8\.?4|provenance|lifecycle)/i;
    case 'IASOS_AAP1':
      return /(iasos|aap-?1|cr-?5|enclave|ml-dsa|containment)/i;
    case 'EAIP':
      return /(eaip|interoperability|agent|recursion|multi-agent)/i;
    default:
      return /(pqc|worm|17a-4|blake3|ml-kem|merkle|audit)/i;
  }
}

export const TemplateDependencyGraph: React.FC<TemplateDependencyGraphProps> = ({
  templates,
  currentPrompt,
  activeTemplateId,
  activeTemplateName = 'Active Draft',
  linkedRAGDocIds,
  ragDocuments,
  onLoadTemplate,
  onExpandFullGraph,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const [scopeMode, setScopeMode] = useState<'focused' | 'shared'>('focused');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);

  const knowledgeDocs = useMemo<RAGDocument[]>(() => {
    if (ragDocuments && ragDocuments.length > 0) return ragDocuments;
    try {
      const saved = localStorage.getItem('omni_rag_docs');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore parse failures
    }
    return DEFAULT_RAG_DOCUMENTS;
  }, [ragDocuments]);

  // Build full template ↔ variable ↔ knowledge graph, then extract compact sidebar view
  const { visibleNodes, visibleEdges, fullEdges, fullNodes, activeRootId } = useMemo(() => {
    const allNodes: SidebarGraphNode[] = [];
    const allEdges: SidebarGraphEdge[] = [];
    const seenEdges = new Set<string>();

    const addEdge = (from: string, to: string, relation: SidebarGraphEdge['relation']) => {
      const key = `${from}=>${to}:${relation}`;
      if (seenEdges.has(key)) return;
      seenEdges.add(key);
      allEdges.push({ id: key, from, to, relation });
    };

    const draftNodeId = activeTemplateId ? `tpl:${activeTemplateId}` : 'tpl:active-draft';

    const templateEntries: Array<{
      id: string;
      name: string;
      content: string;
      jurisdictions: string[];
      explicitRagIds: string[];
      isFocused: boolean;
    }> = [];

    if (!activeTemplateId && currentPrompt.trim()) {
      templateEntries.push({
        id: 'tpl:active-draft',
        name: activeTemplateName || 'Active Editor Draft',
        content: currentPrompt,
        jurisdictions: ['EU-AI-ACT', 'DORA', 'NIST-AI-RMF'],
        explicitRagIds: linkedRAGDocIds,
        isFocused: true,
      });
    }

    templates.forEach((t, idx) => {
      const tid = t.id || `tpl_${idx}`;
      const nodeId = `tpl:${tid}`;
      const isFocused = activeTemplateId === tid;
      const content =
        isFocused && currentPrompt.trim() ? currentPrompt : t.draftContent || t.versions?.[0]?.content || '';
      templateEntries.push({
        id: nodeId,
        name: t.name || `Template ${idx + 1}`,
        content,
        jurisdictions: t.jurisdictions || ['NIST-AI-RMF'],
        explicitRagIds: isFocused ? linkedRAGDocIds : t.versions?.[0]?.ragContextFiles || [],
        isFocused,
      });
    });

    knowledgeDocs.forEach((doc) => {
      allNodes.push({
        id: `rag:${doc.id}`,
        kind: 'knowledge',
        label: doc.name,
        shortLabel: doc.name.length > 14 ? `${doc.name.slice(0, 13)}…` : doc.name,
        subtitle: `${doc.category} v${doc.version}`,
      });
    });

    const varUsage = new Map<string, number>();

    templateEntries.forEach((tpl) => {
      allNodes.push({
        id: tpl.id,
        kind: 'template',
        label: tpl.name,
        shortLabel: tpl.name.length > 15 ? `${tpl.name.slice(0, 14)}…` : tpl.name,
        subtitle: tpl.isFocused ? 'Active Template' : 'Coupled Template',
        rawContent: tpl.content,
        isFocusedTemplate: tpl.isFocused,
      });

      const parsed = parsePromptPlaceholders(tpl.content);
      const matchedDocIds = new Set<string>(tpl.explicitRagIds);
      knowledgeDocs.forEach((doc) => {
        const regex = inferDocPattern(doc);
        if (regex.test(tpl.content) || regex.test(tpl.name) || regex.test(tpl.jurisdictions.join(' '))) {
          matchedDocIds.add(doc.id);
        }
      });

      matchedDocIds.forEach((docId) => {
        if (knowledgeDocs.some((d) => d.id === docId)) {
          addEdge(`rag:${docId}`, tpl.id, 'grounds');
        }
      });

      parsed.fields.forEach((field) => {
        const varId = `var:${field.name}`;
        varUsage.set(field.name, (varUsage.get(field.name) || 0) + 1);
        addEdge(varId, tpl.id, 'parameterizes');

        knowledgeDocs.forEach((doc) => {
          const lower = field.name.toLowerCase();
          if (
            (doc.category === 'EU_AI_ACT' && /(jurisdiction|model|regime|annex)/.test(lower)) ||
            (doc.category === 'OPA_REGO' && /(policy|constraint|rule|system)/.test(lower)) ||
            (doc.category === 'NIST' && /(model|risk|context|topic|telemetry)/.test(lower)) ||
            (doc.category === 'CUSTOM' && /(audit|incident|telemetry|retention)/.test(lower))
          ) {
            addEdge(`rag:${doc.id}`, varId, 'feeds-variable');
          }
        });
      });
    });

    varUsage.forEach((count, name) => {
      allNodes.push({
        id: `var:${name}`,
        kind: 'variable',
        label: `{{${name}}}`,
        shortLabel: name.length > 12 ? `${name.slice(0, 11)}…` : name,
        subtitle: count >= 2 ? `Shared across ${count} templates` : 'Single template variable',
        usageCount: count,
      });
    });

    // Subgraph filtering for clean sidebar visualization
    const keptIds = new Set<string>();
    const rootExists = allNodes.some((n) => n.id === draftNodeId);
    const rootId = rootExists ? draftNodeId : templateEntries[0]?.id || '';

    if (scopeMode === 'focused' && rootId) {
      keptIds.add(rootId);
      // Direct variables & knowledge chunks connected to active template
      const deps = allEdges.filter((e) => e.to === rootId).map((e) => e.from);
      deps.slice(0, 8).forEach((depId) => {
        keptIds.add(depId);
        // Peer templates sharing the same variable or RAG chunk
        allEdges
          .filter((e) => e.from === depId)
          .slice(0, 4)
          .forEach((e) => keptIds.add(e.to));
      });
    } else {
      // Shared coupling view: shared variables (>= 2 templates) + their templates & knowledge chunks
      allNodes
        .filter((n) => n.kind === 'variable' && (n.usageCount || 0) >= 2)
        .slice(0, 8)
        .forEach((v) => {
          keptIds.add(v.id);
          allEdges.forEach((e) => {
            if (e.from === v.id) keptIds.add(e.to);
            if (e.to === v.id) keptIds.add(e.from);
          });
        });
      if (rootId) keptIds.add(rootId);
    }

    const vNodes = allNodes.filter((n) => keptIds.has(n.id)).slice(0, 22);
    const vIds = new Set(vNodes.map((n) => n.id));
    const vEdges = allEdges.filter((e) => vIds.has(e.from) && vIds.has(e.to));

    return {
      visibleNodes: vNodes,
      visibleEdges: vEdges,
      fullEdges: allEdges,
      fullNodes: allNodes,
      activeRootId: rootId,
    };
  }, [templates, currentPrompt, activeTemplateId, activeTemplateName, linkedRAGDocIds, knowledgeDocs, scopeMode]);

  // Compute impact analysis for the clicked node (or active template by default)
  const focusId = selectedNodeId || activeRootId;

  const impact = useMemo(() => {
    if (!focusId) return null;
    const targetNode = fullNodes.find((n) => n.id === focusId);
    if (!targetNode) return null;

    const impacted = new Set<string>([focusId]);
    const queue = [focusId];
    while (queue.length > 0) {
      const curr = queue.shift()!;
      fullEdges.forEach((e) => {
        if (e.from === curr && !impacted.has(e.to)) {
          impacted.add(e.to);
          queue.push(e.to);
        }
        if (e.to === curr && !impacted.has(e.from)) {
          impacted.add(e.from);
          queue.push(e.from);
        }
      });
    }

    if (targetNode.kind === 'template') {
      const directDeps = fullEdges.filter((e) => e.to === focusId).map((e) => e.from);
      directDeps.forEach((dep) => {
        fullEdges.forEach((e) => {
          if (e.from === dep) impacted.add(e.to);
        });
      });
    }

    const peerTemplates = fullNodes.filter(
      (n) => n.kind === 'template' && impacted.has(n.id) && n.id !== focusId
    );
    const sharedVars = fullNodes.filter(
      (n) => n.kind === 'variable' && impacted.has(n.id) && n.id !== focusId && (n.usageCount || 0) >= 2
    );
    const knowledgeChunks = fullNodes.filter(
      (n) => n.kind === 'knowledge' && impacted.has(n.id) && n.id !== focusId
    );

    return {
      node: targetNode,
      impactedIds: impacted,
      peerTemplates,
      sharedVars,
      knowledgeChunks,
      riskLabel:
        peerTemplates.length >= 3 || sharedVars.length >= 2
          ? 'HIGH BLAST RADIUS'
          : peerTemplates.length >= 1
          ? 'COUPLED'
          : 'ISOLATED',
    };
  }, [focusId, fullNodes, fullEdges]);

  // Render interactive D3.js Force-Directed Sidebar Graph
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || isCollapsed) return;

    const width = 330;
    const height = 215;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();
    svg.attr('viewBox', `0 0 ${width} ${height}`);

    const rootGroup = svg.append('g');
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 2.6])
      .on('zoom', (event) => {
        rootGroup.attr('transform', event.transform.toString());
        setZoomScale(Number(event.transform.k.toFixed(2)));
      });
    zoomBehaviorRef.current = zoom;
    svg.call(zoom);

    const simNodes: SidebarGraphNode[] = visibleNodes.map((n) => ({
      ...n,
      x:
        n.kind === 'knowledge'
          ? 62
          : n.kind === 'variable'
          ? width / 2
          : width - 66,
      y: height / 2 + (Math.random() - 0.5) * 90,
    }));

    interface SidebarSimLink extends d3.SimulationLinkDatum<SidebarGraphNode> {
      id: string;
      fromId: string;
      toId: string;
      relation: SidebarGraphEdge['relation'];
      source: string | SidebarGraphNode;
      target: string | SidebarGraphNode;
    }

    const simLinks: SidebarSimLink[] = visibleEdges.map((e) => ({
      id: e.id,
      fromId: e.from,
      toId: e.to,
      relation: e.relation,
      source: e.from,
      target: e.to,
    }));

    const isHighlighted = (id: string) => !impact || impact.impactedIds.has(id);

    const linkSel = rootGroup
      .append('g')
      .selectAll<SVGLineElement, SidebarSimLink>('line')
      .data(simLinks)
      .join('line')
      .attr('stroke', (d) =>
        d.relation === 'parameterizes'
          ? '#22d3ee'
          : d.relation === 'feeds-variable'
          ? '#34d399'
          : '#818cf8'
      )
      .attr('stroke-opacity', (d) =>
        isHighlighted(d.fromId) && isHighlighted(d.toId) ? 0.78 : 0.16
      )
      .attr('stroke-width', (d) =>
        isHighlighted(d.fromId) && isHighlighted(d.toId) ? 1.6 : 0.9
      )
      .attr('stroke-dasharray', (d) => (d.relation === 'grounds' ? '3 3' : ''));

    const simulation = d3
      .forceSimulation<SidebarGraphNode>(simNodes)
      .force(
        'link',
        d3
          .forceLink<SidebarGraphNode, SidebarSimLink>(simLinks)
          .id((d) => d.id)
          .distance(62)
          .strength(0.6)
      )
      .force('charge', d3.forceManyBody().strength(-115))
      .force(
        'x',
        d3
          .forceX<SidebarGraphNode>((d) =>
            d.kind === 'knowledge' ? 56 : d.kind === 'variable' ? width / 2 : width - 60
          )
          .strength(0.45)
      )
      .force('y', d3.forceY(height / 2).strength(0.24))
      .force('collide', d3.forceCollide<SidebarGraphNode>(22));

    const dragBehavior = d3
      .drag<SVGGElement, SidebarGraphNode>()
      .on('start', (event, d) => {
        if (!event.active) simulation.alphaTarget(0.25).restart();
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
      });

    const nodeGroups = rootGroup
      .append('g')
      .selectAll<SVGGElement, SidebarGraphNode>('g')
      .data(simNodes)
      .join('g')
      .style('cursor', 'pointer')
      .style('opacity', (d) => (isHighlighted(d.id) ? 1 : 0.28))
      .on('click', (_event, d) => {
        setSelectedNodeId((prev) => (prev === d.id ? null : d.id));
      })
      .call(dragBehavior);

    nodeGroups
      .append('circle')
      .attr('r', (d) =>
        d.isFocusedTemplate ? 13 : d.kind === 'variable' && (d.usageCount || 0) >= 2 ? 12 : 10
      )
      .attr('fill', (d) => {
        if (d.id === focusId) return '#312e81';
        if (d.kind === 'knowledge') return '#064e3b';
        if (d.kind === 'variable') return (d.usageCount || 0) >= 2 ? '#164e63' : '#082f49';
        return '#1e1b4b';
      })
      .attr('stroke', (d) => {
        if (d.id === focusId) return '#f59e0b';
        if (d.kind === 'knowledge') return '#10b981';
        if (d.kind === 'variable') return (d.usageCount || 0) >= 2 ? '#f59e0b' : '#22d3ee';
        return '#818cf8';
      })
      .attr('stroke-width', (d) => (d.id === focusId ? 2.4 : 1.3));

    nodeGroups
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', 3)
      .attr('fill', '#e2e8f0')
      .attr('font-size', 6.5)
      .attr('font-weight', 700)
      .attr('font-family', 'monospace')
      .text((d) => (d.kind === 'knowledge' ? 'RAG' : d.kind === 'variable' ? 'VAR' : 'TPL'));

    nodeGroups
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('y', 20)
      .attr('fill', '#cbd5e1')
      .attr('font-size', 7.5)
      .attr('font-family', 'monospace')
      .text((d) => d.shortLabel);

    simulation.on('tick', () => {
      linkSel
        .attr('x1', (d) => ((d.source as SidebarGraphNode).x ?? 0))
        .attr('y1', (d) => ((d.source as SidebarGraphNode).y ?? 0))
        .attr('x2', (d) => ((d.target as SidebarGraphNode).x ?? 0))
        .attr('y2', (d) => ((d.target as SidebarGraphNode).y ?? 0));

      nodeGroups.attr('transform', (d) => `translate(${d.x ?? 0}, ${d.y ?? 0})`);
    });

    return () => {
      simulation.stop();
    };
  }, [visibleNodes, visibleEdges, impact, focusId, isCollapsed]);

  return (
    <div
      aria-label="TemplateDependencyGraph"
      className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex flex-col shadow-xl"
    >
      {/* Sidebar Card Header */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
        <div className="flex items-center gap-1.5 min-w-0">
          <Network className="w-4 h-4 text-cyan-400 shrink-0" />
          <h2 className="text-xs font-bold text-slate-100 truncate font-mono">
            TemplateDependencyGraph
          </h2>
          <span className="text-[10px] font-mono text-cyan-300 tabular-nums shrink-0">
            {visibleNodes.length}n/{visibleEdges.length}e
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {onExpandFullGraph && (
            <button
              type="button"
              onClick={onExpandFullGraph}
              className="px-1.5 py-0.5 rounded bg-slate-950 hover:bg-slate-800 border border-slate-700 text-[10px] font-mono text-cyan-300 flex items-center gap-1 cursor-pointer"
              title="Open full workspace D3 dependency map"
            >
              <Maximize2 className="w-2.5 h-2.5" />
              <span>Full Map</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsCollapsed((c) => !c)}
            className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 cursor-pointer"
            aria-label={isCollapsed ? 'Expand TemplateDependencyGraph' : 'Collapse TemplateDependencyGraph'}
          >
            {isCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {!isCollapsed && (
        <div className="pt-2.5 space-y-2.5">
          {/* Scope Controls & Legend */}
          <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
            <div className="flex items-center bg-slate-950 border border-slate-800 rounded p-0.5">
              <button
                type="button"
                onClick={() => setScopeMode('focused')}
                className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                  scopeMode === 'focused'
                    ? 'bg-cyan-600 text-white font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Active Focus
              </button>
              <button
                type="button"
                onClick={() => setScopeMode('shared')}
                className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                  scopeMode === 'shared'
                    ? 'bg-amber-600 text-white font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Shared Coupling
              </button>
            </div>

            {selectedNodeId && (
              <button
                type="button"
                onClick={() => setSelectedNodeId(null)}
                className="text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-2.5 h-2.5" /> Reset
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 text-[9.5px] font-mono text-slate-400 flex-wrap">
            <span className="flex items-center gap-1 text-emerald-300">
              <Database className="w-2.5 h-2.5" /> RAG Chunk
            </span>
            <span className="flex items-center gap-1 text-amber-300">
              <Braces className="w-2.5 h-2.5" /> Shared Var
            </span>
            <span className="flex items-center gap-1 text-indigo-300">
              <FileText className="w-2.5 h-2.5" /> Template
            </span>
          </div>

          {/* Zoom Controls & Focus Clear */}
          <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  if (!svgRef.current || !zoomBehaviorRef.current) return;
                  d3.select(svgRef.current).transition().duration(180).call(zoomBehaviorRef.current.scaleBy, 0.8);
                }}
                className="p-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
                title="Zoom out"
                aria-label="Zoom out dependency graph"
              >
                <ZoomOut className="w-3 h-3" />
              </button>
              <span className="px-1.5 text-slate-400 tabular-nums min-w-[38px] text-center">
                {Math.round(zoomScale * 100)}%
              </span>
              <button
                type="button"
                onClick={() => {
                  if (!svgRef.current || !zoomBehaviorRef.current) return;
                  d3.select(svgRef.current).transition().duration(180).call(zoomBehaviorRef.current.scaleBy, 1.25);
                }}
                className="p-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
                title="Zoom in"
                aria-label="Zoom in dependency graph"
              >
                <ZoomIn className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!svgRef.current || !zoomBehaviorRef.current) return;
                  d3.select(svgRef.current).transition().duration(200).call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
                  setZoomScale(1);
                }}
                className="px-1.5 py-0.5 rounded bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
                title="Reset zoom"
              >
                100%
              </button>
            </div>
            {selectedNodeId && (
              <button
                type="button"
                onClick={() => setSelectedNodeId(null)}
                className="px-1.5 py-0.5 rounded bg-amber-950/60 border border-amber-700/70 text-amber-300 hover:bg-amber-900/60 cursor-pointer"
              >
                Clear Focus
              </button>
            )}
          </div>

          {/* Click-to-Focus Filter Chips (Shared Variables & Knowledge Chunks) */}
          {visibleNodes.some((n) => n.kind === 'variable' || n.kind === 'knowledge') && (
            <div className="flex flex-wrap gap-1 max-h-14 overflow-y-auto pr-0.5">
              {visibleNodes
                .filter((n) => n.kind === 'variable' || n.kind === 'knowledge')
                .slice(0, 10)
                .map((n) => {
                  const active = selectedNodeId === n.id;
                  return (
                    <button
                      key={`chip-${n.id}`}
                      type="button"
                      onClick={() => setSelectedNodeId((prev) => (prev === n.id ? null : n.id))}
                      className={`px-1.5 py-0.5 rounded text-[9.5px] font-mono border cursor-pointer transition-colors ${
                        active
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                          : n.kind === 'knowledge'
                          ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300 hover:border-emerald-500'
                          : 'bg-cyan-950/40 border-cyan-800/60 text-cyan-300 hover:border-cyan-500'
                      }`}
                    >
                      {n.kind === 'knowledge' ? `RAG: ${n.shortLabel}` : `{{${n.label}}}`}
                    </button>
                  );
                })}
            </div>
          )}

          {/* D3.js Sidebar SVG Graph */}
          <div className="bg-slate-950 border border-slate-800 rounded-lg overflow-hidden">
            <svg
              ref={svgRef}
              className="w-full h-[215px] select-none"
              role="img"
              aria-label="Sidebar D3.js graph linking templates, shared variables, and knowledge chunks"
            />
          </div>

          {/* Pre-Modification Impact Analysis Summary */}
          {impact && (
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 space-y-2 text-[11px] font-mono">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-200 font-bold truncate flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />
                  <span className="truncate">{impact.node.label}</span>
                </span>
                <span
                  className={`text-[9.5px] font-bold flex items-center gap-0.5 shrink-0 ${
                    impact.riskLabel === 'HIGH BLAST RADIUS'
                      ? 'text-rose-400'
                      : impact.riskLabel === 'COUPLED'
                      ? 'text-amber-300'
                      : 'text-emerald-400'
                  }`}
                >
                  <ShieldAlert className="w-3 h-3" />
                  {impact.riskLabel}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] tabular-nums">
                <div className="py-1 rounded bg-slate-900 border border-slate-800">
                  <span className="text-indigo-300 font-bold">{impact.peerTemplates.length}</span>{' '}
                  <span className="text-slate-400">Peers</span>
                </div>
                <div className="py-1 rounded bg-slate-900 border border-slate-800">
                  <span className="text-amber-300 font-bold">{impact.sharedVars.length}</span>{' '}
                  <span className="text-slate-400">Shared</span>
                </div>
                <div className="py-1 rounded bg-slate-900 border border-slate-800">
                  <span className="text-emerald-300 font-bold">{impact.knowledgeChunks.length}</span>{' '}
                  <span className="text-slate-400">RAG</span>
                </div>
              </div>

              {impact.peerTemplates.length > 0 && (
                <div className="space-y-1 max-h-24 overflow-y-auto pr-0.5">
                  <div className="text-[10px] text-slate-400">
                    Modifying affects {impact.peerTemplates.length} coupled template
                    {impact.peerTemplates.length === 1 ? '' : 's'}:
                  </div>
                  {impact.peerTemplates.slice(0, 4).map((peer) => (
                    <div
                      key={peer.id}
                      className="flex items-center justify-between gap-1.5 px-2 py-1 rounded bg-slate-900 border border-slate-800"
                    >
                      <span className="text-[10px] text-slate-200 truncate">{peer.label}</span>
                      {onLoadTemplate && peer.rawContent && (
                        <button
                          type="button"
                          onClick={() => onLoadTemplate(peer.rawContent!, peer.label)}
                          className="text-[9.5px] text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-0.5 shrink-0 cursor-pointer"
                        >
                          <span>Load</span>
                          <ArrowUpRight className="w-2.5 h-2.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
