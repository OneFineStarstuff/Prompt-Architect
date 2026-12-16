import React, { useState, useEffect, useMemo } from 'react';
import { User } from 'firebase/auth';
import {
  OrganizationalContact,
  initWorkspaceAuth,
  googleWorkspaceSignIn,
  getWorkspaceAccessToken,
  logoutWorkspaceUser,
  fetchGoogleOrganizationalContacts,
  buildContactCommunicationLinks,
  WORKSPACE_EXTENDED_SCOPES
} from '../../services/googleWorkspaceService';
import { useGovernance } from '../../contexts/GovernanceContext';
import { GoogleSignInButton } from './GoogleSignInButton';
import { RegulatoryTermTooltip } from './RegulatoryTermTooltip';
import {
  Users,
  Mail,
  Phone,
  Building2,
  CalendarPlus,
  ExternalLink,
  Search,
  RefreshCw,
  CheckCircle2,
  Copy,
  ShieldCheck,
  LogOut,
  Send
} from 'lucide-react';

interface GoogleContactsDirectoryPanelProps {
  defaultDomainFilter?: string;
  defaultFrameworkFilter?: string;
  workflowContextLabel?: string;
  onSelectContactForMeeting?: (contact: OrganizationalContact) => void;
  compact?: boolean;
}

export const GoogleContactsDirectoryPanel: React.FC<
  GoogleContactsDirectoryPanelProps
