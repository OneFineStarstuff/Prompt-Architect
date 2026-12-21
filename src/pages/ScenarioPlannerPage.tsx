import React, { useState } from 'react';
import { GIEN_PHASES_DATA, COMPLIANCE_FRAMEWORKS, CONSTITUTIONAL_INVARIANTS_LIST } from '../data/gienData';
import { GIENPhase } from '../types/gien';
import { StatusBadge } from '../components/common/StatusBadge';
import { SparklineChart } from '../components/common/SparklineChart';
import { TaggedDocument } from '../components/common/TaggedDocument';
import {
  Compass,
  Play,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  FileCheck2,
  Download,
  Sliders,
  History,
  ArrowRight,
  Zap,
  Activity
} from 'lucide-react';
import { GovernancePolicySimulator } from '../components/common/GovernancePolicySimulator';
import { RiskMitigationSimulator } from '../components/common/RiskMitigationSimulator';
import {
  ScenarioVoiceCommander,
  VoiceWhatIfIntent,
} from '../components/common/ScenarioVoiceCommander';
import { MonteCarloStressTester } from '../components/ui/MonteCarloStressTester';

export const ScenarioPlannerPage: React.FC = () => {
  const [activeSimulationMode, setActiveSimulationMode] = useState<
    'risk-mitigation' | 'policy-propagation' | 'phase-transitions' | 'monte-carlo'
  >('risk-mitigation');
  const [selectedScenarioType, setSelectedScenarioType] = useState<string>('phase-transition');

  // Phase Transition Configuration
  const [sourcePhase, setSourcePhase] = useState<GIENPhase>('VI-δ');
  const [targetPhase, setTargetPhase] = useState<GIENPhase>('VII');
  const [preservationMode, setPreservationMode] = useState<'STRICT' | 'ADAPTIVE' | 'EMERGENCY'>('STRICT');
  const [cryptoContinuity, setCryptoContinuity] = useState<'FULL' | 'PARTIAL' | 'RESET'>('FULL');
  const [timelineMonths, setTimelineMonths] = useState<number>(36);
  const [activePillars, setActivePillars] = useState<{ [key: string]: boolean }>({
    'I': true, 'II': true, 'III': true, 'IV': true, 'V': true, 'VI': true, 'VII': false
  });

  // Dissolution Arc Configuration
  const [dissolutionTrigger, setDissolutionTrigger] = useState<'SCHEDULED' | 'EMERGENCY' | 'TREATY-MANDATED'>('SCHEDULED');
  const [dissolutionEpoch, setDissolutionEpoch] = useState<string>('2100+');
  const [epitaphActive, setEpitaphActive] = useState<boolean>(true);
  const [invocationActive, setInvocationActive] = useState<boolean>(true);
  const [codexSealed, setCodexSealed] = useState<boolean>(true);
  const [beaconDesign, setBeaconDesign] = useState<'STANDARD' | 'ENHANCED' | 'INTERSTELLAR'>('INTERSTELLAR');

  // Simulation Execution State
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [hasRun, setHasRun] = useState<boolean>(false);
  const [showReportModal, setShowReportModal] = useState<boolean>(false);

  // Simulated Trajectory Data
  const [simResults, setSimResults] = useState<{
    s_sys: number[];
    g_sri: number[];
    c_sri: number[];
    p_doom: number[];
    invariantsPreserved: number;
    complianceScore: number;
    recommendations: string[];
  }>({
    s_sys: [0.041, 0.045, 0.052, 0.061, 0.058, 0.049, 0.042, 0.040],
    g_sri: [0.028, 0.032, 0.039, 0.044, 0.041, 0.035, 0.030, 0.029],
    c_sri: [0.031, 0.034, 0.041, 0.048, 0.043, 0.037, 0.033, 0.032],
    p_doom: [4.1e-7, 4.3e-7, 4.8e-7, 5.2e-7, 4.9e-7, 4.4e-7, 4.2e-7, 4.1e-7],
    invariantsPreserved: 24,
    complianceScore: 99.2,
    recommendations: [
      'Maintain strict hardware parameter update locks throughout the 36-month migration horizon.',
      'Ensure Tri-Beacon transmission redundancy is maintained across channels 01 through 03.',
      'Require Joint Supervisory College supermajority sign-off prior to sealing GIEN-UNIFIED-CODEX-OMEGA.'
    ]
  });

  const scenarioTypes = [
    { id: 'phase-transition', title: 'Governance Phase Transition', desc: 'Simulate evolutionary transition between GIEN phases (e.g. VI-δ to Phase VII Galactic expansion).' },
    { id: 'dissolution-arc', title: 'Ω-GAR Dissolution Arc', desc: 'Simulate final phase dissolution sequence, sealing of Codex-Omega, and successor system activation.' },
    { id: 'codex-activation', title: 'Successor Codex Activation', desc: 'Verify activation protocols for GIEN-UNIFIED-CODEX-OMEGA and treaty-grade continuity handoffs.' },
    { id: 'invariant-stress', title: 'Constitutional Invariant Stress', desc: 'Adversarial testing of invariants CI-001 through CI-024 under extreme market/governance failures.' },
    { id: 'regime-shift', title: 'Regulatory Regime Shift', desc: 'Simulate impact of new cross-border statutory frameworks (e.g. Basel V or Global Quantum Act).' },
    { id: 'interstellar-handoff', title: 'Interstellar Governance Handoff', desc: 'Model Eternal Corpus transmission across gravitational beacon arrays with relativistic delay.' }
  ];

  const runScenarioSimulation = (scenarioOverride?: string) => {
    const scenarioKey = scenarioOverride ?? selectedScenarioType;
    setIsSimulating(true);
    setTimeout(() => {
      setIsSimulating(false);
      setHasRun(true);

      // Generate context-aware trajectories
      if (scenarioKey === 'dissolution-arc') {
        setSimResults({
          s_sys: [0.041, 0.049, 0.068, 0.082, 0.065, 0.044, 0.021, 0.012],
          g_sri: [0.028, 0.035, 0.052, 0.061, 0.048, 0.031, 0.018, 0.009],
          c_sri: [0.031, 0.039, 0.055, 0.071, 0.051, 0.028, 0.015, 0.008],
          p_doom: [4.1e-7, 4.8e-7, 6.2e-7, 7.1e-7, 5.5e-7, 3.2e-7, 1.8e-7, 9.4e-8],
          invariantsPreserved: 24,
          complianceScore: 100.0,
          recommendations: [
            'All operational scaffolds gracefully devolved into autonomous treaty contracts under CFE-1.0.',
            'GIEN-EPITAPH-OMEGA confirmed immutable and anchored to deep space beacon signature array.',
            'Successor governance authority successfully initialized with zero invariant drift.'
          ]
        });
      } else {
        setSimResults({
          s_sys: [0.041, 0.044, 0.051, 0.059, 0.054, 0.046, 0.041, 0.039],
          g_sri: [0.028, 0.031, 0.038, 0.042, 0.039, 0.033, 0.029, 0.028],
          c_sri: [0.031, 0.033, 0.040, 0.046, 0.041, 0.035, 0.032, 0.031],
          p_doom: [4.1e-7, 4.2e-7, 4.7e-7, 5.0e-7, 4.6e-7, 4.3e-7, 4.1e-7, 4.0e-7],
          invariantsPreserved: 24,
          complianceScore: 99.4,
          recommendations: [
            'Phase transition verified: 100% cryptographic continuity preserved across all sovereign enclaves.',
            'Zero statutory gaps created; cross-jurisdictional compliance maintained across 20 regimes.',
            'Infinity Pillars I through VI confirmed active in target phase.'
          ]
        });
      }
    }, 1000);
  };

  const handleRunSimulation = () => runScenarioSimulation();

  const handleVoiceWhatIfScenario = (intent: VoiceWhatIfIntent) => {
    setActiveSimulationMode(intent.mode);
    if (intent.scenarioType) {
      setSelectedScenarioType(intent.scenarioType);
    }
    if (intent.targetPhase) {
      setTargetPhase(intent.targetPhase);
    }
    if (intent.preservationMode) {
      setPreservationMode(intent.preservationMode);
    }
    if (intent.timelineMonths !== undefined) {
      setTimelineMonths(intent.timelineMonths);
    }
    if (intent.mode === 'phase-transitions') {
      runScenarioSimulation(intent.scenarioType || selectedScenarioType);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-gray-100 flex items-center gap-2.5">
            <Compass className="w-5 h-5 text-indigo-400" />
            <span>Supervisory Scenario & Policy Impact Simulator</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Real-time OPA/Rego constraint propagation impact engine, Monte Carlo stress sandbox, and long-horizon phase transition modeling.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeSimulationMode === 'phase-transitions' && hasRun && (
            <button
              onClick={() => setShowReportModal(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-medium transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Generate Regulator-Ready Report</span>
            </button>
          )}
        </div>
      </div>

      {/* VOICE-TO-TEXT WHAT-IF SCENARIO INITIATOR */}
      <ScenarioVoiceCommander onInitiateScenario={handleVoiceWhatIfScenario} />

      {/* TOP-LEVEL SIMULATOR MODE SELECTOR */}
      <div className="flex flex-wrap items-center gap-2 border-b border-gray-800 pb-2">
        <button
          onClick={() => setActiveSimulationMode('risk-mitigation')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-mono text-xs font-semibold transition-all cursor-pointer ${
            activeSimulationMode === 'risk-mitigation'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
              : 'bg-gray-900 text-gray-400 hover:text-gray-200 border border-gray-800'
          }`}
        >
          <Activity className="w-4 h-4 text-emerald-200" />
          <span>Risk Mitigation Simulator (D3.js G-SRI Projection)</span>
        </button>

        <button
          onClick={() => setActiveSimulationMode('policy-propagation')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-mono text-xs font-semibold transition-all cursor-pointer ${
            activeSimulationMode === 'policy-propagation'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-gray-900 text-gray-400 hover:text-gray-200 border border-gray-800'
          }`}
        >
          <Sliders className="w-4 h-4 text-indigo-300" />
          <span>OPA/Rego Policy Constraint Propagation Simulator</span>
        </button>

        <button
          onClick={() => setActiveSimulationMode('phase-transitions')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-mono text-xs font-semibold transition-all cursor-pointer ${
            activeSimulationMode === 'phase-transitions'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-gray-900 text-gray-400 hover:text-gray-200 border border-gray-800'
          }`}
        >
          <Compass className="w-4 h-4 text-indigo-300" />
          <span>Phase Transitions & Ω-GAR Dissolution Arc</span>
        </button>

        <button
          onClick={() => setActiveSimulationMode('monte-carlo')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-mono text-xs font-semibold transition-all cursor-pointer ${
            activeSimulationMode === 'monte-carlo'
              ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
              : 'bg-gray-900 text-gray-400 hover:text-gray-200 border border-gray-800'
          }`}
        >
          <AlertTriangle className="w-4 h-4 text-rose-200" />
          <span>Monte Carlo Extreme AGI Stress Test</span>
        </button>
      </div>

      {/* MODE 0: D3.JS RISK MITIGATION SIMULATOR */}
      {activeSimulationMode === 'risk-mitigation' && <RiskMitigationSimulator />}

      {/* MODE 0.5: MONTE CARLO STRESS TESTER */}
      {activeSimulationMode === 'monte-carlo' && <MonteCarloStressTester />}

      {/* MODE 1: LIVE OPA/REGO POLICY CONSTRAINT SIMULATOR */}
      {activeSimulationMode === 'policy-propagation' && (
        <GovernancePolicySimulator />
      )}

      {/* MODE 2: PHASE TRANSITIONS & DISSOLUTION ARC */}
      {activeSimulationMode === 'phase-transitions' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          {/* SCENARIO TYPE SELECTOR GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {scenarioTypes.map((type) => (
          <button
            key={type.id}
            onClick={() => {
              setSelectedScenarioType(type.id);
              setHasRun(false);
            }}
            className={`p-4 rounded-xl text-left border transition-all ${
              selectedScenarioType === type.id
                ? 'bg-indigo-950/40 border-indigo-600 shadow-md shadow-indigo-600/10'
                : 'bg-gray-900 border-gray-800 hover:border-gray-700'
            }`}
          >
            <h3 className={`text-xs font-bold uppercase tracking-wider font-mono ${
              selectedScenarioType === type.id ? 'text-indigo-300' : 'text-gray-200'
            }`}>
              {type.title}
            </h3>
            <p className="text-xs text-gray-400 mt-1 leading-snug line-clamp-2">
              {type.desc}
            </p>
          </button>
        ))}
      </div>

      {/* CONFIGURATION PANEL */}
      <div className="p-6 rounded-xl bg-gray-900 border border-gray-800 space-y-6">
        <div className="flex items-center justify-between border-b border-gray-800 pb-3">
          <h2 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono flex items-center gap-2">
            <Sliders className="w-4 h-4 text-indigo-400" />
            <span>Scenario Parameter Configuration ({selectedScenarioType.toUpperCase()})</span>
          </h2>
          <span className="text-xs font-mono text-gray-400">Simulation Engine: Monte Carlo / TLA+</span>
        </div>

        {/* Dynamic Fields for Phase Transition */}
        {selectedScenarioType === 'phase-transition' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
            <div className="space-y-1.5">
              <label className="text-gray-400 block text-[11px]">Source Governance Phase:</label>
              <select
                value={sourcePhase}
                onChange={(e) => setSourcePhase(e.target.value as GIENPhase)}
                className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-800 text-gray-200"
              >
                {GIEN_PHASES_DATA.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-gray-400 block text-[11px]">Target Governance Phase:</label>
              <select
                value={targetPhase}
                onChange={(e) => setTargetPhase(e.target.value as GIENPhase)}
                className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-800 text-gray-200"
              >
                {GIEN_PHASES_DATA.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-gray-400 block text-[11px]">Constitutional Invariant Mode:</label>
              <select
                value={preservationMode}
                onChange={(e) => setPreservationMode(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-800 text-gray-200"
              >
                <option value="STRICT">STRICT (Zero-Tolerance Clamping)</option>
                <option value="ADAPTIVE">ADAPTIVE (Dynamic Tolerance Threshold)</option>
                <option value="EMERGENCY">EMERGENCY (Safeguard Circuit Hot-Standby)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-gray-400 block text-[11px]">Cryptographic Continuity:</label>
              <select
                value={cryptoContinuity}
                onChange={(e) => setCryptoContinuity(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-800 text-gray-200"
              >
                <option value="FULL">FULL (Unbroken PQC WORM DAG Chain)</option>
                <option value="PARTIAL">PARTIAL (Hierarchical Re-keying)</option>
                <option value="RESET">RESET (New Epoch Sovereign Key Generation)</option>
              </select>
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <div className="flex justify-between">
                <label className="text-gray-400 block text-[11px]">Transition Timeline Horizon:</label>
                <span className="text-indigo-400 font-bold">{timelineMonths} Months</span>
              </div>
              <input
                type="range"
                min="1"
                max="120"
                value={timelineMonths}
                onChange={(e) => setTimelineMonths(parseInt(e.target.value))}
                className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-[10px] text-gray-500">
                <span>Immediate (1 Month)</span>
                <span>Phased (36 Months)</span>
                <span>Century Horizon (120 Months)</span>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Fields for Dissolution Arc */}
        {selectedScenarioType === 'dissolution-arc' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
            <div className="space-y-1.5">
              <label className="text-gray-400 block text-[11px]">Dissolution Trigger Mandate:</label>
              <select
                value={dissolutionTrigger}
                onChange={(e) => setDissolutionTrigger(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-800 text-gray-200"
              >
                <option value="SCHEDULED">SCHEDULED (Phase XIII Natural Sunset)</option>
                <option value="TREATY-MANDATED">TREATY-MANDATED (CFE-1.0 Article IX Consensus)</option>
                <option value="EMERGENCY">EMERGENCY (Autonomous Quorum Invocation)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-gray-400 block text-[11px]">Dissolution Epoch Target:</label>
              <select
                value={dissolutionEpoch}
                onChange={(e) => setDissolutionEpoch(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-800 text-gray-200"
              >
                <option value="2081">Epoch 2081 (Consolidation Target)</option>
                <option value="2085">Epoch 2085 (Mid-Transition)</option>
                <option value="2090">Epoch 2090 (Pre-Sealing)</option>
                <option value="2100+">Epoch 2100+ (Perpetual Multiversal Equilibrium)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-gray-400 block text-[11px]">Beacon Signature Array:</label>
              <select
                value={beaconDesign}
                onChange={(e) => setBeaconDesign(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg bg-gray-950 border border-gray-800 text-gray-200"
              >
                <option value="INTERSTELLAR">INTERSTELLAR (Tri-Beacon Gravitational Array)</option>
                <option value="ENHANCED">ENHANCED (Orbital High-Bandwidth Microwave)</option>
                <option value="STANDARD">STANDARD (Deep Earth Geological Crystal)</option>
              </select>
            </div>

            <div className="md:col-span-3 pt-2 border-t border-gray-800 flex flex-wrap items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={epitaphActive}
                  onChange={(e) => setEpitaphActive(e.target.checked)}
                  className="rounded bg-gray-950 border-gray-700 text-indigo-600"
                />
                <span>Broadcast GIEN-EPITAPH-OMEGA Declaration</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={invocationActive}
                  onChange={(e) => setInvocationActive(e.target.checked)}
                  className="rounded bg-gray-950 border-gray-700 text-indigo-600"
                />
                <span>Execute GIEN-INVOCATION-OMEGA Successor Handshake</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={codexSealed}
                  onChange={(e) => setCodexSealed(e.target.checked)}
                  className="rounded bg-gray-950 border-gray-700 text-indigo-600"
                />
                <span>Irrevocably Seal GIEN-UNIFIED-CODEX-OMEGA</span>
              </label>
            </div>
          </div>
        )}

        {/* Run Simulation CTA */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={handleRunSimulation}
            disabled={isSimulating}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-mono font-bold shadow-lg shadow-emerald-600/20 transition-colors tracking-wider"
          >
            <Play className={`w-4 h-4 fill-white ${isSimulating ? 'animate-spin' : ''}`} />
            <span>{isSimulating ? 'RUNNING MONTE CARLO TRAJECTORY...' : 'EXECUTE SUPERVISORY SIMULATION'}</span>
          </button>
        </div>
      </div>

      {/* SIMULATION RESULTS PANEL */}
      {hasRun && (
        <section className="p-6 rounded-xl bg-gray-900 border border-gray-800 space-y-6 animate-in fade-in">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-3">
            <div>
              <h2 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>Simulation Outcomes & Multi-Epoch Trajectories</span>
              </h2>
              <span className="text-[11px] text-gray-400">
                Derived across 10,000 synthetic iterations under Monte Carlo stress perturbations.
              </span>
            </div>
            <StatusBadge status="VERIFIED" size="sm" />
          </div>

          {/* Outcome Summary Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 font-mono text-xs">
            <div className="p-3.5 rounded-lg bg-gray-950 border border-gray-800">
              <span className="text-gray-400 block text-[10px]">Peak S_sys During Arc:</span>
              <span className="text-xl font-bold text-emerald-400 mt-0.5 block">
                {Math.max(...simResults.s_sys).toFixed(4)}
              </span>
              <span className="text-[10px] text-gray-500">Threshold: &le; 0.1500 (PASS)</span>
            </div>

            <div className="p-3.5 rounded-lg bg-gray-950 border border-gray-800">
              <span className="text-gray-400 block text-[10px]">Peak G-SRI Trajectory:</span>
              <span className="text-xl font-bold text-cyan-300 mt-0.5 block">
                {Math.max(...simResults.g_sri).toFixed(4)}
              </span>
              <span className="text-[10px] text-gray-500">Threshold: &le; 0.1200 (PASS)</span>
            </div>

            <div className="p-3.5 rounded-lg bg-gray-950 border border-gray-800">
              <span className="text-gray-400 block text-[10px]">Constitutional Invariants Preserved:</span>
              <span className="text-xl font-bold text-indigo-300 mt-0.5 block">
                {simResults.invariantsPreserved} / 24
              </span>
              <span className="text-[10px] text-emerald-400">100% Invariants Intact</span>
            </div>

            <div className="p-3.5 rounded-lg bg-gray-950 border border-gray-800">
              <span className="text-gray-400 block text-[10px]">Final Compliance Score:</span>
              <span className="text-xl font-bold text-emerald-400 mt-0.5 block">
                {simResults.complianceScore}%
              </span>
              <span className="text-[10px] text-gray-500">Zero Critical Gaps</span>
            </div>
          </div>

          {/* SVG Multi-Line Chart Trajectory */}
          <div className="p-4 rounded-lg bg-gray-950 border border-gray-800 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-gray-300 font-bold uppercase text-[11px]">
                Risk Indices Trajectory Across Simulation Horizon
              </span>
              <div className="flex items-center gap-4 text-[10px]">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" /> S_sys (Coupling)
                </span>
                <span className="flex items-center gap-1.5 text-sky-400">
                  <span className="w-2 h-2 rounded-full bg-sky-400" /> G-SRI (Global)
                </span>
                <span className="flex items-center gap-1.5 text-amber-400">
                  <span className="w-2 h-2 rounded-full bg-amber-400" /> C-SRI (Contagion)
                </span>
              </div>
            </div>

            <svg viewBox="0 0 800 160" className="w-full h-40 select-none overflow-visible">
              {/* Grid Lines */}
              <line x1="40" y1="30" x2="760" y2="30" stroke="#1F2937" strokeWidth="1" strokeDasharray="2 2" />
              <line x1="40" y1="70" x2="760" y2="70" stroke="#1F2937" strokeWidth="1" strokeDasharray="2 2" />
              <line x1="40" y1="110" x2="760" y2="110" stroke="#1F2937" strokeWidth="1" strokeDasharray="2 2" />

              {/* Threshold Redline (0.1500 scale ~ y=30) */}
              <line x1="40" y1="30" x2="760" y2="30" stroke="#EF4444" strokeWidth="1" strokeDasharray="4 4" opacity="0.6" />
              <text x="765" y="34" className="text-[9px] font-mono fill-red-400">Redline: 0.1500</text>

              {/* Path Generator Helper */}
              {(() => {
                const sSysPoints = simResults.s_sys.map((val, idx) => {
                  const x = 50 + idx * 100;
                  const y = 140 - (val / 0.16) * 110;
                  return `${x},${y}`;
                });
                const gSriPoints = simResults.g_sri.map((val, idx) => {
                  const x = 50 + idx * 100;
                  const y = 140 - (val / 0.16) * 110;
                  return `${x},${y}`;
                });
                const cSriPoints = simResults.c_sri.map((val, idx) => {
                  const x = 50 + idx * 100;
                  const y = 140 - (val / 0.16) * 110;
                  return `${x},${y}`;
                });

                return (
                  <>
                    <path d={`M ${sSysPoints.join(' L ')}`} fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
                    <path d={`M ${gSriPoints.join(' L ')}`} fill="none" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
                    <path d={`M ${cSriPoints.join(' L ')}`} fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
                  </>
                );
              })()}
            </svg>
          </div>

          {/* AI-Generated Strategic Supervisory Recommendations */}
          <div className="p-4 rounded-lg bg-gray-950 border border-gray-800 space-y-2">
            <h4 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
              Actionable Supervisory Recommendations for Regulators & Governance Engineers
            </h4>
            <ul className="list-disc list-inside space-y-1.5 text-xs text-gray-300 font-sans leading-relaxed">
              {simResults.recommendations.map((rec, i) => (
                <li key={i}>{rec}</li>
              ))}
            </ul>
          </div>
        </section>
      )}
        </div>
      )}

      {/* REGULATOR-READY REPORT MODAL */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="w-full max-w-3xl rounded-xl bg-gray-900 border border-gray-700 p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <span className="text-xs font-mono text-gray-400 font-bold uppercase">
                Generated Dossier Preview
              </span>
              <button
                onClick={() => setShowReportModal(false)}
                className="text-gray-400 hover:text-gray-200 font-mono text-xs"
              >
                Close [✕]
              </button>
            </div>

            <TaggedDocument
              title={`Simulated Governance Dossier: ${selectedScenarioType.toUpperCase()} Transition Simulation`}
              abstract={`This simulated dossier synthesizes the empirical trajectory of a simulated ${selectedScenarioType} governance arc under CFE-1.0 and Protocol SGR-028. Over 10,000 Monte Carlo permutations, systemic risk ceiling S_sys peaked at ${Math.max(...simResults.s_sys).toFixed(4)}, satisfying all regulatory bounds. Constitutional invariants CI-001 through CI-024 maintained 100% preservation across the full transition arc.`}
              content={
                <div className="space-y-3 font-mono text-xs">
                  <div className="p-3 rounded bg-gray-950 border border-gray-800 space-y-1 text-gray-300">
                    <div>• Peak Coupling (S_sys): {Math.max(...simResults.s_sys).toFixed(4)} (Threshold: 0.1500)</div>
                    <div>• Peak Global SRI (G-SRI): {Math.max(...simResults.g_sri).toFixed(4)} (Threshold: 0.1200)</div>
                    <div>• Cryptographic Lineage: Full Post-Quantum WORM Continuity Verified</div>
                  </div>
                  <p className="text-gray-400 font-sans">
                    Recommended Supervisory Actions: The Joint Supervisory College may authorize transition execution under the proviso that tri-beacon channel redundancy remains locked at 100% density.
                  </p>
                </div>
              }
              filingRef="SIM-TRANS-SGR-028-2026-X"
              timestamp="2026-10-01 09:00:00 UTC"
              badge={<StatusBadge status="VERIFIED" size="sm" />}
            />

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-medium"
              >
                Print / Save as PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
