const fs = require('fs');
let code = fs.readFileSync('src/components/PromptTestSuite.tsx', 'utf8');

code = code.replace(
  /await runPrompt\(combinedPrompt, 'gemini-2.5-flash'\);/g,
  `const res = await runPrompt(combinedPrompt, { modality: 'text', model: 'gemini-2.5-flash' }); actualOutput = res.error || res.text || '';`
);

code = code.replace(
  /const evalResult = await runPrompt\(analysisPrompt, 'gemini-2.5-flash'\);/g,
  `const evalRes = await runPrompt(analysisPrompt, { modality: 'text', model: 'gemini-2.5-flash' }); const evalResult = evalRes.error || evalRes.text || '';`
);

fs.writeFileSync('src/components/PromptTestSuite.tsx', code);
console.log("Fixed PromptTestSuite");
