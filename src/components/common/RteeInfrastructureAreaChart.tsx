import React, { useState, useEffect, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Legend
} from 'recharts';
import { RTEE_ATTESTATION_NODES } from '../../data/gienData';
import { StatusBadge } from './StatusBadge';
import {
  Cpu,
  HardDrive,
  Activity,
  Play,
  Pause,
  Zap,
  RotateCcw,
  ShieldCheck,
  Server
} from 'lucide-react';

interface RteeTelemetryPoint {
  timeUTC: string;
  computeLoadPct: number;
  memoryDensityPct: number;
  zkProverLoadPct: number;
  enclaveBandwidthGBs: number;
  amdSnp001Load: number;
  amdSnp002Load: number;
  intelTdx001Load: number;
  nvidiaH100Load: number;
  vtpmSev089Load: number;
  amdSnp001Mem: number;
  amdSnp002Mem: number;
  intelTdx001Mem: number;
  nvidiaH100Mem: number;
  vtpmSev089Mem: number;
}

const NODE_META: Record<
  string,
  {
    shortLabel: string;
    loadKey: keyof RteeTelemetryPoint;
    memKey: keyof RteeTelemetryPoint;
    baseLoad: number;
    baseMem: number;
    ramCapacity: string;
    encryptionMode: string;
  }
> = {
  ALL: {
    shortLabel: 'Aggregate RTEE Mesh (18,940 Enclaves)',
    loadKey: 'computeLoadPct',
    memKey: 'memoryDensityPct',
    baseLoad: 68.4,
    baseMem: 74.2,
    ramCapacity: '2.48 PB Encrypted Mesh Pool',
    encryptionMode: 'AES-256-XTS + MKTME + HBM3e CC'
  },
  'RTEE-AMDSNP-001': {
    shortLabel: 'RTEE-AMDSNP-001 (AMD EPYC 9654 SEV-SNP)',
    loadKey: 'amdSnp001Load',
    memKey: 'amdSnp001Mem',
    baseLoad: 66.2,
    baseMem: 71.8,
    ramCapacity: '1.5 TB DDR5 RMP-Protected',
    encryptionMode: 'AMD SEV-SNP RMP + AES-128-XEX'
  },
  'RTEE-AMDSNP-002': {
    shortLabel: 'RTEE-AMDSNP-002 (AMD EPYC 9654 SEV-SNP)',
    loadKey: 'amdSnp002Load',
    memKey: 'amdSnp002Mem',
    baseLoad: 64.8,
    baseMem: 70.4,
    ramCapacity: '1.5 TB DDR5 RMP-Protected',
    encryptionMode: 'AMD SEV-SNP RMP + AES-128-XEX'
  },
  'RTEE-INTELTDX-001': {
    shortLabel: 'RTEE-INTELTDX-001 (Intel Xeon 8592+ TDX)',
    loadKey: 'intelTdx001Load',
    memKey: 'intelTdx001Mem',
    baseLoad: 71.5,
    baseMem: 76.9,
    ramCapacity: '2.0 TB TD-Partitioned DDR5',
    encryptionMode: 'Intel MKTME AES-XTS-256'
  },
  'RTEE-NVIDIA-H100-01': {
    shortLabel: 'RTEE-NVIDIA-H100-01 (NVIDIA H100 NVL CC)',
    loadKey: 'nvidiaH100Load',
    memKey: 'nvidiaH100Mem',
    baseLoad: 78.4,
    baseMem: 82.1,
    ramCapacity: '188 GB HBM3e Confidential GPU',
    encryptionMode: 'PCIe DOE + SPDM + Hopper CC'
  },
  'RTEE-VTPM-SEV-089': {
    shortLabel: 'RTEE-VTPM-SEV-089 (vTPM 2.0 Quorum Anchor)',
    loadKey: 'vtpmSev089Load',
    memKey: 'vtpmSev089Mem',
    baseLoad: 54.1,
    baseMem: 62.5,
    ramCapacity: '512 GB Attestation State Cache',
    encryptionMode: 'TPM 2.0 PCR-Locked NVRAM'
  }
};

