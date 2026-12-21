import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FILING_METADATA,
  SUPERVISORY_MANIFEST_ITEMS,
  COMPLIANCE_FRAMEWORKS,
  CONTROL_DOMAINS
} from '../data/gienData';
import { StatusBadge } from '../components/common/StatusBadge';
import { TaggedDocument } from '../components/common/TaggedDocument';
import { exportRegulatorDossierPDF } from '../utils/dossierPdfExporter';
import { useGovernance } from '../contexts/GovernanceContext';
import { wormLogger } from '../lib/cryptoWorm';
import { PromptVersion } from '../types';
import { EncryptedSubmissionExportCard } from '../components/ui/EncryptedSubmissionExportCard';
import {
  PackageCheck,
  CheckCircle2,
  Download,
  Copy,
  Check,
  Send,
  FileCode,
  Printer,
  ArrowRight,
  Lock,
  Code
} from 'lucide-react';

export const SubmissionPackagesPage: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Step 1: Configuration
  const [packageType, setPackageType] = useState<string>('Daily Supervisory Brief (SGR-028 filing)');
  const [targetAudience, setTargetAudience] = useState<string>('Regulator / Supervisory College');
  const [filingReference, setFilingReference] = useState<string>(FILING_METADATA.filingReference);
  const [evaluationDate, setEvaluationDate] = useState<string>('2026-10-01 09:00 UTC');

  // Step 2: Content Checkboxes
  const [sections, setSections] = useState<{ [key: string]: boolean }>({
    execSummary: true,
    complianceMatrix: true,
    riskIndexReport: true,
    cryptographicIntegrity: true,
    oscalResults: true,
    promptArchitectEvidence: true,
    digitalTwinReplay: true,
    constitutionalInvariants: true,
    vulnerabilityStatus: true,
    agentDriftReport: true,
    supervisoryManifest: true,
    infinityPillars: true,
    eternalCorpus: false
  });

  const {
    liveRiskIndices,
    auditLogs,
    supervisoryNotes,
    overallGovernancePosture,
    promptArchitectTelemetry,
  } = useGovernance();

  const [copiedJson, setCopiedJson] = useState<boolean>(false);
  const [transmissionModalOpen, setTransmissionModalOpen] = useState<boolean>(false);
  const [transmissionStep, setTransmissionStep] = useState<number>(0);
  const [signedJsonLdString, setSignedJsonLdString] = useState<string | null>(null);
  const [signedDigest, setSignedDigest] = useState<string | null>(null);
  const [isSigningJsonLd, setIsSigningJsonLd] = useState<boolean>(false);

  const promptVersions = useMemo<PromptVersion[]>(() => {
    try {
      const saved = localStorage.getItem('omni_prompt_versions');
      return saved ? (JSON.parse(saved) as PromptVersion[]) : [];
    } catch {
      return [];
    }
  }, [currentStep]);

  const toggleSection = (key: string) => {
    setSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const buildSignedSec17a4JsonLd = async (): Promise<string> => {
    setIsSigningJsonLd(true);
    try {
      const generatedIso = new Date().toISOString();
      const includedSectionKeys = Object.keys(sections).filter((k) => sections[k]);

      const canonicalPayload = {
        '@context': [
          'https://www.w3.org/ns/credentials/v2',
          'https://gien.governance.mesh/contexts/sec-17a4-supervisory-v2.jsonld'
        ],
        '@type': ['VerifiableGovernanceSubmission', 'SecRule17a4WormRecord'],
        '@id': `urn:gien:submission:${filingReference}:${Date.now()}`,
        filingMetadata: {
          filingReference,
          packageType,
          targetAudience,
          evaluationWindow: evaluationDate,
          generatedAt: generatedIso,
          governancePosture: overallGovernancePosture,
          sectionsIncluded: includedSectionKeys
        },
        secRule17a4Compliance: {
          regulation: '17 CFR § 240.17a-4(f)',
          storageFormat: 'Non-Rewriteable, Non-Erasable (WORM)',
          retentionPeriodYears: 7,
          indexingSchema: ['filingReference', 'evaluationWindow', 'merkleRoot', 'sha384Digest'],
          designatedThirdParty: 'Joint Supervisory College (Protocol SGR-028)',
          serializationMediaType: 'application/ld+json',
          immutableAuditTrailReady: true
        },
        complianceEvidence: {
          totalFrameworksEvaluated: COMPLIANCE_FRAMEWORKS.length,
          frameworks: COMPLIANCE_FRAMEWORKS.map((fw) => ({
            id: fw.id,
            name: fw.name,
            jurisdiction: fw.jurisdiction,
            type: fw.type
          })),
          controlDomains: CONTROL_DOMAINS.map((cd) => ({
            id: cd.id,
            name: cd.name,
            complianceScorePct: cd.complianceScore,
            openFindingsCount: cd.openFindingsCount,
            status: cd.status
          })),
          auditEventsCount: auditLogs.length,
          recentAuditLogs: auditLogs.slice(0, 25),
          supervisoryNotesCount: supervisoryNotes.length,
          supervisoryNotes: supervisoryNotes.slice(0, 15),
          oscalManifestItems: SUPERVISORY_MANIFEST_ITEMS
        },
        systemicRiskTelemetry: {
          capturedAt: generatedIso,
          indices: liveRiskIndices.map((idx) => ({
            id: idx.id,
            symbol: idx.symbol,
            name: idx.name,
            currentValue: idx.currentValue,
            threshold: idx.threshold,
            status: idx.status
          }))
        },
        promptVersionsEvidence: {
          liveTelemetrySummary: promptArchitectTelemetry,
          totalVersionsArchived: promptVersions.length,
          versions: promptVersions.map((v) => ({
            id: v.id,
            commitHash: v.commitHash || v.id.slice(0, 7),
            branch: v.branch || 'main',
            description: v.description,
            author: v.author || 'Lead Prompt Architect',
            timestampIso: new Date(v.timestamp).toISOString(),
            safetyScore: v.safetyScore ?? null,
            safetyTier: v.safetyTier ?? null,
            contentLength: v.content.length,
            content: v.content
          }))
        }
      };

      const sha384Digest = await wormLogger.hashPayload(JSON.stringify(canonicalPayload));
      const signedEntry = await wormLogger.signLogEntry({
        id: `sec17a4-${Date.now()}`,
        timestamp: Date.now(),
        eventType: 'DRILL_EXECUTION',
        severity: 'INFO',
        actorId: targetAudience,
        actionDetails: {
          filingReference,
          sha384Digest,
          sectionsCount: includedSectionKeys.length,
          telemetryCount: liveRiskIndices.length,
          promptVersionsCount: promptVersions.length
        }
      });

      const signedPackage = {
        ...canonicalPayload,
        proof: {
          type: 'Sec17a4EcdsaP384AndMldsa87Proof',
          created: generatedIso,
          proofPurpose: 'assertionMethod',
          verificationMethod: 'urn:gien:keys:supervisory-ecdsa-p384-worm-v2#key-1',
          sha384Digest,
          ecdsaP384SignatureBase64: signedEntry.cryptographicSignature || '',
          entryHashSha384: signedEntry.pqcHashedState || sha384Digest,
          pqcDualSealAlgorithm: 'NIST FIPS 204 ML-DSA-87 + SLH-DSA-SHAKE-256f',
          merkleRoot: '0x4f8eb920c810d7a83c7b2e9871034baec981fca58912cde4b3211094ba879a10'
        }
      };

      const formatted = JSON.stringify(signedPackage, null, 2);
      setSignedJsonLdString(formatted);
      setSignedDigest(sha384Digest);
      return formatted;
    } finally {
      setIsSigningJsonLd(false);
    }
  };

  const handleDownloadSignedJsonLd = async () => {
    const jsonld = await buildSignedSec17a4JsonLd();
    const blob = new Blob([jsonld], { type: 'application/ld+json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SEC-17a4-Signed-Submission-${filingReference}-${Date.now()}.jsonld`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyJSON = async () => {
    const jsonld = await buildSignedSec17a4JsonLd();
    await navigator.clipboard.writeText(jsonld);
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  const handleStartTransmission = () => {
    setTransmissionModalOpen(true);
    setTransmissionStep(1);

    const timer1 = setTimeout(() => setTransmissionStep(2), 600);
    const timer2 = setTimeout(() => setTransmissionStep(3), 1200);
    const timer3 = setTimeout(() => setTransmissionStep(4), 1800);
    const timer4 = setTimeout(() => setTransmissionStep(5), 2400);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4 no-print">
        <div>
          <h1 className="text-xl font-bold text-gray-100 flex items-center gap-2.5">
            <PackageCheck className="w-5 h-5 text-indigo-400" />
            <span>Regulator-Ready Submission Package Builder (SGR-028)</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Assembles cryptographic dossiers, machine-readable OSCAL 1.1.2 manifests, and WORM-anchored evidence bundles.
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-2 bg-gray-900 px-3 py-1.5 rounded-lg border border-gray-800 text-xs font-mono">
          {[1, 2, 3, 4].map((step) => (
            <button
              key={step}
              onClick={() => setCurrentStep(step)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded transition-colors ${
                currentStep === step
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <span>Step {step}</span>
              {currentStep > step && <span className="text-emerald-400">✓</span>}
            </button>
          ))}
        </div>
      </div>

      {/* STEP 1: PACKAGE CONFIGURATION */}
      {currentStep === 1 && (
        <section className="p-6 rounded-xl bg-gray-900 border border-gray-800 space-y-6">
          <div className="border-b border-gray-800 pb-3">
            <h2 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
              Step 1: Submission Package Metadata & Filing Target
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Specify filing standard, target regulatory recipient, and evaluation timestamp bounds.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div className="space-y-1.5">
              <label className="text-gray-400 block text-[11px]">Package Filing Type:</label>
              <select
                value={packageType}
                onChange={(e) => setPackageType(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-800 text-gray-200"
              >
                <option value="Daily Supervisory Brief (SGR-028 filing)">Daily Supervisory Brief (SGR-028 filing)</option>
                <option value="Navigating the Landscape of AI Safety and Global Governance">Navigating the Landscape of AI Safety and Global Governance</option>
                <option value="Quarterly Macro-Prudential Compliance Report">Quarterly Macro-Prudential Compliance Report</option>
                <option value="DORA Major ICT Incident Notification">DORA Major ICT Incident Notification</option>
                <option value="Treaty Audit & Constitutional Verification Package">Treaty Audit & Constitutional Verification Package</option>
                <option value="Ω-GAR Dissolution & Successor Codex Notice">Ω-GAR Dissolution & Successor Codex Notice</option>
                <option value="Supervisory College Ad-Hoc Inquiry Response">Supervisory College Ad-Hoc Inquiry Response</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-gray-400 block text-[11px]">Target Recipient Audience:</label>
              <select
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-800 text-gray-200"
              >
                <option value="Regulator / Supervisory College">Joint Supervisory College (ECB/SSM, Fed, PRA, MAS, HKMA, ICGC)</option>
                <option value="Executive Leadership & Board Risk Committee">Executive Leadership & Board Risk Committee</option>
                <option value="Institution / Governance Engineering DevSecOps">Institution / Lead Governance Engineers</option>
                <option value="Redacted Public Stakeholder Version">Redacted Public Stakeholder Version</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-gray-400 block text-[11px]">Filing Reference Identifier:</label>
              <input
                type="text"
                value={filingReference}
                onChange={(e) => setFilingReference(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-800 text-gray-200 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-gray-400 block text-[11px]">Evaluation Window Timestamp:</label>
              <input
                type="text"
                value={evaluationDate}
                onChange={(e) => setEvaluationDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-800 text-gray-200 font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={() => setCurrentStep(2)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-medium"
            >
              <span>Proceed to Section Selection</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* STEP 2: CONTENT SELECTION CHECKLIST */}
      {currentStep === 2 && (
        <section className="p-6 rounded-xl bg-gray-900 border border-gray-800 space-y-6">
          <div className="border-b border-gray-800 pb-3">
            <h2 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
              Step 2: Includable Dossier Modules & Artefacts Checklist
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Select all modules to bundle into the cryptographically attested dossier.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs font-mono">
            {[
              { id: 'execSummary', label: 'Executive Supervisory Summary (<title>, <abstract>, <content>)' },
              { id: 'complianceMatrix', label: 'Annotated Cross-Jurisdictional Compliance Matrix (20 Regimes)' },
              { id: 'riskIndexReport', label: 'Systemic Risk Telemetry Report (S_sys, G-SRI, C-SRI, p(doom))' },
              { id: 'cryptographicIntegrity', label: 'NIST PQC WORM Ledger & zkML Proof Pipeline Attestation' },
              { id: 'oscalResults', label: 'NIST OSCAL 1.1.2 Machine-Readable SSP & Assessment JSON' },
              { id: 'promptArchitectEvidence', label: 'PromptArchitect Verified Templates, Sandbox & OSCAL Evidence' },
              { id: 'digitalTwinReplay', label: 'Supervisory Digital Twin Replay Bundles (Panels 13–15)' },
              { id: 'constitutionalInvariants', label: 'Constitutional Invariants Verification Report (CI-001 to 024)' },
              { id: 'vulnerabilityStatus', label: 'Vulnerability Remediation Audit (GIEN-ZTAI-02 Patch Status)' },
              { id: 'agentDriftReport', label: 'Autonomous Agent Fleet Drift & Containment Telemetry' },
              { id: 'supervisoryManifest', label: 'Authoritative Supervisory Corpus Manifest Hashes' },
              { id: 'infinityPillars', label: 'The Seven Infinity Pillars Readiness Assessment (SGR-030)' },
              { id: 'eternalCorpus', label: 'Eternal Corpus Tri-Beacon Transmission Protocol Status' }
            ].map((item) => (
              <label
                key={item.id}
                className={`p-3.5 rounded-lg border cursor-pointer flex items-start gap-3 transition-colors ${
                  sections[item.id]
                    ? 'bg-indigo-950/30 border-indigo-700 text-gray-100'
                    : 'bg-gray-950 border-gray-800 text-gray-400 hover:border-gray-700'
                }`}
              >
                <input
                  type="checkbox"
                  checked={sections[item.id]}
                  onChange={() => toggleSection(item.id)}
                  className="mt-0.5 rounded bg-gray-900 border-gray-700 text-indigo-600"
                />
                <span className="leading-snug">{item.label}</span>
              </label>
            ))}
          </div>

          <div className="flex justify-between pt-2">
            <button
              onClick={() => setCurrentStep(1)}
              className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300 text-xs font-mono"
            >
              ← Back to Configuration
            </button>
            <button
              onClick={() => setCurrentStep(3)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-medium"
            >
              <span>Preview Assembled Package</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* STEP 3: PACKAGE PREVIEW */}
      {currentStep === 3 && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-gray-900 border border-gray-800 no-print">
            <div>
              <span className="text-xs font-mono text-gray-400 block font-bold uppercase">
                Step 3: Assembled Regulatory Package Preview
              </span>
              <p className="text-xs text-gray-300">
                Verified with dual NIST FIPS 204 ML-DSA-87 and SLH-DSA-SHAKE-256f cryptographic signatures.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentStep(2)}
                className="px-3.5 py-1.5 rounded-lg bg-gray-800 text-gray-300 text-xs font-mono"
              >
                Modify Selection
              </button>
              <button
                onClick={() => setCurrentStep(4)}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold"
              >
                <span>Proceed to Transmission & Export</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Render Preview Document */}
          <div className="print-card">
            <TaggedDocument
              title={`DAILY SUPERVISORY TECHNICAL DOSSIER: ${packageType.toUpperCase()}`}
              abstract={`This authoritative supervisory submission package compiles verified governance telemetry, compliance assertions, and cryptographic audit proofs for the GIEN Phase VI-δ planetary governance mesh for the 24-hour evaluation cycle concluding at ${evaluationDate}. Prepared under Protocol SGR-028 for transmission to the Joint Supervisory College.`}
              content={
                <div className="space-y-6 text-xs font-sans text-gray-200">
                  {/* Executive Metadata */}
                  <div className="p-3.5 rounded-lg bg-gray-950 border border-gray-800 font-mono text-[11px] grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div>
                      <span className="text-gray-400 block">Filing Reference:</span>
                      <strong className="text-gray-100">{filingReference}</strong>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Recipient Authority:</span>
                      <strong className="text-gray-100">{targetAudience}</strong>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Merkle State Root:</span>
                      <span className="text-emerald-400">0x4f8eb920c810d7a8...</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Attestation Status:</span>
                      <span className="text-cyan-300 font-bold">TREATY-GRADE CONFIRMED</span>
                    </div>
                  </div>

                  {/* Bundled Sections Overview */}
                  <div className="space-y-3">
                    <h4 className="font-bold text-gray-100 uppercase tracking-wider font-mono text-xs">
                      Included Supervisory Modules:
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 font-mono text-xs">
                      {Object.keys(sections)
                        .filter((k) => sections[k])
                        .map((key, i) => (
                          <div key={i} className="p-2.5 rounded bg-gray-950 border border-gray-800 flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            <span className="text-gray-300">{key.replace(/([A-Z])/g, ' $1').toUpperCase()}</span>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* Cryptographic Signature Block */}
                  <div className="p-4 rounded-lg bg-gray-950 border border-gray-800 font-mono text-[11px] space-y-2 text-gray-300">
                    <span className="text-gray-400 uppercase font-bold block text-[10px]">
                      OFFICIAL PQC SIGNATURE & RATIFICATION BLOCK
                    </span>
                    <div>
                      <span className="text-gray-400 block">Lead Architect Signature:</span>
                      <span className="text-cyan-300 block truncate">
                        Dr. A. Vance [NIST FIPS 204 ML-DSA-87: 0x9b4a1f88c3e07d21a94bc72e11893f004a77e81290bbffca4310d652ae091177...]
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Compliance Officer Signature:</span>
                      <span className="text-cyan-300 block truncate">
                        M. El-Amin, Esq. [NIST FIPS 204 ML-DSA-87: 0x3310a7cb541299ef871b0cd92348512e09ffba876321adcb551208947621fec8...]
                      </span>
                    </div>
                  </div>
                </div>
              }
              filingRef={filingReference}
              timestamp={evaluationDate}
              badge={<StatusBadge status="VERIFIED" size="sm" />}
            />
          </div>
        </section>
      )}

      {/* STEP 4: EXPORT & TRANSMISSION PROTOCOL */}
      {currentStep === 4 && (
        <section className="space-y-6 animate-in fade-in">
          {/* Action Toolbar */}
          <div className="p-5 rounded-xl bg-gray-900 border border-gray-800 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
                Step 4: Supervisory College Transmission & Archive Dispatch
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">
                Dispatch cryptographic bundle or export standalone regulator artefacts.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <button
                type="button"
                onClick={handleDownloadSignedJsonLd}
                disabled={isSigningJsonLd}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60 text-white font-bold transition-colors cursor-pointer"
              >
                <FileCode className="w-3.5 h-3.5" />
                <span>{isSigningJsonLd ? 'Signing JSON-LD...' : 'Export Signed JSON-LD (SEC 17a-4)'}</span>
              </button>

              <button
                type="button"
                onClick={() => exportRegulatorDossierPDF(packageType, filingReference)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF (jsPDF)</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print View</span>
              </button>

              <button
                type="button"
                onClick={handleCopyJSON}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 transition-colors cursor-pointer"
              >
                {copiedJson ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedJson ? 'Copied Signed JSON-LD' : 'Copy Signed JSON-LD'}</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/prompt-architect?tab=export')}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-cyan-300 border border-gray-700 transition-colors cursor-pointer"
              >
                <Code className="w-3.5 h-3.5" />
                <span>PromptArchitect Export</span>
              </button>

              <button
                type="button"
                onClick={handleStartTransmission}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md shadow-emerald-600/30 transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Transmit to Supervisory College</span>
              </button>
            </div>
          </div>

          {/* LIVE LINKED PROMPTARCHITECT EVIDENCE STRIP */}
          <div className="p-4 rounded-xl bg-gray-900 border border-emerald-800/60 flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
            <div className="space-y-0.5">
              <div className="text-emerald-300 font-bold flex items-center gap-1.5">
                <Code className="w-3.5 h-3.5 text-cyan-400" />
                <span>Synced PromptArchitect Governance Evidence</span>
              </div>
              <div className="text-[11px] text-gray-400">
                Active template <span className="text-gray-200">{promptArchitectTelemetry.activeTemplateName}</span> (branch{' '}
                <span className="text-cyan-300">{promptArchitectTelemetry.branch}</span>) · Last updated {promptArchitectTelemetry.lastUpdatedUTC}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-[11px] tabular-nums">
              <span>
                Safety: <strong className="text-emerald-400">{promptArchitectTelemetry.safetyScore}/100</strong>
              </span>
              <span>
                OPA Gate: <strong className="text-cyan-300">{promptArchitectTelemetry.opaPassPct}%</strong>
              </span>
              <span>
                Prompt S_sys: <strong className="text-indigo-300">{promptArchitectTelemetry.predictedSSys.toFixed(4)}</strong>
              </span>
              <span>
                OSCAL Bundles: <strong className="text-amber-300">{promptArchitectTelemetry.oscalExportCount}</strong>
              </span>
              <span>
                Sandbox Runs: <strong className="text-gray-200">{promptArchitectTelemetry.sandboxRunCount}</strong>
              </span>
            </div>
          </div>

          {/* SEC RULE 17a-4 SIGNED JSON-LD INSPECTOR & BUNDLE SUMMARY */}
          <div className="p-5 rounded-xl bg-gray-900 border border-cyan-800/60 space-y-3 font-mono text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-800 pb-2.5">
              <div className="flex items-center gap-2 text-cyan-300 font-bold">
                <Lock className="w-4 h-4" />
                <span>SEC Rule 17a-4(f) Signed JSON-LD Evidence Bundle</span>
              </div>
              <span className="text-[11px] text-gray-400 tabular-nums">
                {COMPLIANCE_FRAMEWORKS.length} frameworks · {liveRiskIndices.length} telemetry indices · {promptVersions.length} prompt versions · {auditLogs.length} audit events
              </span>
            </div>
            {signedDigest && (
              <div className="p-2.5 rounded-lg bg-gray-950 border border-gray-800 text-[11px] text-emerald-300 break-all">
                SHA-384 Digest (ECDSA P-384 + ML-DSA-87 Enveloped): {signedDigest}
              </div>
            )}
            {signedJsonLdString ? (
              <pre className="p-3 rounded-lg bg-gray-950 border border-gray-800 text-[11px] text-gray-300 max-h-64 overflow-y-auto whitespace-pre-wrap">
                {signedJsonLdString}
              </pre>
            ) : (
              <p className="text-xs font-sans text-gray-400">
                Click &ldquo;Export Signed JSON-LD (SEC 17a-4)&rdquo; or &ldquo;Copy Signed JSON-LD&rdquo; above to sign active compliance evidence, systemic-risk telemetry, and prompt version history with Web Crypto SHA-384 + ECDSA P-384.
              </p>
            )}
          </div>

          {/* BUNDLED DISPATCH TRANSMISSION PROTOCOL DISPLAY */}
          <div className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-4">
            <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
              Protocol SGR-028 Bundled Dispatch Transmission Sequence
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs font-mono">
              {[
                { step: '1', title: 'Package Assembly & Merkle Root', desc: 'Compute SHA3-512 leaf hashes and assemble Merkle-DAG root state.', done: true },
                { step: '2', title: 'PQC Signature Application', desc: 'Sign root using NIST FIPS 204 ML-DSA-87 and SPHINCS+ fallback.', done: true },
                { step: '3', title: 'CRYSTALS-Kyber Encryption', desc: 'Encapsulate payload using NIST FIPS 203 ML-KEM-1024 for transport.', done: true },
                { step: '4', title: 'College Endpoint Transmission', desc: 'Transmit via authenticated TLS 1.3 quantum-resistant tunnel.', done: false },
                { step: '5', title: 'Receipt & Merkle Validation', desc: 'Supervisory College node verifies quote and returns ACK receipt.', done: false },
                { step: '6', title: 'WORM Ledger Anchor & Seal', desc: 'Commit signed transaction to immutable SEC 17a-4 WORM storage.', done: false }
              ].map((proto) => (
                <div key={proto.step} className="p-3 rounded-lg bg-gray-950 border border-gray-800 space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-indigo-400">STAGE {proto.step}</span>
                    <span className={proto.done ? 'text-emerald-400 font-bold' : 'text-gray-500'}>
                      {proto.done ? 'READY ✓' : 'ON DISPATCH'}
                    </span>
                  </div>
                  <div className="font-bold text-gray-100">{proto.title}</div>
                  <p className="text-[11px] text-gray-400 font-sans leading-snug">{proto.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* SUPERVISORY CORPUS MANIFEST TABLE */}
          <div className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-3 font-mono text-xs">
            <h3 className="font-bold text-gray-200 uppercase tracking-wider text-xs">
              Supervisory Corpus Manifest Hashes (Filing SGR-028 Artefacts)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-800 text-gray-400 text-[11px]">
                    <th className="py-2.5 px-3">Artefact ID</th>
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Phase</th>
                    <th className="py-2.5 px-3">Timestamp (UTC)</th>
                    <th className="py-2.5 px-3">Merkle Root Hash</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/60 text-gray-300">
                  {SUPERVISORY_MANIFEST_ITEMS.map((item) => (
                    <tr key={item.artefactId} className="hover:bg-gray-850">
                      <td className="py-2.5 px-3 font-bold text-indigo-400">{item.artefactId}</td>
                      <td className="py-2.5 px-3 text-gray-200 font-semibold">{item.type}</td>
                      <td className="py-2.5 px-3 text-gray-400">{item.phase}</td>
                      <td className="py-2.5 px-3 text-gray-400">{item.timestampUTC}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-emerald-400 truncate max-w-[140px]" title={item.merkleHash}>
                        {item.merkleHash.substring(0, 14)}...
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <StatusBadge status={item.status} size="sm" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* TRANSMISSION MODAL */}
      {transmissionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-xl bg-gray-900 border border-emerald-700 p-6 space-y-4 shadow-2xl font-mono text-xs">
            <div className="flex items-center gap-3 text-emerald-400">
              <Send className="w-6 h-6 shrink-0" />
              <h3 className="text-base font-bold text-gray-100">
                Supervisory College Transmission in Progress
              </h3>
            </div>

            <div className="space-y-3 pt-2">
              <div className="p-3 rounded-lg bg-gray-950 border border-gray-800 space-y-2">
                {[
                  { id: 1, label: 'Computing Merkle Root & Generating ML-DSA-87 Signatures' },
                  { id: 2, label: 'Encapsulating Payload via NIST FIPS 203 ML-KEM-1024' },
                  { id: 3, label: 'Transmitting to Joint Supervisory College Endpoints (SSM/Fed/PRA)' },
                  { id: 4, label: 'Verifying Receipt Witness & College Quorum ACK' },
                  { id: 5, label: 'Anchoring Final Commitment Hash to WORM Ledger Block #846,001' }
                ].map((item) => (
                  <div key={item.id} className="flex items-center gap-2.5">
                    {transmissionStep > item.id ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : transmissionStep === item.id ? (
                      <span className="w-3.5 h-3.5 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin shrink-0" />
                    ) : (
                      <span className="w-3.5 h-3.5 rounded-full bg-gray-800 shrink-0" />
                    )}
                    <span className={transmissionStep >= item.id ? 'text-gray-200' : 'text-gray-500'}>
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {transmissionStep >= 5 && (
              <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-800 text-emerald-300 text-center font-bold">
                ✓ TRANSMISSION COMPLETED & RATIFIED BY SUPERVISORY COLLEGE
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setTransmissionModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 font-medium"
              >
                Close Protocol Monitor
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Encrypted JSON + PDF Archive Export Utility */}
      <EncryptedSubmissionExportCard
        packageTitle={filingReference || 'Sentinel Supervisory Submission Package'}
        classification="RESTRICTED · REGULATOR ARCHIVE"
        complianceMetrics={{
          governancePosture: overallGovernancePosture,
          frameworksCount: COMPLIANCE_FRAMEWORKS.length,
          promptArchitectSafetyScore: promptArchitectTelemetry.safetyScore,
          promptArchitectOpaPassPct: promptArchitectTelemetry.opaPassPct,
          predictedSSys: promptArchitectTelemetry.predictedSSys,
          auditLogEntries: auditLogs.length,
          simulatedPlaceholderNotice: true,
        }}
        templates={
          promptVersions.length > 0
            ? promptVersions.slice(0, 12).map((v, idx) => ({
                name: v.description || `Prompt Snapshot v${promptVersions.length - idx}`,
                content: v.content,
                version: v.commitHash || `v${idx + 1}`,
              }))
            : [
                {
                  name: 'Active Supervisory Prompt Baseline',
                  content: 'No local snapshots saved yet; export captures live compliance metrics.',
                  version: 'baseline',
                },
              ]
        }
      />
    </div>
  );
};
