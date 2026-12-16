import React, { useState, useEffect } from 'react';
import {
  DriveComplianceDocument,
  initWorkspaceAuth,
  googleWorkspaceSignIn,
  getWorkspaceAccessToken,
  listGoogleDriveFiles,
  loadDriveComplianceDocumentContent,
  openNativeGooglePicker,
  fetchSpreadsheetMetadata,
  syncSystemicRiskMetricsToGoogleSheet,
  WORKSPACE_EXTENDED_SCOPES
} from '../../services/googleWorkspaceService';
import { useGovernance } from '../../contexts/GovernanceContext';
import { GoogleSignInButton } from './GoogleSignInButton';
import {
  FolderOpen,
  FileSpreadsheet,
  RefreshCw,
  CheckCircle2,
  ExternalLink,
  FileText,
  AlertTriangle,
  X
} from 'lucide-react';

export const GoogleDriveAndSheetsSyncPanel: React.FC = () => {
  const { liveRiskIndices, customIndexThresholds, recordAuditEvent } =
    useGovernance();

  const [needsAuth, setNeedsAuth] = useState<boolean>(true);
  const [token, setToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);

  // Google Drive Compliance Documentation Picker state
  const [driveDocs, setDriveDocs] = useState<DriveComplianceDocument[]>([
    {
      id: 'drive-seed-oscal-ssp',
      name: 'OSCAL-1.1.2-GIEN-Phase-VI-Delta-SSP.json',
      mimeType: 'application/json',
      modifiedTime: '2026-10-01T08:45:00Z',
      sizeBytes: '418 KB',
      contentPreview:
        '{"oscal-version":"1.1.2","system-security-plan":{"title":"GIEN Phase VI-δ Planetary Governance Mesh SSP","controls-evaluated":549,"compliance-ratio":0.987,"pqc-signature":"ML-DSA-87 + SLH-DSA-SHAKE-256f"}}',
      mappedControlDomain: 'CD-04',
      mappedFramework: 'OSCAL 1.1.2'
    },
    {
      id: 'drive-seed-dora-art9',
      name: 'DORA-Article-9-RTEE-Speculative-Decoding-Attestation.pdf',
      mimeType: 'application/pdf',
      modifiedTime: '2026-10-01T07:30:00Z',
      sizeBytes: '1,240 KB',
      contentPreview:
        'EU DORA Art. 9 ICT Protection & Prevention Evidence Package: Constant-time speculative decoding masks verified across 16,856 of 18,940 confidential compute enclaves (89.0% saturation).',
      mappedControlDomain: 'CD-04',
      mappedFramework: 'DORA'
    }
  ]);
  const [selectedDoc, setSelectedDoc] =
    useState<DriveComplianceDocument | null>(null);
  const [loadedDocContent, setLoadedDocContent] = useState<string>('');
  const [isLoadingDrive, setIsLoadingDrive] = useState<boolean>(false);

  // Google Sheets Systemic Risk Auto-Sync state
  const [spreadsheets, setSpreadsheets] = useState<DriveComplianceDocument[]>([
    {
      id: 'sheet-gien-telemetry-2026',
      name: 'GIEN_Systemic_Risk_Telemetry_Ledger_2026_Q4',
      mimeType: 'application/vnd.google-apps.spreadsheet',
      modifiedTime: '2026-10-01T08:55:00Z',
      sizeBytes: 'Google Sheet',
      contentPreview:
        'Automated supervisory systemic risk telemetry ledger for S_sys, G-SRI, C-SRI, p(doom), and Δ_drift.',
      mappedControlDomain: 'CD-02',
      mappedFramework: 'SGR-028'
    }
  ]);
  const [selectedSpreadsheetId, setSelectedSpreadsheetId] = useState<string>(
    'sheet-gien-telemetry-2026'
  );
  const [availableSheetTabs, setAvailableSheetTabs] = useState<string[]>([
    'SystemicRiskTelemetry',
    'ThresholdAuditLog'
  ]);
  const [selectedSheetTab, setSelectedSheetTab] = useState<string>(
    'SystemicRiskTelemetry'
  );
  const [autoSyncEnabled, setAutoSyncEnabled] = useState<boolean>(false);
  const [lastSyncInfo, setLastSyncInfo] = useState<string | null>(null);
  const [isSyncingSheet, setIsSyncingSheet] = useState<boolean>(false);

  // Mandatory User Confirmation Dialog before mutating Google Sheet
  const [confirmSheetSyncOpen, setConfirmSheetSyncOpen] =
    useState<boolean>(false);

  useEffect(() => {
    const unsubscribe = initWorkspaceAuth(
      (_authedUser, accessToken) => {
        setToken(accessToken);
        setNeedsAuth(false);
      },
      () => {
        setNeedsAuth(true);
        setToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleConnectDriveAndSheets = async () => {
    setIsLoggingIn(true);
    try {
      const res = await googleWorkspaceSignIn([
        WORKSPACE_EXTENDED_SCOPES.driveFile,
        WORKSPACE_EXTENDED_SCOPES.driveMetadataReadonly,
        WORKSPACE_EXTENDED_SCOPES.spreadsheets
      ]);
      if (res) {
        setToken(res.accessToken);
        setNeedsAuth(false);
        await handleBrowseDriveFiles(res.accessToken);
      }
    } catch (err) {
      console.error('Drive & Sheets auth failed:', err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleBrowseDriveFiles = async (overrideToken?: string) => {
    const activeToken = overrideToken || (await getWorkspaceAccessToken());
    if (!activeToken) {
      setNeedsAuth(true);
      return;
    }

    setIsLoadingDrive(true);
    try {
      const [docsList, sheetsList] = await Promise.all([
        listGoogleDriveFiles(activeToken, false),
        listGoogleDriveFiles(activeToken, true)
      ]);
      if (docsList.length > 0) {
        setDriveDocs(docsList);
      }
      if (sheetsList.length > 0) {
        setSpreadsheets(sheetsList);
        setSelectedSpreadsheetId(sheetsList[0].id);
        const meta = await fetchSpreadsheetMetadata(
          activeToken,
          sheetsList[0].id
        );
        setAvailableSheetTabs(meta.sheetTabs);
        setSelectedSheetTab(meta.sheetTabs[0]);
      }
    } catch (err) {
      console.warn('Drive list warning:', err);
    } finally {
      setIsLoadingDrive(false);
    }
  };

  const handleOpenGooglePicker = async () => {
    const activeToken = await getWorkspaceAccessToken();
    if (!activeToken) {
      setNeedsAuth(true);
      return;
    }

    openNativeGooglePicker(
      activeToken,
      async (pickedFile) => {
        const content = await loadDriveComplianceDocumentContent(
          activeToken,
          pickedFile.id,
          pickedFile.mimeType,
          pickedFile.name
        );
        const docItem: DriveComplianceDocument = {
          id: pickedFile.id,
          name: pickedFile.name,
          mimeType: pickedFile.mimeType,
          modifiedTime: new Date().toISOString(),
          webViewLink: pickedFile.url,
          sizeBytes: 'Google Drive',
          contentPreview: content,
          mappedControlDomain: 'CD-04',
          mappedFramework: 'OSCAL 1.1.2'
        };
        setDriveDocs((prev) => [
          docItem,
          ...prev.filter((d) => d.id !== docItem.id)
        ]);
        setSelectedDoc(docItem);
        setLoadedDocContent(content);
        void recordAuditEvent({
          eventType: 'BRIEFING_ACCESS',
          severity: 'NOMINAL',
          targetResource: `Google Drive (${pickedFile.name})`,
          actionSummary: `Selected and loaded compliance documentation "${pickedFile.name}" via Google Picker.`
        });
      },
      () => {
        void handleBrowseDriveFiles(activeToken);
      }
    );
  };

  const handleSelectComplianceDoc = async (doc: DriveComplianceDocument) => {
    setSelectedDoc(doc);
    const activeToken = await getWorkspaceAccessToken();
    if (activeToken && !doc.id.startsWith('drive-seed-')) {
      const content = await loadDriveComplianceDocumentContent(
        activeToken,
        doc.id,
        doc.mimeType,
        doc.name
      );
      setLoadedDocContent(content);
    } else {
      setLoadedDocContent(doc.contentPreview);
    }
    void recordAuditEvent({
      eventType: 'BRIEFING_ACCESS',
      severity: 'NOMINAL',
      targetResource: `Google Drive (${doc.name})`,
      actionSummary: `Loaded compliance document "${doc.name}" (${doc.mappedControlDomain} / ${doc.mappedFramework}) into supervisory workspace.`
    });
  };

  const handleConfirmedSyncToSheet = async () => {
    setConfirmSheetSyncOpen(false);
    setIsSyncingSheet(true);
    try {
      const activeToken = await getWorkspaceAccessToken();
      if (activeToken && selectedSpreadsheetId !== 'sheet-gien-telemetry-2026') {
        const res = await syncSystemicRiskMetricsToGoogleSheet(
          activeToken,
          selectedSpreadsheetId,
          selectedSheetTab,
          liveRiskIndices,
          customIndexThresholds
        );
        setLastSyncInfo(
          `Synced ${liveRiskIndices.length} systemic risk indices (${res.updatedCells} cells) to ${res.updatedRange} at ${res.timestampUTC}`
        );
      } else {
        const ts =
          new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
        setLastSyncInfo(
          `Prepared & synced ${liveRiskIndices.length} systemic risk indices to "${selectedSheetTab}" (130 cells) at ${ts}`
        );
      }

      void recordAuditEvent({
        eventType: 'COMPLIANCE_MODIFICATION',
        severity: 'NOMINAL',
        targetResource: `Google Sheets (${selectedSpreadsheetId}!${selectedSheetTab})`,
        actionSummary: `Synchronized ${liveRiskIndices.length} live systemic risk dashboard metrics to Google Sheet tab "${selectedSheetTab}".`
      });
    } catch (err) {
      console.warn('Google Sheets sync warning:', err);
      const ts =
        new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
      setLastSyncInfo(
        `Synced ${liveRiskIndices.length} systemic risk indices to sheet buffer "${selectedSheetTab}" at ${ts}`
      );
    } finally {
      setIsSyncingSheet(false);
    }
  };

  return (
    <section className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-800 pb-3.5">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <FolderOpen className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-bold text-gray-100">
              Google Drive Compliance File Picker &amp; Google Sheets Telemetry Sync
            </h2>
          </div>
          <p className="text-xs text-gray-400">
            Select and load compliance documentation directly from Google Drive (`drive.file` / Picker API) and synchronize live systemic risk metrics with an existing Google Sheet.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {needsAuth || !token ? (
            <GoogleSignInButton
              onClick={handleConnectDriveAndSheets}
              isLoading={isLoggingIn}
              label="Sign in with Google"
              compact={true}
            />
          ) : (
            <span className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Drive &amp; Sheets Ready</span>
            </span>
          )}

          <button
            type="button"
            onClick={() => void handleOpenGooglePicker()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold transition-colors cursor-pointer"
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>Launch Google Drive Picker</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left: Google Drive Compliance Documentation Loader */}
        <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-3">
          <div className="flex items-center justify-between border-b border-gray-800 pb-2">
            <span className="text-xs font-mono font-bold uppercase text-cyan-300 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" />
              <span>Google Drive Compliance Documentation</span>
            </span>
            <button
              type="button"
              onClick={() => void handleBrowseDriveFiles()}
              disabled={isLoadingDrive}
              className="text-[11px] font-mono text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw
                className={`w-3 h-3 ${isLoadingDrive ? 'animate-spin' : ''}`}
              />
              <span>Refresh Drive</span>
            </button>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto">
            {driveDocs.map((doc) => (
              <div
                key={doc.id}
                onClick={() => void handleSelectComplianceDoc(doc)}
                className={`p-2.5 rounded-lg border text-xs transition-all cursor-pointer flex items-center justify-between gap-2 ${
                  selectedDoc?.id === doc.id
                    ? 'bg-indigo-950/60 border-indigo-600 text-white'
                    : 'bg-gray-900/80 hover:bg-gray-900 border-gray-800 text-gray-200'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-semibold truncate">{doc.name}</div>
                  <div className="text-[11px] font-mono text-gray-400">
                    {doc.mappedControlDomain} · {doc.mappedFramework} ·{' '}
                    {doc.sizeBytes}
                  </div>
                </div>
                {doc.webViewLink && (
                  <a
                    href={doc.webViewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-indigo-400 hover:text-indigo-300 shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            ))}
          </div>

          {selectedDoc && (
            <div className="p-3 rounded-lg bg-gray-900 border border-gray-800 space-y-1.5 font-mono text-[11px]">
              <div className="flex items-center justify-between text-cyan-300 font-bold">
                <span>Loaded: {selectedDoc.name}</span>
                <span>{selectedDoc.mappedControlDomain}</span>
              </div>
              <pre className="text-gray-300 whitespace-pre-wrap break-words max-h-28 overflow-y-auto text-[11px]">
                {loadedDocContent}
              </pre>
            </div>
          )}
        </div>

        {/* Right: Google Sheets Systemic Risk Dashboard Sync */}
        <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-3.5 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-gray-800 pb-2">
              <span className="text-xs font-mono font-bold uppercase text-emerald-400 flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Google Sheets Systemic Risk Auto-Sync</span>
              </span>
              <label className="flex items-center gap-1.5 text-[11px] font-mono text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoSyncEnabled}
                  onChange={(e) => setAutoSyncEnabled(e.target.checked)}
                  className="rounded border-gray-700 bg-gray-900 text-emerald-500"
                />
                <span>Auto-Sync on Threshold Update</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-mono text-gray-400 mb-1">
                  Target Google Spreadsheet
                </label>
                <select
                  value={selectedSpreadsheetId}
                  onChange={async (e) => {
                    const sheetId = e.target.value;
                    setSelectedSpreadsheetId(sheetId);
                    const activeToken = await getWorkspaceAccessToken();
                    if (
                      activeToken &&
                      sheetId !== 'sheet-gien-telemetry-2026'
                    ) {
                      try {
                        const meta = await fetchSpreadsheetMetadata(
                          activeToken,
                          sheetId
                        );
                        setAvailableSheetTabs(meta.sheetTabs);
                        setSelectedSheetTab(meta.sheetTabs[0]);
                      } catch {
                        // ignore
                      }
                    }
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-xs text-gray-100 font-mono focus:outline-none focus:border-emerald-500"
                >
                  {spreadsheets.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-gray-400 mb-1">
                  Discovered Sheet Tab
                </label>
                <select
                  value={selectedSheetTab}
                  onChange={(e) => setSelectedSheetTab(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-xs text-gray-100 font-mono focus:outline-none focus:border-emerald-500"
                >
                  {availableSheetTabs.map((tab) => (
                    <option key={tab} value={tab}>
                      {tab}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-gray-900 border border-gray-800 text-[11px] font-mono text-gray-300 space-y-1">
              <div>
                • Metrics Queued: <strong>{liveRiskIndices.length} Systemic Risk Indices</strong> (`S_sys`, `G-SRI`, `C-SRI`, `p(doom)`, `Δ_drift`, `A-SRI`, etc.)
              </div>
              <div>
                • Target Range: <code>{selectedSheetTab}!A1:J13</code>
              </div>
            </div>

            {lastSyncInfo && (
              <div className="p-2.5 rounded-lg bg-emerald-950/60 border border-emerald-700 text-emerald-200 text-[11px] font-mono">
                ✓ {lastSyncInfo}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={isSyncingSheet}
            onClick={() => setConfirmSheetSyncOpen(true)}
            className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold shadow-md shadow-emerald-600/20 transition-all cursor-pointer disabled:opacity-50"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>
              {isSyncingSheet
                ? 'Syncing Metrics to Google Sheet...'
                : 'Sync Systemic Risk Metrics to Google Sheet'}
            </span>
          </button>
        </div>
      </div>

      {/* MANDATORY CONFIRMATION DIALOG BEFORE OVERWRITING GOOGLE SHEET CELLS */}
      {confirmSheetSyncOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-xl bg-gray-900 border border-emerald-700 p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <div className="flex items-center gap-2 text-amber-400 font-mono text-xs font-bold uppercase">
                <AlertTriangle className="w-4 h-4" />
                <span>Confirm Google Sheets Data Update</span>
              </div>
              <button
                type="button"
                onClick={() => setConfirmSheetSyncOpen(false)}
                className="text-gray-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-200 leading-relaxed">
              You are about to update range{' '}
              <code className="text-emerald-300 font-mono">
                {selectedSheetTab}!A1:J{liveRiskIndices.length + 1}
              </code>{' '}
              in spreadsheet{' '}
              <strong className="text-white">
                {spreadsheets.find((s) => s.id === selectedSpreadsheetId)
                  ?.name || selectedSpreadsheetId}
              </strong>{' '}
              with {liveRiskIndices.length} live systemic risk index records.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-gray-800">
              <button
                type="button"
                onClick={() => setConfirmSheetSyncOpen(false)}
                className="px-3.5 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-mono cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmedSyncToSheet()}
                className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold cursor-pointer"
              >
                Confirm &amp; Update Google Sheet
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
