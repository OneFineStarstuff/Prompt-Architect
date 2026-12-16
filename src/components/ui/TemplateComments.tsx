import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Send,
  User,
  CheckCircle2,
  AlertCircle,
  Shield,
  HelpCircle,
  Tag,
  CornerDownRight,
  Filter,
  Plus,
  ArrowRight,
  Trash2,
  Layers,
  FileDown,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { CollabComment, InlineAnnotation } from '../../types';

interface TemplateCommentsProps {
  annotations?: InlineAnnotation[];
  onAddAnnotation?: (lineNumber: number, text: string, category: InlineAnnotation['category'], authorName: string) => void;
  onToggleResolve?: (id: string) => void;
  onDeleteAnnotation?: (id: string) => void;
  onAddReply?: (annotationId: string, text: string, authorName: string) => void;
  onJumpToLine?: (line: number) => void;
  totalLines?: number;
  promptLines?: string[];
  activeReviewer?: string;
  onReviewerChange?: (role: string) => void;
  templateName?: string;
  jurisdictions?: string[];
  onExportAnnotationAudit?: (format: 'markdown' | 'json') => void;
}

export const TemplateComments: React.FC<TemplateCommentsProps> = ({
  annotations: propAnnotations,
  onAddAnnotation: propOnAddAnnotation,
  onToggleResolve: propOnToggleResolve,
  onDeleteAnnotation: propOnDeleteAnnotation,
  onAddReply: propOnAddReply,
  onJumpToLine,
  totalLines = 20,
  promptLines = [],
  activeReviewer: controlledReviewer,
  onReviewerChange,
  onExportAnnotationAudit,
}) => {
  const [activeTab, setActiveTab] = useState<'inline' | 'general'>('inline');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'resolved'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [expandedThreadIds, setExpandedThreadIds] = useState<Record<string, boolean>>({});
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // General Comments State
  const [comments, setComments] = useState<CollabComment[]>(() => {
    const saved = localStorage.getItem('omni_template_general_comments');
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: 'c_init_1',
            userId: 'u1',
            userName: 'Dr. Aris Thorne (Lead AI Governance)',
            text: 'Ensure Negative Constraints explicitly forbid financial metric extrapolation without verified SEC/ESMA references.',
            timestamp: Date.now() - 3600000 * 5,
          },
          {
            id: 'c_init_2',
            userId: 'u2',
            userName: 'Elena Rostova (DevSecOps Lead)',
            text: 'All variables in {{topic}} must follow canonical token validation before passing to the speculative MoE router.',
            timestamp: Date.now() - 3600000 * 2,
          },
        ];
  });
  const [newGeneralComment, setNewGeneralComment] = useState('');

  // Internal state fallback for annotations if not controlled
  const [internalAnnotations, setInternalAnnotations] = useState<InlineAnnotation[]>(() => {
    const saved = localStorage.getItem('omni_template_inline_annotations');
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: 'ann_1',
            lineNumber: 1,
            authorName: 'Lead Governance Engineer',
            authorRole: 'Prompt Architecture',
            text: 'Explicit system persona definition ensures low entropy gating in Gemini 2.0 Flash.',
            timestamp: Date.now() - 3600000 * 12,
            status: 'resolved',
            category: 'Security',
            replies: [
              {
                id: 'rep_1',
                authorName: 'DevSecOps Auditor',
                text: 'Confirmed. Aligns with NIST AI RMF GOVERN 1.2 specifications.',
                timestamp: Date.now() - 3600000 * 8,
              },
            ],
          },
          {
            id: 'ann_2',
            lineNumber: 4,
            authorName: 'Risk Analyst',
            authorRole: 'Model Risk Management',
            text: 'Negative constraint prohibiting hallucinated trading data is mandatory under SR 11-7.',
            timestamp: Date.now() - 3600000 * 4,
            status: 'open',
            category: 'Constraint',
            replies: [],
          },
        ];
  });

  useEffect(() => {
    localStorage.setItem('omni_template_general_comments', JSON.stringify(comments));
  }, [comments]);

  useEffect(() => {
    if (!propAnnotations) {
      localStorage.setItem('omni_template_inline_annotations', JSON.stringify(internalAnnotations));
    }
  }, [internalAnnotations, propAnnotations]);

  const annotations = propAnnotations || internalAnnotations;

  // New inline annotation quick form
  const [showAddInline, setShowAddInline] = useState(false);
  const [targetLine, setTargetLine] = useState<number>(1);
  const [newInlineText, setNewInlineText] = useState('');
  const [newInlineCategory, setNewInlineCategory] = useState<InlineAnnotation['category']>('Security');
  const [internalAuthor, setInternalAuthor] = useState('Lead Governance Engineer');
  const activeAuthor = controlledReviewer ?? internalAuthor;
  const setActiveAuthor = (role: string) => {
    setInternalAuthor(role);
    onReviewerChange?.(role);
  };

  const handleAddGeneralComment = () => {
    if (!newGeneralComment.trim()) return;
    const comment: CollabComment = {
      id: `comment-${Date.now()}`,
      userId: `u_${Date.now()}`,
      userName: `${activeAuthor} (Peer Review)`,
      text: newGeneralComment.trim(),
      timestamp: Date.now(),
    };
    setComments((prev) => [comment, ...prev]);
    setNewGeneralComment('');
  };

  const handleCreateInlineAnnotation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInlineText.trim()) return;

    if (propOnAddAnnotation) {
      propOnAddAnnotation(targetLine, newInlineText.trim(), newInlineCategory, activeAuthor);
    } else {
      const newAnn: InlineAnnotation = {
        id: `ann_${Date.now()}`,
        lineNumber: targetLine,
        authorName: activeAuthor,
        authorRole: 'Governance Team',
        text: newInlineText.trim(),
        timestamp: Date.now(),
        status: 'open',
        category: newInlineCategory,
        replies: [],
      };
      setInternalAnnotations((prev) => [newAnn, ...prev]);
    }

    setNewInlineText('');
    setShowAddInline(false);
  };

  const handleSubmitReply = (annotationId: string) => {
    const text = (replyDrafts[annotationId] || '').trim();
    if (!text) return;

    if (propOnAddReply) {
      propOnAddReply(annotationId, text, activeAuthor);
    } else {
      setInternalAnnotations((prev) =>
        prev.map((ann) =>
          ann.id === annotationId
            ? {
                ...ann,
                replies: [
                  ...(ann.replies || []),
                  {
                    id: `rep_${Date.now()}`,
                    authorName: activeAuthor,
                    text,
                    timestamp: Date.now(),
                  },
                ],
              }
            : ann
        )
      );
    }

    setReplyDrafts((prev) => ({ ...prev, [annotationId]: '' }));
    setExpandedThreadIds((prev) => ({ ...prev, [annotationId]: true }));
  };

  const handleToggleResolve = (id: string) => {
    if (propOnToggleResolve) {
      propOnToggleResolve(id);
    } else {
      setInternalAnnotations((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: a.status === 'open' ? 'resolved' : 'open' } : a))
      );
    }
  };

  const handleDeleteAnnotation = (id: string) => {
    if (propOnDeleteAnnotation) {
      propOnDeleteAnnotation(id);
    } else {
      setInternalAnnotations((prev) => prev.filter((a) => a.id !== id));
    }
  };

  const filteredAnnotations = annotations.filter((ann) => {
    if (statusFilter !== 'all' && ann.status !== statusFilter) return false;
    if (categoryFilter !== 'all' && ann.category !== categoryFilter) return false;
    return true;
  });

  const categoryIcons: Record<InlineAnnotation['category'], React.ReactNode> = {
    Security: <Shield className="w-3 h-3 text-rose-400" />,
    Constraint: <AlertCircle className="w-3 h-3 text-amber-400" />,
    Clarity: <HelpCircle className="w-3 h-3 text-cyan-400" />,
    Variable: <Tag className="w-3 h-3 text-emerald-400" />,
    General: <MessageSquare className="w-3 h-3 text-indigo-400" />,
  };

  const categoryBadgeColors: Record<InlineAnnotation['category'], string> = {
    Security: 'bg-rose-950/80 text-rose-300 border-rose-800',
    Constraint: 'bg-amber-950/80 text-amber-300 border-amber-800',
    Clarity: 'bg-cyan-950/80 text-cyan-300 border-cyan-800',
    Variable: 'bg-emerald-950/80 text-emerald-300 border-emerald-800',
    General: 'bg-indigo-950/80 text-indigo-300 border-indigo-800',
  };

  const openCount = annotations.filter((a) => a.status === 'open').length;
  const resolvedCount = annotations.filter((a) => a.status === 'resolved').length;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col mt-4 max-h-[460px] shadow-xl">
      {/* Navigation Sub-Tabs Header */}
      <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2.5 flex-wrap gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setActiveTab('inline')}
            className={`px-3 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'inline'
                ? 'bg-slate-800 text-emerald-400 border border-slate-700 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
            <span>Inline Line Annotations</span>
            <span
              className={`px-1.5 py-0.2 rounded text-[10px] font-bold tabular-nums ${
                openCount > 0 ? 'bg-amber-950 text-amber-300 border border-amber-800' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {openCount} Open / {resolvedCount} Resolved
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('general')}
            className={`px-3 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'general'
                ? 'bg-slate-800 text-indigo-400 border border-slate-700 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
            <span className="tabular-nums">General Notes ({comments.length})</span>
          </button>
        </div>

        {activeTab === 'inline' && (
          <div className="flex items-center gap-2 flex-wrap">
            {/* Status Filter */}
            <div className="flex items-center gap-1 text-[10px] font-mono bg-slate-950 border border-slate-800 p-0.5 rounded-lg">
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                  statusFilter === 'all' ? 'bg-slate-800 text-white font-bold' : 'text-slate-400'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('open')}
                className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                  statusFilter === 'open' ? 'bg-amber-950 text-amber-300 font-bold' : 'text-slate-400'
                }`}
              >
                Open
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('resolved')}
                className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                  statusFilter === 'resolved' ? 'bg-emerald-950 text-emerald-300 font-bold' : 'text-slate-400'
                }`}
              >
                Resolved
              </button>
            </div>

            {/* Category Filter */}
            <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-lg px-2 py-0.5">
              <Filter className="w-3 h-3 text-slate-400" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter annotations by category"
                className="bg-transparent text-slate-300 text-[10px] font-mono outline-none cursor-pointer"
              >
                <option value="all" className="bg-slate-900">All Categories</option>
                <option value="Security" className="bg-slate-900">Security</option>
                <option value="Constraint" className="bg-slate-900">Constraint</option>
                <option value="Clarity" className="bg-slate-900">Clarity</option>
                <option value="Variable" className="bg-slate-900">Variable</option>
                <option value="General" className="bg-slate-900">General</option>
              </select>
            </div>

            {/* Audit Documentation Export */}
            {onExportAnnotationAudit && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onExportAnnotationAudit('markdown')}
                  className="px-2 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-700 text-cyan-300 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  title="Export line-by-line peer review audit report as Markdown"
                >
                  <FileDown className="w-3 h-3" /> Audit (.md)
                </button>
                <button
                  type="button"
                  onClick={() => onExportAnnotationAudit('json')}
                  className="px-2 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  title="Export machine-readable peer review audit JSON"
                >
                  <FileDown className="w-3 h-3" /> .json
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowAddInline(!showAddInline)}
              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold font-mono flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3 h-3" /> Annotate Line
            </button>
          </div>
        )}
      </div>

      {/* Inline Annotations Tab View */}
      {activeTab === 'inline' && (
        <div className="flex-1 flex flex-col min-h-0">
          {/* Quick Add Inline Annotation Form */}
          {showAddInline && (
            <form onSubmit={handleCreateInlineAnnotation} className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 mb-3 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 text-xs flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 font-mono text-[11px]">Target Line:</span>
                  <input
                    type="number"
                    min="1"
                    max={Math.max(1, totalLines)}
                    value={targetLine}
                    onChange={(e) => setTargetLine(parseInt(e.target.value, 10) || 1)}
                    className="w-16 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 text-xs font-mono outline-none focus:border-cyan-500 tabular-nums"
                  />
                  {promptLines[targetLine - 1] !== undefined && (
                    <code className="text-[10px] font-mono text-slate-400 max-w-xs truncate bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      {promptLines[targetLine - 1].trim() || '<empty line>'}
                    </code>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={newInlineCategory}
                    onChange={(e) => setNewInlineCategory(e.target.value as InlineAnnotation['category'])}
                    className="bg-slate-900 border border-slate-700 text-slate-300 text-xs rounded px-2 py-1 outline-none font-mono"
                  >
                    <option value="Security">Security</option>
                    <option value="Constraint">Constraint</option>
                    <option value="Clarity">Clarity</option>
                    <option value="Variable">Variable</option>
                    <option value="General">General</option>
                  </select>

                  <select
                    value={activeAuthor}
                    onChange={(e) => setActiveAuthor(e.target.value)}
                    className="bg-slate-900 border border-slate-700 text-slate-300 text-xs rounded px-2 py-1 outline-none font-mono"
                  >
                    <option value="Lead Governance Engineer">Lead Governance Engineer</option>
                    <option value="AI Safety Architect">AI Safety Architect</option>
                    <option value="Lead AI Engineer">Lead AI Engineer</option>
                    <option value="Compliance Officer">Compliance Officer</option>
                    <option value="DevSecOps Auditor">DevSecOps Auditor</option>
                    <option value="Risk Analyst">Risk Analyst</option>
                    <option value="Governance Counsel">Governance Counsel</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder={`Write technical note or governance requirement for line ${targetLine}...`}
                  value={newInlineText}
                  onChange={(e) => setNewInlineText(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-md px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  disabled={!newInlineText.trim()}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white rounded-md text-xs font-bold transition-colors cursor-pointer"
                >
                  Save Note
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddInline(false)}
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-md text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Annotations List */}
          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
            {filteredAnnotations.length === 0 ? (
              <div className="text-center text-slate-500 text-xs py-8 italic flex flex-col items-center gap-1">
                <span>No inline annotations matching current filter.</span>
                <span className="text-[11px] text-slate-600">
                  Click any line number in the code editor gutter or click &quot;+ Annotate Line&quot; above to add collaborative notes.
                </span>
              </div>
            ) : (
              filteredAnnotations.map((ann) => {
                const lineSnippet = promptLines[ann.lineNumber - 1];
                const isExpanded = !!expandedThreadIds[ann.id];
                const replyCount = ann.replies?.length || 0;

                return (
                  <div
                    key={ann.id}
                    className="bg-slate-950 p-2.5 rounded-lg border border-slate-800/80 hover:border-slate-700 transition-colors flex flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px] flex-wrap gap-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        {/* Jump to Line Button */}
                        <button
                          type="button"
                          onClick={() => onJumpToLine && onJumpToLine(ann.lineNumber)}
                          className="px-2 py-0.5 rounded font-mono font-bold text-[10px] bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-slate-700 flex items-center gap-1 transition-colors cursor-pointer tabular-nums"
                          title="Click to jump to line in editor"
                        >
                          <span>Line {ann.lineNumber}</span>
                          <ArrowRight className="w-2.5 h-2.5" />
                        </button>

                        <span className={`px-1.5 py-0.2 rounded border font-mono font-bold flex items-center gap-1 text-[10px] ${categoryBadgeColors[ann.category]}`}>
                          {categoryIcons[ann.category]}
                          <span>{ann.category}</span>
                        </span>

                        <span className="font-bold text-slate-300 text-xs">{ann.authorName}</span>
                        <span className="text-[10px] font-mono text-slate-500 tabular-nums">
                          {new Date(ann.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedThreadIds((prev) => ({ ...prev, [ann.id]: !prev[ann.id] }))
                          }
                          className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 flex items-center gap-1 cursor-pointer tabular-nums"
                        >
                          <CornerDownRight className="w-2.5 h-2.5" />
                          <span>{replyCount > 0 ? `Thread (${replyCount})` : 'Reply'}</span>
                          {isExpanded ? <ChevronUp className="w-2.5 h-2.5" /> : <ChevronDown className="w-2.5 h-2.5" />}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleResolve(ann.id)}
                          className={`px-2 py-0.5 rounded text-[10px] font-mono flex items-center gap-1 transition-colors cursor-pointer ${
                            ann.status === 'resolved'
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                              : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{ann.status === 'resolved' ? 'Resolved' : 'Resolve'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteAnnotation(ann.id)}
                          className="p-1 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                          title="Delete annotation"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {lineSnippet !== undefined && (
                      <div className="px-2 py-1 rounded bg-slate-900/80 border border-slate-800/80 font-mono text-[10px] text-slate-400 truncate">
                        <span className="text-slate-500 mr-1.5 tabular-nums">L{ann.lineNumber}:</span>
                        <code className="text-slate-300">{lineSnippet.trim() || '<empty line>'}</code>
                      </div>
                    )}

                    <p className={`text-xs leading-relaxed ${ann.status === 'resolved' ? 'text-slate-500 line-through' : 'text-slate-200'}`}>
                      {ann.text}
                    </p>

                    {/* Expandable Reply Thread */}
                    {isExpanded && (
                      <div className="mt-1 pl-3 border-l-2 border-slate-800 space-y-2">
                        {ann.replies && ann.replies.length > 0 && (
                          <div className="space-y-1.5">
                            {ann.replies.map((rep) => (
                              <div key={rep.id} className="bg-slate-900/90 border border-slate-800/80 rounded p-2 text-[11px]">
                                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-0.5">
                                  <span className="font-bold text-slate-300">{rep.authorName}</span>
                                  <span className="tabular-nums">
                                    {new Date(rep.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                </div>
                                <p className="text-slate-300 leading-snug">{rep.text}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            placeholder={`Reply as ${activeAuthor}...`}
                            value={replyDrafts[ann.id] || ''}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({ ...prev, [ann.id]: e.target.value }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleSubmitReply(ann.id);
                              }
                            }}
                            className="flex-1 bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-200 outline-none focus:border-cyan-500"
                          />
                          <button
                            type="button"
                            onClick={() => handleSubmitReply(ann.id)}
                            disabled={!(replyDrafts[ann.id] || '').trim()}
                            className="px-2.5 py-1 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white rounded text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Send className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* General Notes Tab View */}
      {activeTab === 'general' && (
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto space-y-2.5 mb-3 pr-1">
            {comments.length === 0 ? (
              <div className="text-center text-slate-500 text-xs py-6 italic">
                No general notes yet. Start the supervisory review process.
              </div>
            ) : (
              comments.map((c) => (
                <div key={c.id} className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex items-start gap-2.5">
                  <div className="bg-slate-800 p-1.5 rounded-full mt-0.5 shrink-0">
                    <User className="w-3 h-3 text-slate-300" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[11px] font-bold text-slate-300">{c.userName}</span>
                      <span className="text-[10px] text-slate-500 font-mono tabular-nums">
                        {new Date(c.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">{c.text}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={newGeneralComment}
              onChange={(e) => setNewGeneralComment(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddGeneralComment()}
              placeholder="Leave general team notes or compliance guidance..."
              className="flex-1 bg-slate-950 border border-slate-700 text-slate-200 rounded-md px-3 py-1.5 text-xs outline-none focus:border-indigo-500 transition-colors"
            />
            <button
              type="button"
              onClick={handleAddGeneralComment}
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-md transition-colors flex items-center gap-1 text-xs font-bold cursor-pointer"
            >
              <Send className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
