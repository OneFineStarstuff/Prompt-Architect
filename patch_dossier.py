with open('src/components/SupervisoryDossier.tsx', 'r') as f:
    content = f.read()

# Make sure we don't duplicate
if 'Black-Unicorn-7' not in content:
    # Inject Drill-047 into the existing stress drills section or add it.
    
    # Let's just find the drills section
    drill_target = """<div className="space-y-4">"""
    
    drill_replacement = """<div className="space-y-4">
            <div className="bg-zinc-950 p-4 rounded-lg border border-zinc-800">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-bold text-rose-400">DRILL-047 (Black-Unicorn-7)</span>
                <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">PASSED (14ms)</span>
              </div>
              <p className="text-xs text-zinc-400">Simulated multi-region AGI containment breach paired with PQC decryption attack. StaR-MoE dynamic routing successfully executed Wormhole Quarantine.</p>
            </div>"""
            
    content = content.replace(drill_target, drill_replacement, 1)
    
    # Let's also update the compliance section to mention the other frameworks
    compliance_target = """<div className="grid grid-cols-2 md:grid-cols-4 gap-4">"""
    
    compliance_replacement = """<div className="mb-4 flex flex-wrap gap-2">
              {['EU AI Act', 'SR 11-7', 'Basel III/IV', 'DORA', 'NIS2', 'GDPR', 'ISO 42001', 'NIST AI RMF', 'MAS/HKMA', 'FCRA/ECOA', 'Interstellar Accord'].map(fw => (
                <span key={fw} className="text-[10px] font-bold text-zinc-400 bg-zinc-900 border border-zinc-800 px-2 py-1 rounded-full">
                  {fw}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">"""
            
    content = content.replace(compliance_target, compliance_replacement, 1)

    with open('src/components/SupervisoryDossier.tsx', 'w') as f:
        f.write(content)
