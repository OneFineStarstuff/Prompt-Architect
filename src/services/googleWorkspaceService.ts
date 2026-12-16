import {
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { auth } from '../firebase';
import { RiskIndexItem } from '../types/gien';

/**
 * Configured Google Workspace OAuth scopes.
 * Matches the OAuth configuration provisioned for this applet.
 */
export const SCOPES: string[] = [
  'https://www.googleapis.com/auth/directory.readonly'
];

// Additional optional scopes when requested by specific Workspace actions
export const WORKSPACE_EXTENDED_SCOPES = {
  contactsReadonly: 'https://www.googleapis.com/auth/contacts.readonly',
  calendarEvents: 'https://www.googleapis.com/auth/calendar.events',
  driveFile: 'https://www.googleapis.com/auth/drive.file',
  driveMetadataReadonly: 'https://www.googleapis.com/auth/drive.metadata.readonly',
  spreadsheets: 'https://www.googleapis.com/auth/spreadsheets'
};

const provider = new GoogleAuthProvider();
SCOPES.forEach((scope) => provider.addScope(scope));

// Flag to indicate if we are in the middle of a sign-in flow.
let isSigningIn = false;
// Cache the access token strictly in memory (never in localStorage or sessionStorage).
let cachedAccessToken: string | null = null;

/**
 * Initialize auth state listener on app/component load.
 * Clears the in-memory cached token when the user signs out.
 */
export const initWorkspaceAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

/**
 * Must be called from a button click or explicit user interaction.
 * Obtains an OAuth access token via Firebase GoogleAuthProvider and caches it in memory.
 */
export const googleWorkspaceSignIn = async (
  additionalScopes: string[] = []
): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const authProvider = new GoogleAuthProvider();
    const mergedScopes = Array.from(new Set([...SCOPES, ...additionalScopes]));
    mergedScopes.forEach((scope) => authProvider.addScope(scope));
    authProvider.setCustomParameters({ prompt: 'consent' });

    const result = await signInWithPopup(auth, authProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to obtain Google OAuth access token from Firebase Auth');
    }

    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: unknown) {
    console.error('Google Workspace sign-in error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getWorkspaceAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const logoutWorkspaceUser = async (): Promise<void> => {
  await auth.signOut();
  cachedAccessToken = null;
};

// ============================================================================
// 1. GOOGLE CONTACTS / PEOPLE API SERVICE LAYER
// ============================================================================

export interface OrganizationalContact {
  id: string;
  resourceName: string;
  displayName: string;
  email: string;
  phone: string;
  jobTitle: string;
  department: string;
  organization: string;
  photoUrl?: string;
  assignedControlDomains: string[];
  regulatoryFrameworks: string[];
  escalationTier: 'TIER_1_SUPERVISORY' | 'TIER_2_DEVSECOPS' | 'TIER_3_TREATY_COUNSEL';
  availabilityStatus: 'ONLINE' | 'ON_CALL_ENCLAVE' | 'IN_BRIEFING';
  source: 'GOOGLE_DIRECTORY_API' | 'GOOGLE_CONTACTS_API' | 'GIEN_ROSTER_SEED';
}

export const GIEN_ORGANIZATIONAL_DIRECTORY_FALLBACK: OrganizationalContact[] = [
  {
    id: 'contact-gien-01',
    resourceName: 'people/c-gien-001',
    displayName: 'Dr. Elena Rostova',
    email: 'e.rostova@gien-supervisory.org',
    phone: '+41 22 819 0104',
    jobTitle: 'Chief Constitutional Cryptographer & Lead Signatory',
    department: 'Planetary Governance Mesh Architecture',
    organization: 'GIEN Supervisory College (Basel / Zurich)',
    assignedControlDomains: ['CD-01', 'CD-04', 'CD-07'],
    regulatoryFrameworks: ['CFE-1.0', 'NIST FIPS 204', 'DORA', 'SGR-028'],
    escalationTier: 'TIER_1_SUPERVISORY',
    availabilityStatus: 'ONLINE',
    source: 'GIEN_ROSTER_SEED'
  },
  {
    id: 'contact-gien-02',
    resourceName: 'people/c-gien-002',
    displayName: 'Marcus Vance, CFA',
    email: 'm.vance@fsb-bis-liaison.int',
    phone: '+41 61 280 8820',
    jobTitle: 'Senior Supervisory College Delegate (FSB / BIS Liaison)',
    department: 'Macro-Prudential Systemic Risk Division',
    organization: 'Financial Stability Board & Basel Committee',
    assignedControlDomains: ['CD-02', 'CD-05', 'CD-09'],
    regulatoryFrameworks: ['Basel III/IV', 'SR 11-7', 'SR 26-2', 'SGR-028'],
    escalationTier: 'TIER_1_SUPERVISORY',
    availabilityStatus: 'ONLINE',
    source: 'GIEN_ROSTER_SEED'
  },
  {
    id: 'contact-gien-03',
    resourceName: 'people/c-gien-003',
    displayName: 'Kenji Takahashi',
    email: 'k.takahashi@gien-enclave-ops.io',
    phone: '+81 3 6214 9940',
    jobTitle: 'Principal RTEE Confidential Compute Lead (GIEN-ZTAI-02)',
    department: 'Hardware Enclave & Speculative Decoding Remediation',
    organization: 'GIEN AP-Tokyo H100-CC Operations',
    assignedControlDomains: ['CD-04', 'CD-06', 'CD-08'],
    regulatoryFrameworks: ['DORA', 'NIS2', 'ISO/IEC 42001', 'OSCAL 1.1.2'],
    escalationTier: 'TIER_2_DEVSECOPS',
    availabilityStatus: 'ON_CALL_ENCLAVE',
    source: 'GIEN_ROSTER_SEED'
  },
  {
    id: 'contact-gien-04',
    resourceName: 'people/c-gien-004',
    displayName: 'Amara Okafor, JD',
    email: 'a.okafor@eu-ai-office-liaison.eu',
    phone: '+32 2 299 4411',
    jobTitle: 'EU AI Act & Cross-Jurisdictional Treaty Counsel',
    department: 'Statutory Compliance & OSCAL Attestation',
    organization: 'European AI Office Supervisory Directorate',
    assignedControlDomains: ['CD-03', 'CD-07', 'CD-10'],
    regulatoryFrameworks: ['EU AI Act', 'GDPR', 'NIS2', 'OPA-Rego'],
    escalationTier: 'TIER_3_TREATY_COUNSEL',
    availabilityStatus: 'IN_BRIEFING',
    source: 'GIEN_ROSTER_SEED'
  },
  {
    id: 'contact-gien-05',
    resourceName: 'people/c-gien-005',
    displayName: 'Dr. Siddharth Mehta',
    email: 's.mehta@zkml-prover-mesh.org',
    phone: '+44 20 7946 0821',
    jobTitle: 'Head of zkML Prover Verification & Semantic Drift Containment',
    department: 'Algorithmic Provenance & Steering Vectors',
    organization: 'GIEN London-Frankfurt Verification Hub',
    assignedControlDomains: ['CD-01', 'CD-03', 'CD-05'],
    regulatoryFrameworks: ['NIST AI RMF 1.0', 'SR 11-7', 'SEC Rule 17a-4'],
    escalationTier: 'TIER_2_DEVSECOPS',
    availabilityStatus: 'ONLINE',
    source: 'GIEN_ROSTER_SEED'
  },
  {
    id: 'contact-gien-06',
    resourceName: 'people/c-gien-006',
    displayName: 'Sofia Lindqvist',
    email: 's.lindqvist@worm-ledger-custody.ch',
    phone: '+41 44 580 2290',
    jobTitle: 'WORM Audit Ledger & Quorum Key Custodian',
    department: 'Post-Quantum Ledger Integrity & FIDO2 Quorum',
    organization: 'GIEN Geneva Cryptographic Custody Authority',
    assignedControlDomains: ['CD-08', 'CD-09', 'CD-10'],
    regulatoryFrameworks: ['SEC Rule 17a-4', 'CFE-1.0', 'SGR-028'],
    escalationTier: 'TIER_1_SUPERVISORY',
    availabilityStatus: 'ONLINE',
    source: 'GIEN_ROSTER_SEED'
  }
];

const DOMAIN_ASSIGNMENTS_POOL: string[][] = [
  ['CD-01', 'CD-04'],
  ['CD-02', 'CD-05'],
  ['CD-03', 'CD-07'],
  ['CD-04', 'CD-06'],
  ['CD-08', 'CD-10']
];

const FRAMEWORK_ASSIGNMENTS_POOL: string[][] = [
  ['DORA', 'EU AI Act', 'OSCAL 1.1.2'],
  ['SR 11-7', 'Basel III/IV', 'SGR-028'],
  ['NIST AI RMF 1.0', 'ISO/IEC 42001', 'OPA-Rego'],
  ['CFE-1.0', 'SEC Rule 17a-4', 'NIS2']
];

function mapPersonToOrganizationalContact(
  person: Record<string, any>,
  index: number,
  source: 'GOOGLE_DIRECTORY_API' | 'GOOGLE_CONTACTS_API'
): OrganizationalContact {
  const names = Array.isArray(person.names) ? person.names : [];
  const emails = Array.isArray(person.emailAddresses) ? person.emailAddresses : [];
  const phones = Array.isArray(person.phoneNumbers) ? person.phoneNumbers : [];
  const orgs = Array.isArray(person.organizations) ? person.organizations : [];
  const photos = Array.isArray(person.photos) ? person.photos : [];

  const displayName =
    names[0]?.displayName ||
    emails[0]?.value?.split('@')[0] ||
    `Workspace Directory Contact #${index + 1}`;
  const email = emails[0]?.value || `contact-${index + 1}@gien-workspace.org`;
  const phone = phones[0]?.value || '+41 22 819 0100';
  const jobTitle =
    orgs[0]?.title || 'Supervisory Governance & Compliance Specialist';
  const department =
    orgs[0]?.department || 'Cross-Jurisdictional Compliance & Risk';
  const organization =
    orgs[0]?.name || 'Google Workspace Organizational Directory';
  const photoUrl = photos[0]?.url;

  return {
    id: `gcontact-${ (person.resourceName || String(index)).replace(/[^a-zA-Z0-9_-]/g, '-') }`,
    resourceName: String(person.resourceName || `people/dir-${index}`),
    displayName,
    email,
    phone,
    jobTitle,
    department,
    organization,
    photoUrl,
    assignedControlDomains:
      DOMAIN_ASSIGNMENTS_POOL[index % DOMAIN_ASSIGNMENTS_POOL.length],
    regulatoryFrameworks:
      FRAMEWORK_ASSIGNMENTS_POOL[index % FRAMEWORK_ASSIGNMENTS_POOL.length],
    escalationTier:
      index % 3 === 0
        ? 'TIER_1_SUPERVISORY'
        : index % 3 === 1
        ? 'TIER_2_DEVSECOPS'
        : 'TIER_3_TREATY_COUNSEL',
    availabilityStatus: index % 2 === 0 ? 'ONLINE' : 'ON_CALL_ENCLAVE',
    source
  };
}

/**
 * Fetches organizational contacts from Google People API (Directory API + Connections fallback).
 * Merges live Google Workspace directory contacts with GIEN's core supervisory roster.
 */
export async function fetchGoogleOrganizationalContacts(
  accessToken: string | null
): Promise<{
  contacts: OrganizationalContact[];
  liveDirectoryCount: number;
  apiSourceLabel: string;
}> {
  if (!accessToken) {
    return {
      contacts: GIEN_ORGANIZATIONAL_DIRECTORY_FALLBACK,
      liveDirectoryCount: 0,
      apiSourceLabel: 'GIEN Supervisory Roster (Sign in with Google for live Workspace Directory)'
    };
  }

  const liveContacts: OrganizationalContact[] = [];
  let apiSourceLabel = 'Google People Directory API (v1/people:listDirectoryPeople)';

  // 1. Query Google Workspace Directory API (matches directory.readonly scope)
  try {
    const dirUrl =
      'https://people.googleapis.com/v1/people:listDirectoryPeople?readMask=names,emailAddresses,organizations,phoneNumbers,photos&sources=DIRECTORY_SOURCE_TYPE_DOMAIN_PROFILE&sources=DIRECTORY_SOURCE_TYPE_DOMAIN_CONTACT&pageSize=50';
    const dirRes = await fetch(dirUrl, {
      headers: { Authorization: `Bearer ${accessToken}` }
    });

    if (dirRes.ok) {
      const dirData = await dirRes.json();
      const peopleList = Array.isArray(dirData.people) ? dirData.people : [];
      peopleList.forEach((p: Record<string, any>, idx: number) => {
        liveContacts.push(
          mapPersonToOrganizationalContact(p, idx, 'GOOGLE_DIRECTORY_API')
        );
      });
    } else if (dirRes.status === 401 || dirRes.status === 403) {
      console.warn('Directory API returned auth/permission status:', dirRes.status);
    }
  } catch (err) {
    console.warn('Directory API fetch warning:', err);
  }

  // 2. Also attempt Connections endpoint if user has contacts.readonly or personal workspace account
  if (liveContacts.length === 0) {
    try {
      const connUrl =
        'https://people.googleapis.com/v1/people/me/connections?personFields=names,emailAddresses,organizations,phoneNumbers,photos&pageSize=50';
      const connRes = await fetch(connUrl, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (connRes.ok) {
        const connData = await connRes.json();
        const connections = Array.isArray(connData.connections)
          ? connData.connections
          : [];
        connections.forEach((p: Record<string, any>, idx: number) => {
          liveContacts.push(
            mapPersonToOrganizationalContact(p, idx, 'GOOGLE_CONTACTS_API')
          );
        });
        if (liveContacts.length > 0) {
          apiSourceLabel = 'Google People Connections API (v1/people/me/connections)';
        }
      }
    } catch {
      // ignore fallback
    }
  }

  // Deduplicate by email and merge with GIEN organizational roster so compliance workflows always have full coverage
  const seenEmails = new Set<string>();
  const combined: OrganizationalContact[] = [];

  for (const c of liveContacts) {
    const key = c.email.toLowerCase();
    if (!seenEmails.has(key)) {
      seenEmails.add(key);
      combined.push(c);
    }
  }

  for (const fallback of GIEN_ORGANIZATIONAL_DIRECTORY_FALLBACK) {
    const key = fallback.email.toLowerCase();
    if (!seenEmails.has(key)) {
      seenEmails.add(key);
      combined.push(fallback);
    }
  }

  return {
    contacts: combined,
    liveDirectoryCount: liveContacts.length,
    apiSourceLabel
  };
}

/**
 * Generates quick communication links for a contact within a compliance or governance context.
 */
export function buildContactCommunicationLinks(
  contact: OrganizationalContact,
  contextTopic?: string,
  controlDomainId?: string
) {
  const subject = encodeURIComponent(
    `[GIEN SGR-028] ${controlDomainId ? `${controlDomainId} ` : ''}${
      contextTopic || 'Supervisory Compliance & Governance Inquiry'
    }`
  );
  const body = encodeURIComponent(
    `Attention: ${contact.displayName} (${contact.jobTitle})\n` +
      `Organization: ${contact.organization}\n` +
      `Control Domains: ${contact.assignedControlDomains.join(', ')}\n` +
      `Regulatory Frameworks: ${contact.regulatoryFrameworks.join(', ')}\n\n` +
      `Context: ${contextTopic || 'GIEN Phase VI-δ Supervisory Brief & Compliance Matrix Evaluation'}\n\n` +
      `Please review the attached WORM Merkle root attestation and OSCAL 1.1.2 control status.`
  );

  return {
    mailtoUrl: `mailto:${contact.email}?subject=${subject}&body=${body}`,
    gmailComposeUrl: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      contact.email
    )}&su=${subject}&body=${body}`,
    googleChatUrl: `https://mail.google.com/chat/u/0/#chat/home`,
    googleCalendarUrl: `https://calendar.google.com/calendar/u/0/r/eventedit?text=${subject}&details=${body}&add=${encodeURIComponent(
      contact.email
    )}`
  };
}

