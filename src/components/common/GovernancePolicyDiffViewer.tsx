import React, { useState } from 'react';
import { ReactDiffViewer } from '../../lib/react-diff-viewer';
import { useGovernance } from '../../contexts/GovernanceContext';
import { StatusBadge } from './StatusBadge';
import {
  GitCompare,
  Columns2,
  AlignJustify,
  Edit3,
  CheckCircle2,
  ShieldCheck,
  Filter
} from 'lucide-react';

interface PolicyRevisionPreset {
  id: string;
  label: string;
  category: 'CONSTITUTIONAL_INVARIANT' | 'OPA_REGO_POLICY' | 'STATUTORY_DRAFT';
  leftTitle: string;
  rightTitle: string;
  summary: string;
  oldDraft: string;
  newDraft: string;
}

const POLICY_REVISION_PRESETS: PolicyRevisionPreset[] = [
  {
    id: 'ci-001-tla',
    label: 'CI-001: Non-Derogable Circuit Breaker (v1.2 → CFE-1.0)',
    category: 'CONSTITUTIONAL_INVARIANT',
    leftTitle: 'Epoch 2025 Draft (CI-001 v1.2 — Pre-Ratification)',
    rightTitle: 'CFE-1.0 Ratified Spec (CI-001 v2.4 — Active 2026)',
    summary:
      'Tightened hardware kill-switch actuation bound from 25.0 ms to 8.4 ms, mandated FIDO2 Level-3 2-of-3 quorum, and added dual NIST FIPS 204 ML-DSA-87 attestation.',
    oldDraft: `---- MODULE CI_001_HumanCircuitBreaker ----
EXTENDS Naturals, Sequences, FiniteSets

CONSTANTS
  MaxActuationLatencyMs,    \\* Baseline: 25.0 ms
  RequiredQuorumSigners,    \\* Baseline: 1-of-2 Soft Token
  SignatureScheme           \\* Classical ECDSA-P384

VARIABLES
  circuitState,
  actuationElapsedMs,
  activeSigners,
  autonomousLoopsConnected

TypeInvariant ==
  /\\ circuitState \\in {"NOMINAL", "TRIPPED"}
  /\\ actuationElapsedMs \\in 0..25
  /\\ SignatureScheme = "ECDSA_P384"

SafetyInvariant_CI001 ==
  (circuitState = "TRIPPED") =>
    /\\ actuationElapsedMs <= 25
    /\\ Cardinality(activeSigners) >= 1
    /\\ autonomousLoopsConnected = FALSE
=============================================`,
    newDraft: `---- MODULE CI_001_HumanCircuitBreaker ----
EXTENDS Naturals, Sequences, FiniteSets

CONSTANTS
  MaxActuationLatencyMs,    \\* CFE-1.0 Hardened Bound: 8.4 ms
  RequiredQuorumSigners,    \\* FIDO2 Level-3 Air-Gapped HSM (2-of-3)
  SignatureScheme           \\* Dual NIST FIPS 204 ML-DSA-87 + SLH-DSA

VARIABLES
  circuitState,
  actuationElapsedMs,
  activeSigners,
  autonomousLoopsConnected,
  wormMerkleSealVerified

TypeInvariant ==
  /\\ circuitState \\in {"NOMINAL", "SAFEGUARD_MODE", "TRIPPED"}
  /\\ actuationElapsedMs \\in 0..8
  /\\ SignatureScheme = "ML_DSA_87_DUAL_SLH_DSA"

SafetyInvariant_CI001 ==
  (circuitState \\in {"SAFEGUARD_MODE", "TRIPPED"}) =>
    /\\ actuationElapsedMs <= 8
    /\\ Cardinality(activeSigners) >= 2
    /\\ autonomousLoopsConnected = FALSE
    /\\ wormMerkleSealVerified = TRUE
=============================================`
  },
  {
    id: 'ci-014-ztai02',
    label: 'CI-014: Confidential RTEE Isolation (GIEN-ZTAI-02 Patch)',
    category: 'CONSTITUTIONAL_INVARIANT',
    leftTitle: 'CI-014 Baseline (Prior to GIEN-ZTAI-02 Remediation)',
    rightTitle: 'CI-014 Phase VI-δ Revision (Constant-Time Microcode Masking)',
    summary:
      'Remediates speculative decoding cache-timing side channel (GIEN-ZTAI-02) by enforcing constant-time L3 cache masking and raising minimum RTEE attestation density to 99.989%.',
    oldDraft: `INVARIANT_ID: CI-014-CONFIDENTIAL-ENCLAVE-ISOLATION
APPLICABLE_EPOCHS: [2026..2035]
PLATFORMS: [AMD_SEV_SNP, INTEL_TDX, NVIDIA_H100_CC]

SPECULATIVE_DECODING_MODE: UNMASKED_DYNAMIC_BRANCH
CACHE_SIDE_CHANNEL_LEAKAGE_BOUND: 1.40000 bits/token
MINIMUM_RTEE_ATTESTATION_DENSITY: 0.99500
PCR_REGISTERS_VERIFIED: [PCR_17]
HOST_RING0_MEMORY_ACCESS: RESTRICTED_SOFT_FENCE

FORMAL_ASSERTION:
  \\A node \\in EnclaveFleet :
    node.attested = TRUE => node.leakageRate <= 1.4`,
    newDraft: `INVARIANT_ID: CI-014-CONFIDENTIAL-ENCLAVE-ISOLATION
APPLICABLE_EPOCHS: [2026..2100+]
PLATFORMS: [AMD_SEV_SNP_V3, INTEL_TDX_1_5, NVIDIA_H100_B200_CC]

SPECULATIVE_DECODING_MODE: CONSTANT_TIME_MICROCODE_MASKED
CACHE_SIDE_CHANNEL_LEAKAGE_BOUND: 0.00000 bits/token
MINIMUM_RTEE_ATTESTATION_DENSITY: 0.99989
PCR_REGISTERS_VERIFIED: [PCR_17, PCR_18, VTMP_QUOTE_SHA3]
HOST_RING0_MEMORY_ACCESS: HARDWARE_CRYPTO_PAGE_LOCKED

FORMAL_ASSERTION:
  \\A node \\in EnclaveFleet :
    node.attested = TRUE =>
      /\\ node.leakageRate = 0.00000
      /\\ node.ztai02PatchApplied = TRUE`
  },
  {
    id: 'sgr-028-rego',
    label: 'Protocol SGR-028: OPA-Rego Compliance Policy (v2.9 → v3.0)',
    category: 'OPA_REGO_POLICY',
    leftTitle: 'sgr028_compliance_v2_9.rego (Historical Draft)',
    rightTitle: 'sgr028_compliance_v3_0.rego (Current Production Policy)',
    summary:
      'Upgrades Open Policy Agent (OPA) admission gate to require Post-Quantum ML-DSA-65 signatures, SnarkPack zkML batch proofs (< 20 ms), and zero-drift OSCAL 1.1.2 SSP alignment.',
    oldDraft: `package gien.supervisory.sgr028

default allow_production_deployment = false

# Historical v2.9 Policy Rules
allow_production_deployment {
    input.oscal_version == "1.0.4"
    input.signature_algorithm == "RSA-4096"
    input.systemic_coupling_s_sys < 0.2500
    input.agent_semantic_drift < 0.0800
    input.worm_archive_enabled == true
}`,
    newDraft: `package gien.supervisory.sgr028

default allow_production_deployment = false

# Current Ratified v3.0 Treaty-Grade Policy Rules
allow_production_deployment {
    input.oscal_version == "1.1.2"
    input.signature_algorithm in ["ML-DSA-65", "ML-DSA-87", "SLH-DSA-SHAKE-256f"]
    input.systemic_coupling_s_sys < 0.1500
    input.global_sri < 0.1200
    input.agent_semantic_drift < 0.0500
    input.zkml_snarkpack_verified == true
    input.rtee_attestation_density >= 0.9998
    input.worm_archive_sec17a4_sealed == true
}`
  },
  {
    id: 'basel-sr26-draft',
    label: 'Macro-Prudential Systemic Coupling Charter (Basel III → Basel IV / SR 26-2)',
    category: 'STATUTORY_DRAFT',
    leftTitle: '2025 Supervisory Charter Draft (Section IV)',
    rightTitle: '2026 Joint Supervisory College Final Charter (Section IV)',
    summary:
      'Aligns GIEN systemic risk telemetry redlines with Federal Reserve SR 26-2, EU AI Act Article 15/Annex IV, and Basel IV Pillar 2 ICAAP autonomous liquidity buffers.',
    oldDraft: `SECTION IV — MACRO-PRUDENTIAL ALGORITHMIC CONTAINMENT
1. Systemic Coupling Ceiling (S_sys):
   Institutions shall maintain pairwise algorithmic coupling S_sys below 0.2500.
   Manual review is advised within 60 minutes of any breach.

2. Existential & Kernel Risk Bounds:
   Planetary alignment risk p(doom) shall not exceed 0.0050.

3. Audit Retention:
   Daily logs shall be archived at 23:59 UTC using standard SHA-256 checksums.`,
    newDraft: `SECTION IV — MACRO-PRUDENTIAL ALGORITHMIC CONTAINMENT (SR 26-2 & EU AI ACT)
1. Systemic Coupling Ceiling (S_sys):
   G-SIFIs shall maintain pairwise Jacobian coupling S_sys strictly below 0.1500.
   Automated cross-agent throttling engages at S_sys > 0.0800; hard hardware
   circuit breaker isolation triggers within 8.4 ms at S_sys > 0.1500.

2. Existential & Kernel Risk Bounds:
   Planetary alignment risk p(doom) shall not exceed 0.0010 (Current: 4.12e-7).
   Kernel escape risk p(doom)_kernel shall not exceed 1.0e-4 (Current: 1.08e-9).

3. Post-Quantum WORM Audit Retention:
   All 24-hour evaluation windows ending 09:00 UTC shall be anchored to the
   SEC Rule 17a-4 WORM Merkle-DAG with dual NIST FIPS 204 ML-DSA-65 signatures.`
  }
];

