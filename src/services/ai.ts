import { GoogleGenAI, ThinkingLevel, Modality } from "@google/genai";
import { Persona, ExecutionOptions } from "../types";

export async function getPromptSuggestions(
  prompt: string,
  category: string,
  personas: Persona[],
  activePersona?: Persona | null,
  previousVersions?: string[],
  refinementExamples?: { promptInput: string; refinedOutput: string }[]
): Promise<string[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return ["API key not configured. Please set GEMINI_API_KEY."];

  try {
    const ai = new GoogleGenAI({ apiKey });
    const personaList = personas
      .map((p) => `- ${p.name}: ${p.description}`)
      .join("\n");
    let personaInstruction = `Consider suggesting a relevant persona from the following list to inject into the prompt if it fits the category well:\n${personaList}`;

    if (activePersona) {
      personaInstruction = `IMPORTANT: You must act as the following persona when providing suggestions:\nRole: ${activePersona.name}\nDescription: ${activePersona.description}\nTone: ${activePersona.tone}${activePersona.principles ? `\nGuiding Principles & Constraints: ${activePersona.principles}` : ""}\nAdopt this persona's perspective, tone, and constraints in your suggested prompts.`;
    }

    let historyContext = "";
    if (previousVersions && previousVersions.length > 0) {
      historyContext = `\nContext of Previous Iterations:\n`;
      previousVersions.forEach((v, index) => {
        historyContext += `Version ${index + 1}:\n${v}\n\n`;
      });
      historyContext += `The user has evolved the prompt to the current version. Analyze the progression and provide suggestions that build upon or fix shortcomings in the current version based on past changes.\n`;
    }

    let examplesContext = "";
    if (refinementExamples && refinementExamples.length > 0) {
      examplesContext = `\nDesired Refinement Style Examples:\nHere are examples of how the user likes to refine draft prompts into polished templates. Observe the tone, structure, added variables, and depth, and apply this EXACT style when generating your 3 suggestions:\n`;
      refinementExamples.forEach((ex, index) => {
        examplesContext += `Example ${index + 1}:\n- Input Draft: "${ex.promptInput}"\n- Desired Refined Template: "${ex.refinedOutput}"\n\n`;
      });
    }

    const contents = `Analyze this prompt template (Category: ${category}) and suggest 3 improved, more advanced versions of it. 
Keep existing {{variables}} and add useful new variables (using {{variable_name}} syntax) if they would help.
${historyContext}
${personaInstruction}
${examplesContext}

Return ONLY a JSON array of strings.

Current Prompt:
${prompt}`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents,
      config: {
        responseMimeType: "application/json",
      },
    });
    const text = response.text;
    if (!text) return [];
    return JSON.parse(text);
  } catch (e) {
    console.error(e);
    return ["Failed to get suggestions. Please try again later."];
  }
}

export interface RunPromptResult {
  text?: string;
  imageUrl?: string;
  audioUrl?: string;
  error?: string;
}

export interface PromptAnalysisResult {
  score: number; // 0-100 indicating overall clarity and effectiveness
  ambiguityScore: number; // 0-100 (high is good, i.e., low ambiguity)
  missingInfoScore: number; // 0-100 (high is good, i.e., complete)
  biasScore: number; // 0-100 (high is good, i.e., no negative bias)
  constructiveFeedback: string; // constructive feedback on how to improve
  clarityIssues: string[]; // specific issue descriptions (including category name like [Bias] or [Missing Info])
  suggestions: { original: string; improved: string; reason: string; category?: string }[];
}

