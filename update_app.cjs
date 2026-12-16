const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Update ViewState
code = code.replace(
  /type ViewState =([^;]+);/,
  `type ViewState =$1  | "feature-library" | "testing-suite";`
);

// Add imports
code = code.replace(
  'import Playground from "./components/Playground";',
  'import Playground from "./components/Playground";\nimport FeatureLibrary from "./components/FeatureLibrary";\nimport PromptTestSuite from "./components/PromptTestSuite";'
);

// Add Sidebar buttons
const newButtons = `
          <button
            onClick={() => {
              setCurrentView("feature-library");
              setSelectedTemplateId(null);
            }}
            className={\`w-full flex items-center gap-2 p-2 rounded-md transition-colors \${
              currentView === "feature-library"
                ? "bg-indigo-50 text-indigo-700"
                : "hover:bg-zinc-100 text-zinc-700"
            }\`}
          >
            <Library className="w-4 h-4" />
            <span className="text-sm font-medium">Feature Library</span>
          </button>
          
          <button
            onClick={() => {
              setCurrentView("testing-suite");
              setSelectedTemplateId(null);
            }}
            className={\`w-full flex items-center gap-2 p-2 rounded-md transition-colors \${
              currentView === "testing-suite"
                ? "bg-indigo-50 text-indigo-700"
                : "hover:bg-zinc-100 text-zinc-700"
            }\`}
          >
            <TestTube className="w-4 h-4" />
            <span className="text-sm font-medium">Testing Suite</span>
          </button>
`;

code = code.replace(
  /(<button[\s\S]*?setCurrentView\("guide"\)[\s\S]*?<\/button>)/,
  `$1\n${newButtons}`
);

// Render views
const renderViews = `
        {currentView === "feature-library" ? (
          <FeatureLibrary />
        ) : currentView === "testing-suite" ? (
          <PromptTestSuite />
        ) : currentView === "dashboard" ? (
`;

code = code.replace(
  /\{currentView === "dashboard" \? \(/,
  renderViews
);

fs.writeFileSync('src/App.tsx', code);
console.log('App updated.');
