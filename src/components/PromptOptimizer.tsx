import React, { useState } from 'react';
import { Sparkles, ArrowRight, Save, Play, RefreshCw, CheckCircle2, AlertTriangle, Info, Bot } from 'lucide-react';
import { analyzePromptComplexity, PromptAnalysisResult } from '../services/ai';
import { Persona, PromptTemplate } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { generateId } from '../utils';

interface PromptOptimizerProps {
  personas: Persona[];
  onSaveAsTemplate: (template: PromptTemplate) => void;
}

export default function PromptOptimizer({ personas, onSaveAsTemplate }: PromptOptimizerProps) {
  const [inputPrompt, setInputPrompt] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<PromptAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Use the Expert Persona
  const expertPersona = personas.find(p => p.name.includes('Prompt Architect')) || 
                        personas[0];

  const handleAnalyze = async () => {
    if (!inputPrompt.trim()) return;
    
    setIsAnalyzing(true);
    setError(null);
    setAnalysisResult(null);
    
    try {
      const result = await analyzePromptComplexity(inputPrompt, expertPersona, []);
      if (result) {
        setAnalysisResult(result);
      } else {
        setError('Failed to analyze the prompt. The AI returned an empty response.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleApplySuggestion = (original: string, improved: string) => {
    setInputPrompt(prev => prev.replace(original, improved));
  };

  const handleSaveToLibrary = () => {
    if (!inputPrompt.trim()) return;
    
    const newTemplate: PromptTemplate = {
      id: generateId(),
      name: 'Optimized Prompt',
      category: 'Optimized',
      description: 'A prompt refined using the Prompt Optimizer.',
      versions: [
        {
          id: generateId(),
          content: inputPrompt,
          timestamp: Date.now(),
          description: 'Initial optimized version',
        }
      ],
      currentVersionId: '',
    };
    newTemplate.currentVersionId = newTemplate.versions[0].id;
    
    onSaveAsTemplate(newTemplate);
  };

  return (
    <div className="flex flex-col h-full bg-zinc-50 overflow-hidden">
      <div className="flex-none p-6 bg-white border-b border-zinc-200">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-zinc-900 tracking-tight flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-indigo-600" />
              Prompt Optimizer
            </h1>
            <p className="text-sm text-zinc-500 mt-1">
              Analyze your prompts for clarity, conciseness, and effectiveness with our Expert Prompt Engineer.
            </p>
          </div>
          {expertPersona && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold border border-indigo-100">
              <Bot className="w-4 h-4" />
              Powered by: {expertPersona.name}
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
          
          {/* Left Column: Input */}
          <div className="flex flex-col gap-4">
            <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-4 flex flex-col h-full">
              <label className="text-sm font-bold text-zinc-800 mb-2 block">
                Your Prompt
              </label>
              <textarea
                value={inputPrompt}
                onChange={(e) => setInputPrompt(e.target.value)}
                placeholder="Paste your prompt here... e.g. 'Write a story about a dog'"
                className="flex-1 w-full bg-zinc-50 border border-zinc-200 rounded-lg p-4 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              />
              <div className="mt-4 flex items-center gap-3">
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || !inputPrompt.trim()}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition"
                >
                  {isAnalyzing ? (
                    <><RefreshCw className="w-4 h-4 animate-spin" /> Analyzing...</>
                  ) : (
                    <><Sparkles className="w-4 h-4" /> Analyze & Optimize</>
                  )}
                </button>
                <button
                  onClick={handleSaveToLibrary}
                  disabled={!inputPrompt.trim()}
                  className="bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 text-white font-bold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition"
                  title="Save as Template"
                >
                  <Save className="w-4 h-4" /> Save Template
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Analysis Results */}
          <div className="flex flex-col gap-4 h-full">
            {error && (
              <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-200 text-sm font-medium flex gap-2">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                {error}
              </div>
            )}
            
            {!analysisResult && !isAnalyzing && !error && (
              <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-8 flex flex-col items-center justify-center text-center h-full text-zinc-500">
                <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mb-4">
                  <Bot className="w-8 h-8 text-zinc-400" />
                </div>
                <h3 className="font-bold text-zinc-900 mb-2">Ready to Analyze</h3>
                <p className="text-sm max-w-sm">
                  Enter your prompt on the left and click Analyze. The Expert Prompt Engineer will review it for clarity, structure, and effectiveness.
                </p>
              </div>
            )}

            {isAnalyzing && (
              <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-8 flex flex-col items-center justify-center text-center h-full text-zinc-500">
                <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin mb-4" />
                <h3 className="font-bold text-zinc-900 mb-2">Expert is Reviewing...</h3>
                <p className="text-sm">Evaluating ambiguity, structure, and providing actionable suggestions.</p>
              </div>
            )}

            <AnimatePresence>
              {analysisResult && !isAnalyzing && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden flex flex-col h-full"
                >
                  <div className="p-4 border-b border-zinc-100 bg-zinc-50/50 flex items-center justify-between">
                    <h3 className="font-black text-zinc-900">Analysis Results</h3>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">Overall Score</span>
                      <span className={`px-2 py-1 rounded font-black text-sm ${
                        (analysisResult.score || 0) >= 80 ? 'bg-green-100 text-green-700' :
                        (analysisResult.score || 0) >= 50 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {analysisResult.score || 0}/100
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-4 overflow-auto flex-1 space-y-6">
                    {/* Scores */}
                    <div className="grid grid-cols-3 gap-3">
                      <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-100 text-center">
                        <div className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider mb-1">Clarity</div>
                        <div className="text-lg font-black text-zinc-800">{analysisResult.ambiguityScore || 0}</div>
                      </div>
                      <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-100 text-center">
                        <div className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider mb-1">Completeness</div>
                        <div className="text-lg font-black text-zinc-800">{analysisResult.missingInfoScore || 0}</div>
                      </div>
                      <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-100 text-center">
                        <div className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider mb-1">Objectivity</div>
                        <div className="text-lg font-black text-zinc-800">{analysisResult.biasScore || 0}</div>
                      </div>
                    </div>

                    {/* Feedback */}
                    <div>
                      <h4 className="text-sm font-bold text-zinc-900 mb-2 flex items-center gap-2">
                        <Info className="w-4 h-4 text-indigo-500" />
                        Expert Feedback
                      </h4>
                      <div className="text-sm text-zinc-600 bg-indigo-50/50 p-4 rounded-lg border border-indigo-100 leading-relaxed">
                        {analysisResult.constructiveFeedback}
                      </div>
                    </div>

                    {/* Issues */}
                    {analysisResult.clarityIssues && analysisResult.clarityIssues.length > 0 && (
                      <div>
                        <h4 className="text-sm font-bold text-zinc-900 mb-2 flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-amber-500" />
                          Identified Issues
                        </h4>
                        <ul className="space-y-2">
                          {analysisResult.clarityIssues.map((issue, idx) => (
                            <li key={idx} className="text-xs text-zinc-700 bg-amber-50/50 p-2.5 rounded border border-amber-100 flex gap-2">
                              <span className="mt-0.5">•</span>
                              <span>{issue}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Suggestions */}
                    {analysisResult.suggestions && analysisResult.suggestions.length > 0 && (
                      <div>
                        <h4 className="text-sm font-bold text-zinc-900 mb-2 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                          Actionable Suggestions
                        </h4>
                        <div className="space-y-3">
                          {analysisResult.suggestions.map((sug, idx) => (
                            <div key={idx} className="border border-zinc-200 rounded-lg overflow-hidden bg-white">
                              <div className="p-3 bg-zinc-50 border-b border-zinc-200">
                                <p className="text-xs text-zinc-600 font-medium">
                                  <span className="font-bold text-zinc-900">Reasoning:</span> {sug.reason}
                                </p>
                              </div>
                              <div className="p-3 grid grid-cols-[1fr_auto_1fr] gap-3 items-center">
                                <div className="text-xs text-red-600 bg-red-50 p-2 rounded line-through break-words font-mono">
                                  {sug.original}
                                </div>
                                <ArrowRight className="w-4 h-4 text-zinc-400 shrink-0" />
                                <div className="text-xs text-green-700 bg-green-50 p-2 rounded break-words font-mono font-medium">
                                  {sug.improved}
                                </div>
                              </div>
                              <div className="p-2 border-t border-zinc-100 bg-zinc-50 flex justify-end">
                                <button
                                  onClick={() => handleApplySuggestion(sug.original, sug.improved)}
                                  className="text-[10px] font-bold uppercase tracking-wider bg-zinc-900 text-white px-3 py-1.5 rounded hover:bg-zinc-800 transition"
                                >
                                  Apply Fix
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </div>
    </div>
  );
}
