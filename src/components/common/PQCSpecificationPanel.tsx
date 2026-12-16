import React, { useState } from 'react';
import {
  Key,
  ShieldCheck,
  FileCode2,
  Copy,
  Check,
  Download,
  Lock,
  Layers,
  AlertTriangle,
} from 'lucide-react';
import { useToast } from '../ui/Toast';

interface PqcAlgorithmBudget {
  algorithm: string;
  standard: string;
  role: string;
  securityLevel: string;
  publicKeyBytes: number;
  secretKeyBytes: number;
  ciphertextOrSigBytes: number;
  notes: string;
}

const PQC_SIZE_BUDGETS: PqcAlgorithmBudget[] = [
  {
    algorithm: 'RSA-2048 / ECDSA P-256 (Classical Baseline)',
    standard: 'NIST SP 800-57 (Deprecating)',
    role: 'Legacy Baseline Reference',
    securityLevel: '112–128 bit (Classical Only)',
    publicKeyBytes: 64,
    secretKeyBytes: 32,
    ciphertextOrSigBytes: 64,
    notes: 'Vulnerable to CRQC Shor algorithm; disallowed past 2030/2035 per NIST IR 8547.',
  },
  {
    algorithm: 'ML-KEM-768 (FIPS 203)',
    standard: 'NIST FIPS 203 · SP 800-227',
    role: 'Key Encapsulation (TLS 1.3 Hybrid)',
    securityLevel: 'NIST Level 3 (AES-192)',
    publicKeyBytes: 1184,
    secretKeyBytes: 2400,
    ciphertextOrSigBytes: 1088,
    notes: 'Paired with X25519 under IETF RFC 10024 for hybrid PQ/T session establishment.',
  },
  {
    algorithm: 'ML-KEM-1024 (FIPS 203)',
    standard: 'NIST FIPS 203 · CNSA 2.0',
    role: 'Enclave & Mesh Backbone KEM',
    securityLevel: 'NIST Level 5 (AES-256)',
    publicKeyBytes: 1568,
    secretKeyBytes: 3168,
    ciphertextOrSigBytes: 1568,
    notes: 'Default Omni-Sentinel inter-node & KMS key wrapping mechanism.',
  },
  {
    algorithm: 'ML-DSA-65 (FIPS 204)',
    standard: 'NIST FIPS 204',
    role: 'High-Throughput Service Auth',
    securityLevel: 'NIST Level 3 (AES-192)',
    publicKeyBytes: 1952,
    secretKeyBytes: 4032,
    ciphertextOrSigBytes: 3309,
    notes: 'Fits 3-segment Ethernet jumbo frames cleanly for microservice SPIFFE SVIDs.',
  },
  {
    algorithm: 'ML-DSA-87 (FIPS 204)',
    standard: 'NIST FIPS 204 · CNSA 2.0',
    role: 'WORM Ledger & EAIP Agent Signer',
    securityLevel: 'NIST Level 5 (AES-256)',
    publicKeyBytes: 2592,
    secretKeyBytes: 4896,
    ciphertextOrSigBytes: 4627,
    notes: 'Signs SEC Rule 17a-4(f) Merkle roots, OSCAL SSPs, and EAIP tokens.',
  },
  {
    algorithm: 'SLH-DSA-SHA2-128s / 256f (FIPS 205)',
    standard: 'NIST FIPS 205',
    role: 'Stateless Hash Fallback Root',
    securityLevel: 'NIST Level 1–5 (Hash-Based)',
    publicKeyBytes: 64,
    secretKeyBytes: 128,
    ciphertextOrSigBytes: 7856,
    notes: 'Zero-lattice assumption anchor for deep-time firmware & CA roots (up to 49,856 B on 256f).',
  },
];

