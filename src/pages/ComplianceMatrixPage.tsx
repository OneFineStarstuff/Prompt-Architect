import React, { useState } from 'react';
import {
  COMPLIANCE_FRAMEWORKS,
  CONTROL_DOMAINS,
  COMPLIANCE_CELLS_SAMPLE
} from '../data/gienData';
import {
  ComplianceFramework,
  ControlDomain,
  ComplianceCell,
  ComplianceStatus
} from '../types/gien';
import { StatusBadge } from '../components/common/StatusBadge';
import { DetailDrawer } from '../components/common/DetailDrawer';
import { CodeBlock } from '../components/common/CodeBlock';
import { RegulatoryAcronymHoverCard } from '../components/common/RegulatoryAcronymHoverCard';
import { RegulatoryTermTooltip } from '../components/common/RegulatoryTermTooltip';
import { RegulatoryAssistantPanel } from '../components/common/RegulatoryAssistantPanel';
import { IndexedDbBriefingCacheBar } from '../components/common/IndexedDbBriefingCacheBar';
import { GoogleContactsDirectoryPanel } from '../components/common/GoogleContactsDirectoryPanel';
import { GoogleDriveAndSheetsSyncPanel } from '../components/common/GoogleDriveAndSheetsSyncPanel';
import { JurisdictionalHeatmap } from '../components/common/JurisdictionalHeatmap';
import { ComplianceHeatmap } from '../components/common/ComplianceHeatmap';
import { ComplianceMilestoneTimeline } from '../components/ui/ComplianceMilestoneTimeline';
import { GovernanceAuditTrail } from '../components/common/GovernanceAuditTrail';
import { WORMComplianceAudit } from '../components/common/WORMComplianceAudit';
import { ComplianceAuditTable } from '../components/common/ComplianceAuditTable';
import { ComplianceReportExporter } from '../components/common/ComplianceReportExporter';
import { OscalValidator } from '../components/common/OscalValidator';
import { useGovernance } from '../contexts/GovernanceContext';
import { exportRegulatorDossierPDF } from '../utils/dossierPdfExporter';
import { exportComplianceAuditTablePDF } from '../utils/complianceAuditPdfExporter';
import {
  ShieldCheck,
  Search,
  Filter,
  Download,
  FileCheck2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  ExternalLink,
  Layers,
  FileText,
  Sparkles,
  Mic
} from 'lucide-react';

