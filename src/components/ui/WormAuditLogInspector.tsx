import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Lock,
  RefreshCw,
  Download,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';

interface WormRecordInput {
  seq: number;
  timestamp: string;
  actor: string;
  event: string;
  payloadSummary: string;
  objectLockMode: 'COMPLIANCE' | 'GOVERNANCE';
  retentionUntil: string;
}

interface VerifiedWormRecord extends WormRecordInput {
  prevHash: string;
  recordHash: string;
  computedHash: string;
  status: 'VERIFIED' | 'TAMPERED' | 'UNVERIFIED';
}

const BASE_WORM_RECORDS: WormRecordInput[] = [
  {
    seq: 845995,
    timestamp: '2026-10-01T08:40:00Z',
    actor: 'pqc_worm_logger.py',
    event: 'GENESIS_CHECKPOINT',
    payloadSummary: 'Anchored Merkle root snapshot · S_sys=0.0412 (simulated placeholder)',
    objectLockMode: 'COMPLIANCE',
    retentionUntil: '2033-10-01',
  },
  {
    seq: 845996,
    timestamp: '2026-10-01T08:44:12Z',
    actor: 'tee-verifier-eu1',
    event: 'PCR_MATCH_ATTESTED',
    payloadSummary: 'Enclave VAL-01 quote matched golden PCR0/PCR2 digest',
    objectLockMode: 'COMPLIANCE',
    retentionUntil: '2033-10-01',
  },
  {
    seq: 845997,
    timestamp: '2026-10-01T08:48:33Z',
    actor: 'Lead Prompt Architect',
    event: 'TEMPLATE_COMMIT_SEALED',
    payloadSummary: 'Committed EU AI Act Art. 14 prompt template v3.4 to main',
    objectLockMode: 'COMPLIANCE',
    retentionUntil: '2033-10-01',
  },
  {
    seq: 845998,
    timestamp: '2026-10-01T08:52:09Z',
    actor: 'oscal-packager',
    event: 'OSCAL_BUNDLE_EXPORTED',
    payloadSummary: 'Exported 5-artifact regulator audit package (SHA-256 verified)',
    objectLockMode: 'COMPLIANCE',
    retentionUntil: '2033-10-01',
  },
  {
    seq: 845999,
    timestamp: '2026-10-01T08:56:41Z',
    actor: 'opa-gate-engine',
    event: 'POLICY_QUORUM_PASS',
    payloadSummary: 'All 5 constitutional invariants passed pre-deploy gate check',
    objectLockMode: 'COMPLIANCE',
    retentionUntil: '2033-10-01',
  },
  {
    seq: 846000,
    timestamp: '2026-10-01T09:00:00Z',
    actor: 'pqc_worm_logger.py',
    event: 'S3_OBJECT_LOCK_AUDIT',
    payloadSummary: 'Verified 7-year SEC 17a-4(f) lock immutability across vault shard',
    objectLockMode: 'COMPLIANCE',
    retentionUntil: '2033-10-01',
  },
];

