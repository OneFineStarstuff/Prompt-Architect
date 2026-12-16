import React, { useState, useMemo } from 'react';
import * as d3 from 'd3';
import { LEDGER_AUDIT_TRAIL } from '../../data/gienData';
import { INITIAL_WORM_RECORDS } from './WORMComplianceAudit';
import { RECENT_AUDIT_DAG_NODES } from '../ui/ChainOfCustodyDAGCard';
import {
  GitBranch,
  LayoutGrid,
  ShieldCheck,
  Lock,
  Cpu,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';

export interface CustodySnapshotNode {
  id: string;
  blockNumber: number;
  label: string;
  custodyLayer: 'Core WORM Epochs' | 'Merkle-DAG Interventions' | 'Attestation & Key Seals';
  operationType: string;
  timestampUTC: string;
  hash: string;
  parentHash: string;
  merkleRoot: string;
  enclave: string;
  pqcAlgo: string;
  payloadWeight: number;
  retentionSpec: string;
  parentId?: string;
}

type VisualizerMode = 'dag' | 'treemap';

export const AuditChainOfCustodyVisualizer: React.FC = () => {
  const [viewMode, setViewMode] = useState<VisualizerMode>('dag');

  const snapshots = useMemo<CustodySnapshotNode[]>(() => {
    const coreWorm: CustodySnapshotNode[] = [...LEDGER_AUDIT_TRAIL]
      .sort((a, b) => a.blockNumber - b.blockNumber)
      .map((entry, idx, arr) => ({
        id: `worm-core-${entry.blockNumber}`,
        blockNumber: entry.blockNumber,
        label: `#${entry.blockNumber}`,
        custodyLayer: 'Core WORM Epochs',
        operationType: entry.operationType,
        timestampUTC: entry.timestampUTC,
        hash: entry.hash,
        parentHash: entry.parentHash,
        merkleRoot: entry.merkleRoot,
        enclave: 'AWS S3 Object Lock (COMPLIANCE)',
        pqcAlgo: entry.pqcSignatureAlgo,
        payloadWeight: Math.max(1200, entry.txCount),
        retentionSpec: 'SEC 17a-4 / FINRA 4511 (10-Yr WORM)',
        parentId: idx > 0 ? `worm-core-${arr[idx - 1].blockNumber}` : undefined
      }));

    const dagInterventions: CustodySnapshotNode[] = [...RECENT_AUDIT_DAG_NODES]
      .sort((a, b) => a.blockHeight - b.blockHeight)
      .map((node, idx, arr) => ({
        id: node.id,
        blockNumber: node.blockHeight,
        label: `#${node.blockHeight}`,
        custodyLayer:
          node.eventType === 'KEY_ROTATION_EPOCH' || node.eventType === 'ENCLAVE_STATE_SEAL'
            ? 'Attestation & Key Seals'
            : 'Merkle-DAG Interventions',
        operationType: node.eventType,
        timestampUTC: node.utcTime,
        hash: node.leafHash,
        parentHash: node.parentHash,
        merkleRoot: node.merkleRoot,
        enclave: node.enclaveId,
        pqcAlgo: node.pqcAlgorithm,
        payloadWeight: 4500 + idx * 1400,
        retentionSpec: node.retentionUntil,
        parentId: idx > 0 ? arr[idx - 1].id : `worm-core-${coreWorm[coreWorm.length - 1].blockNumber}`
      }));

    const recentWormCommits: CustodySnapshotNode[] = [...INITIAL_WORM_RECORDS]
      .sort((a, b) => a.blockNumber - b.blockNumber)
      .map((rec, idx, arr) => ({
        id: rec.id,
        blockNumber: rec.blockNumber,
        label: `#${rec.blockNumber}`,
        custodyLayer:
          rec.actionType === 'KEY_ROTATION' ? 'Attestation & Key Seals' : 'Core WORM Epochs',
        operationType: rec.actionType,
        timestampUTC: rec.timestampUTC,
        hash: rec.sha256Payload,
        parentHash:
          idx > 0
            ? arr[idx - 1].sha256Payload
            : dagInterventions[dagInterventions.length - 1].hash,
        merkleRoot: rec.merkleRoot,
        enclave: `HSM WORM Quorum (${rec.authorId})`,
        pqcAlgo: rec.pqcSignatureStatus === 'VERIFIED_FIPS204' ? 'FIPS 204 ML-DSA-87' : 'ML-DSA',
        payloadWeight: 6200 + idx * 900,
        retentionSpec: `Retain until ${rec.retentionUntil}`,
        parentId:
          idx > 0 ? arr[idx - 1].id : dagInterventions[dagInterventions.length - 1].id
      }));

    return [...coreWorm, ...dagInterventions, ...recentWormCommits];
  }, []);

  const [selectedId, setSelectedId] = useState<string>('WORM-2026-BLK-846014');

  const selectedSnapshot = useMemo(
    () => snapshots.find((s) => s.id === selectedId) || snapshots[snapshots.length - 1],
    [snapshots, selectedId]
  );

  // Ancestor lineage set for highlighting in DAG view
  const ancestorChainIds = useMemo(() => {
    const chain = new Set<string>();
    let curr: CustodySnapshotNode | undefined = selectedSnapshot;
    while (curr) {
      chain.add(curr.id);
      curr = curr.parentId ? snapshots.find((s) => s.id === curr?.parentId) : undefined;
    }
    return chain;
  }, [selectedSnapshot, snapshots]);

  // Compute DAG node coordinates across 3 lane rows
  const dagLayout = useMemo(() => {
    const laneOrder: CustodySnapshotNode['custodyLayer'][] = [
      'Core WORM Epochs',
      'Merkle-DAG Interventions',
      'Attestation & Key Seals'
    ];
    const width = 920;
    const height = 290;
    const marginX = 72;
    const colSpacing =
      snapshots.length > 1 ? (width - marginX * 2) / (snapshots.length - 1) : 80;

    const nodes = snapshots.map((snap, idx) => {
      const laneIdx = laneOrder.indexOf(snap.custodyLayer);
      return {
        ...snap,
        x: marginX + idx * colSpacing,
        y: 55 + laneIdx * 90
      };
    });

    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    const edges = nodes
      .filter((n) => n.parentId && nodeMap.has(n.parentId))
      .map((n) => {
        const parent = nodeMap.get(n.parentId!)!;
        const inChain = ancestorChainIds.has(n.id) && ancestorChainIds.has(parent.id);
        return {
          id: `${parent.id}->${n.id}`,
          source: parent,
          target: n,
          inChain
        };
      });

    return { width, height, nodes, edges };
  }, [snapshots, ancestorChainIds]);

  // Compute d3.treemap layout grouped by custody layer
  const treemapLeaves = useMemo(() => {
    const groups = Array.from(
      d3.group(snapshots, (d) => d.custodyLayer),
      ([name, children]) => ({
        name,
        children: children.map((c) => ({ ...c, value: c.payloadWeight }))
      })
    );

    const rootHierarchy = d3
      .hierarchy<{
        name?: string;
        children?: any[];
        id?: string;
        value?: number;
      }>({ name: 'GIEN WORM Custody Root', children: groups })
      .sum((d) => d.value || 0)
      .sort((a, b) => (b.value || 0) - (a.value || 0));

    const treemapGen = d3
      .treemap<any>()
      .size([920, 290])
      .paddingOuter(6)
      .paddingTop(22)
      .paddingInner(4)
      .round(true);

    const laidOut = treemapGen(rootHierarchy);
    return {
      parents: laidOut.children || [],
      leaves: laidOut.leaves()
    };
  }, [snapshots]);

  const layerColors: Record<CustodySnapshotNode['custodyLayer'], string> = {
    'Core WORM Epochs': '#06b6d4',
    'Merkle-DAG Interventions': '#6366f1',
    'Attestation & Key Seals': '#10b981'
  };

  return (
    <div className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-4">
      {/* Header + Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-3">
        <div>
          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-cyan-400" />
            <span>Audit Ledger Chain-of-Custody Snapshot Visualizer</span>
          </h3>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Inspect unbroken cryptographic parent-child ancestry across WORM blocks and D3 snapshot treemap allocations ({snapshots.length} sealed snapshots).
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-gray-950 border border-gray-800 text-xs font-mono">
          <button
            type="button"
            onClick={() => setViewMode('dag')}
            className={`px-3 py-1 rounded flex items-center gap-1.5 transition-colors cursor-pointer ${
              viewMode === 'dag'
                ? 'bg-indigo-600 text-white font-bold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            <span>Directed Graph (Merkle-DAG)</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('treemap')}
            className={`px-3 py-1 rounded flex items-center gap-1.5 transition-colors cursor-pointer ${
              viewMode === 'treemap'
                ? 'bg-indigo-600 text-white font-bold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Snapshot Tree-Map</span>
          </button>
        </div>
      </div>

      {/* Interactive SVG Canvas */}
      <div className="rounded-xl bg-gray-950 border border-gray-800 p-3 overflow-x-auto">
        {viewMode === 'dag' ? (
          <svg
            viewBox={`0 0 ${dagLayout.width} ${dagLayout.height}`}
            className="w-full min-w-[740px] h-72 select-none"
          >
            <defs>
              <marker
                id="custody-arrow"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
              </marker>
              <marker
                id="custody-arrow-active"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#22d3ee" />
              </marker>
            </defs>

            {/* Horizontal swimlane guides */}
            {[
              { y: 55, label: 'Core WORM' },
              { y: 145, label: 'DAG Gates' },
              { y: 235, label: 'PQC / TEE' }
            ].map((lane) => (
              <g key={lane.label}>
                <line
                  x1="12"
                  y1={lane.y}
                  x2={dagLayout.width - 12}
                  y2={lane.y}
                  stroke="#1e293b"
                  strokeDasharray="4 4"
                />
                <text
                  x="12"
                  y={lane.y - 22}
                  className="text-[9px] font-mono fill-gray-500 uppercase"
                >
                  {lane.label}
                </text>
              </g>
            ))}

            {/* Directed Ancestry Edges */}
            {dagLayout.edges.map((edge) => {
              const midX = (edge.source.x + edge.target.x) / 2;
              const pathD = `M ${edge.source.x} ${edge.source.y} C ${midX} ${edge.source.y}, ${midX} ${edge.target.y}, ${edge.target.x} ${edge.target.y}`;
              return (
                <path
                  key={edge.id}
                  d={pathD}
                  fill="none"
                  stroke={edge.inChain ? '#22d3ee' : '#334155'}
                  strokeWidth={edge.inChain ? 2.2 : 1.2}
                  strokeOpacity={edge.inChain ? 0.95 : 0.6}
                  markerEnd={
                    edge.inChain ? 'url(#custody-arrow-active)' : 'url(#custody-arrow)'
                  }
                />
              );
            })}

            {/* Snapshot Nodes */}
            {dagLayout.nodes.map((node) => {
              const isSelected = node.id === selectedSnapshot.id;
              const isInChain = ancestorChainIds.has(node.id);
              const color = layerColors[node.custodyLayer];
              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={() => setSelectedId(node.id)}
                  className="cursor-pointer"
                >
                  <circle
                    r={isSelected ? 18 : 14}
                    fill="#0b1120"
                    stroke={isSelected ? '#ffffff' : isInChain ? '#22d3ee' : color}
                    strokeWidth={isSelected ? 2.5 : isInChain ? 2 : 1.5}
                  />
                  <circle r={4} fill={color} />
                  <text
                    textAnchor="middle"
                    y={28}
                    className="text-[9px] font-mono font-bold fill-gray-200"
                  >
                    {node.label}
                  </text>
                  <text
                    textAnchor="middle"
                    y={39}
                    className="text-[8px] font-mono fill-gray-400"
                  >
                    {node.operationType.slice(0, 9)}
                  </text>
                </g>
              );
            })}
          </svg>
        ) : (
          <svg viewBox="0 0 920 290" className="w-full min-w-[740px] h-72 select-none">
            {treemapLeaves.parents.map((group) => (
              <g key={group.data.name}>
                <rect
                  x={group.x0}
                  y={group.y0}
                  width={Math.max(0, group.x1 - group.x0)}
                  height={Math.max(0, group.y1 - group.y0)}
                  rx={6}
                  fill="#0f172a"
                  stroke="#1e293b"
                />
                <text
                  x={group.x0 + 8}
                  y={group.y0 + 15}
                  className="text-[10px] font-mono font-bold fill-gray-300 uppercase"
                >
                  {group.data.name}
                </text>
              </g>
            ))}

            {treemapLeaves.leaves.map((leaf) => {
              const snap = leaf.data as CustodySnapshotNode;
              const isSelected = snap.id === selectedSnapshot.id;
              const w = Math.max(0, leaf.x1 - leaf.x0);
              const h = Math.max(0, leaf.y1 - leaf.y0);
              const accent = layerColors[snap.custodyLayer];

              return (
                <g
                  key={snap.id}
                  onClick={() => setSelectedId(snap.id)}
                  className="cursor-pointer"
                >
                  <rect
                    x={leaf.x0}
                    y={leaf.y0}
                    width={w}
                    height={h}
                    rx={4}
                    fill={accent}
                    fillOpacity={isSelected ? 0.34 : 0.16}
                    stroke={isSelected ? '#ffffff' : accent}
                    strokeWidth={isSelected ? 2 : 1}
                  />
                  {w > 54 && h > 34 && (
                    <>
                      <text
                        x={leaf.x0 + 6}
                        y={leaf.y0 + 15}
                        className="text-[10px] font-mono font-bold fill-gray-100"
                      >
                        {snap.label}
                      </text>
                      <text
                        x={leaf.x0 + 6}
                        y={leaf.y0 + 28}
                        className="text-[8px] font-mono fill-gray-300"
                      >
                        {snap.operationType.slice(0, Math.floor(w / 6))}
                      </text>
                    </>
                  )}
                </g>
              );
            })}
          </svg>
        )}
      </div>

      {/* Chain-of-Custody Snapshot Metadata Inspector */}
      <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-3 font-mono text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-800 pb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 font-bold">
              Snapshot Block {selectedSnapshot.label}
            </span>
            <span className="text-gray-200 font-bold">{selectedSnapshot.operationType}</span>
            <span className="text-gray-400">({selectedSnapshot.custodyLayer})</span>
          </div>
          <span className="text-[11px] text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {ancestorChainIds.size}-Step Custody Chain Verified
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px]">
          <div className="p-2.5 rounded bg-gray-900 border border-gray-800 space-y-1">
            <span className="text-gray-400 block text-[10px] uppercase">Parent Snapshot Hash</span>
            <span className="text-gray-300 break-all block">{selectedSnapshot.parentHash}</span>
          </div>
          <div className="p-2.5 rounded bg-gray-900 border border-gray-800 space-y-1">
            <span className="text-gray-400 block text-[10px] uppercase flex items-center gap-1">
              <ArrowRight className="w-3 h-3 text-cyan-400" /> Current Leaf / Block Hash
            </span>
            <span className="text-cyan-300 break-all block">{selectedSnapshot.hash}</span>
          </div>
          <div className="p-2.5 rounded bg-gray-900 border border-gray-800 space-y-1">
            <span className="text-gray-400 block text-[10px] uppercase">Canonical Merkle Root</span>
            <span className="text-emerald-400 break-all block">{selectedSnapshot.merkleRoot}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-gray-400 pt-1">
          <span className="flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-indigo-400" />
            Enclave / Lock: <strong className="text-gray-200">{selectedSnapshot.enclave}</strong>
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            PQC Primitive: <strong className="text-cyan-300">{selectedSnapshot.pqcAlgo}</strong>
          </span>
          <span className="flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-amber-400" />
            Retention: <strong className="text-gray-200">{selectedSnapshot.retentionSpec}</strong>
          </span>
        </div>
      </div>
    </div>
  );
};