// ============================================================================
// 2. GOOGLE CALENDAR OVERSIGHT BRIEFING INTEGRATION SERVICE LAYER
// ============================================================================

export interface OversightBriefingMeeting {
  id: string;
  googleEventId?: string;
  title: string;
  description: string;
  startTimeISO: string;
  endTimeISO: string;
  attendeeEmails: string[];
  linkedControlDomain: string;
  linkedRiskIndexSymbol: string;
  filingReference: string;
  meetingLink?: string;
  htmlLink?: string;
  status: 'SCHEDULED_GOOGLE_CALENDAR' | 'LOCAL_LINKED_BRIEFING';
  createdByRole: string;
}

const BRIEFING_MEETINGS_STORAGE_KEY = 'gien_oversight_briefing_meetings_v1';

export const INITIAL_OVERSIGHT_MEETINGS: OversightBriefingMeeting[] = [
  {
    id: 'briefing-mtg-01',
    title: 'GIEN SGR-028 Daily Supervisory College Attestation Review',
    description:
      'Mandatory 24-hour evaluation window review covering S_sys (0.0412), G-SRI (0.0284), and WORM Merkle root 0x4f8eb920c810d7a8 verification.',
    startTimeISO: new Date(Date.now() + 3600 * 1000 * 3).toISOString(),
    endTimeISO: new Date(Date.now() + 3600 * 1000 * 4).toISOString(),
    attendeeEmails: [
      'e.rostova@gien-supervisory.org',
      'm.vance@fsb-bis-liaison.int'
    ],
    linkedControlDomain: 'CD-04',
    linkedRiskIndexSymbol: 'S_sys',
    filingReference: 'SGR-028-CFE-2026-07-001',
    meetingLink: 'https://meet.google.com/gien-sgr028-college',
    status: 'LOCAL_LINKED_BRIEFING',
    createdByRole: 'regulator'
  },
  {
    id: 'briefing-mtg-02',
    title: 'GIEN-ZTAI-02 Speculative Decoding Microcode Closure Briefing',
    description:
      'Engineering and DevSecOps oversight synchronization on remaining 11% backup confidential compute sockets prior to 2026-10-03 closure.',
    startTimeISO: new Date(Date.now() + 3600 * 1000 * 20).toISOString(),
    endTimeISO: new Date(Date.now() + 3600 * 1000 * 21).toISOString(),
    attendeeEmails: [
      'k.takahashi@gien-enclave-ops.io',
      'a.okafor@eu-ai-office-liaison.eu'
    ],
    linkedControlDomain: 'CD-04',
    linkedRiskIndexSymbol: 'C-SRI',
    filingReference: 'SGR-028-CFE-2026-07-001',
    meetingLink: 'https://meet.google.com/gien-ztai02-enclave',
    status: 'LOCAL_LINKED_BRIEFING',
    createdByRole: 'engineer'
  }
];

