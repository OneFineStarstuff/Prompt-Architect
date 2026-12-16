import re

with open("src/App.tsx", "r") as f:
    content = f.read()

pattern = r'(\{\s*handlebarsError && \(\s*<div className="mt-2 text-sm text-red-600 bg-red-50 p-2 rounded border border-red-100 flex items-start gap-2">\s*<AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />\s*<span>\s*<strong>Syntax Error:</strong> \{handlebarsError\}\s*</span>\s*</div>\s*\)\}\s*</div>\s*</div>\s*</section>\s*</>\s*\);\s*\}\)\(\)\}\s*</div>\s*\)\}\s*\{showAnalysisModal && \()'

restore = r"""{handlebarsError && (
                          <div className="mt-2 text-sm text-red-600 bg-red-50 p-2 rounded border border-red-100 flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <span>
                              <strong>Syntax Error:</strong> {handlebarsError}
                            </span>
                          </div>
                        )}
                      </div>
                  </section>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-zinc-50">
             <div className="text-zinc-500 font-medium flex flex-col items-center gap-2">
               <Workflow className="w-8 h-8 text-zinc-300" />
               Select a prompt template to start building
             </div>
          </div>
        )}
      </div>

      {showAnalysisModal && ("""

if re.search(pattern, content):
    content = re.sub(pattern, restore, content)
    with open("src/App.tsx", "w") as f:
        f.write(content)
    print("SUCCESS")
else:
    print("COULD NOT FIND TARGET")
