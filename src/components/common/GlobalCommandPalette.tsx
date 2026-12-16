import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useGovernance } from '../../contexts/GovernanceContext';
import { usePersonas } from '../../contexts/PersonaContext';
import { CONTROL_DOMAINS, LEDGER_AUDIT_TRAIL } from '../../data/gienData';
import { exportRegulatorDossierPDF } from '../../utils/dossierPdfExporter';
import {
  Command,
  Search,
  LayoutDashboard,
  Activity,
  ShieldCheck,
  Layers,
  Sliders,
  KeyRound,
  Cpu,
  Compass,
  FileCheck2,
  PackageCheck,
  Sparkles,
  Mic,
  Download,
  BellRing,
  ArrowRight,
  X,
  CornerDownLeft,
  Code,
  BookOpen,
  Network
} from 'lucide-react';

export interface CommandPaletteItem {
  id: string;
  title: string;
  subtitle: string;
  category:
    | 'NAVIGATION'
    | 'CONTROL_DOMAIN'
    | 'PROMPT_TEMPLATE'
    | 'AUDIT_LOG'
    | 'GOVERNANCE_ACTION'
    | 'ROLE_PERSPECTIVE';
  keywords: string;
  route?: string;
  shortcut?: string;
  icon: React.FC<{ className?: string }>;
  action: () => void;
}

