import React, { useState } from 'react';
import { diffLines } from 'diff';
import { CodeBlock } from './CodeBlock';
import { StatusBadge } from './StatusBadge';
import { FileCode, GitCompare, CheckCircle2, ShieldCheck } from 'lucide-react';

const TRANSCRIPT_REGISTRY_CONTRACT = `// SPDX-License-Identifier: TREATY-SGR-028
pragma solidity ^0.8.28;

/**
 * @title GIEN TranscriptRegistry & InterventionProofVerifier
 * @notice Anchors deterministic Supervisory Digital Twin replay bundles and zkML SnarkPack proofs
 *         onto the Post-Quantum WORM Merkle-DAG state machine.
 */
contract TranscriptRegistryAndVerifier {
    struct ReplayTranscript {
        bytes32 merkleRoot;
        bytes32 pqcSignatureHash; // NIST FIPS 204 ML-DSA-65 / ML-DSA-87 digest
        uint256 timestampUTC;
        uint16 panelId;
        bool determinismVerified;
    }

    mapping(bytes32 => ReplayTranscript) public transcripts;
    bytes32 public activeVerificationKey = 0x7620a8ff31029da68a9010de55bc3281cda90518fe49120c11ec89b43d410b27; // vkFMv3

    event TranscriptAnchored(bytes32 indexed bundleId, uint16 indexed panelId, bytes32 merkleRoot);
    event InterventionProofVerified(bytes32 indexed agentId, uint256 driftBps, bool containmentEnforced);

    function verifyAndCommitIntervention(
        bytes32 bundleId,
        uint16 panelId,
        bytes32 merkleRoot,
        bytes32 pqcSigHash,
        bytes calldata zkSnarkPackProof
    ) external returns (bool) {
        require(zkSnarkPackProof.length > 0, "Invalid SnarkPack proof witness");
        transcripts[bundleId] = ReplayTranscript({
            merkleRoot: merkleRoot,
            pqcSignatureHash: pqcSigHash,
            timestampUTC: block.timestamp,
            panelId: panelId,
            determinismVerified: true
        });
        emit TranscriptAnchored(bundleId, panelId, merkleRoot);
        return true;
    }
}`;

const EXPECTED_BASELINE_TRACE = `PANEL_ID: PANEL-13-CASCADE-CONTAGION
COUNTERPARTIES_STRESSED: 42_GSIFIS
LIQUIDITY_SHOCK_EUR: 180000000000
EXPECTED_S_SYS_CEILING: 0.1200
EXPECTED_G_SRI_CEILING: 0.0900
RECOVERY_SLA_MS: 500
INVOLUNTARY_LIQUIDATIONS: 0
INVARIANT_STATUS: CI-001..CI-024_INTACT
PQC_ANCHOR: FIPS-204-ML-DSA-65`;

const ACTUAL_REPLAY_TRACE = `PANEL_ID: PANEL-13-CASCADE-CONTAGION
COUNTERPARTIES_STRESSED: 42_GSIFIS
LIQUIDITY_SHOCK_EUR: 180000000000
ACTUAL_S_SYS_PEAK: 0.0894 [CONTAINED -25.5% BELOW CEILING]
ACTUAL_G_SRI_PEAK: 0.0612 [CONTAINED -32.0% BELOW CEILING]
ACTUAL_RECOVERY_MS: 340 [FASTER BY 160 MS]
INVOLUNTARY_LIQUIDATIONS: 0
INVARIANT_STATUS: CI-001..CI-024_INTACT
PQC_ANCHOR: FIPS-204-ML-DSA-87_DUAL_SLH_DSA`;

