import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface DataPoint {
  timeLabel: string;
  value: number;
  driftValue: number;
}

export default function D3GSRIChart({ data }: { data: DataPoint[] }) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data || data.length === 0) return;
    
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = svgRef.current.clientWidth || 600;
    const height = 180;
    const margin = { top: 15, right: 20, bottom: 20, left: 20 };

    const x = d3.scalePoint()
      .domain(data.map(d => d.timeLabel))
      .range([margin.left, width - margin.right]);

    const y = d3.scaleLinear()
      .domain([0, 1.0])
      .range([height - margin.bottom, margin.top]);

    // Gradient
    const defs = svg.append("defs");
    const gradient = defs.append("linearGradient")
      .attr("id", "area-gradient")
      .attr("x1", "0%").attr("y1", "0%")
      .attr("x2", "0%").attr("y2", "100%");
    gradient.append("stop").attr("offset", "0%").attr("stop-color", "#6366f1").attr("stop-opacity", 0.32);
    gradient.append("stop").attr("offset", "100%").attr("stop-color", "#6366f1").attr("stop-opacity", 0.0);

    // Grid lines
    const yAxisGrid = d3.axisLeft(y)
      .tickSize(-width + margin.left + margin.right)
      .tickFormat(() => "")
      .ticks(5);
    
    svg.append("g")
      .attr("class", "grid")
      .attr("transform", `translate(${margin.left},0)`)
      .call(yAxisGrid as any)
      .selectAll(".tick line")
      .attr("stroke", "#27272a")
      .attr("stroke-dasharray", "1 4")
      .attr("stroke-width", "0.8");
    
    svg.select(".domain").remove();

    // Area
    const area = d3.area<DataPoint>()
      .x(d => x(d.timeLabel)!)
      .y0(height - margin.bottom)
      .y1(d => y(d.value));

    svg.append("path")
      .datum(data)
      .attr("fill", "url(#area-gradient)")
      .attr("d", area);

    // Line
    const line = d3.line<DataPoint>()
      .x(d => x(d.timeLabel)!)
      .y(d => y(d.value))
      .curve(d3.curveMonotoneX);

    svg.append("path")
      .datum(data)
      .attr("fill", "none")
      .attr("stroke", "#6366f1")
      .attr("stroke-width", 2.5)
      .attr("d", line);

    // Dots
    svg.selectAll(".dot")
      .data(data)
      .enter().append("circle")
      .attr("class", "dot")
      .attr("cx", d => x(d.timeLabel)!)
      .attr("cy", d => y(d.value))
      .attr("r", 4)
      .attr("fill", "#6366f1")
      .attr("stroke", "#09090b")
      .attr("stroke-width", 1.5)

  }, [data]);

  return (
    <div className="w-full h-full relative" style={{ minHeight: '180px' }}>
      <svg ref={svgRef} className="w-full h-full block" preserveAspectRatio="none" style={{ minHeight: '180px' }}></svg>
    </div>
  );
}
