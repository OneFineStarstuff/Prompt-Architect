import React from 'react';

interface TaggedDocumentProps {
  title: string;
  abstract: string;
  content: string | React.ReactNode;
  filingRef?: string;
  timestamp?: string;
  badge?: React.ReactNode;
  className?: string;
}

export const TaggedDocument: React.FC<TaggedDocumentProps> = ({
  title,
  abstract,
  content,
  filingRef,
  timestamp,
  badge,
  className = ''
}) => {
  return (
    <div className={`rounded-xl border border-gray-800 bg-gray-900/90 overflow-hidden ${className}`}>
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-gray-900 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-indigo-950/80 text-indigo-300 border border-indigo-800/60 font-mono text-[11px] font-semibold tracking-wider uppercase">
            REGULATOR DOSSIER
          </span>
          {filingRef && (
            <span className="text-xs font-mono text-gray-400">
              Ref: <strong className="text-gray-200">{filingRef}</strong>
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          {timestamp && <span className="text-xs font-mono text-gray-400">{timestamp}</span>}
          {badge}
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Visual <title> Section */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-indigo-400 font-bold tracking-widest uppercase">
              &lt;title&gt;
            </span>
            <div className="h-px bg-indigo-900/60 flex-1" />
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-100 tracking-tight pl-2 border-l-2 border-indigo-500">
            {title}
          </h1>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-indigo-400 font-bold tracking-widest uppercase">
              &lt;/title&gt;
            </span>
          </div>
        </div>

        {/* Visual <abstract> Section */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-amber-400 font-bold tracking-widest uppercase">
              &lt;abstract&gt;
            </span>
            <div className="h-px bg-amber-900/60 flex-1" />
          </div>
          <div className="p-4 rounded-lg bg-amber-950/20 border border-amber-900/40 text-sm text-gray-300 leading-relaxed pl-4 border-l-2 border-l-amber-500">
            {abstract}
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-amber-400 font-bold tracking-widest uppercase">
              &lt;/abstract&gt;
            </span>
          </div>
        </div>

        {/* Visual <content> Section */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-emerald-400 font-bold tracking-widest uppercase">
              &lt;content&gt;
            </span>
            <div className="h-px bg-emerald-900/60 flex-1" />
          </div>
          <div className="text-sm text-gray-300 leading-relaxed space-y-4 pl-3 border-l-2 border-emerald-500">
            {typeof content === 'string' ? (
              <div className="whitespace-pre-line font-mono text-xs text-gray-300 leading-relaxed bg-gray-950/60 p-4 rounded-lg border border-gray-800">
                {content}
              </div>
            ) : (
              content
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-emerald-400 font-bold tracking-widest uppercase">
              &lt;/content&gt;
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
