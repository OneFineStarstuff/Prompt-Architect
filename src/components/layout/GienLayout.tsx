import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useGovernance } from '../../contexts/GovernanceContext';
import { UserRole } from '../../types/gien';
import {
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
  ChevronLeft,
  ChevronRight,
  BellRing,
  ShieldAlert,
  X,
  ChevronDown,
  Lock,
  ExternalLink,
  Mic,
  Command,
  FolderOpen,
  Download,
  Octagon,
  Code,
  Printer,
  BookOpen,
  Network
} from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { VoiceBriefingControl } from '../common/VoiceBriefingControl';
import { VoiceNavigationControl } from '../common/VoiceNavigationControl';
import { VoiceCommander } from '../common/VoiceCommander';
import { SupervisoryDictationPanel } from '../common/SupervisoryDictationPanel';
import { GlobalFuzzySearchBar } from '../common/GlobalFuzzySearchBar';
import { GlobalCommandPalette } from '../common/GlobalCommandPalette';
import { GoogleDriveSidebarBrowser } from '../common/GoogleDriveSidebarBrowser';
import { GlobalEmergencyStopModal } from '../common/GlobalEmergencyStopModal';
import { SidebarAlertsSection } from './SidebarAlertsSection';
import { PrintablePageDossierSummary } from './PrintablePageDossierSummary';
import { GlobalStatusBar } from './GlobalStatusBar';
import { exportCurrentViewDossierPdfBlob } from '../../utils/dossierPdfExporter';
import { exportGovernanceReportDossierPDF } from '../../utils/governanceReportPdfExporter';
import { logComplianceInteraction } from '../../utils/complianceAuditLogger';

