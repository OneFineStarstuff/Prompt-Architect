import React, { useState } from 'react';
import { ShieldCheck, Copy, Check } from 'lucide-react';

interface CryptographicSealBadgeProps {
  digest: string;
  algorithm?: string;
  label?: string;
  compact?: boolean;
}

export const CryptographicSealBadge: React.FC<CryptographicSealBadgeProps> = ({
  digest,
  algorithm = 'SHA-256',
  label = 'Cryptographic Verification Seal',
  compact = false,
}) => {
  const [copied, setCopied] = useState(false);
  const safeDigest = digest && digest.trim().length > 0 ? digest.trim() : 'unsealed';
  const shortDigest =
    safeDigest.length > 16 ? `${safeDigest.slice(0, 8)}…${safeDigest.slice(-6)}` : safeDigest;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(safeDigest);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked in restricted iframe
    }
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={() => void handleCopy()}
        title={`${label} (${algorithm}): ${safeDigest} — click to copy full digest`}
        className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/40 bg-emerald-950/60 px-2 py-0.5 text-[10px] font-mono text-emerald-300 hover:bg-emerald-900/50 transition cursor-pointer tabular-nums"
      >
        <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
        <span className="font-bold">SEALED</span>
        <span className="text-emerald-200/80">{shortDigest}</span>
        {copied ? <Check className="w-2.5 h-2.5 text-emerald-300" /> : <Copy className="w-2.5 h-2.5 opacity-60" />}
      </button>
    );
  }

  return (
    <div className="inline-flex flex-wrap items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-3 py-1.5 text-[11px] font-mono text-emerald-200">
      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
      <span className="font-bold text-emerald-300 uppercase tracking-wider">{label}</span>
      <span className="rounded bg-emerald-900/60 px-1.5 py-0.5 text-[10px] text-emerald-200">{algorithm}</span>
      <span className="text-cyan-200 tabular-nums">{shortDigest}</span>
      <button
        type="button"
        onClick={() => void handleCopy()}
        className="inline-flex items-center gap-1 rounded border border-emerald-700/70 bg-slate-950/70 px-1.5 py-0.5 text-[10px] text-emerald-300 hover:bg-emerald-900/40 cursor-pointer"
        title="Copy full verification hash"
      >
        {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
};
