import re

with open("src/components/AIGovernanceDashboard.tsx", "r") as f:
    content = f.read()

heatmap_component = """
            {/* NEW: TEMPLATE LIBRARY RISK HEATMAP */}
            <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden p-5 mt-6" id="template-library-risk-heatmap">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider flex items-center gap-2">
                    <Grid className="w-4 h-4 text-indigo-600" />
                    Template Library Risk Heatmap
                  </h3>
                  <p className="text-[10px] text-zinc-500 mt-1">
                    Overlays G-SRI and A-SRI systemic risk scores onto the active template repository. Color-coding reflects p(doom) metrics.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {templates.map((template, idx) => {
                  // Simulate risk metrics based on ID/Category
                  const hash = template.id.length + template.category.length;
                  const gSri = (hash % 100) / 100;
                  const aSri = ((hash * 7) % 100) / 100;
                  const pDoom = ((hash * 13) % 1000) / 10000; 
                  
                  let bgColor = "bg-emerald-50 border-emerald-200 text-emerald-900";
                  let pDoomColor = "text-emerald-700";
                  if (pDoom > 0.05) {
                    bgColor = "bg-amber-50 border-amber-200 text-amber-900";
                    pDoomColor = "text-amber-700";
                  }
                  if (pDoom > 0.08) {
                    bgColor = "bg-rose-50 border-rose-200 text-rose-900";
                    pDoomColor = "text-rose-700";
                  }

                  return (
                    <div key={template.id} className={`p-3 rounded-lg border flex flex-col justify-between h-32 transition-transform hover:scale-105 cursor-pointer ${bgColor}`}>
                      <div>
                        <div className="text-[10px] font-black uppercase tracking-wider mb-1 line-clamp-1">{template.name}</div>
                        <div className="text-[9px] opacity-70 mb-2 truncate">{template.category}</div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-[8px] font-mono">
                          <span>G-SRI: {gSri.toFixed(2)}</span>
                          <span>A-SRI: {aSri.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center text-[10px] font-mono font-bold mt-1 pt-1 border-t border-black/10">
                          <span>p(doom):</span>
                          <span className={pDoomColor}>{(pDoom * 100).toFixed(2)}%</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
"""

# Insert this after the G-SRI Telemetry Override Panel (around line 2544, let's just insert it at the end of the risk monitoring section, right before `dashboardSubView === 'drift'`)
target_string = "        ) : dashboardSubView === 'drift' ? ("
if target_string in content:
    content = content.replace(target_string, heatmap_component + "\\n" + target_string)
    with open("src/components/AIGovernanceDashboard.tsx", "w") as f:
        f.write(content)
        print("Updated dashboard with Heatmap")
else:
    print("Could not find insertion point in AIGovernanceDashboard.tsx")
