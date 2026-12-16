import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import {
  Network,
  Database,
  Braces,
  FileText,
  Search,
  AlertTriangle,
  ArrowRight,
  RotateCcw,
  ShieldAlert,
  Wand2,
  BookOpen,
} from 'lucide-react';
import { PromptTemplate, RAGDocument } from '../../types';
import { DEFAULT_RAG_DOCUMENTS } from '../../data/ragDocumentationLibrary';
import { parsePromptPlaceholders } from '../../utils/promptVariableParser';
import { SavedRefinedPrompt } from '../../utils/refinedPromptLibrary';

interface PromptDependencyGraphProps {
  templates: Partial<PromptTemplate>[];
  savedRefinedItems?: SavedRefinedPrompt[];
  currentPrompt: string;
  activeTemplateId?: string | null;
  linkedRAGDocIds: string[];
  ragDocuments?: RAGDocument[];
  onLoadTemplate?: (content: string, templateName: string) => void;
  onSendToRefiner?: (content: string, templateName: string) => void;
  onSelectRagDoc?: (docId: string) => void;
}

type NodeKind = 'knowledge' | 'variable' | 'template';
type LayoutMode = 'force' | 'layered';

interface GraphNode extends d3.SimulationNodeDatum {
  id: string;
  kind: NodeKind;
  label: string;
  subtitle: string;
  sensitivity: 'low' | 'medium' | 'high' | 'critical';
  jurisdictions: string[];
  rawContent?: string;
  sourceDoc?: RAGDocument;
  usageCount?: number;
}

interface GraphEdge {
  id: string;
  from: string;
  to: string;
  relation: 'grounds' | 'feeds-variable' | 'parameterizes';
}

const SENSITIVITY_RANK: Record<'low' | 'medium' | 'high' | 'critical', number> = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

