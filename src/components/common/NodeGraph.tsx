import React, { useState } from 'react';
import { MeshNode } from '../../types/gien';

interface NodeGraphProps {
  nodes: MeshNode[];
  onSelectNode?: (node: MeshNode) => void;
  className?: string;
}

export const NodeGraph: React.FC<NodeGraphProps> = ({
  nodes,
  onSelectNode,
  className = ''
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  // Build edges
  const edges: { from: MeshNode; to: MeshNode; key: string }[] = [];
  const edgeSet = new Set<string>();

  nodes.forEach((source) => {
    source.connections.forEach((targetId) => {
      const target = nodeMap.get(targetId);
      if (target) {
        const pairKey = [source.id, target.id].sort().join('--');
        if (!edgeSet.has(pairKey)) {
          edgeSet.add(pairKey);
          edges.push({ from: source, to: target, key: pairKey });
        }
      }
    });
  });

  const selectedNode = selectedNodeId ? nodeMap.get(selectedNodeId) : null;

  return (
    <div className={`relative w-full bg-gray-950/80 rounded-xl border border-gray-800 p-4 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div>
          <h4 className="text-xs font-semibold text-gray-200 uppercase tracking-wider font-mono">
            Omni-Sentinel Mesh v4.0 Planetary Topology
          </h4>
          <p className="text-[11px] text-gray-400">
            Real-time peer-to-peer confidential compute mesh interconnecting 12 primary sovereign regions.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono">
          <span className="flex items-center gap-1.5 text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> 12 Healthy
          </span>
          <span className="text-gray-400">Coherence: 99.989%</span>
        </div>
      </div>

      <svg
        viewBox="0 0 800 340"
        className="w-full h-72 select-none overflow-visible"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="mesh-line-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0.6" />
          </linearGradient>
        </defs>

        {/* Connections / Edges */}
        {edges.map((edge) => {
          const isSelectedEdge =
            selectedNodeId &&
            (edge.from.id === selectedNodeId || edge.to.id === selectedNodeId);

          return (
            <line
              key={edge.key}
              x1={edge.from.x}
              y1={edge.from.y}
              x2={edge.to.x}
              y2={edge.to.y}
              stroke={isSelectedEdge ? '#38BDF8' : '#334155'}
              strokeWidth={isSelectedEdge ? 2 : 1.25}
              strokeDasharray={isSelectedEdge ? 'none' : '4 3'}
              opacity={selectedNodeId ? (isSelectedEdge ? 1 : 0.25) : 0.6}
            />
          );
        })}

        {/* Nodes */}
        {nodes.map((node) => {
          const isSelected = selectedNodeId === node.id;
          return (
            <g
              key={node.id}
              onClick={() => {
                setSelectedNodeId(node.id);
                if (onSelectNode) onSelectNode(node);
              }}
              className="cursor-pointer group"
              transform={`translate(${node.x}, ${node.y})`}
            >
              {/* Pulse ring */}
              <circle
                r="14"
                fill="none"
                stroke="#10B981"
                strokeWidth="1"
                opacity="0.3"
                className="animate-ping"
              />

              {/* Node Outer Circle */}
              <circle
                r="10"
                fill="#0F172A"
                stroke={isSelected ? '#38BDF8' : '#10B981'}
                strokeWidth={isSelected ? 3 : 2}
              />

              {/* Center Dot */}
              <circle r="4" fill={isSelected ? '#38BDF8' : '#10B981'} />

              {/* Node Name */}
              <text
                textAnchor="middle"
                dy="22"
                className={`text-[9px] font-mono select-none pointer-events-none transition-colors ${
                  isSelected ? 'fill-sky-300 font-bold' : 'fill-gray-400 group-hover:fill-gray-200'
                }`}
              >
                {node.name.split(' ')[0]}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Selected Node Details Bar */}
      {selectedNode && (
        <div className="mt-2 p-3 rounded-lg bg-gray-900 border border-gray-800 flex flex-wrap items-center justify-between text-xs font-mono">
          <div>
            <strong className="text-sky-300 font-bold">{selectedNode.name}</strong>
            <span className="text-gray-400 ml-2">({selectedNode.region})</span>
          </div>
          <div className="flex items-center gap-4 text-gray-300">
            <span>Latency: <strong className="text-emerald-400">{selectedNode.latencyMs} ms</strong></span>
            <span>Throughput: <strong className="text-gray-100">{selectedNode.throughputTps.toLocaleString()} TPS</strong></span>
            <span className="text-emerald-400 uppercase font-semibold">● ACTIVE</span>
          </div>
        </div>
      )}
    </div>
  );
};
