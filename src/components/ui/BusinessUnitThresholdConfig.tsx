import React, { useState, useEffect, useRef } from 'react';
import { 
  Sliders, Volume2, VolumeX, Bell, AlertTriangle, ShieldCheck, 
  RefreshCw, Play, Square, Building2, Plus, Trash2, CheckCircle2,
  Mic, Sparkles, Download, ArrowUpRight
} from 'lucide-react';
import { useToast } from './Toast';

export interface BusinessUnitRiskProfile {
  id: string;
  name: string;
  code: string;
  sector: string;
  leadOfficer: string;
  currentPDoom: number;
  customThreshold: number;
  alertEnabled: boolean;
  containmentPolicy: 'AIR_GAP_CONTAINMENT' | 'CIRCUIT_BREAKER' | 'TOKEN_RATE_LIMIT' | 'SUPERVISORY_QUARANTINE';
  status: 'SAFE' | 'WARNING' | 'BREACH';
}

const DEFAULT_BUSINESS_UNITS: BusinessUnitRiskProfile[] = [
  {
    id: 'bu-algo-fin',
    name: 'Algorithmic Trading & High-Frequency Market Making',
    code: 'BU-FIN-HFT',
    sector: 'Capital Markets & Financial Stability',
    leadOfficer: 'Dr. Evelyn Vance (Chief AI Risk Officer)',
    currentPDoom: 0.0382,
    customThreshold: 0.0350,
    alertEnabled: true,
    containmentPolicy: 'CIRCUIT_BREAKER',
    status: 'BREACH'
  },
  {
    id: 'bu-infra-grid',
    name: 'Critical Infrastructure & Autonomous Power Grid',
    code: 'BU-GRID-OPT',
    sector: 'National Energy & Nuclear Supervisory Mesh',
    leadOfficer: 'Marcus Chen (Grid Resilience Director)',
    currentPDoom: 0.0142,
    customThreshold: 0.0250,
    alertEnabled: true,
    containmentPolicy: 'AIR_GAP_CONTAINMENT',
    status: 'SAFE'
  },
  {
    id: 'bu-defense-aero',
    name: 'Autonomous Defense & Edge Sensor Mesh',
    code: 'BU-DEF-EDGE',
    sector: 'Strategic Defense & Tactical Air-Gaps',
    leadOfficer: 'Col. Sarah Sterling (Interstellar Safety Liaison)',
    currentPDoom: 0.0465,
    customThreshold: 0.0400,
    alertEnabled: true,
    containmentPolicy: 'AIR_GAP_CONTAINMENT',
    status: 'BREACH'
  },
  {
    id: 'bu-health-med',
    name: 'Clinical Diagnostics & GenAI Therapeutics',
    code: 'BU-MED-SYN',
    sector: 'Biosecurity & Healthcare Systems',
    leadOfficer: 'Dr. Aris Thorne (Bio-Governance Lead)',
    currentPDoom: 0.0091,
    customThreshold: 0.0200,
    alertEnabled: true,
    containmentPolicy: 'SUPERVISORY_QUARANTINE',
    status: 'SAFE'
  },
  {
    id: 'bu-enterprise-cx',
    name: 'Agentic Enterprise Workflow & Customer Mesh',
    code: 'BU-AGNT-CX',
    sector: 'Autonomous Enterprise Workforces',
    leadOfficer: 'Priya Patel (Model Invariant Controller)',
    currentPDoom: 0.0298,
    customThreshold: 0.0300,
    alertEnabled: true,
    containmentPolicy: 'TOKEN_RATE_LIMIT',
    status: 'WARNING'
  }
];

