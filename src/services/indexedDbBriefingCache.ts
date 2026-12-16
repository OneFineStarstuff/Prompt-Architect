import {
  COMPLIANCE_FRAMEWORKS,
  CONTROL_DOMAINS,
  COMPLIANCE_CELLS_SAMPLE,
  RISK_INDICES_DATA,
  CONSTITUTIONAL_INVARIANTS_LIST,
  FILING_METADATA,
  TOPLINE_METRICS
} from '../data/gienData';
import {
  ComplianceFramework,
  ControlDomain,
  RiskIndexItem,
  ConstitutionalInvariant,
  SystemStatus
} from '../types/gien';
import { RteeNodeTelemetryRecord } from '../contexts/GovernanceContext';

const IDB_NAME = 'GIEN_Planetary_Supervisory_Cache_v1';
const IDB_VERSION = 1;
const STORE_SNAPSHOTS = 'briefing_snapshots';
const STORE_COMPLIANCE_CELLS = 'compliance_cells';

export interface CachedComplianceMatrixCell {
  cellKey: string; // e.g. "CD-04::dora"
  domainId: string;
  domainName: string;
  frameworkId: string;
  frameworkShortName: string;
  jurisdiction: string;
  status: 'COMPLIANT' | 'PARTIAL' | 'NON_COMPLIANT';
  oscalControlId: string;
  articleReference: string;
  remediationPlan: string;
  cachedAtUTC: string;
}

export interface CachedBriefingSnapshot {
  snapshotId: string;
  filingReference: string;
  cachedAtUTC: string;
  overallPosture: SystemStatus;
  overallComplianceScore: number;
  payloadSizeBytes: number;
  pqcCacheDigest: string;
  frameworks: ComplianceFramework[];
  controlDomains: ControlDomain[];
  riskIndices: RiskIndexItem[];
  invariants: ConstitutionalInvariant[];
  rteeNodes: RteeNodeTelemetryRecord[];
  totalCellsCached: number;
}

function computeCacheDigest(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  const part1 = Math.abs(h).toString(16).padStart(8, '0');
  const part2 = Math.abs(Math.imul(h ^ 0x9e3779b9, 0x45d9f3b))
    .toString(16)
    .padStart(8, '0');
  return `0x${part1}${part2}f4a891c20e7b`;
}

function openBriefingDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not supported in this browser environment.'));
      return;
    }

    const request = window.indexedDB.open(IDB_NAME, IDB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_SNAPSHOTS)) {
        db.createObjectStore(STORE_SNAPSHOTS, { keyPath: 'snapshotId' });
      }
      if (!db.objectStoreNames.contains(STORE_COMPLIANCE_CELLS)) {
        const cellStore = db.createObjectStore(STORE_COMPLIANCE_CELLS, {
          keyPath: 'cellKey'
        });
        cellStore.createIndex('domainId', 'domainId', { unique: false });
        cellStore.createIndex('frameworkId', 'frameworkId', { unique: false });
        cellStore.createIndex('status', 'status', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error || new Error('Failed to open IndexedDB database.'));
  });
}

export function generateAll200ComplianceMatrixCells(
  cachedAtUTC: string
): CachedComplianceMatrixCell[] {
  const cells: CachedComplianceMatrixCell[] = [];

  for (const domain of CONTROL_DOMAINS) {
    for (const fw of COMPLIANCE_FRAMEWORKS) {
      const sample = COMPLIANCE_CELLS_SAMPLE.find(
        (c) => c.domainId === domain.id && c.frameworkId === fw.id
      );
      const isPartialGap = domain.id === 'CD-04' && fw.id === 'dora';
      const status: 'COMPLIANT' | 'PARTIAL' | 'NON_COMPLIANT' = isPartialGap
        ? 'PARTIAL'
        : 'COMPLIANT';

      cells.push({
        cellKey: `${domain.id}::${fw.id}`,
        domainId: domain.id,
        domainName: domain.name,
        frameworkId: fw.id,
        frameworkShortName: fw.shortName,
        jurisdiction: fw.jurisdiction,
        status,
        oscalControlId:
          sample?.oscalId || `${fw.id}-${domain.id.toLowerCase()}-verified`,
        articleReference:
          sample?.articleReference ||
          `${fw.name} Harmonized Control Mapping for ${domain.id} (${domain.name})`,
        remediationPlan: isPartialGap
          ? 'GIEN-ZTAI-02 remediation in flight: 89% nodes patched with constant-time speculative decoding memory mask. Full closure scheduled 2026-10-03 18:00 UTC.'
          : 'None required; 100% continuous assurance verified via OSCAL 1.1.2 & OPA-Rego.',
        cachedAtUTC
      });
    }
  }

  return cells;
}

