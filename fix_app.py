import re

with open("src/App.tsx", "r") as f:
    content = f.read()

# Find "💡 Best Matches:" line
idx = content.find("💡 Best Matches:")
if idx != -1:
    end_idx = content.find("</span>", idx)
    if end_idx != -1:
        tail = content[:end_idx + 7] + """
                                      {suggs.map((s, i) => (
                                        <button
                                          key={i}
                                          onClick={() => {
                                            setTemplates((prev) =>
                                              prev.map((pt) => {
                                                if (pt.id !== t.id) return pt;
                                                return {
                                                  ...pt,
                                                  variableLinks: {
                                                    ...(pt.variableLinks || {}),
                                                    [v]: `TEMPLATE_LINK:${s.tid}:${s.var}`,
                                                  },
                                                };
                                              })
                                            );
                                          }}
                                          className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded transition-colors"
                                        >
                                          {templates.find(x => x.id === s.tid)?.name}.{s.var}
                                        </button>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
"""
        with open("src/App.tsx", "w") as f:
            f.write(tail)
            print("Fixed App.tsx")
else:
    print("Not found")
