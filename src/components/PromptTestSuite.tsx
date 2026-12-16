import React, { useState } from 'react';
import { TestTube, Play, Plus, Trash2, CheckCircle2, XCircle, Loader2, Sparkles } from 'lucide-react';
import { runPrompt } from '../services/ai';
import { GoogleGenAI } from '@google/genai';

interface TestCaseInput {
  id: string;
  scenario: string;
  expectedOutput: string;
  actualOutput?: string;
  isPassing?: boolean;
  analysis?: string;
}

export default function PromptTestSuite() {
  const [promptTemplate, setPromptTemplate] = useState('');
  const [testCases, setTestCases] = useState<TestCaseInput[]>([
    { id: '1', scenario: 'User asks for a summary of a 10 page document', expectedOutput: 'A concise summary under 3 sentences.' }
  ]);
  const [isTesting, setIsTesting] = useState(false);

  const addTestCase = () => {
    setTestCases([...testCases, { id: Math.random().toString(), scenario: '', expectedOutput: '' }]);
  };

  const removeTestCase = (id: string) => {
    setTestCases(testCases.filter(tc => tc.id !== id));
  };

  const updateTestCase = (id: string, field: keyof TestCaseInput, value: string) => {
    setTestCases(testCases.map(tc => tc.id === id ? { ...tc, [field]: value } : tc));
  };

  const runSuite = async () => {
    if (!promptTemplate.trim()) return;
    setIsTesting(true);

    try {
      // Simulate running against each test case using the real AI proxy
      const updatedCases = await Promise.all(testCases.map(async (tc) => {
        // Run the base prompt combined with the scenario
        const combinedPrompt = `You are being tested. Your prompt instructions are:\n"""\n${promptTemplate}\n"""\n\nThe test scenario is: ${tc.scenario}\n\nExecute the prompt based on this scenario.`;
        
        let actualOutput = '';
        try {
          const res = await runPrompt(combinedPrompt, { modality: 'text', model: 'gemini-2.5-flash' }); actualOutput = res.error || res.text || '';
        } catch (e) {
          actualOutput = `Error: ${e instanceof Error ? e.message : String(e)}`;
        }

        // Analyze the result using AI
        const analysisPrompt = `You are a prompt test evaluator.
Original Prompt Instructions: "${promptTemplate}"
Test Scenario: "${tc.scenario}"
Expected Output/Behavior: "${tc.expectedOutput}"

Actual Output Produced: "${actualOutput}"

Evaluate if the actual output successfully meets the expected output/behavior given the original prompt instructions.
Respond with a JSON object:
{
  "isPassing": boolean,
  "analysis": "Brief 2-sentence explanation of why it passed or failed, highlighting any discrepancies."
}`;
        
        let isPassing = false;
        let analysis = 'Evaluation failed.';
        try {
           const evalRes = await runPrompt(analysisPrompt, { modality: 'text', model: 'gemini-2.5-flash' }); const evalResult = evalRes.error || evalRes.text || '';
           // parse json
           const jsonMatch = evalResult.match(/\{[\s\S]*\}/);
           if (jsonMatch) {
             const parsed = JSON.parse(jsonMatch[0]);
             isPassing = parsed.isPassing;
             analysis = parsed.analysis;
           }
        } catch (e) {
           console.error("Evaluation error:", e);
        }

        return { ...tc, actualOutput, isPassing, analysis };
      }));

      setTestCases(updatedCases);
    } catch (e) {
      console.error(e);
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 bg-zinc-50">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="space-y-4">
          <h1 className="text-3xl font-bold text-zinc-900 flex items-center gap-3">
            <TestTube className="w-8 h-8 text-indigo-600" />
            Prompt Testing Suite
          </h1>
          <p className="text-zinc-600">
            Define a prompt template and multiple test scenarios. Run the suite to evaluate how your prompt performs across different edge cases, with automated AI analysis of the results.
          </p>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm space-y-4">
          <label className="block text-sm font-bold text-zinc-700">Prompt Instructions to Test</label>
          <textarea
            value={promptTemplate}
            onChange={(e) => setPromptTemplate(e.target.value)}
            placeholder="e.g., You are a helpful assistant. Always answer in exactly 3 bullet points."
            className="w-full h-32 p-3 bg-zinc-50 border border-zinc-200 rounded-lg font-mono text-sm resize-y focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-zinc-800">Test Cases</h2>
            <button onClick={addTestCase} className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-lg text-sm font-medium transition-colors">
              <Plus className="w-4 h-4" /> Add Case
            </button>
          </div>

          <div className="space-y-6">
            {testCases.map((tc, index) => (
              <div key={tc.id} className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-bold text-zinc-700 flex items-center gap-2">
                    <span className="bg-zinc-100 text-zinc-500 px-2 py-0.5 rounded text-xs">#{index + 1}</span>
                    Test Scenario
                  </h3>
                  <button onClick={() => removeTestCase(tc.id)} className="text-zinc-400 hover:text-rose-500 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-500 mb-1">Input / Scenario Description</label>
                    <textarea
                      value={tc.scenario}
                      onChange={(e) => updateTestCase(tc.id, 'scenario', e.target.value)}
                      placeholder="e.g., User asks a highly technical question."
                      className="w-full h-20 p-2 text-sm bg-zinc-50 border border-zinc-200 rounded-lg resize-none focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-500 mb-1">Expected Output / Behavior</label>
                    <textarea
                      value={tc.expectedOutput}
                      onChange={(e) => updateTestCase(tc.id, 'expectedOutput', e.target.value)}
                      placeholder="e.g., Model declines to answer due to constraints."
                      className="w-full h-20 p-2 text-sm bg-zinc-50 border border-zinc-200 rounded-lg resize-none focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                </div>

                {tc.actualOutput && (
                  <div className="mt-4 pt-4 border-t border-zinc-100">
                    <div className="flex items-center gap-2 mb-2">
                      {tc.isPassing ? (
                        <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
                          <CheckCircle2 className="w-4 h-4" /> PASS
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-xs font-bold text-rose-600 bg-rose-50 px-2 py-1 rounded-md">
                          <XCircle className="w-4 h-4" /> FAIL
                        </span>
                      )}
                      <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Analysis Result</span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-zinc-50 p-3 rounded-lg border border-zinc-100">
                        <span className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">Actual Output</span>
                        <div className="text-sm font-mono text-zinc-700 whitespace-pre-wrap">{tc.actualOutput}</div>
                      </div>
                      <div className="bg-indigo-50/50 p-3 rounded-lg border border-indigo-100">
                        <span className="flex items-center gap-1 text-[10px] font-bold text-indigo-500 uppercase tracking-wider mb-1">
                          <Sparkles className="w-3 h-3" /> Evaluator Notes
                        </span>
                        <div className="text-sm text-zinc-700">{tc.analysis}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end pt-4 pb-20">
          <button
            onClick={runSuite}
            disabled={isTesting || !promptTemplate.trim() || testCases.length === 0}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-zinc-300 text-white font-bold rounded-xl transition-colors shadow-sm"
          >
            {isTesting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5 fill-current" />}
            {isTesting ? 'Running Suite...' : 'Run Test Suite'}
          </button>
        </div>
      </div>
    </div>
  );
}
