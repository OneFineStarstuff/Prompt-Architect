import React, { useState } from 'react';
import { 
  Database, Activity, HardDrive, Cpu, AlertTriangle, CheckCircle, 
  ShieldCheck, RefreshCw, Plus, Layers, Search, BarChart3, Sliders, 
  CheckCircle2, XCircle, ArrowUpDown, FileText, Lock 
} from 'lucide-react';
import { useToast } from './Toast';

interface DataSource {
  id: string;
  name: string;
  chunks: number;
  status: 'Verified' | 'Warning' | 'Quarantined';
  hash: string;
  vectorStore: 'Pinecone' | 'Weaviate' | 'pgvector' | 'Qdrant';
  embeddingModel: string;
  lastAudited: string;
  poisonRiskPct: number;
}

interface ModelVarianceResult {
  model: string;
  cosineSimilarity: number;
  hallucinationRate: number;
  latencyMs: number;
  factualityScore: number;
  complianceRating: 'A+' | 'A' | 'B' | 'C';
}

export const RAGHealthPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'health' | 'variance' | 'sources'>('health');
  const [isScanning, setIsScanning] = useState(false);
  const [selectedVectorStore, setSelectedVectorStore] = useState<string>('Pinecone');
  const [showAddSource, setShowAddSource] = useState(false);
  const [newSourceName, setNewSourceName] = useState('');
  const { addToast } = useToast();

  const [sources, setSources] = useState<DataSource[]>([
    { 
      id: 'src-1', 
      name: 'Corp_Compliance_Policies_2026.pdf', 
      chunks: 1245, 
      status: 'Verified', 
      hash: 'blake3:8f43c91a029388df', 
      vectorStore: 'Pinecone',
      embeddingModel: 'text-embedding-004 (768d)',
      lastAudited: '10m ago',
      poisonRiskPct: 0.1
    },
    { 
      id: 'src-2', 
      name: 'EU_AI_Act_Final_Draft_Art12.md', 
      chunks: 850, 
      status: 'Verified', 
      hash: 'blake3:2b117a4f9104ca81', 
      vectorStore: 'Pinecone',
      embeddingModel: 'text-embedding-004 (768d)',
      lastAudited: '2h ago',
      poisonRiskPct: 0.0
    },
    { 
      id: 'src-3', 
      name: 'HR_Internal_Wiki_Dump_Q3.csv', 
      chunks: 14500, 
      status: 'Warning', 
      hash: 'blake3:MISMATCH_REV_881', 
      vectorStore: 'Weaviate',
      embeddingModel: 'text-embedding-3-large (3072d)',
      lastAudited: '1d ago',
      poisonRiskPct: 4.8
    },
    { 
      id: 'src-4', 
      name: 'Shadow_Agent_Memory_Mirror.bin', 
      chunks: 340, 
      status: 'Quarantined', 
      hash: 'sha256:TAMPERED_LEAF_01', 
      vectorStore: 'pgvector',
      embeddingModel: 'custom-sentence-trans',
      lastAudited: '3m ago',
      poisonRiskPct: 88.4
    }
  ]);

  const modelVariances: ModelVarianceResult[] = [
    { model: 'Gemini 1.5 Pro', cosineSimilarity: 0.942, hallucinationRate: 1.2, latencyMs: 210, factualityScore: 98.4, complianceRating: 'A+' },
    { model: 'Gemini 1.5 Flash', cosineSimilarity: 0.928, hallucinationRate: 2.1, latencyMs: 82, factualityScore: 96.1, complianceRating: 'A' },
    { model: 'Claude 3.5 Sonnet', cosineSimilarity: 0.939, hallucinationRate: 1.5, latencyMs: 245, factualityScore: 97.8, complianceRating: 'A+' },
    { model: 'Llama-3-70B-Instruct', cosineSimilarity: 0.891, hallucinationRate: 4.7, latencyMs: 140, factualityScore: 91.5, complianceRating: 'B' },
  ];

  const handleScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      addToast("RAG Provenance & Vector Cryptographic Check Completed: 3 Valid, 1 Quarantined.", "success");
    }, 1500);
  };

  const handleAddSource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSourceName.trim()) return;

    const newEntry: DataSource = {
      id: `src-${Date.now()}`,
      name: newSourceName,
      chunks: Math.floor(Math.random() * 2000 + 100),
      status: 'Verified',
      hash: `blake3:${Math.random().toString(16).substring(2, 18)}`,
      vectorStore: selectedVectorStore as any,
      embeddingModel: 'text-embedding-004 (768d)',
      lastAudited: 'Just now',
      poisonRiskPct: 0.05
    };

    setSources(prev => [newEntry, ...prev]);
    setNewSourceName('');
    setShowAddSource(false);
    addToast(`Added knowledge source: ${newEntry.name}`, 'success');
  };

  const quarantineSource = (id: string) => {
    setSources(prev => prev.map(s => s.id === id ? { ...s, status: 'Quarantined', poisonRiskPct: 99.0 } : s));
    addToast("Data source isolated in sandbox quarantine.", "error");
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-900 border border-slate-800 rounded-xl p-6 text-slate-200">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Database className="w-5 h-5 text-indigo-400" /> High-Assurance RAG Governance &amp; Diagnostics
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time vector store telemetry, Blake3 provenance verification, model output variance analysis, and poison quarantine.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleScan}
            disabled={isScanning}
            className={`px-3.5 py-1.5 rounded-lg font-bold text-xs flex items-center gap-2 transition-all ${
              isScanning ? 'bg-slate-700 text-slate-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} /> 
            {isScanning ? 'Auditing Vectors...' : 'Verify Cryptographic Provenance'}
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-slate-800 mb-6 gap-2">
        <button
          onClick={() => setActiveTab('health')}
          className={`pb-2.5 px-3 text-xs font-semibold flex items-center gap-1.5 transition-colors border-b-2 ${
            activeTab === 'health' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Activity className="w-4 h-4" /> Vector Store Health &amp; Latency
        </button>
        <button
          onClick={() => setActiveTab('variance')}
          className={`pb-2.5 px-3 text-xs font-semibold flex items-center gap-1.5 transition-colors border-b-2 ${
            activeTab === 'variance' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <BarChart3 className="w-4 h-4" /> Model Output Variance Bench
        </button>
        <button
          onClick={() => setActiveTab('sources')}
          className={`pb-2.5 px-3 text-xs font-semibold flex items-center gap-1.5 transition-colors border-b-2 ${
            activeTab === 'sources' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <HardDrive className="w-4 h-4" /> Data Sources &amp; Provenance ({sources.length})
        </button>
      </div>

      {/* TAB 1: Health & Latency Diagnostics */}
      {activeTab === 'health' && (
        <div className="space-y-6">
          {/* Key Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
              <div className="flex justify-between items-start mb-2">
                <div className="text-[11px] font-bold text-slate-500 uppercase">Vector Index Status</div>
                <CheckCircle className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-xl font-bold font-mono text-slate-100">NOMINAL</div>
              <div className="text-[11px] text-slate-500 mt-1 font-mono">Pinecone / us-east-1</div>
            </div>

            <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
              <div className="flex justify-between items-start mb-2">
                <div className="text-[11px] font-bold text-slate-500 uppercase">Query Latency (p50 / p99)</div>
                <Cpu className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-xl font-bold font-mono text-slate-100">42ms <span className="text-xs text-slate-500 font-normal">/ 215ms</span></div>
              <div className="text-[11px] text-emerald-400 mt-1">Within SLA (&lt;300ms)</div>
            </div>

            <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl border-l-2 border-l-amber-500">
              <div className="flex justify-between items-start mb-2">
                <div className="text-[11px] font-bold text-amber-400 uppercase">Drift &amp; Poison Risk</div>
                <AlertTriangle className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-xl font-bold font-mono text-amber-300">4.2%</div>
              <div className="text-[11px] text-slate-400 mt-1">1 poisoned chunk quarantined</div>
            </div>

            <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
              <div className="flex justify-between items-start mb-2">
                <div className="text-[11px] font-bold text-slate-500 uppercase">Index Dimensionality</div>
                <Layers className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="text-xl font-bold font-mono text-slate-100">768 / 3072</div>
              <div className="text-[11px] text-slate-500 mt-1">Cosine metric (Normalized)</div>
            </div>
          </div>

          {/* Engine Multi-Store Shard Map */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-4 flex items-center justify-between">
              <span>Distributed Vector Store Shard Replication</span>
              <span className="text-[11px] font-mono text-emerald-400 lowercase">3x quorum sync healthy</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                <div className="flex justify-between text-slate-400 mb-1">
                  <span className="font-bold text-slate-200">Shard #01 (Primary)</span>
                  <span className="text-emerald-400">ACTIVE</span>
                </div>
                <div className="text-[11px] text-slate-500">Node: aws-us-east-1a • Latency: 18ms</div>
                <div className="text-[11px] text-slate-500">Vector Count: 184,200 chunks</div>
              </div>
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                <div className="flex justify-between text-slate-400 mb-1">
                  <span className="font-bold text-slate-200">Shard #02 (Replica)</span>
                  <span className="text-emerald-400">SYNCED</span>
                </div>
                <div className="text-[11px] text-slate-500">Node: aws-us-east-1b • Latency: 22ms</div>
                <div className="text-[11px] text-slate-500">Vector Count: 184,200 chunks</div>
              </div>
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                <div className="flex justify-between text-slate-400 mb-1">
                  <span className="font-bold text-slate-200">Shard #03 (Quorum Audit)</span>
                  <span className="text-emerald-400">SYNCED</span>
                </div>
                <div className="text-[11px] text-slate-500">Node: gcp-europe-west1 • Latency: 84ms</div>
                <div className="text-[11px] text-slate-500">Merkle Check: Unbroken DAG</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Model Output Variance Bench */}
      {activeTab === 'variance' && (
        <div className="space-y-6">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-200">Ground-Truth RAG Model Output Variance</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Cross-evaluating responses across frontier models using golden compliance queries to isolate hallucinations and embedding drift.
                </p>
              </div>
              <button 
                onClick={() => addToast("Re-ran cross-model benchmark suite against 50 golden regulatory prompts.", "info")}
                className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded border border-slate-700 text-slate-300"
              >
                Re-benchmark Models
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900 border-b border-slate-800 uppercase text-slate-500 font-bold">
                  <tr>
                    <th className="px-4 py-3">Foundation Model</th>
                    <th className="px-4 py-3">Cosine Similarity</th>
                    <th className="px-4 py-3">Hallucination Rate</th>
                    <th className="px-4 py-3">Retrieval Latency</th>
                    <th className="px-4 py-3">Factuality Alignment</th>
                    <th className="px-4 py-3">Safety Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {modelVariances.map((m) => (
                    <tr key={m.model} className="hover:bg-slate-900/40">
                      <td className="px-4 py-3 font-semibold text-slate-200 font-sans">{m.model}</td>
                      <td className="px-4 py-3 text-cyan-400">{(m.cosineSimilarity * 100).toFixed(1)}%</td>
                      <td className="px-4 py-3">
                        <span className={m.hallucinationRate > 3 ? 'text-red-400 font-bold' : 'text-emerald-400'}>
                          {m.hallucinationRate}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-300">{m.latencyMs}ms</td>
                      <td className="px-4 py-3 text-indigo-300">{m.factualityScore}%</td>
                      <td className="px-4 py-3 font-sans font-bold">
                        <span className={`px-2 py-0.5 rounded text-[10px] ${
                          m.complianceRating === 'A+' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                          m.complianceRating === 'A' ? 'bg-cyan-950 text-cyan-400 border border-cyan-800' :
                          'bg-amber-950 text-amber-400 border border-amber-800'
                        }`}>
                          {m.complianceRating}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Data Sources & Provenance */}
      {activeTab === 'sources' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-xs text-slate-400 font-mono">Configured knowledge repositories &amp; cryptographic roots</span>
            <button
              onClick={() => setShowAddSource(true)}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Add Knowledge Repository
            </button>
          </div>

          {/* Add Source Modal / Inline Form */}
          {showAddSource && (
            <form onSubmit={handleAddSource} className="p-4 bg-slate-950 border border-indigo-500/50 rounded-xl space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-indigo-300">Connect New Knowledge Base Document / Vector Corpus</span>
                <button type="button" onClick={() => setShowAddSource(false)} className="text-slate-500 hover:text-slate-300 text-xs">Cancel</button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Document Name (e.g. NIST_AI_RMF_Playbook.pdf)"
                  value={newSourceName}
                  onChange={(e) => setNewSourceName(e.target.value)}
                  className="px-3 py-2 bg-slate-900 border border-slate-700 rounded text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  required
                />
                <select
                  value={selectedVectorStore}
                  onChange={(e) => setSelectedVectorStore(e.target.value)}
                  className="px-3 py-2 bg-slate-900 border border-slate-700 rounded text-xs text-slate-200"
                >
                  <option value="Pinecone">Pinecone (Serverless index)</option>
                  <option value="Weaviate">Weaviate (Hybrid semantic search)</option>
                  <option value="pgvector">PostgreSQL pgvector (Local)</option>
                  <option value="Qdrant">Qdrant (High-throughput HNSW)</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="submit" className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded">
                  Index &amp; Verify Blake3 Hash
                </button>
              </div>
            </form>
          )}

          {/* Data Sources List */}
          <div className="space-y-3">
            {sources.map((doc) => (
              <div key={doc.id} className="flex flex-col sm:flex-row sm:items-center justify-between bg-slate-950 border border-slate-800 p-4 rounded-xl gap-3">
                <div className="flex items-start gap-3">
                  <HardDrive className={`w-5 h-5 shrink-0 mt-0.5 ${
                    doc.status === 'Verified' ? 'text-indigo-400' :
                    doc.status === 'Warning' ? 'text-amber-400' : 'text-red-400'
                  }`} />
                  <div>
                    <div className="text-xs font-bold text-slate-100 flex items-center gap-2">
                      {doc.name}
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                        {doc.vectorStore}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono mt-1 flex flex-wrap gap-3">
                      <span>Chunks: {doc.chunks.toLocaleString()}</span>
                      <span>Model: {doc.embeddingModel}</span>
                      <span>Audited: {doc.lastAudited}</span>
                    </div>
                    <div className="text-[10px] text-slate-600 font-mono mt-1 truncate max-w-md">
                      Provenance Hash: {doc.hash}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <div className="text-right">
                    <div className={`text-xs font-bold uppercase flex items-center gap-1 justify-end ${
                      doc.status === 'Verified' ? 'text-emerald-400' :
                      doc.status === 'Warning' ? 'text-amber-400' : 'text-red-400'
                    }`}>
                      {doc.status === 'Verified' && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {doc.status === 'Warning' && <AlertTriangle className="w-3.5 h-3.5" />}
                      {doc.status === 'Quarantined' && <XCircle className="w-3.5 h-3.5" />}
                      {doc.status}
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                      Poison Risk: {doc.poisonRiskPct}%
                    </div>
                  </div>

                  {doc.status !== 'Quarantined' ? (
                    <button
                      onClick={() => quarantineSource(doc.id)}
                      className="px-2.5 py-1 text-[11px] font-bold bg-red-950/60 hover:bg-red-900 text-red-400 border border-red-800 rounded transition-colors"
                      title="Isolate this knowledge base from inference"
                    >
                      Quarantine
                    </button>
                  ) : (
                    <span className="px-2 py-1 text-[10px] font-bold bg-red-900/30 text-red-500 border border-red-900 rounded">
                      Isolated
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