const STANDARDS_TIMELINE = [
  {
    std: 'NIST FIPS 203 / 204 / 205 (Aug 2024)',
    scope: 'Finalized ML-KEM, ML-DSA, and SLH-DSA PQC primitives',
    mandate: 'Mandatory production cryptographic baseline across Sentinel v2.4 & S3 WORM.',
  },
  {
    std: 'NIST IR 8547 (Late-2026 Transition)',
    scope: 'Transition to Post-Quantum Cryptography Standards',
    mandate: 'Deprecates classical RSA/ECDSA after 2030 and disallows non-PQC asymmetric schemes by 2035.',
  },
  {
    std: 'Executive Order 14412 & OMB M-26-15',
    scope: 'Federal & Critical-Infrastructure PQC Migration Directives',
    mandate: 'Requires machine-readable CBOM inventory, high-value-asset PQC prioritization, and quarterly OSCAL evidence.',
  },
  {
    std: 'NIST SP 800-227',
    scope: 'Recommendations for Key-Encapsulation Mechanisms (KEM)',
    mandate: 'Governs hybrid shared-secret combiners (KDF-bound ML-KEM + ECDH) for zero-downtime key exchange.',
  },
  {
    std: 'IETF RFC 10024',
    scope: 'Hybrid PQ/T Key Exchange & X.509 / TLS 1.3 Profiles',
    mandate: 'Wire-format specification for X25519MLKEM768 / ML-KEM-1024 certificates and dual-signature chains.',
  },
];

const HYBRID_TO_PURE_PHASES = [
  {
    phase: 'Phase 1 · 2026 Discovery & Hybrid Ingress',
    target: 'CBOM + IETF RFC 10024 Hybrid TLS',
    detail:
      'Automate CycloneDX CBOM telemetry across KMS, Envoy proxies, and TEE enclaves; deploy X25519+ML-KEM-768 hybrid KEM per NIST SP 800-227 alongside ML-DSA-87 WORM dual signatures.',
  },
  {
    phase: 'Phase 2 · 2027–2028 OMB M-26-15 Enforcement',
    target: 'HVA Pure PQC Control Plane',
    detail:
      'Eliminate classical-only tokens on high-value AI governance planes; transition EAIP capability certificates and OSCAL v1.2.3 attestations to FIPS 204 ML-DSA-87 + FIPS 205 SLH-DSA fallback.',
  },
  {
    phase: 'Phase 3 · 2030 NIST IR 8547 Cutoff',
    target: 'Classical Deprecation Gate',
    detail:
      'Enforce OPA-Rego admission `deny` rules blocking RSA/ECDSA certificates across all internal service meshes, HSM key hierarchies, and multi-jurisdictional supervisory tunnels.',
  },
  {
    phase: 'Phase 4 · 2031–2035 Pure PQC & Crypto-Agility',
    target: 'Autonomous Sharded PQC Treaty Mesh',
    detail:
      'Full pure-PQC hardware enclaves, recursive STARK/SnarkPack Merkle-DAG anchoring, and zero-downtime hot-swappable cryptographic agility verified by continuous OSCAL assessment-results.',
  },
];

const OSCAL_CRYPTO_MAPPINGS = [
  {
    controlId: 'SC-12',
    controlName: 'Cryptographic Key Establishment and Management',
    oscalVersion: 'OSCAL v1.2.3 SSP & Component Def',
    implementation:
      'ML-KEM-1024 (FIPS 203) key establishment with NIST SP 800-227 KDF combiners and automated 90-day epoch key rotation inside FIPS 140-3 Level 3 HSMs.',
    verification: 'OS-TASK-03 CBOM scanner + Automated KMS rotation ceremony receipts',
  },
  {
    controlId: 'SC-13',
    controlName: 'Cryptographic Protection',
    oscalVersion: 'OSCAL v1.2.3 Profile Baseline',
    implementation:
      'FIPS 204 (ML-DSA-87) and FIPS 205 (SLH-DSA) signatures protecting EAIP agent envelopes, OPA bundles, and TLS 1.3 channels per IETF RFC 10024 & NIST IR 8547.',
    verification: 'OPA-Rego admission gate (`pqc_fips_203_204_enforced`) + eBPF socket inspect',
  },
  {
    controlId: 'AU-9',
    controlName: 'Protection of Audit Information',
    oscalVersion: 'OSCAL v1.2.3 Assessment Results',
    implementation:
      'SHA-384 Merkle-DAG chaining signed with ML-DSA-87 written to AWS S3 Object Lock Compliance Mode (7–10 yr WORM retention) aligned with SEC Rule 17a-4(f) & OMB M-26-15.',
    verification: 'OS-TASK-03 continuous WORM integrity auditor + zero-fork Merkle proof',
  },
];

