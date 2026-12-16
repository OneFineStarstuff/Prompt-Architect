import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  showLineNumbers?: boolean;
  className?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  language = 'rego',
  filename,
  showLineNumbers = true,
  className = ''
}) => {
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = code.trim().split('\n');

  return (
    <div className={`rounded-lg border border-gray-800 bg-gray-950/90 overflow-hidden font-mono text-xs ${className}`}>
      {/* Header bar */}
      <div className="flex items-center justify-between px-3.5 py-2 bg-gray-900 border-b border-gray-800 text-[11px] text-gray-400">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500/80 inline-block" />
          <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80 inline-block" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block" />
          {filename && <span className="ml-2 text-gray-300 font-semibold">{filename}</span>}
          <span className="text-gray-400 uppercase tracking-wider text-[10px] ml-1">[{language}]</span>
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-gray-800 text-gray-300 hover:text-gray-100 hover:bg-gray-700 transition-colors"
          title="Copy code to clipboard"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      {/* Code contents */}
      <div className="p-3.5 overflow-x-auto text-gray-300 leading-relaxed font-mono">
        <table className="border-collapse w-full">
          <tbody>
            {lines.map((line, idx) => (
              <tr key={idx} className="hover:bg-gray-900/40">
                {showLineNumbers && (
                  <td className="pr-4 text-right text-gray-400 select-none text-[10px] w-6 align-top">
                    {idx + 1}
                  </td>
                )}
                <td className="whitespace-pre break-all font-mono text-gray-200">
                  {line}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
