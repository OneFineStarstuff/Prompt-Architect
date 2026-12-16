import re

with open('src/components/ui/ABTestingBench.tsx', 'r') as f:
    content = f.read()

# Add states for parameters
if 'const [temperatureA' not in content:
    state_block = """  const [temperatureA, setTemperatureA] = useState(0.7);
  const [temperatureB, setTemperatureB] = useState(0.7);
  const [topPA, setTopPA] = useState(0.9);
  const [topPB, setTopPB] = useState(0.9);"""
    
    content = content.replace(
        "const [loading, setLoading] = useState(false);",
        "const [loading, setLoading] = useState(false);\n" + state_block
    )

# Add Sliders to Panel A
panel_a_find = """          <div className="flex justify-end">
            <TokenEstimator text={promptA} />
          </div>"""

panel_a_replace = """          <div className="flex justify-between items-center bg-slate-900 border border-slate-800 rounded p-3">
            <div className="flex gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Temp ({temperatureA})</label>
                <input type="range" min="0" max="2" step="0.1" value={temperatureA} onChange={e => setTemperatureA(parseFloat(e.target.value))} className="w-24 accent-cyan-500" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Top P ({topPA})</label>
                <input type="range" min="0" max="1" step="0.05" value={topPA} onChange={e => setTopPA(parseFloat(e.target.value))} className="w-24 accent-cyan-500" />
              </div>
            </div>
            <TokenEstimator text={promptA} />
          </div>"""

content = content.replace(panel_a_find, panel_a_replace)

# Add Sliders to Panel B
panel_b_find = """          <div className="flex justify-end">
            <TokenEstimator text={promptB} />
          </div>"""

panel_b_replace = """          <div className="flex justify-between items-center bg-slate-900 border border-slate-800 rounded p-3">
            <div className="flex gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Temp ({temperatureB})</label>
                <input type="range" min="0" max="2" step="0.1" value={temperatureB} onChange={e => setTemperatureB(parseFloat(e.target.value))} className="w-24 accent-fuchsia-500" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Top P ({topPB})</label>
                <input type="range" min="0" max="1" step="0.05" value={topPB} onChange={e => setTopPB(parseFloat(e.target.value))} className="w-24 accent-fuchsia-500" />
              </div>
            </div>
            <TokenEstimator text={promptB} />
          </div>"""

content = content.replace(panel_b_find, panel_b_replace)

with open('src/components/ui/ABTestingBench.tsx', 'w') as f:
    f.write(content)
