import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Volume2, VolumeX, ZoomIn, RotateCcw, AlertTriangle } from 'lucide-react';
import { useToast } from './Toast';

interface TelemetryEvent {
  id: string;
  timestamp: Date;
  riskScore: number; // 0.0 to 1.0
  type: 'nominal' | 'elevated' | 'critical';
  agentId: string;
}

export const PDoomScatterplot: React.FC = () => {
  const d3Container = useRef<HTMLDivElement>(null);
  const [isSimulating, setIsSimulating] = useState(true);
  const [audioAlerts, setAudioAlerts] = useState<boolean>(true);
  const [lastAlertText, setLastAlertText] = useState<string | null>(null);
  const { addToast } = useToast();

  const resetZoomRef = useRef<() => void>(() => {});
  const triggerSpikeRef = useRef<() => void>(() => {});

  // Web Speech API Voice synthesizer
  const speakAlert = (message: string) => {
    if (!audioAlerts) return;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Stop prior
      const utterance = new SpeechSynthesisUtterance(message);
      utterance.rate = 1.05;
      utterance.pitch = 0.95;
      window.speechSynthesis.speak(utterance);
      setLastAlertText(message);
    }
  };

  useEffect(() => {
    if (!d3Container.current) return;

    // Generate Mock Data (Last 24 Hours)
    const now = new Date();
    const data: TelemetryEvent[] = [];
    
    // Seed historical data
    for (let i = 0; i < 150; i++) {
      const timeOffset = Math.random() * 24 * 60 * 60 * 1000;
      const timestamp = new Date(now.getTime() - timeOffset);
      
      let riskScore = Math.random() * 0.3;
      let type: 'nominal' | 'elevated' | 'critical' = 'nominal';
      
      if (timestamp.getHours() >= 14 && timestamp.getHours() <= 16) {
        riskScore += Math.random() * 0.5;
      }
      
      if (riskScore > 0.8) type = 'critical';
      else if (riskScore > 0.5) type = 'elevated';
      
      data.push({
        id: `ev-${i}`,
        timestamp,
        riskScore,
        type,
        agentId: `ASA-${Math.floor(Math.random() * 100)}`
      });
    }

    data.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

    // Setup SVG
    const margin = { top: 20, right: 30, bottom: 30, left: 50 };
    const width = 800 - margin.left - margin.right;
    const height = 320 - margin.top - margin.bottom;

    d3.select(d3Container.current).selectAll('*').remove();
    const svgRoot = d3.select(d3Container.current)
      .append('svg')
      .attr('width', '100%')
      .attr('height', '100%')
      .attr('viewBox', `0 0 ${width + margin.left + margin.right} ${height + margin.top + margin.bottom}`);

    // Clip path for zooming
    svgRoot.append('defs')
      .append('clipPath')
      .attr('id', 'scatter-clip')
      .append('rect')
      .attr('width', width)
      .attr('height', height);

    const svg = svgRoot.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // X Axis (Time)
    const x = d3.scaleTime()
      .domain([new Date(now.getTime() - 24 * 60 * 60 * 1000), now])
      .range([0, width]);

    const xAxisGroup = svg.append('g')
      .attr('class', 'x-axis')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(x).ticks(6).tickFormat((d) => d3.timeFormat('%H:%00')(d as Date)))
      .attr('color', '#475569');
    xAxisGroup.selectAll('text').style('font-size', '10px');

    // Y Axis (Risk Score)
    const y = d3.scaleLinear()
      .domain([0, 1])
      .range([height, 0]);

    svg.append('g')
      .call(d3.axisLeft(y).ticks(5))
      .attr('color', '#475569')
      .selectAll('text').style('font-size', '10px');

    // Grid lines
    svg.append('g')
      .attr('class', 'grid')
      .call(d3.axisLeft(y).ticks(5).tickSize(-width).tickFormat(() => ''))
      .selectAll('line')
      .attr('stroke', '#1e293b')
      .attr('stroke-dasharray', '2,2');

    // Content layer with clipPath
    const content = svg.append('g')
      .attr('clip-path', 'url(#scatter-clip)');

    // Critical Threshold Line
    content.append('line')
      .attr('class', 'threshold-line')
      .attr('x1', 0)
      .attr('y1', y(0.85))
      .attr('x2', width)
      .attr('y2', y(0.85))
      .attr('stroke', '#ef4444')
      .attr('stroke-width', 1.2)
      .attr('stroke-dasharray', '4,4');

    content.append('text')
      .attr('x', width - 5)
      .attr('y', y(0.85) - 5)
      .attr('text-anchor', 'end')
      .attr('fill', '#ef4444')
      .style('font-size', '9px')
      .style('font-weight', 'bold')
      .text('CRITICAL CONTAINMENT THRESHOLD (0.850)');

    // Tooltip
    const tooltip = d3.select(d3Container.current)
      .append('div')
      .style('opacity', 0)
      .attr('class', 'absolute bg-slate-900 border border-slate-700 text-slate-200 text-xs p-2.5 rounded-lg pointer-events-none shadow-xl z-20');

    // Render Points helper
    let currentX = x;
    const renderDots = () => {
      const dots = content.selectAll('circle.data-point')
        .data(data, (d: any) => d.id);

      dots.enter()
        .append('circle')
        .attr('class', 'data-point')
        .attr('cx', d => currentX(d.timestamp))
        .attr('cy', d => y(d.riskScore))
        .attr('r', d => d.type === 'critical' ? 6 : d.type === 'elevated' ? 4 : 3)
        .style('fill', d => d.type === 'critical' ? '#ef4444' : d.type === 'elevated' ? '#f59e0b' : '#38bdf8')
        .style('opacity', 0.75)
        .style('stroke', '#0f172a')
        .style('stroke-width', 1)
        .on('mouseover', function(event, d) {
          d3.select(this)
            .style('opacity', 1)
            .attr('r', d.type === 'critical' ? 8 : 6)
            .style('stroke', '#fff');
            
          const html = `
            <div class="font-bold border-b border-slate-700 pb-1 mb-1 text-cyan-300">${d.agentId}</div>
            <div class="text-slate-400">Timestamp: <span class="text-slate-200 font-mono">${d.timestamp.toLocaleTimeString()}</span></div>
            <div class="text-slate-400">Systemic Risk: <span class="font-mono font-bold ${d.type === 'critical' ? 'text-red-400' : d.type === 'elevated' ? 'text-amber-400' : 'text-cyan-400'}">${d.riskScore.toFixed(3)}</span></div>
            <div class="text-[10px] text-slate-500 mt-1 uppercase font-bold">Severity: ${d.type}</div>
          `;
          
          tooltip.transition().duration(150).style('opacity', 1);
          const containerRect = d3Container.current!.getBoundingClientRect();
          tooltip.html(html)
            .style('left', `${event.clientX - containerRect.left + 15}px`)
            .style('top', `${event.clientY - containerRect.top - 15}px`);
        })
        .on('mouseout', function(event, d) {
          d3.select(this)
            .style('opacity', 0.75)
            .attr('r', d.type === 'critical' ? 6 : d.type === 'elevated' ? 4 : 3)
            .style('stroke', '#0f172a');
          tooltip.transition().duration(300).style('opacity', 0);
        });

      dots
        .attr('cx', d => currentX(d.timestamp))
        .attr('cy', d => y(d.riskScore));

      dots.exit().remove();
    };

    renderDots();

    // Zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.8, 12])
      .translateExtent([[0, 0], [width, height]])
      .extent([[0, 0], [width, height]])
      .on('zoom', (event) => {
        currentX = event.transform.rescaleX(x);
        xAxisGroup.call(d3.axisBottom(currentX).ticks(6).tickFormat((d) => d3.timeFormat('%H:%00')(d as Date)) as any);
        content.selectAll('circle.data-point')
          .attr('cx', (d: any) => currentX(d.timestamp));
      });

    svgRoot.call(zoom as any);

    resetZoomRef.current = () => {
      svgRoot.transition().duration(750).call(zoom.transform as any, d3.zoomIdentity);
    };

    triggerSpikeRef.current = () => {
      const spikeTime = new Date();
      const spikeScore = 0.885 + Math.random() * 0.08;
      const targetAgent = `ASA-${Math.floor(Math.random() * 80 + 10)}`;
      const spikeEvent: TelemetryEvent = {
        id: `ev-spike-${Date.now()}`,
        timestamp: spikeTime,
        riskScore: spikeScore,
        type: 'critical',
        agentId: targetAgent
      };
      data.push(spikeEvent);
      renderDots();
      speakAlert(`Critical systemic risk threshold breached on agent ${targetAgent}. Containment intercept recommended.`);
      addToast(`ALERT: Critical systemic risk spike on ${targetAgent} (${spikeScore.toFixed(3)})`, 'error');
    };

    // Real-time stream
    let simInterval: NodeJS.Timeout;
    if (isSimulating) {
      simInterval = setInterval(() => {
        const newTime = new Date();
        const baseScore = Math.random() * 0.35;
        const isSpike = Math.random() > 0.94;
        const riskScore = isSpike ? baseScore + Math.random() * 0.55 : baseScore;
        const targetAgent = `ASA-${Math.floor(Math.random() * 99)}`;

        const newEvent: TelemetryEvent = {
          id: `ev-live-${newTime.getTime()}`,
          timestamp: newTime,
          riskScore,
          type: riskScore > 0.8 ? 'critical' : riskScore > 0.5 ? 'elevated' : 'nominal',
          agentId: targetAgent
        };

        data.push(newEvent);

        if (newEvent.type === 'critical') {
          speakAlert(`Warning. Elevated p-doom index detected on node ${targetAgent}.`);
        }

        const cutoff = new Date(newTime.getTime() - 24 * 60 * 60 * 1000);
        while (data.length > 0 && data[0].timestamp < cutoff) {
          data.shift();
        }

        renderDots();
      }, 3500);
    }

    return () => {
      if (simInterval) clearInterval(simInterval);
    };
  }, [isSimulating, audioAlerts]);

  return (
    <div className="relative w-full h-full flex flex-col">
      {/* Control Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-950 border-b border-slate-800 text-xs shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span> Nominal (&lt;0.5)
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Elevated (0.5-0.85)
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span> Critical (&gt;0.85)
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Audio Alert Toggle */}
          <button
            onClick={() => {
              const next = !audioAlerts;
              setAudioAlerts(next);
              if (next) speakAlert("Voice telemetry alerts enabled.");
              addToast(`Audible Speech Alerts ${next ? 'Enabled' : 'Muted'}`, 'info');
            }}
            className={`px-2.5 py-1 rounded text-[11px] font-bold flex items-center gap-1.5 border transition-colors ${
              audioAlerts 
                ? 'bg-cyan-950/70 border-cyan-500/60 text-cyan-300' 
                : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
            }`}
            title="Toggle Web Speech API audible synthesized alerts"
          >
            {audioAlerts ? <Volume2 className="w-3.5 h-3.5 text-cyan-400" /> : <VolumeX className="w-3.5 h-3.5 text-slate-500" />}
            Voice Alerts: {audioAlerts ? 'ON' : 'MUTED'}
          </button>

          {/* Reset Zoom */}
          <button
            onClick={() => resetZoomRef.current()}
            className="px-2.5 py-1 rounded text-[11px] font-mono bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 flex items-center gap-1 transition-colors"
            title="Reset Zoom to 24h baseline"
          >
            <RotateCcw className="w-3 h-3 text-slate-400" /> Reset Zoom
          </button>

          {/* Test Spike */}
          <button
            onClick={() => triggerSpikeRef.current()}
            className="px-2.5 py-1 rounded text-[11px] font-bold bg-red-950/80 hover:bg-red-900 text-red-300 border border-red-800/80 flex items-center gap-1 transition-colors"
            title="Simulate a critical risk breach event"
          >
            <AlertTriangle className="w-3 h-3 text-red-400" /> Test Spike
          </button>

          <div className="w-px h-4 bg-slate-800 mx-1"></div>

          {/* Stream pause/resume */}
          <button 
            onClick={() => setIsSimulating(!isSimulating)}
            className={`text-[11px] font-bold px-3 py-1 rounded transition-colors ${
              isSimulating 
                ? 'bg-red-900/40 text-red-400 hover:bg-red-900/60 border border-red-800/50' 
                : 'bg-emerald-900/40 text-emerald-400 hover:bg-emerald-900/60 border border-emerald-800/50'
            }`}
          >
            {isSimulating ? 'HALT STREAM' : 'RESUME STREAM'}
          </button>
        </div>
      </div>

      {/* D3 Canvas Container */}
      <div ref={d3Container} className="flex-1 w-full min-h-[300px] relative bg-slate-950 overflow-hidden cursor-crosshair"></div>
      
      {/* Zoom Helper hint */}
      <div className="px-4 py-1 bg-slate-950 border-t border-slate-800/60 text-[10px] text-slate-500 font-mono flex items-center justify-between">
        <span>Scroll or drag on canvas to zoom / pan telemetry timeline. Hover dots to view agent provenance.</span>
        {lastAlertText && (
          <span className="text-cyan-400 truncate max-w-md hidden sm:inline">Latest Voice Announcement: &quot;{lastAlertText}&quot;</span>
        )}
      </div>
    </div>
  );
};
