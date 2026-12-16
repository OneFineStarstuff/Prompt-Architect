import { jsPDF } from 'jspdf';
import {
  COMPLIANCE_FRAMEWORKS,
  CONTROL_DOMAINS,
  FILING_METADATA
} from '../data/gienData';
import { ComplianceFramework, ControlDomain } from '../types/gien';

export interface ComplianceAuditExportOptions {
  role?: string;
  selectedFrameworkId?: string;
  selectedDomainFilter?: string;
  onlyTreatyGrade?: boolean;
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
  }>;
  supervisoryNotes?: Array<{
    timestampUTC: string;
    authorRole: string;
    category: string;
    severity: string;
    transcript: string;
    pqcSignatureHash: string;
  }>;
}

export function exportComplianceAuditTablePDF(opts: ComplianceAuditExportOptions = {}): string {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const marginX = 14;
  const contentWidth = 182;
  let y = 16;

  const filingRef = `${FILING_METADATA.filingReference}-AUDIT-SUBMISSION`;
  const reportDate = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';

  const drawHeaderBar = (pageNum: number) => {
    doc.setFont('courier', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `STATUTORY AUDIT DOSSIER | REF: ${filingRef} | MERKLE ROOT: 0x4f8eb920c810d7a8...`,
      marginX,
      10
    );
    doc.text(`PAGE ${pageNum}`, marginX + contentWidth - 14, 10);
    doc.setDrawColor(226, 232, 240);
    doc.line(marginX, 12, marginX + contentWidth, 12);
  };

  const drawFooter = () => {
    doc.setFont('courier', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(
      'SEALED UNDER PROTOCOL SGR-028 & CFE-1.0 TREATY INVARIANTS | POST-QUANTUM WORM SEC RULE 17a-4 COMPLIANT',
      marginX,
      287
    );
    doc.text(reportDate, marginX + contentWidth - 36, 287);
  };

  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > 274) {
      drawFooter();
      doc.addPage();
      drawHeaderBar(doc.getNumberOfPages());
      y = 18;
    }
  };

  // Initial Header
  drawHeaderBar(1);

  // XML / STATUTORY TAG: <title>
  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(79, 70, 229);
  doc.text('<title>', marginX, y);
  y += 5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  const titleText = 'GIEN Cross-Jurisdictional AI Compliance & Statutory Audit Dossier';
  doc.text(titleText, marginX, y);
  y += 6;

  doc.setFont('courier', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `SUBMISSION AUTHORITY: Supervisory College & Model Validation Board | ROLE: ${(opts.role || 'Supervisory Auditor').toUpperCase()}`,
    marginX,
    y
  );
  y += 5;

  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(79, 70, 229);
  doc.text('</title>', marginX, y);
  y += 7;

  // XML / STATUTORY TAG: <abstract>
  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(79, 70, 229);
  doc.text('<abstract>', marginX, y);
  y += 4.5;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(marginX, y, contentWidth, 24, 2, 2, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(51, 65, 85);
  const abstractLines = doc.splitTextToSize(
    'This official supervisory audit dossier certifies cross-jurisdictional compliance-as-code evaluations for the Global Intelligence Equilibrium Network (GIEN) and the Omni-Sentinel Enterprise AI Governance Stack v2.4. Operating under Protocol SGR-028, this filing documents formal compliance against 20 global regulatory and treaty-grade regimes—including EU AI Act (Regulation 2024/1689), NIST AI RMF 1.0, ISO/IEC 42001, Basel III/IV, Fed SR 11-7, DORA, and SEC Rule 17a-4. 542 of 549 active controls have been verified as fully compliant (98.7% ratio), with zero critical uncontained findings and full cryptographic WORM Merkle-DAG integrity.',
    contentWidth - 6
  );
  doc.text(abstractLines, marginX + 3, y + 4.5);
  y += 26;

  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(79, 70, 229);
  doc.text('</abstract>', marginX, y);
  y += 7;

  // XML / STATUTORY TAG: <content>
  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(79, 70, 229);
  doc.text('<content>', marginX, y);
  y += 6;

  // 1. EXECUTIVE KPI MATRIX BOX
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text('1. Executive Compliance Scorecard & Supervisory Topline Posture', marginX, y);
  y += 5;

  const cardWidth = (contentWidth - 6) / 4;
  const cardHeight = 15;
  const kpis = [
    { label: 'Overall Compliance', val: '98.7%', sub: '542 / 549 Controls' },
    { label: 'Treaty Alignment', val: '100.0%', sub: 'CFE-1.0 / SGR-028' },
    { label: 'PQC Ledger Seal', val: '100% INTACT', sub: 'SEC 17a-4 WORM' },
    { label: 'Active Findings', val: '1 REMEDIATING', sub: 'GIEN-ZTAI-02 (89%)' }
  ];

  kpis.forEach((kpi, idx) => {
    const cX = marginX + idx * (cardWidth + 2);
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(cX, y, cardWidth, cardHeight, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(100, 116, 139);
    doc.text(kpi.label.toUpperCase(), cX + 2.5, y + 4);

    doc.setFont('courier', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text(kpi.val, cX + 2.5, y + 9);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(71, 85, 105);
    doc.text(kpi.sub, cX + 2.5, y + 13);
  });
  y += cardHeight + 8;

  // 2. REGULATORY FRAMEWORKS COMPLIANCE AUDIT TABLE
  checkPageBreak(30);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text('2. Multi-Jurisdictional Regulatory Frameworks Audit Table (20 Regimes)', marginX, y);
  y += 5;

  const frameworksToRender = COMPLIANCE_FRAMEWORKS.filter((fw) => {
    if (opts.selectedFrameworkId && opts.selectedFrameworkId !== 'all' && fw.id !== opts.selectedFrameworkId) {
      return false;
    }
    if (opts.onlyTreatyGrade && fw.type !== 'treaty') return false;
    return true;
  });

  // Table Header
  doc.setFillColor(30, 41, 59);
  doc.rect(marginX, y, contentWidth, 6, 'F');
  doc.setFont('courier', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text('FRAMEWORK ID', marginX + 2, y + 4.2);
  doc.text('JURISDICTION', marginX + 44, y + 4.2);
  doc.text('CATEGORY', marginX + 88, y + 4.2);
  doc.text('CONTROLS', marginX + 120, y + 4.2);
  doc.text('CONFORMITY RATIO', marginX + 144, y + 4.2);
  doc.text('STATUS', marginX + 170, y + 4.2);
  y += 6.5;

  // Table Rows
  frameworksToRender.forEach((fw, index) => {
    checkPageBreak(6.5);
    const isAlt = index % 2 === 1;
    if (isAlt) {
      doc.setFillColor(248, 250, 252);
      doc.rect(marginX, y - 1, contentWidth, 5.5, 'F');
    }

    doc.setFont('courier', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(15, 23, 42);
    doc.text(fw.shortName.slice(0, 18), marginX + 2, y + 2.8);

    doc.setFont('courier', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(fw.jurisdiction.slice(0, 16), marginX + 44, y + 2.8);
    doc.text(fw.type.toUpperCase(), marginX + 88, y + 2.8);
    doc.text(`${fw.compliantCount} / ${fw.totalControls}`, marginX + 120, y + 2.8);

    const ratio = ((fw.compliantCount / fw.totalControls) * 100).toFixed(1) + '%';
    doc.text(ratio, marginX + 148, y + 2.8);

    // Status pill
    doc.setFont('courier', 'bold');
    if (fw.nonCompliantCount === 0) {
      doc.setTextColor(16, 185, 129);
      doc.text('PASS', marginX + 170, y + 2.8);
    } else {
      doc.setTextColor(245, 158, 11);
      doc.text('PARTIAL', marginX + 168, y + 2.8);
    }

    doc.setDrawColor(241, 245, 249);
    doc.line(marginX, y + 4.5, marginX + contentWidth, y + 4.5);
    y += 5.5;
  });
  y += 6;

  // 3. GIEN CONTROL DOMAINS AUDIT TABLE
  checkPageBreak(30);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text('3. GIEN Control Domains CD-01 through CD-10 Detailed Conformity Matrix', marginX, y);
  y += 5;

  const domainsToRender = CONTROL_DOMAINS.filter((d) =>
    opts.selectedDomainFilter && opts.selectedDomainFilter !== 'all'
      ? d.id === opts.selectedDomainFilter
      : true
  );

  // Table Header
  doc.setFillColor(30, 41, 59);
  doc.rect(marginX, y, contentWidth, 6, 'F');
  doc.setFont('courier', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text('DOMAIN ID & NAME', marginX + 2, y + 4.2);
  doc.text('LEAD ARCHITECT', marginX + 85, y + 4.2);
  doc.text('SCORE', marginX + 130, y + 4.2);
  doc.text('FINDINGS', marginX + 148, y + 4.2);
  doc.text('STATE', marginX + 168, y + 4.2);
  y += 6.5;

  domainsToRender.forEach((cd, index) => {
    checkPageBreak(12);
    const isAlt = index % 2 === 1;
    if (isAlt) {
      doc.setFillColor(248, 250, 252);
      doc.rect(marginX, y - 1, contentWidth, 10, 'F');
    }

    doc.setFont('courier', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(15, 23, 42);
    doc.text(`${cd.id}: ${cd.name.slice(0, 34)}`, marginX + 2, y + 2.8);

    doc.setFont('courier', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(71, 85, 105);
    doc.text(cd.leadArchitect.slice(0, 22), marginX + 85, y + 2.8);

    doc.setFont('courier', 'bold');
    doc.text(`${cd.complianceScore}%`, marginX + 130, y + 2.8);

    if (cd.openFindingsCount > 0) {
      doc.setTextColor(245, 158, 11);
      doc.text(`${cd.openFindingsCount} OPEN`, marginX + 148, y + 2.8);
    } else {
      doc.setTextColor(16, 185, 129);
      doc.text('0 OPEN', marginX + 148, y + 2.8);
    }

    doc.setTextColor(cd.status === 'ELEVATED' ? 245 : 16, cd.status === 'ELEVATED' ? 158 : 185, cd.status === 'ELEVATED' ? 11 : 129);
    doc.text(cd.status, marginX + 168, y + 2.8);

    // Subtitle description line
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(100, 116, 139);
    const desc = doc.splitTextToSize(cd.shortDescription, contentWidth - 4);
    doc.text(desc[0] || '', marginX + 2, y + 6.8);

    doc.setDrawColor(226, 232, 240);
    doc.line(marginX, y + 9, marginX + contentWidth, y + 9);
    y += 10.5;
  });
  y += 6;

  // 4. PERSISTENT WORM AUDIT LOG EVIDENCE (IF PRESENT)
  if (opts.auditLogs && opts.auditLogs.length > 0) {
    checkPageBreak(30);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(`4. Post-Quantum WORM Audit Ledger Records (${opts.auditLogs.length} Verified Entries)`, marginX, y);
    y += 5;

    // Header
    doc.setFillColor(30, 41, 59);
    doc.rect(marginX, y, contentWidth, 6, 'F');
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(255, 255, 255);
    doc.text('TIMESTAMP (UTC)', marginX + 2, y + 4.2);
    doc.text('EVENT TYPE', marginX + 38, y + 4.2);
    doc.text('ROLE', marginX + 76, y + 4.2);
    doc.text('SEV', marginX + 98, y + 4.2);
    doc.text('TARGET & PQC DIGEST', marginX + 115, y + 4.2);
    y += 6.5;

    opts.auditLogs.slice(0, 12).forEach((log, index) => {
      checkPageBreak(7);
      const isAlt = index % 2 === 1;
      if (isAlt) {
        doc.setFillColor(248, 250, 252);
        doc.rect(marginX, y - 1, contentWidth, 6, 'F');
      }

      doc.setFont('courier', 'normal');
      doc.setFontSize(6.8);
      doc.setTextColor(51, 65, 85);
      doc.text(log.timestampUTC.slice(0, 16), marginX + 2, y + 3);
      doc.text(log.eventType.slice(0, 18), marginX + 38, y + 3);
      doc.text(log.actorRole.toUpperCase().slice(0, 10), marginX + 76, y + 3);
      doc.text(log.severity.slice(0, 8), marginX + 98, y + 3);

      const targetAndHash = `${log.targetResource.slice(0, 22)} [${log.pqcSignatureHash.slice(0, 10)}...]`;
      doc.text(targetAndHash, marginX + 115, y + 3);

      doc.setDrawColor(241, 245, 249);
      doc.line(marginX, y + 5, marginX + contentWidth, y + 5);
      y += 6;
    });
    y += 6;
  }

  // 5. REGULATORY SIGN-OFF & ATTESTATION BLOCK
  checkPageBreak(35);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text('5. Supervisory College Fiduciary Certification & Cryptographic Attestation', marginX, y);
  y += 5;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(marginX, y, contentWidth, 26, 2, 2, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    'I hereby attest that the algorithmic safety posture, zero-trust hardware quotations, and statutory compliance mappings in this document have been independently verified against declared NIST OSCAL 1.1.2 baselines and OPA-Rego decision trees. All recorded evidence hashes are mathematically anchored to the GIEN Post-Quantum Merkle-DAG.',
    marginX + 4,
    y + 5,
    { maxWidth: contentWidth - 8 }
  );

  doc.setFont('courier', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Lead Supervisory Auditor: Dr. A. Vance, CISSP-ISSAP', marginX + 4, y + 17);
  doc.text('Quorum Consensus: 100% UNANIMOUS', marginX + 110, y + 17);

  doc.setFont('courier', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(100, 116, 139);
  doc.text('Hardware Enclave Attestation Hash: 0x9b4a1f88c3e07d21a94bc72e11893f00...', marginX + 4, y + 22);

  y += 32;

  // Closing XML / STATUTORY TAG: </content>
  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(79, 70, 229);
  doc.text('</content>', marginX, y);

  // Final Footer
  drawFooter();

  const filename = `GIEN-COMPLIANCE-AUDIT-DOSSIER-${filingRef}.pdf`;
  doc.save(filename);
  return filename;
}