export async function cacheRegulatoryBriefingToIndexedDB(params: {
  overallPosture: SystemStatus;
  riskIndices: RiskIndexItem[];
  rteeNodes: RteeNodeTelemetryRecord[];
}): Promise<CachedBriefingSnapshot> {
  const nowUTC =
    new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
  const cells = generateAll200ComplianceMatrixCells(nowUTC);

  const rawJson = JSON.stringify({
    frameworks: COMPLIANCE_FRAMEWORKS,
    controlDomains: CONTROL_DOMAINS,
    riskIndices: params.riskIndices,
    invariants: CONSTITUTIONAL_INVARIANTS_LIST,
    rteeNodes: params.rteeNodes,
    cellsCount: cells.length
  });

  const snapshot: CachedBriefingSnapshot = {
    snapshotId: 'latest_gien_supervisory_snapshot',
    filingReference: FILING_METADATA.filingReference,
    cachedAtUTC: nowUTC,
    overallPosture: params.overallPosture,
    overallComplianceScore: TOPLINE_METRICS.overallComplianceScore,
    payloadSizeBytes: new Blob([rawJson]).size,
    pqcCacheDigest: computeCacheDigest(rawJson + nowUTC),
    frameworks: COMPLIANCE_FRAMEWORKS,
    controlDomains: CONTROL_DOMAINS,
    riskIndices: params.riskIndices,
    invariants: CONSTITUTIONAL_INVARIANTS_LIST,
    rteeNodes: params.rteeNodes,
    totalCellsCached: cells.length
  };

  const db = await openBriefingDatabase();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(
      [STORE_SNAPSHOTS, STORE_COMPLIANCE_CELLS],
      'readwrite'
    );
    const snapshotStore = tx.objectStore(STORE_SNAPSHOTS);
    const cellStore = tx.objectStore(STORE_COMPLIANCE_CELLS);

    snapshotStore.put(snapshot);
    for (const cell of cells) {
      cellStore.put(cell);
    }

    tx.oncomplete = () => {
      db.close();
      resolve(snapshot);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('IndexedDB write transaction failed.'));
    };
  });
}

export async function loadCachedBriefingFromIndexedDB(): Promise<{
  snapshot: CachedBriefingSnapshot | null;
  cells: CachedComplianceMatrixCell[];
}> {
  const db = await openBriefingDatabase();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(
      [STORE_SNAPSHOTS, STORE_COMPLIANCE_CELLS],
      'readonly'
    );
    const snapshotStore = tx.objectStore(STORE_SNAPSHOTS);
    const cellStore = tx.objectStore(STORE_COMPLIANCE_CELLS);

    const snapReq = snapshotStore.get('latest_gien_supervisory_snapshot');
    const cellsReq = cellStore.getAll();

    tx.oncomplete = () => {
      db.close();
      resolve({
        snapshot: (snapReq.result as CachedBriefingSnapshot) || null,
        cells: (cellsReq.result as CachedComplianceMatrixCell[]) || []
      });
    };

    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('IndexedDB read transaction failed.'));
    };
  });
}

export function buildGienGovernanceContextString(
  liveIndices: RiskIndexItem[] = RISK_INDICES_DATA,
  rteeNodes: RteeNodeTelemetryRecord[] = []
): string {
  const domainsSummary = CONTROL_DOMAINS.map(
    (cd) =>
      `- ${cd.id} (${cd.name}): Status=${cd.status}, Score=${cd.complianceScore}%, Controls=${cd.activeControlsCount}, OpenFindings=${cd.openFindingsCount}. Primitives: ${cd.keyPrimitives.join(', ')}. Sub-controls: ${cd.subControls.map((s) => `${s.id} (${s.oscalControlId}): ${s.title}`).join('; ')}`
  ).join('\n');

  const frameworksSummary = COMPLIANCE_FRAMEWORKS.map(
    (fw) =>
      `- ${fw.shortName} [ID: ${fw.id}] (${fw.jurisdiction}, ${fw.type}): ${fw.compliantCount}/${fw.totalControls} controls compliant. ${fw.description}`
  ).join('\n');

  const indicesSummary = liveIndices
    .map(
      (idx) =>
        `- ${idx.symbol} (${idx.name}): Live=${idx.currentValue}, Ceiling=${idx.thresholdLabel}, Status=${idx.status}. Remediation: ${idx.remediationTriggers}`
    )
    .join('\n');

  const rteeSummary = rteeNodes
    .map(
      (n) =>
        `- ${n.nodeId} (${n.platform}): Latency=${n.attestationLatencyMs}ms (Max 25.0ms), Coherence=${n.vtpmCoherencePct}% (Min 99.0%), Status=${n.attestationStatus}`
    )
    .join('\n');

  return [
    `FILING METADATA: Reference=${FILING_METADATA.filingReference}, Phase=Phase VI-δ, EvaluationWindow=${FILING_METADATA.evaluationWindow}, OverallCompliance=98.7% (542/549 controls compliant across 20 frameworks; 1 active partial remediation item in CD-04 under DORA Art. 9 for GIEN-ZTAI-02 speculative decoding cache side-channel at 89% microcode completion, full closure 2026-10-03).`,
    `GIEN CONTROL DOMAINS (CD-01 TO CD-10):\n${domainsSummary}`,
    `REGULATORY & TREATY FRAMEWORKS (20 FRAMEWORKS):\n${frameworksSummary}`,
    `SYSTEMIC RISK INDICES:\n${indicesSummary}`,
    rteeSummary ? `RTEE & vTPM CONFIDENTIAL COMPUTE NODES:\n${rteeSummary}` : ''
  ]
    .filter(Boolean)
    .join('\n\n');
}
