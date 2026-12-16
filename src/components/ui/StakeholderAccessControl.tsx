import React, { useState } from 'react';
import { Users, Shield, Award, Terminal, Scale, CheckCircle2, Download, FileText, Lock } from 'lucide-react';
import { useToast } from './Toast';

export type StakeholderRole = 'csuite' | 'auditor' | 'safety_engineer' | 'compliance_officer';

interface StakeholderAccessControlProps {
  onRoleChange?: (role: StakeholderRole) => void;
  onExportDossier?: () => void;
}

export const StakeholderAccessControl: React.FC<StakeholderAccessControlProps> = ({ 
  onRoleChange, 
  onExportDossier 
}) => {
  const [activeRole, setActiveRole] = useState<StakeholderRole>('csuite');
  const { addToast } = useToast();

  const handleSelectRole = (role: StakeholderRole) => {
    setActiveRole(role);
    if (onRoleChange) onRoleChange(role);
    addToast(`Switched view to ${role.replace('_', ' ').toUpperCase()} perspective.`, 'info');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-cyan-400" />
          <h3 className="font-semibold text-slate-100 text-sm">
            Stakeholder Access & Governance Viewport
          </h3>
        </div>
        <span className="text-[11px] font-mono text-slate-500 uppercase">
          Role-Based Assurance Filter
        </span>
      </div>

      {/* Role Switcher Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {[
          { id: 'csuite', label: 'Board / C-Suite', icon: Award, desc: 'Fiduciary & Risk Oversight' },
          { id: 'auditor', label: 'Regulatory Auditor', icon: Scale, desc: 'OSCAL & WORM Validation' },
          { id: 'safety_engineer', label: 'Safety Architect', icon: Terminal, desc: 'OPA Rego & Kill-Switch' },
          { id: 'compliance_officer', label: 'Compliance Officer', icon: Shield, desc: 'EU AI Act & Remediation' }
        ].map(r => {
          const Icon = r.icon;
          const isSelected = activeRole === r.id;
          return (
            <button
              key={r.id}
              onClick={() => handleSelectRole(r.id as StakeholderRole)}
              className={`p-3 rounded-lg border text-left transition-all ${
                isSelected 
                  ? 'bg-cyan-950/70 border-cyan-500/60 text-cyan-200 shadow-md' 
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <Icon className={`w-4 h-4 ${isSelected ? 'text-cyan-400' : 'text-slate-500'}`} />
                <span className="font-bold text-xs">{r.label}</span>
              </div>
              <div className="text-[10px] text-slate-500 font-sans truncate">{r.desc}</div>
            </button>
          );
        })}
      </div>

      {/* Role-Specific Governance Highlights */}
      <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {activeRole === 'csuite' && (
          <div className="space-y-1">
            <div className="font-bold text-slate-100 flex items-center gap-1.5 text-cyan-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" /> Executive Board Clearance: Level 4 Assured
            </div>
            <p className="text-slate-400 text-[11px]">
              Fiduciary exposure is zero across 14 high-impact automated trading workflows. 4 of 5 required signatories confirmed for Dossier SGR-030-CFE.
            </p>
          </div>
        )}

        {activeRole === 'auditor' && (
          <div className="space-y-1">
            <div className="font-bold text-slate-100 flex items-center gap-1.5 text-emerald-300">
              <Lock className="w-3.5 h-3.5 text-emerald-400" /> Cryptographic WORM Provenance: AWS S3 Object Lock Active
            </div>
            <p className="text-slate-400 text-[11px]">
              All audit records anchored via FIPS 204 ML-DSA-87 signatures. 1,847 OSCAL NIST SP 800-53 Rev. 5 controls mapped to deterministic proofs.
            </p>
          </div>
        )}

        {activeRole === 'safety_engineer' && (
          <div className="space-y-1">
            <div className="font-bold text-slate-100 flex items-center gap-1.5 text-amber-300">
              <Terminal className="w-3.5 h-3.5 text-amber-400" /> OPA Engine Status: 1,203 Active Rego Rules
            </div>
            <p className="text-slate-400 text-[11px]">
              RTEE Attestation density at 94.7%. Continuous latent drift monitoring evaluates cosine divergence on all active ASA agent prompts.
            </p>
          </div>
        )}

        {activeRole === 'compliance_officer' && (
          <div className="space-y-1">
            <div className="font-bold text-slate-100 flex items-center gap-1.5 text-indigo-300">
              <Shield className="w-3.5 h-3.5 text-indigo-400" /> EU AI Act GPAI Conformity: 96.2% Validated
            </div>
            <p className="text-slate-400 text-[11px]">
              2 minor documentation findings tracked in JIRA-CFE-91; expected automated remediation closure before 2026-09-30 submission milestone.
            </p>
          </div>
        )}

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
                role: activeRole,
                timestamp: new Date().toISOString(),
                auditStatus: "CERTIFIED_PASS",
                cfeAttestation: "VALIDATED"
              }, null, 2));
              const a = document.createElement('a');
              a.href = dataStr;
              a.download = `oscal-role-${activeRole}-audit.json`;
              a.click();
              addToast(`Exported ${activeRole} OSCAL audit token.`, 'success');
            }}
            className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-xs flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3 h-3" /> Export Role JSON
          </button>
        </div>
      </div>
    </div>
  );
};
