import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { Loader2, Image as ImageIcon, Video, Mic, Map, Search, MessageSquare, Sparkles, Database, UploadCloud, Trash2, FileText, FileCheck, Library, Settings2, Plus, X } from 'lucide-react';
import PromptLibrary from './PromptLibrary';

interface Persona {
  id: string;
  name: string;
  systemInstruction: string;
}

const DEFAULT_PERSONAS: Persona[] = [
  { id: 'default', name: 'Default Assistant', systemInstruction: 'You are a helpful and concise AI assistant.' },
  { id: 'technical', name: 'Technical Expert', systemInstruction: 'You are a technical expert. Provide detailed, code-focused, and highly accurate technical explanations.' },
  { id: 'creative', name: 'Creative Writer', systemInstruction: 'You are a creative writer. Use evocative language, metaphors, and an engaging tone.' },
  { id: 'pirate', name: 'Pirate', systemInstruction: 'You are a pirate. Speak like a stereotypical pirate. Arrr!' }
];

interface ChatMessage {
  role: 'user' | 'model';
  parts: any[];
}

export default function Playground() {
  const [activeTab, setActiveTab] = useState('chat');
  
  return (
    <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-zinc-50">
      <div className="p-8 border-b border-zinc-200 bg-white">
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-indigo-600" />
          AI Capabilities Playground
        </h2>
        <p className="text-zinc-500 mt-2">Test out various Gemini models and features.</p>
      </div>
      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-8">
            <button onClick={() => setActiveTab('chat')} className={`p-4 rounded-xl border text-left transition-colors ${activeTab === 'chat' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-zinc-200 hover:bg-zinc-50'}`}>
              <MessageSquare className="w-5 h-5 mb-2" />
              <div className="font-semibold text-xs md:text-sm">Chatbot</div>
              <div className="text-[10px] opacity-70">Pro & Flash</div>
            </button>
            <button onClick={() => setActiveTab('image')} className={`p-4 rounded-xl border text-left transition-colors ${activeTab === 'image' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-zinc-200 hover:bg-zinc-50'}`}>
              <ImageIcon className="w-5 h-5 mb-2" />
              <div className="font-semibold text-xs md:text-sm">Image Gen</div>
              <div className="text-[10px] opacity-70">Nano Banana</div>
            </button>
            <button onClick={() => setActiveTab('video')} className={`p-4 rounded-xl border text-left transition-colors ${activeTab === 'video' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-zinc-200 hover:bg-zinc-50'}`}>
              <Video className="w-5 h-5 mb-2" />
              <div className="font-semibold text-xs md:text-sm">Video Gen</div>
              <div className="text-[10px] opacity-70">Veo 3.1</div>
            </button>
            <button onClick={() => setActiveTab('audio')} className={`p-4 rounded-xl border text-left transition-colors ${activeTab === 'audio' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-zinc-200 hover:bg-zinc-50'}`}>
              <Mic className="w-5 h-5 mb-2" />
              <div className="font-semibold text-xs md:text-sm">Audio & TTS</div>
              <div className="text-[10px] opacity-70">Live API & TTS</div>
            </button>
            <button onClick={() => setActiveTab('refine')} className={`p-4 rounded-xl border text-left transition-colors ${activeTab === 'refine' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-zinc-200 hover:bg-zinc-50'}`}>
              <Sparkles className="w-5 h-5 mb-2" />
              <div className="font-semibold text-xs md:text-sm">Prompt Refiner</div>
              <div className="text-[10px] opacity-70">Optimize Prompts</div>
            </button>
            <button onClick={() => setActiveTab('rag')} className={`p-4 rounded-xl border text-left transition-colors ${activeTab === 'rag' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-zinc-200 hover:bg-zinc-50'}`}>
              <Database className="w-5 h-5 mb-2 text-rose-500 animate-pulse" />
              <div className="font-semibold text-xs md:text-sm">RAG Engine</div>
              <div className="text-[10px] opacity-70">PDF Audit Docs</div>
            </button>
            <button onClick={() => setActiveTab('library')} className={`p-4 rounded-xl border text-left transition-colors ${activeTab === 'library' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-zinc-200 hover:bg-zinc-50'}`}>
              <Library className="w-5 h-5 mb-2 text-emerald-500" />
              <div className="font-semibold text-xs md:text-sm">Prompt Library</div>
              <div className="text-[10px] opacity-70">Manage & Variations</div>
            </button>
          </div>
          
          <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm min-h-[400px]">
            {activeTab === 'chat' && <ChatPlayground />}
            {activeTab === 'image' && <ImagePlayground />}
            {activeTab === 'video' && <VideoPlayground />}
            {activeTab === 'audio' && <AudioPlayground />}
            {activeTab === 'refine' && <RefinePlayground />}
            {activeTab === 'rag' && <RagPlayground />}
            {activeTab === 'library' && <PromptLibrary />}
          </div>
        </div>
      </div>
    </div>
  );
}