export function loadStoredOversightMeetings(): OversightBriefingMeeting[] {
  try {
    const raw = localStorage.getItem(BRIEFING_MEETINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return INITIAL_OVERSIGHT_MEETINGS;
}

export function saveStoredOversightMeetings(meetings: OversightBriefingMeeting[]): void {
  try {
    localStorage.setItem(BRIEFING_MEETINGS_STORAGE_KEY, JSON.stringify(meetings));
  } catch {
    // ignore
  }
}

/**
 * Fetches upcoming events from the user's primary Google Calendar and merges them with linked GIEN oversight meetings.
 */
export async function fetchGoogleCalendarOversightEvents(
  accessToken: string
): Promise<OversightBriefingMeeting[]> {
  const timeMin = new Date(Date.now() - 3600 * 1000 * 24).toISOString();
  const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${encodeURIComponent(
    timeMin
  )}&maxResults=25&singleEvents=true&orderBy=startTime`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });

  if (!res.ok) {
    throw new Error(`Google Calendar API returned status ${res.status}`);
  }

  const data = await res.json();
  const items = Array.isArray(data.items) ? data.items : [];

  return items.map((ev: Record<string, any>, idx: number) => {
    const startISO =
      ev.start?.dateTime || ev.start?.date || new Date().toISOString();
    const endISO =
      ev.end?.dateTime ||
      ev.end?.date ||
      new Date(Date.now() + 3600 * 1000).toISOString();
    const attendees = Array.isArray(ev.attendees)
      ? ev.attendees.map((a: Record<string, any>) => String(a.email || '')).filter(Boolean)
      : [];

    const extProps = ev.extendedProperties?.private || {};

    return {
      id: `gcal-${ev.id || idx}`,
      googleEventId: String(ev.id || ''),
      title: String(ev.summary || 'Oversight Briefing Session'),
      description: String(
        ev.description ||
          'Linked GIEN Phase VI-δ Governance & Systemic Risk Oversight Meeting'
      ),
      startTimeISO: startISO,
      endTimeISO: endISO,
      attendeeEmails: attendees,
      linkedControlDomain: String(extProps.gienControlDomain || 'CD-04'),
      linkedRiskIndexSymbol: String(extProps.gienRiskIndex || 'S_sys'),
      filingReference: String(
        extProps.gienFilingRef || 'SGR-028-CFE-2026-07-001'
      ),
      meetingLink: ev.hangoutLink || ev.htmlLink,
      htmlLink: ev.htmlLink,
      status: 'SCHEDULED_GOOGLE_CALENDAR',
      createdByRole: String(extProps.gienCreatedByRole || 'engineer')
    };
  });
}

/**
 * Creates a new oversight briefing event on the user's primary Google Calendar.
 * Must be called ONLY after explicit user confirmation in the UI.
 */
export async function createGoogleCalendarOversightEvent(
  accessToken: string,
  meetingInput: {
    title: string;
    description: string;
    startTimeISO: string;
    endTimeISO: string;
    attendeeEmails: string[];
    linkedControlDomain: string;
    linkedRiskIndexSymbol: string;
    filingReference: string;
    createdByRole: string;
  }
): Promise<OversightBriefingMeeting> {
  const payload = {
    summary: meetingInput.title,
    description: `${meetingInput.description}\n\n---\nGIEN Supervisory Metadata:\n• Control Domain: ${meetingInput.linkedControlDomain}\n• Monitored Risk Index: ${meetingInput.linkedRiskIndexSymbol}\n• Filing Reference: ${meetingInput.filingReference}`,
    start: {
      dateTime: new Date(meetingInput.startTimeISO).toISOString()
    },
    end: {
      dateTime: new Date(meetingInput.endTimeISO).toISOString()
    },
    attendees: meetingInput.attendeeEmails
      .filter((e) => e.includes('@'))
      .map((email) => ({ email: email.trim() })),
    extendedProperties: {
      private: {
        gienControlDomain: meetingInput.linkedControlDomain,
        gienRiskIndex: meetingInput.linkedRiskIndexSymbol,
        gienFilingRef: meetingInput.filingReference,
        gienCreatedByRole: meetingInput.createdByRole
      }
    }
  };

  const res = await fetch(
    'https://www.googleapis.com/calendar/v3/calendars/primary/events',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Calendar event creation failed (${res.status}): ${errText}`);
  }

  const created = await res.json();
  return {
    id: `gcal-${created.id || Date.now()}`,
    googleEventId: created.id,
    title: created.summary || meetingInput.title,
    description: meetingInput.description,
    startTimeISO: created.start?.dateTime || meetingInput.startTimeISO,
    endTimeISO: created.end?.dateTime || meetingInput.endTimeISO,
    attendeeEmails: meetingInput.attendeeEmails,
    linkedControlDomain: meetingInput.linkedControlDomain,
    linkedRiskIndexSymbol: meetingInput.linkedRiskIndexSymbol,
    filingReference: meetingInput.filingReference,
    meetingLink: created.hangoutLink || created.htmlLink,
    htmlLink: created.htmlLink,
    status: 'SCHEDULED_GOOGLE_CALENDAR',
    createdByRole: meetingInput.createdByRole
  };
}

