import React, { useState, useEffect } from 'react';
import { CONTROL_DOMAINS } from '../data/gienData';
import { ControlDomain } from '../types/gien';
import { useGovernance } from '../contexts/GovernanceContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { DetailDrawer } from '../components/common/DetailDrawer';
import { ProgressBar } from '../components/common/ProgressBar';
import { ControlDomainForceGraph } from '../components/common/ControlDomainForceGraph';
import { GoogleContactsDirectoryPanel } from '../components/common/GoogleContactsDirectoryPanel';
import {
  RegulatoryTermTooltip,
  AutoHighlightRegulatoryTerms
} from '../components/common/RegulatoryTermTooltip';
import {
  Sliders,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  FileCheck2,
  Search,
  ExternalLink,
  ChevronRight
} from 'lucide-react';

export const ControlDomainsPage: React.FC = () => {
  const { selectedDomainId, setSelectedDomainId } = useGovernance();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState<ControlDomain | null>(null);

  useEffect(() => {
    if (selectedDomainId) {
      const matched = CONTROL_DOMAINS.find((d) => d.id === selectedDomainId);
      if (matched) {
        setSelectedDomain(matched);
      }
      setSelectedDomainId(null);
    }
  }, [selectedDomainId, setSelectedDomainId]);

  const filtered = CONTROL_DOMAINS.filter((d) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      d.id.toLowerCase().includes(q) ||
      d.name.toLowerCase().includes(q) ||
      d.shortDescription.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-gray-100 flex items-center gap-2.5">
            <Sliders className="w-5 h-5 text-indigo-400" />
            <span>GIEN Control Domains 01–10 Supervisory Architecture</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Foundational control domains governing algorithmic provenance, confidential compute, and long-horizon treaty invariants.
          </p>
        </div>

        {/* Search Input */}
        <div className="w-72">
          <input
            type="text"
            placeholder="Search domains or controls..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-xs text-gray-200 placeholder-gray-500 font-mono focus:outline-hidden focus:border-indigo-500"
          />
        </div>
      </div>

      {/* DOMAIN SUMMARY METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
          <span className="text-xs font-mono text-gray-400 block">Total Active Controls</span>
          <span className="text-2xl font-bold font-mono text-gray-100 mt-1 block">264 Controls</span>
          <span className="text-[11px] text-gray-400 mt-0.5 block">Mapped to 20 statutory frameworks</span>
        </div>

        <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
          <span className="text-xs font-mono text-gray-400 block">Mean Domain Compliance</span>
          <span className="text-2xl font-bold font-mono text-emerald-400 mt-1 block">99.4%</span>
          <span className="text-[11px] text-gray-400 mt-0.5 block">9 of 10 Domains at 100%</span>
        </div>

        <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
          <span className="text-xs font-mono text-gray-400 block">Open Remediation Findings</span>
          <span className="text-2xl font-bold font-mono text-amber-400 mt-1 block">1 Item</span>
          <span className="text-[11px] text-gray-400 mt-0.5 block">
            CD-04: <RegulatoryTermTooltip term="GIEN-ZTAI-02">GIEN-ZTAI-02</RegulatoryTermTooltip> (89% complete)
          </span>
        </div>

        <div className="p-4 rounded-xl bg-gray-900 border border-gray-800">
          <span className="text-xs font-mono text-gray-400 block">Treaty Anchor Status</span>
          <span className="text-2xl font-bold font-mono text-cyan-300 mt-1 block">
            <RegulatoryTermTooltip term="CFE-1.0">CFE-1.0</RegulatoryTermTooltip>
          </span>
          <span className="text-[11px] text-gray-400 mt-0.5 block">
            Protocol <RegulatoryTermTooltip term="SGR-028">SGR-028</RegulatoryTermTooltip> Attested
          </span>
        </div>
      </div>

      {/* D3.JS FORCE-DIRECTED CONTROL DOMAIN INTERCONNECTEDNESS & VULNERABILITY PROPAGATION */}
      <ControlDomainForceGraph />

      {/* DOMAINS EXPANDED LIST */}
      <div className="space-y-4">
        {filtered.map((domain) => (
          <div
            key={domain.id}
            className="p-5 rounded-xl bg-gray-900 border border-gray-800 hover:border-gray-700 transition-all space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-800 pb-3">
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-mono font-bold text-xs">
                  {domain.id}
                </span>
                <div>
                  <h3 className="text-base font-bold text-gray-100">{domain.name}</h3>
                  <span className="text-xs font-mono text-gray-400">
                    Lead Architect: {domain.leadArchitect}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right font-mono">
                  <span className="text-base font-bold text-emerald-400">{domain.complianceScore}%</span>
                  <span className="text-[10px] text-gray-400 block">{domain.activeControlsCount} Controls</span>
                </div>
                <StatusBadge status={domain.status} size="sm" />
              </div>
            </div>

            <p className="text-xs text-gray-300 leading-relaxed">
              <AutoHighlightRegulatoryTerms text={domain.shortDescription} />
            </p>

            {/* Key Primitives */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
              <span className="text-gray-400 mr-1 text-[11px]">Primitives:</span>
              {domain.keyPrimitives.map((prim, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded bg-gray-950 text-gray-300 border border-gray-800 text-[11px]"
                >
                  {prim}
                </span>
              ))}
            </div>

            {/* Sub-Controls Preview */}
            <div className="pt-2 border-t border-gray-800/80">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono text-gray-400 uppercase tracking-wider">
                  Associated Sub-Controls ({domain.subControls.length})
                </span>
                <button
                  onClick={() => setSelectedDomain(domain)}
                  className="text-xs font-mono text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                >
                  <span>Detailed Policy Mapping</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                {domain.subControls.map((sc) => (
                  <div key={sc.id} className="p-2.5 rounded bg-gray-950 border border-gray-800 space-y-0.5">
                    <div className="flex justify-between font-mono text-[11px]">
                      <span className="font-bold text-indigo-300">{sc.id}</span>
                      <span className="text-gray-400">{sc.oscalControlId}</span>
                    </div>
                    <div className="font-semibold text-gray-200 text-[11px] truncate">{sc.title}</div>
                    <p className="text-[10px] text-gray-400 line-clamp-1">{sc.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* DETAIL DRAWER */}
      <DetailDrawer
        isOpen={selectedDomain !== null}
        onClose={() => setSelectedDomain(null)}
        title={selectedDomain ? `${selectedDomain.id}: ${selectedDomain.name}` : ''}
        subtitle={`Architectural Lead: ${selectedDomain?.leadArchitect}`}
        badge={selectedDomain && <StatusBadge status={selectedDomain.status} size="sm" />}
      >
        {selectedDomain && (
          <div className="space-y-6 text-xs text-gray-200">
            <div className="p-3.5 rounded-lg bg-gray-950 border border-gray-800 space-y-2 font-mono">
              <div className="flex justify-between">
                <span className="text-gray-400">Compliance Ratio:</span>
                <span className="text-emerald-400 font-bold">{selectedDomain.complianceScore}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Active Controls:</span>
                <span>{selectedDomain.activeControlsCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Open Supervisory Findings:</span>
                <span className={selectedDomain.openFindingsCount > 0 ? 'text-amber-400' : 'text-gray-400'}>
                  {selectedDomain.openFindingsCount}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-gray-400 block font-mono uppercase text-xs">
                Supervisory Objective
              </span>
              <p className="p-3 rounded-lg bg-gray-950 border border-gray-800 leading-relaxed">
                {selectedDomain.shortDescription}
              </p>
            </div>

            <div className="space-y-3">
              <span className="text-gray-400 block font-mono uppercase text-xs">
                Sub-Control Specifications & OSCAL Mappings
              </span>
              <div className="space-y-2.5">
                {selectedDomain.subControls.map((sc) => (
                  <div key={sc.id} className="p-3 rounded-lg bg-gray-950 border border-gray-800 space-y-1">
                    <div className="flex items-center justify-between font-mono">
                      <span className="font-bold text-indigo-300 text-xs">{sc.id}: {sc.title}</span>
                      <span className="text-[10px] text-gray-400 px-1.5 py-0.5 rounded bg-gray-900 border border-gray-800">
                        {sc.oscalControlId}
                      </span>
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed mt-1">{sc.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </DetailDrawer>

      {/* GOOGLE CONTACTS ORGANIZATIONAL DIRECTORY — GOVERNANCE WORKFLOW COMMUNICATION LINKS */}
      <GoogleContactsDirectoryPanel
        defaultDomainFilter={selectedDomain ? selectedDomain.id : 'ALL'}
        workflowContextLabel={
          selectedDomain
            ? `${selectedDomain.id}: ${selectedDomain.name} Governance Workflow`
            : 'Control Domains CD-01–10 Governance Architecture'
        }
      />
    </div>
  );
};
