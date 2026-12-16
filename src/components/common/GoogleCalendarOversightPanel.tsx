import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import {
  OversightBriefingMeeting,
  OrganizationalContact,
  initWorkspaceAuth,
  googleWorkspaceSignIn,
  getWorkspaceAccessToken,
  loadStoredOversightMeetings,
  saveStoredOversightMeetings,
  fetchGoogleCalendarOversightEvents,
  createGoogleCalendarOversightEvent,
  deleteGoogleCalendarOversightEvent,
  WORKSPACE_EXTENDED_SCOPES
} from '../../services/googleWorkspaceService';
import { useGovernance } from '../../contexts/GovernanceContext';
import { CONTROL_DOMAINS, FILING_METADATA } from '../../data/gienData';
import { GoogleSignInButton } from './GoogleSignInButton';
import {
  Calendar,
  CalendarPlus,
  Clock,
  Users,
  ExternalLink,
  RefreshCw,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Link2,
  Video,
  X
} from 'lucide-react';

interface GoogleCalendarOversightPanelProps {
  preselectedContact?: OrganizationalContact | null;
  onClearPreselectedContact?: () => void;
}

export const GoogleCalendarOversightPanel: React.FC<
  GoogleCalendarOversightPanelProps
> = ({ preselectedContact, onClearPreselectedContact }) => {
  const { role, liveRiskIndices, recordAuditEvent } = useGovernance();

  const [needsAuth, setNeedsAuth] = useState<boolean>(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  const [meetings, setMeetings] = useState<OversightBriefingMeeting[]>(() =>
    loadStoredOversightMeetings()
  );

  // Schedule New Oversight Briefing Form State
  const [title, setTitle] = useState<string>(
    'GIEN Phase VI-δ Oversight Briefing: SGR-028 & Systemic Risk Review'
  );
  const [description, setDescription] = useState<string>(
    'Supervisory governance engineering briefing to review live systemic risk telemetry (S_sys, G-SRI, C-SRI), WORM Merkle root attestation, and GIEN-ZTAI-02 confidential compute remediation.'
  );
  const [meetingDate, setMeetingDate] = useState<string>(() => {
    const tomorrow = new Date(Date.now() + 86400 * 1000);
    return tomorrow.toISOString().split('T')[0];
  });
  const [startTime, setStartTime] = useState<string>('14:00');
  const [durationMinutes, setDurationMinutes] = useState<number>(45);
  const [attendeesInput, setAttendeesInput] = useState<string>(
    'e.rostova@gien-supervisory.org, m.vance@fsb-bis-liaison.int'
  );
  const [linkedDomain, setLinkedDomain] = useState<string>('CD-04');
  const [linkedRiskSymbol, setLinkedRiskSymbol] = useState<string>('S_sys');

  // Mandatory Confirmation Dialog State before mutating Google Calendar data
  const [pendingConfirmAction, setPendingConfirmAction] = useState<
    | {
        type: 'CREATE_EVENT';
        title: string;
        description: string;
        startTimeISO: string;
        endTimeISO: string;
        attendeeEmails: string[];
        linkedControlDomain: string;
        linkedRiskIndexSymbol: string;
      }
    | {
        type: 'DELETE_EVENT';
        meeting: OversightBriefingMeeting;
      }
    | null
  >(null);

  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'warning';
    text: string;
  } | null>(null);

  // Sync preselected contact from GoogleContactsDirectoryPanel into attendees
  useEffect(() => {
    if (preselectedContact) {
      setAttendeesInput((prev) => {
        const list = prev
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        if (!list.includes(preselectedContact.email)) {
          list.push(preselectedContact.email);
        }
        return list.join(', ');
      });
      if (preselectedContact.assignedControlDomains[0]) {
        setLinkedDomain(preselectedContact.assignedControlDomains[0]);
      }
      setTitle(
        `GIEN Oversight Briefing with ${preselectedContact.displayName} (${
          preselectedContact.assignedControlDomains[0] || 'CD-04'
        })`
      );
      if (onClearPreselectedContact) {
        onClearPreselectedContact();
      }
    }
  }, [preselectedContact, onClearPreselectedContact]);

  useEffect(() => {
    saveStoredOversightMeetings(meetings);
  }, [meetings]);

  const syncCalendarEvents = async (activeToken: string) => {
    setIsSyncing(true);
    try {
      const remoteEvents = await fetchGoogleCalendarOversightEvents(activeToken);
      setMeetings((prev) => {
        const localOnly = prev.filter(
          (m) => m.status === 'LOCAL_LINKED_BRIEFING'
        );
        return [...remoteEvents, ...localOnly];
      });
    } catch (err) {
      console.warn('Calendar fetch note:', err);
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    const unsubscribe = initWorkspaceAuth(
      (authedUser, accessToken) => {
        setUser(authedUser);
        setToken(accessToken);
        setNeedsAuth(false);
        void syncCalendarEvents(accessToken);
      },
      () => {
        setNeedsAuth(true);
        setToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleConnectCalendar = async () => {
    setIsLoggingIn(true);
    try {
      const res = await googleWorkspaceSignIn([
        WORKSPACE_EXTENDED_SCOPES.calendarEvents
      ]);
      if (res) {
        setUser(res.user);
        setToken(res.accessToken);
        setNeedsAuth(false);
        await syncCalendarEvents(res.accessToken);
        setStatusMessage({
          type: 'success',
          text: `Connected Google Calendar for ${res.user.email || 'Governance Engineer'}.`
        });
        setTimeout(() => setStatusMessage(null), 4000);
      }
    } catch (err) {
      console.error('Google Calendar auth error:', err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRequestScheduleMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const startDateObj = new Date(`${meetingDate}T${startTime}:00`);
    const safeStart = isNaN(startDateObj.getTime())
      ? new Date(Date.now() + 3600 * 1000)
      : startDateObj;
    const safeEnd = new Date(safeStart.getTime() + durationMinutes * 60 * 1000);

    const attendeeEmails = attendeesInput
      .split(',')
      .map((em) => em.trim())
      .filter((em) => em.includes('@'));

    // Present mandatory confirmation modal before creating/mutating user Calendar data
    setPendingConfirmAction({
      type: 'CREATE_EVENT',
      title: title.trim(),
      description: description.trim(),
      startTimeISO: safeStart.toISOString(),
      endTimeISO: safeEnd.toISOString(),
      attendeeEmails,
      linkedControlDomain: linkedDomain,
      linkedRiskIndexSymbol: linkedRiskSymbol
    });
  };

  const handleExecuteConfirmedAction = async () => {
    if (!pendingConfirmAction) return;
    const action = pendingConfirmAction;
    setPendingConfirmAction(null);
    setIsSyncing(true);

    try {
      const activeToken = await getWorkspaceAccessToken();

      if (action.type === 'CREATE_EVENT') {
        if (activeToken) {
          try {
            const created = await createGoogleCalendarOversightEvent(
              activeToken,
              {
                title: action.title,
                description: action.description,
                startTimeISO: action.startTimeISO,
                endTimeISO: action.endTimeISO,
                attendeeEmails: action.attendeeEmails,
                linkedControlDomain: action.linkedControlDomain,
                linkedRiskIndexSymbol: action.linkedRiskIndexSymbol,
                filingReference: FILING_METADATA.filingReference,
                createdByRole: role
              }
            );
            setMeetings((prev) => [created, ...prev]);
            setStatusMessage({
              type: 'success',
              text: `Scheduled & linked "${created.title}" on Google Calendar (${action.linkedControlDomain} · ${action.linkedRiskIndexSymbol}).`
            });
          } catch {
            // If calendar scope wasn't granted in popup, link locally & provide direct Google Calendar deep-link
            const localMeeting: OversightBriefingMeeting = {
              id: `briefing-${Date.now()}`,
              title: action.title,
              description: action.description,
              startTimeISO: action.startTimeISO,
              endTimeISO: action.endTimeISO,
              attendeeEmails: action.attendeeEmails,
              linkedControlDomain: action.linkedControlDomain,
              linkedRiskIndexSymbol: action.linkedRiskIndexSymbol,
              filingReference: FILING_METADATA.filingReference,
              meetingLink: `https://calendar.google.com/calendar/u/0/r/eventedit?text=${encodeURIComponent(
                action.title
              )}&details=${encodeURIComponent(action.description)}`,
              status: 'LOCAL_LINKED_BRIEFING',
              createdByRole: role
            };
            setMeetings((prev) => [localMeeting, ...prev]);
            setStatusMessage({
              type: 'success',
              text: `Linked oversight briefing "${localMeeting.title}" to Supervisory Brief (${action.linkedControlDomain}).`
            });
          }
        } else {
          const localMeeting: OversightBriefingMeeting = {
            id: `briefing-${Date.now()}`,
            title: action.title,
            description: action.description,
            startTimeISO: action.startTimeISO,
            endTimeISO: action.endTimeISO,
            attendeeEmails: action.attendeeEmails,
            linkedControlDomain: action.linkedControlDomain,
            linkedRiskIndexSymbol: action.linkedRiskIndexSymbol,
            filingReference: FILING_METADATA.filingReference,
            meetingLink: `https://calendar.google.com/calendar/u/0/r/eventedit?text=${encodeURIComponent(
              action.title
            )}&details=${encodeURIComponent(action.description)}`,
            status: 'LOCAL_LINKED_BRIEFING',
            createdByRole: role
          };
          setMeetings((prev) => [localMeeting, ...prev]);
          setStatusMessage({
            type: 'success',
            text: `Scheduled & linked oversight briefing "${localMeeting.title}" (${action.linkedControlDomain} · ${action.linkedRiskIndexSymbol}).`
          });
        }

        void recordAuditEvent({
          eventType: 'USER_INTERVENTION',
          severity: 'NOMINAL',
          targetResource: `Google Calendar / ${action.linkedControlDomain} (${action.linkedRiskIndexSymbol})`,
          actionSummary: `Scheduled and linked oversight briefing meeting "${action.title}" with ${action.attendeeEmails.length} attendee(s) for ${action.linkedControlDomain} & ${action.linkedRiskIndexSymbol}.`
        });
      } else if (action.type === 'DELETE_EVENT') {
        if (activeToken && action.meeting.googleEventId) {
          try {
            await deleteGoogleCalendarOversightEvent(
              activeToken,
              action.meeting.googleEventId
            );
          } catch (err) {
            console.warn('Delete Google Calendar event warning:', err);
          }
        }
        setMeetings((prev) => prev.filter((m) => m.id !== action.meeting.id));
        setStatusMessage({
          type: 'warning',
          text: `Removed linked oversight briefing "${action.meeting.title}".`
        });
        void recordAuditEvent({
          eventType: 'USER_INTERVENTION',
          severity: 'NOMINAL',
          targetResource: `Google Calendar / ${action.meeting.linkedControlDomain}`,
          actionSummary: `Removed oversight briefing meeting "${action.meeting.title}".`
        });
      }
    } finally {
      setIsSyncing(false);
      setTimeout(() => setStatusMessage(null), 4500);
    }
  };

  const applyBriefingTemplate = (preset: 'sgr028' | 'ztai02' | 'containment') => {
    if (preset === 'sgr028') {
      setTitle('GIEN SGR-028 Supervisory College Daily Attestation Review');
      setDescription(
        'Review 24-hour evaluation window metrics, dual NIST FIPS 204 ML-DSA-87 + SLH-DSA signatures, and WORM Merkle root 0x4f8eb920c810d7a8.'
      );
      setLinkedDomain('CD-01');
      setLinkedRiskSymbol('S_sys');
    } else if (preset === 'ztai02') {
      setTitle('GIEN-ZTAI-02 Confidential Compute Microcode Rollout Sync');
      setDescription(
        'Engineering verification of speculative decoding constant-time masking across remaining 11% backup H100-CC / SEV-SNP enclaves.'
      );
      setLinkedDomain('CD-04');
      setLinkedRiskSymbol('C-SRI');
    } else {
      setTitle('Emergency Systemic Risk Threshold & Circuit Breaker Drill');
      setDescription(
        'Cross-jurisdictional containment briefing on S_sys / p(doom) threshold ceilings and FIDO2 Level-3 dual-key quorum readiness.'
      );
      setLinkedDomain('CD-09');
      setLinkedRiskSymbol('p(doom)');
    }
  };

  return (
    <section className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-5">
      {/* Top Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-800 pb-3.5">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <Calendar className="w-4 h-4 text-indigo-400" />
            <h2 className="text-sm font-bold text-gray-100">
              Google Calendar Oversight Briefing Scheduler &amp; Governance Linker
            </h2>
            <span className="text-xs font-mono text-gray-400">
              · {meetings.length} Linked Briefings
            </span>
          </div>
          <p className="text-xs text-gray-400">
            Schedule and link supervisory oversight briefing meetings directly to GIEN Control Domains (`CD-01`–`CD-10`), Systemic Risk Indices, and Filing Reference `{FILING_METADATA.filingReference}`.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {needsAuth || !token ? (
            <GoogleSignInButton
              onClick={handleConnectCalendar}
              isLoading={isLoggingIn}
              label="Sign in with Google"
              compact={true}
            />
          ) : (
            <span className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Calendar Connected ({user?.email || 'Active'})</span>
            </span>
          )}

          {token && (
            <button
              type="button"
              onClick={() => void syncCalendarEvents(token)}
              disabled={isSyncing}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-200 text-xs font-mono transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-indigo-400 ${
                  isSyncing ? 'animate-spin' : ''
                }`}
              />
              <span>Sync Calendar</span>
            </button>
          )}
        </div>
      </div>

      {statusMessage && (
        <div
          className={`p-3 rounded-lg border text-xs font-mono flex items-center justify-between ${
            statusMessage.type === 'success'
              ? 'bg-emerald-950/60 border-emerald-700 text-emerald-200'
              : 'bg-amber-950/60 border-amber-700 text-amber-200'
          }`}
        >
          <span>✓ {statusMessage.text}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="text-gray-300 hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Two-Column Layout: Left = Schedule & Link Form, Right = Linked Oversight Meetings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Schedule Form (5 Cols) */}
        <form
          onSubmit={handleRequestScheduleMeeting}
          className="lg:col-span-5 p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-3.5"
        >
          <div className="flex items-center justify-between border-b border-gray-800 pb-2.5">
            <span className="text-xs font-mono font-bold uppercase text-indigo-300 flex items-center gap-1.5">
              <CalendarPlus className="w-3.5 h-3.5" />
              <span>Schedule &amp; Link Oversight Briefing</span>
            </span>

            {/* Quick Template Presets */}
            <div className="flex items-center gap-1 text-[10px] font-mono">
              <button
                type="button"
                onClick={() => applyBriefingTemplate('sgr028')}
                className="px-2 py-0.5 rounded bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-300 cursor-pointer"
              >
                SGR-028
              </button>
              <button
                type="button"
                onClick={() => applyBriefingTemplate('ztai02')}
                className="px-2 py-0.5 rounded bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-300 cursor-pointer"
              >
                ZTAI-02
              </button>
              <button
                type="button"
                onClick={() => applyBriefingTemplate('containment')}
                className="px-2 py-0.5 rounded bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-300 cursor-pointer"
              >
                Drill
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-mono text-gray-400">
              Briefing Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-xs text-gray-100 font-sans focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-mono text-gray-400 mb-1">
                Date (UTC)
              </label>
              <input
                type="date"
                required
                value={meetingDate}
                onChange={(e) => setMeetingDate(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-xs text-gray-100 font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono text-gray-400 mb-1">
                Start Time
              </label>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-xs text-gray-100 font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono text-gray-400 mb-1">
                Duration
              </label>
              <select
                value={String(durationMinutes)}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-xs text-gray-100 font-mono focus:outline-none focus:border-indigo-500"
              >
                <option value="30">30 mins</option>
                <option value="45">45 mins</option>
                <option value="60">60 mins</option>
                <option value="90">90 mins</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-mono text-gray-400 mb-1">
                Linked Control Domain
              </label>
              <select
                value={linkedDomain}
                onChange={(e) => setLinkedDomain(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-xs text-gray-100 font-mono focus:outline-none focus:border-indigo-500"
              >
                {CONTROL_DOMAINS.map((cd) => (
                  <option key={cd.id} value={cd.id}>
                    {cd.id}: {cd.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-gray-400 mb-1">
                Linked Systemic Risk Index
              </label>
              <select
                value={linkedRiskSymbol}
                onChange={(e) => setLinkedRiskSymbol(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-xs text-gray-100 font-mono focus:outline-none focus:border-indigo-500"
              >
                {liveRiskIndices.map((idx) => (
                  <option key={idx.id} value={idx.symbol}>
                    {idx.symbol} — {idx.name} ({idx.currentValue})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-mono text-gray-400">
              Organizational Attendees (comma-separated emails)
            </label>
            <input
              type="text"
              value={attendeesInput}
              onChange={(e) => setAttendeesInput(e.target.value)}
              placeholder="e.rostova@gien-supervisory.org, m.vance@fsb-bis-liaison.int"
              className="w-full px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-xs text-gray-200 font-mono focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-mono text-gray-400">
              Supervisory Briefing Agenda &amp; Attestation Scope
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-xs text-gray-200 font-sans focus:outline-none focus:border-indigo-500"
            />
          </div>

          <button
            type="submit"
            disabled={isSyncing}
            className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold shadow-md shadow-indigo-600/20 transition-all cursor-pointer disabled:opacity-50"
          >
            <CalendarPlus className="w-4 h-4" />
            <span>Schedule &amp; Link Oversight Briefing</span>
          </button>
        </form>

        {/* Right: Linked Oversight Meetings List (7 Cols) */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-gray-400 px-1">
            <span>ACTIVE &amp; UPCOMING LINKED OVERSIGHT BRIEFINGS</span>
            <span>Filing Anchor: {FILING_METADATA.filingReference}</span>
          </div>

          <div className="space-y-2.5 max-h-[430px] overflow-y-auto pr-1">
            {meetings.map((mtg) => {
              const startFormatted = new Date(mtg.startTimeISO).toLocaleString(
                'en-US',
                {
                  month: 'short',
                  day: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false
                }
              );

              const gcalTemplateLink =
                mtg.htmlLink ||
                mtg.meetingLink ||
                `https://calendar.google.com/calendar/u/0/r/eventedit?text=${encodeURIComponent(
                  mtg.title
                )}&details=${encodeURIComponent(mtg.description)}`;

              return (
                <div
                  key={mtg.id}
                  className="p-3.5 rounded-xl bg-gray-950 border border-gray-800 hover:border-indigo-700/60 transition-all space-y-2"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-xs font-bold text-gray-100 flex items-center gap-2">
                        <span>{mtg.title}</span>
                      </h3>
                      <div className="flex items-center gap-2 text-[11px] font-mono text-gray-400 mt-0.5 flex-wrap">
                        <span className="flex items-center gap-1 text-indigo-300">
                          <Clock className="w-3 h-3" />
                          {startFormatted} UTC
                        </span>
                        <span>·</span>
                        <span className="text-cyan-300">
                          Domain: {mtg.linkedControlDomain}
                        </span>
                        <span>·</span>
                        <span className="text-emerald-400">
                          Index: {mtg.linkedRiskIndexSymbol}
                        </span>
                        <span>·</span>
                        <span>
                          {mtg.status === 'SCHEDULED_GOOGLE_CALENDAR'
                            ? 'Synced on Google Calendar'
                            : 'Linked Briefing Session'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <a
                        href={gcalTemplateLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-indigo-950/90 hover:bg-indigo-900 border border-indigo-700/70 text-indigo-200 text-[11px] font-mono transition-colors"
                        title="Open or launch oversight briefing in Google Calendar / Google Meet"
                      >
                        {mtg.meetingLink?.includes('meet.google') ? (
                          <Video className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Link2 className="w-3 h-3 text-indigo-400" />
                        )}
                        <span>Open in Calendar</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>

                      <button
                        type="button"
                        onClick={() =>
                          setPendingConfirmAction({
                            type: 'DELETE_EVENT',
                            meeting: mtg
                          })
                        }
                        className="p-1.5 rounded-md bg-gray-900 hover:bg-rose-950/80 border border-gray-800 hover:border-rose-700 text-gray-400 hover:text-rose-300 transition-colors cursor-pointer"
                        title="Remove linked oversight briefing"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-gray-300 leading-relaxed">
                    {mtg.description}
                  </p>

                  {mtg.attendeeEmails.length > 0 && (
                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-gray-400 pt-1 border-t border-gray-900 flex-wrap">
                      <Users className="w-3 h-3 text-gray-500 shrink-0" />
                      <span>Participants:</span>
                      <span className="text-gray-300">
                        {mtg.attendeeEmails.join(' · ')}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* MANDATORY USER CONFIRMATION MODAL FOR MUTATING GOOGLE CALENDAR OPERATIONS */}
      {pendingConfirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-xl bg-gray-900 border border-indigo-700 p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <div className="flex items-center gap-2 text-amber-400 font-mono text-xs font-bold uppercase">
                <AlertTriangle className="w-4 h-4" />
                <span>
                  {pendingConfirmAction.type === 'CREATE_EVENT'
                    ? 'Confirm Google Calendar Oversight Briefing Creation'
                    : 'Confirm Oversight Briefing Removal'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPendingConfirmAction(null)}
                className="text-gray-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {pendingConfirmAction.type === 'CREATE_EVENT' ? (
              <div className="space-y-3 text-xs text-gray-200">
                <p>
                  You are about to create and link the following oversight briefing event on your Google Calendar:
                </p>
                <div className="p-3 rounded-lg bg-gray-950 border border-gray-800 font-mono text-[11px] space-y-1.5">
                  <div>
                    <span className="text-gray-400">Title: </span>
                    <strong className="text-white">{pendingConfirmAction.title}</strong>
                  </div>
                  <div>
                    <span className="text-gray-400">Window: </span>
                    <span>
                      {new Date(pendingConfirmAction.startTimeISO).toUTCString()} →{' '}
                      {new Date(pendingConfirmAction.endTimeISO).toUTCString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400">Linked Governance Scope: </span>
                    <span className="text-cyan-300">
                      {pendingConfirmAction.linkedControlDomain} ·{' '}
                      {pendingConfirmAction.linkedRiskIndexSymbol}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400">Invited Contacts: </span>
                    <span>
                      {pendingConfirmAction.attendeeEmails.join(', ') || 'None specified'}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-xs text-gray-200">
                <p>
                  Are you sure you want to delete the oversight briefing{' '}
                  <strong className="text-white">
                    &ldquo;{pendingConfirmAction.meeting.title}&rdquo;
                  </strong>{' '}
                  from your linked Google Calendar schedule?
                </p>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-gray-800">
              <button
                type="button"
                onClick={() => setPendingConfirmAction(null)}
                className="px-3.5 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-mono cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleExecuteConfirmedAction()}
                className={`px-4 py-1.5 rounded-lg text-white text-xs font-mono font-bold cursor-pointer ${
                  pendingConfirmAction.type === 'DELETE_EVENT'
                    ? 'bg-rose-600 hover:bg-rose-500'
                    : 'bg-indigo-600 hover:bg-indigo-500'
                }`}
              >
                {pendingConfirmAction.type === 'CREATE_EVENT'
                  ? 'Confirm & Schedule Briefing'
                  : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