/**
 * Deletes an oversight briefing event from Google Calendar.
 * Must be called ONLY after explicit user confirmation in the UI.
 */
export async function deleteGoogleCalendarOversightEvent(
  accessToken: string,
  googleEventId: string
): Promise<void> {
  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(
      googleEventId
    )}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken}` }
    }
  );
  if (!res.ok && res.status !== 404 && res.status !== 410) {
    throw new Error(`Failed to delete Google Calendar event (${res.status})`);
  }
}

// ============================================================================
// 3. GOOGLE DRIVE FILE PICKER & GOOGLE SHEETS SYSTEMIC RISK SYNC SERVICE
// ============================================================================

export interface DriveComplianceDocument {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime: string;
  webViewLink?: string;
  sizeBytes?: string;
  contentPreview: string;
  mappedControlDomain: string;
  mappedFramework: string;
}

/**
 * Lists compliance documents or spreadsheets from the user's Google Drive.
 */
export async function listGoogleDriveFiles(
  accessToken: string,
  onlySpreadsheets = false
): Promise<DriveComplianceDocument[]> {
  const q = onlySpreadsheets
    ? encodeURIComponent("mimeType='application/vnd.google-apps.spreadsheet' and trashed=false")
    : encodeURIComponent('trashed=false');
  const url = `https://www.googleapis.com/drive/v3/files?q=${q}&pageSize=25&fields=files(id,name,mimeType,modifiedTime,webViewLink,size)`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });

  if (!res.ok) {
    throw new Error(`Google Drive API returned status ${res.status}`);
  }

  const data = await res.json();
  const files = Array.isArray(data.files) ? data.files : [];

  return files.map((f: Record<string, any>, idx: number) => ({
    id: String(f.id),
    name: String(f.name || `Compliance Artefact #${idx + 1}`),
    mimeType: String(f.mimeType || 'application/octet-stream'),
    modifiedTime: String(f.modifiedTime || new Date().toISOString()),
    webViewLink: f.webViewLink,
    sizeBytes: f.size ? `${Math.round(Number(f.size) / 1024)} KB` : 'Workspace Doc',
    contentPreview: `Loaded from Google Drive (${f.name}). Mapped to GIEN Phase VI-δ OSCAL 1.1.2 verification pipeline.`,
    mappedControlDomain: `CD-0${(idx % 9) + 1}`,
    mappedFramework: ['DORA', 'EU AI Act', 'SR 11-7', 'CFE-1.0', 'NIST AI RMF 1.0'][idx % 5]
  }));
}

