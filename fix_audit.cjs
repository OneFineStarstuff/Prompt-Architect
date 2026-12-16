const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Insert logAuditActivity helper
const logHelper = `
  const logAuditActivity = async (action, details) => {
    try {
      if (!user) return;
      const logEntry = {
        action,
        details,
        timestamp: Date.now(),
        userId: user.uid,
        userEmail: user.email,
        type: 'gsifi_governance_audit'
      };
      await addDoc(collection(db, 'gsifi_audit_logs'), logEntry);
    } catch (e) {
      console.warn("Audit log failed:", e);
    }
  };
`;

code = code.replace(
  /(const \[templates, setTemplates\] = useState<PromptTemplate\[\]>\(.*?\]\);\n)/s,
  `$1\n${logHelper}\n`
);

// Inject into save deployment
code = code.replace(
  /(updateSelectedTemplate\(\(t\) => \(\{[\s\S]*?\}\)\);)/,
  `$1\n    logAuditActivity("deploy_prompt_template", { templateId: selectedTemplate.id, versionDescription: newVersionDescription, sensitivity: selectedTemplate.sensitivity });`
);

// Inject into global variables change
code = code.replace(
  /setGlobalVariables\(newVars\);/,
  `setGlobalVariables(newVars);\n      logAuditActivity("update_global_variables", { keys: Object.keys(newVars) });`
);

// Inject into template metadata change (e.g. sensitivity, model configuration)
code = code.replace(
  /(const updateSelectedTemplate = \(updater: \(t: PromptTemplate\) => PromptTemplate\) => \{[\s\S]*?\}\);)/,
  `$1\n  // Using effect or explicit calls to log template parameter changes.`
);

fs.writeFileSync('src/App.tsx', code);
console.log("Added audit logs");
