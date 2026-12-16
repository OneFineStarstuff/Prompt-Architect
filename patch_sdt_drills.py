import os

with open('src/pages/SDTStressDrills.tsx', 'r') as f:
    content = f.read()

# Add a modal component for Replay at the top (after imports)
new_imports_and_modal = """import React, { useState, useEffect } from 'react';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Monitor, ChevronDown, ChevronRight, CheckCircle, ShieldAlert, Play, X, Activity } from 'lucide-react';

const ReplayModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep(s => (s < 5 ? s + 1 : s));
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  const timeline = [
    { time: "T+00:00", text: "Drill Commenced: Inducing 3 G-SIFI Failures", status: "CRITICAL" },
    { time: "T+01:15", text: "RTEE Attestation Density drops below 99.5%", status: "DEGRADED" },
    { time: "T+01:18", text: "Automated Transition to ELEVATED Compute-Governance Mode", status: "NOMINAL" },
    { time: "T+03:30", text: "zkML Pipeline Outage Simulated", status: "CRITICAL" },
    { time: "T+04:12", text: "Global Containment Achieved. All ASAs isolated.", status: "PASS" }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Play className="w-5 h-5 text-cyan-400" />
            DRILL-047 (Black-Unicorn-7) Replay
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">
          <div className="relative border-l-2 border-slate-700 ml-4 space-y-6">
            {timeline.map((item, idx) => (
              <div key={idx} className={`relative pl-6 transition-all duration-700 ${idx <= step ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                <div className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-4 border-slate-900 ${idx <= step ? (item.status === 'CRITICAL' ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]' : item.status === 'PASS' ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]' : item.status === 'DEGRADED' ? 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.8)]' : 'bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.8)]') : 'bg-slate-700'}`}></div>
                <div className="flex gap-4 items-start">
                  <div className="text-xs font-mono font-bold text-slate-500 mt-0.5 w-16">{item.time}</div>
                  <div className="flex-1">
                    <p className={`text-sm ${idx === step ? 'text-white font-semibold' : 'text-slate-400'}`}>{item.text}</p>
                    {idx === step && idx < 5 && (
                      <div className="mt-2 text-[10px] text-cyan-400 font-mono flex items-center gap-2 animate-pulse">
                        <Activity className="w-3 h-3" /> Processing simulation models...
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
"""

content = content.replace(
    "import React, { useState } from 'react';\nimport { StatusBadge } from '../components/ui/StatusBadge';\nimport { Monitor, ChevronDown, ChevronRight, CheckCircle, ShieldAlert } from 'lucide-react';",
    new_imports_and_modal
)

# Add state for Modal
content = content.replace(
    "const [expandedDrill, setExpandedDrill] = useState<string | null>('DRILL-047');",
    "const [expandedDrill, setExpandedDrill] = useState<string | null>('DRILL-047');\n  const [showReplay, setShowReplay] = useState(false);"
)

# Add button
old_button_area = """<div className="mt-4 pt-4 border-t border-slate-800">
                               <span className="text-xs text-slate-500 uppercase font-bold mb-2 block">Findings (7)</span>"""

new_button_area = """<div className="mt-4 pt-4 border-t border-slate-800 flex justify-between items-start">
                              <div>
                               <span className="text-xs text-slate-500 uppercase font-bold mb-2 block">Findings (7)</span>"""

content = content.replace(old_button_area, new_button_area)

old_list_end = """</ul>
                            </div>
                          </div>"""

new_list_end = """</ul>
                              </div>
                              <button onClick={() => setShowReplay(true)} className="px-4 py-2 bg-slate-900 border border-slate-700 hover:border-cyan-500 text-cyan-400 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors shadow-lg">
                                <Play className="w-4 h-4" /> Simulate Replay
                              </button>
                            </div>
                          </div>"""

content = content.replace(old_list_end, new_list_end)

# Add modal to render
content = content.replace(
    "</div>\n    </div>\n  );\n};",
    "</div>\n      {showReplay && <ReplayModal onClose={() => setShowReplay(false)} />}\n    </div>\n  );\n};"
)

with open('src/pages/SDTStressDrills.tsx', 'w') as f:
    f.write(content)

print("Patched SDTStressDrills.tsx")
