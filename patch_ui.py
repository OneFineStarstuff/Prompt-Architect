import re

with open("src/components/PromptLibrary.tsx", "r") as f:
    content = f.read()

# Add states
state_search = "  const [editorDescription, setEditorDescription] = useState('');"
state_replace = """  const [editorDescription, setEditorDescription] = useState('');
  const [editorUserNotes, setEditorUserNotes] = useState('');
  const [editorAssociatedAITask, setEditorAssociatedAITask] = useState('');"""
content = content.replace(state_search, state_replace)

# Open Create
create_search = "    setEditorDescription('');"
create_replace = """    setEditorDescription('');
    setEditorUserNotes('');
    setEditorAssociatedAITask('');"""
content = content.replace(create_search, create_replace)

# Open Edit
edit_search = "    setEditorDescription(prompt.description);"
edit_replace = """    setEditorDescription(prompt.description);
    setEditorUserNotes(prompt.userNotes || '');
    setEditorAssociatedAITask(prompt.associatedAITask || '');"""
content = content.replace(edit_search, edit_replace)

# Save logic
save_search = """      const newPrompt: StructuredPromptItem = {
        id: `prompt-${Date.now()}`,
        title: editorTitle,
        description: editorDescription,
        functionCategory: editorCategory,
        keywords: editorKeywords.split(',').map(k => k.trim()).filter(Boolean),
        tags: editorTags.split(',').map(t => t.trim()).filter(Boolean),
        content: editorContent,"""
save_replace = """      const newPrompt: StructuredPromptItem = {
        id: `prompt-${Date.now()}`,
        title: editorTitle,
        description: editorDescription,
        userNotes: editorUserNotes,
        associatedAITask: editorAssociatedAITask,
        functionCategory: editorCategory,
        keywords: editorKeywords.split(',').map(k => k.trim()).filter(Boolean),
        tags: editorTags.split(',').map(t => t.trim()).filter(Boolean),
        content: editorContent,"""
content = content.replace(save_search, save_replace)

save_edit_search = """              title: editorTitle,
              description: editorDescription,
              functionCategory: editorCategory,
              keywords: editorKeywords.split(',').map(k => k.trim()).filter(Boolean),
              tags: editorTags.split(',').map(t => t.trim()).filter(Boolean),
              content: editorContent,"""
save_edit_replace = """              title: editorTitle,
              description: editorDescription,
              userNotes: editorUserNotes,
              associatedAITask: editorAssociatedAITask,
              functionCategory: editorCategory,
              keywords: editorKeywords.split(',').map(k => k.trim()).filter(Boolean),
              tags: editorTags.split(',').map(t => t.trim()).filter(Boolean),
              content: editorContent,"""
content = content.replace(save_edit_search, save_edit_replace)


# UI Rendering
ui_search = """                <div>
                  <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">Description</label>
                  <textarea
                    value={editorDescription}
                    onChange={e => setEditorDescription(e.target.value)}
                    rows={2}
                    className="w-full p-2.5 border border-zinc-300 rounded-lg text-xs font-medium outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                    placeholder="Briefly describe what this prompt does..."
                  />
                </div>"""

ui_replace = """                <div>
                  <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">Description</label>
                  <textarea
                    value={editorDescription}
                    onChange={e => setEditorDescription(e.target.value)}
                    rows={2}
                    className="w-full p-2.5 border border-zinc-300 rounded-lg text-xs font-medium outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                    placeholder="Briefly describe what this prompt does..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">Associated AI Task</label>
                    <input
                      type="text"
                      value={editorAssociatedAITask}
                      onChange={e => setEditorAssociatedAITask(e.target.value)}
                      placeholder="e.g. Code Generation, Data Analysis"
                      className="w-full p-2.5 border border-zinc-300 rounded-lg text-xs font-medium outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">User Notes</label>
                    <input
                      type="text"
                      value={editorUserNotes}
                      onChange={e => setEditorUserNotes(e.target.value)}
                      placeholder="Add personal notes or usage tips..."
                      className="w-full p-2.5 border border-zinc-300 rounded-lg text-xs font-medium outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>"""
content = content.replace(ui_search, ui_replace)

with open("src/components/PromptLibrary.tsx", "w") as f:
    f.write(content)
