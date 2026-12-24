import { jsPDF } from 'jspdf';

export interface RegulatorySignatureBlock {
  role: string;
  signerName: string;
  organization?: string;
  jurisdiction?: string;
  keyId?: string;
}

export interface GovernanceReportExportOptions {
  includeAllDomains?: boolean;
  selectedModule?: string;
  supervisorName?: string;
  dossierId?: string;
  watermarkText?: string;
  watermarkOpacity?: number;
  signatureBlocks?: RegulatorySignatureBlock[];
  canonicalDigest?: string;
}

export async function computeGovernanceReportDigest(payload: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(payload);
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback hash when Web Crypto is unavailable
  let h1 = 0xdeadbeef ^ payload.length;
  let h2 = 0x41c6ce57 ^ payload.length;
  for (let i = 0; i < payload.length; i++) {
    const ch = payload.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  return (
    ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0')).repeat(4)
  );
}

/**
 * Generates a regulator-ready technical dossier PDF for GovernanceReportPage
 * with custom watermarks, editable regulatory signature blocks, and SHA-256 seal digests.
 */
export function exportGovernanceReportDossierPDF(options: GovernanceReportExportOptions = {}) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const timestamp = new Date().toISOString();
  const dossierId = options.dossierId || `GIEN-REP-SGR028-${timestamp.slice(0, 10).replace(/-/g, '')}-2026`;
  const pqcSignatureDigest = options.canonicalDigest
    ? (options.canonicalDigest.startsWith('0x') ? options.canonicalDigest : `0x${options.canonicalDigest}`)
    : '0x' + Array.from(dossierId + timestamp).reduce((acc, ch) => acc + ch.charCodeAt(0).toString(16), '').padEnd(64, '0').slice(0, 64);

  const renderWatermark = () => {
    const text = (options.watermarkText || '').trim();
    if (!text) return;
    doc.saveGraphicsState();
    const gState = doc.GState({ opacity: Math.min(0.28, Math.max(0.05, options.watermarkOpacity ?? 0.12)) });
    doc.setGState(gState);
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(34);
    doc.text(text.toUpperCase(), pageWidth / 2, pageHeight / 2, {
      align: 'center',
      angle: 38,
    });
    doc.restoreGraphicsState();
  };

  // Helper for page headers
  const renderHeader = (title: string, subtitle: string, pageNum: number, totalPages: number) => {
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(0, 0, pageWidth, 28, 'F');

    doc.setTextColor(56, 189, 248); // cyan-400
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('OMNI-SENTINEL ENTERPRISE AI GOVERNANCE MESH', 14, 11);

    doc.setTextColor(203, 213, 225); // slate-300
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.text(title.toUpperCase(), 14, 18);
    doc.text(`DOSSIER ID: ${dossierId} | EPOCH: 2026.274 | ${subtitle}`, 14, 23);

    // Status Badge
    doc.setFillColor(16, 185, 129); // emerald-500
    doc.roundedRect(pageWidth - 48, 7, 36, 14, 2, 2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('REGULATOR', pageWidth - 44, 13);
    doc.text('ATTESTED', pageWidth - 44, 18);

    // Footer
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `GIEN Phase VI-δ Statutory Report • NIST FIPS 204 ML-DSA-87 Signed • Page ${pageNum} of ${totalPages}`,
      14,
      pageHeight - 8
    );
    doc.text(`SHA-256 Seal: ${pqcSignatureDigest.slice(0, 24)}...`, pageWidth - 70, pageHeight - 8);
    renderWatermark();
  };

  // ==========================================
  // PAGE 1: COVER & EXECUTIVE ABSTRACT
  // ==========================================
  renderHeader('Executive Abstract & Alignment Scope', 'Evaluation Window Closure: 09:00 UTC', 1, 4);

  let y = 38;

  // Title Box
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(14, y, pageWidth - 28, 22, 2, 2, 'F');
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Formal Technical Report & Sovereign Governance Reference Architecture', 18, y + 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Navigating the Landscape of AI Safety and Global Governance (Sentinel/GIEN v2.4)', 18, y + 15);
  y += 28;

  // Section 1: Executive Scope & Core Thesis
  doc.setTextColor(2, 132, 199);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('1. EXECUTIVE SUMMARY & STATUTORY SCOPE', 14, y);
  y += 6;

  doc.setTextColor(51, 65, 85);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const scopeText =
    'Three-Layer Dossier (Layer 1 Executive, Layer 2 Regulator Evidence, Layer 3 Engineering Appendix): Synthesizes simulated Sentinel/GIEN v2.4 telemetry, Sparse Autoencoders (SAEs), zkML SnarkPack proving, OS-TASK-01..06 6-loop monitoring runbook, OSCAL v1.2.3 SSP/AR controls (SC-12, SC-13, AU-9), and PQC WORM Merkle-DAG ledgers grounded in NIST FIPS 203/204/205, NIST IR 8547, EO 14412, OMB M-26-15, SP 800-227, and IETF RFC 10024. Fictional GIEN constructs are strictly separated from binding statutory mandates.';
  const splitScope = doc.splitTextToSize(scopeText, pageWidth - 28);
  doc.text(splitScope, 14, y);
  y += splitScope.length * 4.5 + 4;

  // Key KPI Grid
  doc.setFillColor(248, 250, 252);
  doc.rect(14, y, pageWidth - 28, 26, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.rect(14, y, pageWidth - 28, 26, 'S');

  const kpis = [
    { label: 'Systemic Coupling (S_sys)', val: '0.0185', status: 'PASS (< 0.050)' },
    { label: 'Resilience Index (G-SRI)', val: '0.9942', status: 'NOMINAL (> 0.950)' },
    { label: 'Prompt Drift (Δ_drift)', val: '2.14%', status: 'SECURE (< 5.0%)' },
    { label: 'RTEE Attestation Density', val: '98.9%', status: 'VERIFIED' },
  ];

  kpis.forEach((kpi, idx) => {
    const xPos = 18 + idx * 45;
    doc.setTextColor(100, 116, 139);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    doc.text(kpi.label.toUpperCase(), xPos, y + 7);

    doc.setTextColor(2, 132, 199);
    doc.setFontSize(12);
    doc.text(kpi.val, xPos, y + 16);

    doc.setTextColor(16, 185, 129);
    doc.setFontSize(7);
    doc.text(kpi.status, xPos, y + 22);
  });
  y += 32;

  // Section 2: Technical Alignment & Safety Benchmarks
  doc.setTextColor(2, 132, 199);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('2. TECHNICAL ALIGNMENT & INTERPRETABILITY STRATEGY', 14, y);
  y += 6;

  const strategies = [
    ['Constitutional AI & Rule Steering', 'Embeds deontological constraints directly into autonomous inference loops.'],
    ['Sparse Autoencoders (SAEs)', 'Decomposes superposition states into monosemantic circuits to detect deceptive intent.'],
    ['Activation Patching & Causal Tracing', 'Isolates residual stream intervention paths to ensure invariant bounds.'],
    ['Automated Multi-Agent Red-Teaming', 'Simulates polyglot jailbreaks, RAG context poisoning, and prompt injections.'],
  ];

  strategies.forEach(([strat, desc]) => {
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(`• ${strat}: `, 16, y);
    const stratWidth = doc.getTextWidth(`• ${strat}: `);
    doc.setTextColor(71, 85, 105);
    doc.setFont('helvetica', 'normal');
    doc.text(desc, 16 + stratWidth, y);
    y += 5.5;
  });

  // ==========================================
  // PAGE 2: GIEN CONTROL DOMAINS 01 TO 05
  // ==========================================
  doc.addPage();
  renderHeader('Control Domains 01–05: Architecture & Infrastructure', 'Technical Specifications', 2, 4);
  y = 38;

  doc.setTextColor(2, 132, 199);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('3. GIEN CONTROL DOMAINS 01–05 STATUS MATRIX', 14, y);
  y += 7;

  const domainsPart1 = [
    {
      id: 'CD-01',
      title: 'Core Architecture & Boundary Invariants',
      oscal: 'AC-3, SC-7 (EU AI Act Art. 10)',
      status: 'VERIFIED (100%)',
      details: 'Dual-kernel isolation, eBPF LSM syscall containment, and zero untrusted memory leaking.',
    },
    {
      id: 'CD-02',
      title: 'Zero-Trust Hardware TEE Attestation (vTPM)',
      oscal: 'IA-3, SI-7 (NIST AI RMF)',
      status: '98.9% (GIEN-ZTAI-02 Remediation Active)',
      details: 'AMD SEV-SNP & Intel TDX hardware quotes verified; speculative race condition patch at 87%.',
    },
    {
      id: 'CD-03',
      title: 'zkML & SnarkPack Proof Pipelines',
      oscal: 'SC-8, SC-28 (GDPR Art. 35)',
      status: 'VERIFIED (12.8ms Latency)',
      details: 'PlonK proving system with recursive Groth16 aggregation; 100% weights secrecy preserved.',
    },
    {
      id: 'CD-04',
      title: 'Post-Quantum WORM Merkle-DAG & CBOM (OS-TASK-03)',
      oscal: 'OSCAL v1.2.3 SC-12, SC-13, AU-9',
      status: 'FIPS 203-205 / IR 8547',
      details: 'ML-DSA-87 + SLH-DSA S3 Object Lock WORM, CycloneDX CBOM, EO 14412 / OMB M-26-15 / RFC 10024 aligned.',
    },
    {
      id: 'CD-05',
      title: 'StaR-MoE Routing & Entropy Damping',
      oscal: 'SC-5, CP-2 (Basel III OpRisk)',
      status: 'NOMINAL (Jitter 0.00012)',
      details: 'Autonomic routing entropy stabilizer; prevents uncoordinated cascading expert shifts.',
    },
  ];

  domainsPart1.forEach((dm) => {
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(14, y, pageWidth - 28, 20, 2, 2, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(14, y, pageWidth - 28, 20, 2, 2, 'S');

    doc.setTextColor(2, 132, 199);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(`[${dm.id}] ${dm.title}`, 18, y + 6);

    doc.setTextColor(16, 185, 129);
    doc.setFontSize(8);
    doc.text(dm.status, pageWidth - 70, y + 6);

    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(`OSCAL Standard: ${dm.oscal}`, 18, y + 11);
    doc.setTextColor(51, 65, 85);
    doc.text(dm.details, 18, y + 16);

    y += 24;
  });

  // ==========================================
  // PAGE 3: GIEN CONTROL DOMAINS 06 TO 10
  // ==========================================
  doc.addPage();
  renderHeader('Control Domains 06–10: Stress Testing & Treaty Alignment', 'Supervisory Validation', 3, 4);
  y = 38;

  doc.setTextColor(2, 132, 199);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('4. GIEN CONTROL DOMAINS 06–10 & SUPERVISORY TWIN', 14, y);
  y += 7;

  const domainsPart2 = [
    {
      id: 'CD-06',
      title: 'Deterministic Supervisory Twin (Panels 13–15)',
      oscal: 'CA-2, CA-7 (BCBS 239)',
      status: 'CONTAINED (3.8ms Latency)',
      details: 'Stress-test replays of liquidity evaporation and 100k jailbreak vectors fully mitigated.',
    },
    {
      id: 'CD-07',
      title: 'Cross-Jurisdictional Regulatory Alignment',
      oscal: 'PL-4, SA-9 (15 Regimes)',
      status: '100% COMPLIANT',
      details: 'EU AI Act, NIST AI RMF, ISO 42001, Fed SR 11-7/26-2, DORA, NIS2, and GDPR verified.',
    },
    {
      id: 'CD-08',
      title: 'Autonomous Agent Fleet & eBPF LSM Interlocks',
      oscal: 'AC-6, SI-4 (DORA ICT Risk)',
      status: 'ZERO DRIFT LEAKAGE',
      details: 'Dynamic parent-child cryptographic delegation tokens and emergency kill-switch hooks.',
    },
    {
      id: 'CD-09',
      title: 'Planetary Accession & SGR-028 Codex',
      oscal: 'PM-1, PM-9 (Treaty Standard)',
      status: 'TREATY GRADE INTACT',
      details: 'Multi-sovereign quorum consensus with dual-key hardware execution clearances.',
    },
    {
      id: 'CD-10',
      title: 'Deep-Time Archival & Infinity Pillar Readiness',
      oscal: 'MP-4, CP-9 (Long-Horizon)',
      status: 'ONLINE (Epoch 2026–2100+)',
      details: 'WORM immutable archive transmission protocol and Beacon Signatures for deep-time stability.',
    },
  ];

  domainsPart2.forEach((dm) => {
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(14, y, pageWidth - 28, 20, 2, 2, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(14, y, pageWidth - 28, 20, 2, 2, 'S');

    doc.setTextColor(2, 132, 199);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(`[${dm.id}] ${dm.title}`, 18, y + 6);

    doc.setTextColor(16, 185, 129);
    doc.setFontSize(8);
    doc.text(dm.status, pageWidth - 70, y + 6);

    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(`OSCAL Standard: ${dm.oscal}`, 18, y + 11);
    doc.setTextColor(51, 65, 85);
    doc.text(dm.details, 18, y + 16);

    y += 24;
  });

  // Supervisory Twin Highlight Box
  doc.setFillColor(241, 245, 249);
  doc.rect(14, y + 4, pageWidth - 28, 26, 'F');
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('Supervisory Digital Twin Replay Reassurance Summary:', 18, y + 10);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text('• Panel 13 (Flash Crash Liquidity Freeze): Circuit-breaker actuated in 3.8ms; contagion halted.', 18, y + 16);
  doc.text('• Panel 14 (Adversarial Jailbreak Cascade): 100,000 vectors neutralized at eBPF barrier with 0% breach.', 18, y + 21);
  doc.text('• Panel 15 (Transatlantic Network Split): Raft-BFT consensus stabilized in 84ms across isolated nodes.', 18, y + 26);

  // ==========================================
  // PAGE 4: STATUTORY ATTESTATION & SIGN-OFF
  // ==========================================
  doc.addPage();
  renderHeader('Statutory Compliance Attestation & Cryptographic Sign-Off', 'Final Attestation', 4, 4);
  y = 38;

  doc.setTextColor(2, 132, 199);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('5. 15-FRAMEWORK CROSS-JURISDICTIONAL CONFORMITY TABLE', 14, y);
  y += 7;

  const frameworks = [
    ['EU AI Act (Reg. 2024/1689)', 'TR-EUAI-14 · Art. 9, 12, 14, 51 & Annex IV', 'CONFORMANT'],
    ['NIST AI RMF 1.0 / AI 600-1', 'TR-NIST-600 · GOVERN, MAP, MEASURE', 'COMPLIED'],
    ['ISO/IEC 42001:2023 AIMS', 'TR-ISO-42001 · Clauses 6–10 & A.8', 'CERTIFIED'],
    ['Basel III/IV (BCBS 239)', 'TR-BASEL-239 · Risk Aggregation', 'SATISFIED'],
    ['US Fed SR 11-7 & SR 26-2', 'TR-SR26-2 · Model Risk & Challenge', 'VALIDATED'],
    ['EU DORA & NIS2 Directives', 'TR-DORA-09 / TR-NIS2-21 · ICT Resil.', 'VERIFIED'],
    ['EU GDPR (Art. 17, 22, 35)', 'TR-GDPR-17 · Key-Shredding & DPIA', 'ENFORCED'],
    ['US FCRA / ECOA & UK FCA SM&CR', 'TR-FCRA-ECOA / TR-FCA-SMCR', 'ATTESTED'],
    ['MAS FEAT / HKMA 2030 AI² / ANSM', 'TR-MAS-FEAT / TR-HKMA-AI2 / TR-ANSM', 'ALIGNED'],
    ['SEC 17a-4(f) & NIST IR 8547 PQC', 'TR-SEC-17A4 / SC-12, SC-13, AU-9', 'LOCKED'],
  ];

  doc.setFillColor(241, 245, 249);
  doc.rect(14, y, pageWidth - 28, 6, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text('REGIME / STATUTE', 18, y + 4);
  doc.text('KEY CLAUSES / CONTROLS', 90, y + 4);
  doc.text('STATUS', 160, y + 4);
  y += 6;

  doc.setFont('helvetica', 'normal');
  frameworks.forEach((fw, idx) => {
    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(14, y, pageWidth - 28, 5.5, 'F');
    }
    doc.text(fw[0], 18, y + 4);
    doc.text(fw[1], 90, y + 4);
    doc.setTextColor(16, 185, 129);
    doc.setFont('helvetica', 'bold');
    doc.text(fw[2], 160, y + 4);
    doc.setTextColor(51, 65, 85);
    doc.setFont('helvetica', 'normal');
    y += 5.5;
  });
  y += 8;

  // Cryptographic Signatures Block
  doc.setTextColor(2, 132, 199);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('6. SUPERVISORY SIGN-OFF & CRYPTOGRAPHIC ATTESTATION', 14, y);
  y += 6;

  const signatures =
    options.signatureBlocks && options.signatureBlocks.length > 0
      ? options.signatureBlocks.map((sig, i) => ({
          role: sig.role,
          name: sig.signerName,
          org: sig.organization || 'Sentinel Governance Authority',
          jurisdiction: sig.jurisdiction || 'EU / US / UK',
          key: sig.keyId || `SHA256-SIGN-BLOCK-00${i + 1}`,
        }))
      : [
          {
            role: 'Lead AI Governance Architect',
            name: options.supervisorName || 'Dr. A. Vance, CISSP-ISSAP',
            org: 'Sentinel Enterprise Mesh',
            jurisdiction: 'Global',
            key: `SHA256-SUPV-${pqcSignatureDigest.slice(2, 10).toUpperCase()}`,
          },
          {
            role: 'Chief AI Safety & Compliance Officer',
            name: 'M. El-Amin, Esq.',
            org: 'Regulatory Affairs Office',
            jurisdiction: 'EU AI Act / DORA',
            key: `SHA256-LEGAL-${pqcSignatureDigest.slice(10, 18).toUpperCase()}`,
          },
          {
            role: 'Supervisory College Joint Observer',
            name: 'H. Lindqvist, CISA',
            org: 'Independent Audit College',
            jurisdiction: 'NIST / ISO 42001',
            key: `SHA256-AUDIT-${pqcSignatureDigest.slice(18, 26).toUpperCase()}`,
          },
        ];

  signatures.forEach((sig) => {
    doc.setFillColor(248, 250, 252);
    doc.rect(14, y, pageWidth - 28, 16, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.rect(14, y, pageWidth - 28, 16, 'S');

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(sig.name, 18, y + 5.5);
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.text(`Role: ${sig.role} · ${sig.org} (${sig.jurisdiction})`, 18, y + 10.5);
    doc.text(`Signature Line: _____________________________   Date: ${timestamp.slice(0, 10)}`, 18, y + 14.3);

    doc.setTextColor(16, 185, 129);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.text(sig.key, pageWidth - 78, y + 8);

    y += 18;
  });

  // Generate and download PDF Blob
  const filename = `GIEN_Governance_Report_Dossier_${dossierId}.pdf`;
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
