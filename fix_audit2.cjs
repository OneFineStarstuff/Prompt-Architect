const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const logHelper = `
  const logAuditActivity = async (action: string, details: any) => {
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
  /(export default function App\(\) \{)/,
  `$1\n${logHelper}`
);

fs.writeFileSync('src/App.tsx', code);
console.log("Added logHelper");