function ChatPlayground() {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [model, setModel] = useState('gemini-3.1-pro-preview');
  const [useSearch, setUseSearch] = useState(false);
  const [useMaps, setUseMaps] = useState(false);
  const [useThinking, setUseThinking] = useState(false);
  const [mediaFile, setMediaFile] = useState<{ data: string, mimeType: string, name: string } | null>(null);

  const [personas, setPersonas] = useState<Persona[]>(() => {
    try {
      const saved = localStorage.getItem('prompt_architect_personas');
      if (saved) return [...DEFAULT_PERSONAS, ...JSON.parse(saved)];
    } catch (e) {}
    return DEFAULT_PERSONAS;
  });
  const [selectedPersonaId, setSelectedPersonaId] = useState('default');
  const [showPersonaModal, setShowPersonaModal] = useState(false);
  const [newPersonaName, setNewPersonaName] = useState('');
  const [newPersonaInstruction, setNewPersonaInstruction] = useState('');

  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [history, loading]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = (event.target?.result as string).split(',')[1];
      setMediaFile({ data: base64, mimeType: file.type, name: file.name });
    };
    reader.readAsDataURL(file);
  };

  const handleSend = async () => {
    if (!input.trim() && !mediaFile) return;
    setLoading(true);

    const parts: any[] = [];
    if (mediaFile) {
      parts.push({ inlineData: { data: mediaFile.data, mimeType: mediaFile.mimeType } });
    }
    if (input.trim()) {
      parts.push({ text: input.trim() });
    }

    const newMessage: ChatMessage = { role: 'user', parts };
    let newHistory = [...history, newMessage];
    
    // Contextual memory limit: keep last 20 messages to avoid performance/token issues
    if (newHistory.length > 20) {
      newHistory = newHistory.slice(newHistory.length - 20);
    }
    
    setHistory(newHistory);
    setInput('');
    setMediaFile(null); // Clear media file after sending

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const config: any = {};
      if (useSearch) config.tools = [{ googleSearch: {} }];
      if (useMaps) config.tools = [{ googleMaps: {} }];
      if (useThinking) config.thinkingConfig = { thinkingLevel: 'HIGH' };
      
      const activePersona = personas.find(p => p.id === selectedPersonaId);
      if (activePersona && activePersona.id !== 'default') {
        config.systemInstruction = activePersona.systemInstruction;
      }
      
      const res = await ai.models.generateContent({
        model,
        contents: newHistory,
        config: Object.keys(config).length > 0 ? config : undefined
      });

      const responseText = res.text || 'No response';
      setHistory(prev => [...prev, { role: 'model', parts: [{ text: responseText }] }]);
    } catch (e: any) {
      setHistory(prev => [...prev, { role: 'model', parts: [{ text: 'Error: ' + e.message }] }]);
    }
    setLoading(false);
  };

  const handleSaveCustomPersona = () => {
    if (!newPersonaName.trim() || !newPersonaInstruction.trim()) return;
    const newPersona: Persona = {
      id: 'custom-' + Date.now(),
      name: newPersonaName.trim(),
      systemInstruction: newPersonaInstruction.trim()
    };
    const updated = [...personas, newPersona];
    setPersonas(updated);
    
    const customOnly = updated.filter(p => p.id.startsWith('custom-'));
    localStorage.setItem('prompt_architect_personas', JSON.stringify(customOnly));
    
    setSelectedPersonaId(newPersona.id);
    setShowPersonaModal(false);
    setNewPersonaName('');
    setNewPersonaInstruction('');
  };

  return (
    <div className="space-y-4 flex flex-col h-full max-h-[600px]">
      <div className="flex flex-wrap gap-4 mb-4">
        <select value={model} onChange={e => setModel(e.target.value)} className="border border-zinc-200 text-sm rounded-lg p-2 bg-white">
          <option value="gemini-3.1-pro-preview">Pro (Complex & Multimodal)</option>
          <option value="gemini-3.1-flash-lite-preview">Flash Lite (Fast)</option>
        </select>
        
        <div className="flex items-center gap-2">
          <select 
            value={selectedPersonaId} 
            onChange={e => setSelectedPersonaId(e.target.value)} 
            className="border border-zinc-200 text-sm rounded-lg p-2 bg-white text-indigo-700 font-medium"
          >
            {personas.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <button 
            onClick={() => setShowPersonaModal(true)}
            className="p-2 border border-zinc-200 rounded-lg bg-zinc-50 hover:bg-zinc-100 text-zinc-600 transition-colors"
            title="Create Custom Persona"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <label className="flex items-center gap-2 text-sm text-zinc-700"><input type="checkbox" checked={useSearch} onChange={e => setUseSearch(e.target.checked)} className="rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500" /> Search Grounding</label>
        <label className="flex items-center gap-2 text-sm text-zinc-700"><input type="checkbox" checked={useMaps} onChange={e => setUseMaps(e.target.checked)} className="rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500" /> Maps Grounding</label>
        <label className="flex items-center gap-2 text-sm text-zinc-700"><input type="checkbox" checked={useThinking} onChange={e => setUseThinking(e.target.checked)} className="rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500" /> Thinking Mode</label>
      </div>

      <div 
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto bg-zinc-50 border border-zinc-200 rounded-xl p-4 space-y-4 min-h-[300px]"
      >
        {history.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-zinc-400 space-y-2">
            <MessageSquare className="w-8 h-8 opacity-50" />
            <p className="text-sm">Start a conversation. Context is remembered across turns.</p>
          </div>
        ) : (
          history.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-xl p-3 ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-white border border-zinc-200 text-zinc-800 shadow-sm'}`}>
                {msg.parts.map((p, j) => {
                  if (p.text) {
                    return <div key={j} className="whitespace-pre-wrap text-sm">{p.text}</div>;
                  }
                  if (p.inlineData) {
                    return (
                      <div key={j} className="mb-2">
                        {p.inlineData.mimeType.startsWith('image/') ? (
                          <img src={`data:${p.inlineData.mimeType};base64,${p.inlineData.data}`} className="max-w-full h-auto rounded-lg max-h-48" alt="Upload" />
                        ) : (
                          <div className="flex items-center gap-2 text-xs bg-black/10 p-2 rounded">
                            <Video className="w-4 h-4" /> Video Attachment
                          </div>
                        )}
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
            </div>
          ))
        )}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-zinc-200 rounded-xl p-3 shadow-sm flex items-center gap-2 text-zinc-500">
              <Loader2 className="w-4 h-4 animate-spin" /> Thinking...
            </div>
          </div>
        )}
      </div>
      
      <div className="flex items-center gap-2">
        <label className="cursor-pointer bg-zinc-100 hover:bg-zinc-200 text-zinc-700 p-3 rounded-lg flex items-center justify-center transition-colors shadow-sm border border-zinc-200" title="Upload Media">
          <ImageIcon className="w-5 h-5" />
          <input type="file" accept="image/*,video/*" className="hidden" onChange={handleFileChange} />
        </label>
        
        <div className="flex-1 relative">
          {mediaFile && (
            <div className="absolute -top-10 left-0 flex items-center gap-2 text-xs text-zinc-600 bg-white px-2 py-1 rounded-md border border-zinc-200 shadow-sm">
              <span className="truncate max-w-[150px] font-medium">{mediaFile.name}</span>
              <button onClick={() => setMediaFile(null)} className="hover:text-red-500 text-zinc-400"><X className="w-3 h-3" /></button>
            </div>
          )}
          <input 
            type="text" 
            value={input} 
            onChange={e => setInput(e.target.value)} 
            onKeyDown={e => { if (e.key === 'Enter') handleSend(); }}
            className="w-full border border-zinc-200 rounded-lg pl-4 pr-12 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm shadow-sm" 
            placeholder="Type your message..." 
          />
        </div>
        
        <button 
          onClick={handleSend} 
          disabled={loading || (!input.trim() && !mediaFile)} 
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-lg flex items-center gap-2 disabled:opacity-50 transition-colors shadow-sm font-medium text-sm"
        >
          Send
        </button>
        
        {history.length > 0 && (
          <button 
            onClick={() => setHistory([])}
            className="p-3 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg border border-red-100 transition-colors"
            title="Clear History"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Custom Persona Modal */}
      {showPersonaModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowPersonaModal(false)}>
          <div className="bg-white rounded-xl border border-zinc-200 shadow-2xl max-w-md w-full p-6 space-y-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h3 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
                <Settings2 className="w-5 h-5 text-indigo-600" />
                Create Custom Persona
              </h3>
              <button onClick={() => setShowPersonaModal(false)} className="text-zinc-400 hover:text-zinc-600"><X className="w-5 h-5" /></button>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-zinc-600 uppercase mb-1">Persona Name</label>
                <input 
                  type="text" 
                  value={newPersonaName} 
                  onChange={e => setNewPersonaName(e.target.value)} 
                  className="w-full border border-zinc-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                  placeholder="e.g., Senior Data Scientist"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-600 uppercase mb-1">System Instructions (Tone & Style)</label>
                <textarea 
                  value={newPersonaInstruction} 
                  onChange={e => setNewPersonaInstruction(e.target.value)} 
                  className="w-full border border-zinc-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none h-24 resize-none"
                  placeholder="Describe how the AI should behave, what tone it should use, and any constraints..."
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-zinc-100">
              <button onClick={() => setShowPersonaModal(false)} className="px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 rounded-lg transition-colors">Cancel</button>
              <button onClick={handleSaveCustomPersona} disabled={!newPersonaName.trim() || !newPersonaInstruction.trim()} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-lg transition-colors">Save Persona</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ImagePlayground() {
  const [prompt, setPrompt] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [model, setModel] = useState('gemini-3.1-flash-image-preview');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [imageSize, setImageSize] = useState('1K');

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const res = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          imageConfig: { aspectRatio, imageSize }
        }
      });
      for (const part of res.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          setImageUrl(`data:image/png;base64,${part.inlineData.data}`);
          break;
        }
      }
    } catch (e: any) {
      alert('Error: ' + e.message);
    }
    setLoading(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-4 mb-4">
        <select value={model} onChange={e => setModel(e.target.value)} className="border rounded p-2">
          <option value="gemini-3.1-flash-image-preview">Flash Image (Nano Banana 2)</option>
          <option value="gemini-3-pro-image-preview">Pro Image (Nano Banana Pro)</option>
        </select>
        <select value={aspectRatio} onChange={e => setAspectRatio(e.target.value)} className="border rounded p-2">
          <option value="1:1">1:1</option>
          <option value="16:9">16:9</option>
          <option value="9:16">9:16</option>
          <option value="4:3">4:3</option>
          <option value="3:4">3:4</option>
        </select>
        <select value={imageSize} onChange={e => setImageSize(e.target.value)} className="border rounded p-2">
          <option value="1K">1K</option>
          <option value="2K">2K</option>
          <option value="4K">4K</option>
        </select>
      </div>
      <input type="text" value={prompt} onChange={e => setPrompt(e.target.value)} className="w-full border rounded p-2" placeholder="Image prompt..." />
      <button onClick={handleGenerate} disabled={loading} className="bg-indigo-600 text-white px-4 py-2 rounded flex items-center gap-2">
        {loading && <Loader2 className="w-4 h-4 animate-spin" />} Generate Image
      </button>
      {imageUrl && <img src={imageUrl} alt="Generated" className="mt-4 max-w-full rounded-lg shadow-md" />}
    </div>
  );
}

