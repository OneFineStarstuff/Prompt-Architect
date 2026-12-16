const fs = require('fs');
const content = fs.readFileSync('src/constants.ts', 'utf8');

const additionalTemplates = `  {
    id: "summarization_1",
    name: "Text Summarizer",
    category: "Summarization",
    description: "Condenses long text into key points and a brief summary.",
    currentVersionId: "v1",
    versions: [
      {
        id: "v1",
        content: "Please summarize the following text:\\n\\nText: {{source_text}}\\n\\nTarget length: {{target_length}}\\nFocus areas: {{focus_areas}}\\n\\nFormat the output with a 2-sentence executive summary followed by 3-5 bullet points covering the main takeaways.",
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
        content: "You are {{historical_figure}}. You lived during {{time_period}} and are known for {{notable_achievements}}.\\n\\nAdopt their persona, speaking style, and worldview. Answer the following question or respond to the statement as they would:\\n\\nUser Input: {{user_input}}\\n\\nStay in character at all times and use vocabulary appropriate to their era.",
        timestamp: Date.now(),
        description: "Initial version"
      }
    ]
  },
`;

const lines = content.split('\n');
const insertIndex = lines.findIndex(line => line.includes('id: "data_analysis_1",'));
if (insertIndex !== -1) {
    const updatedContent = [
        ...lines.slice(0, insertIndex),
        additionalTemplates,
        ...lines.slice(insertIndex)
    ].join('\n');
    fs.writeFileSync('src/constants.ts', updatedContent, 'utf8');
    console.log('Successfully inserted Summarization and Role-playing templates.');
} else {
    console.error('Could not find data_analysis_1 template to insert before.');
}