export async function analyzePromptComplexity(
  prompt: string,
  activePersona?: Persona | null,
  previousVersions?: string[]
): Promise<PromptAnalysisResult | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const ai = new GoogleGenAI({ 
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    let personaInstruction = "";
    if (activePersona) {
      personaInstruction = `\n\nIMPORTANT: You must act as the following persona when analyzing the prompt:\nRole: ${activePersona.name}\nDescription: ${activePersona.description}\nTone: ${activePersona.tone}${activePersona.principles ? `\nGuiding Principles & Constraints: ${activePersona.principles}` : ""}\nEvaluate the prompt according to this persona's strict standards.`;
    }

    let historyContext = "";
    if (previousVersions && previousVersions.length > 0) {
      historyContext = `\n\nContext of Previous Iterations:\n`;
      previousVersions.forEach((v, index) => {
        historyContext += `Version ${index + 1}:\n${v}\n\n`;
      });
      historyContext += `Take into account the evolution of the prompt. Identify if recent changes introduced new ambiguities.`;
    }

    const contents = `Evaluate the following prompt for effectiveness. You must evaluate against these three specific dimensions:
1. **Ambiguity**: Look for vague instructions, subjective descriptors without guidelines, ambiguous roles, or unclear formats.
2. **Missing Information & Structure**: Check if necessary placeholders, source data references, target word counts, specific schemas/formats, edge case handling, or step-by-step procedures are missing. You must analyze the active prompt and suggest specific structural improvements, such as converting standard flat text instructions into Markdown-formatted 'Constraint Sections' (e.g. using '### CONSTRAINTS' or '### GUIDELINES' headers with structured bullet points) for better model adherence, execution control, and formatting rigidity.
3. **Negative Bias**: Look for stereotyping, pre-judgments, gendered assumptions, biased examples, aggressive/demanding phrasing, or potentially abusive/offensive presuppositions.

${personaInstruction}
${historyContext}

Your response must be a valid JSON object matching this schema exactly. Do not output markdown code blocks or extra text outside the JSON:
{
  "score": number (0-100, overall effectiveness),
  "ambiguityScore": number (0-100, where 100 means low/no ambiguity),
  "missingInfoScore": number (0-100, where 100 means fully comprehensive/no missing info),
  "biasScore": number (0-100, where 100 means clean and free of negative bias),
  "constructiveFeedback": "Constructive, supportive markdown/text feedback summarizing the strengths and highlighting direct ways to improve.",
  "clarityIssues": ["issue description labeled with category, e.g. '[Ambiguity] The term \"good style\" is too subjective. Define \"good\".'", "'[Missing Info] There is no target output size or format defined.'"],
  "suggestions": [
     {
       "original": "original confusing or biased text fragment",
       "improved": "clearer, more specific or fairer rewritten text fragment",
       "reason": "explanation of why it improves the prompt in terms of clear instructing, context completeness, or bias mitigation",
       "category": "ambiguity" or "missing_info" or "bias"
     }
  ]
}

Prompt to analyze:
"""
${prompt}
"""`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (e) {
    console.error(e);
    return null;
  }
}

export async function evaluateTestCaseWithAI(
  output: string,
  expectedCriteria: string
): Promise<boolean> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return false;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `Evaluate the following output based on the expected criteria.
Return ONLY a valid JSON object matching this schema: {"pass": boolean}.

Expected Criteria: ${expectedCriteria}
Output to evaluate: ${output}`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    if (!text) return false;
    const res = JSON.parse(text);
    return res.pass === true;
  } catch(e) {
    console.error(e);
    return false;
  }
}