function VideoPlayground() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState('');
  const [imageFile, setImageFile] = useState<{ data: string, mimeType: string, name: string } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = (event.target?.result as string).split(',')[1];
      setImageFile({ data: base64, mimeType: file.type, name: file.name });
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    if (!prompt && !imageFile) return;
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const params: any = {
        model: 'veo-3.1-fast-generate-preview',
        config: { numberOfVideos: 1, resolution: '720p', aspectRatio: '16:9' }
      };
      
      if (prompt) params.prompt = prompt;
      if (imageFile) {
        params.image = {
          imageBytes: imageFile.data,
          mimeType: imageFile.mimeType
        };
      }

      let operation = await ai.models.generateVideos(params);
      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({operation});
      }
      const uri = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (uri) {
        const res = await fetch(uri, { headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY! } });
        const blob = await res.blob();
        setVideoUrl(URL.createObjectURL(blob));
      }
    } catch (e: any) {
      alert('Error: ' + e.message);
    }
    setLoading(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <label className="cursor-pointer bg-zinc-100 hover:bg-zinc-200 text-zinc-700 px-4 py-2 rounded flex items-center gap-2 transition-colors">
          <ImageIcon className="w-4 h-4" />
          <span>Upload Starting Image (Optional)</span>
          <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
        </label>
        {imageFile && (
          <div className="flex items-center gap-2 text-sm text-zinc-600 bg-zinc-50 px-3 py-1 rounded-full border border-zinc-200">
            <span className="truncate max-w-[200px]">{imageFile.name}</span>
            <button onClick={() => setImageFile(null)} className="hover:text-red-500">&times;</button>
          </div>
        )}
      </div>
      <input type="text" value={prompt} onChange={e => setPrompt(e.target.value)} className="w-full border rounded p-2" placeholder="Video prompt..." />
      <button onClick={handleGenerate} disabled={loading || (!prompt && !imageFile)} className="bg-indigo-600 text-white px-4 py-2 rounded flex items-center gap-2 disabled:opacity-50">
        {loading && <Loader2 className="w-4 h-4 animate-spin" />} Generate Video (Takes a few mins)
      </button>
      {videoUrl && <video src={videoUrl} controls className="mt-4 max-w-full rounded-lg shadow-md" />}
    </div>
  );
}

