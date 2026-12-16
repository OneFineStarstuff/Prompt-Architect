import React, { useState, useEffect, useRef, useMemo } from 'react';
import { usePersonas } from '../../contexts/PersonaContext';
import { GenerationRecord } from '../../types';
import {
  History,
  Clock,
  Target,
  BarChart2,
  Search,
  ArrowUpDown,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  ShieldAlert,
  Sparkles,
  Trash2,
  Download,
  Cpu,
  Zap,
  Layers,
  ArrowRight,
  FileText,
  Play,
  RefreshCw,
  Filter,
} from 'lucide-react';
import * as d3 from 'd3';
import { useToast } from './Toast';
import {
  extractSemanticTokens,
  createVectorEmbedding,
  computeCosineSimilarity,
} from '../../utils/semanticSearch';

interface PromptHistoryProps {
  onLoadPrompt?: (promptText: string) => void;
  currentDraft?: string;
}

export const PromptHistory: React.FC<PromptHistoryProps> = ({
  onLoadPrompt,
  currentDraft = '',
}) => {
  const { history, personas, addHistoryRecord } = usePersonas();
  const { addToast } = useToast();
  const d3Container = useRef<HTMLDivElement>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPersonaFilter, setSelectedPersonaFilter] = useState<string>('ALL');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'similarity'>('newest');
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [copiedField, setCopiedField] = useState<'prompt' | 'response' | null>(null);
  const [isSemanticMode, setIsSemanticMode] = useState<boolean>(false);

  // Pre-calculate vector embeddings for historical prompts
  const historyWithEmbeddings = useMemo(() => {
    return history.map((record) => {
      const tokens = extractSemanticTokens(`${record.promptContent} ${record.result || ''}`);
      const embedding = createVectorEmbedding(tokens);
      return {
        ...record,
        tokens,
        embedding,
      };
    });
  }, [history]);

  // Compute query/draft embedding
  const referenceEmbedding = useMemo(() => {
    const textToEmbed = isSemanticMode && !searchQuery.trim() && currentDraft
      ? currentDraft
      : searchQuery.trim();
    if (!textToEmbed) return null;
    const tokens = extractSemanticTokens(textToEmbed);
    return createVectorEmbedding(tokens);
  }, [isSemanticMode, searchQuery, currentDraft]);

  // Filter and rank history by text or semantic similarity
  const filteredHistory = useMemo(() => {
    let list = historyWithEmbeddings.map((record) => {
      let similarityScore = 0;
      let sharedKeywords: string[] = [];

      if (referenceEmbedding) {
        const sim = computeCosineSimilarity(referenceEmbedding, record.embedding);
        similarityScore = sim.score;
        sharedKeywords = sim.sharedTokens;
      }

      return {
        ...record,
        similarityScore,
        sharedKeywords,
      };
    });

    if (isSemanticMode && referenceEmbedding) {
      // Filter items with non-zero conceptual similarity and rank descending
      list = list.filter((r) => r.similarityScore > 0.05);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (r) =>
          r.promptContent.toLowerCase().includes(q) ||
          (r.result && r.result.toLowerCase().includes(q)) ||
          (r.templateName && r.templateName.toLowerCase().includes(q)) ||
          (r.personaName && r.personaName.toLowerCase().includes(q))
      );
    }

    if (selectedPersonaFilter !== 'ALL') {
      list = list.filter((r) => r.personaId === selectedPersonaFilter);
    }

    list.sort((a, b) => {
      if (sortOrder === 'similarity' && isSemanticMode && referenceEmbedding) {
        return b.similarityScore - a.similarityScore;
      }
      if (sortOrder === 'oldest') {
        return a.timestamp - b.timestamp;
      }
      return b.timestamp - a.timestamp;
    });

    return list;
  }, [historyWithEmbeddings, referenceEmbedding, isSemanticMode, searchQuery, selectedPersonaFilter, sortOrder]);

  const selectedRecord =
    history.find((r) => r.id === selectedRecordId) || filteredHistory[0];

  const handleRerun = (record: GenerationRecord) => {
    if (onLoadPrompt) {
      onLoadPrompt(record.promptContent);
    }
    const newRecord: GenerationRecord = {
      id: `rec_${Date.now()}`,
      templateId: record.templateId,
      templateName: record.templateName ? `${record.templateName} (Rerun)` : 'Rerun Prompt',
      promptContent: record.promptContent,
      variables: { ...(record.variables || {}) },
      result: record.result,
      aiResponse: record.aiResponse || record.result,
      personaId: record.personaId,
      personaName: record.personaName,
      timestamp: Date.now(),
      rating: 5,
      riskScore: record.riskScore || 95
    };
    addHistoryRecord(newRecord);
    setSelectedRecordId(newRecord.id);
    addToast(`Re-executed prompt into active editor and created new run record.`, 'success');
  };

  // Render D3 Heatmap if enabled
  useEffect(() => {
    if (!showHeatmap || !d3Container.current || history.length === 0) return;

    d3.select(d3Container.current).selectAll('*').remove();

    const hours = d3.range(24);
    const personaIds = Array.from(new Set(history.map((h) => h.personaId).filter(Boolean))) as string[];

    if (personaIds.length === 0) return;

    const data: { persona: string; hour: number; value: number }[] = [];
    personaIds.forEach((pid) => {
      hours.forEach((h) => {
        const count = history.filter((rec) => {
          const d = new Date(rec.timestamp);
          return rec.personaId === pid && d.getHours() === h;
        }).length;
        data.push({ persona: pid, hour: h, value: count });
      });
    });

    const margin = { top: 20, right: 20, bottom: 30, left: 100 };
    const width = 600 - margin.left - margin.right;
    const height = personaIds.length * 30;

    const svg = d3
      .select(d3Container.current)
      .append('svg')
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scaleBand().range([0, width]).domain(hours.map(String)).padding(0.05);
    const y = d3.scaleBand().range([height, 0]).domain(personaIds).padding(0.05);

    const maxVal = d3.max(data, (d) => d.value) || 1;
    const color = d3.scaleSequential(d3.interpolatePurples).domain([0, maxVal]);

    svg
      .append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(x).tickFormat((d) => `${d}h`))
      .selectAll('text')
      .attr('fill', '#94a3b8')
      .attr('font-size', '10px');

    svg
      .append('g')
      .call(
        d3.axisLeft(y).tickFormat((id) => {
          const p = personas.find((x) => x.id === id);
          return p ? p.name.slice(0, 12) : id.slice(0, 8);
        })
      )
      .selectAll('text')
      .attr('fill', '#94a3b8')
      .attr('font-size', '10px');

    svg
      .selectAll('rect')
      .data(data)
      .enter()
      .append('rect')
      .attr('x', (d) => x(String(d.hour)) || 0)
      .attr('y', (d) => y(d.persona) || 0)
      .attr('width', x.bandwidth())
      .attr('height', y.bandwidth())
      .style('fill', (d) => (d.value > 0 ? color(d.value) : '#1e293b'))
      .style('rx', 2)
      .style('ry', 2)
      .append('title')
      .text((d) => `Hour ${d.hour}: ${d.value} interactions`);
  }, [history, personas, showHeatmap]);

  const handleCopy = (text: string, field: 'prompt' | 'response') => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    addToast(`${field === 'prompt' ? 'Prompt' : 'AI Response'} copied to clipboard.`, 'success');
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleExportSingle = (record: GenerationRecord) => {
    const json = JSON.stringify(record, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interaction_${record.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Interaction exported as JSON.', 'info');
  };

  const handleMatchWithCurrentDraft = () => {
    if (!currentDraft.trim()) {
      addToast('Current draft is empty. Enter or load prompt text to perform semantic vector match.', 'warning');
      return;
    }
    setIsSemanticMode(true);
    setSearchQuery('');
    setSortOrder('similarity');
    addToast('Semantic Vector Search enabled: Surfacing prompts conceptually similar to active draft.', 'success');
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 overflow-hidden font-sans">
      {/* Top Header */}
      <div className="p-4 bg-slate-950 border-b border-slate-800 shrink-0 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-fuchsia-400" />
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <span>Interaction &amp; Prompt History</span>
              {isSemanticMode && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-fuchsia-950 text-fuchsia-300 border border-fuchsia-700 font-normal">
                  Vector Cosine Embedding Active
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-400">
              Chronological log with vector embedding semantic search to surface previous prompts conceptually similar to your current draft.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {currentDraft && (
            <button
              type="button"
              onClick={handleMatchWithCurrentDraft}
              className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 bg-fuchsia-950/80 hover:bg-fuchsia-900 text-fuchsia-300 border border-fuchsia-700 transition-colors shadow-sm"
              title="Calculate vector cosine similarity against active draft"
            >
              <Cpu className="w-3.5 h-3.5 text-fuchsia-400" />
              <span>Similar to Current Draft</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-colors ${
              showHeatmap
                ? 'bg-fuchsia-600/30 text-fuchsia-300 border-fuchsia-500'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span>Telemetry Heatmap</span>
          </button>
        </div>
      </div>

      {/* Heatmap Accordion */}
      {showHeatmap && (
        <div className="p-4 bg-slate-950/80 border-b border-slate-800 shrink-0 flex flex-col items-center justify-center">
          <div className="text-xs font-bold text-slate-400 mb-2">Persona Engagement Heatmap (Hour of Day)</div>
          {history.length > 0 ? (
            <div ref={d3Container} className="overflow-x-auto min-w-[500px]" />
          ) : (
            <div className="text-xs text-slate-500">No telemetry recorded yet.</div>
          )}
        </div>
      )}

      {/* Search & Order Toolbar */}
      <div className="p-3 bg-slate-900 border-b border-slate-800 shrink-0 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2 flex-1 max-w-lg">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isSemanticMode
                  ? 'Enter semantic concepts (e.g. risk hedge, negative constraints, clinical PHI)...'
                  : 'Search prompt text, AI responses, personas...'
              }
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 outline-none focus:border-fuchsia-500 transition-colors font-mono"
            />
          </div>

          {/* Mode Switcher */}
          <button
            type="button"
            onClick={() => setIsSemanticMode(!isSemanticMode)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1 transition-colors border ${
              isSemanticMode
                ? 'bg-fuchsia-600 text-white border-fuchsia-500 shadow'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
            title="Toggle between exact text and vector semantic embedding search"
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>{isSemanticMode ? 'Vector Search ON' : 'Exact Search'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Persona Filter */}
          <div className="relative">
            <select
              value={selectedPersonaFilter}
              onChange={(e) => setSelectedPersonaFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-950 border border-slate-800 text-slate-300 rounded-lg text-xs font-mono font-semibold focus:border-cyan-500 outline-none"
            >
              <option value="ALL">All Personas ({personas.length})</option>
              {personas.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() =>
              setSortOrder(
                sortOrder === 'newest'
                  ? 'oldest'
                  : sortOrder === 'oldest'
                  ? 'similarity'
                  : 'newest'
              )
            }
            className="px-3 py-1.5 bg-slate-950 border border-slate-800 text-slate-300 hover:text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors font-mono"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <span>
              {sortOrder === 'newest'
                ? 'Newest'
                : sortOrder === 'oldest'
                ? 'Oldest'
                : 'Highest Similarity'}
            </span>
          </button>
          <span className="text-xs text-slate-500 font-mono">
            Showing <strong className="text-slate-300">{filteredHistory.length}</strong> of {history.length}
          </span>
        </div>
      </div>

      {/* Main Content Area: Split List & Detail Inspector */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left: Scrollable Interaction List */}
        <div className="w-full md:w-5/12 border-r border-slate-800 overflow-y-auto divide-y divide-slate-800/80">
          {filteredHistory.length === 0 ? (
            <div className="text-center text-slate-500 text-xs py-12 px-4 flex flex-col items-center">
              <History className="w-8 h-8 mx-auto mb-2 opacity-40 text-slate-600" />
              <span>
                {history.length === 0
                  ? 'No prompts recorded yet. Execute any prompt to begin tracking interaction history.'
                  : isSemanticMode
                  ? 'No historical prompts met the semantic cosine similarity threshold. Try adjusting concepts.'
                  : 'No interactions match your search filter.'}
              </span>
            </div>
          ) : (
            filteredHistory.map((record) => {
              const isSelected = selectedRecord?.id === record.id;
              const dateObj = new Date(record.timestamp);
              const simPercent = Math.round((record.similarityScore || 0) * 100);

              return (
                <div
                  key={record.id}
                  onClick={() => setSelectedRecordId(record.id)}
                  className={`p-3 cursor-pointer transition-colors flex flex-col gap-1.5 ${
                    isSelected
                      ? 'bg-fuchsia-950/20 border-l-4 border-l-fuchsia-500'
                      : 'hover:bg-slate-950/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                      <span className="text-[10px] font-bold text-slate-400 uppercase bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800 flex items-center gap-1">
                        <Target className="w-3 h-3 text-fuchsia-400" /> {record.personaName || 'Default AI'}
                      </span>
                      {record.templateName && (
                        <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950/50 px-1.5 py-0.5 rounded border border-cyan-800/60 truncate max-w-[140px]">
                          {record.templateName}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {isSemanticMode && simPercent > 0 && (
                        <span
                          className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded border flex items-center gap-1 ${
                            simPercent >= 75
                              ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                              : simPercent >= 50
                              ? 'bg-cyan-950 text-cyan-300 border-cyan-700'
                              : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}
                        >
                          <Zap className="w-2.5 h-2.5 text-yellow-400" />
                          <span>{simPercent}% Match</span>
                        </span>
                      )}

                      <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-200 line-clamp-2 font-mono">{record.promptContent}</p>

                  {/* Shared Conceptual Tags in Semantic Mode */}
                  {isSemanticMode && record.sharedKeywords && record.sharedKeywords.length > 0 && (
                    <div className="flex items-center gap-1 flex-wrap mt-0.5">
                      <span className="text-[9px] text-slate-500 font-mono">Shared concepts:</span>
                      {record.sharedKeywords.map((tag) => (
                        <span
                          key={tag}
                          className="text-[9px] font-mono px-1 py-0.2 rounded bg-slate-900 border border-slate-800 text-fuchsia-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Right: Selected Detail Inspector */}
        <div className="flex-1 flex flex-col overflow-hidden bg-slate-950/40">
          {selectedRecord ? (
            <div className="flex-1 flex flex-col p-4 overflow-y-auto space-y-4">
              {/* Header Details */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
                    Record ID: <span className="text-slate-200">{selectedRecord.id}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                    Executed on {new Date(selectedRecord.timestamp).toLocaleString()}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleRerun(selectedRecord)}
                    className="px-2.5 py-1 bg-gradient-to-r from-emerald-950 to-cyan-950 hover:from-emerald-900 hover:to-cyan-900 text-emerald-300 border border-emerald-700/80 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all shadow-sm"
                    title="Re-run this prompt and record a new execution record"
                  >
                    <Play className="w-3 h-3 text-emerald-400 fill-emerald-400/40" /> Re-run Prompt
                  </button>

                  {onLoadPrompt && (
                    <button
                      type="button"
                      onClick={() => onLoadPrompt(selectedRecord.promptContent)}
                      className="px-2.5 py-1 bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-800 rounded-lg text-xs font-mono font-bold flex items-center gap-1 transition-colors"
                    >
                      <ArrowRight className="w-3 h-3" /> Load in Editor
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleExportSingle(selectedRecord)}
                    className="p-1.5 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white border border-slate-800 rounded-lg text-xs transition-colors"
                    title="Export JSON"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Prompt Text Box */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col gap-2 shadow">
                <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-300">
                  <span className="flex items-center gap-1 text-slate-200">
                    <FileText className="w-3.5 h-3.5 text-cyan-400" /> Evaluated Prompt Text
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedRecord.promptContent, 'prompt')}
                    className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1"
                  >
                    {copiedField === 'prompt' ? (
                      <Check className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedField === 'prompt' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg text-xs font-mono text-slate-200 whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
                  {selectedRecord.promptContent}
                </div>
              </div>

              {/* AI Response Output */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col gap-2 shadow">
                <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-300">
                  <span className="flex items-center gap-1 text-slate-200">
                    <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" /> Generated AI Output
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedRecord.result, 'response')}
                    className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1"
                  >
                    {copiedField === 'response' ? (
                      <Check className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedField === 'response' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg text-xs font-mono text-slate-300 whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto">
                  {selectedRecord.result || <span className="text-slate-600 italic">No output recorded.</span>}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-500 text-xs italic">
              Select an interaction on the left to inspect prompt details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