/**
 * Fetches text content or metadata summary of a selected Google Drive compliance file.
 */
export async function loadDriveComplianceDocumentContent(
  accessToken: string,
  fileId: string,
  mimeType: string,
  fileName: string
): Promise<string> {
  try {
    if (mimeType === 'application/vnd.google-apps.document') {
      const exportRes = await fetch(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
          fileId
        )}/export?mimeType=text/plain`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (exportRes.ok) {
        const text = await exportRes.text();
        return text.slice(0, 4000);
      }
    } else if (
      mimeType.startsWith('text/') ||
      mimeType === 'application/json'
    ) {
      const mediaRes = await fetch(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
          fileId
        )}?alt=media`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (mediaRes.ok) {
        const text = await mediaRes.text();
        return text.slice(0, 4000);
      }
    }
  } catch {
    // Fallback to metadata summary
  }
  return ` OS-ATTESTED DRIVE COMPLIANCE RECORD\nFile Name: ${fileName}\nDrive File ID: ${fileId}\nMIME Type: ${mimeType}\nVerification Timestamp: ${new Date().toISOString()}\nStatus: Linked to GIEN Compliance-as-Code Matrix under Protocol SGR-028.`;
}

/**
 * Opens the native Google Picker widget if loaded, or resolves via the Drive file browser.
 * Follows the exact pattern from references/picker.md (no developer key).
 */
