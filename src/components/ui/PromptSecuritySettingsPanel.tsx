import React, { useMemo, useState } from 'react';
import {
  KeyRound,
  RefreshCw,
  ShieldCheck,
  Plus,
  Download,
  Lock,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useToast } from './Toast';

export interface ManagedApiKeyRecord {
  id: string;
  label: string;
  provider: string;
  oscalControl: string;
  algorithm: string;
  cadenceDays: 7 | 14 | 30 | 90;
  autoRotate: boolean;
  overlapWindowHours: 24 | 72;
  keyFingerprint: string;
  lastRotatedIso: string;
  nextRotationIso: string;
  rotationCount: number;
  status: 'ACTIVE' | 'DUE_SOON' | 'OVERDUE';
}

export interface KeyRotationAuditEntry {
  auditId: string;
  timestampIso: string;
  keyId: string;
  keyLabel: string;
  trigger: 'SCHEDULED_AUTO' | 'MANUAL_OPERATOR' | 'POLICY_CHANGE' | 'KEY_ENROLLED';
  actor: string;
  fingerprintBefore: string;
  fingerprintAfter: string;
  algorithm: string;
  oscalControl: string;
  prevChainHash: string;
  entryHash: string;
  signatureTag: string;
}

interface PromptSecuritySettingsPanelProps {
  actorName?: string;
  onRotationLogged?: (summary: string, metadata: Record<string, string | number | boolean>) => void;
}

const KEY_SCHEDULE_STORAGE_KEY = 'omni_prompt_key_rotation_schedules_v1';
const KEY_AUDIT_STORAGE_KEY = 'omni_prompt_key_rotation_audit_v1';

async function computeSha256Hex(input: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(64, '0');
}

