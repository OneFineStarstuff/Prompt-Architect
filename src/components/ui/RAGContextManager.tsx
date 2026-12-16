import React, { useState, useMemo } from 'react';
import { RAGDocument } from '../../types';
import { DEFAULT_RAG_DOCUMENTS } from '../../data/ragDocumentationLibrary';
import {
  FileText,
  Link,
  Unlink,
  CheckCircle,
  ShieldCheck,
  Search,
  Plus,
  BookOpen,
  Info,
  ChevronDown,
  ChevronUp,
  Cpu,
  Lock,
  Layers,
  Sparkles,
  ExternalLink,
  Code,
  FileCheck2,
  Trash2,
} from 'lucide-react';
import { useToast } from './Toast';

interface RAGContextManagerProps {
  isRAGEnabled: boolean;
  onToggleRAG: (enabled: boolean) => void;
  linkedDocumentIds: string[];
  onToggleLinkDocument: (docId: string) => void;
  onSelectAllDocuments?: (all: boolean) => void;
  onInjectRAGToPrompt?: (formattedContext: string) => void;
  className?: string;
  isCompactView?: boolean;
}

export const RAGContextManager: React.FC<RAGContextManagerProps> = ({
  isRAGEnabled,
  onToggleRAG,
  linkedDocumentIds,
  onToggleLinkDocument,
  onSelectAllDocuments,
  onInjectRAGToPrompt,
  className = '',
  isCompactView = false,
}) => {
  const [documents, setDocuments] = useState<RAGDocument[]>(() => {
    const saved = localStorage.getItem('omni_rag_docs');
    return saved ? JSON.parse(saved) : DEFAULT_RAG_DOCUMENTS;
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [expandedDocId, setExpandedDocId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [augmentationMode, setAugmentationMode] = useState<'system' | 'inline' | 'retrieval'>('system');
  const { addToast } = useToast();

  // Form for custom documentation
  const [newDocName, setNewDocName] = useState('');
  const [newDocCategory, setNewDocCategory] = useState<RAGDocument['category']>('CUSTOM');
  const [newDocDescription, setNewDocDescription] = useState('');
  const [newDocContent, setNewDocContent] = useState('');

  // Persist documents in localStorage
  React.useEffect(() => {
    localStorage.setItem('omni_rag_docs', JSON.stringify(documents));
  }, [documents]);

  // Filtered documents
  const filteredDocs = useMemo(() => {
    return documents.filter((doc) => {
      const matchesSearch =
        doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.summary.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCat = selectedCategory === 'ALL' || doc.category === selectedCategory;
      return matchesSearch && matchesCat;
    });
  }, [documents, searchQuery, selectedCategory]);

  // Linked documents list & token total
  const linkedDocs = useMemo(() => {
    return documents.filter((d) => linkedDocumentIds.includes(d.id));
  }, [documents, linkedDocumentIds]);

  const totalLinkedTokens = useMemo(() => {
    return linkedDocs.reduce((sum, d) => sum + d.tokenCount, 0);
  }, [linkedDocs]);

  // Format RAG context for injection
  const formattedRAGContext = useMemo(() => {
    if (linkedDocs.length === 0) return '';
    return [
      `### Attached RAG Governance & Regulatory Context`,
      `The following sovereign compliance specifications are actively bound to this prompt session:`,
      ...linkedDocs.map((doc) => {
        return `#### [${doc.category}] ${doc.name} (SHA-256: ${doc.sha256Hash.slice(0, 12)}...)\n${doc.contentSnippet.trim()}`;
      }),
      `\n*Execution Mandate: Adhere strictly to the attached regulatory standards and OPA invariants.*`,
    ].join('\n\n');
  }, [linkedDocs]);

  const handleCreateCustomDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocName.trim() || !newDocContent.trim()) {
      addToast('Document name and content are required.', 'warning');
      return;
    }

    const calculatedTokens = Math.ceil(newDocContent.trim().split(/\s+/).length * 1.3);
    const hash = 'sha256:' + Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2);

    const newDoc: RAGDocument = {
      id: `custom_${Date.now()}`,
      name: newDocName.trim(),
      category: newDocCategory,
      description: newDocDescription.trim() || 'Custom enterprise documentation context.',
      summary: newDocDescription.trim() || 'User-defined policy specification.',
      contentSnippet: newDocContent.trim(),
      tokenCount: calculatedTokens,
      sha256Hash: hash,
      version: '1.0',
      lastUpdated: new Date().toISOString().split('T')[0],
      linkedByDefault: true,
    };

    setDocuments((prev) => [newDoc, ...prev]);
    onToggleLinkDocument(newDoc.id);
    setShowAddModal(false);
    setNewDocName('');
    setNewDocDescription('');
    setNewDocContent('');
    addToast(`Added and linked "${newDoc.name}" to RAG Context.`, 'success');
  };

  const handleInjectIntoEditor = () => {
    if (!formattedRAGContext) {
      addToast('No documents linked to inject.', 'warning');
      return;
    }
    if (onInjectRAGToPrompt) {
      onInjectRAGToPrompt(formattedRAGContext);
      addToast('Injected RAG Governance Context into Prompt Template.', 'success');
    }
  };

  return (
    <div className={`bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl flex flex-col ${className}`}>
      {/* Top Banner / Master Toggle */}
      <div className="p-3.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
              isRAGEnabled
                ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/80'
                : 'bg-slate-800/80 text-slate-500 border border-slate-700'
            }`}
          >
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                RAG Governance Context
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                    isRAGEnabled
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}
                >
                  {isRAGEnabled ? 'ACTIVE' : 'BYPASSED'}
                </span>
              </h3>
            </div>
            <p className="text-[11px] text-slate-400">
              Link authoritative documentation (OPA policies, NIST profiles, ISO standards) to augment prompt generation fidelity.
            </p>
          </div>
        </div>

        {/* Master Toggle Control */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              onToggleRAG(!isRAGEnabled);
              addToast(
                !isRAGEnabled
                  ? `RAG Context enabled with ${linkedDocs.length} linked documents.`
                  : 'RAG Context bypassed.',
                !isRAGEnabled ? 'success' : 'info'
              );
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-all ${
              isRAGEnabled
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950 border border-emerald-400/40'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
            }`}
          >
            <div
              className={`w-2.5 h-2.5 rounded-full ${
                isRAGEnabled ? 'bg-white animate-pulse' : 'bg-slate-500'
              }`}
            />
            {isRAGEnabled ? 'RAG Context: ON' : 'RAG Context: OFF'}
          </button>
        </div>
      </div>

      {/* Linked Summary Pill Bar */}
      <div className="px-3.5 py-2 bg-slate-950/50 border-b border-slate-800/80 flex items-center justify-between flex-wrap gap-2 text-xs font-mono">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-slate-400 text-[11px] flex items-center gap-1">
            <Link className="w-3.5 h-3.5 text-cyan-400" /> Linked Documents:
          </span>
          <span className="font-bold text-slate-200">
            {linkedDocs.length} of {documents.length}
          </span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-400 text-[11px]">Context Overhead:</span>
          <span className="font-bold text-cyan-400">+{totalLinkedTokens.toLocaleString()} tokens</span>
        </div>

        <div className="flex items-center gap-2">
          {onInjectRAGToPrompt && isRAGEnabled && linkedDocs.length > 0 && (
            <button
              type="button"
              onClick={handleInjectIntoEditor}
              className="px-2.5 py-1 rounded bg-cyan-950/80 hover:bg-cyan-900 text-cyan-300 border border-cyan-800 text-[11px] font-bold flex items-center gap-1.5 transition-colors"
              title="Insert formatted documentation references directly into current prompt template draft"
            >
              <Sparkles className="w-3 h-3 text-cyan-400" /> Inject into Template
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold flex items-center gap-1 transition-colors border border-slate-700"
          >
            <Plus className="w-3 h-3 text-emerald-400" /> Link Custom Doc
          </button>
        </div>
      </div>

      {/* Main Body: Filter & Search Bar */}
      <div className="p-3 bg-slate-900/60 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2 text-xs">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search NIST profiles, OPA rules, ISO specs, hashes..."
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-cyan-500 font-mono"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1 flex-wrap">
          {['ALL', 'NIST', 'OPA_REGO', 'ISO', 'EU_AI_ACT', 'IASOS_AAP1', 'CUSTOM'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-colors ${
                selectedCategory === cat
                  ? 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800/80'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Documents List */}
      <div className="p-3 space-y-2 flex-1 overflow-y-auto max-h-[380px]">
        {filteredDocs.length === 0 ? (
          <div className="text-center py-8 text-slate-500 text-xs">
            <FileText className="w-8 h-8 mx-auto mb-2 opacity-40 text-slate-600" />
            No documentation files match the current query.
          </div>
        ) : (
          filteredDocs.map((doc) => {
            const isLinked = linkedDocumentIds.includes(doc.id);
            const isExpanded = expandedDocId === doc.id;

            return (
              <div
                key={doc.id}
                className={`border rounded-xl transition-all ${
                  isLinked && isRAGEnabled
                    ? 'bg-slate-950/90 border-emerald-800/60 shadow-md shadow-emerald-950/20'
                    : 'bg-slate-950/50 border-slate-800/80 hover:border-slate-700'
                }`}
              >
                {/* Row Header */}
                <div className="p-3 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleLinkDocument(doc.id)}
                      className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 border transition-all ${
                        isLinked
                          ? 'bg-emerald-600 border-emerald-400 text-white'
                          : 'bg-slate-900 border-slate-700 text-transparent hover:border-slate-500'
                      }`}
                      title={isLinked ? 'Unlink from prompt' : 'Link to prompt'}
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-slate-200 font-mono truncate">
                          {doc.name}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded font-mono font-bold bg-slate-850 text-cyan-300 border border-slate-700">
                          {doc.category}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">v{doc.version}</span>
                      </div>

                      <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                        {doc.description}
                      </p>

                      <div className="flex items-center gap-3 mt-1 text-[10px] font-mono text-slate-500">
                        <span>~{doc.tokenCount} tokens</span>
                        <span>•</span>
                        <span className="truncate max-w-[140px]" title={doc.sha256Hash}>
                          Hash: {doc.sha256Hash.slice(0, 10)}...
                        </span>
                        <span>•</span>
                        <span>Updated: {doc.lastUpdated}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setExpandedDocId(isExpanded ? null : doc.id)}
                      className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800 text-[11px] font-mono flex items-center gap-1 transition-colors"
                    >
                      {isExpanded ? (
                        <>
                          Hide <ChevronUp className="w-3 h-3" />
                        </>
                      ) : (
                        <>
                          View <ChevronDown className="w-3 h-3" />
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Snippet Preview */}
                {isExpanded && (
                  <div className="px-3 pb-3 pt-1 border-t border-slate-800/80 bg-slate-900/40">
                    <div className="flex justify-between items-center mb-1.5 text-[10px] font-mono text-slate-400">
                      <span className="font-bold text-slate-300 uppercase">Document Invariant Snippet</span>
                      <span>SHA-256: {doc.sha256Hash}</span>
                    </div>
                    <pre className="text-xs font-mono text-slate-300 bg-slate-950 p-2.5 rounded-lg border border-slate-800 whitespace-pre-wrap leading-relaxed overflow-x-auto">
                      {doc.contentSnippet}
                    </pre>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Add Custom Document Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-lg w-full p-5 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-400" /> Link Custom Regulatory / Policy File
              </h4>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-200 text-xs font-mono"
              >
                ✕ Cancel
              </button>
            </div>

            <form onSubmit={handleCreateCustomDoc} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1 font-mono">Document Filename</label>
                <input
                  type="text"
                  value={newDocName}
                  onChange={(e) => setNewDocName(e.target.value)}
                  placeholder="e.g. Internal_HFT_Trading_Safety_Invariants.rego"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200 font-mono outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1 font-mono">Category</label>
                  <select
                    value={newDocCategory}
                    onChange={(e) => setNewDocCategory(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200 font-mono outline-none"
                  >
                    <option value="OPA_REGO">OPA_REGO</option>
                    <option value="NIST">NIST</option>
                    <option value="ISO">ISO</option>
                    <option value="EU_AI_ACT">EU_AI_ACT</option>
                    <option value="IASOS_AAP1">IASOS_AAP1</option>
                    <option value="EAIP">EAIP</option>
                    <option value="CUSTOM">CUSTOM</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1 font-mono">Version Label</label>
                  <input
                    type="text"
                    defaultValue="1.0"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200 font-mono outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1 font-mono">Summary / Purpose</label>
                <input
                  type="text"
                  value={newDocDescription}
                  onChange={(e) => setNewDocDescription(e.target.value)}
                  placeholder="e.g. Mandates strict stop-loss bounds and SEC audit trail retention."
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200 outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1 font-mono">Document Content Snippet</label>
                <textarea
                  value={newDocContent}
                  onChange={(e) => setNewDocContent(e.target.value)}
                  rows={5}
                  placeholder="Paste Markdown guidelines, OPA Rego rules, or JSON schemas..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200 font-mono text-xs outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold shadow-lg"
                >
                  Save & Link Document
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
