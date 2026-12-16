import { jsPDF } from 'jspdf';
import {
  FILING_METADATA,
  RISK_INDICES_DATA,
  CONTROL_DOMAINS,
  COMPLIANCE_FRAMEWORKS,
  PQC_ALGORITHM_SUITE,
  CONSTITUTIONAL_INVARIANTS_LIST,
  SUPERVISORY_TRANSMISSION_STEPS
} from '../data/gienData';
import { RiskIndexItem } from '../types/gien';

export interface DossierPDFExportOptions {
  view?: 'dashboard' | 'compliance' | 'full';
  role?: string;
  customTitle?: string;
  customFilingRef?: string;
  liveIndices?: RiskIndexItem[];
  selectedFrameworkId?: string;
  selectedDomainFilter?: string;
  onlyTreatyGrade?: boolean;
  supervisoryNotes?: Array<{
    timestampUTC: string;
    authorRole: string;
    category: string;
    severity: string;
    transcript: string;
    pqcSignatureHash: string;
  }>;
  auditLogs?: Array<{
    id: string;
    timestampUTC: string;
    eventType: string;
    actorRole: string;
    severity: string;
    targetResource: string;
    actionSummary: string;
    pqcSignatureHash: string;
    acknowledged: boolean;
    persistedInFirestore?: boolean;
  }>;
}

