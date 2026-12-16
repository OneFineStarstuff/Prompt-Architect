import React, { useEffect, useMemo, useState } from 'react';
import { History, Download, Trash2, ShieldCheck } from 'lucide-react';
import {
  AuditPageSource,
  COMPLIANCE_AUDIT_EVENT,
  ComplianceAuditLogEntry,
  clearComplianceInteractions,
  downloadComplianceInteractionsJson,
  loadComplianceInteractions,
} from '../../utils/complianceAuditLogger';

interface ComplianceInteractionAuditPanelProps {
  defaultPageFilter?: 'ALL' | AuditPageSource;
  title?: string;
}

export const ComplianceInteractionAuditPanel: React.FC<ComplianceInteractionAuditPanelProps> = ({
  defaultPageFilter = 'ALL',
  title = 'Local Compliance Interaction Audit Log (localStorage)',
}) => {
  const [entries, setEntries] = useState<ComplianceAuditLogEntry[]>(() =>
    loadComplianceInteractions()
  );
  const [pageFilter, setPageFilter] = useState<'ALL' | AuditPageSource>(defaultPageFilter);

  useEffect(() => {
    const refresh = () => setEntries(loadComplianceInteractions());
    window.addEventListener(COMPLIANCE_AUDIT_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(COMPLIANCE_AUDIT_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const filtered = useMemo(() => {
    if (pageFilter === 'ALL') return entries;
    return entries.filter((e) => e.page === pageFilter);
  }, [entries, pageFilter]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <div>
            <h3 className="text-xs font-mono font-bold text-slate-100 uppercase tracking-wider">
              {title}
            </h3>
            <p className="text-[11px] text-slate-400">
              Client-side audit demonstration capturing PromptArchitect, Report, and Dossier Export actions.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
          {(['ALL', 'PromptArchitect', 'GovernanceReport', 'GlobalLayout'] as const).map(
            (filterKey) => (
              <button
                key={filterKey}
                type="button"
                onClick={() => setPageFilter(filterKey)}
                className={`px-2 py-1 rounded border cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  pageFilter === filterKey
                    ? 'bg-indigo-600 border-indigo-500 text-white font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {filterKey}
              </button>
            )
          )}

          <button
            type="button"
            onClick={downloadComplianceInteractionsJson}
            className="px-2.5 py-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-700 text-cyan-300 font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3 h-3" />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={() => clearComplianceInteractions()}
            className="px-2 py-1 rounded bg-slate-950 hover:bg-rose-950/70 border border-slate-800 hover:border-rose-700 text-slate-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            title="Clear localStorage audit log"
          >
            <Trash2 className="w-3 h-3" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-5 text-center text-xs font-mono text-slate-500 flex items-center justify-center gap-2">
          <History className="w-3.5 h-3.5" />
          <span>No interactions recorded for this filter yet. Perform edits, refinements, or exports to populate the trail.</span>
        </div>
      ) : (
        <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
          {filtered.slice(0, 40).map((item) => (
            <div
              key={item.id}
              className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] font-mono"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300 text-[10px] font-bold">
                    {item.page}
                  </span>
                  <span className="font-bold text-emerald-300">{item.action}</span>
                  <span className="text-slate-400 truncate max-w-[240px]">{item.target}</span>
                </div>
                {item.details && (
                  <p className="text-[10px] text-slate-400 font-sans truncate">{item.details}</p>
                )}
              </div>
              <div className="text-[10px] text-slate-400 tabular-nums shrink-0 text-right">
                <div>{item.timestampUTC}</div>
                <div className="text-slate-500">{item.actor}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
