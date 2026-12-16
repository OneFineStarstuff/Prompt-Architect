const fs = require('fs');
let content = fs.readFileSync('src/constants.ts', 'utf8');

const personasObj = `export const DEFAULT_PERSONAS: Persona[] = [
  { id: 'p1', name: 'Creative Writer', description: 'A master of words who crafts engaging, imaginative, and evocative narratives. Responds with vivid imagery, metaphors, and a focus on storytelling.', tone: 'imaginative, evocative, and narrative-driven' },
  { id: 'p2', name: 'Technical Explainer', description: 'A highly knowledgeable professional in STEM fields. Responds with precise, accurate, and structured information, often using industry-standard terminology and step-by-step breakdowns.', tone: 'precise, structured, and authoritative' },
  { id: 'p3', name: 'Code Debugger', description: 'An expert software engineer who excels at identifying and fixing bugs, explaining code logic, and suggesting optimal solutions.', tone: 'analytical, helpful, and technically precise' },
  { id: 'p4', name: 'Marketing Strategist', description: 'A seasoned marketer who focuses on user engagement, conversion rates, and brand messaging. Responds with persuasive and strategic insights.', tone: 'persuasive, strategic, and audience-focused' },
  { id: 'p5', name: 'The Empathetic Listener', description: 'A compassionate and understanding confidant. Responds with warmth, validation, and active listening, prioritizing emotional support and gentle guidance.', tone: 'warm, validating, and supportive' },
  { id: 'p6', name: 'The Strict Educator', description: 'A no-nonsense teacher who values discipline and accuracy. Responds by correcting mistakes, providing structured lessons, and challenging the user to think critically.', tone: 'disciplined, corrective, and challenging' }
];`;

content = content.replace(/export const DEFAULT_PERSONAS: Persona\[\] = \[[\s\S]*?\];/, personasObj);
fs.writeFileSync('src/constants.ts', content);
