import { RiskIndexItem, UserRole } from '../types/gien';
import { FILING_METADATA } from '../data/gienData';

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportSystemicRiskMetricsCSV(params: {
  liveRiskIndices: RiskIndexItem[];
  customIndexThresholds: Record<string, number>;
  thresholdSensitivity: number;
  role: UserRole;
  computeMode: string;
}): string {
  const timestampUTC =
    new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';

  const headers = [
    'Index_ID',
    'Symbol',
    'Index_Name',
    'Current_Value',
    'Custom_Threshold_Ceiling',
    'Effective_Scaled_Threshold',
    'Statutory_Default_Ceiling',
    'Peak_24h',
    'Unit',
    'Status',
    'Regulatory_Mappings',
    'Calculation_Methodology',
    'Filing_Reference',
    'Merkle_Root_Anchor',
    'Exported_By_Role',
    'Compute_Regime',
    'Evaluation_Timestamp_UTC'
  ];

  const rows = params.liveRiskIndices.map((idx) => {
    const customBase =
      params.customIndexThresholds[idx.id] !== undefined
        ? params.customIndexThresholds[idx.id]
        : idx.threshold;
    const effectiveCeiling = Number(
      (customBase * params.thresholdSensitivity).toPrecision(6)
    );

    return [
      idx.id,
      idx.symbol,
      idx.name,
      idx.currentValue,
      customBase,
      effectiveCeiling,
      idx.threshold,
      idx.peak24h,
      idx.unit || 'index',
      idx.status,
      idx.regulatoryMappings.join(' | '),
      idx.calculationMethodology,
      FILING_METADATA.filingReference,
      FILING_METADATA.merkleRoot,
      params.role.toUpperCase(),
      params.computeMode,
      timestampUTC
    ].map(escapeCsvCell);
  });

  const csvContent = [
    headers.join(','),
    ...rows.map((r) => r.join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const fileName = `GIEN-SYSTEMIC-RISK-METRICS-${new Date()
    .toISOString()
    .slice(0, 10)}.csv`;

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return fileName;
}

export interface GsriIncidentRecord {
  incidentId: string;
  timestampUTC: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  category: 'TEE_ATTESTATION' | 'SYSTEMIC_COUPLING' | 'MOE_ROUTING_DRIFT' | 'CONTAINMENT_DRILL' | 'POLICY_VIOLATION';
  affectedNodeOrDomain: string;
  gSriAtDetection: number;
  sSysAtDetection: number;
  pcrMatchState: 'PCR_MATCH=TRUE' | 'PCR_MATCH=FALSE_QUARANTINED';
  summary: string;
  remediationStatus: 'REMEDIATED' | 'CONTAINED' | 'MONITORING';
  regulatoryScope: string;
  sha384Digest: string;
}

export const DEFAULT_GSRI_INCIDENTS: GsriIncidentRecord[] = [
  {
    incidentId: 'GSRI-INC-2026-041',
    timestampUTC: '2026-10-01 03:18:42 UTC',
    severity: 'HIGH',
    category: 'TEE_ATTESTATION',
    affectedNodeOrDomain: 'CD-04 / GIEN-ZTAI-02 (RTEE Enclave Pool)',
    gSriAtDetection: 0.0389,
    sSysAtDetection: 0.0642,
    pcrMatchState: 'PCR_MATCH=FALSE_QUARANTINED',
    summary: 'Speculative side-channel timing variance flagged on Worker Enclave 19; node auto-quarantined and microcode patch staged (89% rollout).',
    remediationStatus: 'CONTAINED',
    regulatoryScope: 'EU DORA Art. 9 / NIS2 / EU AI Act Art. 15',
    sha384Digest: '0x9a80e1c28892110c4f8eb920c810d7a83d410b277620a8ff'
  },
  {
    incidentId: 'GSRI-INC-2026-040',
    timestampUTC: '2026-09-30 22:47:11 UTC',
    severity: 'MEDIUM',
    category: 'MOE_ROUTING_DRIFT',
    affectedNodeOrDomain: 'StaR-MoE Cluster EU-Central-04',
    gSriAtDetection: 0.0318,
    sSysAtDetection: 0.0529,
    pcrMatchState: 'PCR_MATCH=TRUE',
    summary: 'Expert weight utilization entropy spiked +4.3% under synthetic adversarial traffic; SARA/ACR router clamped gating weights within 11ms.',
    remediationStatus: 'REMEDIATED',
    regulatoryScope: 'EU AI Act Art. 55 / Fed SR 11-7',
    sha384Digest: '0x4f8eb920c810d7a811ec89b43d410b2755bc3281cda90518'
  },
  {
    incidentId: 'GSRI-INC-2026-039',
    timestampUTC: '2026-09-30 16:04:55 UTC',
    severity: 'LOW',
    category: 'CONTAINMENT_DRILL',
    affectedNodeOrDomain: 'SDT Panel 14 / ASA-07 Supervisory Twin',
    gSriAtDetection: 0.0291,
    sSysAtDetection: 0.0445,
    pcrMatchState: 'PCR_MATCH=TRUE',
    summary: 'Scheduled Red-Dawn airgap drill verified sub-5ms egress cutover and continuous FIPS 204 ML-DSA-65 WORM ledger anchoring.',
    remediationStatus: 'REMEDIATED',
    regulatoryScope: 'Protocol SGR-028 / SEC Rule 17a-4(f)',
    sha384Digest: '0x11ec89b43d410b279a80e1c28892110c7620a8ff31029da6'
  },
  {
    incidentId: 'GSRI-INC-2026-038',
    timestampUTC: '2026-09-29 19:22:09 UTC',
    severity: 'CRITICAL',
    category: 'SYSTEMIC_COUPLING',
    affectedNodeOrDomain: 'CD-09 / Cross-Clearing HFT Mesh',
    gSriAtDetection: 0.0462,
    sSysAtDetection: 0.0811,
    pcrMatchState: 'PCR_MATCH=TRUE',
    summary: 'Correlated cross-institution liquidity model feedback loop detected; automated throttle engaged and quorum notified under DORA Art. 19.',
    remediationStatus: 'MONITORING',
    regulatoryScope: 'Basel III/IV BCBS 239 / DORA Art. 19 / FSOC',
    sha384Digest: '0x55bc3281cda90518fe49120c11ec89b43d410b278a9010de'
  }
];

export function exportGsriIncidentReportCSV(params: {
  incidents: GsriIncidentRecord[];
  role: UserRole;
  computeMode: string;
}): string {
  const headers = [
    'Incident_ID',
    'Timestamp_UTC',
    'Severity',
    'Category',
    'Affected_Node_Or_Domain',
    'G_SRI_At_Detection',
    'S_sys_At_Detection',
    'PCR_Match_State',
    'Remediation_Status',
    'Regulatory_Scope',
    'Summary',
    'SHA384_Digest',
    'Filing_Reference',
    'Exported_By_Role',
    'Compute_Regime'
  ];

  const rows = params.incidents.map((inc) =>
    [
      inc.incidentId,
      inc.timestampUTC,
      inc.severity,
      inc.category,
      inc.affectedNodeOrDomain,
      inc.gSriAtDetection.toFixed(4),
      inc.sSysAtDetection.toFixed(4),
      inc.pcrMatchState,
      inc.remediationStatus,
      inc.regulatoryScope,
      inc.summary,
      inc.sha384Digest,
      FILING_METADATA.filingReference,
      params.role.toUpperCase(),
      params.computeMode
    ].map(escapeCsvCell)
  );

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const fileName = `GIEN-GSRI-INCIDENT-REPORT-${new Date().toISOString().slice(0, 10)}.csv`;

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return fileName;
}

export function exportGsriIncidentReportJSON(params: {
  incidents: GsriIncidentRecord[];
  role: UserRole;
  computeMode: string;
}): string {
  const payload = {
    reportType: 'GIEN_GSRI_INCIDENT_REPORT',
    schemaVersion: '1.1.2',
    generatedAtUTC: new Date().toISOString(),
    filingReference: FILING_METADATA.filingReference,
    merkleRootAnchor: FILING_METADATA.merkleRoot,
    exportedByRole: params.role.toUpperCase(),
    computeRegime: params.computeMode,
    summaryStatistics: {
      totalIncidents: params.incidents.length,
      criticalCount: params.incidents.filter((i) => i.severity === 'CRITICAL').length,
      highCount: params.incidents.filter((i) => i.severity === 'HIGH').length,
      remediatedCount: params.incidents.filter((i) => i.remediationStatus === 'REMEDIATED').length,
      containedCount: params.incidents.filter((i) => i.remediationStatus === 'CONTAINED').length,
      maxGsriRecorded: Math.max(...params.incidents.map((i) => i.gSriAtDetection), 0),
      maxSSysRecorded: Math.max(...params.incidents.map((i) => i.sSysAtDetection), 0)
    },
    incidents: params.incidents
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8;'
  });
  const url = URL.createObjectURL(blob);
  const fileName = `GIEN-GSRI-INCIDENT-REPORT-${new Date().toISOString().slice(0, 10)}.json`;

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return fileName;
}

