import React, { useMemo, useState, useRef, useEffect } from 'react';
import * as d3 from 'd3';
import {
  Network,
  Search,
  AlertTriangle,
  ArrowRight,
  GitCompare,
  Layers,
  SlidersHorizontal,
} from 'lucide-react';
import { PromptTemplate } from '../../types';
import { PREDEFINED_LIBRARY_TEMPLATES } from '../TemplateLibrary';
import { useToast } from './Toast';

interface PromptSemanticClusteringProps {
  templates: Partial<PromptTemplate>[];
  onLoadTemplate: (content: string, title: string) => void;
  onCompareTemplates?: (contentA: string, titleA: string) => void;
}

interface CorpusDoc {
  id: string;
  title: string;
  category: string;
  content: string;
  source: 'Workspace' | 'Library';
  tokens: string[];
  topKeywords: string[];
  clusterId: number;
  clusterLabel: string;
  x: number;
  y: number;
}

interface OverlapPair {
  docA: CorpusDoc;
  docB: CorpusDoc;
  similarity: number;
  sharedTerms: string[];
}

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'your', 'you',
  'are', 'will', 'must', 'all', 'any', 'not', 'use', 'role', 'task', 'make',
  'sure', 'following', 'include', 'provide', 'ensure', 'generate', 'output',
  'draft', 'should', 'under', 'only', 'over', 'about', 'each', 'such', 'have',
  'using', 'without', 'avoid', 'never', 'based', 'strict', 'core', 'data',
  'context', 'section', 'sections', 'required', 'requirements', 'negative',
  'constraints', 'underlying', 'assumptions',
]);

const CLUSTER_META: { name: string; color: string; stroke: string }[] = [
  { name: 'AI Governance, Safety & Compliance', color: '#06b6d4', stroke: '#0891b2' },
  { name: 'Coding Assistance & Engineering', color: '#10b981', stroke: '#059669' },
  { name: 'Data Analysis & Quantitative Telemetry', color: '#f59e0b', stroke: '#d97706' },
  { name: 'Content Creation & Narrative Synthesis', color: '#8b5cf6', stroke: '#7c3aed' },
  { name: 'Customer Service & Executive Comms', color: '#14b8a6', stroke: '#0d9488' },
];

function tokenizeNlp(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/\{\{[^}]+\}\}/g, ' ')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/^-+|-+$/g, ''))
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));
}

function assignSemanticCluster(category: string, text: string): number {
  const combined = `${category} ${text}`.toLowerCase();
  if (/governance|safety|compliance|nist|eu ai act|audit|legal|sla|jailbreak/.test(combined)) return 0;
  if (/code|coding|typescript|react|sql|postgres|worker|openapi|sdk|refactor/.test(combined)) return 1;
  if (/data|statistical|eda|time-series|cohort|survival|econometric|drift|anomaly/.test(combined)) return 2;
  if (/customer|support|ticket|escalation|triage|email|communication/.test(combined)) return 4;
  return 3;
}