function generateInitialSeries(): RteeTelemetryPoint[] {
  const points: RteeTelemetryPoint[] = [];
  const baseSeconds = 8 * 3600 + 58 * 60; // 08:58:00 UTC

  for (let i = 0; i < 20; i++) {
    const totalSec = baseSeconds + i * 6;
    const hh = String(Math.floor(totalSec / 3600)).padStart(2, '0');
    const mm = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
    const ss = String(totalSec % 60).padStart(2, '0');

    const wave = Math.sin(i * 0.45) * 3.2;
    const wave2 = Math.cos(i * 0.35) * 2.4;

    const amdSnp001Load = Number((66.2 + wave).toFixed(1));
    const amdSnp002Load = Number((64.8 - wave * 0.7).toFixed(1));
    const intelTdx001Load = Number((71.5 + wave2).toFixed(1));
    const nvidiaH100Load = Number((78.4 + wave * 1.1).toFixed(1));
    const vtpmSev089Load = Number((54.1 + wave2 * 0.6).toFixed(1));

    const amdSnp001Mem = Number((71.8 + wave2 * 0.8).toFixed(1));
    const amdSnp002Mem = Number((70.4 + wave * 0.6).toFixed(1));
    const intelTdx001Mem = Number((76.9 - wave2 * 0.5).toFixed(1));
    const nvidiaH100Mem = Number((82.1 + wave * 0.9).toFixed(1));
    const vtpmSev089Mem = Number((62.5 + wave2 * 0.4).toFixed(1));

    const computeLoadPct = Number(
      (
        (amdSnp001Load +
          amdSnp002Load +
          intelTdx001Load +
          nvidiaH100Load +
          vtpmSev089Load) /
        5
      ).toFixed(1)
    );
    const memoryDensityPct = Number(
      (
        (amdSnp001Mem +
          amdSnp002Mem +
          intelTdx001Mem +
          nvidiaH100Mem +
          vtpmSev089Mem) /
        5
      ).toFixed(1)
    );
    const zkProverLoadPct = Number((61.4 + wave * 1.25).toFixed(1));
    const enclaveBandwidthGBs = Number((418.0 + wave * 14.5).toFixed(1));

    points.push({
      timeUTC: `${hh}:${mm}:${ss}`,
      computeLoadPct,
      memoryDensityPct,
      zkProverLoadPct,
      enclaveBandwidthGBs,
      amdSnp001Load,
      amdSnp002Load,
      intelTdx001Load,
      nvidiaH100Load,
      vtpmSev089Load,
      amdSnp001Mem,
      amdSnp002Mem,
      intelTdx001Mem,
      nvidiaH100Mem,
      vtpmSev089Mem
    });
  }
  return points;
}

