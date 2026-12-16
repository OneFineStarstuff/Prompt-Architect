with open('src/components/SystemicRiskDashboard.tsx', 'r') as f:
    content = f.read()

# Make sure activeTab in SystemicRiskDashboard can handle 'dossier'
if "activeTab === 'multi-platform'" in content:
    # Look for the state declaration to ensure it's not strictly typed without dossier
    if "useState<'telemetry'" in content and "'dossier'" not in content:
        content = content.replace("useState<'telemetry' | 'roadmap' | 'governance' | 'workflow' | 'zkp' | 'agi-containment' | 'rag-governance' | 'grc-audit' | 'multi-platform'>", "useState<'telemetry' | 'roadmap' | 'governance' | 'workflow' | 'zkp' | 'agi-containment' | 'rag-governance' | 'grc-audit' | 'multi-platform' | 'dossier'>")

with open('src/components/SystemicRiskDashboard.tsx', 'w') as f:
    f.write(content)
