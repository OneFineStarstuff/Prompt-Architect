import re

with open("src/App.tsx", "r") as f:
    content = f.read()

find_old_linter = """                        {/* Linter Console */}
                        {linterDiagnostics.length > 0 && (
                          <div className="mt-4 border border-zinc-200 rounded-lg overflow-hidden bg-white shadow-sm">
                            <div className="bg-zinc-50 border-b border-zinc-200 px-3 py-2 flex items-center justify-between">
                              <h4 className="text-xs font-bold text-zinc-700 flex items-center gap-2">
                                <AlertTriangle className="w-4 h-4 text-amber-500" />
                                Prompt Linter Diagnostics
                                <span className="bg-zinc-200 text-zinc-800 px-1.5 py-0.5 rounded-full text-[9px]">{linterDiagnostics.length}</span>
                              </h4>
                            </div>
                            <div className="divide-y divide-zinc-100 max-h-48 overflow-y-auto">
                              {linterDiagnostics.map((diag, i) => (
                                <div key={i} className={`p-3 text-xs flex items-start gap-2 ${diag.type === 'error' ? 'bg-red-50/30' : 'hover:bg-zinc-50'}`}>
                                  {diag.type === 'error' ? (
                                    <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                                  ) : (
                                    <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                                  )}
                                  <div className="flex-1 space-y-1">
                                    <p className={`font-semibold ${diag.type === 'error' ? 'text-red-700' : 'text-amber-700'}`}>{diag.message}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}"""

content = content.replace(find_old_linter, "")

with open("src/App.tsx", "w") as f:
    f.write(content)
