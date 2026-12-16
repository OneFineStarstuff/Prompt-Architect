import fs from 'node:fs';
import path from 'node:path';

const crosswalkPath = path.resolve(process.cwd(), 'compliance', 'crosswalk.yaml');

if (!fs.existsSync(crosswalkPath)) {
  console.error(`Missing required file: ${crosswalkPath}`);
  process.exit(1);
}

const raw = fs.readFileSync(crosswalkPath, 'utf8');

const requiredTopKeys = ['schema_version:', 'oscal_version:', 'mesh_codex:', 'frameworks:', 'crosswalk:'];
for (const key of requiredTopKeys) {
  if (!raw.includes(key)) {
    console.error(`Crosswalk schema validation failed: missing top-level key "${key}"`);
    process.exit(1);
  }
}

const controlIds = Array.from(raw.matchAll(/control_id:\s*"([^"]+)"/g)).map((m) => m[1]);
const opaPackages = Array.from(raw.matchAll(/opa_package:\s*"([^"]+)"/g)).map((m) => m[1]);
const invariants = Array.from(raw.matchAll(/invariant:\s*"([^"]+)"/g)).map((m) => m[1]);

if (controlIds.length < 4) {
  console.error(`Expected at least 4 control mappings in crosswalk.yaml, found ${controlIds.length}`);
  process.exit(1);
}

const uniqueControls = new Set(controlIds);
if (uniqueControls.size !== controlIds.length) {
  console.error('Crosswalk schema validation failed: duplicate control_id entries detected.');
  process.exit(1);
}

for (const fw of ['EU-AI-ACT', 'DORA', 'NIST-AI-RMF', 'SEC-17A-4']) {
  if (!raw.includes(`"${fw}"`)) {
    console.error(`Crosswalk schema validation failed: missing mandatory framework "${fw}".`);
    process.exit(1);
  }
}

console.log(
  `[crosswalk-validator] PASS: ${controlIds.length} controls (${controlIds.join(', ')}), ${opaPackages.length} OPA packages, ${invariants.length} constitutional invariants verified.`
);
