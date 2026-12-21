import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  User as FirebaseUser
} from 'firebase/auth';
import {
  collection,
  doc,
  setDoc,
  updateDoc,
  onSnapshot,
  query,
  where,
  serverTimestamp
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { UserRole, GIENPhase, RiskIndexItem, SystemStatus } from '../types/gien';
import { RISK_INDICES_DATA, RTEE_ATTESTATION_NODES } from '../data/gienData';

export interface AlertNotification {
  id: string;
  severity: 'CRITICAL' | 'ELEVATED' | 'NOMINAL';
  title: string;
  description: string;
  timestampUTC: string;
  acknowledged: boolean;
  source: string;
}

export interface RiskThresholdToast {
  id: string;
  indexId: string;
  symbol: string;
  indexName: string;
  recordedValue: number;
  thresholdValue: number;
  severity: 'CRITICAL' | 'ELEVATED';
  remediationTrigger: string;
  regulatoryMappings: string[];
  timestampUTC: string;
}

export interface SupervisoryNote {
  id: string;
  timestampUTC: string;
  pagePath: string;
  pageTitle: string;
  authorRole: UserRole;
  category: 'OBSERVATION' | 'DIRECTIVE' | 'ESCALATION' | 'ATTESTATION_NOTE';
  severity: 'NOMINAL' | 'ELEVATED' | 'CRITICAL';
  transcript: string;
  referencedEntity?: string;
  pqcSignatureHash: string;
  voiceRecorded: boolean;
}

export type AuditEventType =
  | 'USER_INTERVENTION'
  | 'COMPLIANCE_MODIFICATION'
  | 'BRIEFING_ACCESS'
  | 'POLICY_DIFF_RATIFICATION';

export interface GienAuditLogEntry {
  id: string;
  userId: string;
  eventType: AuditEventType;
  actorRole: UserRole;
  severity: 'NOMINAL' | 'ELEVATED' | 'CRITICAL';
  targetResource: string;
  actionSummary: string;
  pqcSignatureHash: string;
  timestampUTC: string;
  acknowledged: boolean;
  persistedInFirestore?: boolean;
}

export interface RteeNodeTelemetryRecord {
  nodeId: string;
  userId: string;
  nodeType: 'RTEE' | 'TEE' | 'vTPM';
  platform: string;
  attestationLatencyMs: number;
  vtpmCoherencePct: number;
  attestationStatus: 'VALID' | 'DEGRADED' | 'CRITICAL';
  pcrDigest: string;
  timestampUTC: string;
  persistedInFirestore?: boolean;
}

export interface RteeTelemetryAlert {
  id: string;
  nodeId: string;
  nodeType: 'RTEE' | 'TEE' | 'vTPM';
  platform: string;
  metricType: 'ATTESTATION_LATENCY' | 'VTPM_COHERENCE';
  recordedValue: number;
  safetyThreshold: number;
  unit: 'ms' | '%';
  severity: 'ELEVATED' | 'CRITICAL';
  remediationAction: string;
  timestampUTC: string;
  detectedViaFirestore: boolean;
}

export const RTEE_SAFETY_THRESHOLDS = {
  maxAttestationLatencyMs: 25.0,
  warnAttestationLatencyMs: 18.0,
  minVtpmCoherencePct: 99.0,
  warnVtpmCoherencePct: 99.5
};

export interface PromptArchitectTelemetrySnapshot {
  activeTemplateId: string;
  activeTemplateName: string;
  branch: string;
  safetyScore: number;
  opaPassPct: number;
  predictedSSys: number;
  predictedGSri: number;
  versionCount: number;
  oscalExportCount: number;
  sandboxRunCount: number;
  lastSandboxMode: 'live-gemini' | 'fallback-simulated' | 'offline-mock' | 'idle';
  lastSandboxModel: string;
  lastSandboxLatencyMs: number;
  jurisdictions: string[];
  lastUpdatedUTC: string;
}

interface GovernanceContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  phase: GIENPhase;
  setPhase: (phase: GIENPhase) => void;
  computeMode: 'BASELINE' | 'ELEVATED';
  setComputeMode: (mode: 'BASELINE' | 'ELEVATED') => void;
  evaluationWindow: string;
  alerts: AlertNotification[];
  acknowledgeAlert: (id: string) => void;
  dismissAlert: (id: string) => void;
  isAlertDrawerOpen: boolean;
  setIsAlertDrawerOpen: (open: boolean) => void;
  selectedDomainId: string | null;
  setSelectedDomainId: (id: string | null) => void;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: (collapsed: boolean) => void;
  supervisoryNotes: SupervisoryNote[];
  addSupervisoryNote: (note: Omit<SupervisoryNote, 'id' | 'timestampUTC' | 'pqcSignatureHash'>) => SupervisoryNote;
  deleteSupervisoryNote: (id: string) => void;
  updateSupervisoryNote: (id: string, transcript: string) => void;
  isDictationModalOpen: boolean;
  setIsDictationModalOpen: (open: boolean) => void;
  // Real-time systemic risk threshold monitoring & toast notifications
  liveRiskIndices: RiskIndexItem[];
  toastAlerts: RiskThresholdToast[];
  dismissToastAlert: (id: string) => void;
  triggerSimulatedIndexBreach: (indexId?: string) => void;
  resetRiskIndicesToNominal: () => void;
  thresholdSensitivity: number;
  setThresholdSensitivity: (multiplier: number) => void;
  customIndexThresholds: Record<string, number>;
  updateCustomIndexThreshold: (indexId: string, newThreshold: number) => void;
  updateMultipleIndexThresholds: (updates: Record<string, number>) => void;
  resetCustomIndexThresholds: () => void;
  overallGovernancePosture: SystemStatus;
  breachedIndicesCount: number;
  // Firestore Persistent Audit Log & Auth
  currentUser: FirebaseUser | null;
  isAuthReady: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  auditLogs: GienAuditLogEntry[];
  recordAuditEvent: (params: {
    eventType: AuditEventType;
    severity?: 'NOMINAL' | 'ELEVATED' | 'CRITICAL';
    targetResource: string;
    actionSummary: string;
  }) => Promise<GienAuditLogEntry>;
  acknowledgeAuditLog: (logId: string) => Promise<void>;
  syncLocalAuditLogsToFirestore: () => Promise<number>;
  // Real-time Firestore RTEE Attestation Latency & vTPM Coherence Monitor
  rteeNodesTelemetry: RteeNodeTelemetryRecord[];
  rteeAlerts: RteeTelemetryAlert[];
  dismissRteeAlert: (id: string) => void;
  triggerRteeLatencyAnomaly: (nodeId?: string) => Promise<void>;
  triggerVtpmCoherenceDrop: (nodeId?: string) => Promise<void>;
  restoreRteeNodesToNominal: () => Promise<void>;
  syncRteeNodesToFirestore: () => Promise<number>;
  // Live PromptArchitect -> GIEN Telemetry Coupling
  promptArchitectTelemetry: PromptArchitectTelemetrySnapshot;
  updatePromptArchitectTelemetry: (patch: Partial<PromptArchitectTelemetrySnapshot>) => void;
}

