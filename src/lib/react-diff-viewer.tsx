import React, { useMemo } from 'react';
import { diffLines, diffWordsWithSpace } from 'diff';

export enum DiffMethod {
  CHARS = 'diffChars',
  WORDS = 'diffWords',
  WORDS_WITH_SPACE = 'diffWordsWithSpace',
  LINES = 'diffLines',
  TRIMMED_LINES = 'diffTrimmedLines',
  SENTENCES = 'diffSentences'
}

export interface ReactDiffViewerProps {
  oldValue: string;
  newValue: string;
  splitView?: boolean;
  leftTitle?: React.ReactNode;
  rightTitle?: React.ReactNode;
  useDarkTheme?: boolean;
  showDiffOnly?: boolean;
  compareMethod?: DiffMethod | string;
  hideLineNumbers?: boolean;
  className?: string;
}

interface AlignedDiffRow {
  leftLineNumber: number | null;
  rightLineNumber: number | null;
  leftText: string | null;
  rightText: string | null;
  type: 'unchanged' | 'added' | 'removed' | 'modified';
}

export const ReactDiffViewer: React.FC<ReactDiffViewerProps> = ({
  oldValue,
  newValue,
  splitView = true,
  leftTitle = 'Historical Baseline Draft',
  rightTitle = 'Current Ratified Policy',
  showDiffOnly = false,
  hideLineNumbers = false,
  className = ''
}) => {
  const { rows, stats } = useMemo(() => {
    const rawDiff = diffLines(oldValue || '', newValue || '');
    const aligned: AlignedDiffRow[] = [];

    let leftNum = 1;
    let rightNum = 1;
    let addedCount = 0;
    let removedCount = 0;
    let modifiedCount = 0;

    let i = 0;
    while (i < rawDiff.length) {
      const current = rawDiff[i];
      const next = rawDiff[i + 1];

      const toLines = (val: string) => {
        const cleaned = val.replace(/\n$/, '');
        return cleaned.length === 0 && val.length === 0 ? [] : cleaned.split('\n');
      };

      // Pair adjacent removed + added blocks as modified side-by-side rows
      if (current.removed && next && next.added) {
        const removedLines = toLines(current.value);
        const addedLines = toLines(next.value);
        const maxLen = Math.max(removedLines.length, addedLines.length);

        for (let k = 0; k < maxLen; k++) {
          const lText = k < removedLines.length ? removedLines[k] : null;
          const rText = k < addedLines.length ? addedLines[k] : null;

          if (lText !== null && rText !== null) {
            modifiedCount++;
          } else if (lText !== null) {
            removedCount++;
          } else if (rText !== null) {
            addedCount++;
          }

          aligned.push({
            leftLineNumber: lText !== null ? leftNum++ : null,
            rightLineNumber: rText !== null ? rightNum++ : null,
            leftText: lText,
            rightText: rText,
            type: lText !== null && rText !== null ? 'modified' : lText !== null ? 'removed' : 'added'
          });
        }
        i += 2;
        continue;
      }

      if (current.removed) {
        const lines = toLines(current.value);
        lines.forEach((line) => {
          removedCount++;
          aligned.push({
            leftLineNumber: leftNum++,
            rightLineNumber: null,
            leftText: line,
            rightText: null,
            type: 'removed'
          });
        });
      } else if (current.added) {
        const lines = toLines(current.value);
        lines.forEach((line) => {
          addedCount++;
          aligned.push({
            leftLineNumber: null,
            rightLineNumber: rightNum++,
            leftText: null,
            rightText: line,
            type: 'added'
          });
        });
      } else {
        const lines = toLines(current.value);
        lines.forEach((line) => {
          aligned.push({
            leftLineNumber: leftNum++,
            rightLineNumber: rightNum++,
            leftText: line,
            rightText: line,
            type: 'unchanged'
          });
        });
      }

      i++;
    }

    const visibleRows = showDiffOnly
      ? aligned.filter((r) => r.type !== 'unchanged')
      : aligned;

    return {
      rows: visibleRows,
      stats: { addedCount, removedCount, modifiedCount }
    };
  }, [oldValue, newValue, showDiffOnly]);

  const renderWordHighlightedLine = (
    oldStr: string,
    newStr: string,
    side: 'left' | 'right'
  ) => {
    const parts = diffWordsWithSpace(oldStr, newStr);
    return parts.map((part, idx) => {
      if (side === 'left') {
        if (part.added) return null;
        if (part.removed) {
          return (
            <span
              key={idx}
              className="bg-rose-500/35 text-rose-100 rounded-xs px-0.5 font-semibold"
            >
              {part.value}
            </span>
          );
        }
        return <span key={idx}>{part.value}</span>;
      } else {
        if (part.removed) return null;
        if (part.added) {
          return (
            <span
              key={idx}
              className="bg-emerald-500/35 text-emerald-100 rounded-xs px-0.5 font-semibold"
            >
              {part.value}
            </span>
          );
        }
        return <span key={idx}>{part.value}</span>;
      }
    });
  };

  return (
    <div
      className={`rounded-xl border border-gray-800 bg-gray-950 overflow-hidden font-mono text-xs ${className}`}
    >
      {/* Top Diff Summary Header */}
      <div className="px-4 py-2.5 bg-gray-900 border-b border-gray-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-3">
          <span className="text-gray-300 font-bold">react-diff-viewer</span>
          <span className="text-gray-600">|</span>
          <span className="text-emerald-400 font-semibold">
            +{stats.addedCount + stats.modifiedCount} Additions
          </span>
          <span className="text-rose-400 font-semibold">
            -{stats.removedCount + stats.modifiedCount} Deletions
          </span>
          <span className="text-amber-300 font-semibold">
            ~{stats.modifiedCount} Modified Lines
          </span>
        </div>
        <span className="text-gray-400 text-[10px]">
          Mode: {splitView ? 'Side-by-Side Split View' : 'Unified Inline View'}
        </span>
      </div>

      {splitView ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse table-fixed min-w-[760px]">
            <thead>
              <tr className="bg-gray-900/90 border-b border-gray-800 text-[11px] text-gray-300">
                <th className="w-1/2 py-2 px-3 text-left font-semibold border-r border-gray-800 truncate">
                  {leftTitle}
                </th>
                <th className="w-1/2 py-2 px-3 text-left font-semibold truncate">
                  {rightTitle}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-900/60 text-[11px] leading-relaxed">
              {rows.map((row, idx) => {
                const isModified = row.type === 'modified';
                const isRemoved = row.type === 'removed';
                const isAdded = row.type === 'added';

                const leftBg =
                  isRemoved || isModified
                    ? 'bg-rose-950/35 text-rose-200'
                    : row.leftText === null
                    ? 'bg-gray-950/60 text-gray-600'
                    : 'bg-gray-950 text-gray-300';

                const rightBg =
                  isAdded || isModified
                    ? 'bg-emerald-950/35 text-emerald-200'
                    : row.rightText === null
                    ? 'bg-gray-950/60 text-gray-600'
                    : 'bg-gray-950 text-gray-300';

                return (
                  <tr key={idx} className="hover:bg-gray-900/40">
                    {/* Left Historical Cell */}
                    <td className={`p-0 border-r border-gray-800/80 align-top ${leftBg}`}>
                      <div className="flex">
                        {!hideLineNumbers && (
                          <span className="w-9 shrink-0 select-none text-right pr-2 py-0.5 text-[10px] text-gray-500 border-r border-gray-800/60 bg-black/20">
                            {row.leftLineNumber ?? ''}
                          </span>
                        )}
                        <span className="w-5 shrink-0 select-none text-center py-0.5 font-bold text-rose-400">
                          {isRemoved || isModified ? '-' : ' '}
                        </span>
                        <div className="flex-1 py-0.5 pr-3 whitespace-pre-wrap break-all">
                          {isModified && row.leftText !== null && row.rightText !== null
                            ? renderWordHighlightedLine(row.leftText, row.rightText, 'left')
                            : row.leftText ?? ''}
                        </div>
                      </div>
                    </td>

                    {/* Right Current Cell */}
                    <td className={`p-0 align-top ${rightBg}`}>
                      <div className="flex">
                        {!hideLineNumbers && (
                          <span className="w-9 shrink-0 select-none text-right pr-2 py-0.5 text-[10px] text-gray-500 border-r border-gray-800/60 bg-black/20">
                            {row.rightLineNumber ?? ''}
                          </span>
                        )}
                        <span className="w-5 shrink-0 select-none text-center py-0.5 font-bold text-emerald-400">
                          {isAdded || isModified ? '+' : ' '}
                        </span>
                        <div className="flex-1 py-0.5 pr-3 whitespace-pre-wrap break-all">
                          {isModified && row.leftText !== null && row.rightText !== null
                            ? renderWordHighlightedLine(row.leftText, row.rightText, 'right')
                            : row.rightText ?? ''}
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        /* Unified Inline View */
        <div className="overflow-x-auto">
          <div className="px-3 py-2 bg-gray-900/90 border-b border-gray-800 text-[11px] text-gray-300 flex items-center justify-between">
            <span>
              {leftTitle} → {rightTitle}
            </span>
          </div>
          <div className="divide-y divide-gray-900/50 text-[11px] leading-relaxed">
            {rows.map((row, idx) => {
              if (row.type === 'unchanged') {
                return (
                  <div key={idx} className="flex bg-gray-950 text-gray-300">
                    {!hideLineNumbers && (
                      <span className="w-10 shrink-0 text-right pr-2 py-0.5 text-[10px] text-gray-500 border-r border-gray-800/60">
                        {row.leftLineNumber}
                      </span>
                    )}
                    <span className="w-6 shrink-0 text-center py-0.5 text-gray-500"> </span>
                    <div className="flex-1 py-0.5 pr-3 whitespace-pre-wrap">{row.leftText}</div>
                  </div>
                );
              }
              return (
                <React.Fragment key={idx}>
                  {row.leftText !== null && (
                    <div className="flex bg-rose-950/35 text-rose-200">
                      {!hideLineNumbers && (
                        <span className="w-10 shrink-0 text-right pr-2 py-0.5 text-[10px] text-rose-400/70 border-r border-gray-800/60">
                          {row.leftLineNumber}
                        </span>
                      )}
                      <span className="w-6 shrink-0 text-center py-0.5 font-bold text-rose-400">
                        -
                      </span>
                      <div className="flex-1 py-0.5 pr-3 whitespace-pre-wrap">
                        {row.type === 'modified' && row.rightText !== null
                          ? renderWordHighlightedLine(row.leftText, row.rightText, 'left')
                          : row.leftText}
                      </div>
                    </div>
                  )}
                  {row.rightText !== null && (
                    <div className="flex bg-emerald-950/35 text-emerald-200">
                      {!hideLineNumbers && (
                        <span className="w-10 shrink-0 text-right pr-2 py-0.5 text-[10px] text-emerald-400/70 border-r border-gray-800/60">
                          {row.rightLineNumber}
                        </span>
                      )}
                      <span className="w-6 shrink-0 text-center py-0.5 font-bold text-emerald-400">
                        +
                      </span>
                      <div className="flex-1 py-0.5 pr-3 whitespace-pre-wrap">
                        {row.type === 'modified' && row.leftText !== null
                          ? renderWordHighlightedLine(row.leftText, row.rightText, 'right')
                          : row.rightText}
                      </div>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ReactDiffViewer;
