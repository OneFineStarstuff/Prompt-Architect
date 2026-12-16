import os

with open('src/pages/ComplianceRegulatory.tsx', 'r') as f:
    content = f.read()

# Locate the additionalFrameworks array and replace it with an expanded one
old_array_start = "const additionalFrameworks = ["
old_array_end = "];"

new_array = """const additionalFrameworks = [
    { name: 'UN AI Advisory Body Recs', score: '95.4%', s: 'PASS', oscal: 'COMPLETE', opa: 'ACTIVE', findings: '2' },
    { name: 'OECD AI Principles', score: '98.2%', s: 'PASS', oscal: 'COMPLETE', opa: 'ACTIVE', findings: '0' },
    { name: 'G7/G20 Hiroshima Process', score: '99.0%', s: 'PASS', oscal: 'COMPLETE', opa: 'ACTIVE', findings: '0' },
    { name: 'US Proposed AI Regulations', score: '92.1%', s: 'PENDING', oscal: 'PARTIAL', opa: 'ACTIVE', findings: '5' },
    { name: 'DORA', score: '99.1%', s: 'PASS', oscal: 'COMPLETE', opa: 'ACTIVE', findings: '0' },
    { name: 'NIS2', score: '98.5%', s: 'PASS', oscal: 'COMPLETE', opa: 'ACTIVE', findings: '1' },
    { name: 'GDPR', score: '100%', s: 'PASS', oscal: 'COMPLETE', opa: 'ACTIVE', findings: '0' },
    { name: 'ISO/IEC 42001:2023', score: '97.0%', s: 'PASS', oscal: 'COMPLETE', opa: 'ACTIVE', findings: '2' },
    { name: 'MAS/HKMA FEAT', score: '96.5%', s: 'PASS', oscal: 'COMPLETE', opa: 'ACTIVE', findings: '1' },
    { name: 'UK FCA SMCR & Consumer Duty', score: '99.8%', s: 'PASS', oscal: 'COMPLETE', opa: 'ACTIVE', findings: '0' },
    { name: 'SEC Rule 17a-4', score: '100%', s: 'PASS', oscal: 'COMPLETE', opa: 'ACTIVE', findings: '0' },
    { name: 'FCRA/ECOA', score: '99.9%', s: 'PASS', oscal: 'COMPLETE', opa: 'ACTIVE', findings: '0' },
    { name: 'ICGC/GASO Accords', score: '94.2%', s: 'PENDING', oscal: 'PARTIAL', opa: 'ACTIVE', findings: '4' },
    { name: 'Interstellar AI Governance Accord', score: '100%', s: 'PASS', oscal: 'COMPLETE', opa: 'ACTIVE', findings: '0' },
  ];"""

# Simple string replacement logic
start_idx = content.find(old_array_start)
if start_idx != -1:
    end_idx = content.find(old_array_end, start_idx) + len(old_array_end)
    new_content = content[:start_idx] + new_array + content[end_idx:]
    with open('src/pages/ComplianceRegulatory.tsx', 'w') as f:
        f.write(new_content)
    print("Successfully updated ComplianceRegulatory.tsx")
else:
    print("Could not find additionalFrameworks array.")
