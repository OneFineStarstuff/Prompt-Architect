import re

with open('src/pages/ExecutiveSummary.tsx', 'r') as f:
    content = f.read()

# Add SVG visualization logic
if 'd3.forceSimulation' not in content:
    svg_logic = """
  const svgRef = React.useRef<SVGSVGElement>(null);

  React.useEffect(() => {
    if (!svgRef.current) return;
    
    // Quick D3-style manual render for the SVG graph since mock data has dependencies
    const width = 800;
    const height = 400;
    
    const nodes = gienDomains.map((d, i) => ({ 
      id: d.id, 
      name: d.name, 
      status: d.status,
      x: Math.random() * (width - 100) + 50,
      y: Math.random() * (height - 100) + 50,
      vx: 0, vy: 0
    }));

    const links: {source: any, target: any}[] = [];
    gienDomains.forEach(d => {
      if (d.dependencies) {
        d.dependencies.forEach(depId => {
          const target = nodes.find(n => n.id === depId);
          const source = nodes.find(n => n.id === d.id);
          if (target && source) links.push({ source, target });
        });
      }
    });
    
    // Simulate force layout statically
    for(let i=0; i<50; i++) {
        links.forEach(l => {
            const dx = l.target.x - l.source.x;
            const dy = l.target.y - l.source.y;
            const dist = Math.sqrt(dx*dx + dy*dy) || 1;
            const force = (dist - 100) * 0.1;
            l.source.x += (dx / dist) * force;
            l.source.y += (dy / dist) * force;
            l.target.x -= (dx / dist) * force;
            l.target.y -= (dy / dist) * force;
        });
        nodes.forEach(n => {
            n.x = Math.max(20, Math.min(width-20, n.x));
            n.y = Math.max(20, Math.min(height-20, n.y));
        });
    }

    const svg = svgRef.current;
    svg.innerHTML = '';
    
    // Draw links
    links.forEach(l => {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', l.source.x);
      line.setAttribute('y1', l.source.y);
      line.setAttribute('x2', l.target.x);
      line.setAttribute('y2', l.target.y);
      line.setAttribute('stroke', '#334155');
      line.setAttribute('stroke-width', '1');
      svg.appendChild(line);
    });

    // Draw nodes
    nodes.forEach(n => {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('transform', `translate(${n.x}, ${n.y})`);
      
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('r', '8');
      circle.setAttribute('fill', n.status === 'CRITICAL' ? '#ef4444' : n.status === 'ELEVATED' || n.status === 'DEGRADED' ? '#f59e0b' : '#10b981');
      
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.textContent = n.id;
      text.setAttribute('y', '-12');
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('fill', '#94a3b8');
      text.setAttribute('font-size', '10px');
      text.setAttribute('font-family', 'monospace');
      
      g.appendChild(circle);
      g.appendChild(text);
      svg.appendChild(g);
    });
    
  }, []);
"""
    content = content.replace(
        "export const ExecutiveSummary: React.FC = () => {\n  const navigate = useNavigate();",
        "export const ExecutiveSummary: React.FC = () => {\n  const navigate = useNavigate();\n" + svg_logic
    )
    
    content = content.replace(
        '<svg viewBox="0 0 800 400" className="w-full h-full">\n            </svg>',
        '<svg ref={svgRef} viewBox="0 0 800 400" className="w-full h-full"></svg>'
    )

with open('src/pages/ExecutiveSummary.tsx', 'w') as f:
    f.write(content)