export const GienLayout: React.FC = () => {
  const {
    role,
    setRole,
    phase,
    setPhase,
    evaluationWindow,
    alerts,
    acknowledgeAlert,
    isAlertDrawerOpen,
    setIsAlertDrawerOpen,
    isSidebarCollapsed,
    setIsSidebarCollapsed,
    computeMode,
    setComputeMode,
    supervisoryNotes,
    isDictationModalOpen,
    setIsDictationModalOpen,
    liveRiskIndices,
    toastAlerts,
    dismissToastAlert,
    resetRiskIndicesToNominal,
    recordAuditEvent
  } = useGovernance();

  const location = useLocation();
  const prevPathRef = useRef<string>(location.pathname);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [killSwitchModalOpen, setKillSwitchModalOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isDriveBrowserOpen, setIsDriveBrowserOpen] = useState(false);

  const unacknowledgedAlertsCount = alerts.filter((a) => !a.acknowledged).length;

  const roleLabels: Record<UserRole, { label: string; badge: string; desc: string }> = {
    regulator: {
      label: 'Regulator / Supervisory Authority',
      badge: 'SUPERVISOR',
      desc: 'Full regulatory compliance, treaty audits, and college submission packets'
    },
    engineer: {
      label: 'Institution / Governance Engineer',
      badge: 'DEVSECOPS',
      desc: 'OSCAL validation, TEE attestation, zkML pipelines, and vulnerability patches'
    },
    executive: {
      label: 'Executive Leadership & Board',
      badge: 'EXECUTIVE',
      desc: 'Strategic systemic risk postures, capital surcharges, and macro indices'
    },
    educational: {
      label: 'Educational & Research Stakeholder',
      badge: 'RESEARCH',
      desc: 'Annotated frameworks, scenario planning sandbox, and constitutional explorer'
    }
  };

  const navItems = [
    { to: '/dashboard', label: 'Supervisory Brief', icon: LayoutDashboard },
    { to: '/risk-indices', label: 'Systemic Risk Telemetry', icon: Activity },
    { to: '/compliance', label: 'Compliance Matrix', icon: ShieldCheck },
    { to: '/governance-stacks', label: 'Governance Stacks', icon: Layers },
    { to: '/control-domains', label: 'Control Domains 01–10', icon: Sliders },
    { to: '/cryptographic-integrity', label: 'Cryptographic Integrity', icon: KeyRound },
    { to: '/digital-twin', label: 'Digital Twin Panels', icon: Cpu },
    { to: '/scenario-planner', label: 'Scenario Planner', icon: Compass },
    { to: '/constitutional', label: 'Constitutional Invariants', icon: FileCheck2 },
    { to: '/prompt-architect', label: 'Prompt Architect Studio', icon: Code },
    { to: '/submission-packages', label: 'Submission Packages', icon: PackageCheck },
    { to: '/long-horizon', label: 'Long-Horizon & Ω-GAR', icon: Sparkles },
    { to: '/governance-report', label: 'Frontier Governance Report', icon: BookOpen },
    { to: '/eaip', label: 'EAIP & Ethics Protocol', icon: Network }
  ];

  // Derive page title from pathname
  const currentNavItem = navItems.find((item) => item.to === location.pathname);
  const currentTitle = currentNavItem ? currentNavItem.label : 'Supervisory Brief';

  // Record BRIEFING_ACCESS audit event when navigating between briefing routes
  useEffect(() => {
    if (prevPathRef.current !== location.pathname) {
      prevPathRef.current = location.pathname;
      void recordAuditEvent({
        eventType: 'BRIEFING_ACCESS',
        severity: 'NOMINAL',
        targetResource: `${currentTitle} (${location.pathname})`,
        actionSummary: `Accessed regulatory briefing module ${currentTitle} (${location.pathname}) under ${role.toUpperCase()} perspective.`
      });
    }
  }, [location.pathname, currentTitle, role, recordAuditEvent]);

  // Global keyboard shortcut (Ctrl+Shift+K) for Emergency Stop
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setKillSwitchModalOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="flex h-screen bg-gray-950 text-gray-100 overflow-hidden font-sans print-shell">
      {/* LEFT SIDEBAR */}
      <aside
        className={`no-print flex flex-col bg-gray-900 border-r border-gray-800 transition-all duration-300 z-30 shrink-0 select-none ${
          isSidebarCollapsed ? 'w-18' : 'w-64'
        }`}
      >
        {/* Brand / Logo Area */}
        <div className="flex items-center justify-between px-4 h-16 border-b border-gray-800">
          {!isSidebarCollapsed ? (
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold font-mono text-sm shadow-md shadow-indigo-600/30">
                Ω
              </div>
              <div>
                <span className="font-bold text-sm tracking-tight text-gray-100 block">
                  GIEN SUPERVISORY
                </span>
                <span className="text-[10px] font-mono text-indigo-400 block tracking-wider">
                  MESH CONTROL PLANE
                </span>
              </div>
            </div>
          ) : (
            <div className="w-8 h-8 mx-auto rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold font-mono text-sm">
              Ω
            </div>
          )}

          <button
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="p-1 rounded-lg text-gray-400 hover:text-gray-200 hover:bg-gray-800 transition-colors"
            title={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isSidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 shadow-xs'
                      : 'text-gray-400 hover:text-gray-100 hover:bg-gray-800/60'
                  } ${isSidebarCollapsed ? 'justify-center px-2' : ''}`
                }
                title={isSidebarCollapsed ? item.label : undefined}
              >
                <Icon className="w-4 h-4 shrink-0 text-current" />
                {!isSidebarCollapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* REAL-TIME SYSTEMIC RISK ALERTS SECTION */}
        <SidebarAlertsSection isCollapsed={isSidebarCollapsed} />

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-gray-800 bg-gray-900/80">
          {!isSidebarCollapsed ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-gray-400">Compute Regime:</span>
                <button
                  onClick={() => setComputeMode(computeMode === 'BASELINE' ? 'ELEVATED' : 'BASELINE')}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    computeMode === 'BASELINE'
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      : 'bg-amber-950 text-amber-300 border border-amber-800'
                  }`}
                  title="Click to toggle compute allocation regime"
                >
                  {computeMode} (94.2%)
                </button>
              </div>

              <button
                onClick={() => setKillSwitchModalOpen(true)}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md bg-rose-950/40 border border-rose-900/60 hover:bg-rose-950/70 text-rose-300 text-[11px] font-mono transition-colors"
              >
                <span className="flex items-center gap-1.5">
                  <Lock className="w-3 h-3 text-rose-400" />
                  <span>EMERGENCY OVERRIDE</span>
                </span>
                <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setKillSwitchModalOpen(true)}
              className="w-8 h-8 mx-auto flex items-center justify-center rounded bg-rose-950/60 border border-rose-900/60 text-rose-300"
              title="Emergency Kill-Switch (Armed)"
            >
              <Lock className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>

      {/* MAIN VIEWPORT */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden print-shell">
        {/* TOP HEADER */}
        <header className="no-print h-16 px-6 bg-gray-900 border-b border-gray-800 flex items-center justify-between gap-4 z-20 shrink-0">
          {/* Left: Breadcrumbs & Current Page */}
          <div className="flex items-center gap-3 min-w-0 shrink-0">
            <span className="text-xs font-mono text-gray-400 hidden sm:inline">GIEN</span>
            <span className="text-gray-400 hidden sm:inline">/</span>
            <h1 className="text-sm font-semibold text-gray-100 truncate">
              {currentTitle}
            </h1>
            <span className="px-2 py-0.5 rounded bg-indigo-950/80 border border-indigo-800/60 text-indigo-300 font-mono text-[10px] font-bold tracking-wider">
              {phase}
            </span>
          </div>

          {/* Center: Global Fuzzy Search Bar */}
          <GlobalFuzzySearchBar />

          {/* Right: Actions, Evaluation Window & Role Selector */}
          <div className="flex items-center gap-3">
            {/* Global Command Palette (Ctrl+K) Trigger Button */}
            <button
              type="button"
              onClick={() => setIsCommandPaletteOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-700/80 text-indigo-200 text-xs font-mono transition-colors cursor-pointer"
              title="Open Global Command Palette (Ctrl+K) to navigate across Compliance, Digital Twin, Scenario Planner, and all pages"
            >
              <Command className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden xl:inline">Command</span>
              <span className="px-1.5 py-0.5 rounded bg-gray-950 border border-indigo-800/80 text-[10px] text-cyan-300 font-bold">
                Ctrl+K
              </span>
            </button>

            {/* Google Drive Sidebar Browser Trigger Button */}
            <button
              type="button"
              onClick={() => setIsDriveBrowserOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700/80 text-emerald-200 text-xs font-mono transition-colors cursor-pointer"
              title="Open Google Drive File Browser to select and import compliance files"
            >
              <FolderOpen className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden xl:inline">Drive Files</span>
            </button>

            {/* 24-Hour Evaluation Window Timestamp */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-md bg-gray-950 border border-gray-800 text-[11px] font-mono text-gray-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>{evaluationWindow}</span>
            </div>

            {/* Web Speech API Voice Briefing */}
            <VoiceBriefingControl />

            {/* Web Speech / Microphone API Hands-Free Voice Navigation Control */}
            <VoiceNavigationControl />

            {/* Web Speech API Voice Commander (Hands-free Emergency Stop & Transcript Reports) */}
            <VoiceCommander />

            {/* Web Speech API Dictate Observation Button */}
            <button
              onClick={() => setIsDictationModalOpen(!isDictationModalOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 text-cyan-300 text-xs font-mono transition-colors cursor-pointer"
              title="Dictate Supervisory Note or Governance Observation via Web Speech API"
            >
              <Mic className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden xl:inline">Dictate Observation</span>
              <span className="px-1.5 py-0.2 rounded bg-gray-900 text-[10px] text-gray-300">
                {supervisoryNotes.length}
              </span>
            </button>

            {/* Standardized Physical Dossier Print */}
            <button
              type="button"
              onClick={() => {
                logComplianceInteraction({
                  page: 'GlobalLayout',
                  action: 'PRINT_DOSSIER',
                  target: `${currentTitle} (${location.pathname})`,
                  actor: role.toUpperCase(),
                  details: 'Triggered browser print preview with light-mode PrintablePageDossierSummary.',
                });
                window.print();
              }}
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Print standardized light-mode physical dossier summary for this page"
            >
              <Printer className="w-3.5 h-3.5 text-cyan-400" />
              <span>Print</span>
            </button>

            {/* Global Export Dossier Button (PDF Blob for Current View + Print Fallback) */}
            <button
              type="button"
              onClick={() => {
                window.dispatchEvent(new CustomEvent('gien:sync-activity', { detail: { source: 'Export Dossier' } }));
                try {
                  let exportedFile = '';
                  if (location.pathname === '/governance-report') {
                    exportedFile = exportGovernanceReportDossierPDF({
                      includeAllDomains: true,
                      selectedModule: currentTitle,
                    });
                  } else {
                    exportedFile = exportCurrentViewDossierPdfBlob({
                      routePath: location.pathname,
                      pageTitle: currentTitle,
                      role,
                      liveIndices: liveRiskIndices,
                      supervisoryNotes,
                    });
                  }
                  logComplianceInteraction({
                    page: 'GlobalLayout',
                    action: 'EXPORT_DOSSIER_PDF_BLOB',
                    target: `${currentTitle} (${location.pathname})`,
                    actor: role.toUpperCase(),
                    details: `Generated PDF Blob "${exportedFile}" for current view.`,
                  });
                } catch {
                  logComplianceInteraction({
                    page: 'GlobalLayout',
                    action: 'EXPORT_DOSSIER_PRINT_FALLBACK',
                    target: `${currentTitle} (${location.pathname})`,
                    actor: role.toUpperCase(),
                    details: 'Fell back to browser print dialog for current view.',
                  });
                  window.print();
                }
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/70 text-white text-xs font-mono font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Export Dossier: Generate a PDF blob for the current report view (falls back to browser print)"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Dossier</span>
            </button>

            {/* GLOBAL EMERGENCY STOP HARD SECURITY LOCKDOWN TRIGGER */}
            <button
              type="button"
              onClick={() => setKillSwitchModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white border border-rose-400 text-xs font-mono font-bold tracking-wider shadow-lg shadow-rose-950 transition-all cursor-pointer animate-pulse"
              title="ENGAGE GLOBAL EMERGENCY STOP: Hard-coded security lockdown across all 1,420 AI governance agents (Ctrl+Shift+K)"
            >
              <Octagon className="w-3.5 h-3.5 fill-white text-rose-600" />
              <span className="hidden sm:inline">EMERGENCY STOP</span>
            </button>

            {/* Global Alert Notification Trigger */}
            <button
              onClick={() => setIsAlertDrawerOpen(true)}
              className="relative p-2 rounded-lg bg-gray-800 text-gray-300 hover:text-gray-100 hover:bg-gray-700 transition-colors"
              title="View active alerts"
              aria-label="Alerts"
            >
              <BellRing className="w-4 h-4" />
              {unacknowledgedAlertsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-gray-950 text-[10px] font-bold flex items-center justify-center font-mono">
                  {unacknowledgedAlertsCount}
                </span>
              )}
            </button>

            {/* Role Selector Dropdown */}
            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 text-xs font-medium text-gray-200 transition-colors"
              >
                <span className="w-2 h-2 rounded-full bg-indigo-400" />
                <span className="max-w-[140px] truncate">{roleLabels[role].label.split('/')[0]}</span>
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              </button>

              {roleDropdownOpen && (
                <div
                  className="absolute right-0 mt-2 w-72 rounded-xl bg-gray-900 border border-gray-700 shadow-2xl py-2 z-50 animate-in fade-in"
                  onClick={() => setRoleDropdownOpen(false)}
                >
                  <div className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider text-gray-400 border-b border-gray-800 mb-1">
                    Select Active Perspective
                  </div>
                  {(['regulator', 'engineer', 'executive', 'educational'] as UserRole[]).map((r) => (
                    <button
                      key={r}
                      onClick={() => setRole(r)}
                      className={`w-full text-left px-3.5 py-2 hover:bg-gray-800/80 transition-colors flex flex-col ${
                        role === r ? 'bg-indigo-950/40 text-indigo-300' : 'text-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold">{roleLabels[r].label}</span>
                        {role === r && <span className="text-[10px] text-indigo-400 font-mono">● ACTIVE</span>}
                      </div>
                      <span className="text-[10px] text-gray-400 mt-0.5">{roleLabels[r].desc}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT CONTAINER */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-gray-950 print-main">
          <div className="max-w-7xl mx-auto space-y-8">
            <PrintablePageDossierSummary />
            <Outlet />
            {location.pathname !== '/dashboard' && (
              <div className="no-print pt-4 border-t border-gray-800/80">
                <SupervisoryDictationPanel compact={true} defaultPageFilter="current" />
              </div>
            )}
          </div>
        </main>

        {/* GLOBAL CONNECTIVITY, SERVICE WORKER & DOSSIER INTEGRITY STATUS BAR */}
        <GlobalStatusBar />
      </div>

      {/* FLOATING REAL-TIME THRESHOLD BREACH TOAST STACK */}
      {toastAlerts.length > 0 && (
        <div className="no-print fixed bottom-12 right-5 z-50 w-full max-w-sm space-y-2.5 pointer-events-none">
          {toastAlerts.slice(0, 3).map((toast) => (
            <div
              key={toast.id}
              role="status"
              aria-live="assertive"
              className="pointer-events-auto p-3.5 rounded-xl bg-gray-950/95 border-2 border-rose-600 shadow-2xl shadow-rose-950/80 text-xs font-mono text-gray-100 space-y-2 animate-in fade-in"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 text-rose-400 font-bold">
                  <ShieldAlert className="w-4 h-4 shrink-0 animate-pulse" />
                  <span>THRESHOLD ALERT: {toast.symbol}</span>
                </div>
                <button
                  onClick={() => dismissToastAlert(toast.id)}
                  className="text-gray-400 hover:text-white cursor-pointer"
                  title="Dismiss toast"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[11px] text-gray-300 font-sans leading-snug">
                <strong>{toast.indexName}</strong> recorded{' '}
                <span className="text-rose-400 font-mono font-bold">{toast.recordedValue}</span>{' '}
                (Ceiling: <span className="font-mono">{toast.thresholdValue}</span>).
              </p>
              <div className="flex items-center justify-between pt-1.5 border-t border-gray-800 text-[10px]">
                <span className="text-amber-300 truncate max-w-[190px]">
                  {toast.remediationTrigger}
                </span>
                <button
                  onClick={resetRiskIndicesToNominal}
                  className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer shrink-0"
                >
                  Contain ✓
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* GLOBAL COMMAND PALETTE MODAL (TRIGGERED BY CTRL+K OR HEADER BUTTON) */}
      <GlobalCommandPalette
        isOpen={isCommandPaletteOpen}
        onOpenChange={setIsCommandPaletteOpen}
      />

      {/* GOOGLE DRIVE SIDEBAR FILE BROWSER */}
      <GoogleDriveSidebarBrowser
        isOpen={isDriveBrowserOpen}
        onClose={() => setIsDriveBrowserOpen(false)}
      />

      {/* QUICK DICTATION MODAL (ACCESSIBLE FROM HEADER ON ANY PAGE) */}
      {isDictationModalOpen && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-xl bg-gray-900 border border-indigo-700/60 p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <div className="flex items-center gap-2 text-indigo-300 font-mono text-xs font-bold uppercase">
                <Mic className="w-4 h-4 text-cyan-400" />
                <span>Global Supervisory Voice Dictation Studio — {currentTitle}</span>
              </div>
              <button
                onClick={() => setIsDictationModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-200 hover:bg-gray-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <SupervisoryDictationPanel defaultPageFilter="current" />
          </div>
        </div>
      )}

      {/* GLOBAL ALERTS DRAWER */}
      {isAlertDrawerOpen && (
        <div className="no-print fixed inset-0 z-50 overflow-hidden flex justify-end">
          <div
            onClick={() => setIsAlertDrawerOpen(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
          />

          <div className="relative z-50 w-full max-w-md bg-gray-900 border-l border-gray-800 flex flex-col h-full shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800 bg-gray-900">
              <div className="flex items-center gap-2">
                <BellRing className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-semibold text-gray-100">Supervisory Alert Stream</h3>
              </div>
              <button
                onClick={() => setIsAlertDrawerOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-200 hover:bg-gray-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 space-y-3 flex-1 overflow-y-auto">
              {alerts.length === 0 ? (
                <div className="text-center py-12 text-gray-400 text-xs font-mono">
                  No active alerts recorded. All systems operating within nominal parameters.
                </div>
              ) : (
                alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`p-3.5 rounded-lg border text-xs transition-all ${
                      alert.acknowledged
                        ? 'bg-gray-900/60 border-gray-800 text-gray-400 opacity-75'
                        : 'bg-gray-850 border-amber-800/60 text-gray-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <span className="font-semibold text-gray-100">{alert.title}</span>
                      <StatusBadge status={alert.severity} size="sm" />
                    </div>
                    <p className="text-[11px] text-gray-300 leading-relaxed mb-2.5">
                      {alert.description}
                    </p>
                    <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 pt-2 border-t border-gray-800">
                      <span>{alert.timestampUTC}</span>
                      {!alert.acknowledged && (
                        <button
                          onClick={() => acknowledgeAlert(alert.id)}
                          className="text-indigo-400 hover:text-indigo-300 font-bold"
                        >
                          Acknowledge ✓
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* GLOBAL EMERGENCY STOP & HARD SECURITY LOCKDOWN MODAL */}
      <GlobalEmergencyStopModal
        isOpen={killSwitchModalOpen}
        onClose={() => setKillSwitchModalOpen(false)}
      />
    </div>
  );
};
