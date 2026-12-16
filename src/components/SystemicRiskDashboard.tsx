import React, { useState, useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { 
  ShieldAlert, Activity, FileText, Share2, 
  Settings, Terminal, CheckCircle2, Mic, Play, Download, AlertTriangle, Check
} from 'lucide-react';
import html2pdf from 'html2pdf.js';
import PqcWormLoggerModule from './PqcWormLoggerModule';
import RiskTelemetryCharts from './RiskTelemetryCharts';
import SupervisoryDossier from './SupervisoryDossier';
import DeepTimeSimulations from './DeepTimeSimulations';
import WormholeQuarantine from './WormholeQuarantine';

interface SystemicRiskDashboardProps {}

export default function SystemicRiskDashboard(props: SystemicRiskDashboardProps) {
  const [activeTab, setActiveTab] = useState<'telemetry' | 'roadmap' | 'governance' | 'workflow' | 'zkp' | 'agi-containment' | 'rag-governance' | 'grc-audit' | 'multi-platform'>('telemetry');
  
  // p(doom) Web Audio Alert
  const [pDoom, setPDoom] = useState(0.00014);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playAlert = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioCtxRef.current;
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(440, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.5);
    
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.1);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1);
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 1);
  };

  useEffect(() => {
    if (pDoom > 0.15) {
      playAlert();
      if (Notification.permission === "granted") {
        new Notification("CRITICAL ALERT: p(doom) Threshold Exceeded", {
          body: `Systemic Risk (p(doom)) reached ${pDoom.toFixed(3)}. Initiate containment.`,
          icon: "/favicon.ico"
        });
      } else if (Notification.permission !== "denied") {
        Notification.requestPermission();
      }
    }
  }, [pDoom]);

  // Web Speech ActionSimulator
  const [simulatorInput, setSimulatorInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        
        recognitionRef.current.onresult = (event: any) => {
          let finalTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            }
          }
          if (finalTranscript) {
            setSimulatorInput(prev => prev + ' ' + finalTranscript);
          }
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
        };
      }
    }
  }, []);

  const toggleListen = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  // Chord Diagram for GIEN control domains
  const chordRef = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (activeTab !== 'telemetry' || !chordRef.current) return;
    
    const data = [
      [11975,  5871, 8916, 2868],
      [ 1951, 10048, 2060, 6171],
      [ 8010, 16145, 8090, 8045],
      [ 1013,   990,  940, 6907]
    ];
    
    const svg = d3.select(chordRef.current);
    svg.selectAll("*").remove();
    const width = 300;
    const height = 300;
    const innerRadius = Math.min(width, height) * 0.5 - 40;
    const outerRadius = innerRadius + 10;
    
    const chord = d3.chord()
      .padAngle(0.05)
      .sortSubgroups(d3.descending)(data);
      
    const color = d3.scaleOrdinal<number, string>()
      .domain(d3.range(4) as any)
      .range(["#6366f1", "#10b981", "#f59e0b", "#ef4444"]);
      
    const g = svg.append("g")
      .attr("transform", `translate(${width / 2},${height / 2})`);
      
    g.datum(chord)
      .append("g")
      .selectAll("g")
      .data(d => d.groups)
      .enter().append("g")
      .append("path")
      .style("fill", d => color(d.index) as string)
      .style("stroke", d => d3.rgb(color(d.index) as string).darker() as any)
      .attr("d", d3.arc().innerRadius(innerRadius).outerRadius(outerRadius) as any);
      
    g.datum(chord)
      .append("g")
      .selectAll("path")
      .data(d => d)
      .enter().append("path")
      .attr("d", d3.ribbon().radius(innerRadius) as any)
      .style("fill", d => color(d.target.index) as string)
      .style("stroke", d => d3.rgb(color(d.target.index) as string).darker() as any)
      .style("opacity", 0.6);
  }, [activeTab]);

  // Web Crypto secure JSON/PDF export
  const exportSecureReport = async () => {
    const reportData = {
      timestamp: new Date().toISOString(),
      pDoom,
      status: "NIST RMF 1.0 ALIGNED",
      oscal_version: "1.1.2",
    };
    
    const encoder = new TextEncoder();
    const data = encoder.encode(JSON.stringify(reportData));
    
    // Generate key pair
    const keyPair = await window.crypto.subtle.generateKey(
      {
        name: "RSASSA-PKCS1-v1_5",
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: "SHA-256"
      },
      true,
      ["sign", "verify"]
    );
    
    // Sign data
    const signature = await window.crypto.subtle.sign(
      "RSASSA-PKCS1-v1_5",
      keyPair.privateKey,
      data
    );
    
    const sigHex = Array.from(new Uint8Array(signature)).map(b => b.toString(16).padStart(2, '0')).join('');
    
    const finalReport = {
      ...reportData,
      signature: sigHex
    };
    
    const blob = new Blob([JSON.stringify(finalReport, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `secure_telemetry_${Date.now()}.json`;
    a.click();
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-100 overflow-hidden font-sans">
      <header className="px-6 py-4 border-b border-zinc-900 bg-zinc-950/50 backdrop-blur-md flex justify-between items-center z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
            <ShieldAlert className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-wide text-white flex items-center gap-2">
              Omni-Sentinel Cognitive Execution Environment
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-mono border border-emerald-500/20">ONLINE</span>
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">Enterprise AI Safety & Systemic-Risk Governance Telemetry</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={exportSecureReport} className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg text-xs font-semibold transition-colors">
            <Download className="w-3.5 h-3.5" />
            Signed JSON Export
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <div className="w-64 border-r border-zinc-900 bg-zinc-950/30 p-4 flex flex-col gap-1 overflow-y-auto shrink-0">
          <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2 px-2">Dashboards</div>
          <button onClick={() => setActiveTab('telemetry')} className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'telemetry' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'text-zinc-400 hover:bg-zinc-900'}`}>Telemetry & Risk Indices</button>
          
                    <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mt-6 mb-2 px-2">Advanced Systems</div>
          <button onClick={() => setActiveTab('rag-governance')} className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'rag-governance' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'text-zinc-400 hover:bg-zinc-900'}`}>High-Assurance RAG</button>
          <button onClick={() => setActiveTab('grc-audit')} className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'grc-audit' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'text-zinc-400 hover:bg-zinc-900'}`}>Automated GRC Scanning</button>
          <button onClick={() => setActiveTab('multi-platform')} className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'multi-platform' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'text-zinc-400 hover:bg-zinc-900'}`}>Multi-Platform Architecture</button>
          <button onClick={() => setActiveTab('dossier' as any)} className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === ('dossier' as any) ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'text-zinc-400 hover:bg-zinc-900'}`}>Regulator Dossier</button>

<div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mt-6 mb-2 px-2">Roadmaps & Documents</div>
          <button onClick={() => setActiveTab('roadmap')} className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'roadmap' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'text-zinc-400 hover:bg-zinc-900'}`}>AI Safety Roadmap</button>
          <button onClick={() => setActiveTab('governance')} className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'governance' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'text-zinc-400 hover:bg-zinc-900'}`}>Global AI Governance</button>
          <button onClick={() => setActiveTab('workflow')} className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'workflow' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'text-zinc-400 hover:bg-zinc-900'}`}>AI Workflow Engines</button>
          <button onClick={() => setActiveTab('zkp')} className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'zkp' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'text-zinc-400 hover:bg-zinc-900'}`}>ZKP & WORM Audit Trail</button>
          <button onClick={() => setActiveTab('agi-containment')} className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'agi-containment' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'text-zinc-400 hover:bg-zinc-900'}`}>AGI/ASI Containment</button>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto p-6 scroll-smooth">
          {activeTab === ('dossier' as any) && <SupervisoryDossier />}
          {activeTab === 'telemetry' && (
            <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
                  <div className="text-zinc-400 text-xs font-bold uppercase tracking-wider mb-1">NIST AI RMF 1.0</div>
                  <div className="text-2xl font-black text-emerald-400 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5" /> ALIGNED
                  </div>
                  <div className="text-[10px] text-zinc-500 mt-2 font-mono">Scanner: v1.4.2 • Scanned 2m ago</div>
                </div>
                <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
                  <div className="text-zinc-400 text-xs font-bold uppercase tracking-wider mb-1">OSCAL 1.1.2 Status</div>
                  <div className="text-2xl font-black text-emerald-400 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5" /> TRACKING
                  </div>
                  <div className="text-[10px] text-zinc-500 mt-2 font-mono">Controls: 142/142 Mapped</div>
                </div>
                <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 relative overflow-hidden group">
                  <div className="text-zinc-400 text-xs font-bold uppercase tracking-wider mb-1">Systemic p(doom)</div>
                  <div className="text-2xl font-black text-rose-400 flex items-center gap-2">
                    <Activity className="w-5 h-5 animate-pulse" /> {(pDoom * 100).toFixed(2)}%
                  </div>
                  <input 
                    type="range" 
                    min="0" max="0.2" step="0.01" 
                    value={pDoom} 
                    onChange={e => setPDoom(parseFloat(e.target.value))}
                    className="w-full mt-3 opacity-20 group-hover:opacity-100 transition-opacity accent-rose-500"
                  />
                  <div className="text-[10px] text-zinc-500 mt-1 font-mono">Drag to simulate spikes (threshold: 15%)</div>
                </div>
              </div>
              <div className="mt-8">
                <RiskTelemetryCharts />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-zinc-900/30 border border-zinc-800 rounded-xl p-5">
                  <h3 className="text-sm font-bold text-zinc-200 mb-4 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-indigo-400" />
                    GIEN Control Domains (D3 Chord Diagram)
                  </h3>
                  <div className="flex items-center justify-center h-[300px]">
                    <svg ref={chordRef} width="300" height="300"></svg>
                  </div>
                  <p className="text-[10px] text-zinc-500 text-center mt-2">Visualizing cross-domain flow between systemic nodes.</p>
                </div>

                <div className="bg-zinc-900/30 border border-zinc-800 rounded-xl p-5 flex flex-col">
                  <h3 className="text-sm font-bold text-zinc-200 mb-4 flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-indigo-400" />
                    ActionSimulator (Web Speech API)
                  </h3>
                  <div className="flex-1 bg-zinc-950 border border-zinc-900 rounded-lg p-3 font-mono text-xs text-zinc-300 overflow-y-auto mb-4 min-h-[150px]">
                    {simulatorInput || <span className="text-zinc-600">Waiting for voice input... Press the mic button and speak to log simulation intents.</span>}
                  </div>
                  <button 
                    onClick={toggleListen}
                    className={`w-full py-2.5 rounded-lg flex items-center justify-center gap-2 text-xs font-bold transition-colors ${
                      isListening ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                    }`}
                  >
                    <Mic className={`w-4 h-4 ${isListening ? 'animate-pulse' : ''}`} />
                    {isListening ? 'Listening... (Click to Stop)' : 'Start Voice Input'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'roadmap' && (
            <div className="max-w-4xl prose prose-invert prose-indigo">
              <h2>Formal Technical & Governance Roadmap for AI Safety</h2>
              <p>Comprehensive roadmap covering value alignment, robustness, interpretability, adversarial attacks, and existential risk mitigation.</p>
              <h3>1. Value Alignment</h3>
              <ul>
                <li><strong>Current Status:</strong> RLHF is standard, but struggles with out-of-distribution generalization.</li>
                <li><strong>Challenges:</strong> Reward hacking, ontological shifts, deceptive alignment.</li>
                <li><strong>Future Directions:</strong> Constitutional AI, Iterated Amplification, Inverse Reinforcement Learning (IRL), and mechanistic alignment bounds.</li>
              </ul>
              <h3>2. Robustness & Adversarial Attacks</h3>
              <ul>
                <li><strong>Current Status:</strong> LLMs are susceptible to prompt injections and jailbreaks.</li>
                <li><strong>Challenges:</strong> Unbounded input space, optimization limits of gradient descent in discrete token spaces.</li>
                <li><strong>Future Directions:</strong> Certified robustness training, adversarial lipshitz regularization, continuous anomaly detection.</li>
              </ul>
              <h3>3. Interpretability</h3>
              <ul>
                <li><strong>Current Status:</strong> Sparse Autoencoders (SAEs) finding monosemantic features.</li>
                <li><strong>Challenges:</strong> Superposition, scale of models (trillions of parameters).</li>
                <li><strong>Future Directions:</strong> Automated interpretability via weaker models, causal scrubbing, circuit discovery.</li>
              </ul>
            </div>
          )}

          {activeTab === 'governance' && (
            <div className="max-w-4xl prose prose-invert prose-indigo">
              <h2>Global AI Governance Frameworks</h2>
              <p>Analysis of international cooperation mechanisms accounting for geopolitical dynamics.</p>
              <h3>UN & OECD Alignment</h3>
              <p>Establishing global compute thresholds and export controls via multi-lateral treaties. Implementing non-proliferation pacts for AGI-capable data centers.</p>
              <h3>Monitoring & Compliance</h3>
              <ul>
                <li><strong>OSCAL & NIST AI RMF:</strong> Standardized machine-readable formats for automated compliance auditing.</li>
                <li><strong>Dispute Resolution:</strong> International arbitration panels backed by cryptographic audit trails of model weights and training datasets.</li>
              </ul>
              <h3>Geopolitical Dynamics</h3>
              <p>Balancing open-source acceleration against state-actor monopolization. Proposals include global CERN-like institutions for aligned AGI research.</p>
            </div>
          )}

          {activeTab === 'workflow' && (
            <div className="max-w-4xl prose prose-invert prose-indigo">
              <h2>AI-Driven Workflow Recommendation Engines</h2>
              <p>Design and implementation of intelligent orchestration engines.</p>
              <ul>
                <li><strong>Onboarding & User Profiling:</strong> Automated skill gap analysis and dynamic persona generation.</li>
                <li><strong>Gamification & Feedback:</strong> Elo-rating systems for task completion, milestone badges, and real-time RLHF based on user acceptance rates.</li>
                <li><strong>Integrations:</strong>
                  <ul>
                    <li><strong>Asana/Trello:</strong> Bi-directional sync of subtasks via webhooks.</li>
                    <li><strong>Slack/Teams:</strong> Ephemeral interactive message blocks for fast approvals.</li>
                    <li><strong>Google Calendar/Outlook:</strong> Predictive scheduling using AI constraint solvers to minimize context-switching.</li>
                  </ul>
                </li>
              </ul>
            </div>
          )}

          {activeTab === 'zkp' && (
            <div className="max-w-5xl mx-auto space-y-6">
              <PqcWormLoggerModule />
            </div>
          )}

                    {activeTab === 'agi-containment' && (
            <div className="max-w-5xl mx-auto space-y-8">
              <WormholeQuarantine />
              <DeepTimeSimulations />
            </div>
          )}


          {activeTab === 'rag-governance' && (
            <div className="max-w-4xl prose prose-invert prose-indigo">
              <h2>High-Assurance RAG Governance & Systems</h2>
              <p>Roadmap for implementing robust, verifiable Retrieval-Augmented Generation.</p>
              <h3>Knowledge Base Integrity</h3>
              <ul>
                <li><strong>Source Provenance:</strong> Cryptographically signing embeddings and source documents to ensure chain-of-custody.</li>
                <li><strong>Access Control:</strong> Implementing ABAC (Attribute-Based Access Control) at the vector database level to prevent data leakage across authorization boundaries.</li>
              </ul>
              <h3>Generation Governance</h3>
              <ul>
                <li><strong>Citation Verifiability:</strong> Mandatory grounding checks using a secondary "judge" model to prevent hallucinations.</li>
                <li><strong>Semantic Firewalls:</strong> Pre-retrieval query filtering and post-generation output sanitization against PII and toxic content.</li>
              </ul>
            </div>
          )}

          {activeTab === 'grc-audit' && (
            <div className="max-w-4xl prose prose-invert prose-indigo">
              <h2>Automated GRC Audit Scanning</h2>
              <p>Framework for continuous, machine-readable Governance, Risk, and Compliance.</p>
              <h3>NIST AI RMF & ISO 42001 Alignment</h3>
              <ul>
                <li><strong>Continuous Scanning:</strong> Telemetry sidecars deployed via Kubernetes DaemonSets to monitor model drift and map to specific NIST/ISO controls.</li>
                <li><strong>OSCAL Integration:</strong> Generating daily Open Security Controls Assessment Language (OSCAL) artifacts for automated auditor consumption.</li>
                <li><strong>EU AI Act Alignment:</strong> High-risk system conformity assessments tracking, human-in-the-loop (HITL) logging, and bias monitoring dashboards.</li>
              </ul>
            </div>
          )}

          {activeTab === 'multi-platform' && (
            <div className="max-w-4xl prose prose-invert prose-indigo">
              <h2>Multi-Platform Architecture: Kotlin Compose & React</h2>
              <p>Systemic Risk telemetry dashboards across Web and Mobile.</p>
              <h3>Kotlin Compose (Android/Desktop)</h3>
              <ul>
                <li><strong>Native Performance:</strong> Utilizing Compose for high-frequency telemetry rendering and native push notifications.</li>
                <li><strong>Shared Logic:</strong> Kotlin Multiplatform (KMP) for shared cryptographic verification and WORM audit validation logic between Android and iOS.</li>
              </ul>
              <h3>React/TypeScript (Web)</h3>
              <ul>
                <li><strong>Secure Visualizations:</strong> D3.js and Recharts for interactive G-SRI and C-SRI indices.</li>
                <li><strong>Web APIs:</strong> Leveraging Web Crypto for secure JSON/PDF signing, Web Audio for p(doom) alerts, and Web Speech for the ActionSimulator.</li>
              </ul>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
