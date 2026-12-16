import re

with open("src/App.tsx", "r") as f:
    content = f.read()

# Replace the restore button in the sidebar with the handleRevertToVersion
old_button = """                                 onClick={() => {
                                   if (window.confirm("Restore this version? This will set it as the current active version.")) {
                                      updateSelectedTemplate(t => ({ ...t, currentVersionId: version.id }));
                                   }
                                 }}
                                 className="flex-1 text-[10px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 py-1.5 rounded transition-colors text-center"
                               >
                                 Restore"""

new_button = """                                 onClick={() => {
                                   if (window.confirm("Restore this version? This will set it as the current active version.")) {
                                      handleRevertToVersion(version.id);
                                   }
                                 }}
                                 className="flex-1 text-[10px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 py-1.5 rounded transition-colors text-center"
                               >
                                 Restore"""

content = content.replace(old_button, new_button)

# Let's also add a delete button next to Compare and Restore
old_compare = """                               <SplitSquareHorizontal className="w-3 h-3" />
                               Compare
                             </button>"""

new_compare = """                               <SplitSquareHorizontal className="w-3 h-3" />
                               Compare
                             </button>
                             {selectedTemplate.versions.length > 1 && (
                               <button
                                 onClick={(e) => handleDeleteVersion(version.id, e)}
                                 className="px-2 text-[10px] font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 py-1.5 rounded transition-colors flex items-center justify-center gap-1"
                                 title="Delete Version"
                               >
                                 <Trash2 className="w-3 h-3" />
                               </button>
                             )}"""
                             
content = content.replace(old_compare, new_compare)

with open("src/App.tsx", "w") as f:
    f.write(content)
