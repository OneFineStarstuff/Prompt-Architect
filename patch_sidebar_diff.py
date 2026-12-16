import re
with open("src/App.tsx", "r") as f:
    content = f.read()

find_diff = """                             // Simple diff display
                             return (
                               <div className="space-y-4">
                                 <div>
                                   <div className="text-[10px] font-bold text-red-600 uppercase mb-1 bg-red-50 px-2 py-1 rounded">Older Version ({auditVer.description})</div>
                                   <div className="p-3 bg-red-50/30 border border-red-100 rounded text-red-900">{auditVer.content}</div>
                                 </div>
                                 <div>
                                   <div className="text-[10px] font-bold text-emerald-600 uppercase mb-1 bg-emerald-50 px-2 py-1 rounded">Current Version</div>
                                   <div className="p-3 bg-emerald-50/30 border border-emerald-100 rounded text-emerald-900">{currVer.content}</div>
                                 </div>
                               </div>
                             );"""

repl_diff = """                             // Simple diff display
                             return (
                               <div className="space-y-4">
                                 <div>
                                   <div className="text-[10px] font-bold text-red-600 uppercase mb-1 bg-red-50 px-2 py-1 rounded">Older Version ({auditVer.description})</div>
                                   <div className="p-3 bg-red-50/30 border border-red-100 rounded text-red-900 overflow-x-auto whitespace-pre-wrap">{auditVer.content}</div>
                                 </div>
                                 <div>
                                   <div className="text-[10px] font-bold text-emerald-600 uppercase mb-1 bg-emerald-50 px-2 py-1 rounded">Current Version</div>
                                   <div className="p-3 bg-emerald-50/30 border border-emerald-100 rounded text-emerald-900 overflow-x-auto whitespace-pre-wrap">{currVer.content}</div>
                                 </div>
                               </div>
                             );"""

content = content.replace(find_diff, repl_diff)
with open("src/App.tsx", "w") as f:
    f.write(content)
