import re
with open('src/App.tsx', 'r') as f:
    content = f.read()

pattern = r'(\{"\{\{"\}\{highlightMatch\(v\.name, variableSearchQuery\)\}\{"\}\}"\}\s*</code>)'

replacement = r'''\1
                                    <div className="flex items-end h-3 w-12 ml-1 opacity-70" title="7-Day Usage Trend">
                                      <svg className="w-full h-full overflow-visible" viewBox="0 0 100 30" style={{ pointerEvents: "none" }}>
                                        {(() => {
                                          const data30 = getVariableTrend30Days(v.name, generationHistory);
                                          const data = data30.slice(-7);
                                          const maxVal = Math.max(...data, 1);
                                          const points = data.map((val, idx) => {
                                            const x = (idx / (data.length - 1)) * 100;
                                            const y = 30 - (val / maxVal) * 24 - 3;
                                            return `${x},${y}`;
                                          }).join(' ');
                                          return (
                                            <polyline fill="none" stroke="#8b5cf6" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" points={points} />
                                          );
                                        })()}
                                      </svg>
                                    </div>'''

new_content = re.sub(pattern, replacement, content)
with open('src/App.tsx', 'w') as f:
    f.write(new_content)
print("Regex replacement done.")