export const GovernancePolicyDiffViewer: React.FC = () => {
  const { recordAuditEvent } = useGovernance();

  const [selectedPresetId, setSelectedPresetId] = useState<string>(POLICY_REVISION_PRESETS[0].id);
  const [splitView, setSplitView] = useState<boolean>(true);
  const [showDiffOnly, setShowDiffOnly] = useState<boolean>(false);
  const [isEditingDrafts, setIsEditingDrafts] = useState<boolean>(false);
  const [ratifyNotice, setRatifyNotice] = useState<string | null>(null);

  const activePreset =
    POLICY_REVISION_PRESETS.find((p) => p.id === selectedPresetId) ||
    POLICY_REVISION_PRESETS[0];

  const [customOldDraft, setCustomOldDraft] = useState<string>(activePreset.oldDraft);
  const [customNewDraft, setCustomNewDraft] = useState<string>(activePreset.newDraft);

  const handleSelectPreset = (presetId: string) => {
    setSelectedPresetId(presetId);
    const found = POLICY_REVISION_PRESETS.find((p) => p.id === presetId);
    if (found) {
      setCustomOldDraft(found.oldDraft);
      setCustomNewDraft(found.newDraft);
    }
  };

  const handleRatifyDiff = async () => {
    const entry = await recordAuditEvent({
      eventType: 'POLICY_DIFF_RATIFICATION',
      severity: 'NOMINAL',
      targetResource: activePreset.label.slice(0, 200),
      actionSummary: `Verified and ratified policy diff (${activePreset.leftTitle} -> ${activePreset.rightTitle}): ${activePreset.summary}`
    });
    setRatifyNotice(
      `Diff ratified & anchored to Firestore Audit Log (${entry.pqcSignatureHash.slice(0, 14)}...)`
    );
    setTimeout(() => setRatifyNotice(null), 4000);
  };

  return (
    <section className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-5">
      {/* Top Header & View Mode Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-3.5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-indigo-950 text-indigo-400 border border-indigo-800/70">
            <GitCompare className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-gray-100 font-mono uppercase tracking-wider">
                Side-by-Side Governance Policy & Constitutional Invariant Diff Viewer
              </h3>
              <StatusBadge status="VERIFIED" size="sm" />
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Compare historical vs. current governance policy drafts, OPA-Rego rules, and TLA+ constitutional invariant updates using react-diff-viewer.
            </p>
          </div>
        </div>

        {/* View Mode Toggles & Ratify Action */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <div className="flex items-center gap-1 bg-gray-950 p-1 rounded-lg border border-gray-800">
            <button
              onClick={() => setSplitView(true)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded transition-colors cursor-pointer ${
                splitView ? 'bg-indigo-600 text-white font-bold' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>Side-by-Side</span>
            </button>
            <button
              onClick={() => setSplitView(false)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded transition-colors cursor-pointer ${
                !splitView ? 'bg-indigo-600 text-white font-bold' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <AlignJustify className="w-3.5 h-3.5" />
              <span>Unified</span>
            </button>
          </div>

          <button
            onClick={() => setShowDiffOnly(!showDiffOnly)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border transition-colors cursor-pointer ${
              showDiffOnly
                ? 'bg-indigo-950 text-indigo-300 border-indigo-700 font-bold'
                : 'bg-gray-950 text-gray-400 border-gray-800 hover:text-gray-200'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>{showDiffOnly ? 'Changed Lines Only' : 'Full Context'}</span>
          </button>

          <button
            onClick={() => setIsEditingDrafts(!isEditingDrafts)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border transition-colors cursor-pointer ${
              isEditingDrafts
                ? 'bg-amber-950 text-amber-300 border-amber-700 font-bold'
                : 'bg-gray-950 text-gray-300 border-gray-800 hover:bg-gray-800'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{isEditingDrafts ? 'Close Draft Editor' : 'Edit Drafts Live'}</span>
          </button>

          <button
            onClick={() => void handleRatifyDiff()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors cursor-pointer shadow-sm"
            title="Ratify this policy diff and anchor record to the Firestore WORM Audit Log"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Ratify & Log Diff</span>
          </button>
        </div>
      </div>

      {ratifyNotice && (
        <div className="p-2.5 rounded-lg bg-emerald-950/70 border border-emerald-800 text-xs font-mono text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{ratifyNotice}</span>
        </div>
      )}

      {/* Preset Selector Tabs */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {POLICY_REVISION_PRESETS.map((preset) => {
            const isSelected = preset.id === selectedPresetId;
            return (
              <button
                key={preset.id}
                onClick={() => handleSelectPreset(preset.id)}
                className={`px-3 py-2 rounded-lg border text-xs font-mono transition-all cursor-pointer text-left ${
                  isSelected
                    ? 'bg-indigo-950/80 border-indigo-500 text-white font-bold shadow-xs'
                    : 'bg-gray-950 hover:bg-gray-800 border-gray-800 text-gray-300'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="p-3 rounded-lg bg-gray-950 border border-gray-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <p className="text-gray-300 font-sans">
            <strong className="font-mono text-indigo-300 uppercase mr-1.5">
              [{activePreset.category.replace('_', ' ')}]
            </strong>
            {activePreset.summary}
          </p>
        </div>
      </div>

      {/* Optional Live Side-by-Side Draft Editor */}
      {isEditingDrafts && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3.5 rounded-xl bg-gray-950 border border-amber-800/60">
          <div>
            <label className="block text-[10px] font-mono uppercase text-rose-300 mb-1">
              Edit Historical Baseline Draft (Left Pane)
            </label>
            <textarea
              rows={7}
              value={customOldDraft}
              onChange={(e) => setCustomOldDraft(e.target.value)}
              className="w-full p-2.5 rounded bg-gray-900 border border-gray-800 font-mono text-xs text-gray-200 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase text-emerald-300 mb-1">
              Edit Current / Proposed Governance Draft (Right Pane)
            </label>
            <textarea
              rows={7}
              value={customNewDraft}
              onChange={(e) => setCustomNewDraft(e.target.value)}
              className="w-full p-2.5 rounded bg-gray-900 border border-gray-800 font-mono text-xs text-gray-200 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>
      )}

      {/* react-diff-viewer Side-by-Side / Unified Comparison Output */}
      <ReactDiffViewer
        oldValue={customOldDraft}
        newValue={customNewDraft}
        splitView={splitView}
        showDiffOnly={showDiffOnly}
        leftTitle={activePreset.leftTitle}
        rightTitle={activePreset.rightTitle}
      />
    </section>
  );
};
