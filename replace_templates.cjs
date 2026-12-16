const fs = require('fs');
const content = fs.readFileSync('src/constants.ts', 'utf8');

const lines = content.split('\n');
const startIndex = lines.findIndex(line => line.startsWith('export const DEFAULT_TEMPLATES: PromptTemplate[] = ['));
const endIndex = lines.findIndex((line, index) => index > startIndex && line === '];');

if (startIndex !== -1 && endIndex !== -1) {
  const newTemplates = `export const DEFAULT_TEMPLATES: PromptTemplate[] = [
  {
    id: "content_blog_1",
    name: "Blog Post Generator",
    category: "Content Creation",
    description: "Generates a structured, SEO-friendly blog post.",
    currentVersionId: "v1",
    versions: [
      {
        id: "v1",
        content: "Write a comprehensive blog post about {{topic}}.\\n\\nTarget Audience: {{audience}}\\nTone: {{tone}}\\nKeywords to include: {{keywords}}\\n\\nThe blog post should include an engaging introduction, 3-4 main sections with clear headings, and a concluding summary with a call to action. Ensure the content is optimized for SEO and easy to read.",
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
        content: "Create an engaging social media post for {{platform}} to promote {{product_or_event}}.\\n\\nKey Message: {{key_message}}\\nTarget Audience: {{audience}}\\nTone: {{tone}}\\n\\nInclude relevant emojis and suggest 3-5 appropriate hashtags. Keep the length and format optimal for the specified platform.",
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
        content: "Write a Python function to perform the following task:\\n\\nTask: {{task_description}}\\nInput Parameters: {{input_parameters}}\\nExpected Output: {{expected_output}}\\n\\nEnsure the code follows PEP 8 style guidelines. Include a docstring explaining the function's purpose, arguments, and return value. Provide inline comments for complex logic and suggest basic error handling.",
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
        content: "Write a SQL query to retrieve the following data:\\n\\nObjective: {{query_objective}}\\nDatabase Schema / Tables involved: {{schema_details}}\\nSpecific Conditions/Filters: {{conditions}}\\nSorting/Grouping Requirements: {{sorting_grouping}}\\n\\nOptimize the query for performance and use standard ANSI SQL syntax unless a specific dialect is requested.",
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
        content: "Write a short story based on the following premise:\\n\\nGenre: {{genre}}\\nCore Premise: {{premise}}\\nMain Character: {{main_character}}\\nSetting: {{setting}}\\n\\nFocus on 'show, don\\'t tell', develop a clear narrative arc (beginning, middle, end), and create a vivid atmosphere. The story should be approximately {{word_count}} words long.",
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
        content: "Compose a poem about {{theme}}.\\n\\nStyle/Form (e.g., Haiku, Sonnet, Free Verse): {{poetic_form}}\\nTone/Mood: {{mood}}\\nSpecific Imagery/Words to include: {{imagery}}\\n\\nEnsure the poem captures the requested emotion and adheres to the structural rules of the chosen form.",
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
        content: "Act as a Data Analyst. Analyze the following dataset context or summary:\\n\\nData Context: {{data_context}}\\nKey Objectives/Questions to answer: {{objectives}}\\n\\nProvide:\\n1. A summary of initial observations.\\n2. Suggested steps for deep-dive analysis.\\n3. Potential trends or anomalies to look out for.\\n4. Recommendations for data visualization (what charts/graphs to use).",
        timestamp: Date.now(),
        description: "Initial version"
      }
    ]
  }
];`;

  const newContent = [
    ...lines.slice(0, startIndex),
    newTemplates,
    ...lines.slice(endIndex + 1)
  ].join('\n');

  fs.writeFileSync('src/constants.ts', newContent, 'utf8');
  console.log('Successfully updated DEFAULT_TEMPLATES.');
} else {
  console.error('Could not find DEFAULT_TEMPLATES bounds.');
}
