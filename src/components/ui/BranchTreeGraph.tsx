import React, { useMemo, useState, useEffect, useRef } from 'react';
import * as d3 from 'd3';
import {
  GitBranch,
  GitCommit,
  GitMerge,
  RotateCcw,
  SplitSquareVertical,
  ShieldCheck,
  Hash,
  ArrowRight,
  Clock,
  Sparkles,
} from 'lucide-react';
import { PromptVersion, PromptBranch } from '../../types';
import { evaluatePromptSafety } from '../../utils/safetyScorer';
import { useToast } from './Toast';

interface BranchTreeGraphProps {
  versions: PromptVersion[];
  branches?: PromptBranch[];
  currentBranch?: string;
  activeVersionId?: string;
  onRollback: (version: PromptVersion) => void;
  onCompareForks: (versionA: PromptVersion, versionB: PromptVersion) => void;
}

interface PositionedNode {
  version: PromptVersion;
  hash: string;
  branch: string;
  laneIndex: number;
  columnIndex: number;
  x: number;
  y: number;
  safetyScore: number;
  isMerge: boolean;
  isHead: boolean;
}

interface TreeEdge {
  source: PositionedNode;
  target: PositionedNode;
  isCrossBranch: boolean;
  isMergeEdge: boolean;
}

const BRANCH_COLORS = [
  '#10b981', // emerald (main)
  '#06b6d4', // cyan
  '#6366f1', // indigo
  '#f59e0b', // amber
  '#ec4899', // pink
  '#a855f7', // purple
];