function computePqcHash(seedText: string): string {
  let hashSeed = 0x811c9dc5;
  for (let i = 0; i < seedText.length; i++) {
    hashSeed ^= seedText.charCodeAt(i);
    hashSeed = Math.imul(hashSeed, 0x01000193);
  }
  const hexPart = Math.abs(hashSeed).toString(16).padStart(8, '0');
  const extraPart = Array.from({ length: 5 }, (_, idx) =>
    Math.abs(Math.imul(hashSeed ^ (idx + 19), 0x45d9f3b)).toString(16).padStart(8, '0')
  ).join('');
  return `0x${(hexPart + extraPart).substring(0, 48).replace(/[^a-fA-F0-9]/g, 'a')}`;
}

function sanitizeDocId(rawId: string): string {
  return rawId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120) || `audit-${Date.now()}`;
}

const INITIAL_AUDIT_LOGS: GienAuditLogEntry[] = [
  {
    id: 'audit-20261001-085912',
    userId: 'gien-supervisory-node-01',
    eventType: 'BRIEFING_ACCESS',
    actorRole: 'regulator',
    severity: 'NOMINAL',
    targetResource: '/dashboard (SGR-028-CFE-2026-07-001)',
    actionSummary: 'Supervisory College Observer accessed 24-Hour Daily Supervisory Brief and verified Merkle state root 0x4f8eb920c810d7a8.',
    pqcSignatureHash: '0x8f43a0e1c28892110cba4839de01aaef910243be12998a41',
    timestampUTC: '2026-10-01 08:59:12 UTC',
    acknowledged: true,
    persistedInFirestore: false
  },
  {
    id: 'audit-20261001-085430',
    userId: 'gien-supervisory-node-01',
    eventType: 'COMPLIANCE_MODIFICATION',
    actorRole: 'engineer',
    severity: 'ELEVATED',
    targetResource: 'CD-04 / GIEN-ZTAI-02 (DORA Art. 9)',
    actionSummary: 'Updated OSCAL 1.1.2 SSP assessment-results for confidential compute speculative decoding patch rollout (89.0% socket saturation across 16,856 RTEE nodes).',
    pqcSignatureHash: '0x4f8eb920c810d7a83c7b2e9871034baec981fca58912cde4',
    timestampUTC: '2026-10-01 08:54:30 UTC',
    acknowledged: true,
    persistedInFirestore: false
  },
  {
    id: 'audit-20261001-084805',
    userId: 'gien-supervisory-node-01',
    eventType: 'POLICY_DIFF_RATIFICATION',
    actorRole: 'regulator',
    severity: 'NOMINAL',
    targetResource: 'Constitutional Invariant CI-001 (v1.2 -> CFE-1.0)',
    actionSummary: 'Ratified TLA+ specification update tightening hardware FIDO2 Level-3 kill-switch actuation bound from 25.0 ms to 8.4 ms under Protocol SGR-028.',
    pqcSignatureHash: '0x11ec89b4317654ac90987211bfabce114400298ea1039871',
    timestampUTC: '2026-10-01 08:48:05 UTC',
    acknowledged: true,
    persistedInFirestore: false
  },
  {
    id: 'audit-20261001-083519',
    userId: 'gien-supervisory-node-01',
    eventType: 'USER_INTERVENTION',
    actorRole: 'executive',
    severity: 'NOMINAL',
    targetResource: 'Agent AGENT-SYS-03 (AP-Tokyo-H100CC-02)',
    actionSummary: 'Verified constitutional steering vector clamping after transient Wasserstein-1 semantic drift (3.42%) during Tokyo-London market overlap.',
    pqcSignatureHash: '0x77ee9012cd4981aefba65203912daff908123bcdef541298',
    timestampUTC: '2026-10-01 08:35:19 UTC',
    acknowledged: false,
    persistedInFirestore: false
  }
];

const INITIAL_SUPERVISORY_NOTES: SupervisoryNote[] = [
  {
    id: 'note-01',
    timestampUTC: '2026-10-01 08:42:19 UTC',
    pagePath: '/dashboard',
    pageTitle: 'Supervisory Brief',
    authorRole: 'regulator',
    category: 'ATTESTATION_NOTE',
    severity: 'NOMINAL',
    transcript: 'Verified 08:00 UTC Supervisory College archive transmission under Protocol SGR-028. Dual ML-DSA-65 and SLH-DSA-SHAKE-256f signatures match Merkle root 0x4f8eb920c810d7a8. Residual speculative decoding vulnerability GIEN-ZTAI-02 at 89% microcode saturation; recommend maintaining continuous Panel 14 differential cache telemetry until 100% socket closure on 2026-10-03.',
    referencedEntity: 'SGR-028 / GIEN-ZTAI-02',
    pqcSignatureHash: '0x7c41f902e8b12a0944d8f2019c83e1a0b74921e08a31d4f2',
    voiceRecorded: true
  },
  {
    id: 'note-02',
    timestampUTC: '2026-10-01 08:51:04 UTC',
    pagePath: '/risk-indices',
    pageTitle: 'Systemic Risk Telemetry',
    authorRole: 'engineer',
    category: 'OBSERVATION',
    severity: 'NOMINAL',
    transcript: 'Cross-index Jacobian coupling between S_sys (0.0412) and G-SRI (0.0284) remained bounded at ρ = 0.84 during the Tokyo-London liquidity handover. Autonomous agent semantic drift Δ_drift peaked at 3.42% on AGENT-SYS-03 before constitutional steering vectors restored baseline equilibrium.',
    referencedEntity: 'S_sys × G-SRI / AGENT-SYS-03',
    pqcSignatureHash: '0x3a98d1204f7c11e98230ab45c60129fe83910cb21940ae11',
    voiceRecorded: true
  },
  {
    id: 'note-03',
    timestampUTC: '2026-10-01 08:56:33 UTC',
    pagePath: '/dashboard',
    pageTitle: 'Supervisory Brief',
    authorRole: 'executive',
    category: 'DIRECTIVE',
    severity: 'ELEVATED',
    transcript: 'Board Risk Committee notes zero capital surcharge impact under Basel IV Pillar 2 ICAAP. Directing DevSecOps engineering leads to prioritize the remaining 2,084 backup confidential compute enclaves for GIEN-ZTAI-02 microcode patching ahead of the 23:59 UTC WORM archive seal.',
    referencedEntity: 'Basel IV ICAAP / GIEN-ZTAI-02',
    pqcSignatureHash: '0x91e4b82c7710a3f56021d89c44120fa78e3210b9c4821d08',
    voiceRecorded: true
  }
];

