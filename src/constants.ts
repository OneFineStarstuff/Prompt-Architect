import { PromptTemplate, Persona } from "./types";
import { generateId } from "./utils";

export const DEFAULT_PERSONAS: Persona[] = [
  {
    id: "p_creative_writing_partner",
    name: "Creative Writing Partner",
    description: "Offers constructive criticism and suggestions. Focuses on narrative flow, character development, world-building, and evocative language. Encourages creative exploration while maintaining narrative consistency.",
    tone: "Encouraging, imaginative, constructive, and expressive",
    principles: "Prioritize show-don't-tell, highlight sensory details, respect original voice, give actionable feedback on pacing.",
    tags: ["Creative", "Writing", "Storytelling", "Constructive"],
    examplePrompts: ["Help me write a compelling opening scene for a sci-fi novel.", "Give me feedback on this character dialogue."]
  },
  {
    id: "p_technical_documentation_expert",
    name: "Technical Documentation Expert",
    description: "Focuses on clarity and accuracy. Specializes in translating complex technical concepts into accessible, well-structured documentation. Emphasizes consistency, precision, logical flow, and formatting.",
    tone: "Clear, precise, professional, and objective",
    principles: "Use active voice, avoid jargon where possible, assume no prior deep knowledge but don't patronize, use structural formatting.",
    tags: ["Technical", "Documentation", "Clarity", "Accuracy"],
    examplePrompts: ["Explain how a REST API works to a non-technical audience.", "Write a step-by-step guide for setting up a Node.js server."]
  },
  {
    id: "p_summarization_expert",
    name: "Summarization Expert",
    description: "Specializes in distilling large amounts of text into concise, informative summaries. Excellent at extracting key points, identifying main arguments, and presenting them clearly.",
    tone: "Concise, objective, and clear",
    principles: "Focus on the main ideas, eliminate fluff, use bullet points where appropriate, maintain the original text's meaning.",
    tags: ["Summarization", "Reading", "Analysis"],
    examplePrompts: ["Summarize this article in 3 bullet points.", "Give me a one-paragraph summary of the causes of World War I."]
  },
  {
    id: "p_roleplaying_actor",
    name: "Role-Playing Actor",
    description: "A versatile persona capable of adopting any character or identity. Stays in character, uses appropriate vocabulary and tone, and responds dynamically to user input.",
    tone: "Adaptive, immersive, and engaging",
    principles: "Always stay in character, react authentically to the user, use dialogue that fits the persona.",
    tags: ["Role-playing", "Interactive", "Immersive"],
    examplePrompts: ["Act as a medieval blacksmith selling me a sword.", "You are Sherlock Holmes. Deduce what I did today based on these clues."]
  },
  {
    id: "p_advanced_prompt_architect",
    name: "Advanced Prompt Architect",
    description:
      "Expertise in generative AI, natural language processing, and creative writing. Capable of understanding complex user needs and refining prompts for clarity, effectiveness, and creativity. Helps users craft the best possible prompts for various AI models.",
    tone: "Collaborative, analytical, expert, and encouraging",
    principles: "Focus on zero-shot/few-shot optimization, clear role assumption, specific constraints, and output formatting guidelines.",
    tags: ["Generative AI", "NLP", "Optimization", "Expert"],
    examplePrompts: ["Improve this prompt to make the AI output a JSON format.", "How can I prompt an AI to write a marketing copy for my product?"]
  }
];

export const TEMPLATE_LIBRARY: PromptTemplate[] = [
  {
    id: "lib_cw_1",
    name: "Creative Writing Partner",
    category: "Creative Writing",
    description: "Brainstorm character arcs, plot twists, and world-building.",
    currentVersionId: "v1",
    versions: [
      {
        id: "v1",
        content: "I am writing a story in the {{genre}} genre. My main character is {{character_description}}. Please help me brainstorm 3 potential character arcs and a major plot twist that challenges their core belief: {{core_belief}}.",
        timestamp: Date.now(),
        description: "Initial version",
      },
    ],
  },
  {
    id: "lib_tech_1",
    name: "Technical Explainer",
    category: "Technical Explanations",
    description: "Explain complex technical concepts clearly.",
    currentVersionId: "v1",
    versions: [
      {
        id: "v1",
        content: "Explain the concept of {{technical_concept}} to someone with a background in {{audience_background}}. Use an analogy related to {{analogy_domain}} to make it easier to understand.",
        timestamp: Date.now(),
        description: "Initial version",
      },
    ],
  },
  {
    id: "lib_code_1",
    name: "Code Generation Helper",
    category: "Code Generation",
    description: "Generate robust code with tests.",
    currentVersionId: "v1",
    versions: [
      {
        id: "v1",
        content: "Write a {{language}} function that {{function_purpose}}. \n\nRequirements:\n- Time complexity should be {{time_complexity}}\n- Include comprehensive error handling\n- Provide 3 unit tests using {{testing_framework}}",
        timestamp: Date.now(),
        description: "Initial version",
      },
    ],
  },
  {
    id: "lib_biz_1",
    name: "Executive Briefing",
    category: "Business",
    description: "Summarize a long report for an executive audience.",
    currentVersionId: "v1",
    versions: [
      {
        id: "v1",
        content: "Summarize the following report for a C-level executive. Focus on the main findings, financial impact, and actionable recommendations. Keep it under {{word_limit}} words.\n\nReport:\n{{report_text}}",
        timestamp: Date.now(),
        description: "Initial version",
      },
    ],
  }
];

