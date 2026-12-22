import React, { useState } from 'react';
import { Lock, KeyRound, FileDown, FileText, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';
import {
  EncryptedArchiveReceipt,
  exportEncryptedSubmissionJson,
  exportEncryptedSubmissionPdfSummary,
  generateStrongPassphrase,
} from '../../utils/encryptedSubmissionExporter';
import { CryptographicSealBadge } from './CryptographicSealBadge';

interface EncryptedSubmissionExportCardProps {
  packageTitle: string;
  classification?: string;
  complianceMetrics: Record<string, unknown>;
  templates: Array<{ name: string; category?: string; content: string; version?: string }>;
}

export const EncryptedSubmissionExportCard: React.FC<EncryptedSubmissionExportCardProps> = ({
  packageTitle,
  classification = 'CONFIDENTIAL · REGULATOR PACKAGE',
  complianceMetrics,
  templates,
}) => {
  const [passphrase, setPassphrase] = useState('');
  const [busy, setBusy] = useState<'json' | 'pdf' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<EncryptedArchiveReceipt | null>(null);

  const handleEncryptedJson = async () => {
    setError(null);
    if (passphrase.length < 8) {
      setError('Enter or generate a passphrase of at least 8 characters.');
      return;
    }
    setBusy('json');
    try {
      const res = await exportEncryptedSubmissionJson({
        packageTitle,
        classification,
        complianceMetrics,
        templates,
        passphrase,
      });
      setReceipt(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Encryption failed.');
    } finally {
      setBusy(null);
    }
  };

  const handlePdfSummary = async () => {
    setError(null);
    setBusy('pdf');
    try {
      await exportEncryptedSubmissionPdfSummary({
        packageTitle,
        classification,
        complianceMetrics,
        templates,
        plaintextSha256: receipt?.plaintextSha256,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF export failed.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="rounded-xl border border-indigo-800/60 bg-slate-900 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 font-mono">
            <Lock className="w-4 h-4 text-indigo-400" />
            <span>Encrypted Submission Package Exporter (AES-GCM-256 + PDF)</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Bundles live compliance metrics and {templates.length} template(s) into a client-encrypted JSON archive using PBKDF2-SHA256 + AES-GCM-256, plus a matching PDF manifest.
          </p>
        </div>
        <span className="rounded border border-indigo-700/70 bg-indigo-950/60 px-2 py-0.5 text-[10px] font-mono text-indigo-300">
          {classification}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <KeyRound className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="password"
            value={passphrase}
            onChange={(e) => setPassphrase(e.target.value)}
            placeholder="Encryption passphrase (min 8 chars) — never stored or sent"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 pl-8 pr-3 py-2 text-xs font-mono text-white focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => setPassphrase(generateStrongPassphrase())}
          className="px-3 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-mono text-slate-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
          Generate Key
        </button>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => void handleEncryptedJson()}
          className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-mono font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <FileDown className="w-3.5 h-3.5" />
          {busy === 'json' ? 'Encrypting...' : 'Encrypted JSON'}
        </button>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => void handlePdfSummary()}
          className="px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60 text-white text-xs font-mono font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <FileText className="w-3.5 h-3.5" />
          {busy === 'pdf' ? 'Building PDF...' : 'PDF Manifest'}
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          {error}
        </div>
      )}

      {receipt && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-[11px] font-mono text-emerald-200 tabular-nums">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            Sealed: {receipt.fileName} ({Math.round(receipt.byteSize / 1024)} KB)
          </span>
          <CryptographicSealBadge
            digest={receipt.plaintextSha256}
            algorithm="AES-GCM-256"
            label="Archive Seal"
            compact
          />
        </div>
      )}
    </div>
  );
};
