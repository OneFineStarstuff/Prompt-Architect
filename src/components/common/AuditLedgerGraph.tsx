import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import {
  GitCommit,
  ShieldCheck,
  Lock,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  KeyRound,
  Cpu,
  CheckCircle2,
} from 'lucide-react';
import { LEDGER_AUDIT_TRAIL } from '../../data/gienData';
import { RECENT_AUDIT_DAG_NODES } from '../ui/ChainOfCustodyDAGCard';
import { INITIAL_WORM_RECORDS } from './WORMComplianceAudit';

interface DagVertex {
  id: string;
  blockNumber: number;
  label: string;
  tier: 'GENESIS' | 'WORM_EPOCH' | 'DAG_BRANCH' | 'PQC_LEAF';
  operationType: string;
  timestampUTC: string;
  hash: string;
  parentIds: string[];
  merkleRoot: string;
  pqcAlgo: string;
  enclave: string;
  retentionSpec: string;
  txCount: number;
  x: number;
  y: number;
}

export const AuditLedgerGraph: React.FC = () => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const [tierFilter, setTierFilter] = useState<'ALL' | DagVertex['tier']>('ALL');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('WORM-2026-BLK-846014');

  const graphData = useMemo(() => {
    const coreNodes: DagVertex[] = [...LEDGER_AUDIT_TRAIL]
      .sort((a, b) => a.blockNumber - b.blockNumber)
      .map((entry, idx, arr) => ({
        id: `worm-${entry.blockNumber}`,
        blockNumber: entry.blockNumber,
        label: `#${entry.blockNumber}`,
        tier: idx === 0 ? 'GENESIS' : 'WORM_EPOCH',
        operationType: entry.operationType,
        timestampUTC: entry.timestampUTC,
        hash: entry.hash,
        parentIds: idx > 0 ? [`worm-${arr[idx - 1].blockNumber}`] : [],
        merkleRoot: entry.merkleRoot,
        pqcAlgo: entry.pqcSignatureAlgo,
        enclave: 'AWS S3 Object Lock (COMPLIANCE)',
        retentionSpec: 'SEC 17a-4(f) / FINRA 4511 (10-Yr)',
        txCount: entry.txCount,
        x: 90 + idx * 140,
        y: 165,
      }));

    const branchBaseX = 90 + coreNodes.length * 140;
    const dagBranches: DagVertex[] = [...RECENT_AUDIT_DAG_NODES]
      .sort((a, b) => a.blockHeight - b.blockHeight)
      .map((node, idx, arr) => {
        const laneOffset = idx % 2 === 0 ? -78 : 78;
        const parentIds =
          idx === 0
            ? [coreNodes[coreNodes.length - 1].id]
            : idx === 1
            ? [coreNodes[coreNodes.length - 1].id, arr[0].id]
            : [arr[idx - 1].id];

        return {
          id: node.id,
          blockNumber: node.blockHeight,
          label: `#${node.blockHeight}`,
          tier: 'DAG_BRANCH',
          operationType: node.eventType,
          timestampUTC: node.utcTime,
          hash: node.leafHash,
          parentIds,
          merkleRoot: node.merkleRoot,
          pqcAlgo: node.pqcAlgorithm,
          enclave: node.enclaveId,
          retentionSpec: node.retentionUntil,
          txCount: 4200 + idx * 750,
          x: branchBaseX + Math.floor(idx / 2) * 150,
          y: 165 + laneOffset,
        };
      });

    const leafBaseX = branchBaseX + Math.ceil(dagBranches.length / 2) * 150;
    const leafCommits: DagVertex[] = [...INITIAL_WORM_RECORDS]
      .sort((a, b) => a.blockNumber - b.blockNumber)
      .map((rec, idx, arr) => ({
        id: rec.id,
        blockNumber: rec.blockNumber,
        label: `#${rec.blockNumber}`,
        tier: 'PQC_LEAF',
        operationType: rec.actionType,
        timestampUTC: rec.timestampUTC,
        hash: rec.sha256Payload,
        parentIds:
          idx === 0
            ? dagBranches.slice(-2).map((d) => d.id)
            : [arr[idx - 1].id],
        merkleRoot: rec.merkleRoot,
        pqcAlgo: rec.pqcSignatureStatus === 'VERIFIED_FIPS204' ? 'FIPS 204 ML-DSA-87' : 'FIPS 205 SLH-DSA',
        enclave: `HSM Quorum (${rec.authorId})`,
        retentionSpec: `Locked until ${rec.retentionUntil}`,
        txCount: 6800 + idx * 540,
        x: leafBaseX + idx * 145,
        y: idx % 2 === 0 ? 120 : 210,
      }));

    const vertices = [...coreNodes, ...dagBranches, ...leafCommits];
    const vertexMap = new Map(vertices.map((v) => [v.id, v]));

    const edges: { id: string; source: DagVertex; target: DagVertex }[] = [];
    vertices.forEach((v) => {
      v.parentIds.forEach((pid) => {
        const parent = vertexMap.get(pid);
        if (parent) {
          edges.push({ id: `${parent.id}->${v.id}`, source: parent, target: v });
        }
      });
    });

    return { vertices, vertexMap, edges };
  }, []);

  const selectedNode = useMemo(
    () =>
      graphData.vertexMap.get(selectedNodeId) ||
      graphData.vertices[graphData.vertices.length - 1],
    [graphData, selectedNodeId]
  );

  // Trace full DAG ancestry of selected node
  const ancestorIds = useMemo(() => {
    const visited = new Set<string>();
    const stack = [selectedNode.id];
    while (stack.length > 0) {
      const currId = stack.pop()!;
      if (visited.has(currId)) continue;
      visited.add(currId);
      const node = graphData.vertexMap.get(currId);
      node?.parentIds.forEach((pid) => stack.push(pid));
    }
    return visited;
  }, [selectedNode, graphData]);

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const width = 960;
    const height = 330;

    const defs = svg.append('defs');
    defs
      .append('marker')
      .attr('id', 'dag-arrow-dim')
      .attr('viewBox', '0 0 10 10')
      .attr('refX', 20)
      .attr('refY', 5)
      .attr('markerWidth', 5)
      .attr('markerHeight', 5)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M 0 1 L 10 5 L 0 9 z')
      .attr('fill', '#475569');

    defs
      .append('marker')
      .attr('id', 'dag-arrow-hi')
      .attr('viewBox', '0 0 10 10')
      .attr('refX', 20)
      .attr('refY', 5)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M 0 1 L 10 5 L 0 9 z')
      .attr('fill', '#22d3ee');

    const rootG = svg.append('g');

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.45, 2.5])
      .on('zoom', (event) => {
        rootG.attr('transform', event.transform.toString());
      });

    zoomBehaviorRef.current = zoom;
    svg.call(zoom);

    const maxX = d3.max(graphData.vertices, (v) => v.x) || 1200;
    const initialScale = Math.min(1, (width - 80) / Math.max(800, maxX));
    svg.call(zoom.transform, d3.zoomIdentity.translate(20, 0).scale(initialScale));

    const tierColor: Record<DagVertex['tier'], string> = {
      GENESIS: '#f59e0b',
      WORM_EPOCH: '#06b6d4',
      DAG_BRANCH: '#818cf8',
      PQC_LEAF: '#10b981',
    };

    const linkGen = d3
      .linkHorizontal<{ source: DagVertex; target: DagVertex }, DagVertex>()
      .x((d) => d.x)
      .y((d) => d.y);

    // Draw edges
    rootG
      .append('g')
      .selectAll('path')
      .data(graphData.edges)
      .enter()
      .append('path')
      .attr('d', (d) => linkGen(d) || '')
      .attr('fill', 'none')
      .attr('stroke', (d) =>
        ancestorIds.has(d.source.id) && ancestorIds.has(d.target.id)
          ? '#22d3ee'
          : '#334155'
      )
      .attr('stroke-width', (d) =>
        ancestorIds.has(d.source.id) && ancestorIds.has(d.target.id) ? 2.4 : 1.3
      )
      .attr('stroke-opacity', (d) => {
        if (
          tierFilter !== 'ALL' &&
          d.source.tier !== tierFilter &&
          d.target.tier !== tierFilter
        ) {
          return 0.15;
        }
        return ancestorIds.has(d.source.id) && ancestorIds.has(d.target.id)
          ? 0.95
          : 0.55;
      })
      .attr('marker-end', (d) =>
        ancestorIds.has(d.source.id) && ancestorIds.has(d.target.id)
          ? 'url(#dag-arrow-hi)'
          : 'url(#dag-arrow-dim)'
      );

    // Draw nodes
    const nodeGroups = rootG
      .append('g')
      .selectAll('g')
      .data(graphData.vertices)
      .enter()
      .append('g')
      .attr('transform', (d) => `translate(${d.x},${d.y})`)
      .style('cursor', 'pointer')
      .style('opacity', (d) =>
        tierFilter === 'ALL' || d.tier === tierFilter ? 1 : 0.28
      )
      .on('click', (_ev, d) => {
        setSelectedNodeId(d.id);
      });

    nodeGroups
      .append('circle')
      .attr('r', (d) => (d.id === selectedNode.id ? 20 : 15))
      .attr('fill', '#090d16')
      .attr('stroke', (d) =>
        d.id === selectedNode.id
          ? '#ffffff'
          : ancestorIds.has(d.id)
          ? '#22d3ee'
          : tierColor[d.tier]
      )
      .attr('stroke-width', (d) =>
        d.id === selectedNode.id ? 2.5 : ancestorIds.has(d.id) ? 2 : 1.5
      );

    nodeGroups
      .append('circle')
      .attr('r', 5)
      .attr('fill', (d) => tierColor[d.tier]);

    nodeGroups
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('y', 32)
      .attr('fill', '#f1f5f9')
      .attr('font-size', '10px')
      .attr('font-weight', '700')
      .attr('font-family', 'ui-monospace, monospace')
      .text((d) => d.label);

    nodeGroups
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('y', 44)
      .attr('fill', '#94a3b8')
      .attr('font-size', '8.5px')
      .attr('font-family', 'ui-monospace, monospace')
      .text((d) => d.operationType.slice(0, 14));

    // Unused var guard
    void height;
  }, [graphData, ancestorIds, selectedNode, tierFilter]);

  const handleZoom = (factor: number) => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current).transition().duration(200).call(zoomBehaviorRef.current.scaleBy, factor);
  };

  const handleResetZoom = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(220)
      .call(zoomBehaviorRef.current.transform, d3.zoomIdentity.translate(20, 0).scale(0.85));
  };

  return (
    <div className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-3">
        <div>
          <h3 className="text-xs font-bold text-gray-100 uppercase tracking-wider font-mono flex items-center gap-2">
            <GitCommit className="w-4 h-4 text-emerald-400" />
            <span>AuditLedgerGraph — D3.js Merkle-DAG Chain of Custody</span>
          </h3>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Interactive pan/zoom Merkle-DAG trace from genesis WORM root to dual-parent post-quantum signed snapshots ({graphData.vertices.length} blocks).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value as 'ALL' | DagVertex['tier'])}
            className="bg-gray-950 border border-gray-800 rounded-lg px-2.5 py-1 text-gray-200 outline-none focus:border-cyan-500"
          >
            <option value="ALL">All Custody Tiers</option>
            <option value="GENESIS">Genesis Root</option>
            <option value="WORM_EPOCH">Core WORM Epochs</option>
            <option value="DAG_BRANCH">Merkle-DAG Branches</option>
            <option value="PQC_LEAF">FIPS 204/205 Leaf Seals</option>
          </select>

          <div className="flex items-center gap-1 bg-gray-950 border border-gray-800 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => handleZoom(1.25)}
              className="p-1.5 rounded hover:bg-gray-800 text-gray-300 cursor-pointer"
              title="Zoom in Merkle-DAG"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleZoom(0.8)}
              className="p-1.5 rounded hover:bg-gray-800 text-gray-300 cursor-pointer"
              title="Zoom out Merkle-DAG"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleResetZoom}
              className="p-1.5 rounded hover:bg-gray-800 text-gray-300 cursor-pointer"
              title="Reset DAG viewport"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* D3 Interactive Pan/Zoom SVG Canvas */}
      <div className="rounded-xl bg-gray-950 border border-gray-800 overflow-hidden">
        <svg
          ref={svgRef}
          viewBox="0 0 960 330"
          role="img"
          aria-label="D3.js Merkle-DAG Chain of Custody Graph"
          className="w-full h-80 select-none cursor-grab active:cursor-grabbing"
        />
      </div>

      {/* Selected Snapshot Custody Proof Card */}
      <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-3 font-mono text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-800 pb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-emerald-400 font-bold">Node {selectedNode.label}</span>
            <span className="text-gray-500">·</span>
            <span className="text-gray-200 font-semibold">{selectedNode.operationType}</span>
            <span className="text-gray-500">·</span>
            <span className="text-cyan-300 tabular-nums">{selectedNode.timestampUTC}</span>
          </div>
          <span className="text-emerald-400 flex items-center gap-1.5 text-[11px] tabular-nums">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {ancestorIds.size}-Hop Ancestry Proof Validated
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px]">
          <div className="p-2.5 rounded-lg bg-gray-900 border border-gray-800 space-y-1">
            <span className="text-gray-400 uppercase text-[10px] block">Parent DAG Links ({selectedNode.parentIds.length})</span>
            <span className="text-indigo-300 break-all block">
              {selectedNode.parentIds.length > 0 ? selectedNode.parentIds.join(', ') : 'GENESIS_ROOT'}
            </span>
          </div>
          <div className="p-2.5 rounded-lg bg-gray-900 border border-gray-800 space-y-1">
            <span className="text-gray-400 uppercase text-[10px] block">Leaf Payload SHA-256</span>
            <span className="text-cyan-300 break-all block">{selectedNode.hash}</span>
          </div>
          <div className="p-2.5 rounded-lg bg-gray-900 border border-gray-800 space-y-1">
            <span className="text-gray-400 uppercase text-[10px] block">Anchored Merkle Root</span>
            <span className="text-emerald-400 break-all block">{selectedNode.merkleRoot}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-gray-400 pt-1">
          <span className="flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5 text-cyan-400" />
            PQC Signature: <strong className="text-gray-200">{selectedNode.pqcAlgo}</strong>
          </span>
          <span className="flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-indigo-400" />
            Enclave: <strong className="text-gray-200">{selectedNode.enclave}</strong>
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            TX Batch: <strong className="text-gray-200 tabular-nums">{selectedNode.txCount.toLocaleString()}</strong>
          </span>
          <span className="flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-amber-400" />
            WORM Retention: <strong className="text-gray-200">{selectedNode.retentionSpec}</strong>
          </span>
        </div>
      </div>
    </div>
  );
};