export const BranchTreeGraph: React.FC<BranchTreeGraphProps> = ({
  versions,
  branches = [],
  currentBranch = 'main',
  activeVersionId,
  onRollback,
  onCompareForks,
}) => {
  const { addToast } = useToast();
  const svgRef = useRef<SVGSVGElement | null>(null);

  const chronologicalVersions = useMemo(
    () => [...versions].sort((a, b) => a.timestamp - b.timestamp),
    [versions]
  );

  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    () => activeVersionId || versions[0]?.id || ''
  );
  const [forkCompareAId, setForkCompareAId] = useState<string>(
    () => versions[1]?.id || versions[0]?.id || ''
  );
  const [forkCompareBId, setForkCompareBId] = useState<string>(
    () => versions[0]?.id || ''
  );

  useEffect(() => {
    if (versions.length > 0 && !versions.some((v) => v.id === selectedNodeId)) {
      setSelectedNodeId(versions[0].id);
    }
    if (versions.length >= 2) {
      if (!versions.some((v) => v.id === forkCompareAId)) {
        setForkCompareAId(versions[1].id);
      }
      if (!versions.some((v) => v.id === forkCompareBId)) {
        setForkCompareBId(versions[0].id);
      }
    }
  }, [versions, selectedNodeId, forkCompareAId, forkCompareBId]);

  const { branchNames, nodes, edges, width, height, laneHeight } = useMemo(() => {
    const branchSet = new Set<string>(['main']);
    branches.forEach((b) => branchSet.add(b.name));
    chronologicalVersions.forEach((v) => branchSet.add(v.branch || 'main'));
    if (currentBranch) branchSet.add(currentBranch);

    const orderedBranches = Array.from(branchSet).sort((a, b) => {
      if (a === 'main') return -1;
      if (b === 'main') return 1;
      return a.localeCompare(b);
    });

    const laneHeightPx = 68;
    const topPad = 42;
    const leftPad = 155;
    const colSpacing = 112;

    const latestPerBranch = new Map<string, string>();
    chronologicalVersions.forEach((v) => {
      latestPerBranch.set(v.branch || 'main', v.id);
    });

    const positionedNodes: PositionedNode[] = chronologicalVersions.map((v, idx) => {
      const branch = v.branch || 'main';
      const laneIndex = Math.max(0, orderedBranches.indexOf(branch));
      const hash = v.commitHash || v.id.slice(0, 7);
      const safetyScore =
        v.safetyScore !== undefined ? Math.round(v.safetyScore) : Math.round(evaluatePromptSafety(v.content).safetyScore);
      const isMerge =
        Boolean(v.tags?.includes('Merge')) || /^merge\s+branch/i.test(v.description || '');
      return {
        version: v,
        hash,
        branch,
        laneIndex,
        columnIndex: idx,
        x: leftPad + idx * colSpacing,
        y: topPad + laneIndex * laneHeightPx,
        safetyScore,
        isMerge,
        isHead: latestPerBranch.get(branch) === v.id,
      };
    });

    const byHash = new Map<string, PositionedNode>();
    positionedNodes.forEach((n) => {
      byHash.set(n.hash, n);
      byHash.set(n.version.id, n);
    });

    const builtEdges: TreeEdge[] = [];
    positionedNodes.forEach((node, idx) => {
      let parent: PositionedNode | undefined;
      if (node.version.parentCommitHash) {
        parent = byHash.get(node.version.parentCommitHash);
      }
      if (!parent && idx > 0) {
        // Fallback to previous commit on same branch, or previous chronological commit (fork root)
        for (let p = idx - 1; p >= 0; p--) {
          if (positionedNodes[p].branch === node.branch) {
            parent = positionedNodes[p];
            break;
          }
        }
        if (!parent) {
          parent = positionedNodes[idx - 1];
        }
      }
      if (parent && parent.version.id !== node.version.id) {
        builtEdges.push({
          source: parent,
          target: node,
          isCrossBranch: parent.branch !== node.branch,
          isMergeEdge: node.isMerge && parent.branch !== node.branch,
        });
      }
    });

    const totalWidth = Math.max(760, leftPad + positionedNodes.length * colSpacing + 80);
    const totalHeight = Math.max(190, topPad + orderedBranches.length * laneHeightPx + 24);

    return {
      branchNames: orderedBranches,
      nodes: positionedNodes,
      edges: builtEdges,
      width: totalWidth,
      height: totalHeight,
      laneHeight: laneHeightPx,
    };
  }, [chronologicalVersions, branches, currentBranch]);

  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const defs = svg.append('defs');
    const glow = defs.append('filter').attr('id', 'nodeGlow').attr('x', '-40%').attr('y', '-40%').attr('width', '180%').attr('height', '180%');
    glow.append('feGaussianBlur').attr('stdDeviation', '3').attr('result', 'blur');
    glow.append('feMerge').selectAll('feMergeNode').data(['blur', 'SourceGraphic']).enter().append('feMergeNode').attr('in', (d) => d);

    // Swimlanes & Branch Labels
    const lanesGroup = svg.append('g').attr('class', 'branch-lanes');
    branchNames.forEach((bName, laneIdx) => {
      const y = 42 + laneIdx * laneHeight;
      const color = BRANCH_COLORS[laneIdx % BRANCH_COLORS.length];

      lanesGroup
        .append('rect')
        .attr('x', 8)
        .attr('y', y - laneHeight / 2 + 4)
        .attr('width', width - 16)
        .attr('height', laneHeight - 8)
        .attr('rx', 10)
        .attr('fill', laneIdx % 2 === 0 ? 'rgba(15, 23, 42, 0.72)' : 'rgba(2, 6, 23, 0.72)')
        .attr('stroke', bName === currentBranch ? color : 'rgba(51, 65, 85, 0.45)')
        .attr('stroke-width', bName === currentBranch ? 1.2 : 0.75);

      lanesGroup
        .append('line')
        .attr('x1', 142)
        .attr('y1', y)
        .attr('x2', width - 28)
        .attr('y2', y)
        .attr('stroke', color)
        .attr('stroke-opacity', 0.22)
        .attr('stroke-dasharray', '4 4')
        .attr('stroke-width', 1.5);

      lanesGroup
        .append('circle')
        .attr('cx', 22)
        .attr('cy', y)
        .attr('r', 4.5)
        .attr('fill', color);

      lanesGroup
        .append('text')
        .attr('x', 33)
        .attr('y', y + 4)
        .attr('fill', bName === currentBranch ? '#f8fafc' : '#cbd5e1')
        .attr('font-size', '11px')
        .attr('font-family', 'ui-monospace, SFMono-Regular, monospace')
        .attr('font-weight', bName === currentBranch ? '700' : '600')
        .text(bName.length > 14 ? `${bName.slice(0, 13)}…` : bName);
    });

    // Curved Edges (Parent -> Child / Fork / Merge)
    const linkGen = d3
      .linkHorizontal<TreeEdge, PositionedNode>()
      .x((d) => d.x)
      .y((d) => d.y);

    svg
      .append('g')
      .attr('class', 'commit-edges')
      .selectAll('path')
      .data(edges)
      .enter()
      .append('path')
      .attr('d', (d) => linkGen(d) || '')
      .attr('fill', 'none')
      .attr('stroke', (d) =>
        d.isMergeEdge
          ? '#a855f7'
          : d.isCrossBranch
          ? BRANCH_COLORS[d.target.laneIndex % BRANCH_COLORS.length]
          : BRANCH_COLORS[d.source.laneIndex % BRANCH_COLORS.length]
      )
      .attr('stroke-width', (d) => (d.isCrossBranch ? 2.5 : 2))
      .attr('stroke-opacity', 0.85)
      .attr('stroke-dasharray', (d) => (d.isMergeEdge ? '5 3' : 'none'));

    // Commit Nodes
    const nodeGroups = svg
      .append('g')
      .attr('class', 'commit-nodes')
      .selectAll('g')
      .data(nodes)
      .enter()
      .append('g')
      .attr('transform', (d) => `translate(${d.x}, ${d.y})`)
      .style('cursor', 'pointer')
      .on('click', (_event, d) => {
        setSelectedNodeId(d.version.id);
      });

    // Outer Halo for selected or Fork A/B nodes
    nodeGroups
      .filter(
        (d) =>
          d.version.id === selectedNodeId ||
          d.version.id === forkCompareAId ||
          d.version.id === forkCompareBId
      )
      .append('circle')
      .attr('r', 15)
      .attr('fill', 'none')
      .attr('stroke', (d) => {
        if (d.version.id === selectedNodeId) return '#f8fafc';
        if (d.version.id === forkCompareAId) return '#fb7185';
        return '#34d399';
      })
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', (d) => (d.version.id === selectedNodeId ? 'none' : '3 2'))
      .attr('filter', 'url(#nodeGlow)');

    // Core Commit Circle
    nodeGroups
      .append('circle')
      .attr('r', (d) => (d.isHead ? 10 : 8.5))
      .attr('fill', (d) => {
        if (d.safetyScore >= 80) return '#059669';
        if (d.safetyScore >= 60) return '#d97706';
        return '#e11d48';
      })
      .attr('stroke', (d) => BRANCH_COLORS[d.laneIndex % BRANCH_COLORS.length])
      .attr('stroke-width', 2.5);

    // Hash Label Below Node
    nodeGroups
      .append('text')
      .attr('y', 22)
      .attr('text-anchor', 'middle')
      .attr('fill', '#94a3b8')
      .attr('font-size', '10px')
      .attr('font-family', 'ui-monospace, SFMono-Regular, monospace')
      .text((d) => d.hash.slice(0, 7));

    // Fork / Head Pill Above Node
    nodeGroups
      .filter(
        (d) =>
          d.isHead ||
          d.isMerge ||
          d.version.id === forkCompareAId ||
          d.version.id === forkCompareBId
      )
      .append('text')
      .attr('y', -16)
      .attr('text-anchor', 'middle')
      .attr('fill', (d) => {
        if (d.version.id === forkCompareAId) return '#fda4af';
        if (d.version.id === forkCompareBId) return '#6ee7b7';
        if (d.isMerge) return '#d8b4fe';
        return '#67e8f9';
      })
      .attr('font-size', '9px')
      .attr('font-weight', '700')
      .attr('font-family', 'ui-monospace, SFMono-Regular, monospace')
      .text((d) => {
        if (d.version.id === forkCompareAId) return 'FORK A';
        if (d.version.id === forkCompareBId) return 'FORK B';
        if (d.isMerge) return 'MERGE';
        return 'HEAD';
      });
  }, [branchNames, nodes, edges, width, laneHeight, currentBranch, selectedNodeId, forkCompareAId, forkCompareBId]);

  const selectedVersion =
    versions.find((v) => v.id === selectedNodeId) || versions[0] || null;
  const forkA = versions.find((v) => v.id === forkCompareAId) || null;
  const forkB = versions.find((v) => v.id === forkCompareBId) || null;

  const selectedSafety = useMemo(() => {
    if (!selectedVersion) return 100;
    return selectedVersion.safetyScore !== undefined
      ? Math.round(selectedVersion.safetyScore)
      : Math.round(evaluatePromptSafety(selectedVersion.content).safetyScore);
  }, [selectedVersion]);

  const handleLaunchForkDiff = () => {
    if (!forkA || !forkB) {
      addToast('Select both Fork A and Fork B commits to compare.', 'warning');
      return;
    }
    if (forkA.id === forkB.id) {
      addToast('Choose two distinct commits/forks on the tree to compare.', 'warning');
      return;
    }
    onCompareForks(forkA, forkB);
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4 shadow-lg">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 font-mono">
            <GitBranch className="w-4 h-4 text-cyan-400" />
            <span>Interactive Prompt Branch Tree &amp; Fork Comparator</span>
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Click any commit node along a branch lane to inspect its safety score, perform visual rollback, or pair two forks for side-by-side comparison.
          </p>
        </div>

        <div className="flex items-center gap-2 text-[10px] font-mono flex-wrap">
          <span className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-emerald-300 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> Safe (&ge;80)
          </span>
          <span className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-amber-300 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" /> Caution (60-79)
          </span>
          <span className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-rose-300 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" /> Risk (&lt;60)
          </span>
        </div>
      </div>

      {/* D3 SVG Tree Canvas */}
      <div className="overflow-x-auto bg-slate-900/60 border border-slate-800 rounded-xl p-2">
        <svg
          ref={svgRef}
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="Interactive Prompt Branch Tree Graph"
          className="block select-none"
        />
      </div>

      {/* Selected Node Inspector + Fork Compare Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Selected Node Action Card */}
        {selectedVersion && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-cyan-300 font-mono text-xs font-bold flex items-center gap-1">
                  <Hash className="w-3 h-3 text-slate-500" />
                  {(selectedVersion.commitHash || selectedVersion.id).slice(0, 7)}
                </span>
                <span className="px-2 py-0.5 rounded bg-indigo-950/70 border border-indigo-800 text-indigo-300 font-mono text-[11px] font-bold">
                  {selectedVersion.branch || 'main'}
                </span>
                <span className="text-xs font-bold text-slate-100 truncate max-w-[220px]">
                  {selectedVersion.description}
                </span>
              </div>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border tabular-nums ${
                  selectedSafety >= 80
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                    : 'bg-amber-950 text-amber-300 border-amber-700'
                }`}
              >
                Safety {selectedSafety}/100
              </span>
            </div>

            <div className="text-[11px] font-mono text-slate-400 bg-slate-950 border border-slate-800/80 rounded-lg p-2 line-clamp-2">
              {selectedVersion.content}
            </div>

            <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setForkCompareAId(selectedVersion.id)}
                  className={`px-2.5 py-1 rounded text-[11px] font-mono border cursor-pointer transition-colors ${
                    forkCompareAId === selectedVersion.id
                      ? 'bg-rose-950 border-rose-600 text-rose-200 font-bold'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:border-rose-600'
                  }`}
                >
                  Set as Fork A
                </button>
                <button
                  type="button"
                  onClick={() => setForkCompareBId(selectedVersion.id)}
                  className={`px-2.5 py-1 rounded text-[11px] font-mono border cursor-pointer transition-colors ${
                    forkCompareBId === selectedVersion.id
                      ? 'bg-emerald-950 border-emerald-600 text-emerald-200 font-bold'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:border-emerald-600'
                  }`}
                >
                  Set as Fork B
                </button>
              </div>

              <button
                type="button"
                onClick={() => onRollback(selectedVersion)}
                className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Visual Rollback</span>
              </button>
            </div>
          </div>
        )}

        {/* Fork Comparison Launcher */}
        <div className="bg-slate-900/80 border border-indigo-900/60 rounded-xl p-3.5 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-indigo-300 flex items-center gap-1.5">
              <SplitSquareVertical className="w-4 h-4" />
              <span>Fork-to-Fork Comparison Bridge</span>
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              {branchNames.length} Branch Lanes · {nodes.length} Commits
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono">
            <div className="bg-slate-950 border border-rose-900/60 rounded-lg p-2">
              <div className="text-[10px] text-rose-300 font-bold">Fork A (Base)</div>
              <div className="text-slate-200 truncate mt-0.5">
                {forkA
                  ? `[${(forkA.commitHash || forkA.id).slice(0, 7)}] ${forkA.branch || 'main'} · ${forkA.description}`
                  : 'Select Fork A'}
              </div>
            </div>
            <div className="bg-slate-950 border border-emerald-900/60 rounded-lg p-2">
              <div className="text-[10px] text-emerald-300 font-bold">Fork B (Target)</div>
              <div className="text-slate-200 truncate mt-0.5">
                {forkB
                  ? `[${(forkB.commitHash || forkB.id).slice(0, 7)}] ${forkB.branch || 'main'} · ${forkB.description}`
                  : 'Select Fork B'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLaunchForkDiff}
            disabled={!forkA || !forkB || forkA.id === forkB.id}
            className="w-full px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-45 text-white text-xs font-mono font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <SplitSquareVertical className="w-3.5 h-3.5" />
            <span>Compare Forks Side-by-Side</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