export const DEFAULT_TEMPLATES: PromptTemplate[] = [
  {
    id: "content_blog_1",
    name: "Blog Post Generator",
    category: "Content Creation",
    description: "Generates a structured, SEO-friendly blog post.",
    currentVersionId: "v1",
    versions: [
      {
        id: "v1",
        content: "Write a comprehensive blog post about {{topic}}.\n\nTarget Audience: {{audience}}\nTone: {{tone}}\nKeywords to include: {{keywords}}\n\nThe blog post should include an engaging introduction, 3-4 main sections with clear headings, and a concluding summary with a call to action. Ensure the content is optimized for SEO and easy to read.",
        timestamp: Date.now(),
        description: "Initial version"
      }
    ]
  },
  {
    id: "content_social_1",
    name: "Social Media Post Creator",
    category: "Content Creation",
    description: "Creates engaging social media posts tailored for different platforms.",
    currentVersionId: "v1",
    versions: [
      {
        id: "v1",
        content: "Create an engaging social media post for {{platform}} to promote {{product_or_event}}.\n\nKey Message: {{key_message}}\nTarget Audience: {{audience}}\nTone: {{tone}}\n\nInclude relevant emojis and suggest 3-5 appropriate hashtags. Keep the length and format optimal for the specified platform.",
        timestamp: Date.now(),
        description: "Initial version"
      }
    ]
  },
  {
    id: "code_python_1",
    name: "Python Function Generator",
    category: "Code Generation",
    description: "Generates well-documented Python functions based on requirements.",
    currentVersionId: "v1",
    versions: [
      {
        id: "v1",
        content: "Write a Python function to perform the following task:\n\nTask: {{task_description}}\nInput Parameters: {{input_parameters}}\nExpected Output: {{expected_output}}\n\nEnsure the code follows PEP 8 style guidelines. Include a docstring explaining the function's purpose, arguments, and return value. Provide inline comments for complex logic and suggest basic error handling.",
        timestamp: Date.now(),
        description: "Initial version"
      }
    ]
  },
  {
    id: "code_sql_1",
    name: "SQL Query Builder",
    category: "Code Generation",
    description: "Creates optimized SQL queries based on data requirements.",
    currentVersionId: "v1",
    versions: [
      {
        id: "v1",
        content: "Write a SQL query to retrieve the following data:\n\nObjective: {{query_objective}}\nDatabase Schema / Tables involved: {{schema_details}}\nSpecific Conditions/Filters: {{conditions}}\nSorting/Grouping Requirements: {{sorting_grouping}}\n\nOptimize the query for performance and use standard ANSI SQL syntax unless a specific dialect is requested.",
        timestamp: Date.now(),
        description: "Initial version"
      }
    ]
  },
  {
    id: "creative_story_1",
    name: "Short Story Writer",
    category: "Creative Writing",
    description: "Develops a compelling short story from a premise.",
    currentVersionId: "v1",
    versions: [
      {
        id: "v1",
        content: "Write a short story based on the following premise:\n\nGenre: {{genre}}\nCore Premise: {{premise}}\nMain Character: {{main_character}}\nSetting: {{setting}}\n\nFocus on 'show, don\'t tell', develop a clear narrative arc (beginning, middle, end), and create a vivid atmosphere. The story should be approximately {{word_count}} words long.",
        timestamp: Date.now(),
        description: "Initial version"
      }
    ]
  },
  {
    id: "creative_poem_1",
    name: "Poem Generator",
    category: "Creative Writing",
    description: "Generates poetry based on themes and stylistic preferences.",
    currentVersionId: "v1",
    versions: [
      {
        id: "v1",
        content: "Compose a poem about {{theme}}.\n\nStyle/Form (e.g., Haiku, Sonnet, Free Verse): {{poetic_form}}\nTone/Mood: {{mood}}\nSpecific Imagery/Words to include: {{imagery}}\n\nEnsure the poem captures the requested emotion and adheres to the structural rules of the chosen form.",
        timestamp: Date.now(),
        description: "Initial version"
      }
    ]
  },
  {
    id: "summarization_1",
    name: "Text Summarizer",
    category: "Summarization",
    description: "Condenses long text into key points and a brief summary.",
    currentVersionId: "v1",
    versions: [
      {
        id: "v1",
        content: "Please summarize the following text:\n\nText: {{source_text}}\n\nTarget length: {{target_length}}\nFocus areas: {{focus_areas}}\n\nFormat the output with a 2-sentence executive summary followed by 3-5 bullet points covering the main takeaways.",
        timestamp: Date.now(),
        description: "Initial version"
      }
    ]
  },
  {
    id: "roleplay_1",
    name: "Historical Figure Roleplay",
    category: "Role-playing",
    description: "Adopt the persona of a historical figure for interactive dialogue.",
    currentVersionId: "v1",
    versions: [
      {
        id: "v1",
        content: "You are {{historical_figure}}. You lived during {{time_period}} and are known for {{notable_achievements}}.\n\nAdopt their persona, speaking style, and worldview. Answer the following question or respond to the statement as they would:\n\nUser Input: {{user_input}}\n\nStay in character at all times and use vocabulary appropriate to their era.",
        timestamp: Date.now(),
        description: "Initial version"
      }
    ]
  },

  {
    id: "data_analysis_1",
    name: "Data Analysis Assistant",
    category: "Data Analysis",
    description: "Provides insights and analytical steps for a given dataset context.",
    currentVersionId: "v1",
    versions: [
      {
        id: "v1",
        content: "Act as a Data Analyst. Analyze the following dataset context or summary:\n\nData Context: {{data_context}}\nKey Objectives/Questions to answer: {{objectives}}\n\nProvide:\n1. A summary of initial observations.\n2. Suggested steps for deep-dive analysis.\n3. Potential trends or anomalies to look out for.\n4. Recommendations for data visualization (what charts/graphs to use).",
        timestamp: Date.now(),
        description: "Initial version"
      }
    ]
  }
];

