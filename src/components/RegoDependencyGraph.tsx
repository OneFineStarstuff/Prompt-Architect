import React, { useState, useMemo } from 'react';
import { 
  Shield, Sliders, Activity, Hammer, CheckCircle, 
  XCircle, Zap, Info, Play, RotateCcw, ArrowRight, ShieldAlert, AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';

interface RegoDependencyGraphProps {
  currentGsri: number;
  currentBbomDrift: number;
}

export default function RegoDependencyGraph({ currentGsri, currentBbomDrift }: RegoDependencyGraphProps) {
  // Policy thresholds editable by the user
  const [gsriThreshold, setGsriThreshold] = useState<number>(0.80);
  const [driftThreshold, setDriftThreshold] = useState<number>(0.05);
  const [riskThreshold, setRiskThreshold] = useState<number>(0.40);
  const [bbomThreshold, setBbomThreshold] = useState<number>(0.03);

  // Hardcoded or semi-dynamic simulation inputs
  const [hasAuditTrail, setHasAuditTrail] = useState<boolean>(true);
  const [jurisdiction, setJurisdiction] = useState<string>("EU");
  const [isCritical, setIsCritical] = useState<boolean>(true);
  const [activeRiskMitigation, setActiveRiskMitigation] = useState<boolean>(true);

  // Evaluation logic mimicking the Rego policy package rules
  const evaluation = useMemo(() => {
    // 1. model_risk.rego
    const isGsriRiskOk = currentGsri < gsriThreshold;
    const isDriftOk = currentBbomDrift < driftThreshold;
    const modelRiskAllow = isGsriRiskOk && isDriftOk;
    const containmentEnforced = currentGsri >= gsriThreshold || currentBbomDrift >= driftThreshold;

    // 2. eu_ai_act.rego
    const euRiskOk = 0.25 < riskThreshold; // assuming system risk index is evaluated as 0.25
    const euCompliant = hasAuditTrail && jurisdiction === "EU" && euRiskOk;
    const humanOverrideRequired = isCritical;

    // 3. nist_rmf.rego
    const nistBbomOk = currentBbomDrift <= bbomThreshold;
    const nistAligned = nistBbomOk && activeRiskMitigation;

    // Final Stack Outcomes
    const gatewayAuthorized = modelRiskAllow && nistAligned;
    const gpaiPassportGranted = euCompliant && nistAligned;

    return {
      isGsriRiskOk,
      isDriftOk,
      modelRiskAllow,
      containmentEnforced,
      euRiskOk,
      euCompliant,
      humanOverrideRequired,
      nistBbomOk,
      nistAligned,
      gatewayAuthorized,
      gpaiPassportGranted,
    };
  }, [
    currentGsri,
    currentBbomDrift,
    gsriThreshold,
    driftThreshold,
    riskThreshold,
    bbomThreshold,
    hasAuditTrail,
    jurisdiction,
    isCritical,
    activeRiskMitigation
  ]);

  return (
    <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-5 space-y-4" id="rego-dependency-graph-block">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-3 pb-3 border-b border-zinc-100">
        <div className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-indigo-650" />
          <div>
            <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
              Rego Policy Constraints & Dependency Propagation Graph
            </h3>
            <span className="text-[10px] text-zinc-400 block mt-0.5">
              Live mapping of OPA logical boundaries. Tweak rules below to observe how constraints propagate and execute downstream safety enforcements.
            </span>
          </div>
        </div>
      </div>

      {/* Grid of editable limits */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-3 bg-zinc-50 border border-zinc-200 rounded-xl">
        <div className="p-2 space-y-1">
          <label className="text-[10px] font-bold uppercase text-zinc-500 block">
            G-SRI Max Limit ({gsriThreshold.toFixed(2)})
          </label>
          <input 
            type="range" 
            min="0.10" 
            max="1.00" 
            step="0.05"
            value={gsriThreshold}
            onChange={(e) => setGsriThreshold(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-zinc-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
          <div className="flex justify-between text-[8px] text-zinc-400 font-mono">
            <span>Actual: {currentGsri.toFixed(2)}</span>
            <span className={evaluation.isGsriRiskOk ? 'text-green-600 font-extrabold' : 'text-rose-600 font-extrabold animate-pulse'}>
              {evaluation.isGsriRiskOk ? 'PASS' : 'BREACH'}
            </span>
          </div>
        </div>

        <div className="p-2 space-y-1">
          <label className="text-[10px] font-bold uppercase text-zinc-500 block">
            Cognitive Drift Limit ({driftThreshold.toFixed(3)})
          </label>
          <input 
            type="range" 
            min="0.005" 
            max="0.250" 
            step="0.005"
            value={driftThreshold}
            onChange={(e) => setDriftThreshold(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-zinc-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
          <div className="flex justify-between text-[8px] text-zinc-400 font-mono">
            <span>Actual: {currentBbomDrift.toFixed(3)}</span>
            <span className={evaluation.isDriftOk ? 'text-green-600 font-extrabold' : 'text-rose-600 font-extrabold animate-pulse'}>
              {evaluation.isDriftOk ? 'PASS' : 'BREACH'}
            </span>
          </div>
        </div>

        <div className="p-2 space-y-1">
          <label className="text-[10px] font-bold uppercase text-zinc-500 block">
            UK/EU Risk Index Limit ({riskThreshold.toFixed(2)})
          </label>
          <input 
            type="range" 
            min="0.10" 
            max="0.80" 
            step="0.05"
            value={riskThreshold}
            onChange={(e) => setRiskThreshold(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-zinc-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
          <div className="flex justify-between text-[8px] text-zinc-400 font-mono">
            <span>Actual: 0.25</span>
            <span className={evaluation.euRiskOk ? 'text-green-600 font-extrabold' : 'text-rose-600 font-extrabold animate-pulse'}>
              {evaluation.euRiskOk ? 'PASS' : 'BREACH'}
            </span>
          </div>
        </div>

        <div className="p-2 space-y-1">
          <label className="text-[10px] font-bold uppercase text-zinc-500 block">
            NIST BBOM Delta Limit ({bbomThreshold.toFixed(3)})
          </label>
          <input 
            type="range" 
            min="0.005" 
            max="0.080" 
            step="0.005"
            value={bbomThreshold}
            onChange={(e) => setBbomThreshold(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-zinc-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
          <div className="flex justify-between text-[8px] text-zinc-400 font-mono">
            <span>Actual: {currentBbomDrift.toFixed(3)}</span>
            <span className={evaluation.nistBbomOk ? 'text-green-600 font-extrabold' : 'text-rose-600 font-extrabold animate-pulse'}>
              {evaluation.nistBbomOk ? 'PASS' : 'BREACH'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Dependency Mapping Canvas */}
      <div className="relative border border-zinc-250 bg-slate-950 text-slate-100 rounded-2xl p-5 overflow-hidden shadow-inner min-h-[420px] flex flex-col justify-between">
        
        {/* Aesthetic starry glow backdrop to signify AGI/ASI sandboxed environment */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(99,102,241,0.08),transparent_40%),radial-gradient(circle_at_80%_80%,rgba(168,85,247,0.08),transparent_50%)] pointer-events-none" />

        {/* 3-tier Interactive Dataflow columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10 my-auto items-center">
          
          {/* COLUMN 1: Active Input Constraints */}
          <div className="space-y-4">
            <div className="text-[10px] font-bold tracking-widest text-indigo-400 uppercase pb-1 border-b border-zinc-800 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" />
              <span>Input Telemetry Signals</span>
            </div>

            {/* G-SRI Indicator Node */}
            <div className={`p-2.5 rounded-lg border transition-all ${
              evaluation.isGsriRiskOk 
                ? 'bg-zinc-900/80 border-emerald-500/30 hover:border-emerald-500/50' 
                : 'bg-rose-950/80 border-rose-500/60 shadow-[0_0_15px_rgba(239,68,68,0.15)]'
            }`}>
              <div className="flex justify-between items-start text-[9px] mb-1">
                <span className="font-mono text-indigo-300">input.gsri_score</span>
                <span className={`px-1 rounded font-bold uppercase ${
                  evaluation.isGsriRiskOk ? 'bg-green-950 text-green-400' : 'bg-red-950 text-red-400 animate-pulse'
                }`}>
                  {evaluation.isGsriRiskOk ? 'Ok' : 'Drift Alert'}
                </span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-black">{currentGsri.toFixed(3)}</span>
                <span className="text-[8px] text-zinc-400 font-mono">Limit: &lt; {gsriThreshold}</span>
              </div>
            </div>

            {/* Cognitive Drift Indicator Node */}
            <div className={`p-2.5 rounded-lg border transition-all ${
              evaluation.isDriftOk 
                ? 'bg-zinc-900/80 border-emerald-500/30 hover:border-emerald-500/50' 
                : 'bg-rose-950/80 border-rose-500/60 shadow-[0_0_15px_rgba(239,68,68,0.15)]'
            }`}>
              <div className="flex justify-between items-start text-[9px] mb-1">
                <span className="font-mono text-indigo-300">input.drift_ratio</span>
                <span className={`px-1 rounded font-bold uppercase ${
                  evaluation.isDriftOk ? 'bg-green-950 text-green-400' : 'bg-red-950 text-red-400 animate-pulse'
                }`}>
                  {evaluation.isDriftOk ? 'Ok' : 'Risk Outlier'}
                </span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-black">{currentBbomDrift.toFixed(4)}</span>
                <span className="text-[8px] text-zinc-400 font-mono">Limit: &lt; {driftThreshold}</span>
              </div>
            </div>

            {/* UK/EU Act Control Node */}
            <div className="p-2.5 rounded-lg border bg-zinc-900/80 border-zinc-800 hover:border-zinc-700">
              <div className="flex justify-between items-start text-[9px] mb-1">
                <span className="font-mono text-indigo-300">input.systemic_risk_index</span>
                <span className="px-1 rounded font-bold bg-green-950 text-green-400 uppercase">Ok</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-black">0.250</span>
                <span className="text-[8px] text-zinc-400 font-mono">Limit: &lt; {riskThreshold}</span>
              </div>
            </div>

            {/* NIST Align Node */}
            <div className={`p-2.5 rounded-lg border transition-all ${
              evaluation.nistBbomOk 
                ? 'bg-zinc-900/80 border-emerald-500/30 hover:border-emerald-500/50' 
                : 'bg-rose-950/80 border-rose-500/60 shadow-[0_0_15px_rgba(239,68,68,0.15)]'
            }`}>
              <div className="flex justify-between items-start text-[9px] mb-1">
                <span className="font-mono text-indigo-300">input.bbom_drift</span>
                <span className={`px-1 rounded font-bold uppercase ${
                  evaluation.nistBbomOk ? 'bg-green-950 text-green-400' : 'bg-red-950 text-red-400 animate-pulse'
                }`}>
                  {evaluation.nistBbomOk ? 'Aligned' : 'Out of Bounds'}
                </span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-black">{currentBbomDrift.toFixed(4)}</span>
                <span className="text-[8px] text-zinc-400 font-mono">Limit: &le; {bbomThreshold}</span>
              </div>
            </div>
          </div>

          {/* COLUMN 2: Declarative Rego Engine Evaluation */}
          <div className="space-y-4">
            <div className="text-[10px] font-bold tracking-widest text-indigo-400 uppercase pb-1 border-b border-zinc-800 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" />
              <span>Rego Policy Rules (OPA)</span>
            </div>

            {/* OPA policy 1 */}
            <div className={`p-3 rounded-lg border relative overflow-hidden transition-all ${
              evaluation.modelRiskAllow
                ? 'bg-zinc-900 border-zinc-750'
                : 'bg-rose-955/40 border-rose-900/60 text-zinc-300'
            }`}>
              <div className="absolute right-2 top-2">
                {evaluation.modelRiskAllow ? (
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-500 animate-pulse" />
                )}
              </div>
              <span className="text-[8px] font-black text-amber-400 block uppercase tracking-wide">model_risk.rego</span>
              <h4 className="text-[11px] font-bold text-white mt-1">Rule: allow</h4>
              <p className="text-[9px] text-zinc-400 leading-snug mt-1">
                Requires <code className="text-indigo-200">gsri &lt; {gsriThreshold}</code> & <code className="text-indigo-200">drift &lt; {driftThreshold}</code>
              </p>
              <div className="mt-2 text-[8px] font-mono flex gap-1.5">
                <span className={`px-1 rounded ${evaluation.modelRiskAllow ? 'bg-emerald-950 text-emerald-300' : 'bg-rose-950 text-rose-300'}`}>
                  Result: {evaluation.modelRiskAllow ? 'ALLOW' : 'DENIED'}
                </span>
              </div>
            </div>

            {/* OPA policy 2 */}
            <div className="p-3 rounded-lg border bg-zinc-900 border-zinc-850">
              <div className="absolute right-2 top-2">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
              </div>
              <span className="text-[8px] font-black text-indigo-400 block uppercase tracking-wide">eu_ai_act.rego</span>
              <h4 className="text-[11px] font-bold text-white mt-1">Rule: compliant</h4>
              <p className="text-[9px] text-zinc-400 leading-snug mt-1">
                Conformity via audit logs, EU jurisdiction compliance, and systemic limits.
              </p>
              <div className="mt-2 text-[8px] font-mono flex gap-1.5">
                <span className="px-1 rounded bg-emerald-950 text-emerald-300">
                  Result: COMPLIANT
                </span>
              </div>
            </div>

            {/* OPA policy 3 */}
            <div className={`p-3 rounded-lg border relative overflow-hidden transition-all ${
              evaluation.nistAligned
                ? 'bg-zinc-900 border-zinc-800'
                : 'bg-rose-955/40 border-rose-900/60 text-zinc-300'
            }`}>
              <div className="absolute right-2 top-2">
                {evaluation.nistAligned ? (
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-500 animate-pulse" />
                )}
              </div>
              <span className="text-[8px] font-black text-rose-400 block uppercase tracking-wide">nist_rmf.rego</span>
              <h4 className="text-[11px] font-bold text-white mt-1">Rule: aligned</h4>
              <p className="text-[9px] text-zinc-400 leading-snug mt-1">
                Requires standard BBOM drift control delta &le; {bbomThreshold} percent.
              </p>
              <div className="mt-2 text-[8px] font-mono flex gap-1.5">
                <span className={`px-1 rounded ${evaluation.nistAligned ? 'bg-emerald-950 text-emerald-300' : 'bg-rose-950 text-rose-300'}`}>
                  Result: {evaluation.nistAligned ? 'ALIGNED' : 'DISALIGNED'}
                </span>
              </div>
            </div>
          </div>

          {/* COLUMN 3: Downstream Enforcement Stack Outcomes */}
          <div className="space-y-4">
            <div className="text-[10px] font-bold tracking-widest text-indigo-400 uppercase pb-1 border-b border-zinc-800 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" />
              <span>Downstream Safety Outcomes</span>
            </div>

            {/* Outcome 1 - Gateway Exec Auth */}
            <div className={`p-3 rounded-lg border flex items-center justify-between transition-all ${
              evaluation.gatewayAuthorized
                ? 'bg-emerald-950/20 border-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.1)]'
                : 'bg-rose-950/30 border-rose-500/50'
            }`}>
              <div>
                <h4 className="text-xs font-black text-white">Gateway Execution Guard</h4>
                <p className="text-[9px] text-zinc-400 leading-none mt-1">
                  Dependent on: <strong className="text-zinc-200">allow &amp; aligned</strong>
                </p>
              </div>
              <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase font-mono ${
                evaluation.gatewayAuthorized ? 'bg-emerald-500 text-slate-950' : 'bg-rose-650 text-white animate-pulse'
              }`}>
                {evaluation.gatewayAuthorized ? 'AUTHORIZED' : 'LOCKED'}
              </span>
            </div>

            {/* Outcome 2 - Containment */}
            <div className={`p-3 rounded-lg border flex items-center justify-between transition-all ${
              evaluation.containmentEnforced
                ? 'bg-amber-950/40 border-amber-500/60 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
                : 'bg-zinc-900 border-zinc-850'
            }`}>
              <div>
                <h4 className="text-xs font-black text-white">Isolation Containment</h4>
                <p className="text-[9px] text-zinc-400 leading-none mt-1">
                  Triggers on rule drift exceedance
                </p>
              </div>
              <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase font-mono ${
                evaluation.containmentEnforced ? 'bg-amber-500 text-slate-950 animate-bounce' : 'bg-zinc-800 text-zinc-450'
              }`}>
                {evaluation.containmentEnforced ? 'ENFORCED' : 'OFF'}
              </span>
            </div>

            {/* Outcome 3 - EU Passport */}
            <div className={`p-3 rounded-lg border flex items-center justify-between transition-all ${
              evaluation.gpaiPassportGranted
                ? 'bg-indigo-950/20 border-indigo-500/40'
                : 'bg-zinc-900 border-zinc-850'
            }`}>
              <div>
                <h4 className="text-xs font-black text-white">GPAI Passport Granted</h4>
                <p className="text-[9px] text-zinc-400 leading-none mt-1">
                  UK / EU Jurisdictional Compliance status
                </p>
              </div>
              <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase font-mono ${
                evaluation.gpaiPassportGranted ? 'bg-indigo-500 text-slate-950' : 'bg-zinc-800 text-zinc-450'
              }`}>
                {evaluation.gpaiPassportGranted ? 'GRANTED' : 'SUSPENDED'}
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic visual hints of real-time trace */}
        <div className="mt-4 pt-3 border-t border-zinc-900/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-[9px] text-zinc-400 font-mono">
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping"></span>
            <span>Policy Cascade: Trace analyzer active. Change limits using options above to simulate logic flow.</span>
          </div>
          {evaluation.containmentEnforced && (
            <span className="text-rose-450 font-bold flex items-center gap-1">
              <AlertCircle className="w-3 h-3 text-rose-500 shrink-0" />
              CRITICAL: Cascade breach triggers active sandbox isolation.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
