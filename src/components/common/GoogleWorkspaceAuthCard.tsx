import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import {
  initWorkspaceAuth,
  googleWorkspaceSignIn,
  logoutWorkspaceUser,
  getWorkspaceAccessToken,
  SCOPES,
  WORKSPACE_EXTENDED_SCOPES
} from '../../services/googleWorkspaceService';
import firebaseConfig from '../../../firebase-applet-config.json';
import { GoogleSignInButton } from './GoogleSignInButton';
import { useGovernance } from '../../contexts/GovernanceContext';
import {
  ShieldCheck,
  KeyRound,
  CheckCircle2,
  FolderOpen,
  Calendar,
  Users,
  FileSpreadsheet,
  LogOut,
  Info
} from 'lucide-react';

interface GoogleWorkspaceAuthCardProps {
  compact?: boolean;
}

export const GoogleWorkspaceAuthCard: React.FC<GoogleWorkspaceAuthCardProps> = ({
  compact = false
}) => {
  const { recordAuditEvent } = useGovernance();

  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState<boolean>(true);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [authBanner, setAuthBanner] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = initWorkspaceAuth(
      (authedUser, accessToken) => {
        setUser(authedUser);
        setToken(accessToken);
        setNeedsAuth(false);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleSignIn = async () => {
    setIsLoggingIn(true);
    try {
      const res = await googleWorkspaceSignIn([
        WORKSPACE_EXTENDED_SCOPES.driveFile,
        WORKSPACE_EXTENDED_SCOPES.driveMetadataReadonly,
        WORKSPACE_EXTENDED_SCOPES.calendarEvents,
        WORKSPACE_EXTENDED_SCOPES.contactsReadonly,
        WORKSPACE_EXTENDED_SCOPES.spreadsheets
      ]);
      if (res) {
        setUser(res.user);
        setToken(res.accessToken);
        setNeedsAuth(false);
        setAuthBanner(`Authenticated as ${res.user.email}`);
        setTimeout(() => setAuthBanner(null), 3500);
        void recordAuditEvent({
          eventType: 'USER_INTERVENTION',
          severity: 'NOMINAL',
          targetResource: 'Google Workspace OAuth Client',
          actionSummary: `Logged in via Firebase Auth with OAuth Client ID ${firebaseConfig.oAuthClientId} to access Drive, Calendar, and Sheets.`
        });
      }
    } catch (err) {
      console.error('Workspace OAuth failed:', err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    await logoutWorkspaceUser();
    setUser(null);
    setToken(null);
    setNeedsAuth(true);
    setAuthBanner('Signed out of Google Workspace session');
    setTimeout(() => setAuthBanner(null), 3500);
  };

  return (
    <div className="p-4 rounded-xl bg-gray-900 border border-gray-800 space-y-3 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-2.5">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-indigo-950 border border-indigo-700/60 text-indigo-400">
            <KeyRound className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold font-mono text-gray-100 uppercase tracking-wider">
              Google Workspace Firebase OAuth Provider
            </h4>
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-gray-400 mt-0.5">
              <span>Client ID:</span>
              <span className="text-cyan-300 truncate max-w-[200px]" title={firebaseConfig.oAuthClientId}>
                {firebaseConfig.oAuthClientId.substring(0, 24)}...
              </span>
              <span className="text-emerald-400">✓ Verified</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {authBanner && (
            <span className="text-emerald-300 text-[11px] font-mono mr-1">
              ✓ {authBanner}
            </span>
          )}

          {needsAuth || !token ? (
            <GoogleSignInButton
              onClick={handleSignIn}
              isLoading={isLoggingIn}
              label="Sign in for Drive & Calendar"
              compact={true}
            />
          ) : (
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-700 text-xs font-mono flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{user?.email || 'Signed In'}</span>
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                className="px-2.5 py-1 rounded bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-mono flex items-center gap-1 cursor-pointer"
              >
                <LogOut className="w-3 h-3" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Permissions Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono">
        <div className="p-2 rounded bg-gray-950 border border-gray-800 flex items-center gap-2">
          <FolderOpen className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <div className="truncate">
            <span className="text-gray-200 block truncate">Google Drive</span>
            <span className="text-[10px] text-gray-400">{token ? 'Accessible' : 'Auth Required'}</span>
          </div>
        </div>

        <div className="p-2 rounded bg-gray-950 border border-gray-800 flex items-center gap-2">
          <Calendar className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
          <div className="truncate">
            <span className="text-gray-200 block truncate">Google Calendar</span>
            <span className="text-[10px] text-gray-400">{token ? 'Accessible' : 'Auth Required'}</span>
          </div>
        </div>

        <div className="p-2 rounded bg-gray-950 border border-gray-800 flex items-center gap-2">
          <Users className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <div className="truncate">
            <span className="text-gray-200 block truncate">Google Contacts</span>
            <span className="text-[10px] text-gray-400">{token ? 'Directory Active' : 'Auth Required'}</span>
          </div>
        </div>

        <div className="p-2 rounded bg-gray-950 border border-gray-800 flex items-center gap-2">
          <FileSpreadsheet className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <div className="truncate">
            <span className="text-gray-200 block truncate">Google Sheets</span>
            <span className="text-[10px] text-gray-400">{token ? 'Sync Active' : 'Auth Required'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