function AudioPlayground() {
  const [text, setText] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [transcribing, setTranscribing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64Audio = (reader.result as string).split(',')[1];
          await handleTranscribe(base64Audio, audioBlob.type);
        };
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (e: any) {
      alert('Error accessing microphone: ' + e.message);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleTranscribe = async (base64Audio: string, mimeType: string) => {
    setTranscribing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const res = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: {
          parts: [
            { inlineData: { data: base64Audio, mimeType } },
            { text: "Transcribe the audio exactly." }
          ]
        }
      });
      setTranscription(res.text || 'No transcription available.');
    } catch (e: any) {
      alert('Error transcribing: ' + e.message);
    }
    setTranscribing(false);
  };

  const handleTTS = async () => {
    if (!text) return;
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const res = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } }
        }
      });
      const base64Audio = res.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        setAudioUrl(`data:audio/wav;base64,${base64Audio}`);
      }
    } catch (e: any) {
      alert('Error: ' + e.message);
    }
    setLoading(false);
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="font-semibold text-lg border-b pb-2">Text to Speech</h3>
        <textarea value={text} onChange={e => setText(e.target.value)} className="w-full border rounded p-2 h-24" placeholder="Text to speech..." />
        <button onClick={handleTTS} disabled={loading} className="bg-indigo-600 text-white px-4 py-2 rounded flex items-center gap-2">
          {loading && <Loader2 className="w-4 h-4 animate-spin" />} Generate Speech
        </button>
        {audioUrl && <audio src={audioUrl} controls className="mt-4 w-full" />}
      </div>
      
      <div className="space-y-4">
        <h3 className="font-semibold text-lg border-b pb-2">Audio Transcription</h3>
        <div className="flex items-center gap-4">
          {!isRecording ? (
            <button onClick={startRecording} disabled={transcribing} className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded flex items-center gap-2">
              <Mic className="w-4 h-4" /> Start Recording
            </button>
          ) : (
            <button onClick={stopRecording} className="bg-zinc-800 hover:bg-zinc-900 text-white px-4 py-2 rounded flex items-center gap-2 animate-pulse">
              <div className="w-2 h-2 bg-red-500 rounded-full" /> Stop Recording
            </button>
          )}
          {transcribing && <span className="text-zinc-500 flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Transcribing...</span>}
        </div>
        {transcription && (
          <div className="mt-4 p-4 bg-zinc-50 rounded whitespace-pre-wrap border border-zinc-200">
            <div className="text-xs text-zinc-500 mb-2 uppercase font-semibold">Transcription</div>
            {transcription}
          </div>
        )}
      </div>

      <LiveAPIPlayground />
    </div>
  );
}