const SAMPLE_CBOM_SCHEMA = {
  bomFormat: 'CycloneDX',
  specVersion: '1.6',
  serialNumber: 'urn:uuid:8e4f9c21-7a3b-4d19-90b2-202610010900',
  version: 1,
  metadata: {
    timestamp: '2026-10-01T09:00:00Z',
    oscalTargetVersion: '1.2.3',
    policyMandates: ['NIST-FIPS-203', 'NIST-FIPS-204', 'NIST-FIPS-205', 'NIST-IR-8547', 'EO-14412', 'OMB-M-26-15'],
    simulationNotice: 'SIMULATED CBOM PLACEHOLDER FOR REFERENCE ARCHITECTURE',
  },
  components: [
    {
      'bom-ref': 'crypto-mlkem-1024-backbone',
      type: 'cryptographic-asset',
      name: 'ML-KEM-1024',
      cryptoProperties: {
        assetType: 'algorithm',
        algorithmProperties: {
          primitive: 'kem',
          parameterSetIdentifier: '1024',
          nistQuantumSecurityLevel: 5,
          executionEnvironment: 'hardware-hsm-fips-140-3',
          certificationLevel: ['NIST-FIPS-203', 'NIST-SP-800-227'],
        },
        oid: '2.16.840.1.101.3.4.4.3',
        oscalControlRefs: ['SC-12', 'SC-13'],
      },
    },
    {
      'bom-ref': 'crypto-mldsa-87-worm-signer',
      type: 'cryptographic-asset',
      name: 'ML-DSA-87',
      cryptoProperties: {
        assetType: 'algorithm',
        algorithmProperties: {
          primitive: 'signature',
          parameterSetIdentifier: '87',
          nistQuantumSecurityLevel: 5,
          hybridProfile: 'IETF-RFC-10024-DualAnchor',
          certificationLevel: ['NIST-FIPS-204', 'NIST-IR-8547'],
        },
        oid: '2.16.840.1.101.3.4.3.19',
        oscalControlRefs: ['SC-13', 'AU-9'],
      },
    },
    {
      'bom-ref': 'crypto-slhdsa-256f-root',
      type: 'cryptographic-asset',
      name: 'SLH-DSA-SHA2-256f',
      cryptoProperties: {
        assetType: 'algorithm',
        algorithmProperties: {
          primitive: 'signature',
          parameterSetIdentifier: 'SHA2-256f',
          nistQuantumSecurityLevel: 5,
          certificationLevel: ['NIST-FIPS-205'],
        },
        oid: '2.16.840.1.101.3.4.3.25',
        oscalControlRefs: ['SC-13', 'AU-9'],
      },
    },
  ],
};