export const RteeInfrastructureAreaChart: React.FC = () => {
  const [series, setSeries] = useState<RteeTelemetryPoint[]>(() =>
    generateInitialSeries()
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string>('ALL');
  const [isStreaming, setIsStreaming] = useState<boolean>(true);
  const [stressActive, setStressActive] = useState<boolean>(false);

  useEffect(() => {
    if (!isStreaming) return;

    const timer = setInterval(() => {
      setSeries((prev) => {
        const now = new Date();
        const hh = String(now.getUTCHours()).padStart(2, '0');
        const mm = String(now.getUTCMinutes()).padStart(2, '0');
        const ss = String(now.getUTCSeconds()).padStart(2, '0');

        const boost = stressActive ? 14.5 : 0;
        const jitter = () => (Math.random() - 0.48) * 2.6;

        const clamp = (val: number, min: number, max: number) =>
          Number(Math.min(max, Math.max(min, val)).toFixed(1));

        const amdSnp001Load = clamp(66.2 + boost + jitter(), 45, 97);
        const amdSnp002Load = clamp(64.8 + boost * 0.9 + jitter(), 45, 96);
        const intelTdx001Load = clamp(71.5 + boost * 1.05 + jitter(), 48, 98);
        const nvidiaH100Load = clamp(78.4 + boost * 1.15 + jitter(), 52, 99);
        const vtpmSev089Load = clamp(54.1 + boost * 0.7 + jitter(), 38, 92);

        const amdSnp001Mem = clamp(71.8 + boost * 0.8 + jitter(), 50, 96);
        const amdSnp002Mem = clamp(70.4 + boost * 0.75 + jitter(), 50, 95);
        const intelTdx001Mem = clamp(76.9 + boost * 0.85 + jitter(), 55, 97);
        const nvidiaH100Mem = clamp(82.1 + boost * 0.95 + jitter(), 60, 98.5);
        const vtpmSev089Mem = clamp(62.5 + boost * 0.65 + jitter(), 45, 91);

        const computeLoadPct = clamp(
          (amdSnp001Load +
            amdSnp002Load +
            intelTdx001Load +
            nvidiaH100Load +
            vtpmSev089Load) /
            5,
          40,
          98
        );
        const memoryDensityPct = clamp(
          (amdSnp001Mem +
            amdSnp002Mem +
            intelTdx001Mem +
            nvidiaH100Mem +
            vtpmSev089Mem) /
            5,
          45,
          98
        );
        const zkProverLoadPct = clamp(61.4 + boost * 1.2 + jitter(), 40, 97);
        const enclaveBandwidthGBs = clamp(
          418.0 + boost * 9.5 + jitter() * 8,
          310,
          680
        );

        const nextPoint: RteeTelemetryPoint = {
          timeUTC: `${hh}:${mm}:${ss}`,
          computeLoadPct,
          memoryDensityPct,
          zkProverLoadPct,
          enclaveBandwidthGBs,
          amdSnp001Load,
          amdSnp002Load,
          intelTdx001Load,
          nvidiaH100Load,
          vtpmSev089Load,
          amdSnp001Mem,
          amdSnp002Mem,
          intelTdx001Mem,
          nvidiaH100Mem,
          vtpmSev089Mem
        };

        return [...prev.slice(1), nextPoint];
      });
    }, 1800);

    return () => clearInterval(timer);
  }, [isStreaming, stressActive]);

  const activeMeta = NODE_META[selectedNodeId] || NODE_META.ALL;
  const latestPoint = series[series.length - 1];

  const currentLoad = Number(latestPoint[activeMeta.loadKey]);
  const currentMem = Number(latestPoint[activeMeta.memKey]);

  const chartData = useMemo(() => {
    return series.map((pt) => ({
      timeUTC: pt.timeUTC,
      computeLoad: Number(pt[activeMeta.loadKey]),
      memoryDensity: Number(pt[activeMeta.memKey]),
      zkProverLoad: pt.zkProverLoadPct,
      enclaveBandwidthGBs: pt.enclaveBandwidthGBs
    }));
  }, [series, activeMeta]);

  return (
    <div className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-5">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-lg bg-cyan-950/90 border border-cyan-800/70 text-cyan-400 mt-0.5">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-mono uppercase tracking-wider font-bold text-gray-100">
                RTEE Enclave Computational Load & Encrypted Memory Density Telemetry
              </h3>
              <StatusBadge
                status={stressActive ? 'ELEVATED' : 'COHERENT'}
                size="sm"
              />
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Real-time confidential compute load, RMP/MKTME/HBM3e encrypted memory density, and zkML prover utilization across RTEE hardware nodes.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsStreaming((prev) => !prev)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border flex items-center gap-1.5 transition-all cursor-pointer ${
              isStreaming
                ? 'bg-emerald-950/70 text-emerald-300 border-emerald-700/70'
                : 'bg-gray-950 text-gray-400 border-gray-800 hover:text-gray-200'
            }`}
          >
            {isStreaming ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Stream: LIVE</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Stream: PAUSED</span>
              </>
            )}
          </button>

          <button
            onClick={() => setStressActive((prev) => !prev)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border flex items-center gap-1.5 transition-all cursor-pointer ${
              stressActive
                ? 'bg-amber-950 text-amber-300 border-amber-600 animate-pulse'
                : 'bg-gray-950 text-amber-300 border-amber-800/60 hover:border-amber-600'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>
              {stressActive
                ? 'Burst Active (+14.5% Enclave Load)'
                : 'Simulate zkML Attestation Burst'}
            </span>
          </button>

          {stressActive && (
            <button
              onClick={() => setStressActive(false)}
              className="px-2.5 py-1.5 rounded-lg bg-gray-950 hover:bg-gray-800 text-gray-300 border border-gray-700 text-xs font-mono flex items-center gap-1 cursor-pointer"
              title="Rebalance RTEE shards to nominal baseline"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Rebalance</span>
            </button>
          )}
        </div>
      </div>

      {/* Node Selector Pills + Top Live Summary Badges */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setSelectedNodeId('ALL')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-all cursor-pointer border ${
              selectedNodeId === 'ALL'
                ? 'bg-cyan-600 text-white border-cyan-500 font-bold'
                : 'bg-gray-950 text-gray-400 border-gray-800 hover:border-gray-700 hover:text-gray-200'
            }`}
          >
            All RTEE Mesh Nodes (5)
          </button>
          {RTEE_ATTESTATION_NODES.map((node) => (
            <button
              key={node.nodeId}
              onClick={() => setSelectedNodeId(node.nodeId)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-all cursor-pointer border ${
                selectedNodeId === node.nodeId
                  ? 'bg-indigo-600 text-white border-indigo-500 font-bold'
                  : 'bg-gray-950 text-gray-400 border-gray-800 hover:border-gray-700 hover:text-gray-200'
              }`}
            >
              {node.nodeId}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
          <div className="px-2.5 py-1 rounded bg-gray-950 border border-gray-800">
            <span className="text-gray-400">Compute Load: </span>
            <strong
              className={
                currentLoad > 85 ? 'text-amber-400' : 'text-cyan-400'
              }
            >
              {currentLoad.toFixed(1)}%
            </strong>
          </div>
          <div className="px-2.5 py-1 rounded bg-gray-950 border border-gray-800">
            <span className="text-gray-400">Memory Density: </span>
            <strong
              className={
                currentMem > 88 ? 'text-rose-400' : 'text-indigo-400'
              }
            >
              {currentMem.toFixed(1)}%
            </strong>
          </div>
          <div className="px-2.5 py-1 rounded bg-gray-950 border border-gray-800">
            <span className="text-gray-400">Bus Throughput: </span>
            <strong className="text-emerald-400">
              {latestPoint.enclaveBandwidthGBs.toFixed(1)} GB/s
            </strong>
          </div>
        </div>
      </div>

      {/* Recharts Area Chart Container */}
      <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center gap-2">
            <Server className="w-4 h-4 text-cyan-400" />
            <span className="text-gray-200 font-bold">
              {activeMeta.shortLabel}
            </span>
            <span className="text-gray-500">|</span>
            <span className="text-gray-400">{activeMeta.ramCapacity}</span>
          </div>
          <span className="text-[11px] text-emerald-400">
            Encryption: {activeMeta.encryptionMode}
          </span>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
            >
              <defs>
                <linearGradient id="rteeComputeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="rteeMemGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366F1" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#6366F1" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="rteeZkGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
              <XAxis
                dataKey="timeUTC"
                stroke="#9CA3AF"
                tick={{ fill: '#9CA3AF', fontSize: 11, fontFamily: 'monospace' }}
              />
              <YAxis
                domain={[0, 100]}
                unit="%"
                stroke="#9CA3AF"
                tick={{ fill: '#9CA3AF', fontSize: 11, fontFamily: 'monospace' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#030712',
                  borderColor: '#374151',
                  borderRadius: '0.5rem',
                  fontSize: '11px',
                  fontFamily: 'monospace',
                  color: '#F3F4F6'
                }}
              />
              <Legend
                wrapperStyle={{
                  fontSize: '11px',
                  fontFamily: 'monospace',
                  paddingTop: '8px'
                }}
              />
              <ReferenceLine
                y={90}
                stroke="#F43F5E"
                strokeDasharray="4 4"
                label={{
                  value: '90% Thermal / EPC Throttling Ceiling',
                  position: 'insideTopRight',
                  fill: '#FB7185',
                  fontSize: 10,
                  fontFamily: 'monospace'
                }}
              />
              <Area
                type="monotone"
                dataKey="memoryDensity"
                name="Encrypted Memory Density (%)"
                stroke="#6366F1"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#rteeMemGrad)"
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="computeLoad"
                name="RTEE Computational Load (%)"
                stroke="#06B6D4"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#rteeComputeGrad)"
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="zkProverLoad"
                name="zkML Prover Pipeline Utilization (%)"
                stroke="#10B981"
                strokeWidth={1.75}
                fillOpacity={1}
                fill="url(#rteeZkGrad)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom 5-Column Per-Node Live Health Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {RTEE_ATTESTATION_NODES.map((node) => {
          const meta = NODE_META[node.nodeId];
          const nodeLoad = meta ? Number(latestPoint[meta.loadKey]) : 65.0;
          const nodeMem = meta ? Number(latestPoint[meta.memKey]) : 72.0;
          const isSelected = selectedNodeId === node.nodeId;

          return (
            <div
              key={node.nodeId}
              onClick={() =>
                setSelectedNodeId(
                  selectedNodeId === node.nodeId ? 'ALL' : node.nodeId
                )
              }
              className={`p-3 rounded-lg border transition-all cursor-pointer space-y-2 ${
                isSelected
                  ? 'bg-indigo-950/30 border-indigo-500 shadow-md'
                  : 'bg-gray-950 border-gray-800 hover:border-gray-700'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-xs font-bold text-gray-100 truncate">
                  {node.nodeId}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/70 text-[9px] font-mono font-bold">
                  {node.attestationStatus}
                </span>
              </div>

              <div className="text-[10px] text-gray-400 truncate" title={node.platform}>
                {node.platform}
              </div>

              <div className="space-y-1.5 pt-1 font-mono text-[10px]">
                <div>
                  <div className="flex justify-between text-gray-300 mb-0.5">
                    <span>Compute Load</span>
                    <span className="text-cyan-300 font-bold">{nodeLoad.toFixed(1)}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-gray-800 overflow-hidden">
                    <div
                      className="h-full bg-cyan-500 transition-all duration-300"
                      style={{ width: `${Math.min(100, nodeLoad)}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-gray-300 mb-0.5">
                    <span>Mem Density</span>
                    <span className="text-indigo-300 font-bold">{nodeMem.toFixed(1)}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-gray-800 overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 transition-all duration-300"
                      style={{ width: `${Math.min(100, nodeMem)}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-1 border-t border-gray-800/80 flex items-center justify-between text-[10px] font-mono text-gray-400">
                <span>Coherence:</span>
                <span className="text-emerald-400 font-bold">
                  {node.coherenceScore.toFixed(1)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