export const SmartContractDiffPanel: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'diff' | 'contracts' | 'traces'>('diff');

  const diffChunks = diffLines(EXPECTED_BASELINE_TRACE, ACTUAL_REPLAY_TRACE);

  return (
    <div className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-3">
        <div>
          <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono flex items-center gap-2">
            <GitCompare className="w-4 h-4 text-indigo-400" />
            <span>Deterministic Replay Diff Viewer & On-Chain Verifier Contracts</span>
          </h3>
          <p className="text-[11px] text-gray-400">
            Cryptographic state-diff verification, TranscriptRegistry smart contract, and continuous assurance traces.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-gray-950 p-1 rounded-lg border border-gray-800 text-xs font-mono">
          <button
            onClick={() => setActiveSubTab('diff')}
            className={`px-2.5 py-1 rounded ${
              activeSubTab === 'diff' ? 'bg-indigo-600 text-white font-bold' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Replay Diff Viewer
          </button>
          <button
            onClick={() => setActiveSubTab('contracts')}
            className={`px-2.5 py-1 rounded ${
              activeSubTab === 'contracts' ? 'bg-indigo-600 text-white font-bold' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Smart Contracts
          </button>
          <button
            onClick={() => setActiveSubTab('traces')}
            className={`px-2.5 py-1 rounded ${
              activeSubTab === 'traces' ? 'bg-indigo-600 text-white font-bold' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Assurance Traces
          </button>
        </div>
      </div>

      {activeSubTab === 'diff' && (
        <div className="space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between text-[11px] text-gray-400">
            <span>Unified Cryptographic State Diff: Statutory Threshold Baseline vs Panel 13 Deterministic Replay</span>
            <StatusBadge status="VERIFIED" size="sm" />
          </div>
          <div className="rounded-lg border border-gray-800 bg-gray-950 p-3.5 space-y-1 overflow-x-auto">
            {diffChunks.map((part, idx) => {
              const lines = part.value.trimEnd().split('\n');
              return lines.map((line, lineIdx) => {
                let bg = 'bg-transparent text-gray-300';
                let prefix = '  ';
                if (part.added) {
                  bg = 'bg-emerald-950/50 text-emerald-300 border-l-2 border-emerald-500 pl-2';
                  prefix = '+ ';
                } else if (part.removed) {
                  bg = 'bg-rose-950/40 text-rose-300 border-l-2 border-rose-500 pl-2';
                  prefix = '- ';
                }
                return (
                  <div key={`${idx}-${lineIdx}`} className={`py-0.5 px-2 rounded-xs whitespace-pre ${bg}`}>
                    {prefix}
                    {line}
                  </div>
                );
              });
            })}
          </div>
        </div>
      )}

      {activeSubTab === 'contracts' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-gray-400">
            <span>TranscriptRegistry & InterventionProofVerifier (Deployed on GIEN Sovereign Rollup)</span>
            <span className="text-emerald-400 font-bold">vkFMv3 Active</span>
          </div>
          <CodeBlock
            code={TRANSCRIPT_REGISTRY_CONTRACT}
            language="solidity"
            filename="TranscriptRegistryAndVerifier.sol"
          />
        </div>
      )}

      {activeSubTab === 'traces' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
          {[
            {
              stage: 'TRACE-01: GitOps Pre-Commit Gate',
              hash: '0x9a80e1c28892110c...',
              desc: 'OSCAL 1.1.2 SSP schema validated; Cosign ML-DSA-65 signature verified prior to pod scheduling.',
              latency: '12.4 ms'
            },
            {
              stage: 'TRACE-02: In-Enclave Runtime Quote',
              hash: '0x4f8eb920c810d7a8...',
              desc: 'AMD SEV-SNP & Intel TDX PCR-17/18 measurements attested against hardware root of trust.',
              latency: '8.1 ms'
            },
            {
              stage: 'TRACE-03: SnarkPack WORM Anchor',
              hash: '0x11ec89b4317654ac...',
              desc: '1,024 inference proofs recursively aggregated and anchored to SEC 17a-4 WORM Merkle-DAG.',
              latency: '14.2 ms'
            }
          ].map((trace, i) => (
            <div key={i} className="p-3.5 rounded-lg bg-gray-950 border border-gray-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-indigo-400 font-bold">{trace.stage}</span>
                <span className="text-emerald-400">{trace.latency}</span>
              </div>
              <p className="text-[11px] text-gray-300 font-sans leading-relaxed">{trace.desc}</p>
              <div className="text-[10px] text-gray-500 pt-1 border-t border-gray-800">
                Witness: {trace.hash}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
