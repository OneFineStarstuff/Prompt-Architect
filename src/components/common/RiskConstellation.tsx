import React, { useState } from 'react';
import { RiskConstellationNode } from '../../types/gien';

interface RiskConstellationProps {
  nodes: RiskConstellationNode[];
  onSelectNode?: (nodeId: string) => void;
  className?: string;
}

export const RiskConstellation: React.FC<RiskConstellationProps> = ({
  nodes,
  onSelectNode,
  className = ''
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  // Build edge pairs
  const edges: { from: RiskConstellationNode; to: RiskConstellationNode; key: string }[] = [];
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

  const handleNodeClick = (node: RiskConstellationNode) => {
    setSelectedNodeId(node.id);
    if (onSelectNode) {
      onSelectNode(node.id);
    }
  };

  return (
    <div className={`relative w-full overflow-hidden bg-gray-950/80 rounded-xl border border-gray-800 p-4 ${className}`}>
      <div className="flex items-center justify-between mb-2">
        <div>
          <h4 className="text-xs font-semibold text-gray-300 uppercase tracking-wider font-mono">
            Systemic Risk Correlation Constellation
          </h4>
          <p className="text-[11px] text-gray-400">
            Node radius reflects normalized value; edges reflect real-time covariance coupling.
          </p>
        </div>
        {selectedNodeId && (
          <button
            onClick={() => setSelectedNodeId(null)}
            className="text-[11px] font-mono text-indigo-400 hover:text-indigo-300"
          >
            Clear Selection
          </button>
        )}
      </div>

      <svg
        viewBox="0 0 700 400"
        className="w-full h-80 select-none overflow-visible"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Edges */}
        {edges.map((edge) => {
          const isConnectedToSelected =
            selectedNodeId &&
            (edge.from.id === selectedNodeId || edge.to.id === selectedNodeId);

          return (
            <line
              key={edge.key}
              x1={edge.from.x}
              y1={edge.from.y}
              x2={edge.to.x}
              y2={edge.to.y}
              stroke={isConnectedToSelected ? '#34D399' : '#334155'}
              strokeWidth={isConnectedToSelected ? 2 : 1}
              strokeDasharray={isConnectedToSelected ? 'none' : '4 3'}
              opacity={selectedNodeId ? (isConnectedToSelected ? 0.9 : 0.2) : 0.5}
              className="transition-all duration-300"
            />
          );
        })}

        {/* Nodes */}
        {nodes.map((node) => {
          const isSelected = selectedNodeId === node.id;
          const isConnected =
            selectedNodeId &&
            nodeMap.get(selectedNodeId)?.connections.includes(node.id);

          // Node radius calculation
          const radius = Math.max(12, Math.min(22, 12 + node.value * 20));

          let fill = '#10B981';
          if (node.status === 'ELEVATED') fill = '#F59E0B';
          if (node.status === 'CRITICAL') fill = '#EF4444';

          return (
            <g
              key={node.id}
              onClick={() => handleNodeClick(node)}
              className="cursor-pointer transition-transform hover:scale-110"
              transform={`translate(${node.x}, ${node.y})`}
            >
              {/* Glow ring when selected */}
              {(isSelected || isConnected) && (
                <circle
                  r={radius + 6}
                  fill="none"
                  stroke={isSelected ? '#34D399' : '#60A5FA'}
                  strokeWidth="1.5"
                  strokeDasharray="2 2"
                  className="animate-spin-slow"
                />
              )}

              {/* Main Node Circle */}
              <circle
                r={radius}
                fill="#0F172A"
                stroke={fill}
                strokeWidth={isSelected ? 3 : 2}
                filter="url(#glow)"
              />

              {/* Symbol inside */}
              <text
                textAnchor="middle"
                dy="3"
                className="text-[9px] font-mono font-bold fill-gray-100 select-none pointer-events-none"
              >
                {node.symbol}
              </text>

              {/* Label below */}
              <text
                textAnchor="middle"
                dy={radius + 12}
                className={`text-[9px] font-mono select-none pointer-events-none transition-colors ${
                  isSelected ? 'fill-emerald-300 font-bold' : 'fill-gray-400'
                }`}
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
