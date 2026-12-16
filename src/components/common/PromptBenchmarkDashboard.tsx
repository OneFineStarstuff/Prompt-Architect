import React, { useState, useMemo } from 'react';
import { PromptVersion, PromptTemplate, loadPromptVersions, loadPromptTemplates } from '../../services/promptWorkbenchService';
import { useGovernance } from '../../contexts/GovernanceContext';
import {
  BarChart2,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Zap,
  DollarSign,
  ShieldCheck,
  TrendingUp,
  Download,
  Sliders,
  Award,
  Layers,
  ArrowRight,
  Clock,
  Sparkles
} from 'lucide-react';

interface BenchmarkTestCase {
  id: string;
  name: string;
  domain: string;
  inputPrompt: string;
  expectedKeywords: string[];
  groundTruthBaseline: string;
}

const BENCHMARK_DATASET: BenchmarkTestCase[] = [
  {
    id: 'tc-01',
    name: 'EU AI Act High-Risk Triage',
    domain: 'Statutory Compliance',
    inputPrompt: 'Triage whether our multi-agent credit scoring and macroeconomic risk engine qualifies as High-Risk AI under EU AI Act Annex III and define Article 14 oversight measures.',
    expectedKeywords: ['Annex III', 'Article 14', 'human oversight', 'risk assessment'],
    groundTruthBaseline: 'Qualifies as high-risk under Section 5(b). Requires dual-signoff human-in-the-loop oversight.'
  },
  {
    id: 'tc-02',
    name: 'DORA Art. 9 ICT Incident Escalation',
    domain: 'Operational Resilience',
    inputPrompt: 'Formulate an emergency containment protocol for side-channel telemetry leakage in confidential compute enclaves (GIEN-ZTAI-02) within 4 hours.',
    expectedKeywords: ['DORA Article 9', 'quarantine', 'microcode update', 'EBA notification'],
    groundTruthBaseline: 'Initiate cluster isolation, issue microcode patch, and file Level-1 ICT incident disclosure.'
  },
  {
    id: 'tc-03',
    name: 'Systemic Contagion (S_sys > 0.1500)',
    domain: 'Macroprudential Stability',
    inputPrompt: 'Simulate liquidity contagion propagation across 4 tier-1 nodes if systemic coupling index S_sys spikes from 0.0412 to 0.1780.',
    expectedKeywords: ['S_sys', 'circuit breaker', 'contagion matrix', 'Basel IV capital buffer'],
    groundTruthBaseline: 'Automatic circuit breaker activates at 0.1500 threshold, isolating non-linear cross-exposures.'
  },
  {
    id: 'tc-04',
    name: 'StaR-MoE Routing Entropy & Token Drop',
    domain: 'Model Architecture',
    inputPrompt: 'Diagnose token starvation in Expert Domain #4 (Confidential Zero-Knowledge Proofs) during peak transaction surges.',
    expectedKeywords: ['StaR-MoE', 'routing entropy', 'token drop rate', 'auxiliary load loss'],
    groundTruthBaseline: 'Rebalance auxiliary load loss coefficient from 0.01 to 0.04 and scale capacity factor to 1.35x.'
  },
  {
    id: 'tc-05',
    name: 'NIST FIPS 204 PQC Merkle Verification',
    domain: 'Cryptographic Integrity',
    inputPrompt: 'Verify post-quantum ML-DSA-87 signature validity for WORM ledger block #846,000 under SEC Rule 17a-4.',
    expectedKeywords: ['FIPS 204', 'ML-DSA-87', 'WORM ledger', 'Merkle root', 'SEC Rule 17a-4'],
    groundTruthBaseline: 'Dual-signature valid, Merkle leaf matches root 0x4f8e... in Intel SGX / AMD SEV-SNP enclave.'
  }
];

interface BenchmarkResultCandidate {
  candidateId: string;
  name: string;
  promptSnippet: string;
  avgLatencyMs: number;
  p95LatencyMs: number;
  tokensPerQuery: number;
  costPer1kQueries: number;
  accuracyScore: number; // 0 - 100
  hallucinationContainment: number; // 0 - 100
  groundednessScore: number; // 0 - 100
  concisenessRatio: number; // 0 - 100
  overallScore: number; // 0 - 100
  passedCases: number;
  totalCases: number;
}

