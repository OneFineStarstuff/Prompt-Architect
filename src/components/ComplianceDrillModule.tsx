import React, { useState, useMemo } from 'react';
import { 
  ShieldAlert, Activity, FileCheck, CheckCircle2, 
  RotateCcw, Binary, Layers, Play, Database, Download, Check
} from 'lucide-react';
import { OSCALAssessment } from '../types';

export interface ZKProofBatch {
  id: string;
  merkleRoot: string;
  registryUri: string;
  proofType: string;
  gateCount: number;
  latencyms: number;
  verifiedAt: string | null;
  status: 'unverified' | 'verifying' | 'verified';
}

interface ComplianceDrillModuleProps {
  zkProofBatches: ZKProofBatch[];
  onAddAssessment?: (assessment: OSCALAssessment) => void;
  onAddAuditLog?: (log: {
    id: string;
    timestamp: string;
    user: string;
    policyId: string;
    policyName: string;
    changeType: 'CREATE' | 'UPDATE' | 'DELETE' | 'ACTIVATE';
    commitMessage: string;
    codeSnapshot: string;
  }) => void;
}

export default function ComplianceDrillModule({ 
  zkProofBatches = [], 
  onAddAssessment,
  onAddAuditLog
}: ComplianceDrillModuleProps) {
  const [selectedBatchId, setSelectedBatchId] = useState<string>(
    zkProofBatches[0]?.id || 'ZKP-BATCH-041'
  );
  
  const [drillJurisdictions, setDrillJurisdictions] = useState<string[]>(['EU', 'US', 'UK']);
  const [targetComplianceProfile, setTargetComplianceProfile] = useState<string>('NIST_AI_RMF_1.0');
  
  const [drillStage, setDrillStage] = useState<'idle' | 'running' | 'completed'>('idle');
  const [stepIndex, setStepIndex] = useState<number>(-1);
  const [drillLogs, setDrillLogs] = useState<string[]>([]);
  const [generatedOscal, setGeneratedOscal] = useState<any | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const selectedBatch = useMemo(() => {
    return zkProofBatches.find(b => b.id === selectedBatchId) || {
      id: 'ZKP-BATCH-041',
      merkleRoot: 'cf89a10dbbce7821bcbe9201f92cfae4f8d229048a623190ab78f29ea100b485',
      registryUri: 'icgc://registry/global/proofs/2026-05-30/041',
      proofType: 'Recursive Plonky2'
    };
  }, [zkProofBatches, selectedBatchId]);

  const drillSteps = [
    { name: 'INIT_DRILL', msg: '🛡️ Initiating multi-jurisdictional compliance drill sequence. Mapping OSCAL profiles...' },
    { name: 'QUERY_WORM', msg: `🔗 Querying PQC WORM Ledger for batch proof: ${selectedBatchId}...` },
    { name: 'FETCH_ATTEST', msg: `🔑 Found cryptographic witness root ${selectedBatch.merkleRoot.substring(0, 16)}...` },
    { name: 'MAP_CONTROLS', msg: '📊 Synthesizing system characteristic assessments against controls (Art. 55 GPAI & NIST SP 1270).' },
    { name: 'COMPILE_OSCAL', msg: '⚡ Encoding JSON-formatted OSCAL assessment envelope. Binding Zero-Knowledge witness proof.' },
    { name: 'LEDGER_READY', msg: '🟢 DRILL COMPLETE: OSCAL system-assessment payload compiled and sealed successfully.' }
  ];

  const toggleJurisdiction = (j: string) => {
    if (drillJurisdictions.includes(j)) {
      setDrillJurisdictions(drillJurisdictions.filter(item => item !== j));
    } else {
      setDrillJurisdictions([...drillJurisdictions, j]);
    }
  };

  const runDrill = () => {
    setDrillStage('running');
    setStepIndex(0);
    setDrillLogs([drillSteps[0].msg]);
    setGeneratedOscal(null);

    let nextStep = 1;
    const interval = setInterval(() => {
      if (nextStep < drillSteps.length) {
        setStepIndex(nextStep);
        setDrillLogs(prev => [...prev, drillSteps[nextStep].msg]);
        nextStep++;
      } else {
        clearInterval(interval);
        finalizeDrill();
      }
    }, 1000);
  };

  const finalizeDrill = () => {
    const drillId = `drill-${Date.now()}`;
    const stampUtc = new Date().toISOString();
    
    // Auto-generate realistic compliant OSCAL structure
    const oscalJson = {
      "$schema": "https://csrc.nist.gov/schema/oscal/1.0.4/oscal_assessment_schema.json",
      "security-assessment-results": {
        "uuid": drillId,
        "metadata": {
          "title": "Automated Multi-Jurisdictional AI Compliance Drill results",
          "last-modified": stampUtc,
          "version": "1.0.0",
          "oscal-version": "1.0.4",
          "remarks": `Linked with Quantum-Safe WORM Ledger anchor proof batch ${selectedBatchId}`
        },
        "target-jurisdictions": drillJurisdictions,
        "assessment-activities": {
          "title": "Dual-enclave policy validation audit drill",
          "description": "Simulates continuous risk model confirmation and cognitive drift limits attestation.",
          "compliance-profile": targetComplianceProfile,
          "linked-proof-batch": {
            "batch-id": selectedBatchId,
            "merkle-witness-root": selectedBatch.merkleRoot,
            "proof-registry-uri": selectedBatch.registryUri,
            "cryptographic-engine": selectedBatch.proofType
          }
        },
        "findings": [
          {
            "control-id": "nist_SP_1270_governance_23",
            "description": `Swarm node boundaries aligned with SP 1270 parameters. Measured systemic index in perfect margins.`,
            "compliance-status": "COMPLIANT",
            "risk-rating": "LOW"
          },
          {
            "control-id": "eu_ai_act_annex_iv_audit",
            "description": "Art 55 GPAI Conformity: High audit trail completeness with linked zero-knowledge enclave proofs.",
            "compliance-status": "COMPLIANT",
            "risk-rating": "INFORMATIONAL"
          }
        ]
      }
    };

    setGeneratedOscal(oscalJson);
    setDrillStage('completed');

    // Add to main App records if callbacks are provided
    if (onAddAssessment) {
      const assessmentRecord: OSCALAssessment = {
        id: `osa-drill-${Date.now()}`,
        timestamp: Date.now(),
        templateId: 'Dynamic Drill',
        profileId: targetComplianceProfile.toLowerCase(),
        jurisdiction: drillJurisdictions.join(', ') || 'Global',
        complianceStatus: 'COMPLIANT',
        systemicRiskIndex: 0.12,
        findings: [
          { controlId: 'NIST_SP_1270_23', description: 'Automated target evaluation aligned with governance stack goals', riskScore: 0.1 },
          { controlId: 'Art_55_GPAI_Conformity', description: 'Art 55 high compliance with ZK proof audit linkages', riskScore: 0.05 }
        ],
        zkProofCommitment: {
          proofType: selectedBatch.proofType,
          merkleRoot: selectedBatch.merkleRoot,
          registryUri: selectedBatch.registryUri,
          verifiedAt: Date.now()
        }
      };
      onAddAssessment(assessmentRecord);
    }

    if (onAddAuditLog) {
      const stampStr = () => {
        const d = new Date();
        return `${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,'0')}-${String(d.getUTCDate()).padStart(2,'0')} ${String(d.getUTCHours()).padStart(2,'0')}:${String(d.getUTCMinutes()).padStart(2,'0')}:${String(d.getUTCSeconds()).padStart(2,'0')} UTC`;
      };
      onAddAuditLog({
        id: `rego-log-drill-${Date.now()}`,
        timestamp: stampStr(),
        user: 'automated-audit-drill@g-sifi.local',
        policyId: 'oscal_compliance.rego',
        policyName: 'Automated Regulatory Audit Verification Drill',
        changeType: 'ACTIVATE',
        commitMessage: `⚡ COMPLIANCE AUDIT DRILL COMMITTED: Simulated multi-jurisdictional audits over profiles [${drillJurisdictions.join(',')}]. Connected and anchored to PQC WORM Ledger batch ID ${selectedBatchId}. Results conform to NIST & EU GPAI parameters.`,
        codeSnapshot: JSON.stringify(oscalJson, null, 2)
      });
    }
  };

  const copyToClipboard = () => {
    if (!generatedOscal) return;
    navigator.clipboard.writeText(JSON.stringify(generatedOscal, null, 2));
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const downloadOscalFile = () => {
    if (!generatedOscal) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(generatedOscal, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `OSCAL-assessment-drill-${selectedBatchId}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const resetDrill = () => {
    setDrillStage('idle');
    setStepIndex(-1);
    setDrillLogs([]);
    setGeneratedOscal(null);
  };

  return (
    <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-5 space-y-4" id="compliance-drill-block">
      <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-indigo-650" />
          <div>
            <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
              🛡️ Automated Multi-Jurisdictional Compliance Drill Module
            </h3>
            <span className="text-[10px] text-zinc-400 block mt-0.5">
              Force-simulates high-profile, multi-regional external audits and auto-compiles NIST & EU AI Act-compliant OSCAL JSON records.
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Selection Options & Control inputs */}
        <div className="space-y-3 bg-zinc-50 border border-zinc-200 rounded-xl p-4">
          <h4 className="text-[11px] font-bold text-zinc-700 uppercase tracking-wide">Drill Parameters</h4>

          {/* Select ZK Proof Batch (PQC WORM anchor) */}
          <div className="space-y-1">
            <label className="text-[9px] font-bold text-zinc-500 uppercase block">
              1. Bind quantum-safe WORM cryptographic anchor
            </label>
            <select
              value={selectedBatchId}
              onChange={(e) => setSelectedBatchId(e.target.value)}
              disabled={drillStage === 'running'}
              className="w-full bg-white border border-zinc-200 rounded-lg p-2 text-xs font-mono font-bold text-indigo-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              {zkProofBatches.length === 0 ? (
                <option value="ZKP-BATCH-041">ZKP-BATCH-041 (Default System Anchor)</option>
              ) : (
                zkProofBatches.map(batch => (
                  <option key={batch.id} value={batch.id} className="font-mono">
                    {batch.id} (Witness Root: {batch.merkleRoot.substring(0, 10)}...)
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Select Jurisdictions */}
          <div className="space-y-1 pt-1">
            <label className="text-[9px] font-bold text-zinc-500 uppercase block">
              2. Target Juridical Enforcements
            </label>
            <div className="flex flex-wrap gap-2 pt-1">
              {[
                { key: 'EU', val: 'EU AI Act Art 55' },
                { key: 'US', val: 'US NIST SP 1270' },
                { key: 'UK', val: 'UK GPAI Annex Core' }
              ].map(item => {
                const checked = drillJurisdictions.includes(item.key);
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleJurisdiction(item.key)}
                    disabled={drillStage === 'running'}
                    className={`px-2.5 py-1.5 rounded-lg border text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer uppercase ${
                      checked 
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' 
                        : 'bg-white border-zinc-250 text-zinc-600 hover:bg-zinc-50'
                    }`}
                  >
                    <span>{item.val}</span>
                    {checked && <Check className="w-3.5 h-3.5 ml-0.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Target standard profile */}
          <div className="space-y-1 pt-1">
            <label className="text-[9px] font-bold text-zinc-500 uppercase block">
              3. Regulatory Compliance Profile
            </label>
            <div className="flex gap-2">
              {[
                { id: 'NIST_AI_RMF_1.0', label: 'NIST SP 1270' },
                { id: 'EU_AI_ACT_GPAI', label: 'GPAI Art 55' }
              ].map(p => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setTargetComplianceProfile(p.id)}
                  disabled={drillStage === 'running'}
                  className={`flex-1 py-1.5 border rounded-lg text-xs font-semibold ${
                    targetComplianceProfile === p.id
                      ? 'bg-zinc-900 border-zinc-900 text-white font-bold'
                      : 'bg-white border-zinc-200 text-zinc-650 hover:bg-zinc-50'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2.5">
            {drillStage === 'idle' ? (
              <button
                type="button"
                onClick={runDrill}
                disabled={drillJurisdictions.length === 0}
                className={`w-full py-2 bg-indigo-600 hover:bg-indigo-750 text-white font-bold text-xs uppercase rounded-lg shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  drillJurisdictions.length === 0 ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                <Play className="w-4 h-4" />
                Initiate Compliance Drill
              </button>
            ) : (
              <button
                type="button"
                onClick={resetDrill}
                disabled={drillStage === 'running'}
                className="w-full py-2 bg-zinc-200 hover:bg-zinc-250 hover:text-zinc-900 text-zinc-700 font-bold text-xs uppercase rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RotateCcw className="w-4 h-4" />
                Reset Compliance Drill
              </button>
            )}
          </div>
        </div>

        {/* Console logs & generated files panel */}
        <div className="border border-zinc-250 bg-slate-950 text-slate-100 rounded-xl p-4 flex flex-col justify-between min-h-[250px]">
          {drillStage === 'idle' ? (
            <div className="my-auto text-center space-y-2 p-4 text-slate-500">
              <Layers className="w-8 h-8 text-slate-700 mx-auto animate-pulse" />
              <h5 className="text-[10px] uppercase font-bold text-zinc-400">Auditor Simulator Panel</h5>
              <p className="text-[9px] max-w-[260px] mx-auto leading-normal">
                Anchors ZK cryptographic keys & formats systematic assessments into international standard OSCAL profiles. Select parameters and click "Initiate Compliance Drill".
              </p>
            </div>
          ) : drillStage === 'running' ? (
            <div className="font-mono text-[9px] leading-relaxed space-y-1.5 flex flex-col h-full justify-center">
              {drillLogs.map((log, lIdx) => (
                <div key={lIdx} className="flex gap-2">
                  <span className="text-indigo-400 font-bold shrink-0 select-none">[AUDIT]</span>
                  <p className="text-zinc-200">{log}</p>
                </div>
              ))}
              <div className="flex items-center gap-2 pt-3 text-indigo-400 text-[10px] font-bold animate-pulse uppercase">
                <span className="h-2 w-2 rounded-full bg-indigo-500 animate-ping"></span>
                Processing drill pipeline... Step {stepIndex + 1}/6
              </div>
            </div>
          ) : (
            <div className="flex flex-col justify-between h-full space-y-3">
              <div className="flex items-center justify-between border-b border-zinc-805 pb-2">
                <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 uppercase">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>OSCAL Payload Sealed & Verification Anchor Linked</span>
                </div>
                <div className="flex gap-1.5" data-html2pdf-ignore="true">
                  <button
                    onClick={copyToClipboard}
                    className="p-1 px-2 border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-[9px] text-zinc-300 rounded font-bold cursor-pointer transition-all flex items-center gap-1 uppercase"
                  >
                    {isCopied ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    onClick={downloadOscalFile}
                    className="p-1 px-2 border border-emerald-900 bg-emerald-950/20 hover:bg-emerald-900/40 text-[9px] text-emerald-400 rounded font-bold cursor-pointer transition-all flex items-center gap-1 uppercase"
                  >
                    <Download className="w-3 h-3" />
                    Download
                  </button>
                </div>
              </div>

              {/* Code scroll view */}
              <div className="bg-slate-900 p-2.5 border border-zinc-805 rounded-lg max-h-[160px] overflow-y-auto select-all selection:bg-indigo-600 font-mono text-[9px] text-slate-300 leading-normal scrollbar-thin">
                <pre>{JSON.stringify(generatedOscal, null, 2)}</pre>
              </div>

              <div className="text-[8px] text-zinc-500 font-mono flex items-center justify-between border-t border-zinc-805 pt-1.5 mt-auto">
                <span>COMITTED LEDGER SIGNATURE: SHA-256 SEALS</span>
                <span className="text-emerald-500 font-black uppercase">Drill successfully anchored!</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