export const PQCSpecificationPanel: React.FC = () => {
  const { addToast } = useToast();
  const [copiedCbom, setCopiedCbom] = useState(false);

  const cbomJson = JSON.stringify(SAMPLE_CBOM_SCHEMA, null, 2);

  const handleCopyCbom = async () => {
    try {
      await navigator.clipboard.writeText(cbomJson);
      setCopiedCbom(true);
      addToast('Copied CycloneDX CBOM JSON schema to clipboard.', 'success');
      window.setTimeout(() => setCopiedCbom(false), 2000);
    } catch {
      addToast('Clipboard write blocked by browser permissions.', 'error');
    }
  };

  const handleDownloadCbom = () => {
    const blob = new Blob([cbomJson], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'omni-sentinel-pqc-cbom-schema.json';
    a.click();
    URL.revokeObjectURL(url);
    addToast('Downloaded omni-sentinel-pqc-cbom-schema.json.', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Grounded Standards Overview */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Key className="w-5 h-5 text-cyan-400" />
              <span>Post-Quantum Cryptography (PQC) Specification &amp; CBOM Architecture</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-3xl">
              Grounded in finalized August 2024 NIST FIPS 203/204/205, late-2026 NIST IR 8547, Executive Order 14412, OMB M-26-15, NIST SP 800-227, and IETF RFC 10024 with OSCAL v1.2.3 control traceability.
            </p>
          </div>
          <span className="text-[11px] font-mono text-amber-300">
            Fictional Sentinel/GIEN Integration · Simulated Reference Telemetry
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {STANDARDS_TIMELINE.map((item) => (
            <div key={item.std} className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
              <div className="font-mono font-bold text-cyan-300 text-[11px]">{item.std}</div>
              <div className="font-semibold text-slate-100">{item.scope}</div>
              <p className="text-slate-400 leading-relaxed">{item.mandate}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Key & Signature Size Budgets */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            <span>PQC Key, Ciphertext &amp; Signature Size Budgets (Bytes)</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Wire-format and Merkle-DAG payload sizing comparing NIST FIPS 203/204/205 parameter sets against legacy asymmetric baselines.
          </p>
        </div>

        <div className="overflow-x-auto border border-slate-800 rounded-lg">
          <table className="w-full text-left text-xs text-slate-300 font-mono">
            <thead className="bg-slate-950 border-b border-slate-800 text-[11px] uppercase text-slate-400">
              <tr>
                <th className="px-4 py-3">Algorithm &amp; Parameter Set</th>
                <th className="px-4 py-3">Standard</th>
                <th className="px-4 py-3">Security Level</th>
                <th className="px-4 py-3 text-right">Public Key (B)</th>
                <th className="px-4 py-3 text-right">Secret Key (B)</th>
                <th className="px-4 py-3 text-right">CT / Sig (B)</th>
                <th className="px-4 py-3 font-sans">Operational Role &amp; Budget Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-950/40 tabular-nums">
              {PQC_SIZE_BUDGETS.map((row) => (
                <tr key={row.algorithm} className="hover:bg-slate-900/60">
                  <td className="px-4 py-3 font-bold text-slate-100">{row.algorithm}</td>
                  <td className="px-4 py-3 text-cyan-300">{row.standard}</td>
                  <td className="px-4 py-3 text-emerald-300">{row.securityLevel}</td>
                  <td className="px-4 py-3 text-right text-slate-200">{row.publicKeyBytes.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right text-slate-200">{row.secretKeyBytes.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right text-amber-300 font-bold">{row.ciphertextOrSigBytes.toLocaleString()}</td>
                  <td className="px-4 py-3 font-sans text-slate-400">{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CBOM Schema + OSCAL v1.2.3 Mappings */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-3 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <FileCode2 className="w-4 h-4 text-emerald-400" />
                <span>Cryptographic Bill of Materials (CBOM) Schema</span>
              </h3>
              <p className="text-xs text-slate-400">CycloneDX 1.6 asset inventory satisfying EO 14412 &amp; OMB M-26-15.</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handleCopyCbom()}
                className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-mono text-cyan-300 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedCbom ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCbom ? 'Copied' : 'Copy CBOM'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadCbom}
                className="px-2.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-mono font-bold text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download JSON</span>
              </button>
            </div>
          </div>

          <pre className="flex-1 bg-slate-950 border border-slate-800 rounded-lg p-4 text-[11px] font-mono text-cyan-300 overflow-auto max-h-96 leading-relaxed">
            {cbomJson}
          </pre>
        </div>

        <div className="xl:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>OSCAL v1.2.3 Control Mappings (SC-12, SC-13, AU-9)</span>
            </h3>
            <p className="text-xs text-slate-400">
              Machine-validated SSP, Component Definition, and Assessment Results bindings for automated continuous authorization.
            </p>
          </div>

          <div className="space-y-3">
            {OSCAL_CRYPTO_MAPPINGS.map((ctrl) => (
              <div key={ctrl.controlId} className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2 font-mono">
                  <span className="font-bold text-emerald-400">
                    {ctrl.controlId} · {ctrl.controlName}
                  </span>
                  <span className="text-[10px] text-indigo-300">{ctrl.oscalVersion}</span>
                </div>
                <p className="text-slate-300 leading-relaxed">{ctrl.implementation}</p>
                <div className="text-[11px] font-mono text-cyan-300 pt-1 border-t border-slate-800/80">
                  Evidence Hook: {ctrl.verification}
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-800/50 text-[11px] text-amber-200 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              <strong>Simulated Notice:</strong> Key IDs, benchmark throughput metrics, and CBOM asset digests in this UI reflect simulated reference-architecture placeholders alongside real finalized/proposed cryptographic standards.
            </span>
          </div>
        </div>
      </div>

      {/* Hybrid-to-Pure PQC Migration Roadmap */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
        <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <Lock className="w-4 h-4 text-emerald-400" />
          <span>Hybrid-to-Pure PQC Migration Roadmap (2026–2035)</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          {HYBRID_TO_PURE_PHASES.map((p) => (
            <div key={p.phase} className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
              <div className="font-mono font-bold text-cyan-300">{p.phase}</div>
              <div className="font-semibold text-emerald-300 text-[11px] font-mono">{p.target}</div>
              <p className="text-slate-400 leading-relaxed">{p.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