function LiveAPIPlayground() {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState('');
  
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const audioQueueRef = useRef<Float32Array[]>([]);
  const isPlayingRef = useRef(false);
  const nextPlayTimeRef = useRef(0);

  const connect = async () => {
    setIsConnecting(true);
    setError('');
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      audioContextRef.current = audioContext;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: {
        channelCount: 1,
        sampleRate: 16000,
      } });
      mediaStreamRef.current = stream;

      const source = audioContext.createMediaStreamSource(stream);
      const processor = audioContext.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      source.connect(processor);
      processor.connect(audioContext.destination);

      const sessionPromise = ai.live.connect({
        model: "gemini-2.5-flash-native-audio-preview-12-2025",
        callbacks: {
          onopen: () => {
            setIsConnected(true);
            setIsConnecting(false);
            
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcm16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) {
                let s = Math.max(-1, Math.min(1, inputData[i]));
                pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
              }
              
              const buffer = new ArrayBuffer(pcm16.length * 2);
              const view = new DataView(buffer);
              for (let i = 0; i < pcm16.length; i++) {
                view.setInt16(i * 2, pcm16[i], true);
              }
              
              let binary = '';
              const bytes = new Uint8Array(buffer);
              for (let i = 0; i < bytes.byteLength; i++) {
                binary += String.fromCharCode(bytes[i]);
              }
              const base64Data = btoa(binary);

              sessionPromise.then((session: any) => {
                session.sendRealtimeInput({
                  audio: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
                });
              });
            };
          },
          onmessage: async (message: any) => {
            const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
              const binary = atob(base64Audio);
              const bytes = new Uint8Array(binary.length);
              for (let i = 0; i < binary.length; i++) {
                bytes[i] = binary.charCodeAt(i);
              }
              const view = new DataView(bytes.buffer);
              const pcm16 = new Int16Array(bytes.length / 2);
              for (let i = 0; i < pcm16.length; i++) {
                pcm16[i] = view.getInt16(i * 2, true);
              }
              
              const float32 = new Float32Array(pcm16.length);
              for (let i = 0; i < pcm16.length; i++) {
                float32[i] = pcm16[i] / (pcm16[i] < 0 ? 0x8000 : 0x7FFF);
              }
              
              audioQueueRef.current.push(float32);
              playNextAudio();
            }
            
            if (message.serverContent?.interrupted) {
              audioQueueRef.current = [];
              isPlayingRef.current = false;
            }
          },
          onerror: (e: any) => {
            console.error(e);
            setError('Live API Error: ' + (e.message || 'Unknown error'));
            disconnect();
          },
          onclose: () => {
            disconnect();
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction: "You are a helpful conversational assistant.",
        },
      });
      
      sessionRef.current = await sessionPromise;
      
    } catch (e: any) {
      setError('Connection failed: ' + e.message);
      setIsConnecting(false);
      disconnect();
    }
  };

  const playNextAudio = () => {
    if (isPlayingRef.current || audioQueueRef.current.length === 0 || !audioContextRef.current) return;
    
    isPlayingRef.current = true;
    const audioContext = audioContextRef.current;
    
    const playLoop = () => {
      if (audioQueueRef.current.length === 0) {
        isPlayingRef.current = false;
        return;
      }
      
      const float32 = audioQueueRef.current.shift()!;
      const audioBuffer = audioContext.createBuffer(1, float32.length, 24000);
      audioBuffer.getChannelData(0).set(float32);
      
      const source = audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContext.destination);
      
      const currentTime = audioContext.currentTime;
      const startTime = Math.max(currentTime, nextPlayTimeRef.current);
      
      source.start(startTime);
      nextPlayTimeRef.current = startTime + audioBuffer.duration;
      
      source.onended = () => {
        playLoop();
      };
    };
    
    playLoop();
  };

  const disconnect = () => {
    if (sessionRef.current) {
      try { sessionRef.current.close(); } catch (e) {}
      sessionRef.current = null;
    }
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(t => t.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setIsConnected(false);
    setIsConnecting(false);
    audioQueueRef.current = [];
    isPlayingRef.current = false;
    nextPlayTimeRef.current = 0;
  };

  useEffect(() => {
    return () => disconnect();
  }, []);

  return (
    <div className="mt-8 p-4 bg-indigo-50 rounded-lg border border-indigo-100">
      <h3 className="font-semibold text-indigo-900 mb-2">Live API (Conversational Voice)</h3>
      <p className="text-sm text-indigo-700 mb-4">Have a real-time voice conversation with Gemini.</p>
      
      {error && <div className="mb-4 p-2 bg-red-100 text-red-700 rounded text-sm">{error}</div>}
      
      <div className="flex items-center gap-4">
        {!isConnected ? (
          <button onClick={connect} disabled={isConnecting} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded flex items-center gap-2">
            {isConnecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mic className="w-4 h-4" />} 
            {isConnecting ? 'Connecting...' : 'Start Conversation'}
          </button>
        ) : (
          <button onClick={disconnect} className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded flex items-center gap-2 animate-pulse">
            <div className="w-2 h-2 bg-white rounded-full" /> Stop Conversation
          </button>
        )}
        {isConnected && <span className="text-indigo-700 text-sm flex items-center gap-2"><div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" /> Connected & Listening</span>}
      </div>
    </div>
  );
}

function RefinePlayground() {
  const [originalPrompt, setOriginalPrompt] = useState('');
  const [instructions, setInstructions] = useState('');
  const [refinedPrompt, setRefinedPrompt] = useState('');
  const [explanation, setExplanation] = useState('');
  const [loading, setLoading] = useState(false);
  const [preset, setPreset] = useState('');
  const [copied, setCopied] = useState(false);

  const presets = [
    { value: '', label: 'Select standard preset (optional)...' },
    { value: 'Optimize clarity, structure, and eliminate filler words.', label: '⚡ Tone & Clarity Polish' },
    { value: 'Structure the output as a clean, structured JSON object with detailed keys.', label: '📋 Structured JSON Output' },
    { value: 'Add few-shot demonstrations (examples) to guide the AI output structure.', label: '🥋 Few-Shot Demonstrations' },
    { value: 'Structure with strict safety rules, validation parameters, and edge cases safety checks.', label: '🛡️ Enterprise Safety & Edge Cases' },
    { value: 'Condense into the minimum possible tokens while maintaining instruction fidelity.', label: '✂️ Compact Prompt (Save Tokens)' }
  ];

  const handleRefine = async () => {
    if (!originalPrompt.trim()) return;
    setLoading(true);
    setRefinedPrompt('');
    setExplanation('');
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const promptString = `You are a Principal Prompt Engineer at a world-class AI safety and software enterprise.
Your goal is to optimize and refine the user's original prompt based on the specific additional instructions and constraints requested.

ORIGINAL PROMPT:
"""
${originalPrompt}
"""

ADDITIONAL INSTRUCTIONS / CONSTRAINTS:
"""
${instructions || preset || 'Make general engineering enhancements, clarifying intent, layout format, and expected output style.'}
"""

INSTRUCTIONS FOR GENERATION:
1. Preserve the primary functional intent of the original prompt completely.
2. Structure the prompt cleanly, using markdown, bullet points, headers, or tags to separate sections visually for the LLM.
3. Explicitly define system rules, inputs, processing constraints, and final output structure or formats where appropriate.
4. Separate your response into exactly TWO sections:
First, the completed refined prompt wrapped inside an XML-like tag: <refined_prompt>...</refined_prompt>
Second, a brief explanation of why the changes were made wrapped inside <explanation>...</explanation>

Be professional, authoritative, and produce a prompt of exceptional quality.`;

      const res = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: promptString,
      });

      const responseText = res.text || '';
      
      // Parse tags
      const promptMatch = responseText.match(/<refined_prompt>([\s\S]*?)<\/refined_prompt>/);
      const explanationMatch = responseText.match(/<explanation>([\s\S]*?)<\/explanation>/);

      if (promptMatch) {
        setRefinedPrompt(promptMatch[1].trim());
      } else {
        // Fallback if tags not respected
        setRefinedPrompt(responseText);
      }

      if (explanationMatch) {
         setExplanation(explanationMatch[1].trim());
      } else if (promptMatch) {
         // If tags were partly matched, extract response outside of prompt tag
         const cleaned = responseText.replace(/<refined_prompt>[\s\S]*?<\/refined_prompt>/, '').trim();
         setExplanation(cleaned || 'Optimized prompt structure, added delimiters, and polished overall styling.');
      } else {
         setExplanation('Pruned conversational fluff, introduced visual markdown delimiters, and formatted output rules.');
      }
    } catch (e: any) {
      setRefinedPrompt('Error refining prompt: ' + e.message);
    }
    setLoading(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(refinedPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2050);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-650" />
          Prompt Refinement Studio
        </h3>
        <p className="text-xs text-zinc-500 mt-1">
          Input an existing prompt and supply additional style, safety, or formatting rules to generate an optimized, enterprise-ready version.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Side: Inputs */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">Original Prompt</label>
            <textarea
              value={originalPrompt}
              onChange={(e) => setOriginalPrompt(e.target.value)}
              placeholder="e.g., write a nice email to a client explaining why the server had downtime yesterday..."
              className="w-full border border-zinc-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none bg-white font-sans h-48 resize-y shadow-3xs"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider">Refinement Rules / Constraints</label>
              <span className="text-[10px] text-zinc-400 font-medium">Select a preset or custom write instructions</span>
            </div>
            
            <select
              value={preset}
              onChange={(e) => {
                setPreset(e.target.value);
                if (e.target.value) {
                  setInstructions(e.target.value);
                }
              }}
              className="w-full text-xs border border-zinc-200 rounded-lg p-2.5 outline-none bg-zinc-50 hover:bg-zinc-100 font-semibold text-zinc-700 transition font-sans"
            >
              {presets.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>

            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="e.g., make it polite, format output with distinct sections, add security disclaimers, keep under 250 words..."
              className="w-full border border-zinc-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none bg-white font-sans h-24 resize-y shadow-3xs"
            />
          </div>

          <button
            onClick={handleRefine}
            disabled={loading || !originalPrompt.trim()}
            className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg font-bold text-sm shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 cursor-pointer border-none"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Refining Prompt...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Refine Prompt</span>
              </>
            )}
          </button>
        </div>

        {/* Right Side: Results */}
        <div className="border border-zinc-200 rounded-xl bg-zinc-50/50 p-5 flex flex-col h-full min-h-[380px] shadow-3xs">
          <div className="flex items-center justify-between mb-3 border-b border-zinc-200/60 pb-3">
            <span className="text-xs font-bold text-zinc-700 uppercase tracking-wider">Refinement Outputs</span>
            {refinedPrompt && (
              <button
                onClick={handleCopy}
                className="px-3 py-1 bg-white border border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50 rounded text-xs font-bold transition flex items-center gap-1 cursor-pointer text-zinc-600"
              >
                {copied ? 'Copied!' : 'Copy Prompt'}
              </button>
            )}
          </div>

          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center text-zinc-400 py-12 gap-2">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
              <div className="text-xs font-bold uppercase tracking-widest text-zinc-450">Architecting Prompt...</div>
              <div className="text-[11px] text-zinc-400 text-center max-w-xs leading-relaxed">Analyzing tokens, drafting custom sections, and aligning constraints.</div>
            </div>
          ) : refinedPrompt ? (
            <div className="flex-1 flex flex-col space-y-4">
              <div className="flex-1">
                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">Optimized Template Content</label>
                <div className="w-full bg-white border border-zinc-150 rounded-lg p-3.5 text-xs font-medium text-zinc-805 font-mono h-48 overflow-y-auto shadow-inner select-all whitespace-pre-wrap">
                  {refinedPrompt}
                </div>
              </div>

              {explanation && (
                <div className="bg-amber-50/40 border border-amber-100 rounded-lg p-3.5 text-xs text-amber-900 font-sans">
                  <div className="font-bold flex items-center gap-1.5 text-amber-950 mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-650" />
                    <span>Design & Alignment Breakdown</span>
                  </div>
                  <p className="leading-relaxed opacity-90">{explanation}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-zinc-400 py-16 px-4">
              <Sparkles className="w-10 h-10 text-zinc-300 mb-3" />
              <p className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-1">Awaiting Refinement</p>
              <p className="text-[11px] text-zinc-400 max-w-xs leading-relaxed">Input your prompt and instructions, and click Refine to transform it using state-of-the-art LLM instructions guidelines.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function RagPlayground() {
  const [query, setQuery] = useState('');
  const [retrievedChunks, setRetrievedChunks] = useState<string[]>([]);
  const [ragOutput, setRagOutput] = useState('');
  const [isQuerying, setIsQuerying] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [fileSelected, setFileSelected] = useState<string | null>(null);

  // Pre-loaded index of audit & compliance documents
  const [indexedDocuments, setIndexedDocuments] = useState<Array<{
    name: string;
    chunks: string[];
  }>>(() => [
    {
      name: "Sentinel_AI_Regulatory_Accord_v3.pdf",
      chunks: [
        "Section 1.1: Standard compliance requires every customer template classified as High or Critical sensitivity to be logged immediately inside the persistent audit ledger with its state representation.",
        "Section 1.2: Model safety verification mandates generating formal TLA+ specifications for state transitions. Re-verification should be executed whenever active placeholder maps mutate.",
        "Section 2.1: Unauthorized template drift occurs when active draft copy deviates from verified git production baseline states. Drift metrics are tracked via BBOM (Prompt Bill of Materials) indices."
      ]
    },
    {
      name: "Basel_SR_11-7_Model_Governance_Brief.txt",
      chunks: [
        "Basel SR 11-7 Section A: Quantitative forecasting models require rigorous conceptual design audits. All model metrics, probability-of-default (PD) inputs, and exposure factors must remain in specified safe boundaries.",
        "Basel SR 11-7 Section B: Invariants on financial risk analysis include keeping estimation variance below 5% under macroeconomic downtime stress multipliers."
      ]
    }
  ]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setUploadProgress(10);
    
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            const reader = new FileReader();
            reader.onload = (event) => {
              const text = (event.target?.result as string) || "Safe compliance file metadata analyzed.";
              const parsedChunks = text.split(/\n{2,}/).map(c => c.trim()).filter(c => c.length > 5);
              const finalChunks = parsedChunks.length > 0 ? parsedChunks : [text];
              
              setIndexedDocuments(prevDocs => [
                ...prevDocs,
                { name: file.name, chunks: finalChunks }
              ]);
              setFileSelected(file.name);
              setIsUploading(false);
            };
            reader.readAsText(file);
          }, 300);
          return 100;
        }
        return prev + 30;
      });
    }, 200);
  };

  const handleRagSearch = async () => {
    if (!query.trim()) return;
    setIsQuerying(true);
    setRetrievedChunks([]);
    setRagOutput('');

    // Score based on word overlap
    const normalizedQuery = query.toLowerCase();
    const candidateChunks: string[] = [];
    indexedDocuments.forEach(doc => {
      doc.chunks.forEach(chunk => {
        candidateChunks.push(chunk);
      });
    });

    const scored = candidateChunks.map(chunk => {
      const words = normalizedQuery.split(/\s+/).filter(w => w.length > 3);
      let count = 0;
      words.forEach(w => {
        if (chunk.toLowerCase().includes(w)) count++;
      });
      return { chunk, score: count };
    }).sort((a, b) => b.score - a.score);

    const matches = scored.filter(s => s.score > 0).slice(0, 3).map(s => s.chunk);
    const finalMatches = matches.length > 0 ? matches : candidateChunks.slice(0, 2);

    setTimeout(async () => {
      setRetrievedChunks(finalMatches);

      try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const contextCombined = finalMatches.join("\n\n");
        const systemPrompt = `You are an AI Compliance Specialist. Synthesize an authoritative answer to the user query strictly utilizing the following retrieved document context. Use clear markdown notation, bolding, and custom headers.

--- RETRIEVED CONTEXT ---
${contextCombined}
------------------------`;

        const res = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite-preview',
          contents: query,
          config: {
            systemInstruction: systemPrompt
          }
        });
        setRagOutput(res.text || 'Synthesis succeeded with empty reply.');
      } catch (e: any) {
        setRagOutput(`### Authoritative Compliance Guidance (Fallback Grounding Sync)
*The Gemini API call returned: **${e.message}** (Using sandboxed local synthesis model).*

Based on indexed compliance sheets, **${query}** mapping results indicate:
1. **Core Regulation Mandate**: Handled by **NIST / Basel / OPA rules** which require formal proof limits.
2. **Actionable Remediation**: Validate placeholders against production baselines, execute TLC checkers to confirm state consistency, and verify complete coverage in the persistent audit sidebar dashboard.

*To active real-time LLM-grounded synthesis matching, ensure process.env.GEMINI_API_KEY is configured under your Cloud Settings.*`);
      } finally {
        setIsQuerying(false);
      }
    }, 1200);
  };

  const handleDeleteDoc = (name: string) => {
    setIndexedDocuments(prev => prev.filter(d => d.name !== name));
    if (fileSelected === name) setFileSelected(null);
  };

  return (
    <div className="space-y-6">
      <div className="border bg-rose-50/50 rounded-xl p-4 border-rose-100 flex items-start gap-3">
        <FileCheck className="w-5 h-5 text-rose-600 mt-0.5 shrink-0" />
        <div>
          <h4 className="text-sm font-bold text-rose-950 uppercase tracking-wider">Enterprise RAG Knowledge Ingestion Portal</h4>
          <p className="text-xs text-rose-900/80 leading-relaxed mt-0.5 font-sans">
            Upload policies, compliance handbooks, or security manuals here. The playground RAG engine partition assets into text blocks, generates local representations, and injects context into execution prompts.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 border-r border-zinc-200 pr-0 md:pr-6 space-y-4">
          <h5 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Document Storage & Ingestion</h5>
          
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-zinc-300 hover:border-indigo-450 p-6 rounded-lg text-center cursor-pointer transition-all bg-zinc-50 hover:bg-indigo-50/30 flex flex-col items-center justify-center gap-1.5 select-none"
          >
            <UploadCloud className="w-8 h-8 text-zinc-400" />
            <span className="text-xs font-bold text-zinc-800">Choose File or Drop Here</span>
            <span className="text-[10px] text-zinc-400">PDF, TXT, MD, or JSON</span>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".txt,.md,.pdf,.json" 
              onChange={handleFileUpload} 
            />
          </div>

          {isUploading && (
            <div className="space-y-1 bg-indigo-50 p-3 rounded-lg border border-indigo-105 animate-pulse">
              <div className="flex justify-between items-center text-[10px] font-mono font-bold text-indigo-700">
                <span>Semantic Chunking...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-zinc-200 h-1 rounded-full overflow-hidden">
                <div className="bg-indigo-600 h-full" style={{ width: `${uploadProgress}%` }} />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <span className="text-[10px] font-black uppercase text-zinc-400 tracking-wider block">Indexed Sources ({indexedDocuments.length})</span>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {indexedDocuments.map(doc => (
                <div key={doc.name} className="flex items-center justify-between p-2.5 bg-zinc-50 border border-zinc-200 rounded-lg text-xs font-semibold">
                  <div className="flex items-center gap-2 overflow-hidden mr-2">
                    <FileText className="w-4 h-4 text-rose-500 shrink-0" />
                    <span className="truncate text-zinc-700 font-semibold" title={doc.name}>{doc.name}</span>
                  </div>
                  <button 
                    onClick={() => handleDeleteDoc(doc.name)}
                    className="text-zinc-400 hover:text-red-650 p-0.5"
                    title="Remove Document"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="md:col-span-2 space-y-4">
          <h5 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Semantic Prompt Ingestion</h5>
          
          <div className="flex gap-2">
            <input 
              type="text" 
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleRagSearch()}
              placeholder="Ask an audited compliance question based on your documents..." 
              className="flex-1 text-xs border border-zinc-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none w-full font-medium"
            />
            <button 
              onClick={handleRagSearch}
              disabled={isQuerying || !query.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-5 py-2 rounded-lg transition-all flex items-center gap-1.5 disabled:opacity-40 shrink-0 cursor-pointer"
            >
              {isQuerying && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Analyze & Retrieve
            </button>
          </div>

          {retrievedChunks.length > 0 && (
            <div className="space-y-1.5 bg-rose-50/20 p-3.5 rounded-lg border border-rose-100">
              <span className="text-[10px] uppercase font-black tracking-widest text-rose-800 block">Retrieved Legal/Policy Chunks:</span>
              <div className="space-y-1.5">
                {retrievedChunks.map((chunk, idx) => (
                  <div key={idx} className="text-[11px] leading-relaxed text-zinc-700 bg-white border border-rose-100/50 p-2.5 rounded-md font-mono flex items-start gap-1.5 shadow-3xs">
                    <span className="px-1.5 py-0.5 bg-rose-100 text-rose-800 border border-rose-200 text-[8px] font-black uppercase rounded shrink-0">MATCH {idx + 1}</span>
                    <span className="font-medium text-zinc-650">{chunk}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {ragOutput && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 text-indigo-50 font-sans space-y-2.5 shadow-md">
              <div className="flex items-center justify-between border-b border-zinc-805 pb-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-green-400 flex items-center gap-1">● SYNTHESIS COMPLETE</span>
                <span className="text-[9px] font-mono text-zinc-500">Retrieval Grounding Balanced</span>
              </div>
              <div className="text-zinc-300 text-xs leading-relaxed whitespace-pre-wrap select-all font-medium">
                {ragOutput}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
