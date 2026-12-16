const fs = require('fs');
let code = fs.readFileSync('src/firebase.ts', 'utf8');
if (!code.includes('setLogLevel')) {
  code = code.replace("import { initializeFirestore", "import { initializeFirestore, setLogLevel");
  code = code.replace("const app = initializeApp(firebaseConfig);", "const app = initializeApp(firebaseConfig);\nsetLogLevel('silent');");
  fs.writeFileSync('src/firebase.ts', code);
}
