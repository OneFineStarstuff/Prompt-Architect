const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const logHelperMatch = code.match(/(  const logAuditActivity =[\s\S]*?\n  };\n)/);
if (logHelperMatch) {
  code = code.replace(logHelperMatch[1], '');
  code = code.replace(
    /(  const \[user, setUser\] = useState<User \| null>\(null\);\n)/,
    `$1\n${logHelperMatch[1]}\n`
  );
  fs.writeFileSync('src/App.tsx', code);
  console.log("Fixed order");
}