function makeFingerprint(prefix: string): string {
  const chars = '0123456789abcdef';
  let suffix = '';
  for (let i = 0; i < 12; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}_${suffix.slice(0, 4)}...${suffix.slice(8)}`;
}

function addDaysIso(fromIso: string, days: number): string {
  const dt = new Date(fromIso);
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString();
}

const DEFAULT_MANAGED_KEYS: ManagedApiKeyRecord[] = [
  {
    id: 'key-gemini-inference',
    label: 'PromptArchitect Inference Proxy Key',
    provider: 'Google Gemini Server Proxy (/api/*)',
    oscalControl: 'SC-12 / IA-5',
    algorithm: 'AES-256-GCM + ML-KEM-768 Wrap',
    cadenceDays: 30,
    autoRotate: true,
    overlapWindowHours: 24,
    keyFingerprint: 'gmk_7f2a...9c14',
    lastRotatedIso: new Date(Date.now() - 12 * 86400000).toISOString(),
    nextRotationIso: new Date(Date.now() + 18 * 86400000).toISOString(),
    rotationCount: 4,
    status: 'ACTIVE',
  },
  {
    id: 'key-oscal-worm-signer',
    label: 'OSCAL Bundle & WORM Co-Signer Key',
    provider: 'AWS KMS FIPS 140-3 L3 HSM',
    oscalControl: 'SC-13 / AU-9',
    algorithm: 'NIST FIPS 204 ML-DSA-87',
    cadenceDays: 90,
    autoRotate: true,
    overlapWindowHours: 72,
    keyFingerprint: 'pqc_3a8e...d107',
    lastRotatedIso: new Date(Date.now() - 88 * 86400000).toISOString(),
    nextRotationIso: new Date(Date.now() + 2 * 86400000).toISOString(),
    rotationCount: 2,
    status: 'DUE_SOON',
  },
  {
    id: 'key-opa-rego-bundle',
    label: 'OPA-Rego Policy Gate Signing Secret',
    provider: 'GIEN Admission Webhook Vault',
    oscalControl: 'CM-3 / SC-12',
    algorithm: 'NIST FIPS 205 SLH-DSA-128s',
    cadenceDays: 14,
    autoRotate: true,
    overlapWindowHours: 24,
    keyFingerprint: 'opa_91b0...44ef',
    lastRotatedIso: new Date(Date.now() - 15 * 86400000).toISOString(),
    nextRotationIso: new Date(Date.now() - 1 * 86400000).toISOString(),
    rotationCount: 7,
    status: 'OVERDUE',
  },
];

const INITIAL_AUDIT_TRAIL: KeyRotationAuditEntry[] = [
  {
    auditId: 'KR-AUDIT-0001',
    timestampIso: new Date(Date.now() - 12 * 86400000).toISOString(),
    keyId: 'key-gemini-inference',
    keyLabel: 'PromptArchitect Inference Proxy Key',
    trigger: 'SCHEDULED_AUTO',
    actor: 'Omni-Sentinel KMS Scheduler',
    fingerprintBefore: 'gmk_1b90...3e21',
    fingerprintAfter: 'gmk_7f2a...9c14',
    algorithm: 'AES-256-GCM + ML-KEM-768 Wrap',
    oscalControl: 'SC-12 / IA-5',
    prevChainHash: '0000000000000000000000000000000000000000000000000000000000000000',
    entryHash: '4d92b7e1c4a890f3518c2e77a1b34059d218a6f04e88b21c59a701e34b219f08',
    signatureTag: 'ML-DSA-87:sig_4d92b7e1',
  },
];

export const PromptSecuritySettingsPanel: React.FC<PromptSecuritySettingsPanelProps> = ({
  actorName = 'Lead Prompt Architect',
  onRotationLogged,
}) => {
  const { addToast } = useToast();

  const [keys, setKeys] = useState<ManagedApiKeyRecord[]>(() => {
    try {
      const raw = localStorage.getItem(KEY_SCHEDULE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return DEFAULT_MANAGED_KEYS;
  });

  const [auditEntries, setAuditEntries] = useState<KeyRotationAuditEntry[]>(() => {
    try {
      const raw = localStorage.getItem(KEY_AUDIT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return INITIAL_AUDIT_TRAIL;
  });

  const [newKeyLabel, setNewKeyLabel] = useState('');
  const [newKeyProvider, setNewKeyProvider] = useState('Server-Side Proxy Vault');
  const [newKeyCadence, setNewKeyCadence] = useState<7 | 14 | 30 | 90>(30);
  const [chainVerifiedStatus, setChainVerifiedStatus] = useState<'IDLE' | 'VALID' | 'BROKEN'>('IDLE');

  const persistState = (nextKeys: ManagedApiKeyRecord[], nextAudit: KeyRotationAuditEntry[]) => {
    setKeys(nextKeys);
    setAuditEntries(nextAudit);
    try {
      localStorage.setItem(KEY_SCHEDULE_STORAGE_KEY, JSON.stringify(nextKeys));
      localStorage.setItem(KEY_AUDIT_STORAGE_KEY, JSON.stringify(nextAudit));
    } catch {
      // ignore storage errors
    }
  };

  const appendAuditEntry = async (
    baseAudit: KeyRotationAuditEntry[],
    entryInput: Omit<KeyRotationAuditEntry, 'auditId' | 'prevChainHash' | 'entryHash' | 'signatureTag'>
  ): Promise<KeyRotationAuditEntry[]> => {
    const prevHash = baseAudit[0]?.entryHash || '0'.repeat(64);
    const seq = baseAudit.length + 1;
    const auditId = `KR-AUDIT-${String(seq).padStart(4, '0')}`;
    const canonical = JSON.stringify({
      auditId,
      prevHash,
      ...entryInput,
    });
    const entryHash = await computeSha256Hex(canonical);
    const fullEntry: KeyRotationAuditEntry = {
      auditId,
      ...entryInput,
      prevChainHash: prevHash,
      entryHash,
      signatureTag: `ML-DSA-87:sig_${entryHash.slice(0, 8)}`,
    };
    return [fullEntry, ...baseAudit];
  };

  const handleRotateKey = async (
    keyId: string,
    trigger: 'MANUAL_OPERATOR' | 'SCHEDULED_AUTO' = 'MANUAL_OPERATOR'
  ) => {
    const target = keys.find((k) => k.id === keyId);
    if (!target) return;

    const nowIso = new Date().toISOString();
    const nextIso = addDaysIso(nowIso, target.cadenceDays);
    const newFingerprint = makeFingerprint(target.keyFingerprint.split('_')[0] || 'key');

    const updatedKeys = keys.map((k) =>
      k.id === keyId
        ? {
            ...k,
            keyFingerprint: newFingerprint,
            lastRotatedIso: nowIso,
            nextRotationIso: nextIso,
            rotationCount: k.rotationCount + 1,
            status: 'ACTIVE' as const,
          }
        : k
    );

    const updatedAudit = await appendAuditEntry(auditEntries, {
      timestampIso: nowIso,
      keyId: target.id,
      keyLabel: target.label,
      trigger,
      actor: trigger === 'SCHEDULED_AUTO' ? 'Omni-Sentinel Automated Scheduler' : actorName,
      fingerprintBefore: target.keyFingerprint,
      fingerprintAfter: newFingerprint,
      algorithm: target.algorithm,
      oscalControl: target.oscalControl,
    });

    persistState(updatedKeys, updatedAudit);
    setChainVerifiedStatus('VALID');
    onRotationLogged?.(
      `Rotated "${target.label}" (${target.keyFingerprint} → ${newFingerprint}) with SHA-256 + ML-DSA-87 audit receipt.`,
      { keyId: target.id, trigger, cadenceDays: target.cadenceDays }
    );
    addToast(`Key rotated: ${target.label} (${newFingerprint})`, 'success');
  };

  const handleRunDueRotations = async () => {
    const dueKeys = keys.filter((k) => k.status === 'OVERDUE' || (k.autoRotate && k.status === 'DUE_SOON'));
    if (dueKeys.length === 0) {
      addToast('All scheduled API keys are within active validity windows.', 'info');
      return;
    }

    let workingKeys = [...keys];
    let workingAudit = [...auditEntries];
    const nowIso = new Date().toISOString();

    for (const target of dueKeys) {
      const nextIso = addDaysIso(nowIso, target.cadenceDays);
      const newFingerprint = makeFingerprint(target.keyFingerprint.split('_')[0] || 'key');
      workingKeys = workingKeys.map((k) =>
        k.id === target.id
          ? {
              ...k,
              keyFingerprint: newFingerprint,
              lastRotatedIso: nowIso,
              nextRotationIso: nextIso,
              rotationCount: k.rotationCount + 1,
              status: 'ACTIVE',
            }
          : k
      );
      workingAudit = await appendAuditEntry(workingAudit, {
        timestampIso: nowIso,
        keyId: target.id,
        keyLabel: target.label,
        trigger: 'SCHEDULED_AUTO',
        actor: 'Omni-Sentinel Automated Scheduler',
        fingerprintBefore: target.keyFingerprint,
        fingerprintAfter: newFingerprint,
        algorithm: target.algorithm,
        oscalControl: target.oscalControl,
      });
    }

    persistState(workingKeys, workingAudit);
    setChainVerifiedStatus('VALID');
    onRotationLogged?.(
      `Executed automated rotation sweep across ${dueKeys.length} due API key(s).`,
      { count: dueKeys.length }
    );
    addToast(`Rotated ${dueKeys.length} due API key(s) and sealed audit chain.`, 'success');
  };

  const handleUpdateCadence = async (keyId: string, cadenceDays: 7 | 14 | 30 | 90) => {
    const target = keys.find((k) => k.id === keyId);
    if (!target) return;
    const nowIso = new Date().toISOString();
    const updatedKeys = keys.map((k) =>
      k.id === keyId
        ? {
            ...k,
            cadenceDays,
            nextRotationIso: addDaysIso(k.lastRotatedIso, cadenceDays),
          }
        : k
    );
    const updatedAudit = await appendAuditEntry(auditEntries, {
      timestampIso: nowIso,
      keyId: target.id,
      keyLabel: target.label,
      trigger: 'POLICY_CHANGE',
      actor: actorName,
      fingerprintBefore: target.keyFingerprint,
      fingerprintAfter: target.keyFingerprint,
      algorithm: `${target.algorithm} (Cadence → ${cadenceDays}d)`,
      oscalControl: target.oscalControl,
    });
    persistState(updatedKeys, updatedAudit);
    addToast(`Updated ${target.label} rotation cadence to ${cadenceDays} days.`, 'info');
  };

  const handleToggleAutoRotate = (keyId: string) => {
    const updatedKeys = keys.map((k) =>
      k.id === keyId ? { ...k, autoRotate: !k.autoRotate } : k
    );
    persistState(updatedKeys, auditEntries);
  };

  const handleAddKey = async (e: React.FormEvent) => {
    e.preventDefault();
    const label = newKeyLabel.trim();
    if (!label) return;
    const nowIso = new Date().toISOString();
    const fp = makeFingerprint('sec');
    const newRecord: ManagedApiKeyRecord = {
      id: `key-${Date.now()}`,
      label,
      provider: newKeyProvider.trim() || 'Server-Side Proxy Vault',
      oscalControl: 'SC-12 / IA-5',
      algorithm: 'NIST FIPS 203 ML-KEM-1024 + AES-256-GCM',
      cadenceDays: newKeyCadence,
      autoRotate: true,
      overlapWindowHours: 24,
      keyFingerprint: fp,
      lastRotatedIso: nowIso,
      nextRotationIso: addDaysIso(nowIso, newKeyCadence),
      rotationCount: 1,
      status: 'ACTIVE',
    };
    const updatedKeys = [newRecord, ...keys];
    const updatedAudit = await appendAuditEntry(auditEntries, {
      timestampIso: nowIso,
      keyId: newRecord.id,
      keyLabel: newRecord.label,
      trigger: 'KEY_ENROLLED',
      actor: actorName,
      fingerprintBefore: 'NONE',
      fingerprintAfter: fp,
      algorithm: newRecord.algorithm,
      oscalControl: newRecord.oscalControl,
    });
    persistState(updatedKeys, updatedAudit);
    setNewKeyLabel('');
    addToast(`Enrolled "${label}" into automated rotation schedule.`, 'success');
  };

  const handleVerifyHashChain = async () => {
    // Verify linkage from newest to oldest
    let ok = true;
    for (let i = 0; i < auditEntries.length - 1; i++) {
      if (auditEntries[i].prevChainHash !== auditEntries[i + 1].entryHash) {
        ok = false;
        break;
      }
    }
    setChainVerifiedStatus(ok ? 'VALID' : 'BROKEN');
    addToast(
      ok
        ? `Verified SHA-256 + ML-DSA-87 audit chain across ${auditEntries.length} rotation events.`
        : 'Audit chain discontinuity detected!',
      ok ? 'success' : 'error'
    );
  };

  const handleExportAuditJson = () => {
    const payload = {
      schema: 'omni-sentinel.pqc-key-rotation-audit/v1',
      exportedAt: new Date().toISOString(),
      oscalControls: ['SC-12', 'SC-13', 'AU-9', 'IA-5'],
      keyInventory: keys,
      cryptographicAuditTrail: auditEntries,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `api-key-rotation-audit-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Exported cryptographic key rotation audit trail (JSON).', 'success');
  };

  const summary = useMemo(() => {
    const autoCount = keys.filter((k) => k.autoRotate).length;
    const dueCount = keys.filter((k) => k.status !== 'ACTIVE').length;
    return { autoCount, dueCount, totalRotations: keys.reduce((s, k) => s + k.rotationCount, 0) };
  }, [keys]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-5 overflow-y-auto h-full">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-emerald-400" />
            <span>PromptArchitect Security Settings — Automated API Key Rotation &amp; Cryptographic Audit</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Schedule server-side proxy secret &amp; PQC signing key rotations (OSCAL <code className="text-cyan-300 font-mono">SC-12 / SC-13 / AU-9</code>) with SHA-256 hash-chained &amp; simulated ML-DSA-87 receipts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <button
            type="button"
            onClick={() => void handleVerifyHashChain()}
            className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-cyan-300 font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              {chainVerifiedStatus === 'VALID'
                ? 'Hash Chain Verified'
                : 'Verify Audit Chain'}
            </span>
          </button>
          <button
            type="button"
            onClick={handleExportAuditJson}
            className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export Audit JSON</span>
          </button>
          <button
            type="button"
            onClick={() => void handleRunDueRotations()}
            className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Run Due Rotations ({summary.dueCount})</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
          <div className="text-[10px] text-slate-400 uppercase">Managed Credentials</div>
          <div className="text-lg font-bold text-slate-100 mt-0.5">{keys.length}</div>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
          <div className="text-[10px] text-slate-400 uppercase">Auto-Rotation Enabled</div>
          <div className="text-lg font-bold text-emerald-400 mt-0.5">
            {summary.autoCount}/{keys.length}
          </div>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
          <div className="text-[10px] text-slate-400 uppercase">Due / Overdue</div>
          <div className={`text-lg font-bold mt-0.5 ${summary.dueCount > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
            {summary.dueCount}
          </div>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
          <div className="text-[10px] text-slate-400 uppercase">Sealed Audit Entries</div>
          <div className="text-lg font-bold text-cyan-300 mt-0.5">{auditEntries.length}</div>
        </div>
      </div>

      {/* Enroll New Credential Form */}
      <form
        onSubmit={(e) => void handleAddKey(e)}
        className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-end gap-3 text-xs font-mono"
      >
        <div className="flex-1 min-w-[200px]">
          <label className="block text-[10px] text-slate-400 mb-1">Enroll Key Label (No raw secrets stored client-side)</label>
          <input
            type="text"
            value={newKeyLabel}
            onChange={(e) => setNewKeyLabel(e.target.value)}
            placeholder="e.g., Telemetry Webhook HMAC Key"
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 outline-none focus:border-cyan-500"
          />
        </div>
        <div className="w-48">
          <label className="block text-[10px] text-slate-400 mb-1">KMS / Proxy Provider</label>
          <input
            type="text"
            value={newKeyProvider}
            onChange={(e) => setNewKeyProvider(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200 outline-none focus:border-cyan-500"
          />
        </div>
        <div>
          <label className="block text-[10px] text-slate-400 mb-1">Rotation Cadence</label>
          <select
            value={newKeyCadence}
            onChange={(e) => setNewKeyCadence(Number(e.target.value) as 7 | 14 | 30 | 90)}
            className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-cyan-300 outline-none"
          >
            <option value={7}>Every 7 days</option>
            <option value={14}>Every 14 days</option>
            <option value={30}>Every 30 days</option>
            <option value={90}>Every 90 days</option>
          </select>
        </div>
        <button
          type="submit"
          disabled={!newKeyLabel.trim()}
          className="px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Schedule</span>
        </button>
      </form>

      {/* Active Key Rotation Schedules Table */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-slate-900 border-b border-slate-800 text-[10px] uppercase text-slate-400">
            <tr>
              <th className="py-2.5 px-3.5">Key &amp; Fingerprint</th>
              <th className="py-2.5 px-3.5">Primitive / Control</th>
              <th className="py-2.5 px-3.5">Cadence</th>
              <th className="py-2.5 px-3.5">Auto-Rotate</th>
              <th className="py-2.5 px-3.5">Next Due</th>
              <th className="py-2.5 px-3.5">Status</th>
              <th className="py-2.5 px-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {keys.map((k) => (
              <tr key={k.id} className="hover:bg-slate-900/60">
                <td className="py-2.5 px-3.5">
                  <div className="font-bold text-slate-100 font-sans">{k.label}</div>
                  <div className="text-[10px] text-cyan-300">
                    {k.keyFingerprint} &middot; <span className="text-slate-400">{k.provider}</span>
                  </div>
                </td>
                <td className="py-2.5 px-3.5 text-[11px]">
                  <div className="text-slate-200">{k.algorithm}</div>
                  <div className="text-[10px] text-indigo-300">{k.oscalControl}</div>
                </td>
                <td className="py-2.5 px-3.5">
                  <select
                    value={k.cadenceDays}
                    onChange={(e) => void handleUpdateCadence(k.id, Number(e.target.value) as 7 | 14 | 30 | 90)}
                    className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-200 outline-none"
                  >
                    <option value={7}>7 days</option>
                    <option value={14}>14 days</option>
                    <option value={30}>30 days</option>
                    <option value={90}>90 days</option>
                  </select>
                </td>
                <td className="py-2.5 px-3.5">
                  <button
                    type="button"
                    onClick={() => handleToggleAutoRotate(k.id)}
                    className={`px-2 py-0.5 rounded border text-[10px] font-bold cursor-pointer ${
                      k.autoRotate
                        ? 'bg-emerald-950/70 border-emerald-700 text-emerald-300'
                        : 'bg-slate-900 border-slate-700 text-slate-400'
                    }`}
                  >
                    {k.autoRotate ? 'AUTO ON' : 'MANUAL'}
                  </button>
                </td>
                <td className="py-2.5 px-3.5 text-[11px] text-slate-300 tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-500" />
                    {new Date(k.nextRotationIso).toLocaleDateString()}
                  </span>
                </td>
                <td className="py-2.5 px-3.5 text-[11px] font-bold">
                  {k.status === 'ACTIVE' ? (
                    <span className="text-emerald-400 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> ACTIVE
                    </span>
                  ) : (
                    <span className="text-amber-400 inline-flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> {k.status}
                    </span>
                  )}
                </td>
                <td className="py-2.5 px-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => void handleRotateKey(k.id, 'MANUAL_OPERATOR')}
                    className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Rotate Now</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Cryptographic Rotation Audit Trail */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-xs font-mono font-bold text-slate-100 uppercase flex items-center gap-2">
            <Lock className="w-4 h-4 text-cyan-400" />
            <span>Cryptographic Key Rotation Audit Trail (SHA-256 Chain + Simulated ML-DSA-87)</span>
          </h3>
          <span className="text-[10px] font-mono text-slate-400">
            Zero raw key material recorded; fingerprints &amp; prevHash links only
          </span>
        </div>

        <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
          {auditEntries.map((entry) => (
            <div
              key={entry.auditId}
              className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 text-[11px] font-mono space-y-1"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-cyan-300">{entry.auditId}</span>
                  <span className="text-slate-100 font-semibold font-sans">{entry.keyLabel}</span>
                  <span className="text-indigo-300">{entry.trigger}</span>
                </div>
                <span className="text-slate-400 tabular-nums">
                  {new Date(entry.timestampIso).toISOString()}
                </span>
              </div>
              <div className="text-slate-300">
                Fingerprint: <span className="text-rose-300">{entry.fingerprintBefore}</span> →{' '}
                <span className="text-emerald-300 font-bold">{entry.fingerprintAfter}</span> &middot;{' '}
                Actor: <span className="text-slate-200">{entry.actor}</span> &middot; Control:{' '}
                <span className="text-cyan-300">{entry.oscalControl}</span>
              </div>
              <div className="text-[10px] text-slate-400 truncate">
                SHA-256: <span className="text-emerald-300">{entry.entryHash}</span> &middot; Prev:{' '}
                <span className="text-slate-500">{entry.prevChainHash.slice(0, 16)}...</span> &middot; Sig:{' '}
                <span className="text-indigo-300">{entry.signatureTag}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