export const ComplianceMatrixPage: React.FC = () => {
  const { role, auditLogs, supervisoryNotes, setIsDictationModalOpen, recordAuditEvent } = useGovernance();
  const [pdfFeedback, setPdfFeedback] = useState<string | null>(null);
  const [selectedFrameworkId, setSelectedFrameworkId] = useState<string>('all');
  const [selectedDomainFilter, setSelectedDomainFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [onlyGaps, setOnlyGaps] = useState<boolean>(false);
  const [onlyTreatyGrade, setOnlyTreatyGrade] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isAssistantOpen, setIsAssistantOpen] = useState<boolean>(false);

  const [activeDrawerCell, setActiveDrawerCell] = useState<{
    cell: ComplianceCell;
    domain: ControlDomain;
    framework: ComplianceFramework;
  } | null>(null);

  // Framework filtering
  const filteredFrameworks = COMPLIANCE_FRAMEWORKS.filter((fw) => {
    if (selectedFrameworkId !== 'all' && fw.id !== selectedFrameworkId) return false;
    if (onlyTreatyGrade && fw.type !== 'treaty') return false;
    return true;
  });

  // Domain filtering
  const filteredDomains = CONTROL_DOMAINS.filter((d) => {
    if (selectedDomainFilter !== 'all' && d.id !== selectedDomainFilter) return false;
    if (onlyGaps && d.openFindingsCount === 0) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        d.id.toLowerCase().includes(q) ||
        d.name.toLowerCase().includes(q) ||
        d.shortDescription.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Helper to get status of a domain x framework
  const getCellStatus = (domainId: string, frameworkId: string): ComplianceStatus => {
    // Check if there is an explicit sample cell
    const sample = COMPLIANCE_CELLS_SAMPLE.find(
      (c) => c.domainId === domainId && c.frameworkId === frameworkId
    );
    if (sample) return sample.status;

    // CD-04 on DORA has partial due to GIEN-ZTAI-02
    if (domainId === 'CD-04' && (frameworkId === 'dora' || frameworkId === 'nis2')) {
      return 'PARTIAL';
    }

    return 'COMPLIANT';
  };

  const handleCellClick = (domain: ControlDomain, framework: ComplianceFramework) => {
    const existing = COMPLIANCE_CELLS_SAMPLE.find(
      (c) => c.domainId === domain.id && c.frameworkId === framework.id
    );

    const cellData: ComplianceCell = existing || {
      domainId: domain.id,
      frameworkId: framework.id,
      status: getCellStatus(domain.id, framework.id),
      controlId: `${domain.id}.1`,
      oscalId: `oscal-control-${domain.id.toLowerCase()}-${framework.id}`,
      articleReference: `${framework.name} Section IV (Algorithmic Governance & Operational Resilience)`,
      regoPolicySnippet: `package gien.compliance.${framework.id.replace(/-/g, '_')}\n\ndefault compliant = false\n\ncompliant {\n    input.control_domain == "${domain.id}"\n    input.attestation_verified == true\n    input.pqc_signature_valid == true\n    input.audit_anchored == true\n}`,
      assessmentTimestamp: '2026-10-01T08:50:00Z',
      evidenceArtefacts: ['0x9a80e1c28892110c...', '0x4f8eb920c810d7a8...'],
      remediationPlan:
        getCellStatus(domain.id, framework.id) === 'PARTIAL'
          ? 'Remediation actively underway: constant-time memory patch deployment at 89%.'
          : undefined
    };

    setActiveDrawerCell({ cell: cellData, domain, framework });
  };

  const handleDownloadOSCAL = () => {
    const oscalExport = {
      "oscal-version": "1.1.2",
      "system-security-plan": {
        "id": "ssp-gien-phase-vi-delta",
        "metadata": {
          "title": "GIEN Phase VI-δ System Security Plan & Cross-Jurisdictional Mapping",
          "published": "2026-10-01T09:00:00Z",
          "last-modified": "2026-10-01T09:00:00Z",
          "version": "4.0.1",
          "oscal-version": "1.1.2",
          "remarks": "Formally verified under CFE-1.0 and Protocol SGR-028"
        },
        "frameworks-aligned": COMPLIANCE_FRAMEWORKS.map((f) => ({
          id: f.id,
          name: f.name,
          status: "COMPLIANT"
        })),
        "control-implementation": {
          "description": "Continuous compliance-as-code verified via OPA-Rego and NIST FIPS 204 signatures.",
          "total-controls-evaluated": 560,
          "compliance-ratio": 0.987
        }
      }
    };

    const blob = new Blob([JSON.stringify(oscalExport, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `OSCAL-1.1.2-GIEN-COMPLIANCE-MATRIX-2026-10-01.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadCompliancePDF = () => {
    const file = exportRegulatorDossierPDF({
      view: 'compliance',
      role,
      selectedFrameworkId,
      selectedDomainFilter,
      onlyTreatyGrade,
      auditLogs,
      supervisoryNotes
    });
    setPdfFeedback(`Generated ${file} (<title>, <abstract>, <content>)`);
    setTimeout(() => setPdfFeedback(null), 4000);
    void recordAuditEvent({
      eventType: 'BRIEFING_ACCESS',
      severity: 'NOMINAL',
      targetResource: `/compliance (${file})`,
      actionSummary: `Exported Compliance Matrix and ${auditLogs.length} Firestore Audit Log record(s) to formatted PDF with <title>, <abstract>, and <content> headers.`
    });
  };

  const handleDownloadExecutiveAuditTablePDF = () => {
    const file = exportComplianceAuditTablePDF({
      role,
      selectedFrameworkId,
      selectedDomainFilter,
      onlyTreatyGrade,
      auditLogs,
      supervisoryNotes
    });
    setPdfFeedback(`Generated ${file} (Audit Tables)`);
    setTimeout(() => setPdfFeedback(null), 4000);
    void recordAuditEvent({
      eventType: 'BRIEFING_ACCESS',
      severity: 'NOMINAL',
      targetResource: `/compliance (${file})`,
      actionSummary: `Exported Executive Formatted Audit Tables with <title>, <abstract>, and <content> headers.`
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* HEADER & SUMMARY BAR */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-gray-100 flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-indigo-400" />
            <span>Cross-Jurisdictional Compliance-as-Code Matrix</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            NIST <RegulatoryTermTooltip term="OSCAL 1.1.2">OSCAL 1.1.2</RegulatoryTermTooltip> and{' '}
            <RegulatoryTermTooltip term="OPA-Rego">OPA-Rego</RegulatoryTermTooltip> mapped evaluations across 20 statutory frameworks and planetary treaties.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {pdfFeedback && (
            <span className="px-2.5 py-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-700 text-[11px] font-mono">
              ✓ {pdfFeedback}
            </span>
          )}
          <button
            onClick={() => setIsDictationModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 text-cyan-300 text-xs font-mono font-bold transition-colors cursor-pointer"
            title="Dictate verbal observation or compliance summary via Web Speech API"
          >
            <Mic className="w-3.5 h-3.5 text-cyan-400" />
            <span>Dictate Observation</span>
          </button>

          <button
            onClick={() => setIsAssistantOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold shadow-md shadow-cyan-600/20 transition-colors cursor-pointer"
            title="Open AI-powered Regulatory Assistant side-panel grounded in the loaded GIEN governance documentation"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Regulatory Assistant</span>
          </button>

          <button
            onClick={handleDownloadExecutiveAuditTablePDF}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-mono font-bold shadow-md shadow-teal-600/20 transition-colors cursor-pointer"
            title="Export executive-formatted compliance audit tables (20 frameworks & CD-01 to CD-10) to PDF"
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            <span>Executive Audit Table PDF</span>
          </button>

          <button
            onClick={handleDownloadCompliancePDF}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold shadow-md shadow-emerald-600/20 transition-colors cursor-pointer"
            title="Export current Compliance Matrix & Audit Logs to PDF with <title>, <abstract>, and <content> headers"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Export Compliance &amp; Audit PDF</span>
          </button>

          <button
            onClick={handleDownloadOSCAL}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-medium shadow-md shadow-indigo-600/20 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export OSCAL 1.1.2 JSON</span>
          </button>
        </div>
      </div>

      {/* INDEXEDDB PLANETARY MESH OFFLINE CACHE LAYER */}
      <IndexedDbBriefingCacheBar />

      {/* COMPLIANCE SUMMARY METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
          <span className="text-xs font-mono text-gray-400 block">Overall Framework Compliance</span>
          <span className="text-2xl font-bold font-mono text-emerald-400 mt-1 block">98.7%</span>
          <span className="text-[11px] text-gray-400 mt-0.5 block">542 of 549 Controls Evaluated Compliant</span>
        </div>

        <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
          <span className="text-xs font-mono text-gray-400 block">Treaty-Grade Alignment (CFE-1.0)</span>
          <span className="text-2xl font-bold font-mono text-cyan-300 mt-1 block">100.0%</span>
          <span className="text-[11px] text-gray-400 mt-0.5 block">Protocol SGR-028 Invariants Locked</span>
        </div>

        <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
          <span className="text-xs font-mono text-gray-400 block">Open Statutory Remediation Gaps</span>
          <span className="text-2xl font-bold font-mono text-amber-400 mt-1 block">1 Finding</span>
          <span className="text-[11px] text-gray-400 mt-0.5 block">CD-04 (DORA Art. 9, 89% remediated)</span>
        </div>

        <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
          <span className="text-xs font-mono text-gray-400 block">OSCAL 1.1.2 Validation Status</span>
          <span className="text-2xl font-bold font-mono text-indigo-300 mt-1 block">VALIDATED</span>
          <span className="text-[11px] text-gray-400 mt-0.5 block">Signed with NIST FIPS 204 ML-DSA-65</span>
        </div>
      </div>

      {/* REAL-TIME MESH SECTOR & CONTROL DOMAIN COMPLIANCE HEATMAP */}
      <ComplianceHeatmap defaultScope="sectors" />

      {/* D3.JS JURISDICTIONAL COMPLIANCE HEATMAP & GLOBAL REGIME PROJECTION */}
      <JurisdictionalHeatmap />

      {/* FILTER & SEARCH TOOLBAR */}
      <div className="p-4 rounded-xl bg-gray-900 border border-gray-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search control domains, frameworks, or articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-gray-950 border border-gray-800 text-xs text-gray-200 placeholder-gray-500 focus:outline-hidden focus:border-indigo-500 font-mono"
            />
          </div>

          {/* Framework Dropdown */}
          <select
            value={selectedFrameworkId}
            onChange={(e) => setSelectedFrameworkId(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-gray-950 border border-gray-800 text-xs text-gray-200 font-mono focus:outline-hidden"
          >
            <option value="all">All Regulatory Frameworks (20)</option>
            {COMPLIANCE_FRAMEWORKS.map((fw) => (
              <option key={fw.id} value={fw.id}>
                {fw.name} ({fw.jurisdiction})
              </option>
            ))}
          </select>

          {/* Domain Dropdown */}
          <select
            value={selectedDomainFilter}
            onChange={(e) => setSelectedDomainFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-gray-950 border border-gray-800 text-xs text-gray-200 font-mono focus:outline-hidden"
          >
            <option value="all">All Control Domains (10)</option>
            {CONTROL_DOMAINS.map((cd) => (
              <option key={cd.id} value={cd.id}>
                {cd.id}: {cd.name}
              </option>
            ))}
          </select>
        </div>

        {/* Toggles */}
        <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-gray-300 pt-1">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyGaps}
              onChange={(e) => setOnlyGaps(e.target.checked)}
              className="rounded bg-gray-950 border-gray-700 text-indigo-600 focus:ring-0"
            />
            <span>Show Only Active Gaps / Remediation in Flight</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyTreatyGrade}
              onChange={(e) => setOnlyTreatyGrade(e.target.checked)}
              className="rounded bg-gray-950 border-gray-700 text-indigo-600 focus:ring-0"
            />
            <span>Show Treaty-Grade & Constitutional Only</span>
          </label>
        </div>

        {/* Central Regulatory Dictionary Hover-Card Strip */}
        <div className="pt-2.5 border-t border-gray-800/80 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-mono text-indigo-300 font-semibold mr-1">
            Regulatory Acronym Dictionary (Hover/Click):
          </span>
          {[
            'dora',
            'nis2',
            'fed-sr-11-7',
            'fed-sr-26-2',
            'eu-ai-act',
            'nist-ai-rmf',
            'basel-iii-iv',
            'sec-rule-17a4',
            'gdpr',
            'mas-feat',
            'fca-smcr',
            'oscal-112',
            'cfe-1',
            'protocol-sgr-028'
          ].map((key) => (
            <RegulatoryAcronymHoverCard key={key} acronymKey={key} badgeVariant="pill" />
          ))}
        </div>
      </div>

      {/* MASTER COMPLIANCE MATRIX TABLE (SCROLLABLE) */}
      <div className="rounded-xl border border-gray-800 bg-gray-900/90 overflow-hidden shadow-xl">
        <div className="p-4 bg-gray-900 border-b border-gray-800 flex items-center justify-between">
          <div>
            <h2 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
              GIEN Control Domains 01–10 Cross-Jurisdictional Matrix
            </h2>
            <span className="text-[11px] text-gray-400">
              Click any cell to inspect OSCAL 1.1.2 mapping, evidence hashes, and active OPA-Rego policy code.
            </span>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-mono">
            <span className="flex items-center gap-1 text-emerald-400">✓ Compliant</span>
            <span className="flex items-center gap-1 text-amber-400">~ Partial</span>
            <span className="flex items-center gap-1 text-rose-400">✗ Non-Compliant</span>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[580px] overflow-y-auto">
          <table className="w-full text-left text-xs font-mono border-collapse">
            <thead className="bg-gray-950 sticky top-0 z-20 shadow-xs">
              <tr className="border-b border-gray-800 text-gray-400 text-[11px]">
                <th className="py-3 px-4 font-bold text-gray-200 min-w-[240px] sticky left-0 bg-gray-950 z-30 border-r border-gray-800">
                  Control Domain / Sub-Control
                </th>
                {filteredFrameworks.map((fw) => (
                  <th key={fw.id} className="py-3 px-3 font-semibold text-center min-w-[120px] whitespace-nowrap">
                    <div className="flex justify-center">
                      <RegulatoryAcronymHoverCard acronymKey={fw.id} badgeVariant="header">
                        <span>{fw.shortName}</span>
                      </RegulatoryAcronymHoverCard>
                    </div>
                    <div className="text-[9px] text-gray-400 uppercase font-normal mt-0.5">{fw.jurisdiction}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-gray-300">
              {filteredDomains.map((domain) => (
                <tr key={domain.id} className="hover:bg-gray-850/60 transition-colors">
                  {/* Sticky Domain Title Column */}
                  <td className="py-3 px-4 sticky left-0 bg-gray-900 hover:bg-gray-850 z-10 border-r border-gray-800">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-indigo-400">{domain.id}</span>
                      <span className="font-semibold text-gray-100">{domain.name}</span>
                    </div>
                    <div className="text-[10px] text-gray-400 line-clamp-1 mt-0.5">
                      {domain.shortDescription}
                    </div>
                  </td>

                  {/* Framework Status Cells */}
                  {filteredFrameworks.map((fw) => {
                    const status = getCellStatus(domain.id, fw.id);
                    let cellBg = 'bg-emerald-950/20 text-emerald-400 hover:bg-emerald-900/40';
                    let cellSymbol = '✓';

                    if (status === 'PARTIAL') {
                      cellBg = 'bg-amber-950/40 text-amber-300 hover:bg-amber-900/60 font-bold';
                      cellSymbol = '~';
                    } else if (status === 'NON_COMPLIANT') {
                      cellBg = 'bg-rose-950/40 text-rose-400 hover:bg-rose-900/60 font-bold';
                      cellSymbol = '✗';
                    }

                    return (
                      <td
                        key={`${domain.id}-${fw.id}`}
                        onClick={() => handleCellClick(domain, fw)}
                        className={`py-3 px-2 text-center cursor-pointer border-r border-gray-800/40 transition-colors select-none ${cellBg}`}
                        title={`Click to inspect ${domain.id} mapping for ${fw.name}`}
                      >
                        <span className="text-sm font-bold block">{cellSymbol}</span>
                        <span className="text-[9px] opacity-75 uppercase block">{status}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* REGULATORY MILESTONE TIMELINE WITH PRINTABLE PDF EXPORT */}
      <ComplianceMilestoneTimeline />

      {/* OSCAL 1.1.2 VALIDATION ACCORDION */}
      <div className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-3 font-mono text-xs">
        <div className="flex items-center justify-between border-b border-gray-800 pb-2">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-emerald-400" />
            <span className="font-bold text-gray-200 uppercase">
              OSCAL 1.1.2 Machine-Readable Bundle Attestation
            </span>
          </div>
          <StatusBadge status="VERIFIED" size="sm" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-gray-300">
          <div>
            <span className="text-gray-400 block text-[10px]">Bundle Merkle Root:</span>
            <span className="text-emerald-400 font-mono truncate block mt-0.5" title="0x7620a8ff31029da68a9010de55bc3281cda90518fe49120c11ec89b43d410b27">
              0x7620a8ff31029da68a9010de55bc3281cda90518...
            </span>
          </div>
          <div>
            <span className="text-gray-400 block text-[10px]">PQC Signature Suite:</span>
            <span className="text-cyan-300 block mt-0.5">NIST FIPS 204 ML-DSA-65 (Valid)</span>
          </div>
          <div>
            <span className="text-gray-400 block text-[10px]">Assessment Results JSON:</span>
            <span className="text-gray-200 block mt-0.5">100% Schema Valid (NIST 1.1.2)</span>
          </div>
        </div>
      </div>

      {/* OSCAL 1.1.2 VALIDATOR UTILITY WITH DEDICATED DISCREPANCY SIDE-PANEL */}
      <OscalValidator />

      {/* COMPLIANCE REPORT EXPORTER (JSPDF + CRYPTOGRAPHIC VERIFICATION PAGE) */}
      <ComplianceReportExporter
        filteredFrameworks={filteredFrameworks}
        filteredDomains={filteredDomains}
        selectedFrameworkId={selectedFrameworkId}
        selectedDomainFilter={selectedDomainFilter}
        onlyTreatyGrade={onlyTreatyGrade}
        getCellStatus={getCellStatus}
      />

      {/* COMPLIANCE AUDIT TABLE & CRYPTOGRAPHIC VERIFICATION REGISTRY */}
      <ComplianceAuditTable />

      {/* GOVERNANCE AUDIT TRAIL: POLICY MODIFICATIONS & SYSTEMIC THRESHOLD BREACHES */}
      <GovernanceAuditTrail />

      {/* SEC RULE 17a-4 WORM COMPLIANCE AUDIT IMMUTABLE LEDGER */}
      <WORMComplianceAudit />

      {/* COMPLIANCE CELL DETAIL DRAWER */}
      <DetailDrawer
        isOpen={activeDrawerCell !== null}
        onClose={() => setActiveDrawerCell(null)}
        title={activeDrawerCell ? `${activeDrawerCell.domain.id} · ${activeDrawerCell.framework.name}` : ''}
        subtitle={activeDrawerCell?.cell.oscalId}
        badge={
          activeDrawerCell && (
            <StatusBadge status={activeDrawerCell.cell.status} size="sm" />
          )
        }
      >
        {activeDrawerCell && (
          <div className="space-y-6 text-xs font-sans text-gray-200">
            {/* Context Header */}
            <div className="p-3.5 rounded-lg bg-gray-950 border border-gray-800 space-y-1.5 font-mono">
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Framework Acronym:</span>
                <RegulatoryAcronymHoverCard
                  acronymKey={activeDrawerCell.framework.id}
                  badgeVariant="pill"
                />
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Jurisdiction:</span>
                <span className="text-gray-100 font-semibold">{activeDrawerCell.framework.jurisdiction}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Legal Reference:</span>
                <span className="text-gray-300">{activeDrawerCell.cell.articleReference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Assessment Timestamp:</span>
                <span className="text-gray-300">{activeDrawerCell.cell.assessmentTimestamp}</span>
              </div>
            </div>

            {/* Active Finding / Remediation if any */}
            {activeDrawerCell.cell.remediationPlan && (
              <div className="p-3.5 rounded-lg bg-amber-950/30 border border-amber-800/60 text-amber-200 space-y-1 font-mono">
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <span>Active Remediation Plan (GIEN-ZTAI-02):</span>
                </div>
                <p className="text-[11px] leading-relaxed text-amber-300 pt-1">
                  {activeDrawerCell.cell.remediationPlan}
                </p>
              </div>
            )}

            {/* OPA-Rego Policy Snippet */}
            <div className="space-y-1.5">
              <span className="text-gray-400 block font-mono uppercase text-xs">
                Declarative OPA-Rego Compliance-as-Code Policy
              </span>
              <CodeBlock
                code={activeDrawerCell.cell.regoPolicySnippet}
                language="rego"
                filename={`${activeDrawerCell.domain.id.toLowerCase()}_${activeDrawerCell.framework.id}.rego`}
              />
            </div>

            {/* Evidence Artefacts Hashes */}
            <div className="space-y-1.5">
              <span className="text-gray-400 block font-mono uppercase text-xs">
                Merkle-Anchored Evidence Artefacts
              </span>
              <div className="p-3 rounded-lg bg-gray-950 border border-gray-800 font-mono text-[11px] space-y-1 text-gray-300">
                {activeDrawerCell.cell.evidenceArtefacts.map((art, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span>Artefact #{i + 1}:</span>
                    <span className="text-emerald-400">{art}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Sub-controls under this domain */}
            <div className="space-y-1.5">
              <span className="text-gray-400 block font-mono uppercase text-xs">
                Domain Sub-Controls ({activeDrawerCell.domain.subControls.length})
              </span>
              <div className="space-y-2">
                {activeDrawerCell.domain.subControls.map((sc) => (
                  <div key={sc.id} className="p-2.5 rounded-lg bg-gray-950 border border-gray-800 text-xs">
                    <div className="flex items-center justify-between font-mono">
                      <span className="font-bold text-indigo-400">{sc.id}: {sc.title}</span>
                      <span className="text-[10px] text-gray-400">{sc.oscalControlId}</span>
                    </div>
                    <p className="text-[11px] text-gray-400 mt-1 leading-snug">{sc.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </DetailDrawer>
      {/* GOOGLE CONTACTS ORGANIZATIONAL DIRECTORY — COMPLIANCE WORKFLOW COMMUNICATION HUB */}
      <GoogleContactsDirectoryPanel
        defaultDomainFilter={
          selectedDomainFilter !== 'all' ? selectedDomainFilter : 'ALL'
        }
        workflowContextLabel="Compliance-as-Code Matrix & OSCAL 1.1.2 Attestation"
      />

      {/* GOOGLE DRIVE COMPLIANCE DOCUMENTATION PICKER & SHEETS SYNC */}
      <GoogleDriveAndSheetsSyncPanel />

      {/* AI-POWERED REGULATORY ASSISTANT SIDE-PANEL */}
      <RegulatoryAssistantPanel
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        selectedContextSummary={
          activeDrawerCell
            ? `${activeDrawerCell.domain.id} (${activeDrawerCell.domain.name}) × ${activeDrawerCell.framework.name} — Status: ${activeDrawerCell.cell.status} (${activeDrawerCell.cell.articleReference})`
            : `Frameworks: ${selectedFrameworkId.toUpperCase()} | Domains: ${selectedDomainFilter.toUpperCase()} | Gaps Only: ${onlyGaps}`
        }
      />
    </div>
  );
};