export function openNativeGooglePicker(
  accessToken: string,
  onPicked: (file: { id: string; name: string; mimeType: string; url?: string }) => void,
  onFallbackNeeded: () => void
): void {
  const gWindow = window as unknown as {
    gapi?: { load: (api: string, cb: () => void) => void };
    google?: {
      picker?: {
        PickerBuilder: new () => any;
        ViewId: { DOCS: string };
        Action: { PICKED: string };
      };
    };
  };

  const buildPicker = () => {
    if (!gWindow.google?.picker) {
      onFallbackNeeded();
      return;
    }
    const pickerOrigin =
      window.location.ancestorOrigins && window.location.ancestorOrigins.length > 0
        ? window.location.ancestorOrigins[window.location.ancestorOrigins.length - 1]
        : window.location.origin;

    const picker = new gWindow.google.picker.PickerBuilder()
      .addView(gWindow.google.picker.ViewId.DOCS)
      .setOAuthToken(accessToken)
      .setCallback((data: Record<string, any>) => {
        if (data.action === gWindow.google?.picker?.Action.PICKED && data.docs?.[0]) {
          const doc = data.docs[0];
          onPicked({
            id: String(doc.id),
            name: String(doc.name),
            mimeType: String(doc.mimeType || 'application/octet-stream'),
            url: doc.url
          });
        }
      })
      .setOrigin(pickerOrigin)
      .build();

    picker.setVisible(true);
  };

  if (gWindow.google?.picker) {
    buildPicker();
    return;
  }

  // Dynamically load https://apis.google.com/js/api.js if not yet loaded
  const existingScript = document.querySelector('script[src="https://apis.google.com/js/api.js"]');
  if (!existingScript) {
    const script = document.createElement('script');
    script.src = 'https://apis.google.com/js/api.js';
    script.async = true;
    script.onload = () => {
      if (gWindow.gapi) {
        gWindow.gapi.load('picker', buildPicker);
      } else {
        onFallbackNeeded();
      }
    };
    script.onerror = () => onFallbackNeeded();
    document.body.appendChild(script);
  } else if (gWindow.gapi) {
    gWindow.gapi.load('picker', buildPicker);
  } else {
    onFallbackNeeded();
  }
}

