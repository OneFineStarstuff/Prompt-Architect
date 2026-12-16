import React, { useState } from 'react';
import { Persona } from '../types';
import { Users, Search, Copy, Check, Info, Plus, Edit, Trash2 } from 'lucide-react';
import { generateId } from '../utils';

interface PersonaLibraryProps {
  personas: Persona[];
  setPersonas: (updater: Persona[] | ((prev: Persona[]) => Persona[])) => void;
}

export default function PersonaLibrary({ personas, setPersonas }: PersonaLibraryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  const [isEditing, setIsEditing] = useState(false);
  const [editingPersona, setEditingPersona] = useState<Partial<Persona> | null>(null);

  const filteredPersonas = personas.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.tags && p.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())))
  );

  const handleCopyPrompt = (prompt: string, id: string) => {
    navigator.clipboard.writeText(prompt);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSavePersona = () => {
    if (!editingPersona?.name || !editingPersona?.description || !editingPersona?.tone) {
      alert("Name, Description, and Tone are required.");
      return;
    }
    
    setPersonas(prev => {
      if (editingPersona.id) {
        return prev.map(p => p.id === editingPersona.id ? (editingPersona as Persona) : p);
      } else {
        return [...prev, { ...editingPersona, id: generateId() } as Persona];
      }
    });
    setIsEditing(false);
    setEditingPersona(null);
  };

  const handleDeletePersona = (id: string) => {
    if (confirm("Are you sure you want to delete this persona?")) {
      setPersonas(prev => prev.filter(p => p.id !== id));
    }
  };

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="p-6 border-b border-zinc-100 flex items-center justify-between shrink-0">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-500" />
            AI Personas Library
          </h2>
          <p className="text-sm text-zinc-500 mt-1">
            Browse and manage specialized AI personas for different tasks.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative w-64">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search personas..."
              className="w-full pl-9 pr-4 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button 
            onClick={() => {
              setEditingPersona({ name: '', description: '', tone: '', principles: '', tags: [], examplePrompts: [] });
              setIsEditing(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            New Persona
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 bg-zinc-50/50">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredPersonas.map((persona) => (
            <div key={persona.id} className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow relative group">
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                <button 
                  onClick={() => {
                    setEditingPersona({ ...persona, tags: [...(persona.tags || [])], examplePrompts: [...(persona.examplePrompts || [])] });
                    setIsEditing(true);
                  }}
                  className="p-1.5 bg-zinc-100 hover:bg-indigo-100 hover:text-indigo-600 text-zinc-500 rounded transition-colors"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => handleDeletePersona(persona.id)}
                  className="p-1.5 bg-zinc-100 hover:bg-red-100 hover:text-red-600 text-zinc-500 rounded transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col items-start mb-3">
                <h3 className="text-lg font-bold text-zinc-900 pr-20">{persona.name}</h3>
                <div className="flex flex-wrap gap-1 mt-2">
                  {persona.tags?.map(tag => (
                    <span key={tag} className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded text-xs font-medium">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <p className="text-sm text-zinc-600 mb-4">{persona.description}</p>
              
              <div className="space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider mb-1">Tone</h4>
                  <p className="text-sm text-zinc-700">{persona.tone}</p>
                </div>
                {persona.principles && (
                  <div>
                    <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider mb-1">Principles</h4>
                    <p className="text-sm text-zinc-700">{persona.principles}</p>
                  </div>
                )}
                {persona.examplePrompts && persona.examplePrompts.length > 0 && (
                  <div className="pt-3 border-t border-zinc-100">
                    <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider mb-2">Example Prompts</h4>
                    <ul className="space-y-2">
                      {persona.examplePrompts.map((prompt, idx) => (
                        <li key={idx} className="flex gap-2 items-start bg-zinc-50 p-2 rounded-lg border border-zinc-100">
                          <p className="text-sm text-zinc-700 flex-1 break-words">{prompt}</p>
                          <button 
                            onClick={() => handleCopyPrompt(prompt, `${persona.id}-${idx}`)}
                            className="shrink-0 p-1.5 hover:bg-zinc-200 rounded text-zinc-500 transition-colors"
                            title="Copy prompt"
                          >
                            {copiedId === `${persona.id}-${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ))}
          {filteredPersonas.length === 0 && (
            <div className="col-span-2 py-12 text-center text-zinc-500">
              <Info className="w-8 h-8 mx-auto mb-3 text-zinc-400" />
              <p>No personas found matching your search.</p>
            </div>
          )}
        </div>
      </div>

      {isEditing && (
        <div className="fixed inset-0 bg-zinc-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl flex flex-col max-h-[90vh]">
            <div className="p-4 border-b border-zinc-100 flex items-center justify-between">
              <h3 className="font-bold text-lg text-zinc-900">
                {editingPersona?.id ? 'Edit Persona' : 'New Persona'}
              </h3>
              <button onClick={() => setIsEditing(false)} className="text-zinc-400 hover:text-zinc-600">
                <Check className="w-5 h-5 hidden" />
                <span className="text-2xl leading-none">&times;</span>
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-4 flex-1">
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Name *</label>
                <input 
                  type="text" 
                  value={editingPersona?.name || ''} 
                  onChange={e => setEditingPersona(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Description *</label>
                <textarea 
                  value={editingPersona?.description || ''} 
                  onChange={e => setEditingPersona(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Tone *</label>
                <input 
                  type="text" 
                  value={editingPersona?.tone || ''} 
                  onChange={e => setEditingPersona(prev => ({ ...prev, tone: e.target.value }))}
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Principles</label>
                <textarea 
                  value={editingPersona?.principles || ''} 
                  onChange={e => setEditingPersona(prev => ({ ...prev, principles: e.target.value }))}
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  rows={2}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Tags (comma separated)</label>
                <input 
                  type="text" 
                  value={editingPersona?.tags?.join(', ') || ''} 
                  onChange={e => setEditingPersona(prev => ({ ...prev, tags: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))}
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Example Prompts</label>
                <div className="space-y-2">
                  {(editingPersona?.examplePrompts || []).map((prompt, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input 
                        type="text" 
                        value={prompt}
                        onChange={e => {
                          const newPrompts = [...(editingPersona?.examplePrompts || [])];
                          newPrompts[idx] = e.target.value;
                          setEditingPersona(prev => ({ ...prev, examplePrompts: newPrompts }));
                        }}
                        className="flex-1 px-3 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <button 
                        onClick={() => {
                          const newPrompts = [...(editingPersona?.examplePrompts || [])];
                          newPrompts.splice(idx, 1);
                          setEditingPersona(prev => ({ ...prev, examplePrompts: newPrompts }));
                        }}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg border border-red-200"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <button 
                    onClick={() => {
                      const newPrompts = [...(editingPersona?.examplePrompts || []), ''];
                      setEditingPersona(prev => ({ ...prev, examplePrompts: newPrompts }));
                    }}
                    className="text-sm text-indigo-600 font-medium hover:text-indigo-700 flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" /> Add Example Prompt
                  </button>
                </div>
              </div>
            </div>
            <div className="p-4 border-t border-zinc-100 flex justify-end gap-3 shrink-0">
              <button 
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 text-zinc-700 hover:bg-zinc-100 rounded-lg transition-colors font-medium"
              >
                Cancel
              </button>
              <button 
                onClick={handleSavePersona}
                className="px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg transition-colors font-medium"
              >
                Save Persona
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
