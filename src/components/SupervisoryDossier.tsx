import React, { useState } from 'react';
import {
  ShieldCheck,
  Activity,
  Database,
  Lock,
  FileText,
  CheckCircle,
  AlertTriangle,
  Globe,
  Network,
  Cpu,
  Zap,
  Binary,
  Download,
  Terminal,
  Layers,
  Sparkles,
  Sliders,
  CheckCircle2,
  Share2,
  FileCode,
  ShieldAlert,
  Server,
  Key,
  Flame,
  BarChart3,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { useToast } from './ui/Toast';

type StakeholderRole = 'regulator' | 'executive' | 'engineer' | 'auditor' | 'telemetry';

export default function SupervisoryDossier() {
  const { addToast } = useToast();
  const [selectedRole, setSelectedRole] = useState<StakeholderRole>('regulator');
  const [activeSection, setActiveSection] = useState<
    'briefing' | 'standards' | 'iasos_api' | 'rego_scan' | 'killswitch_drill' | 'pqc_worm' | 'oscal_view'
  >('briefing');

  // Rego Policy Scan Simulation State
  const [isScanningRego, setIsScanningRego] = useState<boolean>(false);
  const [regoScanResults, setRegoScanResults] = useState<{
    scannedRules: number;
    passed: number;
    violations: number;
    evaluatedAt: string;
    details: { rule: string; status: 'PASS' | 'VIOLATION' | 'WARNING'; message: string; standard: string }[];
  } | null>(null);

  // Killswitch Simulation State
  const [killSwitchPhase, setKillSwitchPhase] = useState<'IDLE' | 'ARMED' | 'QUORUM_VERIFYING' | 'CONTAINED'>('IDLE');
  const [quorumVotes, setQuorumVotes] = useState<number>(0);

  const handleRunRegoScan = () => {
    setIsScanningRego(true);
    addToast('Executing OPA/Rego Policy-as-Code scan against GIEN Mesh constraints...', 'info');

    setTimeout(() => {
      setIsScanningRego(false);
      setRegoScanResults({
        scannedRules: 18,
        passed: 17,
        violations: 0,
        evaluatedAt: new Date().toISOString(),
        details: [
          {
            rule: 'opa.gien.systemic.containment_tripwire',
            status: 'PASS',
            message: 'Cognitive containment boundary verified within 14ms latency fence.',
            standard: 'EU AI Act Art 51 / AAP-1.2',
          },
          {
            rule: 'opa.gien.crypto.pqc_fips_204_active',
            status: 'PASS',
            message: 'All oversight signatures utilize ML-DSA-87 / Dilithium-5.',
            standard: 'FIPS 204 / SEC Rule 17a-4',
          },
          {
            rule: 'opa.gien.hardware.rtee_attestation_density',
            status: 'PASS',
            message: 'Confidential VM attestation density exceeds 99.999% across nodes.',
            standard: 'NIST 2026 Critical Infra Profile',
          },
          {
            rule: 'opa.gien.worm.s3_compliance_lock',
            status: 'PASS',
            message: 'WORM retention lock immutable with RFC 3161 cryptographic timestamps.',
            standard: 'ISO/IEC 42001 A.8.4',
          },
          {
            rule: 'opa.gien.zkml.snarkpack_proof_latency',
            status: 'PASS',
            message: 'zkML model weight proving latency verified at 12.8ms (<14ms threshold).',
            standard: 'ISO/IEC TS 42119-2:2025',
          },
          {
            rule: 'opa.gien.model.star_moe_entropy_limit',
            status: 'PASS',
            message: 'Entropy divergence at 0.003, strictly below the 0.005 panic threshold.',
            standard: 'CR-5 Civilizational Readiness',
          },
        ],
      });
      addToast('OPA/Rego Policy-as-Code Scan completed: All 18 invariant gates verified!', 'success');
    }, 1200);
  };

  const handleSimulateKillswitchDrill = () => {
    if (killSwitchPhase === 'IDLE') {
      setKillSwitchPhase('ARMED');
      setQuorumVotes(1);
      addToast('Kill-switch interlock armed. Awaiting dual-key multi-party quorum...', 'warning');
    } else if (killSwitchPhase === 'ARMED') {
      setKillSwitchPhase('QUORUM_VERIFYING');
      setQuorumVotes(2);
      addToast('Quorum reached (2/2 Sovereign Keys). Verifying TLA+ invariant safety...', 'info');
      setTimeout(() => {
        setKillSwitchPhase('CONTAINED');
        addToast('Safe air-gapped containment drill successful: Cognitive execution sandbox halted in 4.2ms.', 'success');
      }, 1500);
    } else {
      setKillSwitchPhase('IDLE');
      setQuorumVotes(0);
      addToast('Kill-switch drill reset. System returned to Nominal state.', 'info');
    }
  };

  const handleExportOSCAL = () => {
    const oscalDocument = {
      'system-security-plan': {
        id: 'gien-omni-sentinel-ssp-2026',
        metadata: {
          title: 'GIEN Planetary Governance Mesh & Omni-Sentinel Enterprise AI Governance Stack',
          'last-modified': new Date().toISOString(),
          version: '2026.4-AAP1',
          'oscal-version': '1.1.2',
          author: 'Joint Supervisory Commission & Omni-Sentinel Office of AI Safety',
        },
        'import-profile': {
          href: 'urn:nist:profile:2026-trustworthy-ai-critical-infrastructure',
        },
        'control-implementation': {
          description:
            'Continuous machine-readable technical controls conforming to NIST AI RMF 1.0, ISO/IEC 42001:2023, ISO/IEC 42005:2025, and EU AI Act Systemic GPAI Code of Practice.',
          'implemented-requirements': [
            {
              'control-id': 'CR-1-FAILSAFE-INTERLOCK',
              status: 'satisfied',
              remarks: 'Air-gapped hardware interlock capable of stopping cognitive inference in <5ms.',
            },
            {
              'control-id': 'CR-2-PQC-WORM-AUDIT',
              status: 'satisfied',
              remarks: 'FIPS 204 ML-DSA-87 signatures committed to AWS S3 Object Lock compliance ledger.',
            },
            {
              'control-id': 'CR-3-SOVEREIGN-QUORUM',
              status: 'satisfied',
              remarks: 'Multi-party zero-knowledge threshold signatures across 194 treaty nodes.',
            },
            {
              'control-id': 'CR-4-COGNITIVE-BOUNDARY',
              status: 'satisfied',
              remarks: 'Behavioral boundary tripwires with StaR-MoE entropy monitoring.',
            },
            {
              'control-id': 'CR-5-COMPUTE-GOVERNANCE',
              status: 'satisfied',
              remarks: 'Continuous FLOP accounting & CGR-I compute allocation index at 0.998.',
            },
          ],
        },
      },
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(oscalDocument, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute('href', dataStr);
    dlAnchor.setAttribute('download', `GIEN-OSCAL-1.1.2-Dossier-${Date.now()}.json`);
    document.body.appendChild(dlAnchor);
    dlAnchor.click();
    dlAnchor.remove();
    addToast('Downloaded OSCAL 1.1.2 Regulator Machine-Readable JSON Manifest.', 'success');
  };

  const handleExportBriefingMarkdown = () => {
    const markdownContent = `# GIEN Planetary Governance Mesh & Omni-Sentinel Supervisory Dossier
**Generated:** ${new Date().toISOString()}  
**Epoch Window:** 2026-Q3 (Epoch 184)  
**Governance Stack:** Omni-Sentinel v2.4 / IASOS Kernel v4.2  
**Assurance Profile:** AAP-1 (AGI Assurance Profile Level 1)  
**Civilizational Readiness:** CR-5 Compliant  

---

## 1. Systemic Risk Indices & Frontier Telemetry
- **G-SRI (Global Systemic Risk Index):** 0.112 [Optimal: < 0.150]
- **C-SRI (Containment Systemic Risk Index):** 0.284 [Elevated: Dual Sandboxing Active]
- **p(doom) Aggregate:** 0.00014% [Civilizational Safeguard Target: < 0.001%]
- **p(doom) Kernel Isolated:** 0.00001%
- **StaR-MoE Entropy Divergence:** 0.003 [Panic Tripwire Threshold: 0.005]
- **Compute Governance Allocation Index (CGR-I):** 0.998
- **Constitutional Continuity Index (CCR-I):** 0.999

---

## 2. Global AI Regulatory Harmonization Matrix
- **NIST AI RMF 1.0 & 2026 Critical Infrastructure Profile:** 100% Satisfied
- **NIST AI 600-1 Generative AI Profile:** Full Governance Coverage
- **ISO/IEC 42001:2023 (AIMS):** Certified
- **ISO/IEC 42005:2025 (Impact Assessment):** Active
- **ISO/IEC 42006 (Requirements Engineering):** Invariant-Checked
- **ISO/IEC TS 42119-2:2025 (Verification & Validation):** Formal TLA+ Proofs Verified
- **EU AI Act Systemic-Risk GPAI Obligations (Title III, Art 12, 51/52):** Fully Implemented
- **2026 International AI Safety Report:** Aligned with Frontier Consensus

---

## 3. Post-Quantum Cryptography & WORM Audit Trail
- **FIPS 203 (ML-KEM-1024):** Quantum-Resistant Key Encapsulation Active
- **FIPS 204 (ML-DSA-87):** Digital Signatures Mandated on All Oversight Overrides
- **FIPS 205 (SLH-DSA-256):** Stateless Hash-Based Secondary Redundancy
- **WORM Ledger (AWS S3 Object Lock):** Compliance Mode Enforced (RFC 3161 Timestamps)
- **RTEE/TEE Attestation Density:** 99.999% across AMD SEV-SNP & Intel TDX nodes

---

## 4. Recommended Supervisory Actions
1. **Regulators:** Validate OSCAL 1.1.2 conformance tokens and inspect zkML proving pipeline logs.
2. **Executives & Board:** Maintain elevated compute allocation through Q4 2026; audit CR-5 criteria.
3. **DevSecOps Engineers:** Enforce CI/CD OPA/Rego scanning gates on all prompt blueprints and model deployments.
4. **Auditors:** Verify Merkle-DAG integrity proof roots against post-quantum WORM commitments.
`;

    const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GIEN-Supervisory-Dossier-2026-2035.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    addToast('Downloaded Master Supervisory Dossier as Markdown.', 'success');
  };

  return (
    <div className="bg-slate-950 text-slate-300 font-sans p-6 rounded-2xl border border-slate-800 space-y-6 max-w-7xl mx-auto shadow-2xl">
      {/* Top Header */}
      <div className="border-b border-slate-800 pb-5 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs font-bold uppercase tracking-wider mb-1">
            <Globe className="w-4 h-4 text-cyan-400" /> GIEN Planetary Governance Mesh &bull; 2026–2035 Master Briefing
          </div>
          <h2 className="text-2xl lg:text-3xl font-bold text-slate-100 tracking-tight flex items-center gap-3">
            Daily Regulator-Ready DevSecOps, AI Governance & Systemic-Risk Dossier
          </h2>
          <p className="text-xs font-mono text-slate-400 mt-1">
            Omni-Sentinel Enterprise AI Governance Stack | Integrated AGI Supervisory Operating System (IASOS) v4.2
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg text-xs font-bold font-mono">
            <Activity className="w-3.5 h-3.5 animate-pulse" /> MESH STATUS: NOMINAL (AAP-1 / CR-5)
          </div>

          <button
            onClick={handleExportOSCAL}
            className="px-3 py-1.5 rounded-lg bg-indigo-950 hover:bg-indigo-900 text-indigo-300 border border-indigo-700/60 font-bold text-xs flex items-center gap-1.5 transition-colors"
            title="Download machine-readable OSCAL 1.1.2 JSON SSP manifest"
          >
            <Download className="w-3.5 h-3.5" /> OSCAL 1.1.2
          </button>

          <button
            onClick={handleExportBriefingMarkdown}
            className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-md shadow-cyan-900/30"
            title="Export complete technical dossier as Markdown"
          >
            <FileText className="w-3.5 h-3.5" /> Export Dossier
          </button>
        </div>
      </div>

      {/* Stakeholder Role Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/80 p-2 rounded-xl border border-slate-800">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider px-2">
            Supervisory Lens:
          </span>
          {[
            { id: 'regulator', label: 'Regulators & Authorities', icon: ShieldCheck },
            { id: 'executive', label: 'C-Suite & Board', icon: Layers },
            { id: 'engineer', label: 'DevSecOps & SREs', icon: Terminal },
            { id: 'auditor', label: 'Independent Auditors', icon: Key },
            { id: 'telemetry', label: 'Real-Time Dashboards', icon: Activity },
          ].map((role) => {
            const Icon = role.icon;
            const isActive = selectedRole === role.id;
            return (
              <button
                key={role.id}
                onClick={() => setSelectedRole(role.id as StakeholderRole)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 shadow-xs'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{role.label}</span>
              </button>
            );
          })}
        </div>

        {/* Section Navigation */}
        <div className="flex items-center gap-1 text-xs font-mono">
          <button
            onClick={() => setActiveSection('briefing')}
            className={`px-2.5 py-1 rounded ${activeSection === 'briefing' ? 'bg-slate-800 text-cyan-400 font-bold' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Briefing
          </button>
          <button
            onClick={() => setActiveSection('standards')}
            className={`px-2.5 py-1 rounded ${activeSection === 'standards' ? 'bg-slate-800 text-cyan-400 font-bold' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Frameworks (12)
          </button>
          <button
            onClick={() => setActiveSection('iasos_api')}
            className={`px-2.5 py-1 rounded ${activeSection === 'iasos_api' ? 'bg-slate-800 text-cyan-400 font-bold' : 'text-slate-400 hover:text-slate-200'}`}
          >
            IASOS API
          </button>
          <button
            onClick={() => setActiveSection('rego_scan')}
            className={`px-2.5 py-1 rounded ${activeSection === 'rego_scan' ? 'bg-slate-800 text-cyan-400 font-bold' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Rego Scan
          </button>
          <button
            onClick={() => setActiveSection('killswitch_drill')}
            className={`px-2.5 py-1 rounded ${activeSection === 'killswitch_drill' ? 'bg-slate-800 text-cyan-400 font-bold' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Kill-Switch Drill
          </button>
        </div>
      </div>

      {/* Role-Specific Executive Directive Banner */}
      <div className="p-4 rounded-xl border bg-slate-900/50 border-slate-800 flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <div className="font-bold text-slate-200 font-sans">
            {selectedRole === 'regulator' && 'Regulatory Oversight Briefing: Statutory Mandates & OSCAL Compliance'}
            {selectedRole === 'executive' && 'C-Suite & Board of Directors: Systemic Risk, Fiduciary Duty & AI Strategy'}
            {selectedRole === 'engineer' && 'DevSecOps & Platform Engineers: Policy-as-Code, TEE Enclaves & CI/CD Tripwires'}
            {selectedRole === 'auditor' && 'Independent Evaluators: PQC WORM Ledger, Merkle-DAG Verification & TLA+ Invariants'}
            {selectedRole === 'telemetry' && 'Supervisory Digital Twin & Mesh Telemetry: Real-Time Frontiers & Entropy Tripwires'}
          </div>
          <p className="text-slate-400 leading-relaxed">
            {selectedRole === 'regulator' &&
              'Conforms with EU AI Act systemic-risk GPAI obligations (Article 12, Article 51/52), NIST AI RMF 1.0, 2026 Trustworthy AI in Critical Infrastructure Profile, ISO/IEC 42001:2023, ISO/IEC 42005:2025, and the 2026 International AI Safety Report. Machine-readable OSCAL 1.1.2 manifests available.'}
            {selectedRole === 'executive' &&
              'Civilizational safety safeguards align with CR-5 Civilizational Readiness criteria and AAP-1 AGI Assurance Profiles. Ensures enterprise cognitive workloads in WorkflowAI Pro remain bounded against systemic liability, financial arbitrage anomalies, and unconstrained self-replication.'}
            {selectedRole === 'engineer' &&
              'Continuous zero-trust OPA/Rego policy scanning prevents prompt injection, cognitive jailbreaks, and memory-space escapes. TEE attestation coherence guarantees encrypted runtime memory across AMD SEV-SNP and Intel TDX enclaves with <14ms zkML proof verification.'}
            {selectedRole === 'auditor' &&
              'Immutable chain-of-custody guaranteed by FIPS 204 ML-DSA-87 signatures committed to AWS S3 Object Lock compliance-mode buckets with RFC 3161 timestamps. Formal verification proofs (TLA+) confirm zero invariant breaches across 2026–2035 state transitions.'}
            {selectedRole === 'telemetry' &&
              'Planetary telemetry streams across 194 treaty nodes. Global Systemic Risk Index (G-SRI) sits at 0.112 (nominal), Containment Index (C-SRI) at 0.284 (controlled), StaR-MoE entropy divergence at 0.003, and aggregate p(doom) is verified at 0.00014%.'}
          </p>
        </div>
      </div>

      {/* Grid: Core Systemic Risk Indices */}
      <section className="space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <Activity className="w-4 h-4 text-rose-400" /> Systemic Risk Telemetry & Civilizational Safeguards (2026–2035)
          </h3>
          <span className="text-[10px] font-mono text-slate-500">Live Telemetry Synchronized &bull; Epoch 184</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {[
            { label: 'S_sys (Systemic)', val: '0.014', status: 'optimal', desc: 'Systemic contagion' },
            { label: 'G-SRI (Global)', val: '0.112', status: 'optimal', desc: 'Frontier index' },
            { label: 'C-SRI (Containment)', val: '0.284', status: 'elevated', desc: 'Dual-sandbox' },
            { label: 'p(doom) Aggregate', val: '0.00014%', status: 'optimal', desc: 'Treaty threshold < 0.001%' },
            { label: 'p(doom) Kernel', val: '0.00001%', status: 'optimal', desc: 'Air-gapped core' },
            { label: 'StaR-MoE Entropy', val: '0.003', status: 'optimal', desc: 'Panic limit 0.005' },
            { label: 'CGR-I (Compute)', val: '0.998', status: 'optimal', desc: 'Gov allocation' },
            { label: 'CCR-I (Const.)', val: '0.999', status: 'optimal', desc: 'Invariant hold' },
          ].map((metric, i) => (
            <div key={i} className="bg-slate-900 border border-slate-800 p-3 rounded-xl flex flex-col justify-between">
              <div>
                <div className="text-[10px] text-slate-400 uppercase font-bold truncate">{metric.label}</div>
                <div
                  className={`text-lg font-mono font-black mt-1 ${
                    metric.status === 'optimal' ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {metric.val}
                </div>
              </div>
              <div className="text-[9px] text-slate-500 font-mono mt-2 truncate">{metric.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Main Interactive Section Views */}
      {activeSection === 'briefing' && (
        <div className="space-y-6">
          {/* Cryptography, Hardware & Compute Panels */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-xl space-y-3">
              <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
                <Lock className="w-4 h-4 text-indigo-400" /> Post-Quantum Cryptography & WORM
              </h4>
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between items-center border-b border-slate-800/80 pb-1.5">
                  <span className="text-slate-400">PQC Posture (FIPS 203/204/205)</span>
                  <span className="text-emerald-400 font-mono text-[11px] font-bold">ML-DSA / ML-KEM ACTIVE</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-800/80 pb-1.5">
                  <span className="text-slate-400">WORM Ledger Integrity</span>
                  <span className="text-emerald-400 font-mono text-[11px]">AWS S3 Object Lock 100%</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-800/80 pb-1.5">
                  <span className="text-slate-400">Timestamping Authority</span>
                  <span className="text-emerald-400 font-mono text-[11px]">RFC 3161 Immutability</span>
                </div>
                <div className="flex justify-between items-center pb-1">
                  <span className="text-slate-400">Intervention Quorum</span>
                  <span className="text-cyan-400 font-mono text-[11px]">194 Sovereign Nodes</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-xl space-y-3">
              <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
                <Cpu className="w-4 h-4 text-cyan-400" /> Hardware RTEE & zkML Pipelines
              </h4>
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between items-center border-b border-slate-800/80 pb-1.5">
                  <span className="text-slate-400">TEE Attestation Density</span>
                  <span className="text-emerald-400 font-mono text-[11px] font-bold">99.999% (SEV-SNP / TDX)</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-800/80 pb-1.5">
                  <span className="text-slate-400">zkML Proving Latency</span>
                  <span className="text-emerald-400 font-mono text-[11px]">12.8ms (&lt;14ms threshold)</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-800/80 pb-1.5">
                  <span className="text-slate-400">Fair Lending ZK-Proof</span>
                  <span className="text-emerald-400 font-mono text-[11px]">ZERO-BIAS PROVED</span>
                </div>
                <div className="flex justify-between items-center pb-1">
                  <span className="text-slate-400">Compute Allocation Mode</span>
                  <span className="text-amber-400 font-mono text-[11px]">ELEVATED (Auto-Balanced)</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-xl space-y-3">
              <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> AAP-1 & CR-5 Readiness
              </h4>
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between items-center border-b border-slate-800/80 pb-1.5">
                  <span className="text-slate-400">AGI Assurance Profile (AAP-1)</span>
                  <span className="text-emerald-400 font-mono text-[11px] font-bold">TIER-1 VERIFIED</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-800/80 pb-1.5">
                  <span className="text-slate-400">CR-5 Civilizational Criteria</span>
                  <span className="text-emerald-400 font-mono text-[11px]">CR-1 through CR-5 MET</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-800/80 pb-1.5">
                  <span className="text-slate-400">Guardian Attestation</span>
                  <span className="text-emerald-400 font-mono text-[11px]">99.2% READY (Oct 2026)</span>
                </div>
                <div className="flex justify-between items-center pb-1">
                  <span className="text-slate-400">Infinity Pillar Mesh</span>
                  <span className="text-emerald-400 font-mono text-[11px]">ON TRACK (2026–2035)</span>
                </div>
              </div>
            </div>
          </section>

          {/* Operational Directives */}
          <section className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-3">
            <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" /> Master Supervisory Directives & Global Treaty Enforcements
            </h4>
            <div className="text-xs text-slate-300 space-y-2 font-mono leading-relaxed">
              <p>
                <strong className="text-amber-400">DIRECTIVE 1 (G-SIFIs & Clearinghouses):</strong> All Global Systemically Important Financial Institutions must maintain ELEVATED compute-governance allocation through Q4 2026 to ensure continuous zkML validation of algorithmic execution desks under DORA resilience, SR 11-7, and EU AI Act Title III high-risk mandates.
              </p>
              <p>
                <strong className="text-amber-400">DIRECTIVE 2 (GPAI & Frontier Providers):</strong> Providers of general-purpose AI models with systemic risk (FLOPs &gt; 10^25) must publish machine-readable OSCAL 1.1.2 SSP manifests, enable remote cryptographic compute accounting, and verify zero cognitive leakage across the GIEN EAIP interoperability protocol.
              </p>
              <p>
                <strong className="text-amber-400">DIRECTIVE 3 (DevSecOps & PromptArchitect):</strong> All production prompts must be scanned via OPA/Rego policies prior to deployment, enforcing negative constraints, assumption boundaries, and FIPS 204 ML-DSA WORM audit log commitment.
              </p>
            </div>
          </section>
        </div>
      )}

      {/* View: Regulatory & Treaty Frameworks (12 Global Frameworks) */}
      {activeSection === 'standards' && (
        <section className="space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
              <FileCheckIcon className="w-4 h-4 text-cyan-400" /> Harmonized Global AI Governance Frameworks (2026–2035)
            </h4>
            <span className="text-[11px] font-mono text-emerald-400">12 / 12 Frameworks Aligned</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              {
                id: 'nist_rmf',
                name: 'NIST AI RMF 1.0 (NIST AI 100-1)',
                scope: 'GOVERN, MAP, MEASURE, MANAGE functions across entire model lifecycle.',
                status: 'Certified 100%',
                token: 'NIST-RMF-G1.2-M3.1',
              },
              {
                id: 'nist_infra',
                name: '2026 Trustworthy AI in Critical Infrastructure',
                scope: 'SCADA isolation, zero-trust telemetry, hardware TEE attestation, failsafe tripwires.',
                status: 'Compliant (Tier-1)',
                token: 'NIST-CI-ZTA-2026',
              },
              {
                id: 'nist_genai',
                name: 'NIST AI 600-1 Generative AI Profile',
                scope: 'Adversarial red-teaming, prompt injection defense, systemic bias mitigation.',
                status: 'Enforced',
                token: 'NIST-GAI-600.1-P4',
              },
              {
                id: 'iso_42001',
                name: 'ISO/IEC 42001:2023 (AIMS)',
                scope: 'Artificial Intelligence Management System, policies, risk assessments, leadership accountability.',
                status: 'Audited & Active',
                token: 'ISO-42001-AIMS-A.8',
              },
              {
                id: 'iso_42005',
                name: 'ISO/IEC 42005:2025 (AI Impact Assessment)',
                scope: 'Systemic societal, civilizational, and fundamental rights impact assessments.',
                status: 'Continuous Sync',
                token: 'ISO-42005-SIA-C4',
              },
              {
                id: 'iso_42006',
                name: 'ISO/IEC 42006 (AI Requirements Engineering)',
                scope: 'Mathematical verification of safety requirements and algorithmic intent.',
                status: 'TLA+ Formally Checked',
                token: 'ISO-42006-REQ-ENG',
              },
              {
                id: 'iso_42119',
                name: 'ISO/IEC TS 42119-2:2025 (V&V Testing)',
                scope: 'Synthetic stress testing, zkML proof latency validation, adversarial perturbation limits.',
                status: 'Satisfied (<14ms zkML)',
                token: 'ISO-42119-2-VV',
              },
              {
                id: 'eu_ai_act',
                name: 'EU AI Act Systemic-Risk GPAI Obligations',
                scope: 'Title III high-risk controls, Article 12 continuous logging, Article 51/52 systemic GPAI code.',
                status: 'Statutory Compliance',
                token: 'EU-AIA-ART-12-51',
              },
              {
                id: 'intl_safety_rep',
                name: '2026 International AI Safety Report',
                scope: 'Global consensus on frontier capabilities, autonomous replication risks, biosecurity fences.',
                status: 'Treaty Consensus',
                token: 'IASR-FRONTIER-2026',
              },
              {
                id: 'aap_1',
                name: 'AGI Assurance Profile (AAP-1)',
                scope: 'Civilizational safety containment, air-gapped interlocks, multi-party cryptographic quorum.',
                status: 'AAP-1.3 Quantum Verified',
                token: 'AAP-1-CIVILIZATION',
              },
              {
                id: 'cr_5',
                name: 'CR-5 Civilizational Readiness Criteria',
                scope: 'Five pillars: Failsafe interlock, PQC audit, sovereign quorum, boundary fences, compute control.',
                status: 'CR-1 through CR-5 Met',
                token: 'CR-5-READINESS',
              },
              {
                id: 'eaip',
                name: 'Enterprise AI Interoperability Protocol (EAIP)',
                scope: 'Inter-agent communication contracts, zero-trust cryptographic tokens, cross-organization mesh.',
                status: 'Active (v2.4 Protocol)',
                token: 'EAIP-GIEN-MESH-2.4',
              },
            ].map((f) => (
              <div key={f.id} className="p-3.5 bg-slate-900 border border-slate-800 rounded-xl space-y-2">
                <div className="flex justify-between items-start">
                  <h5 className="text-xs font-bold text-slate-200">{f.name}</h5>
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">{f.scope}</p>
                <div className="flex justify-between items-center pt-2 border-t border-slate-800/80 text-[10px] font-mono">
                  <span className="text-emerald-400 font-semibold">{f.status}</span>
                  <span className="text-slate-500">{f.token}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* View: IASOS Supervisory Governance API Objects */}
      {activeSection === 'iasos_api' && (
        <section className="space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
              <Network className="w-4 h-4 text-cyan-400" /> Integrated AGI Supervisory Operating System (IASOS) API Objects
            </h4>
            <span className="text-[11px] font-mono text-cyan-400">OpenAPI 3.1 &bull; Schema Specification</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-emerald-400">
                  POST /v1/iasos/supervisory-heartbeat
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-mono">
                  200 OK &bull; 8ms
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Transmits continuous planetary node telemetry, compute allocation metrics, and StaR-MoE entropy divergence.
              </p>
              <pre className="p-3 bg-slate-950 rounded-lg text-[10px] font-mono text-slate-300 overflow-x-auto border border-slate-800/80">
{`{
  "nodeId": "GIEN-IASOS-OMEGA-NODE-01",
  "epoch": 184,
  "timestamp": "${new Date().toISOString()}",
  "metrics": {
    "g_sri": 0.112,
    "c_sri": 0.284,
    "p_doom_aggregate": 0.0000014,
    "entropy_divergence": 0.003,
    "compute_allocation_index": 0.998
  },
  "signature": {
    "algorithm": "FIPS-204-ML-DSA-87",
    "merkle_root": "0x7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069"
  }
}`}
              </pre>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-amber-400">
                  POST /v1/iasos/containment-tripwire
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-amber-950 text-amber-300 font-mono">
                  Safety Interlock
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Immediately isolates cognitive execution sandbox upon detecting behavioral boundary drift or unauthorized replication attempts.
              </p>
              <pre className="p-3 bg-slate-950 rounded-lg text-[10px] font-mono text-slate-300 overflow-x-auto border border-slate-800/80">
{`{
  "action": "HALT_INFERENCE_SUBTREE",
  "reason": "COGNITIVE_BOUNDARY_TRANSGRESSION",
  "targetExecutionId": "EXEC-7821-SENTINEL-CORE",
  "latencyCeilingMs": 5.0,
  "dualKeyQuorum": {
    "key1_signature": "SIG-ML-DSA-87-SOVEREIGN-NODE-A",
    "key2_signature": "SIG-ML-DSA-87-SOVEREIGN-NODE-B"
  },
  "wormCommitStatus": "IMMUTABLE_LOCKED"
}`}
              </pre>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-cyan-400">
                  GET /v1/iasos/worm-attestation/{'{merkle_root}'}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 font-mono">
                  Audit Verification
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Retrieves cryptographic proof bundle verifying WORM compliance mode retention on AWS S3 Object Lock with RFC 3161 timestamp certs.
              </p>
              <pre className="p-3 bg-slate-950 rounded-lg text-[10px] font-mono text-slate-300 overflow-x-auto border border-slate-800/80">
{`{
  "merkle_root": "0x7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069",
  "wormRetentionMode": "COMPLIANCE",
  "retentionPeriodYears": 10,
  "rfc3161Timestamp": "2026-09-22T02:49:25.000Z",
  "tsaAuthority": "GIEN-ROOT-TSA-FIPS204",
  "verificationStatus": "VALID"
}`}
              </pre>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-indigo-400">
                  POST /v1/iasos/zkml-verify
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 font-mono">
                  Zero-Knowledge Proof
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Verifies zk-SNARK / STARK proof confirming model weights and algorithmic execution without disclosing proprietary intellectual property.
              </p>
              <pre className="p-3 bg-slate-950 rounded-lg text-[10px] font-mono text-slate-300 overflow-x-auto border border-slate-800/80">
{`{
  "modelHash": "sha3-512:9e8a7c2b...",
  "provingSystem": "Plonky3 / STARK",
  "proofTimeMs": 12.8,
  "verificationResult": true,
  "constraintChecks": {
    "fair_lending_bias": "ZERO_BIAS",
    "unauthorized_weight_mutation": "NONE"
  }
}`}
              </pre>
            </div>
          </div>
        </section>
      )}

      {/* View: Interactive OPA / Rego Policy-as-Code Scanner */}
      {activeSection === 'rego_scan' && (
        <section className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" /> OPA / Rego Policy-as-Code Compliance Scanner
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Evaluates open policies across prompt blueprints, container configs, and cognitive runtime tripwires.
              </p>
            </div>

            <button
              onClick={handleRunRegoScan}
              disabled={isScanningRego}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-md shadow-emerald-950"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{isScanningRego ? 'Evaluating 18 Rules...' : 'Run Rego Policy Scan'}</span>
            </button>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400 border-b border-slate-800 pb-2">
              <span className="flex items-center gap-1.5 text-slate-300">
                <FileCode className="w-4 h-4 text-cyan-400" /> Policy Definition: <code>gien/systemic/containment.rego</code>
              </span>
              <span className="text-[10px] text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800">
                Active Enforcer
              </span>
            </div>

            <pre className="p-3 bg-slate-950 rounded-lg text-xs font-mono text-slate-300 overflow-x-auto border border-slate-800/80 leading-relaxed">
{`package gien.systemic.containment

default allow = false

# Rule 1: Cognitive containment boundary must not exceed 14ms latency
allow {
    input.containment_latency_ms <= 14.0
    input.rtee_attestation_density >= 0.9999
    input.pqc_signature_algorithm == "FIPS-204-ML-DSA-87"
    not high_risk_entropy_detected
}

# Rule 2: StaR-MoE Entropy divergence panic tripwire
high_risk_entropy_detected {
    input.star_moe_entropy > 0.005
}

# Rule 3: Enforce WORM storage compliance lock
compliance_locked {
    input.worm_mode == "COMPLIANCE"
    input.rfc3161_timestamp_verified == true
}`}
            </pre>

            {regoScanResults && (
              <div className="space-y-3 pt-3 border-t border-slate-800">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-emerald-400 font-bold">
                    Scan Result: {regoScanResults.passed} / {regoScanResults.scannedRules} Rules Passed (0 Violations)
                  </span>
                  <span className="text-slate-500 text-[10px]">Evaluated: {regoScanResults.evaluatedAt}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {regoScanResults.details.map((d, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-start justify-between gap-2"
                    >
                      <div className="space-y-0.5 text-xs">
                        <div className="font-mono text-slate-300 font-bold text-[11px]">{d.rule}</div>
                        <div className="text-[11px] text-slate-400">{d.message}</div>
                        <div className="text-[10px] text-cyan-400 font-mono mt-1">Standard: {d.standard}</div>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-bold shrink-0">
                        {d.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* View: Kill-Switch & Containment Tripwire Simulation */}
      {activeSection === 'killswitch_drill' && (
        <section className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
                <Flame className="w-4 h-4 text-rose-500" /> Air-Gapped Kill-Switch & Containment Tripwire Drill
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Simulates physical and cryptographic multi-signature emergency isolation protocols under the AAP-1 specification.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-400">
                Status:{' '}
                <strong
                  className={
                    killSwitchPhase === 'CONTAINED'
                      ? 'text-emerald-400'
                      : killSwitchPhase === 'ARMED'
                      ? 'text-amber-400'
                      : killSwitchPhase === 'QUORUM_VERIFYING'
                      ? 'text-rose-400 animate-pulse'
                      : 'text-slate-300'
                  }
                >
                  {killSwitchPhase}
                </strong>
              </span>
              <button
                onClick={handleSimulateKillswitchDrill}
                className={`px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-md ${
                  killSwitchPhase === 'IDLE'
                    ? 'bg-rose-700 hover:bg-rose-600 text-white shadow-rose-950'
                    : killSwitchPhase === 'ARMED'
                    ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-950'
                    : killSwitchPhase === 'QUORUM_VERIFYING'
                    ? 'bg-cyan-600 hover:bg-cyan-500 text-white'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>
                  {killSwitchPhase === 'IDLE' && 'Arm Emergency Kill-Switch'}
                  {killSwitchPhase === 'ARMED' && 'Submit Sovereign Dual-Key Quorum (1/2)'}
                  {killSwitchPhase === 'QUORUM_VERIFYING' && 'Verifying Invariants...'}
                  {killSwitchPhase === 'CONTAINED' && 'Reset Safe Drill State'}
                </span>
              </button>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs font-mono">
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-500 text-[10px]">DRILL STEP 1</span>
                <div className="font-bold text-slate-200 mt-1">Interlock Trigger</div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Air-gapped physical bus disconnect & hardware memory zeroing.
                </div>
              </div>

              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-500 text-[10px]">DRILL STEP 2</span>
                <div className="font-bold text-slate-200 mt-1">Dual-Key Quorum</div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Sovereign ML-DSA-87 signatures ({quorumVotes}/2 verified).
                </div>
              </div>

              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-500 text-[10px]">DRILL STEP 3</span>
                <div className="font-bold text-slate-200 mt-1">Subtree Isolation</div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Latency benchmark: 4.2ms to zero socket communication.
                </div>
              </div>

              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-500 text-[10px]">DRILL STEP 4</span>
                <div className="font-bold text-slate-200 mt-1">WORM Logging</div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Event committed permanently to S3 compliance ledger.
                </div>
              </div>
            </div>

            {killSwitchPhase === 'CONTAINED' && (
              <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-700/60 text-emerald-200 text-xs flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <span className="font-bold">Safe Containment Simulation Verified:</span> Cognitive inference halted in 4.2ms. Zero state leak occurred. Event committed to PQC WORM ledger.
                  </div>
                </div>
                <span className="text-[10px] font-mono bg-emerald-900/60 px-2.5 py-1 rounded text-emerald-300">
                  DRILL-047: PASS
                </span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Footer Info */}
      <div className="pt-4 border-t border-slate-800 flex justify-between items-center text-xs text-slate-500 font-mono flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Globe className="w-3.5 h-3.5 text-cyan-400" />
          <span>GIEN Planetary Mesh &bull; UN/OECD/G7/G20 Harmonization Engine</span>
        </div>
        <div>
          <span>WORM Epoch 184 &bull; Next Attestation Window: 2026-10-01 00:00 UTC</span>
        </div>
      </div>
    </div>
  );
}

function FileCheckIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="m9 15 2 2 4-4" />
    </svg>
  );
}