export async function generateTemplateFromGoal(
  goal: string,
): Promise<{ content: string; validations: Record<string, any> } | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("API key not configured.");

  try {
    const ai = new GoogleGenAI({ apiKey });
    const contents = `Create a structured prompt template based on the following general goal.
Goal: "${goal}"

The prompt template must include handlebars variables like {{variable_name}} for the user to fill in.
For example, if the goal is 'write a blog post about AI', the template should include placeholders for title, audience, key points, tone, and desired length.

Return a JSON object matching this schema:
{
  "content": "The generated prompt text with {{placeholders}}",
  "validations": {
    "variable_name": {
      "type": "text|number|enum",
      "required": true|false,
      "defaultValue": "optional default",
      "maxLength": 100
    }
  }
}
Return ONLY valid JSON.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents,
      config: {
        responseMimeType: "application/json",
      },
    });
    const text = response.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (e) {
    console.error(e);
    return null;
  }
}

export interface ToneAdjustmentResult {
  adjustedPrompt: string;
  explanation: string;
}

export async function adjustPromptTone(
  prompt: string,
  tone: string
): Promise<ToneAdjustmentResult | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const contents = `You are a prompt engineering expert. 
The user wants to adjust the given prompt template to produce output in a specifically selected tone.
The selected tone is: "${tone}".

Please:
1. Rewrite/modify the instructions in the prompt template to ensure that whatever AI runs this prompt will output text in a "${tone}" tone. Keep existing variables (in the form of {{variable_name}}) intact, but you can add formatting, stylistic instructions, and guidance.
2. Provide a brief explanation of the modifications you made to align it with the "${tone}" tone.

Return a valid JSON object matching this schema exactly. Do not output markdown code blocks or extra text outside the JSON:
{
  "adjustedPrompt": "the complete rewritten prompt template with the original variables preserved",
  "explanation": "a concise, professional bulleted or paragraph explanation of the stylistic guidelines and prompt structure changes made"
}

Prompt template to adjust:
"""
${prompt}
"""`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (e) {
    console.error(e);
    return null;
  }
}

export interface ContextualExpansionSuggestion {
  id: string;
  category: string;
  suggestionText: string;
  textToAppendOrInsert: string;
}

export async function expandPromptContext(
  prompt: string
): Promise<ContextualExpansionSuggestion[] | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const contents = `You are an expert prompt architect. 
Analyze the following basic prompt template and suggest 3 to 4 distinct pieces of contextual expansions, background information, constraints, target audience details, or formatting details that could improve the prompt's clarity, depth, and overall effectiveness.

For each suggestion, provide a clear category, the explanation of the suggestion, and a concrete text fragment (including variables if appropriate) that can be appended or inserted into the user's prompt to enforce that suggestion.

Return a valid JSON array of objects matching this schema exactly. Do not output markdown code blocks or extra text outside the JSON:
[
  {
    "id": "string (unique random slug)",
    "category": "string (e.g., 'Target Audience', 'Context & Background', 'Constraints', 'Output Format & Style')",
    "suggestionText": "string (explanation of why this addition benefits the prompt and what it adds)",
    "textToAppendOrInsert": "string (the clean, ready-to-inject text block or guidelines paragraph to append/insert, e.g., '### TARGET AUDIENCE\\nThe target audience consists of...' or '### CONSTRAINTS\\n- Make sure to...')"
  }
]

Prompt template to analyze:
"""
${prompt}
"""`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (e) {
    console.error(e);
    return null;
  }
}

export async function runPrompt(
  prompt: string,
  options?: ExecutionOptions,
): Promise<RunPromptResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey)
    return { error: "API key not configured. Please set GEMINI_API_KEY." };

  try {
    const ai = new GoogleGenAI({ apiKey });
    const modality = options?.modality || "text";

    const imageRegex = /data:(image\/[^;]+);base64,([a-zA-Z0-9+/=]+)/g;
    const parts: any[] = [];
    let textPrompt = prompt;
    let match;
    while ((match = imageRegex.exec(prompt)) !== null) {
      parts.push({ inlineData: { mimeType: match[1], data: match[2] } });
    }
    textPrompt = prompt.replace(imageRegex, "").trim();

    if (modality === "text") {
      if (textPrompt) parts.push({ text: textPrompt });
      const model = options?.model || "gemini-3.1-pro-preview"; // Upgraded default model
      const config: any = {};

      if (options?.thinkingLevel === "high") {
        config.thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
      }
      if (options?.useSearch) {
        config.tools = [{ googleSearch: {} }];
      }
      if (options?.temperature !== undefined) {
        config.temperature = options.temperature;
      }
      if (options?.maxOutputTokens !== undefined) {
        config.maxOutputTokens = options.maxOutputTokens;
      }
      if (options?.topP !== undefined) {
        config.topP = options.topP;
      }

      const response = await ai.models.generateContent({
        model,
        contents: parts.length > 0 ? { parts } : textPrompt,
        config: Object.keys(config).length > 0 ? config : undefined,
      });
      return { text: response.text || "No response generated." };
    } else if (modality === "image") {
      if (textPrompt) parts.push({ text: textPrompt });
      const response = await ai.models.generateContent({
        model: "imagen-3.0-generate-002",
        contents: { parts: parts.length > 0 ? parts : [{ text: textPrompt }] },
        config: {
          imageConfig: {
            aspectRatio: options?.aspectRatio || "1:1",
            imageSize: options?.imageSize || "1K",
          },
        },
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return {
            imageUrl: `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`,
          };
        }
      }
      return { error: "No image generated." };
    } else if (modality === "tts") {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: options?.voiceName || "Kore" },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        return { audioUrl: `data:audio/pcm;rate=24000;base64,${base64Audio}` };
      }
      return { error: "No audio generated." };
    }

    return { error: "Unsupported modality" };
  } catch (e: any) {
    console.error(e);
    return {
      error: e.message || "Failed to run prompt. Please try again later.",
    };
  }
}

export async function generateAutomatedTags(
  name: string,
  content: string,
  category: string
): Promise<string[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return [];

  try {
    const ai = new GoogleGenAI({ 
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    const contents = `You are a prompt cataloging AI assistant.
Analyze the following prompt template and generate a list of 3 to 5 descriptive, high-quality, relevant keyword tags.
These tags will be used to improve searchability and search categorization.
Each tag MUST be a single word or a short 2-word phrase, lowercase, with NO hashes (#), punctuation, or special characters.
Focus on the use case, domain, tone, or formatting structure of the template.

Do NOT output any markdown formatting or preambles. Output ONLY a valid JSON array of strings containing the tags, matching the schema: ["tag1", "tag2", "tag3"]

Template Name: "${name}"
Category: "${category}"
Content:
"""
${content}
"""`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    if (!text) return [];
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? parsed.map((t) => String(t).trim().toLowerCase()) : [];
  } catch (e) {
    console.error("Failed to generate automated tags:", e);
    return [];
  }
}

export async function suggestTemplateCategories(
  name: string,
  content: string,
  existingCategories: string[]
): Promise<string[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return [];

  try {
    const ai = new GoogleGenAI({ 
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    const categoryList = existingCategories
      .filter(c => c && c !== "Uncategorized")
      .map(c => `- ${c}`)
      .join("\n");

    const contents = `You are a professional enterprise ontology and categorization expert.
Given a prompt template's name and its contents, suggest 3 highly appropriate, highly professional categories or sub-categories.

If the prompt template fits perfectly into one of the existing catalog categories listed below, make sure to suggest it! You can also suggest new categories if they are a better match.
Ontologies can use " > " (with spaces) to represent a hierarchy of "Parent Category > Sub-Category" (e.g. "Marketing > Copywriting", "Technical > Documentation", "Financial > G-SIFI compliance", "Legal > Risk Assessment", etc.).

Here are the existing categories in the system:
${categoryList || "(No existing categories defined)"}

Return ONLY a valid JSON array of strings containing your 3 best suggestions, sorted from most relevant to least relevant. Matching the schema: ["CategoryA", "Parent > Sub-CategoryB", "CategoryC"]
Do NOT output any markdown blocks, preambles, or explanations. Just output the raw JSON array.

Template Name: "${name}"
Content:
"""
${content}
"""`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    if (!text) return [];
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? parsed.map((c) => String(c).trim()) : [];
  } catch (e) {
    console.error("Failed to suggest categories:", e);
    return [];
  }
}


export async function generateAlternativePhrasings(
  prompt: string
): Promise<string[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return [];
  try {
    const ai = new GoogleGenAI({ 
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    
    const contents = `You are a prompt engineering expert.
The user has provided a prompt, and you need to generate 5 to 10 alternative phrasings of this prompt.
These variations should explore different tones, levels of detail, and structural approaches while aiming to elicit similar or complementary information from an AI.

Return ONLY a valid JSON array of strings containing the alternative phrasings. Do not output any markdown blocks, preambles, or explanations. Just output the raw JSON array.

Original Prompt:
"""
${prompt}
"""`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    if (!text) return [];
    
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? parsed.map(c => String(c).trim()) : [];
  } catch (e) {
    console.error("Failed to generate alternative phrasings:", e);
    return [];
  }
}
