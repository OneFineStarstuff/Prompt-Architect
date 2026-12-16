export type AuditPageSource = 'PromptArchitect' | 'GovernanceReport' | 'GlobalLayout';

export interface ComplianceAuditLogEntry {
  id: string;
  timestampUTC: string;
  page: AuditPageSource;
  action: string;
  target: string;
  actor: string;
  details?: string;
}

const STORAGE_KEY = 'omni_compliance_interaction_audit_log';
const MAX_ENTRIES = 250;
export const COMPLIANCE_AUDIT_EVENT = 'omni:compliance-audit-updated';

function getCurrentUtcString(): string {
  return new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
}

export function loadComplianceInteractions(): ComplianceAuditLogEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function logComplianceInteraction(
  entry: Omit<ComplianceAuditLogEntry, 'id' | 'timestampUTC'>
): ComplianceAuditLogEntry {
  const fullEntry: ComplianceAuditLogEntry = {
    id: `audit_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestampUTC: getCurrentUtcString(),
    ...entry,
  };

  if (typeof window !== 'undefined') {
    try {
      const existing = loadComplianceInteractions();
      const updated = [fullEntry, ...existing].slice(0, MAX_ENTRIES);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent(COMPLIANCE_AUDIT_EVENT, { detail: fullEntry }));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }

  return fullEntry;
}

export function clearComplianceInteractions(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(COMPLIANCE_AUDIT_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function downloadComplianceInteractionsJson(): void {
  if (typeof document === 'undefined') return;
  const entries = loadComplianceInteractions();
  const payload = {
    schema: 'omni-sentinel-compliance-interaction-audit-v1',
    exportedAtUTC: getCurrentUtcString(),
    entryCount: entries.length,
    entries,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `omni-compliance-audit-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