interface GlobalCommandPaletteProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export const GlobalCommandPalette: React.FC<GlobalCommandPaletteProps> = ({
  isOpen,
  onOpenChange
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    role,
    setRole,
    computeMode,
    setComputeMode,
    setIsDictationModalOpen,
    setIsAlertDrawerOpen,
    setSelectedDomainId,
    liveRiskIndices,
    supervisoryNotes,
    auditLogs,
    recordAuditEvent
  } = useGovernance();
  const { templates, governanceAuditLog } = usePersonas();

  const [query, setQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<
    | 'ALL'
    | 'NAVIGATION'
    | 'CONTROL_DOMAIN'
    | 'PROMPT_TEMPLATE'
    | 'AUDIT_LOG'
    | 'GOVERNANCE_ACTION'
    | 'ROLE_PERSPECTIVE'
  >('ALL');
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Global keyboard listener for Ctrl+K / Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!isOpen);
      } else if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onOpenChange]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const commands: CommandPaletteItem[] = useMemo(() => {
    const goToPage = (path: string, label: string) => {
      navigate(path);
      onOpenChange(false);
      void recordAuditEvent({
        eventType: 'BRIEFING_ACCESS',
        severity: 'NOMINAL',
        targetResource: `${label} (${path})`,
        actionSummary: `Navigated to ${label} (${path}) via Ctrl+K Global Command Palette.`
      });
    };

    return [
      // 1. All 11 Navigation Pages
      {
        id: 'nav-dashboard',
        title: 'Supervisory Brief (Dashboard)',
        subtitle: 'Executive summary, 30-day D3 risk trend line chart, Prompt Workbench, and WORM audit log',
        category: 'NAVIGATION',
        keywords: 'dashboard home supervisory brief overview executive summary d3 line chart prompt templates',
        route: '/dashboard',
        shortcut: 'G D',
        icon: LayoutDashboard,
        action: () => goToPage('/dashboard', 'Supervisory Brief')
      },
      {
        id: 'nav-compliance',
        title: 'Compliance Matrix',
        subtitle: 'Cross-jurisdictional OSCAL 1.1.2 & OPA-Rego matrix across 20 frameworks (DORA, EU AI Act, SR 11-7)',
        category: 'NAVIGATION',
        keywords: 'compliance matrix dora nis2 eu ai act sr 11-7 oscal rego frameworks statutory',
        route: '/compliance',
        shortcut: 'G C',
        icon: ShieldCheck,
        action: () => goToPage('/compliance', 'Compliance Matrix')
      },
      {
        id: 'nav-digital-twin',
        title: 'Digital Twin Panels',
        subtitle: 'Panels 13–15: Cross-G-SIFI liquidity cascades, cyber-physical grid coupling, and adversarial swarms',
        category: 'NAVIGATION',
        keywords: 'digital twin panels 13 14 15 simulation liquidity stress grid swarm',
        route: '/digital-twin',
        shortcut: 'G T',
        icon: Cpu,
        action: () => goToPage('/digital-twin', 'Digital Twin Panels')
      },
      {
        id: 'nav-scenario-planner',
        title: 'Scenario Planner',
        subtitle: 'Interactive multi-variable counterfactual stress testing and macro-prudential shock simulator',
        category: 'NAVIGATION',
        keywords: 'scenario planner stress test shock counterfactual sandbox simulation',
        route: '/scenario-planner',
        shortcut: 'G S',
        icon: Compass,
        action: () => goToPage('/scenario-planner', 'Scenario Planner')
      },
      {
        id: 'nav-risk-indices',
        title: 'Systemic Risk Telemetry',
        subtitle: 'Live 100Hz monitoring of S_sys, G-SRI, C-SRI, p(doom), Δ_drift, and custom threshold configuration',
        category: 'NAVIGATION',
        keywords: 'systemic risk indices telemetry s_sys g-sri c-sri p(doom) drift radar thresholds',
        route: '/risk-indices',
        shortcut: 'G R',
        icon: Activity,
        action: () => goToPage('/risk-indices', 'Systemic Risk Telemetry')
      },
      {
        id: 'nav-governance-stacks',
        title: 'Governance Stacks',
        subtitle: 'Sentinel v2.4, Aegis-ZK, and Ombudsman multi-layer runtime governance architectures',
        category: 'NAVIGATION',
        keywords: 'governance stacks sentinel aegis ombudsman runtime architecture',
        route: '/governance-stacks',
        shortcut: 'G K',
        icon: Layers,
        action: () => goToPage('/governance-stacks', 'Governance Stacks')
      },
      {
        id: 'nav-control-domains',
        title: 'Control Domains 01–10',
        subtitle: 'Foundational GIEN control domains, D3 force-directed vulnerability propagation graph, and sub-controls',
        category: 'NAVIGATION',
        keywords: 'control domains cd-01 cd-04 cd-10 force graph vulnerability propagation',
        route: '/control-domains',
        shortcut: 'G M',
        icon: Sliders,
        action: () => goToPage('/control-domains', 'Control Domains 01–10')
      },
      {
        id: 'nav-cryptographic-integrity',
        title: 'Cryptographic Integrity',
        subtitle: 'Post-quantum ML-DSA-65 / SLH-DSA WORM ledger, RTEE attestation quotes, and zkML proofs',
        category: 'NAVIGATION',
        keywords: 'cryptographic integrity pqc ml-dsa worm ledger rtee vtpm zkml',
        route: '/cryptographic-integrity',
        shortcut: 'G I',
        icon: KeyRound,
        action: () => goToPage('/cryptographic-integrity', 'Cryptographic Integrity')
      },
      {
        id: 'nav-constitutional',
        title: 'Constitutional Invariants',
        subtitle: '24 TLA+ formally verified treaty invariants (CI-001 to CI-024) under CFE-1.0 and Protocol SGR-028',
        category: 'NAVIGATION',
        keywords: 'constitutional invariants ci-001 tla+ apalache cfe-1.0 sgr-028 treaty',
        route: '/constitutional',
        shortcut: 'G V',
        icon: FileCheck2,
        action: () => goToPage('/constitutional', 'Constitutional Invariants')
      },
      {
        id: 'nav-submission-packages',
        title: 'Submission Packages',
        subtitle: 'Regulator-ready supervisory college dossiers, Annex IV conformity bundles, and cryptographic receipts',
        category: 'NAVIGATION',
        keywords: 'submission packages dossiers college filings annex iv bundles',
        route: '/submission-packages',
        shortcut: 'G P',
        icon: PackageCheck,
        action: () => goToPage('/submission-packages', 'Submission Packages')
      },
      {
        id: 'nav-long-horizon',
        title: 'Long-Horizon & Ω-GAR',
        subtitle: 'Phases VII through XIII and Omega Governance Dissolution Arc (2026 → 2100+)',
        category: 'NAVIGATION',
        keywords: 'long horizon omega gar dissolution epochs future interstellar',
        route: '/long-horizon',
        shortcut: 'G O',
        icon: Sparkles,
        action: () => goToPage('/long-horizon', 'Long-Horizon & Ω-GAR')
      },
      {
        id: 'nav-prompt-architect',
        title: 'Prompt Architect Studio',
        subtitle: 'Prompt validation, EU AI Act / DORA / NIS2 tagging, React Diff Viewer, benchmarks & SEC 17a-4 audit log',
        category: 'NAVIGATION',
        keywords: 'prompt architect templates nis2 dora eu ai act react diff viewer benchmark',
        route: '/prompt-architect',
        shortcut: 'G A',
        icon: Code,
        action: () => goToPage('/prompt-architect', 'Prompt Architect Studio')
      },
      {
        id: 'nav-governance-report',
        title: 'Frontier Governance Report',
        subtitle: 'AGI/ASI safety, EU AI Act/DORA/NIST/ISO 42001 impact & conflicts, CEE, and WORM scalability dossier',
        category: 'NAVIGATION',
        keywords: 'frontier governance report agi asi safety dora eu ai act nist iso 42001 cee worm monitoring',
        route: '/governance-report',
        shortcut: 'G F',
        icon: BookOpen,
        action: () => goToPage('/governance-report', 'Frontier Governance Report')
      },
      {
        id: 'nav-eaip',
        title: 'EAIP & Ethics Protocol',
        subtitle: 'Enterprise AI Agent Interoperability Protocol mesh topology, bias engine, and RLHF workflow engine',
        category: 'NAVIGATION',
        keywords: 'eaip ethics interoperability agent protocol bias parity rlhf',
        route: '/eaip',
        shortcut: 'G E',
        icon: Network,
        action: () => goToPage('/eaip', 'EAIP & Ethics Protocol')
      },

      // 1b. Governance Control Domains (CD-01 through CD-10)
      ...CONTROL_DOMAINS.map((cd) => ({
        id: `cmd-domain-${cd.id}`,
        title: `${cd.id}: ${cd.name}`,
        subtitle: `${cd.complianceScore}% Compliance · Lead: ${cd.leadArchitect} · ${cd.keyPrimitives.slice(0, 3).join(', ')}`,
        category: 'CONTROL_DOMAIN' as const,
        keywords: `${cd.id} ${cd.name} ${cd.shortDescription} ${cd.keyPrimitives.join(' ')}`,
        route: '/control-domains',
        icon: Sliders,
        action: () => {
          setSelectedDomainId(cd.id);
          goToPage('/control-domains', `${cd.id}: ${cd.name}`);
        }
      })),

      // 1c. Prompt Templates
      ...templates.map((tpl) => ({
        id: `cmd-tpl-${tpl.id || tpl.name}`,
        title: `Template: ${tpl.name || 'Untitled'}`,
        subtitle: `${tpl.category || 'General'} · Jurisdictions: ${(tpl.jurisdictions || []).join(', ') || 'Global'}`,
        category: 'PROMPT_TEMPLATE' as const,
        keywords: `${tpl.id || ''} ${tpl.name || ''} ${tpl.category || ''} ${(tpl.jurisdictions || []).join(' ')} ${(tpl.tags || []).join(' ')} ${tpl.description || ''}`,
        route: `/prompt-architect?templateId=${encodeURIComponent(tpl.id || '')}`,
        icon: Code,
        action: () =>
          goToPage(
            `/prompt-architect?templateId=${encodeURIComponent(tpl.id || '')}`,
            tpl.name || 'Prompt Template'
          )
      })),

      // 1d. SEC 17a-4 & WORM Audit Logs
      ...governanceAuditLog.map((entry) => ({
        id: `cmd-audit-17a4-${entry.id}`,
        title: `${entry.recordId}: ${entry.targetName}`,
        subtitle: `${entry.eventType} · ${entry.jurisdictions.join(', ')} · ${entry.timestampUTC}`,
        category: 'AUDIT_LOG' as const,
        keywords: `${entry.recordId} ${entry.eventType} ${entry.targetName} ${entry.actor} ${entry.summary} ${entry.jurisdictions.join(' ')}`,
        route: '/prompt-architect?tab=audit-log',
        icon: KeyRound,
        action: () => goToPage('/prompt-architect?tab=audit-log', `${entry.recordId} Audit Record`)
      })),
      ...auditLogs.map((log) => ({
        id: `cmd-audit-gov-${log.id}`,
        title: `${log.eventType}: ${log.targetResource}`,
        subtitle: `${log.timestampUTC} · ${log.severity} · ${log.actorRole.toUpperCase()}`,
        category: 'AUDIT_LOG' as const,
        keywords: `${log.eventType} ${log.targetResource} ${log.actionSummary} ${log.pqcSignatureHash} ${log.severity}`,
        route: '/cryptographic-integrity',
        icon: KeyRound,
        action: () => goToPage('/cryptographic-integrity', `Audit ${log.eventType}`)
      })),
      ...LEDGER_AUDIT_TRAIL.map((blk) => ({
        id: `cmd-audit-blk-${blk.blockNumber}`,
        title: `Merkle-DAG Block #${blk.blockNumber} (${blk.operationType})`,
        subtitle: `${blk.pqcSignatureAlgo} · ${blk.txCount} tx · ${blk.timestampUTC}`,
        category: 'AUDIT_LOG' as const,
        keywords: `block ${blk.blockNumber} ${blk.operationType} ${blk.pqcSignatureAlgo} ${blk.hash} ${blk.merkleRoot}`,
        route: '/cryptographic-integrity',
        icon: KeyRound,
        action: () => goToPage('/cryptographic-integrity', `Merkle-DAG Block #${blk.blockNumber}`)
      })),

      // 2. Governance & Supervisory Quick Actions
      {
        id: 'act-dictate-observation',
        title: 'Dictate Supervisory Observation (Web Speech API)',
        subtitle: 'Open the voice dictation studio to record verbal summaries into the briefing system',
        category: 'GOVERNANCE_ACTION',
        keywords: 'dictate observation voice speech microphone note record',
        shortcut: 'Alt+M',
        icon: Mic,
        action: () => {
          onOpenChange(false);
          setIsDictationModalOpen(true);
        }
      },
      {
        id: 'act-export-pdf',
        title: 'Export Compliance & Audit Dossier (PDF)',
        subtitle: 'Generate formatted jsPDF regulatory submission with <title>, <abstract>, and <content> headers',
        category: 'GOVERNANCE_ACTION',
        keywords: 'export download pdf report compliance audit log jspdf dossier',
        shortcut: 'Alt+P',
        icon: Download,
        action: () => {
          onOpenChange(false);
          exportRegulatorDossierPDF({
            view: location.pathname === '/compliance' ? 'compliance' : 'dashboard',
            role,
            liveIndices: liveRiskIndices,
            supervisoryNotes,
            auditLogs
          });
        }
      },
      {
        id: 'act-open-alerts',
        title: 'Open Supervisory Alert Stream Drawer',
        subtitle: 'Inspect active advisories, GIEN-ZTAI-02 status, and acknowledge supervisory notifications',
        category: 'GOVERNANCE_ACTION',
        keywords: 'alerts notifications drawer advisories gien-ztai-02',
        icon: BellRing,
        action: () => {
          onOpenChange(false);
          setIsAlertDrawerOpen(true);
        }
      },
      {
        id: 'act-toggle-compute',
        title: `Toggle Compute Allocation Regime (Current: ${computeMode})`,
        subtitle: 'Switch planetary mesh compute allocation between BASELINE and ELEVATED verification regimes',
        category: 'GOVERNANCE_ACTION',
        keywords: 'compute regime baseline elevated toggle allocation',
        icon: Cpu,
        action: () => {
          setComputeMode(computeMode === 'BASELINE' ? 'ELEVATED' : 'BASELINE');
          onOpenChange(false);
        }
      },

      // 3. Role Perspective Switches
      {
        id: 'role-regulator',
        title: 'Switch Perspective: Regulator / Supervisory Authority',
        subtitle: 'Focus on statutory compliance, treaty audits, and college submission packets',
        category: 'ROLE_PERSPECTIVE',
        keywords: 'role perspective regulator supervisor authority',
        icon: ShieldCheck,
        action: () => {
          setRole('regulator');
          onOpenChange(false);
        }
      },
      {
        id: 'role-engineer',
        title: 'Switch Perspective: Institution / Governance Engineer',
        subtitle: 'Focus on OSCAL validation, RTEE attestation, zkML pipelines, and microcode patches',
        category: 'ROLE_PERSPECTIVE',
        keywords: 'role perspective engineer devsecops institution',
        icon: Sliders,
        action: () => {
          setRole('engineer');
          onOpenChange(false);
        }
      },
      {
        id: 'role-executive',
        title: 'Switch Perspective: Executive Leadership & Board',
        subtitle: 'Focus on macro systemic risk postures, capital surcharges, and G-SIFI contagion',
        category: 'ROLE_PERSPECTIVE',
        keywords: 'role perspective executive board leadership',
        icon: Activity,
        action: () => {
          setRole('executive');
          onOpenChange(false);
        }
      }
    ];
  }, [
    navigate,
    onOpenChange,
    recordAuditEvent,
    location.pathname,
    role,
    liveRiskIndices,
    supervisoryNotes,
    auditLogs,
    computeMode,
    setComputeMode,
    setIsDictationModalOpen,
    setIsAlertDrawerOpen,
    setSelectedDomainId,
    setRole,
    templates,
    governanceAuditLog
  ]);

  const filteredCommands = useMemo(() => {
    const pool =
      selectedCategory === 'ALL'
        ? commands
        : commands.filter((c) => c.category === selectedCategory);

    if (!query.trim()) return pool;

    const tokens = query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    return pool.filter((item) => {
      const haystack = `${item.title} ${item.subtitle} ${item.keywords} ${item.route || ''}`.toLowerCase();
      return tokens.every((t) => haystack.includes(t));
    });
  }, [commands, query, selectedCategory]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, selectedCategory]);

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filteredCommands.length > 0 ? (prev + 1) % filteredCommands.length : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filteredCommands.length > 0
          ? (prev - 1 + filteredCommands.length) % filteredCommands.length
          : 0
      );
    } else if (e.key === 'Enter' && filteredCommands[activeIndex]) {
      e.preventDefault();
      filteredCommands[activeIndex].action();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={() => onOpenChange(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Global Command Palette"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl bg-gray-900 border border-indigo-500/50 shadow-2xl shadow-black overflow-hidden"
      >
        {/* Top Search Bar */}
        <div className="p-3.5 bg-gray-950 border-b border-gray-800 flex items-center gap-3">
          <div className="p-1.5 rounded-lg bg-indigo-950 border border-indigo-700/70 text-indigo-400">
            <Command className="w-4 h-4" />
          </div>
          <Search className="w-4 h-4 text-gray-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a page or command (e.g., Compliance, Digital Twin, Scenario Planner, Risk)..."
            className="flex-1 bg-transparent text-xs sm:text-sm font-mono text-gray-100 placeholder-gray-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="text-gray-400 hover:text-gray-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <span className="px-2 py-0.5 rounded bg-gray-900 border border-gray-800 text-[10px] font-mono text-gray-400">
            ESC
          </span>
        </div>

        {/* Category Filter Bar */}
        <div className="px-4 py-2 bg-gray-900 border-b border-gray-800 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'ALL', label: 'All' },
                { id: 'NAVIGATION', label: 'Pages (14)' },
                { id: 'CONTROL_DOMAIN', label: 'Domains (10)' },
                { id: 'PROMPT_TEMPLATE', label: `Templates (${templates.length})` },
                { id: 'AUDIT_LOG', label: `Audit Logs (${governanceAuditLog.length + auditLogs.length + LEDGER_AUDIT_TRAIL.length})` },
                { id: 'GOVERNANCE_ACTION', label: 'Actions' },
                { id: 'ROLE_PERSPECTIVE', label: 'Roles' }
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCategory(tab.id)}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedCategory === tab.id
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'bg-gray-950 text-gray-400 hover:text-gray-200 border border-gray-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <span className="text-[10px] text-gray-500">
            {filteredCommands.length} item(s)
          </span>
        </div>

        {/* Command Items List */}
        <div className="max-h-[380px] overflow-y-auto divide-y divide-gray-800/60">
          {filteredCommands.length === 0 ? (
            <div className="p-8 text-center text-xs font-mono text-gray-400 space-y-2">
              <p>No pages or commands match &ldquo;{query}&rdquo;.</p>
              <p className="text-[11px] text-gray-500">
                Try searching for Compliance, Digital Twin, Scenario Planner, Control Domains, or Constitutional Invariants.
              </p>
            </div>
          ) : (
            filteredCommands.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === activeIndex;
              const isCurrentRoute = item.route && item.route === location.pathname;

              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => item.action()}
                  className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isSelected ? 'bg-indigo-950/60' : 'hover:bg-gray-800/50'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div
                      className={`p-2 rounded-lg border shrink-0 mt-0.5 ${
                        isSelected
                          ? 'bg-indigo-600 text-white border-indigo-400'
                          : 'bg-gray-950 text-indigo-400 border-gray-800'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold font-mono text-gray-100">
                          {item.title}
                        </span>
                        {item.route && (
                          <span className="text-[10px] font-mono text-indigo-300 bg-indigo-950/80 px-1.5 py-0.5 rounded border border-indigo-800/60">
                            {item.route}
                          </span>
                        )}
                        {isCurrentRoute && (
                          <span className="text-[10px] font-mono text-emerald-400 font-bold">
                            ● CURRENT PAGE
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-400 truncate mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 text-[10px] font-mono text-gray-400">
                    {item.shortcut && (
                      <span className="px-1.5 py-0.5 rounded bg-gray-950 border border-gray-800 text-gray-300">
                        {item.shortcut}
                      </span>
                    )}
                    <ArrowRight
                      className={`w-3.5 h-3.5 ${
                        isSelected ? 'text-cyan-300 translate-x-0.5' : 'text-gray-600'
                      } transition-transform`}
                    />
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Quick Page Jump Chips & Keyboard Legend */}
        <div className="px-4 py-2.5 bg-gray-950 border-t border-gray-800 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-gray-400">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-gray-500">Quick Jump:</span>
            {[
              { label: 'Compliance', path: '/compliance' },
              { label: 'Digital Twin', path: '/digital-twin' },
              { label: 'Scenario Planner', path: '/scenario-planner' },
              { label: 'Risk Telemetry', path: '/risk-indices' },
              { label: 'Domains 01–10', path: '/control-domains' }
            ].map((q) => (
              <button
                key={q.path}
                type="button"
                onClick={() => {
                  navigate(q.path);
                  onOpenChange(false);
                }}
                className="px-2 py-0.5 rounded bg-gray-900 hover:bg-indigo-950 text-cyan-300 border border-gray-800 cursor-pointer"
              >
                {q.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-gray-500">
            <span className="flex items-center gap-1">
              <CornerDownLeft className="w-3 h-3" /> Enter to select
            </span>
            <span>·</span>
            <span>Ctrl+K Toggle</span>
          </div>
        </div>
      </div>
    </div>
  );
};