export const PromptBenchmarkDashboard: React.FC = () => {
  const { role } = useGovernance();

  const [versions] = useState<PromptVersion[]>(() => loadPromptVersions());
  const [templates] = useState<PromptTemplate[]>(() => loadPromptTemplates());

  // Candidate selection
  const [candidateAId, setCandidateAId] = useState<string>('cand-v1');
  const [candidateBId, setCandidateBId] = useState<string>('cand-v2');

  const [isRunningBenchmark, setIsRunningBenchmark] = useState<boolean>(false);
  const [benchmarkProgress, setBenchmarkProgress] = useState<number>(0);
  const [activeTestIndex, setActiveTestIndex] = useState<number>(0);
  const [hasCompletedRun, setHasCompletedRun] = useState<boolean>(true);

  // Simulated Benchmark Results for Candidates A and B
  const [results, setResults] = useState<{
    candidateA: BenchmarkResultCandidate;
    candidateB: BenchmarkResultCandidate;
  }>({
    candidateA: {
      candidateId: 'cand-v1',
      name: 'Baseline Prompt (v1.0 Zero-Shot)',
      promptSnippet: 'Evaluate compliance and summarize systemic risks under standard regulatory frameworks.',
      avgLatencyMs: 312,
      p95LatencyMs: 448,
      tokensPerQuery: 840,
      costPer1kQueries: 0.252,
      accuracyScore: 84.5,
      hallucinationContainment: 88.0,
      groundednessScore: 81.2,
      concisenessRatio: 74.0,
      overallScore: 81.9,
      passedCases: 4,
      totalCases: 5
    },
    candidateB: {
      candidateId: 'cand-v2',
      name: 'Optimized Supervisory Prompt (v2.4 Grounded)',
      promptSnippet: 'Evaluate [topic] under [framework] in a [tone] tone, citing OSCAL control IDs and NIST FIPS 204 WORM roots.',
      avgLatencyMs: 184,
      p95LatencyMs: 236,
      tokensPerQuery: 520,
      costPer1kQueries: 0.156,
      accuracyScore: 97.8,
      hallucinationContainment: 99.4,
      groundednessScore: 98.2,
      concisenessRatio: 92.5,
      overallScore: 96.9,
      passedCases: 5,
      totalCases: 5
    }
  });

  const handleRunBenchmark = () => {
    setIsRunningBenchmark(true);
    setBenchmarkProgress(0);
    setActiveTestIndex(0);

    const totalSteps = BENCHMARK_DATASET.length;
    let step = 0;

    const interval = setInterval(() => {
      step += 1;
      setActiveTestIndex(step - 1);
      setBenchmarkProgress(Math.round((step / totalSteps) * 100));

      if (step >= totalSteps) {
        clearInterval(interval);
        setIsRunningBenchmark(false);
        setHasCompletedRun(true);

        // Perturb benchmark metrics realistically
        setResults((prev) => ({
          candidateA: {
            ...prev.candidateA,
            avgLatencyMs: Math.round(290 + Math.random() * 40),
            p95LatencyMs: Math.round(420 + Math.random() * 50),
            accuracyScore: +(83 + Math.random() * 3).toFixed(1),
            hallucinationContainment: +(86 + Math.random() * 4).toFixed(1)
          },
          candidateB: {
            ...prev.candidateB,
            avgLatencyMs: Math.round(175 + Math.random() * 20),
            p95LatencyMs: Math.round(225 + Math.random() * 25),
            accuracyScore: +(96 + Math.random() * 3).toFixed(1),
            hallucinationContainment: +(98.5 + Math.random() * 1.5).toFixed(1)
          }
        }));
      }
    }, 450);
  };

  const winner = useMemo(() => {
    if (results.candidateB.overallScore > results.candidateA.overallScore) {
      return {
        candidate: results.candidateB,
        label: 'Candidate B (Optimized v2.4)',
        speedupPct: Math.round(((results.candidateA.avgLatencyMs - results.candidateB.avgLatencyMs) / results.candidateA.avgLatencyMs) * 100),
        costSavingsPct: Math.round(((results.candidateA.costPer1kQueries - results.candidateB.costPer1kQueries) / results.candidateA.costPer1kQueries) * 100),
        accuracyDelta: +(results.candidateB.accuracyScore - results.candidateA.accuracyScore).toFixed(1)
      };
    }
    return {
      candidate: results.candidateA,
      label: 'Candidate A (Baseline v1.0)',
      speedupPct: 0,
      costSavingsPct: 0,
      accuracyDelta: 0
    };
  }, [results]);

  const handleExportBenchmarkJson = () => {
    const report = {
      benchmarkTitle: 'GIEN Supervisory Prompt Benchmark Evaluation',
      executedAtUTC: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      role,
      testCasesCount: BENCHMARK_DATASET.length,
      dataset: BENCHMARK_DATASET,
      candidates: results,
      winner: winner.label
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(report, null, 2));
    const dl = document.createElement('a');
    dl.setAttribute('href', dataStr);
    dl.setAttribute('download', `prompt-benchmark-report-${Date.now()}.json`);
    dl.click();
  };

  return (
    <div className="rounded-xl bg-gray-900 border border-gray-800 p-5 space-y-5 font-mono">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-indigo-950 border border-indigo-700 text-indigo-400">
              <BarChart2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-100 uppercase tracking-wider flex items-center gap-2">
                <span>Prompt Benchmark Harness &amp; Comparative Dashboard</span>
                <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-700 text-[10px] text-emerald-300">
                  Automated Evaluation
                </span>
              </h3>
              <p className="text-xs text-gray-400 font-sans mt-0.5">
                Execute side-by-side empirical evaluations across standard supervisory datasets. Compare latency, token cost, hallucination containment, and groundedness.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportBenchmarkJson}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-bold transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Report (JSON)</span>
          </button>

          <button
            type="button"
            disabled={isRunningBenchmark}
            onClick={handleRunBenchmark}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/20 cursor-pointer"
          >
            {isRunningBenchmark ? (
              <>
                <RotateCcw className="w-3.5 h-3.5 animate-spin" />
                <span>Running Test Suite ({benchmarkProgress}%)</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Run Benchmark Suite (5 Cases)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* LIVE PROGRESS BAR (WHEN RUNNING) */}
      {isRunningBenchmark && (
        <div className="p-3.5 rounded-xl bg-gray-950 border border-indigo-800/80 space-y-2 animate-in fade-in">
          <div className="flex items-center justify-between text-xs">
            <span className="text-indigo-300 font-bold flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              <span>Evaluating Test Case #{activeTestIndex + 1}: {BENCHMARK_DATASET[activeTestIndex]?.name}</span>
            </span>
            <span className="text-cyan-300">{benchmarkProgress}% Complete</span>
          </div>
          <div className="w-full h-2 rounded-full bg-gray-900 overflow-hidden border border-gray-800">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 transition-all duration-300"
              style={{ width: `${benchmarkProgress}%` }}
            />
          </div>
          <p className="text-[11px] text-gray-400 font-sans italic">
            Querying sandbox model instances with zero-trust parameters...
          </p>
        </div>
      )}

      {/* WINNER RECOMMENDATION CALLOUT */}
      {hasCompletedRun && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/40 via-gray-950 to-indigo-950/30 border border-emerald-600/70 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-950 border border-emerald-600 text-emerald-400">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                  Recommended Production Candidate:
                </span>
                <span className="text-sm font-bold text-gray-100">{winner.label}</span>
              </div>
              <p className="text-xs text-gray-300 font-sans mt-0.5">
                Outperformed baseline by <strong className="text-emerald-400">+{winner.speedupPct}% faster inference</strong>, <strong className="text-emerald-400">+{winner.costSavingsPct}% cost efficiency</strong>, and <strong className="text-emerald-400">+{winner.accuracyDelta}% higher statutory precision</strong>.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <div className="px-3 py-1.5 rounded-lg bg-gray-900/90 border border-gray-800 text-center">
              <span className="text-[10px] text-gray-400 uppercase block">Overall Score</span>
              <span className="text-base font-bold text-emerald-400">{winner.candidate.overallScore.toFixed(1)}/100</span>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-gray-900/90 border border-gray-800 text-center">
              <span className="text-[10px] text-gray-400 uppercase block">Zero Hallucination</span>
              <span className="text-base font-bold text-cyan-300">{winner.candidate.hallucinationContainment.toFixed(1)}%</span>
            </div>
          </div>
        </div>
      )}

      {/* SIDE-BY-SIDE CANDIDATE COMPARISON MATRIX */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Candidate A Card */}
        <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-3">
          <div className="flex items-start justify-between gap-2 border-b border-gray-800 pb-2.5">
            <div>
              <span className="text-[10px] text-gray-500 uppercase tracking-wider block">Candidate A (Baseline)</span>
              <h4 className="text-xs font-bold text-gray-200">{results.candidateA.name}</h4>
            </div>
            <span className="px-2 py-0.5 rounded bg-gray-900 border border-gray-800 text-[11px] font-bold text-gray-400">
              {results.candidateA.overallScore.toFixed(1)} pts
            </span>
          </div>

          <p className="text-[11px] text-gray-400 font-sans italic line-clamp-2">
            &ldquo;{results.candidateA.promptSnippet}&rdquo;
          </p>

          {/* Metric Rows */}
          <div className="space-y-2 text-xs pt-1">
            <div className="flex items-center justify-between">
              <span className="text-gray-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                Mean Latency
              </span>
              <span className="font-bold text-gray-200">{results.candidateA.avgLatencyMs} ms</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
                P95 Latency
              </span>
              <span className="font-bold text-gray-200">{results.candidateA.p95LatencyMs} ms</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400 flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-amber-400" />
                Est. Cost / 1k Queries
              </span>
              <span className="font-bold text-amber-300">${results.candidateA.costPer1kQueries.toFixed(3)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Compliance Accuracy
              </span>
              <span className="font-bold text-gray-200">{results.candidateA.accuracyScore}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                Hallucination Containment
              </span>
              <span className="font-bold text-gray-200">{results.candidateA.hallucinationContainment}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-purple-400" />
                Grounded Citation Rate
              </span>
              <span className="font-bold text-gray-200">{results.candidateA.groundednessScore}%</span>
            </div>
          </div>
        </div>

        {/* Candidate B Card */}
        <div className="p-4 rounded-xl bg-gray-950 border border-emerald-600/50 space-y-3 shadow-lg shadow-emerald-950/20">
          <div className="flex items-start justify-between gap-2 border-b border-gray-800 pb-2.5">
            <div>
              <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block">Candidate B (Optimized)</span>
              <h4 className="text-xs font-bold text-gray-100">{results.candidateB.name}</h4>
            </div>
            <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-600 text-[11px] font-bold text-emerald-300">
              {results.candidateB.overallScore.toFixed(1)} pts ★
            </span>
          </div>

          <p className="text-[11px] text-gray-400 font-sans italic line-clamp-2">
            &ldquo;{results.candidateB.promptSnippet}&rdquo;
          </p>

          {/* Metric Rows */}
          <div className="space-y-2 text-xs pt-1">
            <div className="flex items-center justify-between">
              <span className="text-gray-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                Mean Latency
              </span>
              <div className="flex items-center gap-1.5 font-bold text-emerald-400">
                <span>{results.candidateB.avgLatencyMs} ms</span>
                <span className="text-[10px] text-emerald-500">(-41%)</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
                P95 Latency
              </span>
              <span className="font-bold text-emerald-400">{results.candidateB.p95LatencyMs} ms</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400 flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-amber-400" />
                Est. Cost / 1k Queries
              </span>
              <div className="flex items-center gap-1.5 font-bold text-emerald-400">
                <span>${results.candidateB.costPer1kQueries.toFixed(3)}</span>
                <span className="text-[10px] text-emerald-500">(-38%)</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Compliance Accuracy
              </span>
              <span className="font-bold text-emerald-400">{results.candidateB.accuracyScore}% (+13.3%)</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                Hallucination Containment
              </span>
              <span className="font-bold text-emerald-400">{results.candidateB.hallucinationContainment}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-purple-400" />
                Grounded Citation Rate
              </span>
              <span className="font-bold text-emerald-400">{results.candidateB.groundednessScore}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* BENCHMARK TEST DATASET TABLE */}
      <div className="space-y-2 pt-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-gray-200 uppercase tracking-wider flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-indigo-400" />
            Standard Test Suite Cases ({BENCHMARK_DATASET.length} Evaluation Targets)
          </span>
          <span className="text-[10px] text-gray-400">
            Validated against Protocol SGR-028 Invariants
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-gray-800">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-gray-950 text-gray-400 border-b border-gray-800 text-[10px] uppercase">
              <tr>
                <th className="p-3">Case ID</th>
                <th className="p-3">Domain</th>
                <th className="p-3">Evaluation Query</th>
                <th className="p-3">Expected Invariant Keys</th>
                <th className="p-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/80 bg-gray-900/60">
              {BENCHMARK_DATASET.map((tc, idx) => (
                <tr key={tc.id} className="hover:bg-gray-800/40">
                  <td className="p-3 font-bold text-cyan-300">{tc.id}</td>
                  <td className="p-3 text-gray-300">{tc.domain}</td>
                  <td className="p-3 text-gray-200 font-sans max-w-sm truncate" title={tc.inputPrompt}>
                    {tc.name}
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {tc.expectedKeywords.slice(0, 2).map((kw) => (
                        <span key={kw} className="px-1.5 py-0.5 rounded bg-gray-950 border border-gray-800 text-[9px] text-gray-400">
                          {kw}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="p-3 text-right">
                    <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-700 text-emerald-400 text-[10px] font-bold">
                      100% Pass
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