function inferDocKeywords(doc: RAGDocument): RegExp {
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

export const PromptDependencyGraph: React.FC<PromptDependencyGraphProps> = ({
  templates,
  savedRefinedItems = [],
  currentPrompt,
  activeTemplateId,
  linkedRAGDocIds,
  ragDocuments,
  onLoadTemplate,
  onSendToRefiner,
  onSelectRagDoc,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sensitivityFilter, setSensitivityFilter] = useState<string>('All');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('force');
  const svgRef = useRef<SVGSVGElement | null>(null);

  const knowledgeDocs = useMemo<RAGDocument[]>(() => {
    if (ragDocuments && ragDocuments.length > 0) return ragDocuments;
    try {
      const saved = localStorage.getItem('omni_rag_docs');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return DEFAULT_RAG_DOCUMENTS;
  }, [ragDocuments]);

  const { nodes, edges } = useMemo(() => {
    const graphNodes: GraphNode[] = [];
    const graphEdges: GraphEdge[] = [];
    const edgeSeen = new Set<string>();

    const addEdge = (from: string, to: string, relation: GraphEdge['relation']) => {
      const key = `${from}=>${to}:${relation}`;
      if (edgeSeen.has(key)) return;
      edgeSeen.add(key);
      graphEdges.push({ id: key, from, to, relation });
    };

    interface NormalizedTemplateEntry {
      nodeId: string;
      name: string;
      content: string;
      subtitle: string;
      sensitivity: 'low' | 'medium' | 'high' | 'critical';
      jurisdictions: string[];
      explicitRagIds: string[];
    }

    const templateEntries: NormalizedTemplateEntry[] = [];

    if (currentPrompt.trim()) {
      templateEntries.push({
        nodeId: 'tpl:active-draft',
        name: 'Active Editor Draft',
        content: currentPrompt,
        subtitle: `Workspace Draft · ${linkedRAGDocIds.length} RAG linked`,
        sensitivity: 'high',
        jurisdictions: ['EU-AI-ACT', 'DORA', 'NIST-AI-RMF'],
        explicitRagIds: linkedRAGDocIds,
      });
    }

    templates.forEach((t, idx) => {
      const tplId = t.id || `tpl_${idx}`;
      const tplName = t.name || `Template ${idx + 1}`;
      const latestVer = t.versions?.[0];
      const content = t.draftContent || latestVer?.content || '';
      const sensitivity: 'low' | 'medium' | 'high' | 'critical' =
        t.sensitivity ||
        (t.safetyTier === 'Tier-1-Strict' || t.safetyTier === 'Air-Gapped'
          ? 'critical'
          : t.safetyTier === 'Tier-2-Caution'
          ? 'high'
          : 'medium');

      templateEntries.push({
        nodeId: `tpl:${tplId}`,
        name: tplName,
        content,
        subtitle: `${t.category || 'Governance'}${activeTemplateId === tplId ? ' · Active' : ''}`,
        sensitivity,
        jurisdictions: t.jurisdictions || ['NIST-AI-RMF'],
        explicitRagIds: latestVer?.ragContextFiles || [],
      });
    });

    savedRefinedItems.slice(0, 6).forEach((item) => {
      templateEntries.push({
        nodeId: `tpl:lib_${item.id}`,
        name: item.title,
        content: item.promptText,
        subtitle: `Saved Library · ${item.category || 'AI Governance'}`,
        sensitivity: item.safetyScore >= 95 ? 'critical' : item.safetyScore >= 85 ? 'high' : 'medium',
        jurisdictions: item.tags.filter((t) => /eu-ai-act|dora|nist|iso|sec/i.test(t)),
        explicitRagIds: [],
      });
    });

    knowledgeDocs.forEach((doc) => {
      const sensitivity: 'low' | 'medium' | 'high' | 'critical' =
        doc.category === 'OPA_REGO' || doc.category === 'IASOS_AAP1' || doc.category === 'EU_AI_ACT'
          ? 'critical'
          : 'high';
      graphNodes.push({
        id: `rag:${doc.id}`,
        kind: 'knowledge',
        label: doc.name,
        subtitle: `${doc.category} v${doc.version}`,
        sensitivity,
        jurisdictions: [doc.category],
        rawContent: doc.contentSnippet,
        sourceDoc: doc,
      });
    });

    const variableMap = new Map<
      string,
      {
        name: string;
        count: number;
        sensitivity: 'low' | 'medium' | 'high' | 'critical';
        jurisdictions: Set<string>;
      }
    >();

    templateEntries.forEach((tpl) => {
      graphNodes.push({
        id: tpl.nodeId,
        kind: 'template',
        label: tpl.name,
        subtitle: tpl.subtitle,
        sensitivity: tpl.sensitivity,
        jurisdictions: tpl.jurisdictions,
        rawContent: tpl.content,
      });

      const parsed = parsePromptPlaceholders(tpl.content);
      const matchedDocIds = new Set<string>(tpl.explicitRagIds);

      knowledgeDocs.forEach((doc) => {
        const regex = inferDocKeywords(doc);
        if (regex.test(tpl.content) || regex.test(tpl.name) || regex.test(tpl.jurisdictions.join(' '))) {
          matchedDocIds.add(doc.id);
        }
      });

      matchedDocIds.forEach((docId) => {
        if (knowledgeDocs.some((d) => d.id === docId)) {
          addEdge(`rag:${docId}`, tpl.nodeId, 'grounds');
        }
      });

      parsed.fields.forEach((field) => {
        const varNodeId = `var:${field.name}`;
        addEdge(varNodeId, tpl.nodeId, 'parameterizes');

        const existing = variableMap.get(field.name);
        if (existing) {
          existing.count += 1;
          if (SENSITIVITY_RANK[tpl.sensitivity] > SENSITIVITY_RANK[existing.sensitivity]) {
            existing.sensitivity = tpl.sensitivity;
          }
          tpl.jurisdictions.forEach((j) => existing.jurisdictions.add(j));
        } else {
          variableMap.set(field.name, {
            name: field.name,
            count: 1,
            sensitivity: tpl.sensitivity,
            jurisdictions: new Set(tpl.jurisdictions),
          });
        }

        knowledgeDocs.forEach((doc) => {
          const vLow = field.name.toLowerCase();
          if (
            (doc.category === 'EU_AI_ACT' && /(jurisdiction|model|regime|annex|provider)/.test(vLow)) ||
            (doc.category === 'OPA_REGO' && /(policy|constraint|rule|system|pipeline)/.test(vLow)) ||
            (doc.category === 'NIST' && /(model|risk|context|retrieved|pipeline|topic)/.test(vLow)) ||
            (doc.category === 'IASOS_AAP1' && /(enclave|cluster|telemetry|incident)/.test(vLow)) ||
            (doc.category === 'CUSTOM' && /(audit|incident|telemetry|dataset)/.test(vLow))
          ) {
            addEdge(`rag:${doc.id}`, varNodeId, 'feeds-variable');
          }
        });
      });
    });

    variableMap.forEach((meta, name) => {
      graphNodes.push({
        id: `var:${name}`,
        kind: 'variable',
        label: `{{${name}}}`,
        subtitle:
          meta.count >= 2
            ? `Shared across ${meta.count} templates`
            : `Used in 1 template`,
        sensitivity: meta.sensitivity,
        jurisdictions: Array.from(meta.jurisdictions),
        usageCount: meta.count,
      });
    });

    return { nodes: graphNodes, edges: graphEdges };
  }, [knowledgeDocs, templates, savedRefinedItems, currentPrompt, activeTemplateId, linkedRAGDocIds]);

  const filteredNodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return nodes.filter((n) => {
      if (sensitivityFilter !== 'All' && n.sensitivity !== sensitivityFilter) return false;
      if (!q) return true;
      return (
        n.label.toLowerCase().includes(q) ||
        n.subtitle.toLowerCase().includes(q) ||
        n.jurisdictions.some((j) => j.toLowerCase().includes(q))
      );
    });
  }, [nodes, searchQuery, sensitivityFilter]);

  const visibleNodeIds = useMemo(() => new Set(filteredNodes.map((n) => n.id)), [filteredNodes]);

  const visibleEdges = useMemo(
    () => edges.filter((e) => visibleNodeIds.has(e.from) && visibleNodeIds.has(e.to)),
    [edges, visibleNodeIds]
  );

  // Compute transitive blast radius & sibling template coupling (via shared variables / shared RAG chunks)
  const impactAnalysis = useMemo(() => {
    if (!selectedNodeId) return null;
    const node = nodes.find((n) => n.id === selectedNodeId);
    if (!node) return null;

    const impactedIds = new Set<string>([selectedNodeId]);
    const queueForward = [selectedNodeId];
    while (queueForward.length > 0) {
      const curr = queueForward.shift()!;
      edges.forEach((e) => {
        if (e.from === curr && !impactedIds.has(e.to)) {
          impactedIds.add(e.to);
          queueForward.push(e.to);
        }
      });
    }
    const queueBackward = [selectedNodeId];
    while (queueBackward.length > 0) {
      const curr = queueBackward.shift()!;
      edges.forEach((e) => {
        if (e.to === curr && !impactedIds.has(e.from)) {
          impactedIds.add(e.from);
          queueBackward.push(e.from);
        }
      });
    }

    // When a template is selected, also include peer templates sharing the same variable or knowledge chunk
    if (node.kind === 'template') {
      const directDeps = edges.filter((e) => e.to === selectedNodeId).map((e) => e.from);
      directDeps.forEach((depId) => {
        edges.forEach((e) => {
          if (e.from === depId) {
            impactedIds.add(e.to);
          }
        });
      });
    }

    const affectedTemplates = nodes.filter(
      (n) => n.kind === 'template' && impactedIds.has(n.id) && n.id !== selectedNodeId
    );
    const affectedVariables = nodes.filter(
      (n) => n.kind === 'variable' && impactedIds.has(n.id) && n.id !== selectedNodeId
    );
    const affectedKnowledge = nodes.filter(
      (n) => n.kind === 'knowledge' && impactedIds.has(n.id) && n.id !== selectedNodeId
    );

    const allInScope = nodes.filter((n) => impactedIds.has(n.id));
    let highestSensitivity: 'low' | 'medium' | 'high' | 'critical' = node.sensitivity;
    allInScope.forEach((n) => {
      if (SENSITIVITY_RANK[n.sensitivity] > SENSITIVITY_RANK[highestSensitivity]) {
        highestSensitivity = n.sensitivity;
      }
    });

    const impactedJurisdictions = Array.from(
      new Set(allInScope.flatMap((n) => n.jurisdictions))
    ).slice(0, 8);

    return {
      node,
      impactedIds,
      affectedTemplates,
      affectedVariables,
      affectedKnowledge,
      highestSensitivity,
      impactedJurisdictions,
    };
  }, [selectedNodeId, nodes, edges]);

  const knowledgeNodes = filteredNodes.filter((n) => n.kind === 'knowledge');
  const variableNodes = filteredNodes.filter((n) => n.kind === 'variable');
  const templateNodes = filteredNodes.filter((n) => n.kind === 'template');
  const sharedVariableCount = variableNodes.filter((v) => (v.usageCount || 0) >= 2).length;

  // D3.js Interactive Graph Rendering (Force-Directed & Layered Flow)
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const width = 980;
    const maxCol = Math.max(knowledgeNodes.length, variableNodes.length, templateNodes.length, 5);
    const height = Math.max(520, maxCol * 62 + 80);

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();
    svg.attr('viewBox', `0 0 ${width} ${height}`);

    const defs = svg.append('defs');
    const addMarker = (id: string, color: string) => {
      defs
        .append('marker')
        .attr('id', id)
        .attr('viewBox', '0 -4 8 8')
        .attr('refX', 18)
        .attr('refY', 0)
        .attr('markerWidth', 5)
        .attr('markerHeight', 5)
        .attr('orient', 'auto')
        .append('path')
        .attr('d', 'M0,-4L8,0L0,4')
        .attr('fill', color);
    };
    addMarker('arrow-var', '#22d3ee');
    addMarker('arrow-rag', '#34d399');
    addMarker('arrow-tpl', '#818cf8');
    addMarker('arrow-dim', '#1e293b');

    const rootGroup = svg.append('g').attr('class', 'd3-viewport');

    const zoomBehavior = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.45, 2.4])
      .on('zoom', (event) => {
        rootGroup.attr('transform', event.transform.toString());
      });
    svg.call(zoomBehavior);

    const simNodes: GraphNode[] = filteredNodes.map((n) => ({ ...n }));
    const nodeById = new Map(simNodes.map((n) => [n.id, n]));

    interface SimLink extends d3.SimulationLinkDatum<GraphNode> {
      id: string;
      fromId: string;
      toId: string;
      relation: GraphEdge['relation'];
      source: string | GraphNode;
      target: string | GraphNode;
    }

    const simLinks: SimLink[] = visibleEdges
      .filter((e) => nodeById.has(e.from) && nodeById.has(e.to))
      .map((e) => ({
        id: e.id,
        fromId: e.from,
        toId: e.to,
        relation: e.relation,
        source: e.from,
        target: e.to,
      }));

    const targetX = (kind: NodeKind) =>
      kind === 'knowledge' ? 165 : kind === 'variable' ? width / 2 : width - 175;

    const isNodeImpacted = (id: string) => !impactAnalysis || impactAnalysis.impactedIds.has(id);
    const isEdgeImpacted = (e: { fromId: string; toId: string }) =>
      !impactAnalysis ||
      (impactAnalysis.impactedIds.has(e.fromId) && impactAnalysis.impactedIds.has(e.toId));

    const edgeColor = (d: SimLink) => {
      if (!isEdgeImpacted(d)) return '#1e293b';
      if (d.relation === 'parameterizes') return '#22d3ee';
      if (d.relation === 'feeds-variable') return '#34d399';
      return '#818cf8';
    };

    const nodeFill = (d: GraphNode) => {
      if (d.id === selectedNodeId) return '#312e81';
      if (d.kind === 'knowledge') return '#052e26';
      if (d.kind === 'variable') return (d.usageCount || 0) >= 2 ? '#164e63' : '#082f49';
      return '#0f172a';
    };

    const nodeStroke = (d: GraphNode) => {
      if (d.id === selectedNodeId) return '#f59e0b';
      if (d.kind === 'knowledge') return '#10b981';
      if (d.kind === 'variable') return (d.usageCount || 0) >= 2 ? '#f59e0b' : '#06b6d4';
      return '#6366f1';
    };

    if (layoutMode === 'layered') {
      // Deterministic D3 3-column flow layout with curved cubic splines
      const colGroups: Array<{ items: GraphNode[]; x: number; title: string; color: string }> = [
        { items: simNodes.filter((n) => n.kind === 'knowledge'), x: 165, title: `RAG KNOWLEDGE CHUNKS (${knowledgeNodes.length})`, color: '#34d399' },
        { items: simNodes.filter((n) => n.kind === 'variable'), x: width / 2, title: `VARIABLES (${variableNodes.length})`, color: '#22d3ee' },
        { items: simNodes.filter((n) => n.kind === 'template'), x: width - 175, title: `PROMPT TEMPLATES (${templateNodes.length})`, color: '#a5b4fc' },
      ];

      colGroups.forEach((col) => {
        rootGroup
          .append('text')
          .attr('x', col.x)
          .attr('y', 26)
          .attr('text-anchor', 'middle')
          .attr('fill', col.color)
          .attr('font-size', 11)
          .attr('font-weight', 700)
          .attr('font-family', 'monospace')
          .text(col.title);

        const avail = height - 76;
        const step = col.items.length > 0 ? avail / col.items.length : 60;
        col.items.forEach((n, idx) => {
          n.x = col.x;
          n.y = 52 + step * idx + step / 2;
        });
      });

      const linkGen = d3
        .linkHorizontal<{ source: [number, number]; target: [number, number] }, [number, number]>()
        .x((d) => d[0])
        .y((d) => d[1]);

      rootGroup
        .append('g')
        .selectAll('path')
        .data(simLinks)
        .join('path')
        .attr('d', (d) => {
          const s = nodeById.get(d.fromId);
          const t = nodeById.get(d.toId);
          if (!s || !t) return '';
          const sOff = s.kind === 'variable' ? 92 : 112;
          const tOff = t.kind === 'variable' ? 92 : 112;
          return linkGen({
            source: [(s.x || 0) + sOff, s.y || 0],
            target: [(t.x || 0) - tOff, t.y || 0],
          });
        })
        .attr('fill', 'none')
        .attr('stroke', edgeColor)
        .attr('stroke-width', (d) => (isEdgeImpacted(d) && impactAnalysis ? 2.2 : 1.3))
        .attr('stroke-opacity', (d) => (isEdgeImpacted(d) ? 0.85 : 0.22))
        .attr('stroke-dasharray', (d) => (d.relation === 'grounds' ? '5 4' : ''));

      const nodeGroups = rootGroup
        .append('g')
        .selectAll('g')
        .data(simNodes)
        .join('g')
        .attr('transform', (d) => `translate(${d.x || 0}, ${d.y || 0})`)
        .style('cursor', 'pointer')
        .style('opacity', (d) => (isNodeImpacted(d.id) ? 1 : 0.26))
        .on('click', (_event, d) => {
          setSelectedNodeId((prev) => (prev === d.id ? null : d.id));
        });

      nodeGroups
        .append('rect')
        .attr('x', (d) => (d.kind === 'variable' ? -92 : -112))
        .attr('y', -21)
        .attr('width', (d) => (d.kind === 'variable' ? 184 : 224))
        .attr('height', 42)
        .attr('rx', 8)
        .attr('fill', nodeFill)
        .attr('stroke', nodeStroke)
        .attr('stroke-width', (d) => (d.id === selectedNodeId || (d.usageCount || 0) >= 2 ? 2 : 1.2));

      nodeGroups
        .append('text')
        .attr('x', (d) => (d.kind === 'variable' ? -82 : -102))
        .attr('y', -4)
        .attr('fill', '#f1f5f9')
        .attr('font-size', 11)
        .attr('font-weight', 700)
        .attr('font-family', 'monospace')
        .text((d) => (d.label.length > 24 ? `${d.label.slice(0, 23)}…` : d.label));

      nodeGroups
        .append('text')
        .attr('x', (d) => (d.kind === 'variable' ? -82 : -102))
        .attr('y', 12)
        .attr('fill', (d) => ((d.usageCount || 0) >= 2 ? '#fcd34d' : '#94a3b8'))
        .attr('font-size', 9.5)
        .attr('font-family', 'monospace')
        .text((d) => (d.subtitle.length > 27 ? `${d.subtitle.slice(0, 26)}…` : d.subtitle));

      return;
    }

    // Force-Directed D3 Simulation Mode
    simNodes.forEach((n, idx) => {
      n.x = targetX(n.kind) + ((idx % 3) - 1) * 18;
      n.y = height / 2 + ((idx % 7) - 3) * 42;
    });

    const linkSelection = rootGroup
      .append('g')
      .selectAll<SVGLineElement, SimLink>('line')
      .data(simLinks)
      .join('line')
      .attr('stroke', edgeColor)
      .attr('stroke-width', (d) => (isEdgeImpacted(d) && impactAnalysis ? 2.4 : 1.3))
      .attr('stroke-opacity', (d) => (isEdgeImpacted(d) ? 0.8 : 0.2))
      .attr('stroke-dasharray', (d) => (d.relation === 'grounds' ? '5 4' : ''))
      .attr('marker-end', (d) => {
        if (!isEdgeImpacted(d)) return 'url(#arrow-dim)';
        if (d.relation === 'parameterizes') return 'url(#arrow-var)';
        if (d.relation === 'feeds-variable') return 'url(#arrow-rag)';
        return 'url(#arrow-tpl)';
      });

    const simulation = d3
      .forceSimulation<GraphNode>(simNodes)
      .force(
        'link',
        d3
          .forceLink<GraphNode, SimLink>(simLinks)
          .id((d) => d.id)
          .distance(155)
          .strength(0.55)
      )
      .force('charge', d3.forceManyBody().strength(-280))
      .force('x', d3.forceX<GraphNode>((d) => targetX(d.kind)).strength(0.45))
      .force('y', d3.forceY(height / 2).strength(0.14))
      .force('collide', d3.forceCollide<GraphNode>(44));

    const dragBehavior = d3
      .drag<SVGGElement, GraphNode>()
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
      .selectAll<SVGGElement, GraphNode>('g')
      .data(simNodes)
      .join('g')
      .style('cursor', 'pointer')
      .style('opacity', (d) => (isNodeImpacted(d.id) ? 1 : 0.25))
      .on('click', (_event, d) => {
        setSelectedNodeId((prev) => (prev === d.id ? null : d.id));
      })
      .call(dragBehavior);

    nodeGroups
      .append('circle')
      .attr('r', (d) => (d.kind === 'variable' && (d.usageCount || 0) >= 2 ? 21 : d.kind === 'template' ? 19 : 16))
      .attr('fill', nodeFill)
      .attr('stroke', nodeStroke)
      .attr('stroke-width', (d) => (d.id === selectedNodeId || (d.usageCount || 0) >= 2 ? 2.5 : 1.5));

    nodeGroups
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', 4)
      .attr('fill', '#e2e8f0')
      .attr('font-size', 9)
      .attr('font-weight', 700)
      .attr('font-family', 'monospace')
      .text((d) => (d.kind === 'knowledge' ? 'RAG' : d.kind === 'variable' ? 'VAR' : 'TPL'));

    nodeGroups
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('y', 32)
      .attr('fill', '#f1f5f9')
      .attr('font-size', 10.5)
      .attr('font-weight', 600)
      .attr('font-family', 'monospace')
      .text((d) => (d.label.length > 22 ? `${d.label.slice(0, 21)}…` : d.label));

    simulation.on('tick', () => {
      linkSelection
        .attr('x1', (d) => ((d.source as GraphNode).x ?? 0))
        .attr('y1', (d) => ((d.source as GraphNode).y ?? 0))
        .attr('x2', (d) => ((d.target as GraphNode).x ?? 0))
        .attr('y2', (d) => ((d.target as GraphNode).y ?? 0));

      nodeGroups.attr('transform', (d) => `translate(${d.x ?? 0}, ${d.y ?? 0})`);
    });

    return () => {
      simulation.stop();
    };
  }, [
    filteredNodes,
    visibleEdges,
    impactAnalysis,
    selectedNodeId,
    layoutMode,
    knowledgeNodes.length,
    variableNodes.length,
    templateNodes.length,
  ]);

  const sensitivityTextClass = (s: GraphNode['sensitivity']) => {
    if (s === 'critical') return 'text-rose-400';
    if (s === 'high') return 'text-amber-300';
    if (s === 'medium') return 'text-cyan-300';
    return 'text-emerald-300';
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border border-slate-800 rounded-xl overflow-hidden font-sans">
      {/* Header */}
      <div className="p-4 bg-slate-950 border-b border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-indigo-950/80 border border-indigo-800/80 text-indigo-300">
            <Network className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2 flex-wrap">
              <span>D3.js Template Dependency &amp; Shared Variable Graph</span>
              <span className="text-xs font-mono text-cyan-300 tabular-nums font-normal">
                &middot; {knowledgeNodes.length} RAG Chunks &middot; {variableNodes.length} Variables ({sharedVariableCount} shared) &middot; {templateNodes.length} Templates
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Drag nodes or scroll to zoom in D3 Force view, or toggle D3 Layered Flow. Click any node to trace blast radius across shared variables and knowledge chunks.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5 text-[11px] font-mono">
            <button
              type="button"
              onClick={() => setLayoutMode('force')}
              className={`px-2.5 py-1 rounded cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                layoutMode === 'force' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              D3 Force
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('layered')}
              className={`px-2.5 py-1 rounded cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                layoutMode === 'layered' ? 'bg-cyan-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              D3 Layered Flow
            </button>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search node, {{var}}, policy..."
              className="bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500 w-48"
            />
          </div>

          <select
            value={sensitivityFilter}
            onChange={(e) => setSensitivityFilter(e.target.value)}
            aria-label="Filter dependency nodes by sensitivity"
            className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs font-mono text-slate-200 outline-none focus:border-cyan-500"
          >
            <option value="All">All Risk Tiers</option>
            <option value="critical">Critical Only</option>
            <option value="high">High Risk</option>
            <option value="medium">Medium Risk</option>
            <option value="low">Low Risk</option>
          </select>

          {selectedNodeId && (
            <button
              type="button"
              onClick={() => setSelectedNodeId(null)}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-mono text-slate-300 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Clear Focus</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Split Canvas + Impact Inspector */}
      <div className="flex-1 flex flex-col xl:flex-row overflow-hidden">
        <div className="flex-1 overflow-auto bg-slate-950/60 p-3 flex items-center justify-center">
          <svg
            ref={svgRef}
            className="w-full h-full min-h-[480px] select-none"
            role="img"
            aria-label="D3.js dependency graph connecting RAG knowledge chunks, shared variables, and prompt templates"
          />
        </div>

        {/* Impact Analysis Drawer */}
        <aside className="w-full xl:w-96 border-t xl:border-t-0 xl:border-l border-slate-800 bg-slate-950 p-4 flex flex-col gap-3.5 overflow-y-auto shrink-0">
          {!impactAnalysis ? (
            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-2 font-mono font-bold text-slate-200 uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Update Impact Analyzer</span>
              </div>
              <p className="text-slate-400 leading-relaxed">
                Select any RAG knowledge chunk, shared {'{{variable}}'}, or base prompt template in the D3.js graph to trace coupled templates and upstream grounding dependencies before editing.
              </p>

              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2 text-[11px] font-mono">
                <div className="font-bold text-slate-300">D3 Node Legend</div>
                <div className="flex items-center gap-2 text-emerald-300">
                  <Database className="w-3.5 h-3.5 shrink-0" />
                  <span>RAG Knowledge Chunk (OPA, NIST, EU AI Act)</span>
                </div>
                <div className="flex items-center gap-2 text-amber-300">
                  <Braces className="w-3.5 h-3.5 shrink-0" />
                  <span>Shared Variable (amber outline = 2+ templates)</span>
                </div>
                <div className="flex items-center gap-2 text-cyan-300">
                  <Braces className="w-3.5 h-3.5 shrink-0" />
                  <span>Single-Template Variable ({'{{variable}}'})</span>
                </div>
                <div className="flex items-center gap-2 text-indigo-300">
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  <span>Prompt Template / Active Draft</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3.5 text-xs">
              <div className="pb-2.5 border-b border-slate-800 space-y-1">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                  <span className="uppercase font-bold text-amber-300">
                    {impactAnalysis.node.kind} Impact Focus
                  </span>
                  <span
                    className={`font-bold flex items-center gap-1 ${sensitivityTextClass(
                      impactAnalysis.highestSensitivity
                    )}`}
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Max Risk: {impactAnalysis.highestSensitivity}</span>
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-100 font-mono break-all">
                  {impactAnalysis.node.label}
                </h3>
                <p className="text-[11px] text-slate-400">{impactAnalysis.node.subtitle}</p>
              </div>

              {/* Blast Radius Summary */}
              <div className="grid grid-cols-3 gap-2 text-center font-mono">
                <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="text-base font-bold text-indigo-300 tabular-nums">
                    {impactAnalysis.affectedTemplates.length}
                  </div>
                  <div className="text-[10px] text-slate-400">Templates</div>
                </div>
                <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="text-base font-bold text-cyan-300 tabular-nums">
                    {impactAnalysis.affectedVariables.length}
                  </div>
                  <div className="text-[10px] text-slate-400">Variables</div>
                </div>
                <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="text-base font-bold text-emerald-300 tabular-nums">
                    {impactAnalysis.affectedKnowledge.length}
                  </div>
                  <div className="text-[10px] text-slate-400">RAG Chunks</div>
                </div>
              </div>

              {impactAnalysis.impactedJurisdictions.length > 0 && (
                <div className="text-[11px] font-mono text-slate-400">
                  <span className="text-slate-300 font-semibold">Jurisdictions in scope: </span>
                  <span>{impactAnalysis.impactedJurisdictions.join(' · ')}</span>
                </div>
              )}

              {impactAnalysis.affectedTemplates.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono font-bold text-indigo-300">
                    Coupled / Affected Templates ({impactAnalysis.affectedTemplates.length})
                  </div>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {impactAnalysis.affectedTemplates.map((tpl) => (
                      <div
                        key={tpl.id}
                        className="p-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-mono font-semibold text-slate-200 truncate">
                            {tpl.label}
                          </div>
                          <div className="text-[10px] font-mono text-slate-400 truncate">
                            {tpl.subtitle}
                          </div>
                        </div>
                        {onLoadTemplate && tpl.rawContent && (
                          <button
                            type="button"
                            onClick={() => onLoadTemplate(tpl.rawContent!, tpl.label)}
                            className="px-2 py-1 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-800 text-cyan-300 text-[10px] font-mono font-bold whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Open
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {impactAnalysis.affectedVariables.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono font-bold text-cyan-300">
                    Referenced Variables ({impactAnalysis.affectedVariables.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
                    {impactAnalysis.affectedVariables.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedNodeId(v.id)}
                        className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 hover:border-cyan-600 text-cyan-300 cursor-pointer"
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {impactAnalysis.affectedKnowledge.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono font-bold text-emerald-300">
                    Knowledge Chunks ({impactAnalysis.affectedKnowledge.length})
                  </div>
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {impactAnalysis.affectedKnowledge.map((doc) => (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => setSelectedNodeId(doc.id)}
                        className="w-full text-left p-2 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-mono text-emerald-300 truncate cursor-pointer"
                      >
                        {doc.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-slate-800 flex flex-wrap gap-2">
                {impactAnalysis.node.kind === 'template' &&
                  impactAnalysis.node.rawContent &&
                  onLoadTemplate && (
                    <button
                      type="button"
                      onClick={() =>
                        onLoadTemplate(impactAnalysis.node.rawContent!, impactAnalysis.node.label)
                      }
                      className="flex-1 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <span>Open in Editor</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                {impactAnalysis.node.kind === 'template' &&
                  impactAnalysis.node.rawContent &&
                  onSendToRefiner && (
                    <button
                      type="button"
                      onClick={() =>
                        onSendToRefiner(impactAnalysis.node.rawContent!, impactAnalysis.node.label)
                      }
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Wand2 className="w-3.5 h-3.5" />
                      <span>Refine</span>
                    </button>
                  )}
                {impactAnalysis.node.kind === 'knowledge' &&
                  impactAnalysis.node.sourceDoc &&
                  onSelectRagDoc && (
                    <button
                      type="button"
                      onClick={() => onSelectRagDoc(impactAnalysis.node.sourceDoc!.id)}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Inspect in RAG Context</span>
                    </button>
                  )}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