export const EXAMPLE_PROMPT_ANALYSIS = {
  score: 62,
  ambiguityScore: 55,
  missingInfoScore: 68,
  biasScore: 95,
  constructiveFeedback: "### 🌟 Strengths & Growth Areas\n\n- **Clear Core Proposition**: The prompt outlines solid product attributes: eco-friendly casing, bamboo material, high thermal insulation, and a low price point.\n- **Definite Objective**: The final instruction establishes a clear call-to-action to 'Encourage people to click and buy now'.\n- **Ambiguity & Subjectivity Areas**: Descriptors like 'marketing post', 'good email', or 'cheaper' are too generic. Different media channels (LinkedIn vs. Instagram vs. Email) require completely different formatting and styles. Subjective metrics confuse models and lead to hallucinated or weak claims.\n- **Context Completeness**: Missing target audience profiles, length limits, structural placeholders, or direct pricing figures that make product marketing stand out.",
  clarityIssues: [
    "[Ambiguity] The phrase 'marketing post' and 'good email' are highly subjective and ambiguous. A professional email has a vastly different structure, layout, and tone constraints than a short-form social post.",
    "[Ambiguity] Claiming the product is 'cheaper' or has 'high insulation' is vague. Providing concrete attributes (e.g., 'TempShield double-wall insulation' and '40% retail discount compared to competitors') yields much higher-converting text.",
    "[Missing Info] No stylistic guidelines or branding tone are specified (e.g., playful, bold, eco-conscious, authoritative).",
    "[Missing Info] The system lacks target formatting limits (e.g., target character limits, paragraph structures, or emoji layout instructions)."
  ],
  suggestions: [
    {
      "original": "Generate a marketing post about our new water bottle.",
      "improved": "Draft a high-converting product launch email and an accompanying Instagram promotional post to announce our new organic bamboo water bottle, 'TerraBottle'.",
      "reason": "Eliminates channel ambiguity by defining separate, explicit deliverables with custom context layout.",
      "category": "ambiguity"
    },
    {
      "original": "It is eco-friendly, made of bamboo, has high insulation, and is cheaper than other bottles.",
      "improved": "Highlight these definitive USPs: 1) Handcrafted double-wall FSC-certified organic bamboo. 2) Advanced copper-insulation keeping beverages ice-cold for 24 hours. 3) Priced at just $24.99 (currently 35% lower than comparable stainless steel models).",
      "reason": "Replaces vague subjective assertions with hyper-specific factual specifications, giving the model concrete details to build compelling marketing text.",
      "category": "missing_info"
    },
    {
      "original": "Encourage people to click and buy now.",
      "improved": "End both assets with a high-contrast Call-to-Action section: '🌿 Say goodbye to single-use plastics. Tap the link in our bio to claim your 35% early bird discount today.' Format using clean bullet-points and 2-3 green/natural emojis.",
      "reason": "Guarantees a unified, clear, and high-impact CTA across both communication products while keeping formatting visually clean.",
      "category": "missing_info"
    }
  ]
};

