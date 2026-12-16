import React, { useState } from 'react';
import { BookOpen, Copy, CheckCircle2, User, FileText, Lock, List } from 'lucide-react';

const CATEGORIES = [
  {
    id: 'persona',
    title: 'Persona Generation',
    icon: <User className="w-5 h-5 text-blue-500" />,
    features: [
      {
        name: 'Expert Consultant Persona',
        description: 'Instructs the model to adopt the persona of a highly experienced consultant in a specific field, ensuring professional, structured, and insightful advice.',
        template: 'Act as a senior consultant with 20+ years of experience in [FIELD]. Your goal is to provide strategic, actionable advice regarding [TOPIC]. Tone: Professional, objective, and analytical. Format: Use clear headings and bullet points.',
      },
      {
        name: 'Socratic Tutor Persona',
        description: 'Prompts the model to guide the user through learning by asking questions rather than giving direct answers.',
        template: 'You are a Socratic tutor. Never give the student the direct answer to [TOPIC]. Instead, ask probing questions that help them discover the answer themselves. Keep your responses short and focused on one conceptual step at a time.',
      }
    ]
  },
  {
    id: 'formatting',
    title: 'Output Formatting',
    icon: <FileText className="w-5 h-5 text-emerald-500" />,
    features: [
      {
        name: 'Strict JSON Output',
        description: 'Forces the model to return only a valid JSON object matching a specific schema, with no conversational filler.',
        template: 'Output your response ONLY as a valid JSON object conforming to the following schema:\n{\n  "summary": "string",\n  "keyPoints": ["string"],\n  "confidenceScore": "number (0-10)"\n}\nDo not include any markdown formatting blocks, explanations, or conversational text. Output pure JSON only.',
      },
      {
        name: 'Markdown Report Format',
        description: 'Generates a structured executive summary with predefined markdown sections.',
        template: 'Generate an executive report on [TOPIC] using the following exact markdown structure:\n\n# Executive Summary\n[1 paragraph overview]\n\n## Key Findings\n- [Finding 1]\n- [Finding 2]\n\n## Recommendations\n1. [Recommendation 1]\n2. [Recommendation 2]',
      }
    ]
  },
  {
    id: 'constraints',
    title: 'Constraint Setting',
    icon: <Lock className="w-5 h-5 text-rose-500" />,
    features: [
      {
        name: 'Negative Constraints (Do Not...)',
        description: 'Explicitly tells the model what to avoid, reducing hallucinations or off-topic responses.',
        template: 'Analyze the following text: "[TEXT]".\n\nConstraints:\n- DO NOT use jargon or complex terminology.\n- DO NOT introduce any outside information not present in the text.\n- DO NOT write more than 3 sentences.',
      },
      {
        name: 'Tone and Style Bounds',
        description: 'Sets rigid boundaries on the stylistic choices the model can make.',
        template: 'Explain [TOPIC] to the user.\nConstraint: Your tone must be completely neutral. Avoid any adjectives that convey emotion (e.g., "exciting", "unfortunately", "surprisingly"). Stick strictly to the facts.',
      }
    ]
  },
  {
    id: 'examples',
    title: 'Example Provision (Few-Shot)',
    icon: <List className="w-5 h-5 text-amber-500" />,
    features: [
      {
        name: 'Few-Shot Classification',
        description: 'Provides examples of inputs and desired outputs to guide the model in a classification task.',
        template: 'Classify the sentiment of the input text as POSITIVE, NEGATIVE, or NEUTRAL.\n\nExamples:\nInput: "I absolutely loved the service!"\nOutput: POSITIVE\n\nInput: "The food was cold and terrible."\nOutput: NEGATIVE\n\nInput: "I received the package on Tuesday."\nOutput: NEUTRAL\n\nInput: "[USER_INPUT]"\nOutput:',
      },
      {
        name: 'Chain-of-Thought Examples',
        description: 'Provides examples that show the step-by-step reasoning process before arriving at the final answer.',
        template: 'Solve the math problem. Show your work step-by-step.\n\nExample:\nQ: If John has 5 apples and eats 2, then buys 4 more, how many does he have?\nA: Let\'s think step-by-step.\n1. John starts with 5 apples.\n2. He eats 2, so 5 - 2 = 3 apples remaining.\n3. He buys 4 more, so 3 + 4 = 7 apples.\nThe final answer is 7.\n\nQ: [USER_PROBLEM]\nA:',
      }
    ]
  }
];

export default function FeatureLibrary() {
  const [copiedIndex, setCopiedIndex] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(id);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 bg-zinc-50">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="space-y-4">
          <h1 className="text-3xl font-bold text-zinc-900 flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-indigo-600" />
            Advanced Prompt Engineering Library
          </h1>
          <p className="text-zinc-600">
            A curated collection of advanced prompt engineering features, categorized by their primary function.
            Copy and adapt these reusable templates to enhance your prompt designs.
          </p>
        </div>

        <div className="space-y-12">
          {CATEGORIES.map((category) => (
            <div key={category.id} className="space-y-4">
              <h2 className="text-xl font-bold text-zinc-800 flex items-center gap-2 border-b border-zinc-200 pb-2">
                {category.icon}
                {category.title}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {category.features.map((feature, idx) => (
                  <div key={idx} className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col h-full">
                    <h3 className="font-bold text-zinc-900">{feature.name}</h3>
                    <p className="text-sm text-zinc-600 mt-2 mb-4 flex-1">{feature.description}</p>
                    <div className="relative mt-auto">
                      <div className="bg-zinc-950 rounded-lg p-4 font-mono text-xs text-zinc-300 whitespace-pre-wrap">
                        {feature.template}
                      </div>
                      <button
                        onClick={() => handleCopy(feature.template, `${category.id}-${idx}`)}
                        className="absolute top-2 right-2 p-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-md transition-colors"
                        title="Copy Template"
                      >
                        {copiedIndex === `${category.id}-${idx}` ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