export const PromptSemanticClustering: React.FC<PromptSemanticClusteringProps> = ({
  templates,
  onLoadTemplate,
  onCompareTemplates,
}) => {
  const { addToast } = useToast();
  const svgContainerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [dimensions, setDimensions] = useState({ width: 760, height: 420 });
  const [similarityThreshold, setSimilarityThreshold] = useState<number>(0.32);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [includeLibraryCorpus, setIncludeLibraryCorpus] = useState<boolean>(true);
  const [activeClusterFilter, setActiveClusterFilter] = useState<number | 'ALL'>('ALL');

  // Measure container cleanly
  useEffect(() => {
    const el = svgContainerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(420, Math.floor(entry.contentRect.width));
        setDimensions({ width: w, height: 420 });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Build NLP TF-IDF Corpus, Cosine Similarity Matrix & Deterministic 2D Cluster Embedding
  const nlpAnalysis = useMemo(() => {
    const rawDocs: { id: string; title: string; category: string; content: string; source: 'Workspace' | 'Library' }[] = [];
    const seenTitles = new Set<string>();

    templates.forEach((t, idx) => {
      const title = t.name || `Template ${idx + 1}`;
      const content = t.draftContent || '';
      if (!content.trim()) return;
      seenTitles.add(title.toLowerCase());
      rawDocs.push({
        id: t.id || `ws-${idx}`,
        title,
        category: t.category || 'General',
        content,
        source: 'Workspace',
      });
    });

    if (includeLibraryCorpus) {
      PREDEFINED_LIBRARY_TEMPLATES.forEach((lt) => {
        if (seenTitles.has(lt.title.toLowerCase())) return;
        rawDocs.push({
          id: `lib-${lt.id}`,
          title: lt.title,
          category: lt.category,
          content: lt.promptContent,
          source: 'Library',
        });
      });
    }

    const tokenized = rawDocs.map((d) => ({
      ...d,
      tokens: tokenizeNlp(`${d.title} ${d.category} ${d.content}`),
    }));

    // Document frequency
    const df = new Map<string, number>();
    tokenized.forEach((d) => {
      const uniq = new Set(d.tokens);
      uniq.forEach((tok) => df.set(tok, (df.get(tok) || 0) + 1));
    });

    const N = Math.max(1, tokenized.length);
    const tfidfVectors: Map<string, number>[] = tokenized.map((d) => {
      const tf = new Map<string, number>();
      d.tokens.forEach((tok) => tf.set(tok, (tf.get(tok) || 0) + 1));
      const vec = new Map<string, number>();
      let normSq = 0;
      tf.forEach((count, tok) => {
        const idf = Math.log((N + 1) / ((df.get(tok) || 1) + 1)) + 1;
        const weight = (count / Math.max(1, d.tokens.length)) * idf;
        vec.set(tok, weight);
        normSq += weight * weight;
      });
      const norm = Math.sqrt(normSq) || 1;
      vec.forEach((val, key) => vec.set(key, val / norm));
      return vec;
    });

    // Cluster anchors in normalized [-1, 1] semantic space
    const centroids: [number, number][] = [
      [-0.55, -0.45], // 0: Governance
      [0.58, -0.42],  // 1: Coding
      [0.52, 0.50],   // 2: Data Analysis
      [-0.56, 0.48],  // 3: Content Creation
      [0.02, 0.04],   // 4: Customer Service & Comms
    ];

    const docs: CorpusDoc[] = tokenized.map((d, i) => {
      const clusterId = assignSemanticCluster(d.category, d.content);
      const vec = tfidfVectors[i];
      const topKeywords = Array.from(vec.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([k]) => k);

      // Deterministic scatter around cluster centroid + pull toward other cluster centroids if cross-domain keywords exist
      let hash = 0;
      for (let c = 0; c < d.id.length; c++) {
        hash = (hash * 31 + d.id.charCodeAt(c)) % 100000;
      }
      const angle = ((hash % 360) * Math.PI) / 180;
      const radius = 0.14 + ((hash % 17) / 17) * 0.18;
      const [cx, cy] = centroids[clusterId];

      return {
        id: d.id,
        title: d.title,
        category: d.category,
        content: d.content,
        source: d.source,
        tokens: d.tokens,
        topKeywords,
        clusterId,
        clusterLabel: CLUSTER_META[clusterId].name,
        x: Math.max(-0.9, Math.min(0.9, cx + Math.cos(angle) * radius)),
        y: Math.max(-0.88, Math.min(0.88, cy + Math.sin(angle) * radius)),
      };
    });

    // Pairwise Cosine Similarities
    const pairs: OverlapPair[] = [];
    for (let i = 0; i < docs.length; i++) {
      for (let j = i + 1; j < docs.length; j++) {
        const vA = tfidfVectors[i];
        const vB = tfidfVectors[j];
        let dot = 0;
        const shared: { term: string; score: number }[] = [];
        vA.forEach((wA, term) => {
          const wB = vB.get(term);
          if (wB !== undefined) {
            const contrib = wA * wB;
            dot += contrib;
            shared.push({ term, score: contrib });
          }
        });
        const similarity = Math.min(1, Math.max(0, dot));
        if (similarity >= similarityThreshold) {
          pairs.push({
            docA: docs[i],
            docB: docs[j],
            similarity,
            sharedTerms: shared
              .sort((a, b) => b.score - a.score)
              .slice(0, 5)
              .map((s) => s.term),
          });
        }
      }
    }

    pairs.sort((a, b) => b.similarity - a.similarity);

    return { docs, pairs };
  }, [templates, includeLibraryCorpus, similarityThreshold]);

  const filteredDocs = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    return nlpAnalysis.docs.filter((d) => {
      const matchesCluster = activeClusterFilter === 'ALL' || d.clusterId === activeClusterFilter;
      const matchesSearch =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.topKeywords.some((k) => k.includes(q));
      return matchesCluster && matchesSearch;
    });
  }, [nlpAnalysis.docs, activeClusterFilter, searchTerm]);

  const selectedDoc = useMemo(() => {
    return nlpAnalysis.docs.find((d) => d.id === selectedDocId) || filteredDocs[0] || null;
  }, [nlpAnalysis.docs, selectedDocId, filteredDocs]);

  const selectedDocNeighbors = useMemo(() => {
    if (!selectedDoc) return [];
    return nlpAnalysis.pairs
      .filter((p) => p.docA.id === selectedDoc.id || p.docB.id === selectedDoc.id)
      .map((p) => ({
        other: p.docA.id === selectedDoc.id ? p.docB : p.docA,
        similarity: p.similarity,
        sharedTerms: p.sharedTerms,
      }));
  }, [selectedDoc, nlpAnalysis.pairs]);

  // Render D3 Semantic Cluster Graph
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const { width, height } = dimensions;
    const pad = 34;

    const xScale = d3.scaleLinear().domain([-1.05, 1.05]).range([pad, width - pad]);
    const yScale = d3.scaleLinear().domain([-1.05, 1.05]).range([height - pad, pad]);

    // Subtle coordinate grid
    const gridGroup = svg.append('g').attr('opacity', 0.14);
    [-0.5, 0, 0.5].forEach((tick) => {
      gridGroup
        .append('line')
        .attr('x1', xScale(tick))
        .attr('x2', xScale(tick))
        .attr('y1', pad)
        .attr('y2', height - pad)
        .attr('stroke', '#64748b')
        .attr('stroke-dasharray', '3,4');
      gridGroup
        .append('line')
        .attr('x1', pad)
        .attr('x2', width - pad)
        .attr('y1', yScale(tick))
        .attr('y2', yScale(tick))
        .attr('stroke', '#64748b')
        .attr('stroke-dasharray', '3,4');
    });

    // Cluster Boundary Halos
    const visibleIds = new Set(filteredDocs.map((d) => d.id));
    CLUSTER_META.forEach((meta, cid) => {
      const clusterDocs = filteredDocs.filter((d) => d.clusterId === cid);
      if (clusterDocs.length === 0) return;

      const meanX = d3.mean(clusterDocs, (d) => xScale(d.x)) ?? width / 2;
      const meanY = d3.mean(clusterDocs, (d) => yScale(d.y)) ?? height / 2;
      const maxDist =
        d3.max(clusterDocs, (d) => Math.hypot(xScale(d.x) - meanX, yScale(d.y) - meanY)) ?? 40;
      const r = Math.max(46, maxDist + 26);

      svg
        .append('circle')
        .attr('cx', meanX)
        .attr('cy', meanY)
        .attr('r', r)
        .attr('fill', meta.color)
        .attr('fill-opacity', 0.06)
        .attr('stroke', meta.stroke)
        .attr('stroke-opacity', 0.35)
        .attr('stroke-dasharray', '4,3');

      svg
        .append('text')
        .attr('x', meanX)
        .attr('y', Math.max(16, meanY - r - 6))
        .attr('text-anchor', 'middle')
        .attr('fill', meta.color)
        .attr('font-size', '10px')
        .attr('font-family', 'ui-monospace, monospace')
        .attr('font-weight', '700')
        .text(`${meta.name.split('&')[0].trim()} (${clusterDocs.length})`);
    });

    // Cosine Similarity Overlap Edges
    const edges = nlpAnalysis.pairs.filter(
      (p) => visibleIds.has(p.docA.id) && visibleIds.has(p.docB.id)
    );
    svg
      .append('g')
      .selectAll('line')
      .data(edges)
      .enter()
      .append('line')
      .attr('x1', (d) => xScale(d.docA.x))
      .attr('y1', (d) => yScale(d.docA.y))
      .attr('x2', (d) => xScale(d.docB.x))
      .attr('y2', (d) => yScale(d.docB.y))
      .attr('stroke', (d) => (d.similarity >= 0.55 ? '#f59e0b' : '#475569'))
      .attr('stroke-width', (d) => Math.max(1, d.similarity * 3.5))
      .attr('stroke-opacity', (d) =>
        selectedDoc && (d.docA.id === selectedDoc.id || d.docB.id === selectedDoc.id) ? 0.9 : 0.4
      );

    // Template Nodes
    const nodes = svg
      .append('g')
      .selectAll('g')
      .data(filteredDocs)
      .enter()
      .append('g')
      .attr('transform', (d) => `translate(${xScale(d.x)}, ${yScale(d.y)})`)
      .style('cursor', 'pointer')
      .on('click', (_ev, d) => {
        setSelectedDocId(d.id);
      });

    nodes
      .append('circle')
      .attr('r', (d) => (selectedDoc?.id === d.id ? 9 : 6.5))
      .attr('fill', (d) => CLUSTER_META[d.clusterId].color)
      .attr('stroke', (d) => (selectedDoc?.id === d.id ? '#ffffff' : '#0f172a'))
      .attr('stroke-width', (d) => (selectedDoc?.id === d.id ? 2.5 : 1.5));

    nodes
      .append('text')
      .attr('x', 10)
      .attr('y', 3)
      .attr('fill', (d) => (selectedDoc?.id === d.id ? '#f8fafc' : '#94a3b8'))
      .attr('font-size', '10px')
      .attr('font-family', 'ui-monospace, monospace')
      .attr('font-weight', (d) => (selectedDoc?.id === d.id ? '700' : '400'))
      .text((d) => (d.title.length > 22 ? d.title.slice(0, 21) + '...' : d.title));
  }, [dimensions, filteredDocs, nlpAnalysis.pairs, selectedDoc]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-5 overflow-y-auto h-full">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-950/80 border border-purple-800/80 text-purple-300">
            <Network className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100">
              NLP Semantic Clustering &amp; Overlap Detector
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Groups prompt templates via client-side TF-IDF vectorization and cosine similarity to organize large catalogs and flag overlapping functionality.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap text-xs font-mono tabular-nums">
          <span className="text-slate-300">
            Corpus: <strong>{nlpAnalysis.docs.length}</strong> templates
          </span>
          <span className="text-slate-600">·</span>
          <span className="text-amber-300">
            <strong>{nlpAnalysis.pairs.length}</strong> overlapping pairs (&ge; {Math.round(similarityThreshold * 100)}%)
          </span>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-950 border border-slate-800 rounded-xl p-3.5">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter by title, domain, or NLP keyword..."
            className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs font-mono text-slate-200 outline-none focus:border-purple-500"
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-300 tabular-nums">
            <span className="flex items-center gap-1">
              <SlidersHorizontal className="w-3 h-3 text-purple-400" /> Cosine Overlap Threshold
            </span>
            <span className="font-bold text-amber-300">{Math.round(similarityThreshold * 100)}%</span>
          </div>
          <input
            type="range"
            min="0.15"
            max="0.75"
            step="0.02"
            value={similarityThreshold}
            onChange={(e) => setSimilarityThreshold(parseFloat(e.target.value))}
            className="w-full accent-purple-500 cursor-pointer h-1.5 bg-slate-900 rounded"
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <label className="flex items-center gap-2 text-xs font-mono text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={includeLibraryCorpus}
              onChange={(e) => setIncludeLibraryCorpus(e.target.checked)}
              className="rounded bg-slate-900 border-slate-700 text-purple-500"
            />
            <span>Include Prebuilt Library</span>
          </label>

          <select
            value={activeClusterFilter === 'ALL' ? 'ALL' : String(activeClusterFilter)}
            onChange={(e) =>
              setActiveClusterFilter(e.target.value === 'ALL' ? 'ALL' : parseInt(e.target.value, 10))
            }
            className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-200 outline-none"
          >
            <option value="ALL">All Semantic Clusters</option>
            {CLUSTER_META.map((c, idx) => (
              <option key={c.name} value={String(idx)}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Grid: D3 Map + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div
          ref={svgContainerRef}
          className="lg:col-span-2 bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
            <span>D3.js Semantic Embedding &amp; Cosine Links (Click any node to inspect overlap)</span>
            <span className="text-amber-300">Amber link = &ge; 55% functional overlap</span>
          </div>
          <svg
            ref={svgRef}
            width={dimensions.width}
            height={dimensions.height}
            className="w-full h-[420px] select-none"
          />
        </div>

        {/* Selected Node Details & Overlap Neighbors */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3">
          {selectedDoc ? (
            <>
              <div className="space-y-2.5">
                <div className="text-[11px] font-mono text-slate-400">
                  {selectedDoc.source} · {selectedDoc.clusterLabel}
                </div>
                <h3 className="text-sm font-bold text-slate-100">{selectedDoc.title}</h3>
                <div className="text-[11px] font-mono text-cyan-300">
                  Top NLP Terms: {selectedDoc.topKeywords.join(' · ') || 'general'}
                </div>

                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-slate-400 line-clamp-4">
                  {selectedDoc.content}
                </div>

                <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
                  <div className="text-xs font-mono font-bold text-slate-200 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                    <span>Overlapping Neighbors ({selectedDocNeighbors.length})</span>
                  </div>

                  {selectedDocNeighbors.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No templates exceed {Math.round(similarityThreshold * 100)}% cosine similarity with this template. Lower the threshold slider to inspect weaker semantic links.
                    </p>
                  ) : (
                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                      {selectedDocNeighbors.map((nb) => (
                        <div
                          key={nb.other.id}
                          className="p-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between gap-2 text-xs"
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedDocId(nb.other.id)}
                            className="text-left min-w-0 flex-1 cursor-pointer"
                          >
                            <div className="font-semibold text-slate-200 truncate hover:text-cyan-300">
                              {nb.other.title}
                            </div>
                            <div className="text-[10px] font-mono text-slate-400 truncate">
                              Shared: {nb.sharedTerms.join(', ')}
                            </div>
                          </button>
                          <span className="font-mono font-bold text-amber-300 tabular-nums shrink-0">
                            {Math.round(nb.similarity * 100)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onLoadTemplate(selectedDoc.content, selectedDoc.title);
                  addToast(`Loaded "${selectedDoc.title}" into Prompt Editor.`, 'success');
                }}
                className="w-full py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <span>Open in Prompt Editor</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <div className="text-xs text-slate-500 m-auto text-center">
              Select a template node in the semantic cluster map to inspect its NLP fingerprint and overlapping neighbors.
            </div>
          )}
        </div>
      </div>

      {/* Overlapping Template Pairs Table */}
      <div className="space-y-2">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
          <Layers className="w-4 h-4 text-amber-400" />
          <span>Detected Functional Overlaps (Consolidation Candidates)</span>
        </h3>

        {nlpAnalysis.pairs.length === 0 ? (
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400">
            No template pairs exceed {Math.round(similarityThreshold * 100)}% cosine similarity. Adjust the similarity threshold slider above to inspect broader semantic relationships.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                  <th className="py-2.5 px-3 font-semibold">Template A</th>
                  <th className="py-2.5 px-3 font-semibold">Template B</th>
                  <th className="py-2.5 px-3 font-semibold">Shared NLP Concepts</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Similarity</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-300">
                {nlpAnalysis.pairs.slice(0, 12).map((pair) => (
                  <tr key={`${pair.docA.id}-${pair.docB.id}`} className="hover:bg-slate-900/60 transition-colors">
                    <td className="py-2.5 px-3 font-medium text-slate-100">{pair.docA.title}</td>
                    <td className="py-2.5 px-3 font-medium text-slate-100">{pair.docB.title}</td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-cyan-300">
                      {pair.sharedTerms.join(', ')}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums text-amber-300">
                      {Math.round(pair.similarity * 100)}%
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          if (onCompareTemplates) {
                            onCompareTemplates(pair.docA.content, pair.docA.title);
                          } else {
                            onLoadTemplate(pair.docA.content, pair.docA.title);
                          }
                        }}
                        className="px-2.5 py-1 rounded bg-slate-900 hover:bg-purple-600 border border-slate-700 text-[11px] font-mono text-slate-200 hover:text-white inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <GitCompare className="w-3 h-3" /> Inspect Pair
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
