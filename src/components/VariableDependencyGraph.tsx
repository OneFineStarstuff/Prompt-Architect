import React, { useState, useMemo } from 'react';
import { 
  GitMerge, HelpCircle, AlertTriangle, ArrowRight, 
  Plus, Trash2, Unlink, Globe, FileText, Database, Check, Layers, Play, BarChart2
} from 'lucide-react';
import { motion } from 'motion/react';
import { PromptTemplate, GenerationRecord } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface VariableDependencyGraphProps {
  customVariableColors?: Record<string, string>;
  templates: PromptTemplate[];
  onLinkVariable: (
    templateId: string,
    dependentVar: string,
    target: string | { type: 'api', url: string, path: string } | { type: 'template', templateId: string, variable: string } | null
  ) => void;
  activeTemplateId: string | null;
  onSelectTemplate: (id: string) => void;
  generationHistory: GenerationRecord[];
}

export default function VariableDependencyGraph({
  templates,
  onLinkVariable,
  activeTemplateId,
  onSelectTemplate,
  generationHistory = [],
  customVariableColors = {}
}: VariableDependencyGraphProps) {
  // Compute variable usage statistics from generationHistory
  const variableUsageStats = useMemo(() => {
    const counts: Record<string, number> = {};
    generationHistory.forEach((record) => {
      if (record.variables) {
        Object.keys(record.variables).forEach((v) => {
          const trimmed = v.trim();
          counts[trimmed] = (counts[trimmed] || 0) + 1;
        });
      }
    });
    
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [generationHistory]);
  // Select active template to work on
  const [selectedTplId, setSelectedTplId] = useState<string>(activeTemplateId || templates[0]?.id || "");
  const [graphViewMode, setGraphViewMode] = useState<"list" | "visual" | "lineage">("visual");
  const [heatmapEnabled, setHeatmapEnabled] = useState(false);
  const [highlightedNode, setHighlightedNode] = useState<string | null>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  
  // Custom Folders (drag-and-drop state)
  const [customFolders, setCustomFolders] = useState<Record<string, string[]>>({});
  const [draggedVar, setDraggedVar] = useState<string | null>(null);

  const maxUsage = useMemo(() => Math.max(...variableUsageStats.map(s => s.value), 1), [variableUsageStats]);

  const currentTemplate = useMemo(() => {
    return templates.find(t => t.id === selectedTplId) || templates[0];
  }, [templates, selectedTplId]);

  const activeLinks = useMemo(() => {
    return currentTemplate?.variableLinks || {};
  }, [currentTemplate]);

  const highlightedPath = useMemo(() => {
    const targetNode = hoveredNode || highlightedNode;
    if (!targetNode) return null;
    
    const path = new Set<string>();
    
    const explore = (node: string) => {
      if (path.has(node)) return;
      path.add(node);
      
      const linkDetail = activeLinks[node];
      if (linkDetail && typeof linkDetail === 'string') {
        explore(linkDetail);
      }
      
      Object.entries(activeLinks).forEach(([depVar, target]) => {
        if (typeof target === 'string' && target === node) {
          explore(depVar);
        }
      });
    };
    
    explore(targetNode);
    return path;
  }, [hoveredNode, highlightedNode, activeLinks]);
  
  // Exporters for SVG/PNG image audit downloads
  const handleExportSVG = () => {
    const svgEl = document.getElementById("dependency-flow-svg");
    if (!svgEl || !currentTemplate) return;
    try {
      const serializer = new XMLSerializer();
      let source = serializer.serializeToString(svgEl);
      if(!source.match(/^<svg[^>]+xmlns="http\/\/www\.w3\.org\/2000\/svg"/)){
        source = source.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
      }
      // Add standard XML declaration and clean tags
      const svgBlob = new Blob([source], {type:"image/svg+xml;charset=utf-8"});
      const url = URL.createObjectURL(svgBlob);
      const trigger = document.createElement("a");
      trigger.href = url;
      trigger.download = `${currentTemplate.name.toLowerCase().replace(/[^a-z0-9]+/g, "_")}_dependency_graph.svg`;
      document.body.appendChild(trigger);
      trigger.click();
      document.body.removeChild(trigger);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Failed to export dependency graph to SVG:", e);
      alert("Failed to export SVG graph.");
    }
  };

  const handleExportPNG = () => {
    const svgEl = document.getElementById("dependency-flow-svg");
    if (!svgEl || !currentTemplate) return;
    try {
      const serializer = new XMLSerializer();
      let source = serializer.serializeToString(svgEl);
      if(!source.match(/^<svg[^>]+xmlns="http\/\/www\.w3\.org\/2000\/svg"/)){
        source = source.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
      }
      const svgBlob = new Blob([source], {type:"image/svg+xml;charset=utf-8"});
      const url = URL.createObjectURL(svgBlob);
      const image = new Image();
      image.onload = () => {
        const canvas = document.createElement("canvas");
        // Maintain high resolution
        canvas.width = 1600;
        canvas.height = 1000;
        const context = canvas.getContext("2d");
        if (context) {
          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, canvas.width, canvas.height);
          // Scale-to-fit
          context.drawImage(image, 0, 0, 1600, 1000);
          const pngUrl = canvas.toDataURL("image/png");
          const trigger = document.createElement("a");
          trigger.href = pngUrl;
          trigger.download = `${currentTemplate.name.toLowerCase().replace(/[^a-z0-9]+/g, "_")}_dependency_graph.png`;
          document.body.appendChild(trigger);
          trigger.click();
          document.body.removeChild(trigger);
        }
        URL.revokeObjectURL(url);
      };
      image.src = url;
    } catch (e) {
      console.error("Failed to export dependency graph to PNG:", e);
      alert("Failed to export PNG graph.");
    }
  };

  // UI States for adding new link
  const [newDepVar, setNewDepVar] = useState("");
  const [linkType, setLinkType] = useState<'variable' | 'api' | 'template'>('variable');
  
  // Link Targets
  const [targetVar, setTargetVar] = useState("");
  const [apiUrl, setApiUrl] = useState("https://api.weatherapi.com/v1/current.json");
  const [apiJsonPath, setApiJsonPath] = useState("$.current.temp_c");
  const [targetTemplateId, setTargetTemplateId] = useState("");
  const [targetTemplateVar, setTargetTemplateVar] = useState("");

  // Extract variables in the template (from content)
  const extractedVars = useMemo(() => {
    if (!currentTemplate) return [];
    const content = currentTemplate.versions.find(v => v.id === currentTemplate.currentVersionId)?.content || "";
    const matches = content.match(/\{\{([a-zA-Z0-9_ -]+)\}\}/g) || [];
    return Array.from(new Set(matches.map(m => m.replace(/\{\{|\}\}/g, "").trim()))).sort();
  }, [currentTemplate]);

  // Track root and leaf variables
  const variableAnalysis = useMemo(() => {
    const dependentSet = new Set(Object.keys(activeLinks));
    const allRegistered = extractedVars;
    
    return allRegistered.map(v => {
      const isDependent = dependentSet.has(v);
      const linkDetail = activeLinks[v];
      let dependsOnLabel = "User Inputs Directly";
      let details = "";
      let type: 'input' | 'linked_var' | 'api' | 'template' = 'input';

      if (isDependent && linkDetail) {
        if (typeof linkDetail === 'string') {
          dependsOnLabel = `Variable: {{ ${linkDetail} }}`;
          details = "Copies value dynamically";
          type = 'linked_var';
        } else if (linkDetail.type === 'api') {
          dependsOnLabel = "REST API Stream";
          details = `${linkDetail.url} (${linkDetail.path})`;
          type = 'api';
        } else if (linkDetail.type === 'template') {
          const referencedTpl = templates.find(t => t.id === linkDetail.templateId);
          dependsOnLabel = `Template: ${referencedTpl?.name || 'Self'}`;
          details = `Variable: {{ ${linkDetail.variable} }}`;
          type = 'template';
        }
      }

      let status: 'Validated' | 'Pending' | 'Broken' = 'Pending';
      if (type === 'input') {
        status = 'Pending';
      } else if (type === 'template') {
        const referencedTpl = templates.find(t => t.id === (linkDetail as any).templateId);
        status = referencedTpl ? 'Validated' : 'Broken';
      } else if (type === 'linked_var') {
        status = allRegistered.includes(linkDetail as string) ? 'Validated' : 'Broken';
      } else if (type === 'api') {
        status = (linkDetail as any).url ? 'Validated' : 'Broken';
      }

      return {
        name: v,
        isDependent,
        dependsOnLabel,
        details,
        type,
        rawLinkValue: linkDetail,
        status
      };
    });
  }, [extractedVars, activeLinks, templates]);

  const handleCreateLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTemplate || !newDepVar) return;

    let finalTarget: any = null;

    if (linkType === 'variable') {
      if (!targetVar) return;
      finalTarget = targetVar;
    } else if (linkType === 'api') {
      if (!apiUrl || !apiJsonPath) return;
      finalTarget = { type: 'api', url: apiUrl, path: apiJsonPath };
    } else if (linkType === 'template') {
      if (!targetTemplateId || !targetTemplateVar) return;
      finalTarget = { type: 'template', templateId: targetTemplateId, variable: targetTemplateVar };
    }

    onLinkVariable(currentTemplate.id, newDepVar, finalTarget);
    
    // reset form
    setNewDepVar("");
    setTargetVar("");
    setTargetTemplateId("");
    setTargetTemplateVar("");
  };

  const handleRemoveLink = (depVar: string) => {
    if (!currentTemplate) return;
    onLinkVariable(currentTemplate.id, depVar, null);
  };

  return (
    <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden" id="variable-dependency-graph-component">
      {/* Widget Header Banner */}
      <div className="p-5 border-b border-zinc-200 bg-zinc-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-1 px-2 rounded bg-indigo-100 text-indigo-700">
              <GitMerge className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-zinc-900 font-sans">
              Dynamic Variable Dependency Flows & Pipelines
            </h3>
          </div>
          <p className="text-[11px] text-zinc-500 font-medium">
            Define and trace exact derivation flows, nested templates, API hydration rules, or inline value co-dependencies.
          </p>
        </div>

        {/* Template Selector dropdown */}
        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-zinc-500">Pick Target Template:</span>
          <select
            value={selectedTplId}
            onChange={(e) => {
              setSelectedTplId(e.target.value);
              onSelectTemplate(e.target.value);
            }}
            className="bg-white border border-zinc-300 rounded-md py-1 px-2 text-xs font-semibold text-zinc-700 outline-none focus:ring-1 focus:ring-indigo-500"
          >
            {templates.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Left column: Visual Flow Graph and Lists (col-span-8) */}
        <div className="xl:col-span-8 space-y-6">
          <div className="p-4 bg-zinc-50/50 border border-zinc-150 rounded-xl flex flex-col">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200 pb-3 mb-4">
              <h4 className="text-xs font-bold text-zinc-800 uppercase tracking-wide flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-zinc-500" />
                Interactive Dependency Chains
              </h4>
              <div className="flex items-center gap-2">
                <div className="flex bg-zinc-100 p-0.5 rounded-lg border border-zinc-200 text-[10px] font-bold">
                  <button
                    type="button"
                    onClick={() => setGraphViewMode("visual")}
                    className={`px-3 py-1 rounded-md cursor-pointer transition-all ${
                      graphViewMode === "visual"
                        ? "bg-white text-indigo-700 shadow-3xs"
                        : "text-zinc-505 hover:text-zinc-800"
                    }`}
                  >
                    Visual Canvas
                  </button>
                  <button
                    type="button"
                    onClick={() => setGraphViewMode("list")}
                    className={`px-3 py-1 rounded-md cursor-pointer transition-all ${
                      graphViewMode === "list"
                        ? "bg-white text-indigo-700 shadow-3xs"
                        : "text-zinc-550 hover:text-zinc-800"
                    }`}
                  >
                    Tabular Flow
                  </button>
                  <button
                    type="button"
                    onClick={() => setGraphViewMode("lineage")}
                    className={`px-3 py-1 rounded-md cursor-pointer transition-all ${
                      graphViewMode === "lineage"
                        ? "bg-white text-indigo-700 shadow-3xs"
                        : "text-zinc-550 hover:text-zinc-800"
                    }`}
                  >
                    Lineage View
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeatmapEnabled(!heatmapEnabled)}
                    className={`px-3 py-1 rounded-md cursor-pointer transition-all ml-1 ${
                      heatmapEnabled
                        ? "bg-rose-100 text-rose-700 shadow-3xs border border-rose-200"
                        : "text-zinc-550 hover:text-zinc-800"
                    }`}
                  >
                    Heatmap
                  </button>
                </div>

                {graphViewMode === "visual" && variableAnalysis.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={handleExportSVG}
                      className="px-2 py-1 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-700 border border-zinc-200 hover:border-zinc-300 rounded-md shadow-3xs flex items-center gap-1 cursor-pointer transition-colors"
                      title="Download high-quality vector SVG model"
                    >
                      <span>SVG</span>
                    </button>
                    <button
                      onClick={handleExportPNG}
                      className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-xs font-semibold text-indigo-700 border border-indigo-150 hover:border-indigo-200 rounded-md shadow-3xs flex items-center gap-1 cursor-pointer transition-colors"
                      title="Download high-resolution rasterized PNG"
                    >
                      <span>PNG</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {variableAnalysis.length === 0 ? (
              <div className="text-center py-12 text-zinc-400 text-xs italic bg-white border border-dashed border-zinc-200 rounded-xl">
                No variables detected in current template content. Add parameter placeholders like {"{{username}}"} inside your prompt to generate graph.
              </div>
            ) : graphViewMode === "visual" ? (
              <div className="bg-white border border-zinc-200 rounded-xl overflow-x-auto shadow-inner p-2 select-none">
                <div style={{ minWidth: "780px" }}>
                  <svg
                    id="dependency-flow-svg"
                    width="100%"
                    height={Math.max(260, variableAnalysis.length * 110 + 60)}
                    viewBox={`0 0 800 ${Math.max(260, variableAnalysis.length * 110 + 60)}`}
                    className="font-sans"
                    style={{ background: "#fafafa" }}
                  >
                    {/* Definitions for Markers and Shadows */}
                    <defs>
                      <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#f1f1f4" strokeWidth="1" />
                        <circle cx="20" cy="20" r="1.5" fill="#e4e4e7" />
                      </pattern>
                      <marker
                        id="arrow-head"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="6"
                        markerHeight="6"
                        orient="auto-start-reverse"
                      >
                        <path d="M 0 1 L 10 5 L 0 9 z" fill="#6366f1" />
                      </marker>
                      <filter id="shadow-box" x="-10%" y="-10%" width="120%" height="120%">
                        <feDropShadow dx="1" dy="2" stdDeviation="2" floodOpacity="0.06" floodColor="#000" />
                      </filter>
                    </defs>

                    {/* Background Grid */}
                    <rect width="100%" height="100%" fill="url(#grid)" />

                    {/* Section Titles */}
                    <text x="60" y="32" fill="#71717a" fontSize="10" fontWeight="bold" letterSpacing="1" fontFamily="sans-serif">
                      SOURCE HYDRATION (INPUT STATE)
                    </text>
                    <text x="540" y="32" fill="#71717a" fontSize="10" fontWeight="bold" letterSpacing="1" fontFamily="sans-serif">
                      TARGET WORKSPACE (PARAMETER BIND)
                    </text>

                    {variableAnalysis.map((v, idx) => {
                      const y = 60 + idx * 110;
                      
                      // Source Styles
                      let bg = "#fffbeb"; // amber
                      let border = "#d97706";
                      let iconColor = "#b45309";
                      let typeLabel = "Direct Input";
                      if (v.type === "linked_var") {
                        bg = "#eff6ff"; // blue
                        border = "#2563eb";
                        iconColor = "#1d4ed8";
                        typeLabel = "Linked Field";
                      } else if (v.type === "api") {
                        bg = "#ecfdf5"; // emerald
                        border = "#059669";
                        iconColor = "#047857";
                        typeLabel = "REST API Stream";
                      } else if (v.type === "template") {
                        bg = "#faf5ff"; // purple
                        border = "#9333ea";
                        iconColor = "#7e22ce";
                        typeLabel = "Template Ref";
                      }

                      // Override with Custom Color if set
                      if (customVariableColors && customVariableColors[v.name]) {
                        bg = customVariableColors[v.name] + "1A"; // 10% opacity
                        border = customVariableColors[v.name];
                        iconColor = customVariableColors[v.name];
                      }

                                            const isHighlighted = (highlightedNode || hoveredNode) ? highlightedPath?.has(v.name) : true;
                      const opacity = isHighlighted ? 1 : 0.2;
                      const animationClass = isHighlighted && (highlightedNode || hoveredNode) ? 'animate-pulse' : '';
                      return (
                        <g 
                          key={v.name} 
                          className={`transition-all duration-300 cursor-pointer ${animationClass}`}
                          style={{ opacity }}
                          onClick={() => setHighlightedNode(prev => prev === v.name ? null : v.name)}
                          onMouseEnter={() => setHoveredNode(v.name)}
                          onMouseLeave={() => setHoveredNode(null)}
                        >
                          {/* Left: Source Node */}
                          <rect
                            x={60}
                            y={y}
                            width={200}
                            height={60}
                            rx={8}
                            fill={bg}
                            stroke={border}
                            strokeWidth={1.5}
                            filter="url(#shadow-box)"
                          />
                          <text x={75} y={y + 20} fill={border} fontSize="9" fontWeight="bold" letterSpacing="0.5" fontFamily="monospace">
                            {typeLabel.toUpperCase()}
                          </text>
                          <text x={75} y={y + 42} fill="#18181b" fontSize="11" fontWeight="bold" fontFamily="sans-serif">
                            {v.dependsOnLabel.length > 24 ? v.dependsOnLabel.substring(0, 22) + "..." : v.dependsOnLabel}
                          </text>

                          {/* Connection flow lines */}
                          <path
                            d={`M 260 ${y + 30} L 540 ${y + 30}`}
                            stroke="#6366f1"
                            strokeWidth="2"
                            strokeDasharray={v.type === "api" ? "5,3" : "none"}
                            fill="none"
                            markerEnd="url(#arrow-head)"
                          />

                          {/* Data transmission pulse */}
                          <circle r="4" fill="#a855f7">
                            <animateMotion dur="3s" repeatCount="indefinite" path={`M 260 ${y + 30} L 540 ${y + 30}`} />
                          </circle>

                          {/* Action sever/link circle indicator */}
                          <circle cx="400" cy={y + 30} r="10" fill="#fff" stroke="#e4e4e7" strokeWidth="1" />
                          <text x="396" y={y + 33} fill="#a1a1aa" fontSize="10" fontWeight="bold" fontFamily="sans-serif">
                            ⚙️
                          </text>

                          {/* Right: Target Parameter Node */}
                          {(() => {
                            let targetBg = "#f4f4f5";
                            let targetStroke = "#71717a";
                            let targetText = "#18181b";
                            let labelText = "#71717a";
                            if (heatmapEnabled) {
                              const usage = variableUsageStats.find(s => s.name === v.name)?.value || 0;
                              const intensity = usage / maxUsage;
                              if (intensity > 0) {
                                targetBg = `rgba(244, 63, 94, ${0.1 + intensity * 0.9})`; // rose-500
                                targetStroke = "#e11d48";
                                targetText = intensity > 0.4 ? "#ffffff" : "#881337";
                                labelText = intensity > 0.4 ? "#ffe4e6" : "#be123c";
                              }
                            }
                            return (
                              <>
                                <rect
                                  x={540}
                                  y={y}
                                  width={200}
                                  height={60}
                                  rx={8}
                                  fill={targetBg}
                                  stroke={targetStroke}
                                  strokeWidth={1.5}
                                  filter="url(#shadow-box)"
                                />
                                <text x={555} y={y + 20} fill={labelText} fontSize="8" fontWeight="bold" fontFamily="monospace">
                                  BIND TARGET {heatmapEnabled ? `(${variableUsageStats.find(s => s.name === v.name)?.value || 0} uses)` : ""}
                                </text>
                                <text x={555} y={y + 42} fill={targetText} fontSize="12" fontWeight="bold" fontFamily="monospace">
                                  {"{{"}{v.name}{"}}"}
                                </text>
                              </>
                            );
                          })()}
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>
            ) : graphViewMode === "lineage" ? (
              <div className="p-6 bg-white border border-zinc-200 rounded-xl overflow-x-auto">
                <div className="flex flex-col gap-6 min-w-[600px]">
                  {variableAnalysis.length === 0 ? (
                    <div className="text-sm text-zinc-500 text-center py-8">No variables found in this template.</div>
                  ) : (
                    variableAnalysis.map((v) => {
                      // Trace lineage
                      const lineagePath: { name: string, type: string, template?: string }[] = [];
                      let currentVar = v.name;
                      let loopCount = 0;
                      
                      lineagePath.push({ name: currentVar, type: v.type, template: selectedTplId });
                      
                      while (activeLinks[currentVar] && loopCount < 10) { // arbitrary limit to prevent infinite loops
                        const target = activeLinks[currentVar];
                        if (typeof target === 'string') {
                          currentVar = target;
                          // Check target type
                          let targetType = "linked_var";
                          if (extractedVars.includes(target)) targetType = "input";
                          lineagePath.push({ name: target, type: targetType, template: selectedTplId });
                        } else if (target && typeof target === 'object' && 'templateId' in target) {
                          lineagePath.push({ name: target.variable, type: "template", template: target.templateId as string });
                          break; // For simplicity, stop at external template
                        } else if (target && typeof target === 'object' && 'endpoint' in target) {
                          lineagePath.push({ name: target.endpoint as string, type: "api" });
                          break;
                        } else {
                          break;
                        }
                        loopCount++;
                      }
                      
                      return (
                        <div key={v.name} className="flex flex-col gap-2">
                          <div className="text-xs font-semibold text-zinc-600 mb-1">{"{{"}{v.name}{"}}"} Lineage</div>
                          <div className="flex items-center gap-2">
                            {lineagePath.map((node, idx) => (
                              <React.Fragment key={idx}>
                                <div className={`flex flex-col items-center p-3 rounded-lg border min-w-[120px] text-center shadow-3xs ${
                                  node.type === 'input' ? 'bg-amber-50 border-amber-200 text-amber-800' :
                                  node.type === 'api' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
                                  node.type === 'template' ? 'bg-purple-50 border-purple-200 text-purple-800' :
                                  'bg-blue-50 border-blue-200 text-blue-800'
                                }`}>
                                  <span className="font-mono text-xs font-bold truncate max-w-[100px]">
                                    {node.type === 'api' ? node.name : `{{${node.name}}}`}
                                  </span>
                                  <span className="text-[10px] opacity-70 uppercase tracking-wider mt-1">{node.type}</span>
                                </div>
                                {idx < lineagePath.length - 1 && (
                                  <div className="text-zinc-400">
                                    <ArrowRight className="w-4 h-4" />
                                  </div>
                                )}
                              </React.Fragment>
                            ))}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                
                {/* Folders UI */}
                <div className="flex gap-2 pb-2 overflow-x-auto">
                  {Object.keys(customFolders).concat(['Ungrouped']).map(folder => (
                    <div 
                      key={folder}
                      onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = "move"; }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const varName = e.dataTransfer.getData("text/plain");
                        if (!varName) return;
                        
                        setCustomFolders(prev => {
                          const next = { ...prev };
                          Object.keys(next).forEach(k => {
                            next[k] = next[k].filter(v => v !== varName);
                          });
                          
                          if (folder !== 'Ungrouped') {
                            if (!next[folder]) next[folder] = [];
                            next[folder].push(varName);
                          }
                          return next;
                        });
                      }}
                      className="px-4 py-2 bg-indigo-50 border border-indigo-100 rounded-lg text-sm font-semibold text-indigo-700 whitespace-nowrap min-w-[120px] text-center shadow-sm"
                    >
                      📁 {folder}
                    </div>
                  ))}
                  <button 
                    onClick={() => {
                      const name = prompt('New Folder Name:');
                      if (name && !customFolders[name]) {
                        setCustomFolders(prev => ({...prev, [name]: []}));
                      }
                    }}
                    className="px-3 py-2 bg-white border border-dashed border-zinc-300 text-zinc-500 rounded-lg text-sm font-medium hover:bg-zinc-50"
                  >
                    + New Folder
                  </button>
                </div>

                {/* Render Grouped Variables */}
                {Object.keys(customFolders).concat(['Ungrouped']).map(folder => {
                  const isUngrouped = folder === 'Ungrouped';
                  const varsInFolder = isUngrouped 
                    ? variableAnalysis.filter(v => !Object.values(customFolders).flat().includes(v.name))
                    : variableAnalysis.filter(v => customFolders[folder]?.includes(v.name));
                    
                  if (varsInFolder.length === 0) return null;

                  return (
                    <div key={folder} className="space-y-3">
                      <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider pl-1 border-b border-zinc-200 pb-1">{folder}</h4>
                      {varsInFolder.map((v) => {
                        const isHighlighted = (highlightedNode || hoveredNode) ? highlightedPath?.has(v.name) : true;
                        const opacityClass = isHighlighted ? "opacity-100" : "opacity-30";
                        const ringClass = isHighlighted && (highlightedNode || hoveredNode) ? "ring-2 ring-indigo-400 animate-pulse" : "";
                        
                        return (
                        <div 
                          key={v.name}
                          draggable
                          onDragStart={(e) => e.dataTransfer.setData("text/plain", v.name)}
                          onClick={() => setHighlightedNode(prev => prev === v.name ? null : v.name)}
                          onMouseEnter={() => setHoveredNode(v.name)}
                          onMouseLeave={() => setHoveredNode(null)}
                          className={`p-3 bg-white border border-zinc-200 rounded-lg flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-zinc-350 hover:shadow-3xs transition-all relative group cursor-pointer ${opacityClass} ${ringClass}`}
                        >
                    {/* Node details */}
                    <div className="flex items-center gap-2 min-w-0">
                      <div className={`p-1.5 rounded-full ${
                        v.type === 'input' 
                          ? 'bg-amber-50 text-amber-600 border border-amber-200' 
                          : v.type === 'linked_var'
                            ? 'bg-blue-50 text-blue-600 border border-blue-200'
                            : v.type === 'api'
                              ? 'bg-emerald-50 text-emerald-600 border border-emerald-250'
                              : 'bg-purple-50 text-purple-600 border border-purple-200'
                      }`}>
                        {v.type === 'input' && <FileText className="w-3.5 h-3.5" />}
                        {v.type === 'linked_var' && <Check className="w-3.5 h-3.5" />}
                        {v.type === 'api' && <Globe className="w-3.5 h-3.5" />}
                        {v.type === 'template' && <Database className="w-3.5 h-3.5" />}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <code className="text-xs font-mono font-bold text-zinc-900 bg-zinc-100/80 px-1.5 py-0.5 rounded border border-zinc-200/50">
                            {"{{"}{v.name}{"}}"}
                          </code>
                          <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold uppercase tracking-wider ${
                            v.type === 'input' 
                              ? 'bg-amber-100 text-amber-800' 
                              : v.type === 'linked_var'
                                ? 'bg-blue-100 text-blue-800'
                                : v.type === 'api'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-purple-100 text-purple-800'
                          }`}>
                            {v.type === 'input' ? 'Direct Input' : v.type}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <p className="text-[11px] text-zinc-500 font-medium">{v.details || "Awaiting entry during prompt compilation"}</p>
                          <span className={`text-[8px] px-1.5 py-0.5 border rounded-full font-bold uppercase tracking-wider ${v.status === 'Validated' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : v.status === 'Broken' ? 'bg-rose-50 text-rose-600 border-rose-200' : 'bg-amber-50 text-amber-600 border-amber-200'}`}>
                            {v.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Flow arrow visual indicator */}
                    {v.isDependent && (
                      <div className="hidden md:flex items-center gap-1 text-zinc-400 select-none">
                        <div className="w-16 h-px bg-dashed border-t border-zinc-300"></div>
                        <ArrowRight className="w-3 h-3 text-zinc-400" />
                      </div>
                    )}

                    {/* Target Node and Actions */}
                    <div className="flex items-center justify-between md:justify-end gap-3 shrink-0">
                      <div className="text-right">
                        <span className="text-[10px] text-zinc-400 block font-bold uppercase tracking-wider">Source Hydration</span>
                        <span className="text-xs font-semibold text-zinc-700 block font-mono">{v.dependsOnLabel}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {v.isDependent ? (
                          <button
                            type="button"
                            onClick={() => handleRemoveLink(v.name)}
                            className="p-1 px-2 border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-md transition text-xs font-semibold flex items-center gap-1 cursor-pointer"
                            title="Sever this dependency linkage"
                          >
                            <Unlink className="w-3.5 h-3.5" />
                            <span>Sever</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setNewDepVar(v.name);
                              setLinkType('variable');
                            }}
                            className="p-1 px-2 border border-zinc-200 bg-white hover:bg-zinc-50 hover:border-zinc-300 rounded-md transition text-xs font-semibold text-zinc-650 flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5 text-zinc-400" />
                            <span>Quick Link Wizard</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  );
                })}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right column: Form to build dependencies / functions (col-span-4) */}
        <div className="xl:col-span-4 bg-zinc-50/70 border border-zinc-200 rounded-xl p-5 space-y-4">
          <div className="border-b border-zinc-200 pb-3">
            <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider flex items-center gap-1.5">
              <GitMerge className="w-4 h-4 text-indigo-650" />
              Configure Dependency Rule
            </h4>
            <span className="text-[10.5px] text-zinc-455 mt-0.5 block font-medium">
              Wire input variables to inherit values, bind to active APIs, or consume other prompt outcomes.
            </span>
          </div>

          <form onSubmit={handleCreateLink} className="space-y-4 text-xs font-semibold">
            {/* 1. Dependent variable */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-zinc-500 block">Dependent Parameter:</label>
              <select
                required
                value={newDepVar}
                onChange={(e) => setNewDepVar(e.target.value)}
                className="w-full bg-white border border-zinc-300 rounded-md p-2 text-xs font-semibold outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option value="">-- Choose local parameter --</option>
                {extractedVars.map(v => (
                  <option key={v} value={v}>{"{{"}{v}{"}}"}</option>
                ))}
              </select>
            </div>

            {/* 2. Link Source Type */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-zinc-500 block">Data Source Strategy:</label>
              <div className="grid grid-cols-3 gap-1 bg-zinc-100 p-1 border border-zinc-200 rounded-lg">
                {(['variable', 'api', 'template'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setLinkType(t)}
                    className={`py-1 rounded text-[10px] font-extrabold uppercase transition-all capitalize select-none cursor-pointer ${
                      linkType === t 
                        ? 'bg-white text-zinc-950 shadow-3xs font-black' 
                        : 'text-zinc-500 hover:text-zinc-800 font-medium'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Conditional target fields */}
            {linkType === 'variable' && (
              <div className="space-y-1.5 animate-fade-in">
                <label className="text-[10px] uppercase font-bold text-zinc-500 block">Derive value from (Local variable):</label>
                <select
                  required
                  value={targetVar}
                  onChange={(e) => setTargetVar(e.target.value)}
                  className="w-full bg-white border border-zinc-300 rounded-md p-2 text-xs font-semibold outline-none"
                >
                  <option value="">-- Choose parameter --</option>
                  {extractedVars.filter(v => v !== newDepVar).map(v => (
                    <option key={v} value={v}>{"{{"}{v}{"}}"}</option>
                  ))}
                </select>
                <span className="text-[10px] text-zinc-450 leading-relaxed block font-medium mt-1">
                  Synchronizes inputs together so changes to the target parameter update this one.
                </span>
              </div>
            )}

            {linkType === 'api' && (
              <div className="space-y-3 animate-fade-in">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-zinc-500 block">API Endpoint URL:</label>
                  <input
                    type="url"
                    required
                    value={apiUrl}
                    onChange={(e) => setApiUrl(e.target.value)}
                    className="w-full bg-white border border-zinc-300 rounded-md p-2 text-xs font-mono outline-none"
                    placeholder="https://api.example.com/v1/..."
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-zinc-500 block">Response JSON JSONPath:</label>
                  <input
                    type="text"
                    required
                    value={apiJsonPath}
                    onChange={(e) => setApiJsonPath(e.target.value)}
                    className="w-full bg-white border border-zinc-300 rounded-md p-2 text-xs font-mono outline-none"
                    placeholder="$.data.text"
                  />
                </div>
              </div>
            )}

            {linkType === 'template' && (
              <div className="space-y-3 animate-fade-in">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-zinc-500 block">Target Template Source:</label>
                  <select
                    required
                    value={targetTemplateId}
                    onChange={(e) => setTargetTemplateId(e.target.value)}
                    className="w-full bg-white border border-zinc-300 rounded-md p-2 text-xs font-semibold outline-none"
                  >
                    <option value="">-- Choose Template --</option>
                    {templates.filter(t => t.id !== currentTemplate?.id).map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-zinc-500 block">Required Parameter:</label>
                  <input
                    type="text"
                    required
                    value={targetTemplateVar}
                    onChange={(e) => setTargetTemplateVar(e.target.value)}
                    className="w-full bg-white border border-zinc-300 rounded-md p-2 text-xs outline-none"
                    placeholder="e.g. prompt_output"
                  />
                </div>
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={!newDepVar}
              className="w-full py-2 bg-indigo-650 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold rounded-lg px-4 shadow-sm transition block text-center cursor-pointer border-none"
            >
              Link Parameter
            </button>
          </form>

          {/* Variable Usage Frequency Visualizer */}
          <div className="bg-white rounded-xl border border-zinc-200/80 p-4 shadow-3xs space-y-3">
            <div className="flex items-center gap-1.5 border-b border-zinc-100 pb-2">
              <BarChart2 className="w-4 h-4 text-indigo-600" />
              <h5 className="text-[11px] font-extrabold text-zinc-950 uppercase tracking-wider font-sans">Usage Frequency Metrics</h5>
            </div>
            {variableUsageStats.length === 0 ? (
              <p className="text-[10px] text-zinc-400 italic text-center py-5 font-medium">No variable history recorded yet.</p>
            ) : (
              <div className="space-y-2.5">
                <span className="text-[10px] text-zinc-500 font-semibold block leading-normal">
                  Shows top utilized custom fields from the prompt generation history:
                </span>
                <div className="h-36 w-full text-[10px]" style={{ minHeight: '130px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={variableUsageStats.slice(0, 5)} layout="vertical" margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" width={100} tick={{ fill: '#374151', fontSize: 10, fontWeight: 'medium' }} axisLine={false} tickLine={false} />
                      <Tooltip cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }} contentStyle={{ fontSize: 10, borderRadius: 8, padding: '4px 8px' }} />
                      <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={12}>
                        {variableUsageStats.slice(0, 5).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index === 0 ? '#4f46e5' : '#6366f1'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
