const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  /import \{\n  collection,\n  doc,\n  setDoc,\n  updateDoc,\n  deleteDoc,\n  onSnapshot,/,
  `import {\n  collection,\n  doc,\n  setDoc,\n  addDoc,\n  updateDoc,\n  deleteDoc,\n  onSnapshot,`
);

fs.writeFileSync('src/App.tsx', code);
console.log("Fixed imports");