export function exportRegulatorDossierPDF(
  optionsOrTitle?: DossierPDFExportOptions | string,
  customFilingRefArg?: string
): string {
  const opts: DossierPDFExportOptions =
    typeof optionsOrTitle === 'string'
      ? { customTitle: optionsOrTitle, customFilingRef: customFilingRefArg, view: 'full' }
      : optionsOrTitle || { view: 'dashboard' };

  const viewMode = opts.view || 'dashboard';
  const indicesToRender = opts.liveIndices || RISK_INDICES_DATA;
  const breachedIndices = indicesToRender.filter(
    (idx) => idx.currentValue >= idx.threshold || idx.status === 'CRITICAL'
  );

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const filingRef =
    opts.customFilingRef ||
    (viewMode === 'compliance'
      ? `${FILING_METADATA.filingReference}-COMPLIANCE-MATRIX`
      : FILING_METADATA.filingReference);

  const title =
    opts.customTitle ||
    (viewMode === 'compliance'
      ? 'GIEN Phase VI-δ Cross-Jurisdictional Compliance-as-Code Matrix & OSCAL 1.1.2 Supervisory Assessment Report'
      : 'GIEN Phase VI-δ Planetary Governance Mesh: Daily Supervisory Brief & Systemic-Risk Telemetry Dossier');

  let y = 18;
  const marginX = 15;
  const contentWidth = 180;

  const drawHeaderBar = () => {
    doc.setFont('courier', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `FILING: ${filingRef} | VIEW: ${viewMode.toUpperCase()} | MERKLE ROOT: 0x4f8eb920c810d7a8...`,
      marginX,
      10
    );
    doc.setDrawColor(203, 213, 225);
    doc.line(marginX, 12, marginX + contentWidth, 12);
  };

  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > 276) {
      doc.addPage();
      y = 18;
      drawHeaderBar();
    }
  };

  // Top Classification Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(marginX, y - 6, contentWidth, 12, 'F');
  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text(
    `REGULATOR SUBMISSION REPORT (${viewMode.toUpperCase()} VIEW) — PROTOCOL SGR-028 / CFE-1.0`,
    marginX + 4,
    y + 1
  );
  y += 12;

  // =========================================================================
  // <title> HEADER BLOCK
  // =========================================================================
  doc.setFillColor(238, 242, 255);
  doc.setDrawColor(199, 210, 254);
  doc.rect(marginX, y - 3.5, 24, 5.5, 'FD');
  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(67, 56, 202);
  doc.text('<title>', marginX + 2, y + 0.5);
  y += 6;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(15, 23, 42);
  const splitTitle = doc.splitTextToSize(title, contentWidth);
  doc.text(splitTitle, marginX, y);
  y += splitTitle.length * 5.5;

  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(67, 56, 202);
  doc.text('</title>', marginX, y);
  y += 6;

  // Filing & Attestation Metadata Block
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.rect(marginX, y, contentWidth, 26, 'FD');
  doc.setFont('courier', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);
  doc.text(`Filing Reference  : ${filingRef}`, marginX + 3, y + 5);
  doc.text(`Evaluation Window : ${FILING_METADATA.evaluationWindow}`, marginX + 3, y + 9.5);
  doc.text(`Active Role View  : ${(opts.role || 'regulator').toUpperCase()}`, marginX + 3, y + 14);
  doc.text(`Merkle State Root : ${FILING_METADATA.merkleRoot}`, marginX + 3, y + 18.5);
  doc.text(`PQC Signature     : ${FILING_METADATA.signatureAlgorithm}`, marginX + 3, y + 23);
  y += 32;

  // =========================================================================
  // <abstract> HEADER BLOCK
  // =========================================================================
  doc.setFillColor(254, 243, 199);
  doc.setDrawColor(253, 230, 138);
  doc.rect(marginX, y - 3.5, 28, 5.5, 'FD');
  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(180, 83, 9);
  doc.text('<abstract>', marginX + 2, y + 0.5);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);

  const abstractText =
    viewMode === 'compliance'
      ? `This regulatory compliance submission report provides the authoritative cross-jurisdictional Compliance-as-Code matrix and NIST OSCAL 1.1.2 System Security Plan (SSP) verification for the GIEN Phase VI-δ planetary governance mesh across 20 statutory and treaty frameworks (including EU AI Act, NIST AI RMF 1.0, ISO/IEC 42001, Basel III/IV, Fed SR 11-7, SR 26-2, DORA, NIS2, GDPR, SEC Rule 17a-4, CFE-1.0, and Protocol SGR-028). Across 549 evaluated technical controls spanning GIEN Control Domains CD-01 through CD-10, 98.7% achieved full machine-readable OPA-Rego compliance, with the single partial finding (GIEN-ZTAI-02 on CD-04) at 89.0% hardware microcode remediation.`
      : `This supervisory briefing report delivers the authoritative 24-hour evaluation for the Global Intelligent Ecosystem Network (GIEN) Phase VI-δ planetary governance mesh and the Omni-Sentinel Enterprise AI Governance Stack through 09:00 UTC. ${
          breachedIndices.length > 0
            ? `ALERT NOTICE: ${breachedIndices.length} systemic risk index threshold breach(es) detected (${breachedIndices
                .map((b) => `${b.symbol}=${b.currentValue}`)
                .join(', ')}); autonomous containment protocols engaged.`
            : 'All 12 macro-prudential systemic risk indices registered nominal containment within statutory safety thresholds (S_sys = 0.0412, G-SRI = 0.0284, C-SRI = 0.0315, p(doom) = 4.12e-7, Δ_drift = 1.84%).'
        } Hardware RTEE attestation density reached 99.989%, WORM Merkle-DAG audit integrity is 100% verified under NIST FIPS 203/204/205 primitives, and all 24 constitutional invariants under CFE-1.0 are formally proved via TLA+.`;

  const splitAbstract = doc.splitTextToSize(abstractText, contentWidth);
  doc.text(splitAbstract, marginX, y);
  y += splitAbstract.length * 4.4 + 1.5;

  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(180, 83, 9);
  doc.text('</abstract>', marginX, y);
  y += 7;

  // =========================================================================
  // <content> HEADER BLOCK
  // =========================================================================
  doc.setFillColor(209, 250, 229);
  doc.setDrawColor(167, 243, 208);
  doc.rect(marginX, y - 3.5, 26, 5.5, 'FD');
  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(4, 120, 87);
  doc.text('<content>', marginX + 2, y + 0.5);
  y += 7;

  if (viewMode === 'compliance') {
    // COMPLIANCE MATRIX VIEW SPECIFIC SECTIONS
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(
      '1. Cross-Jurisdictional Statutory & Treaty Frameworks Summary (20 Regimes)',
      marginX,
      y
    );
    y += 5;

    const frameworksToInclude = COMPLIANCE_FRAMEWORKS.filter((fw) => {
      if (opts.selectedFrameworkId && opts.selectedFrameworkId !== 'all' && fw.id !== opts.selectedFrameworkId) {
        return false;
      }
      if (opts.onlyTreatyGrade && fw.type !== 'treaty') return false;
      return true;
    });

    doc.setFont('courier', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(30, 41, 59);
    frameworksToInclude.forEach((fw) => {
      checkPageBreak(5.5);
      doc.text(
        `${fw.shortName.padEnd(20, ' ')} | ${fw.jurisdiction.padEnd(15, ' ')} | Type: ${fw.type
          .toUpperCase()
          .padEnd(9, ' ')} | Controls: ${String(
          fw.compliantCount + '/' + fw.totalControls
        ).padEnd(7, ' ')} | [COMPLIANT]`,
        marginX,
        y
      );
      y += 4.2;
    });
    y += 4;

    checkPageBreak(16);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(
      '2. GIEN Control Domains CD-01 through CD-10 OSCAL 1.1.2 Assessment Matrix',
      marginX,
      y
    );
    y += 5;

    const domainsToInclude = CONTROL_DOMAINS.filter((d) =>
      opts.selectedDomainFilter && opts.selectedDomainFilter !== 'all'
        ? d.id === opts.selectedDomainFilter
        : true
    );

    doc.setFont('courier', 'normal');
    doc.setFontSize(7.8);
    domainsToInclude.forEach((cd) => {
      checkPageBreak(9);
      doc.setFont('courier', 'bold');
      doc.text(
        `${cd.id} — ${cd.name} [Compliance: ${cd.complianceScore}% | Status: ${cd.status}]`,
        marginX,
        y
      );
      y += 4;
      doc.setFont('courier', 'normal');
      const descLines = doc.splitTextToSize(
        `   Lead: ${cd.leadArchitect} | Controls: ${cd.activeControlsCount} | Open Findings: ${cd.openFindingsCount} | ${cd.shortDescription}`,
        contentWidth
      );
      doc.text(descLines, marginX, y);
      y += descLines.length * 3.8 + 1.5;
    });
    y += 3;

    checkPageBreak(22);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text('3. OPA-Rego Policy-as-Code & Active Remediation Plan (CD-04)', marginX, y);
    y += 5;
    doc.setFont('courier', 'normal');
    doc.setFontSize(7.8);
    const regoText = [
      'package gien.compliance.sgr028',
      'default allow_autonomous_execution = false',
      'allow_autonomous_execution { input.rtee_attestation_density >= 0.999; input.pqc_signature == "ML-DSA-65" }',
      'Remediation Finding GIEN-ZTAI-02: 89.0% hardware microcode rollout complete (16,856 / 18,940 sockets). Est. closure: 2026-10-03.'
    ];
    regoText.forEach((line) => {
      checkPageBreak(5);
      doc.text(line, marginX, y);
      y += 4.2;
    });
    y += 4;

    if (opts.auditLogs && opts.auditLogs.length > 0) {
      checkPageBreak(20);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text(
        `4. Persistent Firestore WORM Supervisory Audit Log (${opts.auditLogs.length} Records)`,
        marginX,
        y
      );
      y += 5;

      doc.setFont('courier', 'normal');
      doc.setFontSize(7.4);
      opts.auditLogs.slice(0, 15).forEach((entry, idx) => {
        checkPageBreak(13);
        doc.setFont('courier', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text(
          `[${idx + 1}] ${entry.timestampUTC} | ${entry.eventType} | Role: ${entry.actorRole.toUpperCase()} | Sev: ${entry.severity} | [${
            entry.acknowledged ? 'SEALED' : 'PENDING'
          }]`,
          marginX,
          y
        );
        y += 3.8;
        doc.setFont('courier', 'normal');
        doc.setTextColor(51, 65, 85);
        const detailLines = doc.splitTextToSize(
          `Target: ${entry.targetResource} — ${entry.actionSummary} (PQC Seal: ${entry.pqcSignatureHash.slice(
            0,
            22
          )}...)`,
          contentWidth
        );
        doc.text(detailLines, marginX, y);
        y += detailLines.length * 3.6 + 2;
      });
      y += 3;
    }

    if (opts.supervisoryNotes && opts.supervisoryNotes.length > 0) {
      checkPageBreak(18);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text(
        '5. Dictated Supervisory Observations & Verbal Engineering Summaries',
        marginX,
        y
      );
      y += 5;

      doc.setFont('courier', 'normal');
      doc.setFontSize(7.5);
      opts.supervisoryNotes.slice(0, 8).forEach((note, idx) => {
        checkPageBreak(12);
        doc.setFont('courier', 'bold');
        doc.text(
          `[${idx + 1}] ${note.category} (${note.severity}) — Role: ${note.authorRole.toUpperCase()} — ${note.timestampUTC}`,
          marginX,
          y
        );
        y += 3.8;
        doc.setFont('courier', 'normal');
        const noteLines = doc.splitTextToSize(note.transcript, contentWidth);
        doc.text(noteLines, marginX, y);
        y += noteLines.length * 3.6 + 2;
      });
      y += 2;
    }
  } else {
    // DASHBOARD / FULL BRIEFING VIEW SECTIONS
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text('1. Executive Topline Posture & Supervisory College Transmission (SGR-028)', marginX, y);
    y += 5;

    doc.setFont('courier', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(30, 41, 59);
    SUPERVISORY_TRANSMISSION_STEPS.forEach((step) => {
      checkPageBreak(5);
      doc.text(
        `${step.timeUTC.padEnd(10, ' ')} | ${step.title.padEnd(58, ' ')} | [${step.status}]`,
        marginX,
        y
      );
      y += 4.2;
    });
    y += 4;

    // Section 2: Systemic Risk Indices
    checkPageBreak(16);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(
      '2. Quantitative Systemic-Risk Indices & Safety Threshold Telemetry (24h Window)',
      marginX,
      y
    );
    y += 5;

    doc.setFont('courier', 'normal');
    doc.setFontSize(7.8);
    indicesToRender.forEach((idx) => {
      checkPageBreak(5.5);
      const valStr =
        idx.currentValue < 0.0001
          ? idx.currentValue.toExponential(3)
          : String(idx.currentValue);
      const isBreached = idx.currentValue >= idx.threshold || idx.status === 'CRITICAL';
      if (isBreached) {
        doc.setTextColor(185, 28, 28);
      } else {
        doc.setTextColor(30, 41, 59);
      }
      doc.text(
        `${idx.symbol.padEnd(14, ' ')} | Live: ${valStr.padEnd(10, ' ')} | Peak: ${String(
          idx.peak24h
        ).padEnd(10, ' ')} | Ceiling: ${String(idx.threshold).padEnd(10, ' ')} | [${idx.status}]`,
        marginX,
        y
      );
      y += 4.3;
    });
    doc.setTextColor(30, 41, 59);
    y += 4;

    // Section 3: GIEN Control Domains 01-10
    checkPageBreak(15);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text('3. GIEN Control Domains 01–10 Compliance & Vulnerability Status', marginX, y);
    y += 5;

    doc.setFont('courier', 'normal');
    doc.setFontSize(7.8);
    CONTROL_DOMAINS.forEach((cd) => {
      checkPageBreak(5.5);
      doc.text(
        `${cd.id} | ${cd.name.padEnd(42, ' ')} | Score: ${String(
          cd.complianceScore + '%'
        ).padEnd(6, ' ')} | Controls: ${String(cd.activeControlsCount).padEnd(3, ' ')} | [${
          cd.status
        }]`,
        marginX,
        y
      );
      y += 4.2;
    });
    y += 4;

    // Section 4: Dictated Supervisory Observations (if provided)
    if (opts.supervisoryNotes && opts.supervisoryNotes.length > 0) {
      checkPageBreak(18);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text('4. Anchored Supervisory Observations & Governance Directives', marginX, y);
      y += 5;

      doc.setFont('courier', 'normal');
      doc.setFontSize(7.5);
      opts.supervisoryNotes.slice(0, 5).forEach((note, idx) => {
        checkPageBreak(12);
        doc.setFont('courier', 'bold');
        doc.text(
          `[${idx + 1}] ${note.category} (${note.severity}) — Role: ${note.authorRole.toUpperCase()} — ${note.timestampUTC}`,
          marginX,
          y
        );
        y += 3.8;
        doc.setFont('courier', 'normal');
        const noteLines = doc.splitTextToSize(note.transcript, contentWidth);
        doc.text(noteLines, marginX, y);
        y += noteLines.length * 3.6 + 2;
      });
      y += 2;
    }

    // Section 5: PQC & Constitutional Invariants
    checkPageBreak(20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text('5. Post-Quantum Cryptographic Suite & TLA+ Verified Invariants', marginX, y);
    y += 5;

    doc.setFont('courier', 'normal');
    doc.setFontSize(7.8);
    PQC_ALGORITHM_SUITE.forEach((pqc) => {
      checkPageBreak(5);
      doc.text(
        `${pqc.algorithm.padEnd(30, ' ')} | ${pqc.standard.padEnd(24, ' ')} | Key: ${pqc.keySize.padEnd(
          16,
          ' '
        )} | [${pqc.status}]`,
        marginX,
        y
      );
      y += 4.2;
    });
    y += 3;

    CONSTITUTIONAL_INVARIANTS_LIST.slice(0, 6).forEach((inv) => {
      checkPageBreak(5);
      doc.text(
        `${inv.id}: ${inv.name.padEnd(42, ' ')} | TLA+: ${inv.tlaProofStatus.padEnd(
          8,
          ' '
        )} | [${inv.verificationStatus}]`,
        marginX,
        y
      );
      y += 4.2;
    });
    y += 4;

    // Section 6: Cross-Jurisdictional Compliance Matrix Summary (20 Frameworks)
    checkPageBreak(18);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(
      '6. Cross-Jurisdictional Statutory & Treaty Compliance Matrix (20 Regimes)',
      marginX,
      y
    );
    y += 5;

    doc.setFont('courier', 'normal');
    doc.setFontSize(7.5);
    COMPLIANCE_FRAMEWORKS.forEach((fw) => {
      checkPageBreak(5);
      doc.text(
        `${fw.shortName.padEnd(20, ' ')} | ${fw.jurisdiction.padEnd(15, ' ')} | Controls: ${String(
          fw.compliantCount + '/' + fw.totalControls
        ).padEnd(7, ' ')} | [COMPLIANT]`,
        marginX,
        y
      );
      y += 4.0;
    });
    y += 4;

    // Section 7: Persistent Firestore WORM Supervisory Audit Log
    if (opts.auditLogs && opts.auditLogs.length > 0) {
      checkPageBreak(20);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text(
        `7. Persistent Firestore WORM Supervisory Audit Log (${opts.auditLogs.length} Records)`,
        marginX,
        y
      );
      y += 5;

      doc.setFont('courier', 'normal');
      doc.setFontSize(7.4);
      opts.auditLogs.slice(0, 12).forEach((entry, idx) => {
        checkPageBreak(13);
        doc.setFont('courier', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text(
          `[${idx + 1}] ${entry.timestampUTC} | ${entry.eventType} | Role: ${entry.actorRole.toUpperCase()} | Sev: ${entry.severity} | [${
            entry.acknowledged ? 'SEALED' : 'PENDING'
          }]`,
          marginX,
          y
        );
        y += 3.8;
        doc.setFont('courier', 'normal');
        doc.setTextColor(51, 65, 85);
        const detailLines = doc.splitTextToSize(
          `Target: ${entry.targetResource} — ${entry.actionSummary} (PQC Seal: ${entry.pqcSignatureHash.slice(
            0,
            22
          )}...)`,
          contentWidth
        );
        doc.text(detailLines, marginX, y);
        y += detailLines.length * 3.6 + 2;
      });
      y += 3;
    }
  }

  // =========================================================================
  // </content> CLOSING TAG & CRYPTOGRAPHIC ATTESTATION BLOCK
  // =========================================================================
  checkPageBreak(34);
  doc.setFillColor(209, 250, 229);
  doc.setDrawColor(167, 243, 208);
  doc.rect(marginX, y - 3.5, 28, 5.5, 'FD');
  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(4, 120, 87);
  doc.text('</content>', marginX + 2, y + 0.5);
  y += 6;

  doc.setDrawColor(15, 23, 42);
  doc.setFillColor(241, 245, 249);
  doc.rect(marginX, y, contentWidth, 24, 'FD');
  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text('CRYPTOGRAPHIC ATTESTATION & SUPERVISORY RATIFICATION SIGNATURES:', marginX + 3, y + 5);
  doc.setFont('courier', 'normal');
  doc.text(`1. ${FILING_METADATA.leadArchitect}`, marginX + 3, y + 10);
  doc.text(`2. ${FILING_METADATA.complianceOfficer}`, marginX + 3, y + 15);
  doc.text(`3. ${FILING_METADATA.supervisoryDelegate}`, marginX + 3, y + 20);

  const filename = `${filingRef}-REPORT.pdf`;
  const pdfBlob = doc.output('blob');
  const blobUrl = URL.createObjectURL(pdfBlob);
  const anchor = document.createElement('a');
  anchor.href = blobUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
  return filename;
}

export function exportCurrentViewDossierPdfBlob(params: {
  routePath: string;
  pageTitle: string;
  role?: string;
  liveIndices?: RiskIndexItem[];
  supervisoryNotes?: DossierPDFExportOptions['supervisoryNotes'];
  auditLogs?: DossierPDFExportOptions['auditLogs'];
}): string {
  const slug =
    params.routePath
      .replace(/^\//, '')
      .replace(/[^a-z0-9-]+/gi, '-')
      .toUpperCase() || 'BRIEF';

  return exportRegulatorDossierPDF({
    view: params.routePath === '/compliance' ? 'compliance' : 'dashboard',
    role: params.role || 'regulator',
    customTitle: `GIEN / Sentinel v2.4 Dossier — ${params.pageTitle} [FICTIONAL / SIMULATED TELEMETRY]`,
    customFilingRef: `${FILING_METADATA.filingReference}-${slug}`,
    liveIndices: params.liveIndices,
    supervisoryNotes: params.supervisoryNotes,
    auditLogs: params.auditLogs,
  });
}