const INITIAL_ALERTS: AlertNotification[] = [
  {
    id: 'alt-01',
    severity: 'ELEVATED',
    title: 'GIEN-ZTAI-02 Patch Attestation in Progress',
    description: 'Hardware microcode constant-time patch deployed to 89% of confidential TEE partitions. 11% remaining on non-critical backup nodes.',
    timestampUTC: '2026-10-01 08:35:12 UTC',
    acknowledged: false,
    source: 'Hardware Confidential Compute Monitor'
  },
  {
    id: 'alt-02',
    severity: 'NOMINAL',
    title: 'Supervisory College Archive Transmission Confirmed',
    description: 'Merkle root 0x4f8eb920... verified and dual-signed with NIST FIPS 204 ML-DSA-87 and SLH-DSA-SHAKE-256f.',
    timestampUTC: '2026-10-01 08:15:00 UTC',
    acknowledged: false,
    source: 'Unified Supervisory Control Plane v3.0'
  }
];

const INITIAL_RTEE_TELEMETRY: RteeNodeTelemetryRecord[] = RTEE_ATTESTATION_NODES.map(
  (node, idx) => ({
    nodeId: node.nodeId,
    userId: 'gien-supervisory-node-01',
    nodeType: node.type === 'TPM' ? 'vTPM' : node.type,
    platform: node.platform,
    attestationLatencyMs: [6.4, 7.1, 8.2, 5.9, 9.4][idx] ?? 7.5,
    vtpmCoherencePct: node.coherenceScore,
    attestationStatus: 'VALID',
    pcrDigest: node.pcrValuesSummary,
    timestampUTC: `${node.lastQuoteUTC} UTC`,
    persistedInFirestore: false
  })
);

const GovernanceContext = createContext<GovernanceContextType | undefined>(undefined);