export const BusinessUnitThresholdConfig: React.FC = () => {
  const [businessUnits, setBusinessUnits] = useState<BusinessUnitRiskProfile[]>(DEFAULT_BUSINESS_UNITS);
  const [globalSpeechMuted, setGlobalSpeechMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeSpeakingUnit, setActiveSpeakingUnit] = useState<string | null>(null);
  const [lastAlertSpoken, setLastAlertSpoken] = useState<string | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);

  // New BU Form State
  const [newBuName, setNewBuName] = useState('');
  const [newBuCode, setNewBuCode] = useState('');
  const [newBuSector, setNewBuSector] = useState('');
  const [newBuPDoom, setNewBuPDoom] = useState('0.0150');
  const [newBuThreshold, setNewBuThreshold] = useState('0.0300');

  const { addToast } = useToast();
  const alertCooldowns = useRef<{ [key: string]: number }>({});

  // Web Speech API Vocalizer
  const speakAlert = (message: string, unitId: string, isManualTest = false) => {
    if (globalSpeechMuted && !isManualTest) {
      addToast(`[MUTED] Suppressed vocal alert for ${unitId}: ${message}`, 'warning');
      return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      addToast('Web Speech API not supported in this browser.', 'warning');
      return;
    }

    const now = Date.now();
    const lastTime = alertCooldowns.current[unitId] || 0;
    if (!isManualTest && now - lastTime < 12000) {
      return; // prevent spamming speech alerts
    }

    try {
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(message);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const preferred = voices.find(
        v => (v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Daniel') || v.lang === 'en-US') && v.lang.startsWith('en')
      );
      if (preferred) utterance.voice = preferred;

      utterance.onstart = () => {
        setIsSpeaking(true);
        setActiveSpeakingUnit(unitId);
        setLastAlertSpoken(message);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        setActiveSpeakingUnit(null);
      };

      utterance.onerror = () => {
        setIsSpeaking(false);
        setActiveSpeakingUnit(null);
      };

      window.speechSynthesis.speak(utterance);
      alertCooldowns.current[unitId] = now;
    } catch (err) {
      console.error('Speech alert error:', err);
    }
  };

  const cancelAllSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setActiveSpeakingUnit(null);
      addToast('Audible speech output silenced.', 'info');
    }
  };

  // Monitor units and auto-trigger speech alerts when p(doom) exceeds customThreshold
  useEffect(() => {
    businessUnits.forEach(unit => {
      if (unit.alertEnabled && unit.currentPDoom >= unit.customThreshold) {
        const msg = `Critical Warning: Business unit ${unit.name} has breached its custom p-doom threshold of ${unit.customThreshold.toFixed(4)}. Current active value is ${unit.currentPDoom.toFixed(4)}. Containment policy: ${unit.containmentPolicy.replace(/_/g, ' ')}.`;
        speakAlert(msg, unit.id);
      }
    });
  }, [businessUnits]);

  // Update threshold for a unit
  const handleUpdateThreshold = (id: string, newThreshold: number) => {
    setBusinessUnits(prev =>
      prev.map(unit => {
        if (unit.id !== id) return unit;
        const validThreshold = Math.max(0.001, Math.min(0.200, newThreshold));
        const status =
          unit.currentPDoom >= validThreshold
            ? 'BREACH'
            : unit.currentPDoom >= validThreshold * 0.85
            ? 'WARNING'
            : 'SAFE';
        return { ...unit, customThreshold: validThreshold, status };
      })
    );
    addToast(`Updated custom p(doom) threshold for ${id} to ${newThreshold.toFixed(4)}.`, 'info');
  };

  // Toggle alert on/off
  const handleToggleAlert = (id: string) => {
    setBusinessUnits(prev =>
      prev.map(unit => {
        if (unit.id !== id) return unit;
        const alertEnabled = !unit.alertEnabled;
        addToast(
          alertEnabled
            ? `Audible voice alerts ENABLED for ${unit.name}`
            : `Audible voice alerts DISABLED for ${unit.name}`,
          'info'
        );
        return { ...unit, alertEnabled };
      })
    );
  };

  // Simulate risk spike on unit
  const handleSimulateUnitBreach = (unit: BusinessUnitRiskProfile) => {
    const spikedValue = Number((unit.customThreshold + 0.012).toFixed(4));
    setBusinessUnits(prev =>
      prev.map(u => (u.id === unit.id ? { ...u, currentPDoom: spikedValue, status: 'BREACH' } : u))
    );

    const msg = `Emergency alert for ${unit.name}. p-doom spiked to ${spikedValue.toFixed(4)}, exceeding custom boundary of ${unit.customThreshold.toFixed(4)}. Triggering automated ${unit.containmentPolicy.replace(/_/g, ' ')}.`;
    speakAlert(msg, unit.id, true);
    addToast(`Spiked ${unit.code} p(doom) to ${spikedValue} (Breach simulated).`, 'error');
  };

  // Reset unit to safe baseline
  const handleResetUnit = (id: string) => {
    setBusinessUnits(prev =>
      prev.map(u => {
        if (u.id !== id) return u;
        const safeValue = Number((u.customThreshold * 0.5).toFixed(4));
        return { ...u, currentPDoom: safeValue, status: 'SAFE' };
      })
    );
    cancelAllSpeech();
    addToast(`Reset ${id} p(doom) to safe baseline.`, 'success');
  };

  // Test vocal alert for a specific unit
  const handleTestUnitVocal = (unit: BusinessUnitRiskProfile) => {
    const msg = `Audio diagnostic test for ${unit.name}. Monitored code ${unit.code}. Configured threshold is ${unit.customThreshold.toFixed(4)}. Speech synthesis functional.`;
    speakAlert(msg, unit.id, true);
    addToast(`Testing vocal notification for ${unit.code}...`, 'info');
  };

  // Add new business unit
  const handleCreateNewUnit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBuName || !newBuCode) {
      addToast('Please enter both name and code for the business unit.', 'warning');
      return;
    }

    const pDoomVal = parseFloat(newBuPDoom) || 0.015;
    const threshVal = parseFloat(newBuThreshold) || 0.030;
    const status = pDoomVal >= threshVal ? 'BREACH' : pDoomVal >= threshVal * 0.85 ? 'WARNING' : 'SAFE';

    const newUnit: BusinessUnitRiskProfile = {
      id: `bu-${Date.now()}`,
      name: newBuName,
      code: newBuCode.toUpperCase(),
      sector: newBuSector || 'Autonomous Systems & Operations',
      leadOfficer: 'Delegated Risk Officer',
      currentPDoom: pDoomVal,
      customThreshold: threshVal,
      alertEnabled: true,
      containmentPolicy: 'CIRCUIT_BREAKER',
      status
    };

    setBusinessUnits(prev => [...prev, newUnit]);
    setIsAddingNew(false);
    setNewBuName('');
    setNewBuCode('');
    setNewBuSector('');
    addToast(`Added new business unit: ${newUnit.name} (${newUnit.code})`, 'success');
  };

  // Export thresholds configuration
  const handleExportConfig = () => {
    const exportData = {
      _dossier_type: 'BUSINESS_UNIT_P_DOOM_THRESHOLD_CONFIGURATION',
      timestamp: new Date().toISOString(),
      governance_mesh: 'GIEN Planetary Supervisory Grid',
      statutory_basis: 'NIST AI RMF 1.0 & EU AI Act GPAI Systemic Risk Protocol',
      active_business_units: businessUnits,
      vocal_synthesis: {
        engine: 'Web Speech API (SpeechSynthesis)',
        global_muted: globalSpeechMuted
      }
    };

    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(exportData, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', `Business-Unit-PDoom-Thresholds-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    addToast('Exported Business Unit p(doom) configuration as JSON.', 'success');
  };

  const totalBreached = businessUnits.filter(u => u.status === 'BREACH').length;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
      {/* Header Bar */}
      <div className="p-5 bg-slate-950 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              Business Unit p(doom) Thresholds & Audible Alarm Mesh
            </h2>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-slate-300 border border-slate-700">
              WEB SPEECH API
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Define customized p(doom) boundaries per operating division. Breaches trigger automated acoustic voice announcements.
          </p>
        </div>

        {/* Global Controls */}
        <div className="flex items-center gap-2 shrink-0 font-mono text-xs">
          {isSpeaking ? (
            <button
              onClick={cancelAllSpeech}
              className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold flex items-center gap-1.5 transition-colors shadow-md"
            >
              <Square className="w-3.5 h-3.5 fill-current" /> Silence Speech
            </button>
          ) : null}

          <button
            onClick={() => {
              setGlobalSpeechMuted(!globalSpeechMuted);
              if (!globalSpeechMuted) cancelAllSpeech();
              addToast(
                globalSpeechMuted
                  ? 'Global audible voice alerts unmuted.'
                  : 'Global audible voice alerts muted.',
                'info'
              );
            }}
            className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 transition-colors font-bold ${
              globalSpeechMuted
                ? 'bg-slate-800 text-slate-400 border-slate-700'
                : 'bg-cyan-950 text-cyan-300 border-cyan-800 hover:bg-cyan-900'
            }`}
          >
            {globalSpeechMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            {globalSpeechMuted ? 'Muted' : 'Sound Active'}
          </button>

          <button
            onClick={() => setIsAddingNew(!isAddingNew)}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Add Unit
          </button>

          <button
            onClick={handleExportConfig}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1.5 transition-colors"
            title="Export Threshold Configuration as JSON"
          >
            <Download className="w-3.5 h-3.5" /> Export
          </button>
        </div>
      </div>

      {/* Summary Banner */}
      <div className="px-5 py-3 bg-slate-900/90 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-slate-500">MONITORED UNITS:</span>
            <span className="text-slate-200 font-bold">{businessUnits.length} Divisions</span>
          </div>
          <span>•</span>
          <div className="flex items-center gap-2">
            <span className="text-slate-500">ACTIVE BREACHES:</span>
            <span className={`font-bold ${totalBreached > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
              {totalBreached} Unit{totalBreached !== 1 ? 's' : ''} Exceeding Limits
            </span>
          </div>
        </div>

        {lastAlertSpoken && isSpeaking && (
          <div className="flex items-center gap-2 text-amber-300 text-[11px] animate-pulse">
            <Mic className="w-3.5 h-3.5" />
            <span className="truncate max-w-md">Vocalizing: &ldquo;{lastAlertSpoken.slice(0, 60)}...&rdquo;</span>
          </div>
        )}
      </div>

      {/* New Unit Inline Form */}
      {isAddingNew && (
        <form onSubmit={handleCreateNewUnit} className="p-4 bg-slate-950 border-b border-slate-800 space-y-3 font-mono text-xs">
          <div className="font-bold text-slate-200 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-cyan-400" /> Define New Operational Business Unit Threshold
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label className="text-[10px] text-slate-400 uppercase block mb-1">Unit Name</label>
              <input
                type="text"
                placeholder="e.g. Autonomous Logistics Mesh"
                value={newBuName}
                onChange={e => setNewBuName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500 text-xs"
                required
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 uppercase block mb-1">Code</label>
              <input
                type="text"
                placeholder="e.g. BU-LOG-01"
                value={newBuCode}
                onChange={e => setNewBuCode(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500 text-xs"
                required
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 uppercase block mb-1">Domain / Sector</label>
              <input
                type="text"
                placeholder="e.g. Supply Chain Robotics"
                value={newBuSector}
                onChange={e => setNewBuSector(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500 text-xs"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 uppercase block mb-1">Baseline p(doom)</label>
              <input
                type="number"
                step="0.001"
                min="0.001"
                max="0.500"
                value={newBuPDoom}
                onChange={e => setNewBuPDoom(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500 text-xs font-mono"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 uppercase block mb-1">Custom Threshold</label>
              <input
                type="number"
                step="0.001"
                min="0.001"
                max="0.500"
                value={newBuThreshold}
                onChange={e => setNewBuThreshold(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-amber-400 font-bold focus:outline-none focus:border-cyan-500 text-xs font-mono"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsAddingNew(false)}
              className="px-3 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs"
            >
              Save Business Unit
            </button>
          </div>
        </form>
      )}

      {/* Business Units Table / Cards */}
      <div className="p-5 space-y-4">
        <div className="grid grid-cols-1 gap-4">
          {businessUnits.map(unit => {
            const isBreached = unit.status === 'BREACH';
            const isWarning = unit.status === 'WARNING';
            const isSpeakingThis = isSpeaking && activeSpeakingUnit === unit.id;

            return (
              <div
                key={unit.id}
                className={`p-4 rounded-xl border transition-all relative overflow-hidden font-mono ${
                  isBreached
                    ? 'bg-red-950/30 border-red-500/60 shadow-[0_0_15px_rgba(239,68,68,0.1)]'
                    : isWarning
                    ? 'bg-amber-950/20 border-amber-500/50'
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                }`}
              >
                {/* Visual Alert Strip */}
                {isBreached && (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-600 via-amber-500 to-red-600 animate-pulse" />
                )}

                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Unit Metadata */}
                  <div className="space-y-1 lg:max-w-md">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-slate-900 text-cyan-300 border border-slate-800">
                        {unit.code}
                      </span>
                      <h4 className="font-sans font-bold text-sm text-slate-100">{unit.name}</h4>
                      {isSpeakingThis && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800 flex items-center gap-1 animate-bounce">
                          <Mic className="w-3 h-3" /> SPEAKING
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      <span>Sector: {unit.sector}</span>
                      <span className="mx-2">•</span>
                      <span className="text-slate-500">Lead: {unit.leadOfficer}</span>
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Containment Protocol: <span className="text-slate-300 font-bold">{unit.containmentPolicy.replace(/_/g, ' ')}</span>
                    </div>
                  </div>

                  {/* Telemetry & Threshold Controls */}
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    {/* Current p(doom) */}
                    <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-center min-w-[110px]">
                      <span className="text-[10px] text-slate-500 uppercase block">Active p(doom)</span>
                      <span className={`text-base font-bold ${isBreached ? 'text-red-400' : isWarning ? 'text-amber-400' : 'text-cyan-400'}`}>
                        {unit.currentPDoom.toFixed(4)}
                      </span>
                    </div>

                    {/* Custom Threshold Input */}
                    <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 space-y-1 min-w-[170px]">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-slate-500 uppercase">Custom Limit</span>
                        <span className="text-amber-400 font-bold">{unit.customThreshold.toFixed(4)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min="0.005"
                          max="0.080"
                          step="0.001"
                          value={unit.customThreshold}
                          onChange={e => handleUpdateThreshold(unit.id, parseFloat(e.target.value))}
                          className="w-24 accent-amber-400 cursor-pointer"
                        />
                        <select
                          value={unit.customThreshold}
                          onChange={e => handleUpdateThreshold(unit.id, parseFloat(e.target.value))}
                          className="bg-slate-950 border border-slate-700 text-slate-300 rounded px-1.5 py-0.5 text-[11px] focus:outline-none"
                        >
                          <option value={0.015}>0.0150 (Strict)</option>
                          <option value={0.025}>0.0250 (Conservative)</option>
                          <option value={0.035}>0.0350 (Standard)</option>
                          <option value={0.045}>0.0450 (High)</option>
                        </select>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <div className="min-w-[100px] text-center">
                      <span className={`px-2.5 py-1 rounded text-[11px] font-bold block ${
                        isBreached
                          ? 'bg-red-950 text-red-400 border border-red-800 animate-pulse'
                          : isWarning
                          ? 'bg-amber-950 text-amber-400 border border-amber-800'
                          : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                      }`}>
                        {isBreached ? 'BREACH' : isWarning ? 'WARNING' : 'SAFE'}
                      </span>
                    </div>

                    {/* Quick Action Buttons */}
                    <div className="flex items-center gap-1.5">
                      {/* Audio Alert Toggle */}
                      <button
                        onClick={() => handleToggleAlert(unit.id)}
                        className={`p-2 rounded-lg border transition-colors ${
                          unit.alertEnabled
                            ? 'bg-cyan-950/60 border-cyan-800 text-cyan-300 hover:bg-cyan-900/80'
                            : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
                        }`}
                        title={unit.alertEnabled ? 'Vocal Speech Alert Enabled' : 'Vocal Speech Alert Disabled'}
                      >
                        {unit.alertEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                      </button>

                      {/* Test Voice */}
                      <button
                        onClick={() => handleTestUnitVocal(unit)}
                        className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
                        title="Test Web Speech Vocal Alert for this Unit"
                      >
                        <Play className="w-4 h-4 fill-current text-cyan-400" />
                      </button>

                      {/* Breach Simulation / Reset */}
                      {isBreached ? (
                        <button
                          onClick={() => handleResetUnit(unit.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-emerald-400 border border-emerald-500/40 text-[11px] font-bold transition-colors"
                        >
                          Reset
                        </button>
                      ) : (
                        <button
                          onClick={() => handleSimulateUnitBreach(unit)}
                          className="px-2.5 py-1.5 rounded-lg bg-red-950/70 hover:bg-red-900 text-red-300 border border-red-800 text-[11px] font-bold transition-colors flex items-center gap-1"
                          title="Simulate sudden spike above custom threshold to trigger Web Speech API alert"
                        >
                          <AlertTriangle className="w-3 h-3" /> Spike
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