> = ({
  defaultDomainFilter = 'ALL',
  defaultFrameworkFilter = 'ALL',
  workflowContextLabel = 'GIEN Phase VI-δ Compliance & Governance Workflow',
  onSelectContactForMeeting,
  compact = false
}) => {
  const { recordAuditEvent } = useGovernance();

  const [needsAuth, setNeedsAuth] = useState<boolean>(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [isLoadingContacts, setIsLoadingContacts] = useState<boolean>(false);

  const [contacts, setContacts] = useState<OrganizationalContact[]>([]);
  const [liveDirectoryCount, setLiveDirectoryCount] = useState<number>(0);
  const [apiSourceLabel, setApiSourceLabel] = useState<string>(
    'Google People Directory API (v1/people:listDirectoryPeople)'
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDomain, setSelectedDomain] = useState<string>(defaultDomainFilter);
  const [selectedFramework, setSelectedFramework] = useState<string>(
    defaultFrameworkFilter
  );
  const [selectedTier, setSelectedTier] = useState<string>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  const loadDirectoryContacts = async (activeToken: string | null) => {
    setIsLoadingContacts(true);
    try {
      const res = await fetchGoogleOrganizationalContacts(activeToken);
      setContacts(res.contacts);
      setLiveDirectoryCount(res.liveDirectoryCount);
      setApiSourceLabel(res.apiSourceLabel);
    } catch (err) {
      console.error('Failed to load organizational contacts:', err);
    } finally {
      setIsLoadingContacts(false);
    }
  };

  useEffect(() => {
    const unsubscribe = initWorkspaceAuth(
      (authedUser, accessToken) => {
        setUser(authedUser);
        setToken(accessToken);
        setNeedsAuth(false);
        void loadDirectoryContacts(accessToken);
      },
      () => {
        setNeedsAuth(true);
        setToken(null);
        void loadDirectoryContacts(null);
      }
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    setSelectedDomain(defaultDomainFilter);
  }, [defaultDomainFilter]);

  useEffect(() => {
    setSelectedFramework(defaultFrameworkFilter);
  }, [defaultFrameworkFilter]);

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    try {
      const result = await googleWorkspaceSignIn([
        WORKSPACE_EXTENDED_SCOPES.contactsReadonly
      ]);
      if (result) {
        setToken(result.accessToken);
        setUser(result.user);
        setNeedsAuth(false);
        await loadDirectoryContacts(result.accessToken);
        setActionBanner(
          `Connected Google Contacts Directory as ${result.user.email || result.user.displayName}`
        );
        setTimeout(() => setActionBanner(null), 4000);
        void recordAuditEvent({
          eventType: 'USER_INTERVENTION',
          severity: 'NOMINAL',
          targetResource: 'Google Contacts / People Directory API',
          actionSummary: `Authenticated Google Workspace Directory session for ${
            result.user.email || 'operator'
          } to fetch organizational compliance contacts.`
        });
      }
    } catch (err) {
      console.error('Google Contacts login failed:', err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRefreshContacts = async () => {
    const currentToken = await getWorkspaceAccessToken();
    if (!currentToken) {
      setNeedsAuth(true);
      await loadDirectoryContacts(null);
      return;
    }
    await loadDirectoryContacts(currentToken);
    setActionBanner('Synchronized organizational contacts with Google People API.');
    setTimeout(() => setActionBanner(null), 3500);
  };

  const handleCopyContact = (contact: OrganizationalContact) => {
    const text = `${contact.displayName} — ${contact.jobTitle} (${contact.organization}) | Email: ${contact.email} | Phone: ${contact.phone} | Domains: ${contact.assignedControlDomains.join(', ')}`;
    void navigator.clipboard.writeText(text);
    setCopiedId(contact.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleLogCommunicationAction = (
    contact: OrganizationalContact,
    channel: string
  ) => {
    setActionBanner(
      `Initiated ${channel} link to ${contact.displayName} (${contact.email}) for ${workflowContextLabel}`
    );
    setTimeout(() => setActionBanner(null), 4000);
    void recordAuditEvent({
      eventType: 'USER_INTERVENTION',
      severity: 'NOMINAL',
      targetResource: `${contact.displayName} <${contact.email}>`,
      actionSummary: `Initiated quick governance communication (${channel}) with ${contact.displayName} (${contact.jobTitle}) regarding ${workflowContextLabel}.`
    });
  };

  const filteredContacts = useMemo(() => {
    return contacts.filter((c) => {
      if (
        selectedDomain !== 'ALL' &&
        !c.assignedControlDomains.includes(selectedDomain)
      ) {
        return false;
      }
      if (
        selectedFramework !== 'ALL' &&
        !c.regulatoryFrameworks.some(
          (f) => f.toLowerCase() === selectedFramework.toLowerCase()
        )
      ) {
        return false;
      }
      if (selectedTier !== 'ALL' && c.escalationTier !== selectedTier) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          c.displayName.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.jobTitle.toLowerCase().includes(q) ||
          c.organization.toLowerCase().includes(q) ||
          c.department.toLowerCase().includes(q) ||
          c.assignedControlDomains.some((d) => d.toLowerCase().includes(q)) ||
          c.regulatoryFrameworks.some((r) => r.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [contacts, selectedDomain, selectedFramework, selectedTier, searchQuery]);

  const domainOptions = [
    'ALL',
    'CD-01',
    'CD-02',
    'CD-03',
    'CD-04',
    'CD-05',
    'CD-06',
    'CD-07',
    'CD-08',
    'CD-09',
    'CD-10'
  ];

  const frameworkOptions = [
    'ALL',
    'DORA',
    'EU AI Act',
    'SR 11-7',
    'Basel III/IV',
    'CFE-1.0',
    'SGR-028',
    'NIST AI RMF 1.0',
    'OSCAL 1.1.2',
    'SEC Rule 17a-4'
  ];

  return (
    <section className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-800 pb-3.5">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <Users className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-bold text-gray-100">
              Google Contacts &amp; Organizational Directory — Compliance Communication Hub
            </h2>
            <span className="text-xs font-mono text-gray-400">
              · {filteredContacts.length} Contacts Mapped
              {liveDirectoryCount > 0 ? ` (${liveDirectoryCount} Live Workspace)` : ''}
            </span>
          </div>
          <p className="text-xs text-gray-400">
            Fetches organizational contacts via the Google People Directory API (`people:listDirectoryPeople`) with instant communication links for compliance escalations, <RegulatoryTermTooltip term="OSCAL 1.1.2">OSCAL 1.1.2</RegulatoryTermTooltip> reviews, and <RegulatoryTermTooltip term="SGR-028">SGR-028</RegulatoryTermTooltip> oversight briefings.
          </p>
        </div>

        {/* Auth & Sync Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {needsAuth || !token ? (
            <GoogleSignInButton
              onClick={handleGoogleLogin}
              isLoading={isLoggingIn}
              label="Sign in with Google"
              compact={true}
            />
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{user?.email || 'Directory Connected'}</span>
              </span>
              <button
                type="button"
                onClick={() => void logoutWorkspaceUser()}
                className="px-2.5 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-mono flex items-center gap-1 cursor-pointer"
                title="Sign out of Google Workspace session"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleRefreshContacts()}
            disabled={isLoadingContacts}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-200 text-xs font-mono transition-colors cursor-pointer disabled:opacity-50"
            title="Fetch latest organizational directory contacts from Google People API"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-cyan-400 ${
                isLoadingContacts ? 'animate-spin' : ''
              }`}
            />
            <span>Sync Contacts</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {actionBanner && (
        <div className="p-2.5 rounded-lg bg-emerald-950/60 border border-emerald-700/80 text-emerald-200 text-xs font-mono flex items-center justify-between">
          <span>✓ {actionBanner}</span>
          <button
            type="button"
            onClick={() => setActionBanner(null)}
            className="text-emerald-400 hover:text-white text-xs cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search & Workflow Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="relative md:col-span-2">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search organizational contacts by name, role, email, CD-01..10, or treaty..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-gray-950 border border-gray-800 text-xs text-gray-200 placeholder-gray-500 font-mono focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <select
            aria-label="Filter contacts by Control Domain"
            value={selectedDomain}
            onChange={(e) => setSelectedDomain(e.target.value)}
            className="w-full px-3 py-1.5 rounded-lg bg-gray-950 border border-gray-800 text-xs text-gray-200 font-mono focus:outline-none focus:border-indigo-500"
          >
            {domainOptions.map((d) => (
              <option key={d} value={d}>
                {d === 'ALL' ? 'All Control Domains (CD-01–10)' : `Domain: ${d}`}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            aria-label="Filter contacts by Regulatory Framework"
            value={selectedFramework}
            onChange={(e) => setSelectedFramework(e.target.value)}
            className="w-full px-3 py-1.5 rounded-lg bg-gray-950 border border-gray-800 text-xs text-gray-200 font-mono focus:outline-none focus:border-indigo-500"
          >
            {frameworkOptions.map((fw) => (
              <option key={fw} value={fw}>
                {fw === 'ALL' ? 'All Regulatory Regimes' : `Regime: ${fw}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Escalation Tier Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1 p-1 bg-gray-950 border border-gray-800 rounded-lg">
          {[
            { id: 'ALL', label: 'All Tiers' },
            { id: 'TIER_1_SUPERVISORY', label: 'Tier 1: Supervisory College' },
            { id: 'TIER_2_DEVSECOPS', label: 'Tier 2: RTEE & DevSecOps' },
            { id: 'TIER_3_TREATY_COUNSEL', label: 'Tier 3: Treaty Counsel' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedTier(tab.id)}
              className={`px-3 py-1 rounded-md text-xs font-mono transition-colors cursor-pointer ${
                selectedTier === tab.id
                  ? 'bg-indigo-600 text-white font-semibold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-[11px] font-mono text-gray-400">
          Source: {apiSourceLabel}
        </span>
      </div>

      {/* Contacts Grid */}
      <div
        className={`grid grid-cols-1 ${
          compact ? ' md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'
        } gap-3.5`}
      >
        {filteredContacts.map((contact) => {
          const links = buildContactCommunicationLinks(
            contact,
            workflowContextLabel,
            selectedDomain !== 'ALL' ? selectedDomain : contact.assignedControlDomains[0]
          );

          return (
            <div
              key={contact.id}
              className="p-4 rounded-xl bg-gray-950 border border-gray-800 hover:border-indigo-700/60 transition-all flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                {/* Top Metadata */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-gray-100">
                      {contact.displayName}
                    </h3>
                    <p className="text-xs text-indigo-300 font-medium leading-snug">
                      {contact.jobTitle}
                    </p>
                  </div>
                  <span
                    className={`text-[11px] font-mono ${
                      contact.availabilityStatus === 'ONLINE'
                        ? 'text-emerald-400'
                        : contact.availabilityStatus === 'ON_CALL_ENCLAVE'
                        ? 'text-cyan-300'
                        : 'text-amber-400'
                    }`}
                  >
                    ● {contact.availabilityStatus.replace(/_/g, ' ')}
                  </span>
                </div>

                {/* Organization & Contact Details */}
                <div className="space-y-1 text-xs text-gray-400 font-mono">
                  <div className="flex items-center gap-1.5 truncate">
                    <Building2 className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                    <span className="truncate">{contact.organization}</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <Mail className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <a
                      href={links.mailtoUrl}
                      onClick={() =>
                        handleLogCommunicationAction(contact, 'Direct Email')
                      }
                      className="text-cyan-300 hover:underline truncate"
                    >
                      {contact.email}
                    </a>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                    <span>{contact.phone}</span>
                  </div>
                </div>

                {/* Unboxed Metadata: Domains & Frameworks */}
                <div className="pt-1.5 border-t border-gray-900 space-y-1 text-[11px] font-mono text-gray-400">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span className="text-gray-300 font-semibold">Domains:</span>
                    <span>{contact.assignedControlDomains.join(' · ')}</span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-gray-300 font-semibold">Regimes:</span>
                    <span>{contact.regulatoryFrameworks.join(' · ')}</span>
                  </div>
                </div>
              </div>

              {/* Quick Communication Links Bar */}
              <div className="pt-2.5 border-t border-gray-800/80 flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <a
                    href={links.gmailComposeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      handleLogCommunicationAction(contact, 'Gmail Dispatch')
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-indigo-950/90 hover:bg-indigo-900 border border-indigo-700/70 text-indigo-200 text-[11px] font-mono transition-colors"
                    title="Compose contextual compliance message in Gmail"
                  >
                    <Send className="w-3 h-3 text-indigo-400" />
                    <span>Gmail</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-75" />
                  </a>

                  <a
                    href={links.mailtoUrl}
                    onClick={() =>
                      handleLogCommunicationAction(contact, 'Escalation Mailto')
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-gray-900 hover:bg-gray-800 border border-gray-700 text-gray-200 text-[11px] font-mono transition-colors"
                    title="Send compliance escalation email with pre-filled SGR-028 brief metadata"
                  >
                    <Mail className="w-3 h-3 text-cyan-400" />
                    <span>Escalate</span>
                  </a>

                  {onSelectContactForMeeting ? (
                    <button
                      type="button"
                      onClick={() => {
                        onSelectContactForMeeting(contact);
                        handleLogCommunicationAction(
                          contact,
                          'Added to Oversight Briefing'
                        );
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700/70 text-emerald-200 text-[11px] font-mono transition-colors cursor-pointer"
                      title="Link contact as attendee in Google Calendar Oversight Briefing Scheduler"
                    >
                      <CalendarPlus className="w-3 h-3 text-emerald-400" />
                      <span>Link Briefing</span>
                    </button>
                  ) : (
                    <a
                      href={links.googleCalendarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        handleLogCommunicationAction(
                          contact,
                          'Google Calendar Invite'
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700/70 text-emerald-200 text-[11px] font-mono transition-colors"
                      title="Schedule oversight briefing with this contact in Google Calendar"
                    >
                      <CalendarPlus className="w-3 h-3 text-emerald-400" />
                      <span>Briefing</span>
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyContact(contact)}
                  className="p-1.5 rounded-md bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-400 hover:text-gray-200 text-[11px] font-mono cursor-pointer"
                  title="Copy contact routing details"
                >
                  {copiedId === contact.id ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