export const GovernanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<UserRole>('regulator');
  const [phase, setPhase] = useState<GIENPhase>('VI-δ');
  const [computeMode, setComputeMode] = useState<'BASELINE' | 'ELEVATED'>('BASELINE');
  const [evaluationWindow] = useState<string>('24-Hour Evaluation Window: 2026-10-01 09:00 UTC');
  const [alerts, setAlerts] = useState<AlertNotification[]>(INITIAL_ALERTS);
  const [isAlertDrawerOpen, setIsAlertDrawerOpen] = useState<boolean>(false);
  const [selectedDomainId, setSelectedDomainId] = useState<string | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);

  const [supervisoryNotes, setSupervisoryNotes] = useState<SupervisoryNote[]>(() => {
    try {
      const saved = localStorage.getItem('gien_supervisory_notes');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_SUPERVISORY_NOTES;
  });
  const [isDictationModalOpen, setIsDictationModalOpen] = useState<boolean>(false);

  // Real-time Systemic Risk Indices & Threshold Notification State
  const [customIndexThresholds, setCustomIndexThresholds] = useState<Record<string, number>>(() => {
    const defaults: Record<string, number> = {};
    RISK_INDICES_DATA.forEach((item) => {
      defaults[item.id] = item.threshold;
    });
    try {
      const saved = localStorage.getItem('gien_custom_index_thresholds');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return { ...defaults, ...parsed };
        }
      }
    } catch {
      // ignore
    }
    return defaults;
  });
  const [liveRiskIndices, setLiveRiskIndices] = useState<RiskIndexItem[]>(RISK_INDICES_DATA);
  const [toastAlerts, setToastAlerts] = useState<RiskThresholdToast[]>([]);
  const [thresholdSensitivity, setThresholdSensitivity] = useState<number>(1.0);

  // Firebase Auth & Firestore Audit Log State
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [isAuthReady, setIsAuthReady] = useState<boolean>(false);
  const [localAuditLogs, setLocalAuditLogs] = useState<GienAuditLogEntry[]>(() => {
    try {
      const saved = localStorage.getItem('gien_audit_logs_worm');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_AUDIT_LOGS;
  });
  const [firestoreAuditLogs, setFirestoreAuditLogs] = useState<GienAuditLogEntry[]>([]);

  // Real-Time Firestore RTEE Attestation Latency & vTPM Coherence State
  const [localRteeNodes, setLocalRteeNodes] = useState<RteeNodeTelemetryRecord[]>(
    INITIAL_RTEE_TELEMETRY
  );
  const [firestoreRteeNodes, setFirestoreRteeNodes] = useState<RteeNodeTelemetryRecord[]>([]);
  const [rteeAlerts, setRteeAlerts] = useState<RteeTelemetryAlert[]>([]);

  // Live PromptArchitect -> GIEN Governance Telemetry Bridge
  const [promptArchitectTelemetry, setPromptArchitectTelemetry] =
    useState<PromptArchitectTelemetrySnapshot>(() => {
      const defaults: PromptArchitectTelemetrySnapshot = {
        activeTemplateId: 'tpl_blog_ideas',
        activeTemplateName: 'Blog Ideas & Executive Governance Draft',
        branch: 'main',
        safetyScore: 95,
        opaPassPct: 100,
        predictedSSys: 0.038,
        predictedGSri: 0.027,
        versionCount: 3,
        oscalExportCount: 0,
        sandboxRunCount: 0,
        lastSandboxMode: 'idle',
        lastSandboxModel: 'Gemini 4 Hydrogen',
        lastSandboxLatencyMs: 0,
        jurisdictions: ['EU-AI-ACT', 'DORA', 'SEC-17A-4'],
        lastUpdatedUTC: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      };
      try {
        const saved = localStorage.getItem('gien_pa_live_telemetry_v1');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && typeof parsed === 'object') {
            return { ...defaults, ...parsed };
          }
        }
      } catch {
        // ignore
      }
      return defaults;
    });

  const updatePromptArchitectTelemetry = useCallback(
    (patch: Partial<PromptArchitectTelemetrySnapshot>) => {
      setPromptArchitectTelemetry((prev) => {
        const next: PromptArchitectTelemetrySnapshot = {
          ...prev,
          ...patch,
          lastUpdatedUTC: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
        };
        try {
          localStorage.setItem('gien_pa_live_telemetry_v1', JSON.stringify(next));
        } catch {
          // ignore storage errors
        }
        return next;
      });
    },
    []
  );

  const rteeNodesTelemetry = useMemo(() => {
    const map = new Map<string, RteeNodeTelemetryRecord>();
    localRteeNodes.forEach((n) => map.set(n.nodeId, n));
    firestoreRteeNodes.forEach((n) =>
      map.set(n.nodeId, { ...n, persistedInFirestore: true })
    );
    return Array.from(map.values());
  }, [localRteeNodes, firestoreRteeNodes]);

  // Combine Firestore logs + local logs (deduplicated by ID, sorted newest first)
  const auditLogs = useMemo(() => {
    const map = new Map<string, GienAuditLogEntry>();
    localAuditLogs.forEach((item) => map.set(item.id, item));
    firestoreAuditLogs.forEach((item) =>
      map.set(item.id, { ...item, persistedInFirestore: true })
    );
    return Array.from(map.values()).sort((a, b) =>
      b.timestampUTC.localeCompare(a.timestampUTC)
    );
  }, [localAuditLogs, firestoreAuditLogs]);

  // Persist local audit log mirror
  useEffect(() => {
    try {
      localStorage.setItem('gien_audit_logs_worm', JSON.stringify(localAuditLogs));
    } catch {
      // ignore
    }
  }, [localAuditLogs]);

  // Monitor Firebase Auth state & ensure parent /users/{userId} doc exists for Master Gate
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setIsAuthReady(true);

      if (user && user.emailVerified) {
        const userPath = `users/${user.uid}`;
        try {
          await setDoc(
            doc(db, 'users', user.uid),
            {
              userId: user.uid,
              displayName: (user.displayName || 'GIEN Supervisory Operator').slice(0, 120),
              activePersonaRole: role,
              updatedAt: serverTimestamp()
            },
            { merge: true }
          );
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, userPath);
        }
      } else {
        setFirestoreAuditLogs([]);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // Attach real-time Firestore onSnapshot listener when authenticated
  useEffect(() => {
    if (!isAuthReady || !currentUser || !currentUser.emailVerified) {
      return;
    }

    const auditCollectionPath = `users/${currentUser.uid}/audit_logs`;
    const q = query(
      collection(db, auditCollectionPath),
      where('userId', '==', currentUser.uid)
    );

    const unsubscribeSnapshot = onSnapshot(
      q,
      (snapshot) => {
        const docs: GienAuditLogEntry[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: String(d.id || docSnap.id),
            userId: String(d.userId || currentUser.uid),
            eventType: (d.eventType as AuditEventType) || 'USER_INTERVENTION',
            actorRole: (d.actorRole as UserRole) || 'regulator',
            severity: (d.severity as 'NOMINAL' | 'ELEVATED' | 'CRITICAL') || 'NOMINAL',
            targetResource: String(d.targetResource || '/dashboard'),
            actionSummary: String(d.actionSummary || ''),
            pqcSignatureHash: String(d.pqcSignatureHash || '0x0000000000'),
            timestampUTC: String(d.timestampUTC || ''),
            acknowledged: Boolean(d.acknowledged),
            persistedInFirestore: true
          };
        });
        setFirestoreAuditLogs(docs);
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, auditCollectionPath);
      }
    );

    return () => unsubscribeSnapshot();
  }, [isAuthReady, currentUser]);

  // Attach real-time Firestore onSnapshot listener for RTEE node attestation latency & vTPM coherence
  useEffect(() => {
    if (!isAuthReady || !currentUser || !currentUser.emailVerified) {
      setFirestoreRteeNodes([]);
      return;
    }

    const rteeCollectionPath = `users/${currentUser.uid}/rtee_telemetry`;
    const rteeQuery = query(
      collection(db, rteeCollectionPath),
      where('userId', '==', currentUser.uid)
    );

    const unsubscribeRtee = onSnapshot(
      rteeQuery,
      (snapshot) => {
        const docs: RteeNodeTelemetryRecord[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          const lat = Number(d.attestationLatencyMs ?? 7.5);
          const coh = Number(d.vtpmCoherencePct ?? 100.0);
          let evaluatedStatus: 'VALID' | 'DEGRADED' | 'CRITICAL' = 'VALID';
          if (
            lat > RTEE_SAFETY_THRESHOLDS.maxAttestationLatencyMs ||
            coh < RTEE_SAFETY_THRESHOLDS.minVtpmCoherencePct
          ) {
            evaluatedStatus = 'CRITICAL';
          } else if (
            lat > RTEE_SAFETY_THRESHOLDS.warnAttestationLatencyMs ||
            coh < RTEE_SAFETY_THRESHOLDS.warnVtpmCoherencePct
          ) {
            evaluatedStatus = 'DEGRADED';
          }

          return {
            nodeId: String(d.nodeId || docSnap.id),
            userId: String(d.userId || currentUser.uid),
            nodeType: (d.nodeType as 'RTEE' | 'TEE' | 'vTPM') || 'RTEE',
            platform: String(d.platform || 'Confidential Compute Enclave'),
            attestationLatencyMs: lat,
            vtpmCoherencePct: coh,
            attestationStatus: evaluatedStatus,
            pcrDigest: String(d.pcrDigest || 'PCR0-7: 0x9a8f...'),
            timestampUTC: String(d.timestampUTC || ''),
            persistedInFirestore: true
          };
        });

        setFirestoreRteeNodes(docs);

        // Evaluate incoming Firestore snapshot for RTEE latency or vTPM coherence safety breaches
        docs.forEach((node) => {
          if (node.attestationLatencyMs > RTEE_SAFETY_THRESHOLDS.maxAttestationLatencyMs) {
            const alertId = `rtee-lat-${node.nodeId}-${node.attestationLatencyMs}`;
            setRteeAlerts((prev) => {
              if (prev.some((a) => a.id === alertId)) return prev;
              return [
                {
                  id: alertId,
                  nodeId: node.nodeId,
                  nodeType: node.nodeType,
                  platform: node.platform,
                  metricType: 'ATTESTATION_LATENCY',
                  recordedValue: node.attestationLatencyMs,
                  safetyThreshold: RTEE_SAFETY_THRESHOLDS.maxAttestationLatencyMs,
                  unit: 'ms',
                  severity: 'CRITICAL',
                  remediationAction:
                    'Isolate enclave workload, rotate MKTME/RMP session keys, and re-verify silicon root quote.',
                  timestampUTC: node.timestampUTC,
                  detectedViaFirestore: true
                },
                ...prev.slice(0, 5)
              ];
            });
          }

          if (node.vtpmCoherencePct < RTEE_SAFETY_THRESHOLDS.minVtpmCoherencePct) {
            const alertId = `rtee-coh-${node.nodeId}-${node.vtpmCoherencePct}`;
            setRteeAlerts((prev) => {
              if (prev.some((a) => a.id === alertId)) return prev;
              return [
                {
                  id: alertId,
                  nodeId: node.nodeId,
                  nodeType: node.nodeType,
                  platform: node.platform,
                  metricType: 'VTPM_COHERENCE',
                  recordedValue: node.vtpmCoherencePct,
                  safetyThreshold: RTEE_SAFETY_THRESHOLDS.minVtpmCoherencePct,
                  unit: '%',
                  severity: 'CRITICAL',
                  remediationAction:
                    'Halt PCR-17/18 divergence, flush vTPM NVRAM quote cache, and enforce quorum re-attestation.',
                  timestampUTC: node.timestampUTC,
                  detectedViaFirestore: true
                },
                ...prev.slice(0, 5)
              ];
            });
          }
        });
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, rteeCollectionPath);
      }
    );

    return () => unsubscribeRtee();
  }, [isAuthReady, currentUser]);

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const signOutUser = async () => {
    await signOut(auth);
  };

  // Core function to record a GIEN supervisory audit event to Firestore & local WORM mirror
  const recordAuditEvent = useCallback(
    async (params: {
      eventType: AuditEventType;
      severity?: 'NOMINAL' | 'ELEVATED' | 'CRITICAL';
      targetResource: string;
      actionSummary: string;
    }): Promise<GienAuditLogEntry> => {
      const now = new Date();
      const isoTime = now.toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
      const cleanId = sanitizeDocId(`audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`);
      const uid = currentUser?.uid ? sanitizeDocId(currentUser.uid) : 'gien-supervisory-node-01';
      const safeTarget = (params.targetResource || '/dashboard').trim().slice(0, 200);
      const safeSummary = (params.actionSummary || 'Supervisory action recorded').trim().slice(0, 2000);
      const sev = params.severity || 'NOMINAL';
      const pqcHash = computePqcHash(`${cleanId}|${uid}|${params.eventType}|${safeTarget}|${isoTime}`);

      const entry: GienAuditLogEntry = {
        id: cleanId,
        userId: uid,
        eventType: params.eventType,
        actorRole: role,
        severity: sev,
        targetResource: safeTarget,
        actionSummary: safeSummary,
        pqcSignatureHash: pqcHash,
        timestampUTC: isoTime,
        acknowledged: false,
        persistedInFirestore: Boolean(currentUser && currentUser.emailVerified)
      };

      setLocalAuditLogs((prev) => [entry, ...prev.slice(0, 99)]);

      if (currentUser && currentUser.emailVerified) {
        const userDocPath = `users/${currentUser.uid}`;
        const logDocPath = `users/${currentUser.uid}/audit_logs/${cleanId}`;
        try {
          // Ensure parent user document exists first (Master Gate requirement)
          await setDoc(
            doc(db, 'users', currentUser.uid),
            {
              userId: currentUser.uid,
              displayName: (currentUser.displayName || 'GIEN Supervisory Operator').slice(0, 120),
              activePersonaRole: role,
              updatedAt: serverTimestamp()
            },
            { merge: true }
          );

          await setDoc(doc(db, 'users', currentUser.uid, 'audit_logs', cleanId), {
            id: cleanId,
            userId: currentUser.uid,
            eventType: params.eventType,
            actorRole: role,
            severity: sev,
            targetResource: safeTarget,
            actionSummary: safeSummary,
            pqcSignatureHash: pqcHash,
            timestampUTC: isoTime,
            acknowledged: false,
            createdAt: serverTimestamp()
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, logDocPath || userDocPath);
        }
      }

      return entry;
    },
    [currentUser, role]
  );

  const acknowledgeAuditLog = async (logId: string) => {
    setLocalAuditLogs((prev) =>
      prev.map((item) => (item.id === logId ? { ...item, acknowledged: true } : item))
    );

    if (currentUser && currentUser.emailVerified) {
      const logDocPath = `users/${currentUser.uid}/audit_logs/${logId}`;
      const existsInFirestore = firestoreAuditLogs.some((f) => f.id === logId);
      if (existsInFirestore) {
        try {
          await updateDoc(doc(db, 'users', currentUser.uid, 'audit_logs', logId), {
            acknowledged: true,
            updatedAt: serverTimestamp()
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, logDocPath);
        }
      }
    }
  };

  const syncLocalAuditLogsToFirestore = async (): Promise<number> => {
    if (!currentUser || !currentUser.emailVerified) return 0;
    const unsynced = auditLogs.filter((l) => !l.persistedInFirestore);
    let count = 0;

    try {
      await setDoc(
        doc(db, 'users', currentUser.uid),
        {
          userId: currentUser.uid,
          displayName: (currentUser.displayName || 'GIEN Supervisory Operator').slice(0, 120),
          activePersonaRole: role,
          updatedAt: serverTimestamp()
        },
        { merge: true }
      );

      for (const item of unsynced) {
        const cleanId = sanitizeDocId(item.id);
        await setDoc(doc(db, 'users', currentUser.uid, 'audit_logs', cleanId), {
          id: cleanId,
          userId: currentUser.uid,
          eventType: item.eventType,
          actorRole: item.actorRole,
          severity: item.severity,
          targetResource: item.targetResource.slice(0, 200),
          actionSummary: item.actionSummary.slice(0, 2000),
          pqcSignatureHash: item.pqcSignatureHash,
          timestampUTC: item.timestampUTC.slice(0, 64),
          acknowledged: Boolean(item.acknowledged),
          createdAt: serverTimestamp()
        });
        count++;
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}/audit_logs`);
    }
    return count;
  };

  // Store role in localStorage for session preservation
  useEffect(() => {
    const savedRole = localStorage.getItem('gien_role') as UserRole;
    if (savedRole && ['regulator', 'engineer', 'executive', 'educational'].includes(savedRole)) {
      setRole(savedRole);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('gien_supervisory_notes', JSON.stringify(supervisoryNotes));
    } catch {
      // Ignore storage quota errors
    }
  }, [supervisoryNotes]);

  // Evaluate indices when thresholdSensitivity or customIndexThresholds changes
  useEffect(() => {
    try {
      localStorage.setItem(
        'gien_custom_index_thresholds',
        JSON.stringify(customIndexThresholds)
      );
    } catch {
      // ignore
    }

    setLiveRiskIndices((prev) => {
      const updated = prev.map((item) => {
        const customBaseThreshold =
          customIndexThresholds[item.id] !== undefined
            ? customIndexThresholds[item.id]
            : item.threshold;
        const effectiveThreshold = customBaseThreshold * thresholdSensitivity;

        let newStatus: SystemStatus = 'NOMINAL';
        if (effectiveThreshold === 0) {
          if (item.currentValue > 0) newStatus = 'CRITICAL';
        } else if (item.currentValue >= effectiveThreshold) {
          newStatus = 'CRITICAL';
        } else if (item.currentValue >= effectiveThreshold * 0.78) {
          newStatus = 'ELEVATED';
        }

        const formattedLabel =
          customBaseThreshold === 0
            ? '= 0.0000'
            : customBaseThreshold < 0.0001
            ? `< ${customBaseThreshold.toExponential(1)}`
            : `< ${customBaseThreshold.toFixed(4)}`;

        return {
          ...item,
          threshold: customBaseThreshold,
          thresholdLabel: formattedLabel,
          status: newStatus
        };
      });

      const newlyCritical = updated.filter((u) => {
        const prevItem = prev.find((p) => p.id === u.id);
        return u.status === 'CRITICAL' && (!prevItem || prevItem.status !== 'CRITICAL');
      });

      if (newlyCritical.length > 0) {
        const nowUTC =
          new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
        const newToasts: RiskThresholdToast[] = newlyCritical.map((top) => ({
          id: `toast-cfg-${top.id}-${Date.now()}-${Math.floor(Math.random() * 100)}`,
          indexId: top.id,
          symbol: top.symbol,
          indexName: top.name,
          recordedValue: top.currentValue,
          thresholdValue: Number(
            (top.threshold * thresholdSensitivity).toPrecision(4)
          ),
          severity: 'CRITICAL',
          remediationTrigger: top.remediationTriggers,
          regulatoryMappings: top.regulatoryMappings,
          timestampUTC: nowUTC
        }));

        setToastAlerts((old) => [...newToasts, ...old.slice(0, 3)]);
      }

      return updated;
    });
  }, [thresholdSensitivity, customIndexThresholds]);

  const updateCustomIndexThreshold = (indexId: string, newThreshold: number) => {
    if (Number.isNaN(newThreshold) || newThreshold < 0) return;
    const targetIdx = RISK_INDICES_DATA.find((i) => i.id === indexId);
    setCustomIndexThresholds((prev) => ({
      ...prev,
      [indexId]: newThreshold
    }));

    if (targetIdx) {
      void recordAuditEvent({
        eventType: 'COMPLIANCE_MODIFICATION',
        severity: newThreshold <= targetIdx.currentValue ? 'CRITICAL' : 'NOMINAL',
        targetResource: `Threshold Config (${targetIdx.symbol})`,
        actionSummary: `Customized safety threshold for ${targetIdx.symbol} (${targetIdx.name}) to ${newThreshold} (Statutory default: ${targetIdx.threshold}).`
      });
    }
  };

  const updateMultipleIndexThresholds = (updates: Record<string, number>) => {
    setCustomIndexThresholds((prev) => ({
      ...prev,
      ...updates
    }));
    void recordAuditEvent({
      eventType: 'COMPLIANCE_MODIFICATION',
      severity: 'NOMINAL',
      targetResource: 'GIEN Systemic Risk Threshold Configuration Matrix',
      actionSummary: `Applied batch safety threshold configuration across ${Object.keys(updates).length} systemic risk indices.`
    });
  };

  const resetCustomIndexThresholds = () => {
    const defaults: Record<string, number> = {};
    RISK_INDICES_DATA.forEach((item) => {
      defaults[item.id] = item.threshold;
    });
    setCustomIndexThresholds(defaults);
    void recordAuditEvent({
      eventType: 'COMPLIANCE_MODIFICATION',
      severity: 'NOMINAL',
      targetResource: 'GIEN Systemic Risk Threshold Configuration Matrix',
      actionSummary: 'Restored all 12 systemic risk index safety thresholds to statutory GIEN Phase VI-δ defaults.'
    });
  };

  const handleSetRole = (newRole: UserRole) => {
    setRole(newRole);
    localStorage.setItem('gien_role', newRole);
    void recordAuditEvent({
      eventType: 'USER_INTERVENTION',
      severity: 'NOMINAL',
      targetResource: `Role Selector (${newRole.toUpperCase()})`,
      actionSummary: `Switched supervisory RBAC perspective to ${newRole.toUpperCase()} view.`
    });
  };

  const handleSetComputeMode = (newMode: 'BASELINE' | 'ELEVATED') => {
    setComputeMode(newMode);
    void recordAuditEvent({
      eventType: 'USER_INTERVENTION',
      severity: newMode === 'ELEVATED' ? 'ELEVATED' : 'NOMINAL',
      targetResource: `Compute Allocation Regime (${newMode})`,
      actionSummary: `Modified planetary compute regime to ${newMode}.`
    });
  };

  const acknowledgeAlert = (id: string) => {
    setAlerts((prev) =>
      prev.map((alert) => (alert.id === id ? { ...alert, acknowledged: true } : alert))
    );
    void recordAuditEvent({
      eventType: 'USER_INTERVENTION',
      severity: 'NOMINAL',
      targetResource: `Alert Stream (${id})`,
      actionSummary: `Supervisory operator acknowledged alert notification ${id}.`
    });
  };

  const dismissAlert = (id: string) => {
    setAlerts((prev) => prev.filter((alert) => alert.id !== id));
  };

  const dismissToastAlert = (id: string) => {
    setToastAlerts((prev) => prev.filter((t) => t.id !== id));
  };

  const triggerSimulatedIndexBreach = (targetIndexId?: string) => {
    const candidateIds = ['s_sys', 'p_doom', 'g_sri', 'c_sri', 'delta_drift', 'a_sri'];
    const chosenId =
      targetIndexId || candidateIds[Math.floor(Math.random() * candidateIds.length)];

    const targetBase =
      liveRiskIndices.find((i) => i.id === chosenId) ||
      RISK_INDICES_DATA.find((i) => i.id === chosenId) ||
      RISK_INDICES_DATA[0];

    const activeBaseThreshold =
      customIndexThresholds[targetBase.id] !== undefined
        ? customIndexThresholds[targetBase.id]
        : targetBase.threshold;

    const breachedValue =
      activeBaseThreshold === 0
        ? 0.0125
        : activeBaseThreshold < 0.002
        ? Number((activeBaseThreshold * 1.35).toPrecision(3))
        : Number((activeBaseThreshold * 1.18).toFixed(4));

    const nowUTC = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';

    setLiveRiskIndices((prev) =>
      prev.map((idx) => {
        if (idx.id === targetBase.id) {
          return {
            ...idx,
            currentValue: breachedValue,
            peak24h: Math.max(idx.peak24h, breachedValue),
            status: 'CRITICAL',
            history24h: [...idx.history24h.slice(1), breachedValue]
          };
        }
        return idx;
      })
    );

    const newToast: RiskThresholdToast = {
      id: `toast-${targetBase.id}-${Date.now()}`,
      indexId: targetBase.id,
      symbol: targetBase.symbol,
      indexName: targetBase.name,
      recordedValue: breachedValue,
      thresholdValue: targetBase.threshold,
      severity: 'CRITICAL',
      remediationTrigger: targetBase.remediationTriggers,
      regulatoryMappings: targetBase.regulatoryMappings,
      timestampUTC: nowUTC
    };

    setToastAlerts((prev) => [newToast, ...prev.slice(0, 3)]);

    const newAlert: AlertNotification = {
      id: `alt-breach-${Date.now()}`,
      severity: 'CRITICAL',
      title: `THRESHOLD BREACH: ${targetBase.symbol} (${targetBase.name})`,
      description: `Live telemetry recorded ${targetBase.symbol} = ${breachedValue} (exceeding GIEN safety threshold ${targetBase.thresholdLabel}). ${targetBase.remediationTriggers}`,
      timestampUTC: nowUTC,
      acknowledged: false,
      source: 'Real-Time Systemic Risk Telemetry Watchdog'
    };

    setAlerts((prev) => [newAlert, ...prev]);
    setComputeMode('ELEVATED');

    void recordAuditEvent({
      eventType: 'USER_INTERVENTION',
      severity: 'CRITICAL',
      targetResource: `Systemic Risk Index ${targetBase.symbol}`,
      actionSummary: `Threshold breach triggered on ${targetBase.symbol} (Live=${breachedValue} > Ceiling=${targetBase.threshold}). Autonomous protocol: ${targetBase.remediationTriggers}`
    });
  };

  const resetRiskIndicesToNominal = () => {
    const defaults: Record<string, number> = {};
    RISK_INDICES_DATA.forEach((item) => {
      defaults[item.id] = item.threshold;
    });
    setCustomIndexThresholds(defaults);
    setLiveRiskIndices(RISK_INDICES_DATA);
    setToastAlerts([]);
    setThresholdSensitivity(1.0);
    setComputeMode('BASELINE');

    void recordAuditEvent({
      eventType: 'USER_INTERVENTION',
      severity: 'NOMINAL',
      targetResource: 'Planetary Containment Circuit / All 12 Indices',
      actionSummary: 'Engaged autonomous containment & restored all 12 systemic risk indices to nominal baseline bounds.'
    });
  };

  const { overallGovernancePosture, breachedIndicesCount } = useMemo(() => {
    const criticalRiskCount = liveRiskIndices.filter((i) => i.status === 'CRITICAL').length;
    const elevatedRiskCount = liveRiskIndices.filter((i) => i.status === 'ELEVATED').length;
    const criticalRteeCount = rteeNodesTelemetry.filter(
      (n) => n.attestationStatus === 'CRITICAL'
    ).length;
    const degradedRteeCount = rteeNodesTelemetry.filter(
      (n) => n.attestationStatus === 'DEGRADED'
    ).length;

    let posture: SystemStatus = 'NOMINAL';
    if (criticalRiskCount > 0 || criticalRteeCount > 0) {
      posture = 'CRITICAL';
    } else if (elevatedRiskCount > 0 || degradedRteeCount > 0) {
      posture = 'ELEVATED';
    }
    return {
      overallGovernancePosture: posture,
      breachedIndicesCount:
        criticalRiskCount + elevatedRiskCount + criticalRteeCount + degradedRteeCount
    };
  }, [liveRiskIndices, rteeNodesTelemetry]);

  const dismissRteeAlert = (id: string) => {
    setRteeAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const upsertRteeNodeToFirestore = async (record: RteeNodeTelemetryRecord) => {
    if (!currentUser || !currentUser.emailVerified) return;
    const cleanNodeId = sanitizeDocId(record.nodeId);
    const docPath = `users/${currentUser.uid}/rtee_telemetry/${cleanNodeId}`;
    try {
      await setDoc(
        doc(db, 'users', currentUser.uid),
        {
          userId: currentUser.uid,
          displayName: (currentUser.displayName || 'GIEN Supervisory Operator').slice(0, 120),
          activePersonaRole: role,
          updatedAt: serverTimestamp()
        },
        { merge: true }
      );

      await setDoc(doc(db, 'users', currentUser.uid, 'rtee_telemetry', cleanNodeId), {
        nodeId: cleanNodeId,
        userId: currentUser.uid,
        nodeType: record.nodeType,
        platform: record.platform.slice(0, 160),
        attestationLatencyMs: Number(record.attestationLatencyMs),
        vtpmCoherencePct: Number(record.vtpmCoherencePct),
        attestationStatus: record.attestationStatus,
        pcrDigest: record.pcrDigest.slice(0, 128),
        timestampUTC: record.timestampUTC.slice(0, 64),
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, docPath);
    }
  };

  const triggerRteeLatencyAnomaly = async (targetNodeId?: string) => {
    const chosenId = targetNodeId || 'RTEE-INTELTDX-001';
    const baseNode =
      rteeNodesTelemetry.find((n) => n.nodeId === chosenId) || rteeNodesTelemetry[0];
    const nowUTC = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
    const spikedLatency = Number((38.4 + Math.random() * 9.2).toFixed(1));

    const updatedRecord: RteeNodeTelemetryRecord = {
      ...baseNode,
      userId: currentUser?.uid || baseNode.userId,
      attestationLatencyMs: spikedLatency,
      attestationStatus: 'CRITICAL',
      timestampUTC: nowUTC,
      persistedInFirestore: Boolean(currentUser && currentUser.emailVerified)
    };

    setLocalRteeNodes((prev) =>
      prev.map((n) => (n.nodeId === baseNode.nodeId ? updatedRecord : n))
    );

    const newRteeAlert: RteeTelemetryAlert = {
      id: `rtee-lat-${baseNode.nodeId}-${Date.now()}`,
      nodeId: baseNode.nodeId,
      nodeType: baseNode.nodeType,
      platform: baseNode.platform,
      metricType: 'ATTESTATION_LATENCY',
      recordedValue: spikedLatency,
      safetyThreshold: RTEE_SAFETY_THRESHOLDS.maxAttestationLatencyMs,
      unit: 'ms',
      severity: 'CRITICAL',
      remediationAction:
        'Isolate enclave workload, rotate MKTME/RMP session keys, and re-verify silicon root quote.',
      timestampUTC: nowUTC,
      detectedViaFirestore: Boolean(currentUser && currentUser.emailVerified)
    };

    setRteeAlerts((prev) => [newRteeAlert, ...prev.slice(0, 5)]);
    setAlerts((prev) => [
      {
        id: `alt-rtee-lat-${Date.now()}`,
        severity: 'CRITICAL',
        title: `RTEE ATTESTATION LATENCY BREACH: ${baseNode.nodeId}`,
        description: `Hardware quote latency spiked to ${spikedLatency} ms (exceeding GIEN safety ceiling ${RTEE_SAFETY_THRESHOLDS.maxAttestationLatencyMs} ms on ${baseNode.platform}).`,
        timestampUTC: nowUTC,
        acknowledged: false,
        source: 'Firestore RTEE Attestation Watchdog'
      },
      ...prev
    ]);
    setComputeMode('ELEVATED');

    await upsertRteeNodeToFirestore(updatedRecord);
    void recordAuditEvent({
      eventType: 'USER_INTERVENTION',
      severity: 'CRITICAL',
      targetResource: `${baseNode.nodeId} (${baseNode.platform})`,
      actionSummary: `Firestore RTEE monitor detected attestation latency breach: ${spikedLatency} ms > ${RTEE_SAFETY_THRESHOLDS.maxAttestationLatencyMs} ms safety ceiling.`
    });
  };

  const triggerVtpmCoherenceDrop = async (targetNodeId?: string) => {
    const chosenId = targetNodeId || 'RTEE-VTPM-SEV-089';
    const baseNode =
      rteeNodesTelemetry.find((n) => n.nodeId === chosenId) ||
      rteeNodesTelemetry[rteeNodesTelemetry.length - 1];
    const nowUTC = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
    const droppedCoherence = Number((95.4 + Math.random() * 2.1).toFixed(2));

    const updatedRecord: RteeNodeTelemetryRecord = {
      ...baseNode,
      userId: currentUser?.uid || baseNode.userId,
      vtpmCoherencePct: droppedCoherence,
      attestationStatus: 'CRITICAL',
      pcrDigest: 'PCR0: 0x1102... PCR17: DIVERGENCE_DETECTED',
      timestampUTC: nowUTC,
      persistedInFirestore: Boolean(currentUser && currentUser.emailVerified)
    };

    setLocalRteeNodes((prev) =>
      prev.map((n) => (n.nodeId === baseNode.nodeId ? updatedRecord : n))
    );

    const newRteeAlert: RteeTelemetryAlert = {
      id: `rtee-coh-${baseNode.nodeId}-${Date.now()}`,
      nodeId: baseNode.nodeId,
      nodeType: baseNode.nodeType,
      platform: baseNode.platform,
      metricType: 'VTPM_COHERENCE',
      recordedValue: droppedCoherence,
      safetyThreshold: RTEE_SAFETY_THRESHOLDS.minVtpmCoherencePct,
      unit: '%',
      severity: 'CRITICAL',
      remediationAction:
        'Halt PCR-17/18 divergence, flush vTPM NVRAM quote cache, and enforce quorum re-attestation.',
      timestampUTC: nowUTC,
      detectedViaFirestore: Boolean(currentUser && currentUser.emailVerified)
    };

    setRteeAlerts((prev) => [newRteeAlert, ...prev.slice(0, 5)]);
    setAlerts((prev) => [
      {
        id: `alt-vtpm-coh-${Date.now()}`,
        severity: 'CRITICAL',
        title: `vTPM COHERENCE DROP BREACH: ${baseNode.nodeId}`,
        description: `vTPM PCR coherence dropped to ${droppedCoherence}% (below GIEN safety floor ${RTEE_SAFETY_THRESHOLDS.minVtpmCoherencePct}% on ${baseNode.platform}).`,
        timestampUTC: nowUTC,
        acknowledged: false,
        source: 'Firestore RTEE Attestation Watchdog'
      },
      ...prev
    ]);
    setComputeMode('ELEVATED');

    await upsertRteeNodeToFirestore(updatedRecord);
    void recordAuditEvent({
      eventType: 'USER_INTERVENTION',
      severity: 'CRITICAL',
      targetResource: `${baseNode.nodeId} (${baseNode.platform})`,
      actionSummary: `Firestore RTEE monitor detected vTPM coherence drop: ${droppedCoherence}% < ${RTEE_SAFETY_THRESHOLDS.minVtpmCoherencePct}% safety floor.`
    });
  };

  const restoreRteeNodesToNominal = async () => {
    const nowUTC = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
    const restored = INITIAL_RTEE_TELEMETRY.map((item) => ({
      ...item,
      userId: currentUser?.uid || item.userId,
      timestampUTC: nowUTC,
      persistedInFirestore: Boolean(currentUser && currentUser.emailVerified)
    }));

    setLocalRteeNodes(restored);
    setRteeAlerts([]);
    setComputeMode('BASELINE');

    if (currentUser && currentUser.emailVerified) {
      for (const node of restored) {
        await upsertRteeNodeToFirestore(node);
      }
    }

    void recordAuditEvent({
      eventType: 'USER_INTERVENTION',
      severity: 'NOMINAL',
      targetResource: 'RTEE & vTPM Hardware Attestation Quorum (5/5 Nodes)',
      actionSummary:
        'Re-attested all RTEE and vTPM hardware enclaves; attestation latency (≤ 9.4 ms) and vTPM coherence (≥ 99.8%) restored to nominal bounds.'
    });
  };

  const syncRteeNodesToFirestore = async (): Promise<number> => {
    if (!currentUser || !currentUser.emailVerified) return 0;
    let count = 0;
    for (const node of rteeNodesTelemetry) {
      await upsertRteeNodeToFirestore({
        ...node,
        userId: currentUser.uid
      });
      count++;
    }
    return count;
  };

  const addSupervisoryNote = (
    noteInput: Omit<SupervisoryNote, 'id' | 'timestampUTC' | 'pqcSignatureHash'>
  ): SupervisoryNote => {
    const now = new Date();
    const isoTime = now.toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
    const pqcSignatureHash = computePqcHash(`${noteInput.transcript}|${noteInput.authorRole}|${isoTime}`);

    const newNote: SupervisoryNote = {
      ...noteInput,
      id: `note-${Date.now()}`,
      timestampUTC: isoTime,
      pqcSignatureHash
    };
    setSupervisoryNotes((prev) => [newNote, ...prev]);

    void recordAuditEvent({
      eventType: 'COMPLIANCE_MODIFICATION',
      severity: noteInput.severity,
      targetResource: `${noteInput.pageTitle} (${noteInput.referencedEntity || 'SGR-028'})`,
      actionSummary: `Anchored ${noteInput.category} supervisory note onto ${noteInput.pagePath}: "${noteInput.transcript.slice(0, 140)}..."`
    });

    return newNote;
  };

  const deleteSupervisoryNote = (id: string) => {
    setSupervisoryNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const updateSupervisoryNote = (id: string, transcript: string) => {
    setSupervisoryNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, transcript } : n))
    );
    void recordAuditEvent({
      eventType: 'COMPLIANCE_MODIFICATION',
      severity: 'NOMINAL',
      targetResource: `Supervisory Note (${id})`,
      actionSummary: `Modified supervisory observation transcript (${id}).`
    });
  };

  return (
    <GovernanceContext.Provider
      value={{
        role,
        setRole: handleSetRole,
        phase,
        setPhase,
        computeMode,
        setComputeMode: handleSetComputeMode,
        evaluationWindow,
        alerts,
        acknowledgeAlert,
        dismissAlert,
        isAlertDrawerOpen,
        setIsAlertDrawerOpen,
        selectedDomainId,
        setSelectedDomainId,
        isSidebarCollapsed,
        setIsSidebarCollapsed,
        supervisoryNotes,
        addSupervisoryNote,
        deleteSupervisoryNote,
        updateSupervisoryNote,
        isDictationModalOpen,
        setIsDictationModalOpen,
        liveRiskIndices,
        toastAlerts,
        dismissToastAlert,
        triggerSimulatedIndexBreach,
        resetRiskIndicesToNominal,
        thresholdSensitivity,
        setThresholdSensitivity,
        customIndexThresholds,
        updateCustomIndexThreshold,
        updateMultipleIndexThresholds,
        resetCustomIndexThresholds,
        overallGovernancePosture,
        breachedIndicesCount,
        currentUser,
        isAuthReady,
        signInWithGoogle,
        signOutUser,
        auditLogs,
        recordAuditEvent,
        acknowledgeAuditLog,
        syncLocalAuditLogsToFirestore,
        rteeNodesTelemetry,
        rteeAlerts,
        dismissRteeAlert,
        triggerRteeLatencyAnomaly,
        triggerVtpmCoherenceDrop,
        restoreRteeNodesToNominal,
        syncRteeNodesToFirestore,
        promptArchitectTelemetry,
        updatePromptArchitectTelemetry
      }}
    >
      {children}
    </GovernanceContext.Provider>
  );
};

export const useGovernance = (): GovernanceContextType => {
  const context = useContext(GovernanceContext);
  if (!context) {
    throw new Error('useGovernance must be used within a GovernanceProvider');
  }
  return context;
};
