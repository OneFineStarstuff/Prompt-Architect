import os

with open('src/components/layout/TopBar.tsx', 'r') as f:
    content = f.read()

if 'BellRing' not in content:
    content = content.replace("import { ShieldAlert, Clock } from 'lucide-react';", "import { ShieldAlert, Clock, BellRing, Settings } from 'lucide-react';")
    
    # Add a notifications icon to the top bar
    old_div = """<div className="flex items-center gap-6">"""
    new_div = """<div className="flex items-center gap-6">
        <div className="flex items-center gap-3 border-r border-slate-700 pr-4">
          <button className="relative text-slate-400 hover:text-cyan-400 transition-colors" title="Push Notifications (Web API Active)">
            <BellRing className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-amber-400 rounded-full animate-ping"></span>
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-amber-500 rounded-full border border-slate-900"></span>
          </button>
          <button className="text-slate-400 hover:text-cyan-400 transition-colors" title="Web Crypto / Auth Settings">
            <Settings className="w-4 h-4" />
          </button>
        </div>"""
    
    content = content.replace(old_div, new_div)
    
    with open('src/components/layout/TopBar.tsx', 'w') as f:
        f.write(content)
    print("Successfully added notification bell to TopBar.")