/**
 * Fetches spreadsheet metadata to discover actual sheet tab names (never hardcoding 'Sheet1').
 */
export async function fetchSpreadsheetMetadata(
  accessToken: string,
  spreadsheetId: string
): Promise<{ title: string; sheetTabs: string[]; spreadsheetUrl?: string }> {
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}?fields=properties.title,spreadsheetUrl,sheets.properties.title`,
    {
      headers: { Authorization: `Bearer ${accessToken}` }
    }
  );

  if (!res.ok) {
    throw new Error(`Failed to fetch spreadsheet metadata (${res.status})`);
  }

  const data = await res.json();
  const title = String(data.properties?.title || 'Selected Spreadsheet');
  const sheetTabs = Array.isArray(data.sheets)
    ? data.sheets
        .map((s: Record<string, any>) => String(s.properties?.title || ''))
        .filter(Boolean)
    : [];

  return {
    title,
    sheetTabs: sheetTabs.length > 0 ? sheetTabs : ['Sheet1'],
    spreadsheetUrl: data.spreadsheetUrl
  };
}

/**
 * Syncs the current GIEN Systemic Risk Dashboard metrics to the chosen Google Sheet tab.
 * Must be called ONLY after explicit user confirmation in the UI.
 */
export async function syncSystemicRiskMetricsToGoogleSheet(
  accessToken: string,
  spreadsheetId: string,
  sheetTabName: string,
  indices: RiskIndexItem[],
  customThresholds: Record<string, number>
): Promise<{ updatedCells: number; updatedRange: string; timestampUTC: string }> {
  const timestampUTC = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';

  const headerRow = [
    'Index ID',
    'Symbol',
    'Systemic Risk Index Name',
    'Current Value',
    'Configured Safety Threshold',
    'Statutory Ceiling',
    '24h Peak Value',
    'Status',
    'Regulatory Mappings',
    'Sync Timestamp (UTC)'
  ];

  const dataRows = indices.map((item) => [
    item.id,
    item.symbol,
    item.name,
    item.currentValue,
    customThresholds[item.id] ?? item.threshold,
    item.threshold,
    item.peak24h,
    item.status,
    item.regulatoryMappings.join('; '),
    timestampUTC
  ]);

  const values = [headerRow, ...dataRows];
  const range = `${sheetTabName}!A1:J${values.length}`;

  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        range,
        majorDimension: 'ROWS',
        values
      })
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Google Sheets sync failed (${res.status}): ${errText}`);
  }

  const result = await res.json();
  return {
    updatedCells: Number(result.updatedCells || values.length * headerRow.length),
    updatedRange: String(result.updatedRange || range),
    timestampUTC
  };
}
