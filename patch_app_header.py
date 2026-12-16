import re

with open("src/App.tsx", "r") as f:
    content = f.read()

find = """        )}

        {currentView === "prompt-library" ? ("""

repl = """        )}
        
        {/* Top App Header with Global Search */}
        <header className="h-14 border-b border-zinc-200 bg-white px-6 flex items-center justify-between shrink-0">
          <div className="flex-1 max-w-xl">
            <div 
              className="relative group cursor-text"
              onClick={() => setIsGlobalSearchOpen(true)}
            >
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-zinc-400 group-hover:text-indigo-500 transition-colors" />
              </div>
              <div className="block w-full pl-10 pr-3 py-2 border border-zinc-200 rounded-lg leading-5 bg-zinc-50 text-zinc-500 text-sm font-medium hover:bg-white hover:border-indigo-300 transition-colors">
                Search templates, variables, and contents...
              </div>
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <kbd className="hidden sm:inline-block border border-zinc-200 rounded px-2 py-0.5 text-[10px] font-sans font-bold text-zinc-400">Ctrl K</kbd>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Can add other header actions here */}
          </div>
        </header>

        {currentView === "prompt-library" ? ("""

content = content.replace(find, repl)
with open("src/App.tsx", "w") as f:
    f.write(content)
