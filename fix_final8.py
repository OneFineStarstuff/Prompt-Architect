import re

with open("src/App.tsx", "r") as f:
    content = f.read()

pattern = r'(\{\s*handlebarsError && \(\s*<div className="mt-2 text-sm text-red-600 bg-red-50 p-2 rounded border border-red-100 flex items-start gap-2">\s*<AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />\s*<span>\s*<strong>Syntax Error:</strong> \{handlebarsError\}\s*</span>\s*</div>\s*\)\}\s*</div>\s*</section>\s*</div>\s*</div>\s*</div>\s*</>\s*\) : \(\s*<div className="flex-1 flex items-center justify-center bg-zinc-50">)'

restore = r"""{handlebarsError && (
                          <div className="mt-2 text-sm text-red-600 bg-red-50 p-2 rounded border border-red-100 flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <span>
                              <strong>Syntax Error:</strong> {handlebarsError}
                            </span>
                          </div>
                        )}
                      </>
                    )}
                  </section>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-zinc-50">"""

if re.search(pattern, content):
    content = re.sub(pattern, restore, content)
    with open("src/App.tsx", "w") as f:
        f.write(content)
    print("SUCCESS")
else:
    print("COULD NOT FIND TARGET")
