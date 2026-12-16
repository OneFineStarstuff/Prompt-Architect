import React, { useState } from 'react';
import {
  MessageSquare,
  X,
  Send,
  CheckCircle2,
  AlertCircle,
  Shield,
  HelpCircle,
  Tag,
  CornerDownRight,
  User,
  Clock,
  Trash2,
} from 'lucide-react';
import { InlineAnnotation, InlineAnnotationReply } from '../../types';

export interface LineRegoViolationHint {
  id: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  title: string;
  regoFile: string;
  regoLineNumber: number;
}

interface InlineAnnotationPopoutProps {
  lineNumber: number;
  lineContent?: string;
  lineViolations?: LineRegoViolationHint[];
  defaultAuthorName?: string;
  annotations: InlineAnnotation[];
  onClose: () => void;
  onAddAnnotation: (lineNumber: number, text: string, category: InlineAnnotation['category'], authorName: string) => void;
  onAddReply: (annotationId: string, text: string, authorName: string) => void;
  onToggleResolve: (annotationId: string) => void;
  onDeleteAnnotation: (annotationId: string) => void;
}

export const InlineAnnotationPopout: React.FC<InlineAnnotationPopoutProps> = ({
  lineNumber,
  lineContent,
  lineViolations = [],
  defaultAuthorName = 'Lead Governance Engineer',
  annotations,
  onClose,
  onAddAnnotation,
  onAddReply,
  onToggleResolve,
  onDeleteAnnotation,
}) => {
  const [newCommentText, setNewCommentText] = useState('');
  const [category, setCategory] = useState<InlineAnnotation['category']>('Security');
  const [authorName, setAuthorName] = useState(defaultAuthorName);
  const [replyTexts, setReplyTexts] = useState<Record<string, string>>({});
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);

  React.useEffect(() => {
    if (defaultAuthorName) {
      setAuthorName(defaultAuthorName);
    }
  }, [defaultAuthorName]);

  const lineAnnotations = annotations.filter((a) => a.lineNumber === lineNumber);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    onAddAnnotation(lineNumber, newCommentText.trim(), category, authorName);
    setNewCommentText('');
  };

  const handleSendReply = (annotationId: string) => {
    const text = replyTexts[annotationId];
    if (!text || !text.trim()) return;
    onAddReply(annotationId, text.trim(), authorName);
    setReplyTexts((prev) => ({ ...prev, [annotationId]: '' }));
    setActiveReplyId(null);
  };

  const categoryIcons: Record<InlineAnnotation['category'], React.ReactNode> = {
    Security: <Shield className="w-3 h-3 text-rose-400" />,
    Constraint: <AlertCircle className="w-3 h-3 text-amber-400" />,
    Clarity: <HelpCircle className="w-3 h-3 text-cyan-400" />,
    Variable: <Tag className="w-3 h-3 text-emerald-400" />,
    General: <MessageSquare className="w-3 h-3 text-indigo-400" />,
  };

  const categoryBadgeColors: Record<InlineAnnotation['category'], string> = {
    Security: 'bg-rose-950 text-rose-300 border-rose-800',
    Constraint: 'bg-amber-950 text-amber-300 border-amber-800',
    Clarity: 'bg-cyan-950 text-cyan-300 border-cyan-800',
    Variable: 'bg-emerald-950 text-emerald-300 border-emerald-800',
    General: 'bg-indigo-950 text-indigo-300 border-indigo-800',
  };

  return (
    <div className="absolute right-3 top-10 z-50 w-96 max-w-[90vw] bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden flex flex-col backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-150">
      {/* Header */}
      <div className="px-3.5 py-2.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-bold text-slate-200 font-mono tabular-nums">
            Line {lineNumber} Annotations
          </span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 tabular-nums">
            {lineAnnotations.length} {lineAnnotations.length === 1 ? 'note' : 'notes'}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Snippet Preview */}
      {lineContent !== undefined && (
        <div className="px-3.5 py-1.5 bg-slate-950/60 border-b border-slate-800/80 font-mono text-[10px] text-slate-400 truncate">
          <span className="text-slate-500 font-bold mr-1.5">Line {lineNumber}:</span>
          <code className="text-slate-300">{lineContent.trim() || '<empty line>'}</code>
        </div>
      )}

      {/* Flagged OPA-Rego Violation Context on this line */}
      {lineViolations.length > 0 && (
        <div className="px-3.5 py-2 bg-rose-950/30 border-b border-rose-900/60 space-y-1">
          {lineViolations.map((lv) => (
            <div key={lv.id} className="flex items-center justify-between gap-2 text-[10px] font-mono">
              <span className="text-rose-200 truncate" title={lv.title}>
                <strong className="text-rose-400">{lv.severity}</strong>: {lv.title}
              </span>
              <span className="text-rose-400/90 shrink-0 tabular-nums">
                {lv.regoFile.split('/').pop()}:{lv.regoLineNumber}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Existing Annotations List */}
      <div className="max-h-64 overflow-y-auto p-3 space-y-3 divide-y divide-slate-800/60">
        {lineAnnotations.length === 0 ? (
          <div className="text-center py-4 text-xs text-slate-500 italic">
            No annotations on line {lineNumber} yet. Add review notes or compliance guidelines below.
          </div>
        ) : (
          lineAnnotations.map((annotation) => (
            <div key={annotation.id} className="pt-2.5 first:pt-0 flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[10px]">
                <div className="flex items-center gap-1.5">
                  <span className={`px-1.5 py-0.2 rounded border font-mono font-bold flex items-center gap-1 ${categoryBadgeColors[annotation.category]}`}>
                    {categoryIcons[annotation.category]}
                    <span>{annotation.category}</span>
                  </span>
                  <span className="font-bold text-slate-300">{annotation.authorName}</span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onToggleResolve(annotation.id)}
                    className={`px-1.5 py-0.5 rounded text-[9px] font-mono flex items-center gap-1 transition-colors ${
                      annotation.status === 'resolved'
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                    title={annotation.status === 'resolved' ? 'Mark as open' : 'Mark as resolved'}
                  >
                    <CheckCircle2 className="w-2.5 h-2.5" />
                    <span>{annotation.status === 'resolved' ? 'Resolved' : 'Resolve'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteAnnotation(annotation.id)}
                    className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                    title="Delete annotation"
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>

              <p className={`text-xs leading-relaxed ${
                annotation.status === 'resolved' ? 'text-slate-500 line-through' : 'text-slate-200'
              }`}>
                {annotation.text}
              </p>

              <div className="flex items-center justify-between text-[9px] text-slate-500 font-mono">
                <span className="flex items-center gap-1">
                  <Clock className="w-2.5 h-2.5" />
                  {new Date(annotation.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>

                <button
                  type="button"
                  onClick={() => setActiveReplyId(activeReplyId === annotation.id ? null : annotation.id)}
                  className="text-cyan-400 hover:underline flex items-center gap-0.5"
                >
                  <CornerDownRight className="w-2.5 h-2.5" /> Reply
                </button>
              </div>

              {/* Threaded Replies */}
              {annotation.replies && annotation.replies.length > 0 && (
                <div className="pl-3 border-l-2 border-slate-800 ml-1 space-y-1.5 mt-1">
                  {annotation.replies.map((reply) => (
                    <div key={reply.id} className="bg-slate-950/70 p-2 rounded text-[11px] flex flex-col gap-0.5">
                      <div className="flex justify-between items-center text-[9px] text-slate-400">
                        <span className="font-bold text-slate-300">{reply.authorName}</span>
                        <span>{new Date(reply.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <p className="text-slate-300">{reply.text}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Inline Reply Input Form */}
              {activeReplyId === annotation.id && (
                <div className="flex items-center gap-1.5 pl-3 border-l-2 border-cyan-800 mt-1">
                  <input
                    type="text"
                    placeholder="Write a reply..."
                    value={replyTexts[annotation.id] || ''}
                    onChange={(e) => setReplyTexts((prev) => ({ ...prev, [annotation.id]: e.target.value }))}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendReply(annotation.id)}
                    className="flex-1 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-slate-200 outline-none focus:border-cyan-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleSendReply(annotation.id)}
                    className="p-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded transition-colors"
                  >
                    <Send className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Add New Annotation Form */}
      <form onSubmit={handleCreate} className="p-3 bg-slate-950 border-t border-slate-800 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          {/* Author Selector */}
          <select
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            className="bg-slate-900 border border-slate-700 text-slate-300 text-[10px] rounded px-2 py-1 outline-none font-mono"
          >
            <option value="Lead AI Engineer">Lead AI Engineer</option>
            <option value="Compliance Officer">Compliance Officer</option>
            <option value="DevSecOps Auditor">DevSecOps Auditor</option>
            <option value="Risk Analyst">Risk Analyst</option>
            <option value="Governance Counsel">Governance Counsel</option>
            <option value="Product Owner">Product Owner</option>
          </select>

          {/* Category Selector */}
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as InlineAnnotation['category'])}
            className="bg-slate-900 border border-slate-700 text-slate-300 text-[10px] rounded px-2 py-1 outline-none font-mono"
          >
            <option value="Security">Security</option>
            <option value="Constraint">Constraint</option>
            <option value="Clarity">Clarity</option>
            <option value="Variable">Variable</option>
            <option value="General">General</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <input
            type="text"
            placeholder={`Annotate line ${lineNumber}...`}
            value={newCommentText}
            onChange={(e) => setNewCommentText(e.target.value)}
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-emerald-500 transition-colors"
          />
          <button
            type="submit"
            disabled={!newCommentText.trim()}
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
          >
            <Send className="w-3 h-3" />
          </button>
        </div>
      </form>
    </div>
  );
};
