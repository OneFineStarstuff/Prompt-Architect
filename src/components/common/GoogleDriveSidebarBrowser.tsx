import React, { useState, useEffect } from 'react';
import {
  DriveComplianceDocument,
  initWorkspaceAuth,
  googleWorkspaceSignIn,
  getWorkspaceAccessToken,
  listGoogleDriveFiles,
  loadDriveComplianceDocumentContent,
  WORKSPACE_EXTENDED_SCOPES
} from '../../services/googleWorkspaceService';
import { useGovernance } from '../../contexts/GovernanceContext';
import { GoogleSignInButton } from './GoogleSignInButton';
import {
  FolderOpen,
  FileText,
  FileSpreadsheet,
  FileCode,
  Search,
  RefreshCw,
  CheckCircle2,
  ExternalLink,
  Download,
  X,
  Plus,
  ShieldCheck,
  CheckSquare,
  Square
} from 'lucide-react';

interface GoogleDriveSidebarBrowserProps {
  isOpen: boolean;
  onClose: () => void;
  onImportFiles?: (importedFiles: DriveComplianceDocument[]) => void;
}

export const GoogleDriveSidebarBrowser: React.FC<
  GoogleDriveSidebarBrowserProps
> = ({ isOpen, onClose, onImportFiles }) => {
  const { recordAuditEvent } = useGovernance();

  const [token, setToken] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState<boolean>(true);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [isLoadingFiles, setIsLoadingFiles] = useState<boolean>(false);

  const [files, setFiles] = useState<DriveComplianceDocument[]>([
    {
      id: 'drive-ssp-01',
      name: 'OSCAL-1.1.2-GIEN-System-Security-Plan.json',
      mimeType: 'application/json',
      modifiedTime: '2026-10-01T08:15:00Z',
      sizeBytes: '384 KB',
      contentPreview: 'NIST OSCAL 1.1.2 SSP specifying 549 automated control implementations across CD-01 through CD-10.',
      mappedControlDomain: 'CD-04',
      mappedFramework: 'OSCAL 1.1.2'
    },
    {
      id: 'drive-dora-02',
      name: 'DORA-Art9-Confidential-Compute-Verification.pdf',
      mimeType: 'application/pdf',
      modifiedTime: '2026-10-01T07:40:00Z',
      sizeBytes: '1,420 KB',
      contentPreview: 'Hardware memory side-channel constant-time patch attestation report across 16,856 confidential enclaves.',
      mappedControlDomain: 'CD-04',
      mappedFramework: 'DORA'
    },
    {
      id: 'drive-ai-act-03',
      name: 'EU-AI-Act-Annex-IV-Technical-Dossier-v4.docx',
      mimeType: 'application/vnd.google-apps.document',
      modifiedTime: '2026-09-30T16:00:00Z',
      sizeBytes: '890 KB',
      contentPreview: 'High-risk AI technical documentation conforming to EU Regulation 2024/1689 Article 11 & Article 14.',
      mappedControlDomain: 'CD-01',
      mappedFramework: 'EU AI Act'
    },
    {
      id: 'drive-sheet-04',
      name: 'GIEN-Systemic-Risk-Metrics-2026-Q4.xlsx',
      mimeType: 'application/vnd.google-apps.spreadsheet',
      modifiedTime: '2026-10-01T08:50:00Z',
      sizeBytes: '245 KB',
      contentPreview: 'Macro-prudential systemic risk indices telemetry tracking S_sys, G-SRI, C-SRI, and p(doom).',
      mappedControlDomain: 'CD-02',
      mappedFramework: 'SGR-028'
    }
  ]);

  const [selectedFileIds, setSelectedFileIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterType, setFilterType] = useState<'ALL' | 'JSON' | 'PDF' | 'SHEET' | 'DOC'>('ALL');
  const [feedback, setFeedback] = useState<string | null>(null);

  const fetchFiles = async (activeToken: string | null) => {
    if (!activeToken) return;
    setIsLoadingFiles(true);
    try {
      const fetched = await listGoogleDriveFiles(activeToken, false);
      if (fetched.length > 0) {
        setFiles(fetched);
      }
    } catch (err) {
      console.warn('Drive sidebar fetch note:', err);
    } finally {
      setIsLoadingFiles(false);
    }
  };

  useEffect(() => {
    const unsubscribe = initWorkspaceAuth(
      (_user, accessToken) => {
        setToken(accessToken);
        setNeedsAuth(false);
        void fetchFiles(accessToken);
      },
      () => {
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
        WORKSPACE_EXTENDED_SCOPES.driveMetadataReadonly
      ]);
      if (res) {
        setToken(res.accessToken);
        setNeedsAuth(false);
        await fetchFiles(res.accessToken);
      }
    } catch (err) {
      console.error('Drive login error:', err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleToggleFileSelection = (id: string) => {
    setSelectedFileIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSelectAll = () => {
    if (selectedFileIds.size === filteredFiles.length) {
      setSelectedFileIds(new Set());
    } else {
      setSelectedFileIds(new Set(filteredFiles.map((f) => f.id)));
    }
  };

  const handleImportSelected = async () => {
    const selectedList = files.filter((f) => selectedFileIds.has(f.id));
    if (selectedList.length === 0) return;

    if (onImportFiles) {
      onImportFiles(selectedList);
    }

    void recordAuditEvent({
      eventType: 'COMPLIANCE_MODIFICATION',
      severity: 'NOMINAL',
      targetResource: `Google Drive (${selectedList.length} files)`,
      actionSummary: `Imported ${selectedList.length} Google Drive documentation artifact(s) into compliance workspace: ${selectedList
        .map((f) => f.name)
        .join(', ')}.`
    });

    setFeedback(`Imported ${selectedList.length} file(s) into Compliance Workspace!`);
    setSelectedFileIds(new Set());
    setTimeout(() => {
      setFeedback(null);
      onClose();
    }, 2000);
  };

  const filteredFiles = files.filter((f) => {
    if (filterType === 'JSON' && !f.name.endsWith('.json') && f.mimeType !== 'application/json') {
      return false;
    }
    if (filterType === 'PDF' && !f.name.endsWith('.pdf') && f.mimeType !== 'application/pdf') {
      return false;
    }
    if (filterType === 'SHEET' && !f.mimeType.includes('spreadsheet') && !f.name.includes('.xls')) {
      return false;
    }
    if (filterType === 'DOC' && !f.mimeType.includes('document') && !f.name.includes('.doc')) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        f.name.toLowerCase().includes(q) ||
        f.mappedControlDomain.toLowerCase().includes(q) ||
        f.mappedFramework.toLowerCase().includes(q)
      );
    }
    return true;
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
      />

      {/* Sidebar Panel */}
      <aside className="relative z-50 w-full max-w-md bg-gray-900 border-l border-gray-800 flex flex-col h-full shadow-2xl animate-in slide-in-from-right duration-200">
        {/* Top Header */}
        <div className="p-4 border-b border-gray-800 flex items-center justify-between gap-3 bg-gray-900">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-950 border border-emerald-700/60 text-emerald-400">
              <FolderOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold font-mono text-gray-100 uppercase tracking-wider">
                Google Drive Browser
              </h3>
              <span className="text-[11px] font-mono text-gray-400">
                Browse &amp; import compliance evidence
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Auth status & connect prompt */}
        {needsAuth && (
          <div className="p-3.5 bg-gray-950 border-b border-gray-800 space-y-2">
            <p className="text-xs text-gray-400">
              Sign in with your Google account to list live documents and spreadsheets from your Drive.
            </p>
            <GoogleSignInButton
              onClick={handleSignIn}
              isLoading={isLoggingIn}
              label="Sign in to browse Drive"
              compact={true}
            />
          </div>
        )}

        {/* Feedback alert */}
        {feedback && (
          <div className="p-2.5 bg-emerald-950/80 border-b border-emerald-700 text-emerald-200 text-xs font-mono">
            ✓ {feedback}
          </div>
        )}

        {/* Search & Category Filter Toolbar */}
        <div className="p-3 bg-gray-950 border-b border-gray-800 space-y-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Drive files by name, CD-01, or treaty..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-xs font-mono text-gray-200 placeholder-gray-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center justify-between gap-1 text-[11px] font-mono">
            <div className="flex items-center gap-1 overflow-x-auto">
              {(['ALL', 'JSON', 'PDF', 'SHEET', 'DOC'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFilterType(t)}
                  className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                    filterType === t
                      ? 'bg-emerald-600 text-white font-bold'
                      : 'text-gray-400 hover:text-gray-200 bg-gray-900'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => void fetchFiles(token)}
              disabled={isLoadingFiles}
              className="text-gray-400 hover:text-gray-200 flex items-center gap-1 cursor-pointer shrink-0"
              title="Refresh Google Drive files"
            >
              <RefreshCw className={`w-3 h-3 ${isLoadingFiles ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Select All Row */}
        <div className="px-4 py-2 border-b border-gray-800/80 bg-gray-900/60 flex items-center justify-between text-xs font-mono text-gray-400">
          <button
            type="button"
            onClick={handleSelectAll}
            className="flex items-center gap-1.5 hover:text-gray-200 cursor-pointer"
          >
            {selectedFileIds.size > 0 && selectedFileIds.size === filteredFiles.length ? (
              <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Square className="w-3.5 h-3.5" />
            )}
            <span>Select All ({filteredFiles.length})</span>
          </button>
          <span>{selectedFileIds.size} Selected</span>
        </div>

        {/* Files List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {filteredFiles.length === 0 ? (
            <div className="text-center py-12 text-gray-500 text-xs font-mono">
              No matching files found in Google Drive.
            </div>
          ) : (
            filteredFiles.map((f) => {
              const isSelected = selectedFileIds.has(f.id);
              const isPdf = f.name.endsWith('.pdf');
              const isJson = f.name.endsWith('.json');
              const isSheet = f.mimeType.includes('spreadsheet');

              return (
                <div
                  key={f.id}
                  onClick={() => handleToggleFileSelection(f.id)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                    isSelected
                      ? 'bg-emerald-950/30 border-emerald-600 text-white'
                      : 'bg-gray-950 hover:bg-gray-850 border-gray-800 text-gray-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="mt-0.5 shrink-0 text-emerald-400">
                        {isSelected ? (
                          <CheckSquare className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Square className="w-4 h-4 text-gray-600" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-semibold block truncate">
                          {f.name}
                        </span>
                        <div className="flex items-center gap-1.5 text-[10px] font-mono text-gray-400 mt-0.5">
                          <span className="text-cyan-300">{f.mappedControlDomain}</span>
                          <span>·</span>
                          <span className="text-indigo-300">{f.mappedFramework}</span>
                          <span>·</span>
                          <span>{f.sizeBytes}</span>
                        </div>
                      </div>
                    </div>

                    {f.webViewLink && (
                      <a
                        href={f.webViewLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="p-1 text-gray-400 hover:text-emerald-400 shrink-0"
                        title="Open file in Google Drive"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  <p className="text-[11px] text-gray-400 line-clamp-2 pl-6">
                    {f.contentPreview}
                  </p>
                </div>
              );
            })
          )}
        </div>

        {/* Footer: Import Action */}
        <div className="p-3.5 border-t border-gray-800 bg-gray-900 flex items-center justify-between gap-3">
          <span className="text-xs font-mono text-gray-400">
            {selectedFileIds.size} file(s) selected
          </span>

          <button
            type="button"
            onClick={handleImportSelected}
            disabled={selectedFileIds.size === 0}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-mono font-bold shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Import into Workspace</span>
          </button>
        </div>
      </aside>
    </div>
  );
};