async function sha256(value: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export const WormAuditLogInspector: React.FC = () => {
  const [records, setRecords] = useState<VerifiedWormRecord[]>([]);
  const [isVerifying, setIsVerifying] = useState(false);
  const [simulateTamper, setSimulateTamper] = useState(false);
  const [lastVerifiedAt, setLastVerifiedAt] = useState<string>('');

  const verifyChain = async (tamperDrill: boolean) => {
    setIsVerifying(true);
    try {
      const chain: VerifiedWormRecord[] = [];
      let prev = '0'.repeat(64);
      for (let i = 0; i < BASE_WORM_RECORDS.length; i += 1) {
        const rec = BASE_WORM_RECORDS[i];
        const canonical = `${rec.seq}|${rec.timestamp}|${rec.actor}|${rec.event}|${rec.payloadSummary}|${prev}`;
        const authenticHash = await sha256(canonical);

        // Simulated tamper drill mutates payload text on seq 845997 without updating stored seal
        const effectivePayload =
          tamperDrill && i === 2
            ? `${rec.payloadSummary} [UNAUTHORIZED EDIT]`
            : rec.payloadSummary;
        const recomputedCanonical = `${rec.seq}|${rec.timestamp}|${rec.actor}|${rec.event}|${effectivePayload}|${prev}`;
        const computedHash = await sha256(recomputedCanonical);

        const brokenByUpstream = i > 0 && chain[i - 1].status === 'TAMPERED';
        const isMatch = computedHash === authenticHash && !brokenByUpstream;

        chain.push({
          ...rec,
          payloadSummary: effectivePayload,
          prevHash: prev,
          recordHash: authenticHash,
          computedHash,
          status: isMatch ? 'VERIFIED' : 'TAMPERED',
        });
        prev = computedHash;
      }
      setRecords(chain);
      setLastVerifiedAt(new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC');
    } finally {
      setIsVerifying(false);
    }
  };

  useEffect(() => {
    void verifyChain(simulateTamper);
  }, [simulateTamper]);

  const tamperedCount = records.filter((r) => r.status === 'TAMPERED').length;
  const verifiedCount = records.filter((r) => r.status === 'VERIFIED').length;

  const exportLog = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            inspector: 'WORM Audit Log Hash-Chain Verifier',
            simulatedPlaceholderNotice: true,
            tamperDrillActive: simulateTamper,
            lastVerifiedAt,
            records,
          },
          null,
          2
        ),
      ],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'worm-audit-hash-chain-inspection.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <Lock className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-gray-100">
              WORM Audit Log Hash-Chain Inspector
            </h3>
            {tamperedCount === 0 && records.length > 0 ? (
              <span className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-emerald-300">
                <ShieldCheck className="w-3 h-3" /> CHAIN INTACT ({verifiedCount}/{records.length})
              </span>
            ) : tamperedCount > 0 ? (
              <span className="inline-flex items-center gap-1 rounded border border-rose-500/40 bg-rose-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-rose-300">
                <ShieldAlert className="w-3 h-3" /> CHAIN BREAK DETECTED ({tamperedCount} AFFECTED)
              </span>
            ) : null}
          </div>
          <p className="text-xs text-gray-400 mt-0.5">
            Independently recomputes SHA-256 links across sequential S3 Object Lock records. Fictional placeholder log entries shown for inspection verification.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 rounded-lg border border-amber-800/60 bg-amber-950/30 px-2.5 py-1.5 text-[11px] font-mono text-amber-200 cursor-pointer">
            <input
              type="checkbox"
              checked={simulateTamper}
              onChange={(e) => setSimulateTamper(e.target.checked)}
              className="rounded border-amber-600"
            />
            Simulate Tamper Drill
          </label>
          <button
            type="button"
            disabled={isVerifying}
            onClick={() => void verifyChain(simulateTamper)}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs font-mono font-semibold text-white cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isVerifying ? 'animate-spin' : ''}`} />
            Verify Chain
          </button>
          <button
            type="button"
            onClick={exportLog}
            className="flex items-center gap-1.5 rounded-lg border border-gray-700 bg-gray-800 hover:bg-gray-700 px-3 py-1.5 text-xs font-mono text-gray-200 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-800">
        <table className="w-full text-left text-[11px] font-mono">
          <thead className="bg-gray-950 text-gray-400 uppercase">
            <tr>
              <th className="px-3 py-2">Block Seq</th>
              <th className="px-3 py-2">Event / Actor</th>
              <th className="px-3 py-2">Payload Summary</th>
              <th className="px-3 py-2">Prev Hash</th>
              <th className="px-3 py-2">Record Hash</th>
              <th className="px-3 py-2">Object Lock</th>
              <th className="px-3 py-2 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/70">
            {records.map((r) => (
              <tr
                key={r.seq}
                className={
                  r.status === 'TAMPERED'
                    ? 'bg-rose-950/25'
                    : 'hover:bg-gray-800/40'
                }
              >
                <td className="px-3 py-2.5 text-cyan-300 tabular-nums whitespace-nowrap">
                  #{r.seq}
                </td>
                <td className="px-3 py-2.5">
                  <div className="text-gray-100 font-semibold">{r.event}</div>
                  <div className="text-[10px] text-gray-500">{r.actor} · {r.timestamp}</div>
                </td>
                <td className="px-3 py-2.5 font-sans text-gray-300 max-w-xs">{r.payloadSummary}</td>
                <td className="px-3 py-2.5 text-gray-500 tabular-nums">{r.prevHash.slice(0, 10)}…</td>
                <td className="px-3 py-2.5 text-emerald-300 tabular-nums">{r.computedHash.slice(0, 10)}…</td>
                <td className="px-3 py-2.5 whitespace-nowrap">
                  <span className="text-indigo-300">{r.objectLockMode}</span>
                  <div className="text-[10px] text-gray-500">until {r.retentionUntil}</div>
                </td>
                <td className="px-3 py-2.5 text-right whitespace-nowrap">
                  {r.status === 'VERIFIED' ? (
                    <span className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                      <CheckCircle2 className="w-3 h-3" /> VERIFIED
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded border border-rose-500/40 bg-rose-500/10 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                      <AlertTriangle className="w-3 h-3" /> TAMPERED
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {lastVerifiedAt && (
        <div className="text-[10px] font-mono text-gray-500 text-right tabular-nums">
          Last SHA-256 chain verification completed: {lastVerifiedAt}
        </div>
      )}
    </div>
  );
};
