import React from 'react';
import { BookOpen, Lightbulb, Target, TestTube, RefreshCw, Layers, CheckCircle2, XCircle } from 'lucide-react';

export default function PromptGuide() {
  return (
    <div className="flex-1 overflow-y-auto p-8 bg-zinc-50">
      <div className="max-w-4xl mx-auto space-y-12 pb-20">
        
        {/* Header */}
        <div className="space-y-4">
          <h1 className="text-4xl font-bold text-zinc-900 flex items-center gap-3">
            <BookOpen className="w-10 h-10 text-indigo-600" />
            Advanced Prompt Engineering Guide
          </h1>
          <p className="text-lg text-zinc-600 leading-relaxed">
            A comprehensive manual for designing, testing, and refining Large Language Model (LLM) prompts. 
            Learn advanced techniques and discover how to leverage Prompt Architect's built-in tools for optimal results.
          </p>
        </div>

        {/* Section 1: Advanced Design Techniques */}
        <section className="space-y-6 bg-white p-8 rounded-2xl border border-zinc-200 shadow-sm">
          <h2 className="text-2xl font-bold text-zinc-900 flex items-center gap-2 border-b border-zinc-100 pb-4">
            <Lightbulb className="w-6 h-6 text-amber-500" />
            1. Advanced Design Techniques
          </h2>
          
          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-semibold text-zinc-800 mb-2">Chain-of-Thought (CoT) & Variants</h3>
              <p className="text-zinc-600 mb-4">
                CoT forces the model to break down complex reasoning into intermediate steps before providing a final answer. 
                This significantly reduces hallucinations in logic and math tasks.
              </p>
              <div className="bg-zinc-900 rounded-lg p-4 text-zinc-300 font-mono text-sm">
                <span className="text-emerald-400"># Standard CoT:</span><br/>
                "Solve this math problem. Let's think step by step:"<br/><br/>
                <span className="text-emerald-400"># Few-Shot CoT:</span><br/>
                "Q: If I have 5 apples and eat 2, then buy 3 more, how many do I have?<br/>
                A: Start with 5. Eat 2 = 3. Buy 3 = 6. The answer is 6.<br/>
                Q: [Your actual question here]"
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-zinc-800 mb-2">Few-Shot vs. Zero-Shot</h3>
              <p className="text-zinc-600 mb-4">
                <strong>Zero-shot:</strong> Asking the model to perform a task without examples. Best for simple, well-defined tasks.<br/>
                <strong>Few-shot:</strong> Providing 1-5 examples of the desired input/output format. Crucial for enforcing specific JSON structures, tone, or formatting.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-zinc-800 mb-2">Role-Based Prompting</h3>
              <p className="text-zinc-600 mb-4">
                Assigning a persona helps the model adopt a specific vocabulary, tone, and knowledge boundary.
              </p>
              <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-4 text-indigo-900 text-sm">
                <strong>Pro Tip:</strong> Don't just say "Act as an expert." Define the expert's background, their target audience, and their communication style. <br/>
                <em>Example: "Act as a Senior Cloud Architect explaining Kubernetes to a non-technical CEO. Use analogies and avoid jargon."</em>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Domain-Specific Considerations */}
        <section className="space-y-6 bg-white p-8 rounded-2xl border border-zinc-200 shadow-sm">
          <h2 className="text-2xl font-bold text-zinc-900 flex items-center gap-2 border-b border-zinc-100 pb-4">
            <Target className="w-6 h-6 text-emerald-500" />
            2. Domain-Specific Considerations
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="border border-zinc-200 rounded-xl p-5">
              <h3 className="font-semibold text-zinc-800 mb-2">Technical & Scientific</h3>
              <ul className="list-disc list-inside text-sm text-zinc-600 space-y-2">
                <li>Require citations or step-by-step proofs.</li>
                <li>Specify the exact output format (e.g., "Output ONLY valid Python code, no markdown").</li>
                <li>Use precise terminology to trigger the right latent knowledge.</li>
              </ul>
            </div>
            <div className="border border-zinc-200 rounded-xl p-5">
              <h3 className="font-semibold text-zinc-800 mb-2">Creative & Marketing</h3>
              <ul className="list-disc list-inside text-sm text-zinc-600 space-y-2">
                <li>Define the brand voice (e.g., "witty, concise, professional").</li>
                <li>Provide negative constraints ("Do not use the words 'synergy' or 'innovative'").</li>
                <li>Use temperature parameters (if available) to increase variance.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Section 3: Testing & Evaluation */}
        <section className="space-y-6 bg-white p-8 rounded-2xl border border-zinc-200 shadow-sm">
          <h2 className="text-2xl font-bold text-zinc-900 flex items-center gap-2 border-b border-zinc-100 pb-4">
            <TestTube className="w-6 h-6 text-rose-500" />
            3. Testing and Evaluation
          </h2>
          
          <div className="space-y-4 text-zinc-600">
            <p>A prompt is never finished on the first try. Systematic testing is required:</p>
            <ul className="space-y-3">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>A/B Testing:</strong> Create two versions of a prompt in Prompt Architect. Run the same variables through both and compare the outputs side-by-side.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>Edge Case Handling:</strong> Test your prompt with empty inputs, extremely long inputs, or malicious inputs (prompt injection attempts) to ensure it fails gracefully.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>Bias Detection:</strong> Test with different demographic variables to ensure the model's output remains neutral and fair.</span>
              </li>
            </ul>
          </div>
        </section>

        {/* Section 4: Prompt Architect Features */}
        <section className="space-y-6 bg-zinc-900 p-8 rounded-2xl shadow-lg text-zinc-100">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2 border-b border-zinc-700 pb-4">
            <Layers className="w-6 h-6 text-indigo-400" />
            4. Using Prompt Architect for Production
          </h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-indigo-300 mb-2">Versioning System</h3>
              <p className="text-sm text-zinc-400 mb-4">
                Never lose a good prompt. Prompt Architect automatically saves drafts. When you reach a stable state, click <strong>"Save as Version"</strong>. You can view the history and revert to previous versions at any time using the right sidebar.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-indigo-300 mb-2">Templating & Variables</h3>
              <p className="text-sm text-zinc-400 mb-4">
                Use <code className="bg-zinc-800 px-1 py-0.5 rounded text-indigo-200">{"{{variable_name}}"}</code> to create dynamic templates. Use the <strong>Variable Linking</strong> feature to sync values across multiple instances of the same concept (e.g., linking <code>{"{{target_audience}}"}</code> to <code>{"{{reader_demographic}}"}</code>).
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-indigo-300 mb-2">AI Suggestions</h3>
              <p className="text-sm text-zinc-400 mb-4">
                Stuck on a prompt? Click <strong>"Enhance Prompt"</strong>. The built-in AI will analyze your draft and suggest structural improvements, better constraints, and clearer formatting based on industry best practices.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-indigo-300 mb-2">History & Sharing</h3>
              <p className="text-sm text-zinc-400 mb-4">
                Every generated output can be saved to the <strong>Generation History</strong> for later review. Found the perfect prompt? Use the <strong>Share</strong> button to generate a portable link that imports the template directly into your team's workspace.
              </p>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
