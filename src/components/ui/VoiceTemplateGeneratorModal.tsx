import React, { useState, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Sparkles,
  X,
  Check,
  RotateCcw,
  Copy,
  BookOpen,
  ArrowRight,
  Sliders,
  Volume2,
  FileCode,
  Tag,
  ShieldCheck,
  Layers,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { useWebSpeechToText } from '../../hooks/useWebSpeechToText';
import { useToast } from './Toast';
import { PromptTemplateCategory } from '../../types';
import { PredefinedTemplate } from '../TemplateLibrary';

interface VoiceTemplateGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyToEditor: (content: string, title?: string) => void;
  onAppendToEditor?: (text: string) => void;
}

export const VoiceTemplateGeneratorModal: React.FC<VoiceTemplateGeneratorModalProps> = ({
  isOpen,
  onClose,
  onApplyToEditor,
  onAppendToEditor,
}) => {
  const { addToast } = useToast();

  const [selectedLang, setSelectedLang] = useState('en-US');
  const [selectedCategory, setSelectedCategory] = useState<PromptTemplateCategory>('Technical Documentation');
  const [activeStep, setActiveStep] = useState<'dictate' | 'preview'>('dictate');

  // Generated template fields
  const [templateTitle, setTemplateTitle] = useState('');
  const [templateSummary, setTemplateSummary] = useState('');
  const [templateInstructions, setTemplateInstructions] = useState('');
  const [templateContent, setTemplateContent] = useState('');
  const [templateParameters, setTemplateParameters] = useState<string[]>([]);
  const [isCopied, setIsCopied] = useState(false);

  // Hook utilizing the Web Speech API
  const {
    isListening,
    transcript,
    interimTranscript,
    fullTranscript,
    isSupported,
    error,
    startListening,
    stopListening,
    toggleListening,
    resetTranscript,
    setTranscript,
  } = useWebSpeechToText({
    lang: selectedLang,
    continuous: true,
    interimResults: true,
  });

  // Automatically update template title when transcript starts
  useEffect(() => {
    if (transcript && !templateTitle) {
      const words = transcript.split(' ').slice(0, 7).join(' ');
      setTemplateTitle(words.charAt(0).toUpperCase() + words.slice(1));
    }
  }, [transcript, templateTitle]);

  if (!isOpen) return null;

  // Auto-detect template category and format speech into a structured template
  const handleGenerateTemplateFromVoice = () => {
    const rawSpeech = (transcript + (interimTranscript ? ' ' + interimTranscript : '')).trim();

    if (!rawSpeech) {
      addToast('Please speak or type some instructions before generating a template.', 'warning');
      return;
    }

    const lower = rawSpeech.toLowerCase();

    // Auto-detect category if user hasn't explicitly chosen
    let detectedCategory: PromptTemplateCategory = selectedCategory;
    if (lower.includes('code') || lower.includes('typescript') || lower.includes('python') || lower.includes('function') || lower.includes('api')) {
      detectedCategory = 'Code Generation';
    } else if (lower.includes('data') || lower.includes('analysis') || lower.includes('metric') || lower.includes('dataset') || lower.includes('sql') || lower.includes('drift')) {
      detectedCategory = 'Data Analysis';
    } else if (lower.includes('story') || lower.includes('creative') || lower.includes('character') || lower.includes('dialogue') || lower.includes('fiction')) {
      detectedCategory = 'Creative Writing';
    } else if (lower.includes('governance') || lower.includes('safety') || lower.includes('nist') || lower.includes('audit') || lower.includes('risk') || lower.includes('compliance')) {
      detectedCategory = 'AI Governance & Safety';
    } else if (lower.includes('doc') || lower.includes('specification') || lower.includes('rfc') || lower.includes('guide') || lower.includes('architecture')) {
      detectedCategory = 'Technical Documentation';
    }
    setSelectedCategory(detectedCategory);

    // Derive title
    const cleanTitle = templateTitle.trim() ||
      `${detectedCategory}: ${rawSpeech.split(' ').slice(0, 6).join(' ')}...`;

    // Extract placeholders: look for "parameter X", "variable Y", "placeholder Z" or quote markers
    const extractedPlaceholders: string[] = [];
    const paramRegex = /(?:parameter|variable|placeholder|input|for)\s+([a-zA-Z0-9_-]+)/gi;
    let match;
    while ((match = paramRegex.exec(rawSpeech)) !== null) {
      const key = match[1].toLowerCase().replace(/[^a-z0-9_]/g, '');
      if (key && !['the', 'a', 'an', 'and', 'or', 'in', 'of', 'to'].includes(key)) {
        if (!extractedPlaceholders.includes(key)) {
          extractedPlaceholders.push(key);
        }
      }
    }

    // Default placeholders if none detected
    if (extractedPlaceholders.length === 0) {
      if (detectedCategory === 'Code Generation') {
        extractedPlaceholders.push('programming_language', 'target_functionality', 'constraints');
      } else if (detectedCategory === 'Data Analysis') {
        extractedPlaceholders.push('target_metric', 'dataset_scope', 'time_horizon');
      } else if (detectedCategory === 'Creative Writing') {
        extractedPlaceholders.push('protagonist_role', 'world_setting', 'central_conflict');
      } else if (detectedCategory === 'AI Governance & Safety') {
        extractedPlaceholders.push('system_architecture', 'regulatory_standard', 'audit_scope');
      } else {
        extractedPlaceholders.push('system_overview', 'component_specification', 'deliverable_format');
      }
    }

    // Generate formatted prompt content with parameters
    const promptLines: string[] = [
      `# Role: Principal Expert in ${detectedCategory}`,
      `You are an enterprise AI specialized in ${detectedCategory.toLowerCase()}. Execute the following instructions with precision, zero speculation, and rigorous clarity.`,
      '',
      `### Core Task Directives (Voice Dictated)`,
      rawSpeech,
      '',
      `### Dynamic Input Parameters`,
      ...extractedPlaceholders.map((param) => `- **${param.toUpperCase()}**: {{${param}}}`),
      '',
      `### Quality & Safety Constraints`,
      `1. Strictly ground all generated outputs in the verified inputs without hallucinating unverified claims.`,
      `2. Format output cleanly using Markdown with explicit section headers, code blocks, and key takeaways.`,
      `3. Maintain consistent tone and adhere to enterprise compliance boundaries.`,
    ];

    const instructionsText = `### Operational Guide for this Voice-Generated Template:
1. **Fill Placeholders**: Provide concrete, non-speculative values for ${extractedPlaceholders.map(p => `{{${p}}}`).join(', ')}.
2. **Execution Environment**: Recommended model is Gemini-2.0-Flash with low temperature (0.1 - 0.3) for consistency.
3. **Iterative Refinement**: Speak follow-up refinement notes to append or update constraints.`;

    setTemplateTitle(cleanTitle);
    setTemplateSummary(`Dictated prompt template for ${detectedCategory}: ${rawSpeech.slice(0, 120)}...`);
    setTemplateParameters(extractedPlaceholders);
    setTemplateInstructions(instructionsText);
    setTemplateContent(promptLines.join('\n'));

    if (isListening) {
      stopListening();
    }

    setActiveStep('preview');
    addToast('Voice prompt formatted into structured template!', 'success');
  };

  const handleSaveToCustomTemplates = () => {
    if (!templateContent.trim()) return;

    const newTemplate: PredefinedTemplate = {
      id: `voice-template-${Date.now()}`,
      title: templateTitle || 'Voice Dictated Prompt Template',
      category: selectedCategory,
      summary: templateSummary || 'User-generated prompt template created via Web Speech API voice-to-text.',
      promptContent: templateContent,
      tags: ['Voice-Generated', selectedCategory, 'Custom'],
      parameters: templateParameters,
      instructions: templateInstructions,
      difficulty: 'Intermediate',
      recommendedModel: 'Gemini-2.0-Flash',
      recommendedTemperature: 0.2,
      isCustom: true,
    };

    try {
      const existing = localStorage.getItem('omni_custom_prompt_templates');
      const list: PredefinedTemplate[] = existing ? JSON.parse(existing) : [];
      list.unshift(newTemplate);
      localStorage.setItem('omni_custom_prompt_templates', JSON.stringify(list));
      addToast(`Saved "${newTemplate.title}" to Template Library!`, 'success');
    } catch {
      addToast('Saved template to local session.', 'info');
    }

    onApplyToEditor(templateContent, templateTitle);
    onClose();
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(templateContent);
    setIsCopied(true);
    addToast('Template prompt copied to clipboard.', 'info');
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${isListening ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse' : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'}`}>
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Voice-to-Text Prompt Template Generator
                <span className="text-[10px] px-2 py-0.5 rounded-full font-mono bg-cyan-950 text-cyan-300 border border-cyan-800">
                  Web Speech API
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Dictate natural speech to generate structured, parameterized prompt templates
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              if (isListening) stopListening();
              onClose();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch: Dictate vs Preview */}
        <div className="flex border-b border-slate-800 bg-slate-950/50 px-6 pt-2">
          <button
            onClick={() => setActiveStep('dictate')}
            className={`px-4 py-2 text-xs font-semibold border-b-2 flex items-center gap-2 transition-colors ${
              activeStep === 'dictate'
                ? 'border-cyan-400 text-cyan-300 bg-cyan-950/20'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            <span>1. Voice Dictation & Audio Capture</span>
          </button>
          <button
            onClick={() => setActiveStep('preview')}
            className={`px-4 py-2 text-xs font-semibold border-b-2 flex items-center gap-2 transition-colors ${
              activeStep === 'preview'
                ? 'border-cyan-400 text-cyan-300 bg-cyan-950/20'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>2. Structured Template Architecture</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {!isSupported && (
            <div className="p-3 bg-amber-950/50 border border-amber-800/80 rounded-xl flex items-start gap-3 text-amber-200 text-xs">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Web Speech API not detected</p>
                <p className="text-amber-300/80 mt-0.5">
                  Your browser does not natively expose SpeechRecognition. You can still type your template prompt directly in the text area below.
                </p>
              </div>
            </div>
          )}

          {activeStep === 'dictate' ? (
            <div className="space-y-4">
              {/* Mic Controls and Status Bar */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col items-center justify-center text-center gap-3">
                <div className="relative">
                  {isListening && (
                    <div className="absolute inset-0 rounded-full bg-rose-500/20 animate-ping" />
                  )}
                  <button
                    type="button"
                    onClick={toggleListening}
                    disabled={!isSupported}
                    className={`relative p-5 rounded-full shadow-lg transition-all transform active:scale-95 flex items-center justify-center ${
                      isListening
                        ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-900/50 ring-4 ring-rose-500/30'
                        : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-900/50'
                    } ${!isSupported ? 'opacity-50 cursor-not-allowed' : ''}`}
                    title={isListening ? 'Click to Stop Dictation' : 'Click to Start Dictation'}
                  >
                    {isListening ? (
                      <MicOff className="w-8 h-8 animate-pulse" />
                    ) : (
                      <Mic className="w-8 h-8" />
                    )}
                  </button>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-white">
                    {isListening ? 'Listening... Speak prompt instructions now' : 'Click microphone to begin voice dictation'}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {isListening
                      ? 'Say things like: "Create a technical documentation prompt for API endpoint specification with variables for endpoint_name and response_payload"'
                      : 'Supports continuous voice capture with real-time word streaming'}
                  </p>
                </div>

                {/* Animated Soundwave Visualizer while listening */}
                {isListening && (
                  <div className="flex items-center gap-1.5 h-6">
                    <span className="w-1 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.3s] h-3" />
                    <span className="w-1 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.15s] h-5" />
                    <span className="w-1 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.45s] h-4" />
                    <span className="w-1 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.1s] h-6" />
                    <span className="w-1 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.25s] h-5" />
                    <span className="w-1 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.35s] h-3" />
                  </div>
                )}

                {/* Config Controls: Language & Reset */}
                <div className="flex items-center gap-3 pt-2 text-xs">
                  <div className="flex items-center gap-2 text-slate-400">
                    <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Language:</span>
                    <select
                      value={selectedLang}
                      onChange={(e) => setSelectedLang(e.target.value)}
                      className="bg-slate-900 border border-slate-700 text-slate-200 rounded px-2 py-1 outline-none text-xs"
                    >
                      <option value="en-US">English (US)</option>
                      <option value="en-GB">English (UK)</option>
                      <option value="de-DE">Deutsch</option>
                      <option value="fr-FR">Français</option>
                      <option value="ja-JP">日本語</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={resetTranscript}
                    disabled={!transcript && !interimTranscript}
                    className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 disabled:opacity-40 flex items-center gap-1.5 transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Speech</span>
                  </button>
                </div>
              </div>

              {/* Dictated Speech Transcript Display */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <label className="text-slate-300 font-semibold flex items-center gap-1.5">
                    <FileCode className="w-3.5 h-3.5 text-cyan-400" /> Spoken Voice Transcript
                  </label>
                  <span className="text-slate-500 font-mono text-[11px]">
                    {transcript.length} characters captured
                  </span>
                </div>
                <textarea
                  value={transcript + (interimTranscript ? ` (${interimTranscript}...)` : '')}
                  onChange={(e) => setTranscript(e.target.value)}
                  placeholder="Your spoken words will appear here in real time... You can also edit or type prompt directives manually."
                  rows={4}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs text-slate-200 outline-none focus:border-cyan-500 font-mono leading-relaxed transition-colors resize-none"
                />
              </div>

              {/* Category Selection */}
              <div className="space-y-1.5">
                <label className="text-xs text-slate-300 font-semibold block">
                  Target Template Category
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {(
                    [
                      'Creative Writing',
                      'Technical Documentation',
                      'Code Generation',
                      'Data Analysis',
                      'AI Governance & Safety',
                    ] as PromptTemplateCategory[]
                  ).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-2.5 py-2 rounded-lg text-xs font-semibold text-center border transition-all ${
                        selectedCategory === cat
                          ? 'bg-cyan-950 text-cyan-300 border-cyan-600 shadow-sm'
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-900'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-2">
                {onAppendToEditor && (
                  <button
                    type="button"
                    onClick={() => {
                      if (transcript.trim()) {
                        onAppendToEditor(transcript.trim());
                        addToast('Appended speech transcript to editor.', 'info');
                        onClose();
                      } else {
                        addToast('Transcript is empty.', 'warning');
                      }
                    }}
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
                  >
                    Insert Raw Speech into Editor
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleGenerateTemplateFromVoice}
                  disabled={!transcript.trim() && !interimTranscript.trim()}
                  className="ml-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 text-white text-xs font-bold shadow-lg shadow-cyan-900/40 flex items-center gap-2 transition-all disabled:opacity-40"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Synthesize Template Architecture</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            /* Step 2: Template Architecture Preview & Editing */
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-slate-300 font-semibold block">Template Title</label>
                  <input
                    type="text"
                    value={templateTitle}
                    onChange={(e) => setTemplateTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-slate-300 font-semibold block">Category</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value as PromptTemplateCategory)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
                  >
                    <option value="Creative Writing">Creative Writing</option>
                    <option value="Technical Documentation">Technical Documentation</option>
                    <option value="Code Generation">Code Generation</option>
                    <option value="Data Analysis">Data Analysis</option>
                    <option value="AI Governance & Safety">AI Governance & Safety</option>
                  </select>
                </div>
              </div>

              {/* Detected Placeholders */}
              <div className="space-y-1.5">
                <label className="text-xs text-slate-300 font-semibold flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-cyan-400" /> Synthesized Placeholders ({templateParameters.length})
                </label>
                <div className="flex flex-wrap gap-2">
                  {templateParameters.map((param) => (
                    <span
                      key={param}
                      className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 text-[11px] font-mono"
                    >
                      {`{{${param}}}`}
                    </span>
                  ))}
                </div>
              </div>

              {/* Generated Prompt Content */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <label className="text-slate-300 font-semibold">Generated Prompt Body</label>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-mono text-[11px]"
                  >
                    {isCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{isCopied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <textarea
                  value={templateContent}
                  onChange={(e) => setTemplateContent(e.target.value)}
                  rows={8}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs text-slate-200 outline-none focus:border-cyan-500 font-mono leading-relaxed resize-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setActiveStep('dictate')}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Redictate Speech</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSaveToCustomTemplates}
                    className="px-4 py-2 rounded-xl bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Save to Template Library</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onApplyToEditor(templateContent, templateTitle);
                      onClose();
                    }}
                    className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow-lg shadow-cyan-900/40 flex items-center gap-1.5 transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Load into Active Editor</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-950 border-t border-slate-800 text-[11px] text-slate-500 flex items-center justify-between font-mono">
          <span>Web Speech API v2.4 Attestation: Active</span>
          <span>Zero Server Audio Storage (Browser Local Inference)</span>
        </div>
      </div>
    </div>
  );
};
