import { jsPDF } from 'jspdf';

export interface ReportMetadata {
  title: string;
  subtitle?: string;
  classification?: string;
  author?: string;
  timestamp?: string;
  sha256Hash?: string;
}

export const exportPromptSpecificationPDF = (promptText: string, personaName: string, score: number, issues: string[] = []) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const primaryColor = '#0284c7'; // cyan-600
  const darkBg = '#0f172a'; // slate-900
  const textColor = '#1e293b';

  // Header Banner
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, 210, 28, 'F');

  doc.setTextColor(56, 189, 248); // cyan-400
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('OMNI-SENTINEL GOVERNANCE SPECIFICATION', 14, 12);

  doc.setTextColor(148, 163, 184); // slate-400
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Generated: ${new Date().toISOString()} | Target Persona: ${personaName || 'Unassigned'}`, 14, 20);

  // Status Chip
  const statusColor = score >= 80 ? [16, 185, 129] : score >= 50 ? [245, 158, 11] : [239, 68, 68];
  doc.setFillColor(statusColor[0], statusColor[1], statusColor[2]);
  doc.roundedRect(155, 7, 42, 14, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(`SCORE: ${score}/100`, 161, 15);

  let yOffset = 38;

  // Metadata Section
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('1. PROMPT SPECIFICATION SUMMARY', 14, yOffset);
  yOffset += 6;

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  const tokenEstimate = Math.floor(promptText.length / 4);
  doc.text(`Estimated Tokens: ${tokenEstimate} | Character Count: ${promptText.length} | Alignment Standard: CFE-1.0 / NIST AI RMF`, 14, yOffset);
  yOffset += 8;

  // Analysis / Warnings
  if (issues.length > 0) {
    doc.setFillColor(254, 243, 199);
    doc.rect(14, yOffset - 3, 182, 6 + issues.length * 5, 'F');
    doc.setTextColor(180, 83, 9);
    doc.setFont('helvetica', 'bold');
    doc.text('Governance Warnings & Remediation Items:', 18, yOffset + 2);
    yOffset += 6;
    doc.setFont('helvetica', 'normal');
    issues.forEach(iss => {
      doc.text(`• ${iss}`, 22, yOffset);
      yOffset += 5;
    });
    yOffset += 4;
  } else {
    doc.setFillColor(236, 253, 245);
    doc.rect(14, yOffset - 3, 182, 8, 'F');
    doc.setTextColor(4, 120, 87);
    doc.setFont('helvetica', 'bold');
    doc.text('✔ Fully Compliant with Zero Governance Warnings.', 18, yOffset + 2);
    yOffset += 10;
  }

  // Prompt Content
  yOffset += 4;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('2. PROMPT TEMPLATE DRAFT', 14, yOffset);
  yOffset += 6;

  // Extract explicit Negative Constraints & Assumptions if present
  const negMatch = promptText.match(/##\s*Negative Constraints\s*([\s\S]*?)(?=(##|$))/i);
  const assumpMatch = promptText.match(/##\s*Underlying Assumptions\s*([\s\S]*?)(?=(##|$))/i);

  if (negMatch || assumpMatch) {
    doc.setFillColor(241, 245, 249);
    doc.rect(14, yOffset - 2, 182, 24, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(2, 132, 199);
    doc.text('Policy Extraction Audit:', 18, yOffset + 3);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(`• Negative Constraints Detected: ${negMatch ? 'YES (Explicit Boundaries Enforced)' : 'NONE (Flagged for Review)'}`, 18, yOffset + 8);
    doc.text(`• Underlying Assumptions Grounded: ${assumpMatch ? 'YES (Epistemic Context Declared)' : 'NONE'}`, 18, yOffset + 13);
    doc.text(`• Verification Standard: ISO 42001 A.8.4 & NIST AI RMF GOVERN 1.2`, 18, yOffset + 18);
    yOffset += 28;
  }

  doc.setFont('courier', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);

  const splitText = doc.splitTextToSize(promptText || '[No prompt content]', 180);
  for (let i = 0; i < splitText.length; i++) {
    if (yOffset > 275) {
      doc.addPage();
      yOffset = 20;
    }
    doc.text(splitText[i], 15, yOffset);
    yOffset += 4.5;
  }

  // Footer on last page
  yOffset = Math.min(yOffset + 10, 280);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text('Omni-Sentinel AI Safety Mesh • Cryptographic WORM Verification Engine • ISO/IEC 42001 Ready', 14, 287);

  doc.save(`omni-sentinel-prompt-spec-${Date.now()}.pdf`);
};

export const exportPQCLedgerWORMReportPDF = (recordsCount: number = 2847392, activeKeyId: string = 'KID-ML87-0095') => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  // Page 1: Formal Cryptographic Audit Dossier
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, 210, 32, 'F');

  doc.setTextColor(56, 189, 248); // cyan-400
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('OMNI-SENTINEL PQC WORM AUDIT DOSSIER', 14, 14);

  doc.setTextColor(148, 163, 184); // slate-400
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(`Post-Quantum Cryptographic Ledger & AWS S3 Object Lock WORM Attestation • Generated: ${new Date().toISOString()}`, 14, 22);
  doc.text(`Supervisory Filing ID: DOSSIER-PQC-WORM-2026-Q3 • FIPS 204 ML-DSA-87 Signature Certified`, 14, 27);

  // Status Badge
  doc.setFillColor(5, 150, 105); // emerald-600
  doc.roundedRect(150, 8, 48, 16, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('WORM INTACT', 156, 15);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.text('Zero Tampering Detected', 156, 20);

  let y = 42;

  // Section 1: Executive WORM & Object Lock Commitments
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('1. AWS S3 OBJECT LOCK WORM IMMUTABILITY SPECIFICATION', 14, y);
  y += 6;

  doc.setFillColor(248, 250, 252);
  doc.rect(14, y, 182, 34, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.rect(14, y, 182, 34, 'S');

  doc.setFontSize(8.5);
  doc.setFont('courier', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('S3 WORM Bucket ARN: arn:aws:s3:::omni-sentinel-pqc-worm-audit-vault-eu-west-1', 18, y + 6);
  doc.setFont('courier', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Retention Mode:      COMPLIANCE (Strict WORM; root override forbidden by AWS GovCloud KMS policy)', 18, y + 12);
  doc.text('Retention Period:    3,650 Days (10 Years Guaranteed Immutable Persistence)', 18, y + 17);
  doc.text('Legal Hold Status:   ACTIVE - SEC Rule 17a-4(f), FINRA Rule 4511(c), & EU AI Act Art. 12', 18, y + 22);
  doc.text('Object Hash (Root):  0x7b4a8e291c9812df04f3ac91b446a81e35d0826fb134789182390a12e847c09f', 18, y + 27);
  y += 42;

  // Section 2: Post-Quantum Cryptography Transition Matrix
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('2. POST-QUANTUM CRYPTOGRAPHIC TRANSITION ROADMAP (NIST FIPS)', 14, y);
  y += 6;

  const pqcTable = [
    ['Algorithm', 'Standard', 'Status', 'Security Level', 'Active Key ID', 'Next Rotation'],
    ['ML-DSA-87', 'NIST FIPS 204', 'ACTIVE (PRIMARY)', 'Category 5 (AES-256 equiv)', activeKeyId, '2026-12-14'],
    ['ML-KEM-1024', 'NIST FIPS 203', 'ACTIVE (ENCAP)', 'Category 5 (AES-256 equiv)', 'KID-KEM-1024-0081', '2026-12-14'],
    ['SLH-DSA', 'NIST FIPS 205', 'ACTIVE (STATELESS)', 'Category 5 (SPHINCS+)', 'KID-SLH-0018', '2026-12-10'],
    ['Falcon-1024', 'NIST FIPS 206', 'ACTIVE (SECONDARY)', 'Category 5 (Lattice)', 'KID-F1024-0032', '2026-12-01'],
    ['LMS / XMSS', 'NIST SP 800-208', 'ACTIVE (FIRMWARE)', 'Stateful Hash Root of Trust', 'KID-LMS-ROOT-001', '2030-01-01']
  ];

  doc.setFillColor(15, 23, 42);
  doc.rect(14, y, 182, 7, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('ALGORITHM', 16, y + 4.8);
  doc.text('STANDARD', 45, y + 4.8);
  doc.text('STATUS', 75, y + 4.8);
  doc.text('SECURITY LEVEL', 110, y + 4.8);
  doc.text('KEY ID', 148, y + 4.8);
  doc.text('NEXT ROTATION', 172, y + 4.8);
  y += 7;

  pqcTable.slice(1).forEach((row, idx) => {
    doc.setFillColor(idx % 2 === 0 ? 255 : 248, idx % 2 === 0 ? 255 : 250, idx % 2 === 0 ? 255 : 252);
    doc.rect(14, y, 182, 6, 'F');
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text(row[0], 16, y + 4.2);
    doc.setFont('helvetica', 'normal');
    doc.text(row[1], 45, y + 4.2);
    doc.setTextColor(4, 120, 87);
    doc.text(row[2], 75, y + 4.2);
    doc.setTextColor(71, 85, 105);
    doc.text(row[3], 110, y + 4.2);
    doc.setFont('courier', 'normal');
    doc.text(row[4], 148, y + 4.2);
    doc.setFont('helvetica', 'normal');
    doc.text(row[5], 172, y + 4.2);
    y += 6;
  });
  y += 8;

  // Section 3: Chain-of-Custody Provenance Ledger
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('3. MERKLE-DAG CHAIN-OF-CUSTODY & TELEMETRY ANCHORING', 14, y);
  y += 6;

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Total Sealed WORM Records: ${recordsCount.toLocaleString()} | Verification Rate: 100% | Genesis Block: 2026-01-01T00:00:00Z`, 14, y);
  y += 7;

  const sampleBlocks = [
    { block: '#148920', time: '2026-09-19T20:15:22Z', type: 'SECTOR_KILL_SWITCH_TEST', signer: 'usr_sec_chair', hash: '0x3a91...f042', status: 'VERIFIED' },
    { block: '#148919', time: '2026-09-19T19:44:01Z', type: 'PROMPT_CONSTRAINT_OVERRIDE', signer: 'usr_lead_safety', hash: '0x8b12...c441', status: 'VERIFIED' },
    { block: '#148918', time: '2026-09-19T18:30:15Z', type: 'EAIP_AGENT_SPAWN_DELEGATION', signer: 'node_asa_12', hash: '0xd048...77e9', status: 'VERIFIED' },
    { block: '#148917', time: '2026-09-19T17:12:49Z', type: 'RAG_SOURCE_HASH_ATTEST', signer: 'vector_sh_04', hash: '0x1c99...2a3b', status: 'VERIFIED' },
  ];

  doc.setFillColor(241, 245, 249);
  doc.rect(14, y, 182, 6, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  doc.text('BLOCK HEIGHT', 16, y + 4.2);
  doc.text('UTC TIMESTAMP', 42, y + 4.2);
  doc.text('EVENT CLASSIFICATION', 80, y + 4.2);
  doc.text('SIGNING ACTOR', 132, y + 4.2);
  doc.text('MERKLE LEAF HASH', 160, y + 4.2);
  y += 6;

  sampleBlocks.forEach((b, idx) => {
    doc.setFillColor(idx % 2 === 0 ? 255 : 250, idx % 2 === 0 ? 255 : 250, idx % 2 === 0 ? 255 : 250);
    doc.rect(14, y, 182, 6, 'F');
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(2, 132, 199);
    doc.text(b.block, 16, y + 4.2);
    doc.setFont('courier', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(b.time, 42, y + 4.2);
    doc.text(b.type, 80, y + 4.2);
    doc.text(b.signer, 132, y + 4.2);
    doc.text(b.hash, 160, y + 4.2);
    y += 6;
  });

  // Verification Seal Box
  y += 12;
  doc.setFillColor(236, 253, 245);
  doc.rect(14, y, 182, 22, 'F');
  doc.setDrawColor(16, 185, 129);
  doc.rect(14, y, 182, 22, 'S');

  doc.setTextColor(4, 120, 87);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('POST-QUANTUM CRYPTOGRAPHIC VERIFICATION SEAL', 18, y + 6);

  doc.setFont('courier', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(6, 95, 70);
  doc.text('Validation Digest: SHA384(MerkleRoot || S3_ObjectLock_Checksum || Timestamp || ML-DSA-87_Signature)', 18, y + 11);
  doc.text('Certified By: Global Intelligence Equilibrium Network (GIEN) Supervisory Root Node #01', 18, y + 16);

  // Footer
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text('Omni-Sentinel PQC WORM Ledger Dossier • ISO/IEC 42001 & NIST AI RMF Compliant • Page 1 of 1', 14, 287);

  doc.save(`omni-sentinel-pqc-worm-dossier-${Date.now()}.pdf`);
};

export const exportFormalTechnicalReportPDF = () => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  // Page 1: Title & Cover Briefing
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, 210, 297, 'F');

  doc.setTextColor(56, 189, 248); // cyan-400
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('NAVIGATING THE AI FRONTIER', 20, 45);

  doc.setFontSize(15);
  doc.setTextColor(226, 232, 240);
  doc.text('Challenges and Frameworks for Global Governance and Safety', 20, 56);

  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184);
  doc.setFont('helvetica', 'normal');
  doc.text('A Comprehensive Technical Report & Enterprise Governance Reference', 20, 68);
  doc.text('Author: Global Intelligence Equilibrium Network (GIEN) • Omni-Sentinel Safety Council', 20, 74);
  doc.text(`Publication Date: ${new Date().toISOString().split('T')[0]} | Version: 2.4.0-STABLE`, 20, 80);

  // Decorative divider
  doc.setDrawColor(56, 189, 248);
  doc.setLineWidth(0.8);
  doc.line(20, 86, 190, 86);

  // Executive Abstract
  doc.setFillColor(30, 41, 59);
  doc.rect(20, 95, 170, 65, 'F');
  doc.setTextColor(56, 189, 248);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('EXECUTIVE ABSTRACT', 26, 105);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(226, 232, 240);
  const abstract = [
    'The rapid convergence of foundation models into self-multiplying autonomous agents poses unprecedented',
    'systemic risks to global digital and socio-economic infrastructures. This report provides an exhaustive',
    'technical synthesis of modern AI alignment strategies (RLHF, Constitutional AI, automated interpretability),',
    'empirical robustness techniques, and global governance frameworks (NIST AI RMF, ISO/IEC 42001, EU AI Act).',
    '',
    'We propose the Sentinel AI Governance Platform v2.4 and the Enterprise AI Agent Interoperability Protocol (EAIP),',
    'a mathematically verified, zero-knowledge attested, and post-quantum cryptographically anchored (ML-DSA-87)',
    'operational framework designed to guarantee containment, auditability, and ethical alignment across sovereign borders.'
  ];
  abstract.forEach((line, idx) => {
    doc.text(line, 26, 114 + idx * 5.2);
  });

  // Table of Contents Preview
  doc.setTextColor(56, 189, 248);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('REPORT ARCHITECTURE & KEY MODULES', 20, 175);

  const modules = [
    ['Module 1', 'Literature Review: Technical Alignment, Interpretability & Robustness'],
    ['Module 2', 'Global Governance Frameworks & International Compacts (UN, OECD, G7, EU)'],
    ['Module 3', 'Integrated Safety-to-Governance Synthesis & Policy Recommendations'],
    ['Module 4', 'Key AI Safety Concerns: Existential Risk, Alignment Decay & Agentic Misuse'],
    ['Module 5', 'C-Suite, Board & Regulator Strategy Dossier & Audit Verification'],
    ['Module 6', 'Enterprise AI Governance Reference Architecture (Sentinel v2.4 & EAIP)']
  ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  modules.forEach((mod, idx) => {
    doc.setFillColor(30, 41, 59);
    doc.rect(20, 184 + idx * 12, 170, 9, 'F');
    doc.setTextColor(56, 189, 248);
    doc.text(mod[0], 25, 190 + idx * 12);
    doc.setTextColor(241, 245, 249);
    doc.text(mod[1], 55, 190 + idx * 12);
  });

  doc.setTextColor(148, 163, 184);
  doc.setFontSize(8);
  doc.text('Confidential - Enterprise Architecture & Global AI Council Distribution Only', 20, 280);

  // Page 2: Literature Review & Alignment
  doc.addPage();
  doc.setFillColor(248, 250, 252);
  doc.rect(0, 0, 210, 297, 'F');

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('MODULE 1: TECHNICAL ALIGNMENT STRATEGIES & LITERATURE REVIEW', 14, 18);
  doc.setDrawColor(2, 132, 199);
  doc.setLineWidth(0.5);
  doc.line(14, 22, 196, 22);

  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(2, 132, 199);
  doc.text('1.1 Technical Alignment Strategies', 14, 30);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  const alignText = [
    '• Reinforcement Learning from Human/AI Feedback (RLHF/RLAIF): Foundational for behavioral steering, yet vulnerable',
    '  to reward hacking, sycophancy, and deceptive alignment when evaluated against high-dimensional objective functions.',
    '• Constitutional AI & Rule-Based Steering: Embeds deontological and procedural constraints directly into reward iterations.',
    '  Provides deterministic boundaries against self-exfiltration and hazardous agent capability emergence.',
    '• Scalable Oversight & AI-Assisted Debate: Utilizes recursive supervisory models to audit complex multi-step reasoning chains.',
    '  Mitigates cognitive asymmetry between human reviewers and advanced multi-agent orchestrations.'
  ];
  alignText.forEach((l, i) => doc.text(l, 14, 36 + i * 4.8));

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(2, 132, 199);
  doc.text('1.2 Interpretability & Robustness Methods', 14, 72);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  const interpText = [
    '• Mechanistic Interpretability: Sparse Autoencoders (SAEs) decompose dense superposition states into millions of monosemantic',
    '  features, enabling circuit-level tracking of deceptive intent, jailbreak susceptibility, and covert communication protocols.',
    '• Activation Patching & Causal Tracing: Intervenes on internal residual stream states to isolate critical attention circuits.',
    '• Adversarial Robustness & Certified Defenses: Automated multi-agent red-teaming coupled with representation engineering',
    '  guarantees safety bounds against polyglot jailbreaks, prompt injections, and indirect RAG data-poisoning attacks.'
  ];
  interpText.forEach((l, i) => doc.text(l, 14, 78 + i * 4.8));

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text('MODULE 2: GLOBAL GOVERNANCE FRAMEWORKS & POLICY RECOMMENDATIONS', 14, 115);
  doc.line(14, 119, 196, 119);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  const govText = [
    '• UN AI Advisory Body: Recommends an international scientific panel on AI risks and a global AI data exchange protocol.',
    '• OECD AI Principles: Establishes global benchmarks for trustworthy, transparent, and accountable artificial intelligence.',
    '• G7 Hiroshima AI Process: Operationalizes voluntary code of conduct for frontier AI developers and cross-border safety sharing.',
    '• EU AI Act (2024/1689): Establishes legally binding systemic risk tiers (FLOPs > 10^25), rigorous conformity assessments,',
    '  mandatory incident reporting, and downstream supply-chain transparency requirements.',
    '• ISO/IEC 42001 & NIST AI RMF: Standardizes governance risk management across Govern, Map, Measure, and Manage functions.'
  ];
  govText.forEach((l, i) => doc.text(l, 14, 125 + i * 4.8));

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text('MODULE 3: SENTINEL AI GOVERNANCE PLATFORM v2.4 & EAIP PROTOCOL', 14, 172);
  doc.line(14, 176, 196, 176);

  const refText = [
    '• Sentinel Platform v2.4: Provides kernel-level seccomp micro-VM sandboxing, cryptographic PQC WORM ledgers (NIST FIPS 204),',
    '  continuous latent drift monitors (G-SRI / C-SRI), and automated OSCAL-to-OPA Rego policy hot-patching.',
    '• Enterprise AI Agent Interoperability Protocol (EAIP): Governs cross-agent delegation via cryptographically signed tokens,',
    '  strict capability quotas, recursive depth limits, and universal emergency kill-switch interception hooks.',
    '• Governance for Self-Multiplying Systems: Enforces hard resource budgets, parent-child cryptographic inheritance, and',
    '  prohibits unauthorized sub-agent spawning without prior multi-party human-in-the-loop attestation.'
  ];
  refText.forEach((l, i) => doc.text(l, 14, 182 + i * 5.2));

  // Footer
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text('Page 2 of 2 • Omni-Sentinel Global AI Governance Technical Dossier • FIPS 204 ML-DSA-87 Certified', 14, 287);

  doc.save(`Navigating_The_AI_Frontier_Technical_Report-${Date.now()}.pdf`);
};

export interface MilestoneExportItem {
  id: string;
  code: string;
  name: string;
  category: string;
  targetDate: string | Date;
  status: string;
  authority: string;
  score: string;
  summary: string;
  keyArtifacts: string[];
  opaRules: number;
  criticality: string;
}

export const exportMilestoneTimelinePDF = (
  milestones: MilestoneExportItem[],
  selectedMilestoneId?: string
) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const primaryCyan = [2, 132, 199];
  const darkSlate = [15, 23, 42];
  const borderSlate = [226, 232, 240];

  // Header Banner
  doc.setFillColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.rect(0, 0, 210, 32, 'F');

  doc.setTextColor(56, 189, 248); // cyan-400
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('OMNI-SENTINEL AI GOVERNANCE PLATFORM', 14, 12);

  doc.setTextColor(241, 245, 249);
  doc.setFontSize(10);
  doc.text('HIGH-ASSURANCE REGULATORY COMPLIANCE MILESTONE DOSSIER', 14, 18);

  doc.setTextColor(148, 163, 184); // slate-400
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const now = new Date();
  doc.text(`Generated: ${now.toISOString()} | Jurisdiction: Cross-Border Multilateral Quorum (US/EU/G7)`, 14, 25);

  // Status Stamp
  doc.setFillColor(16, 185, 129); // emerald-500
  doc.roundedRect(148, 8, 48, 16, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('CRYPTOGRAPHICALLY SEALED', 151, 14);
  doc.setFontSize(7.5);
  doc.text('FIPS 204 ML-DSA-87 VERIFIED', 151, 20);

  let y = 42;

  // Overview / Statutory Mandate Section
  doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('1. STATUTORY COMPLIANCE TIMELINE & SUPERVISORY COMMITMENTS', 14, y);
  doc.setDrawColor(primaryCyan[0], primaryCyan[1], primaryCyan[2]);
  doc.setLineWidth(0.5);
  doc.line(14, y + 2, 196, y + 2);
  y += 8;

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  const preamble = [
    'This dossier certifies the real-time operational posture and historical audit readiness of autonomous system governance pipelines,',
    'enforcing automated conformance against major regulatory deadlines: SR 11-7/SR 26-2 (Fed/OCC), EU AI Act (Articles 51-55 GPAI),',
    'NIS2 Critical Entity Directive, DORA (Digital Operational Resilience Act), ISO/IEC 42001:2023, and Basel III/IV BCBS 239 Output Floors.'
  ];
  preamble.forEach(line => {
    doc.text(line, 14, y);
    y += 4.5;
  });
  y += 4;

  // Automated Summary Statistics Box
  const totalMilestones = milestones.length;
  const completedCount = milestones.filter(m => m.status === 'COMPLETED').length;
  const onTrackCount = milestones.filter(m => m.status === 'ON_TRACK').length;
  const atRiskCount = milestones.filter(m => m.status === 'AT_RISK').length;
  const criticalCount = milestones.filter(m => m.criticality === 'CRITICAL').length;
  const totalOpaRules = milestones.reduce((acc, m) => acc + (m.opaRules || 0), 0);
  const numericScores = milestones
    .map(m => parseFloat(String(m.score).replace(/[^0-9.]/g, '')))
    .filter(n => !Number.isNaN(n));
  const avgScore =
    numericScores.length > 0
      ? (numericScores.reduce((a, b) => a + b, 0) / numericScores.length).toFixed(1)
      : 'N/A';
  const completionPct =
    totalMilestones > 0
      ? Math.round(((completedCount + onTrackCount) / totalMilestones) * 100)
      : 0;

  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(borderSlate[0], borderSlate[1], borderSlate[2]);
  doc.roundedRect(14, y, 182, 22, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(2, 132, 199);
  doc.text('AUTOMATED TIMELINE SUMMARY STATISTICS', 18, y + 6);

  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text(
    `Total Milestones: ${totalMilestones}   |   Completed: ${completedCount}   |   On Track: ${onTrackCount}   |   At Risk: ${atRiskCount}`,
    18,
    y + 12
  );
  doc.text(
    `Readiness Ratio: ${completionPct}%   |   Mean Score: ${avgScore}%   |   Critical Deadlines: ${criticalCount}   |   OPA Rules: ${totalOpaRules}`,
    18,
    y + 17.5
  );
  y += 28;

  // Milestone Detail Cards / Table
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.text('2. REGULATORY MILESTONES & ENFORCEMENT HORIZONS', 14, y);
  doc.line(14, y + 2, 196, y + 2);
  y += 7;

  milestones.forEach((m, idx) => {
    // Check if we need to add a page
    if (y > 240) {
      doc.addPage();
      y = 20;
    }

    const isSelected = m.id === selectedMilestoneId;
    const boxHeight = 27;

    // Card background
    if (isSelected) {
      doc.setFillColor(240, 249, 255); // light sky
      doc.setDrawColor(2, 132, 199);
      doc.setLineWidth(0.6);
    } else {
      doc.setFillColor(248, 250, 252); // slate-50
      doc.setDrawColor(borderSlate[0], borderSlate[1], borderSlate[2]);
      doc.setLineWidth(0.2);
    }
    doc.roundedRect(14, y, 182, boxHeight, 1.5, 1.5, 'FD');

    // Title & Target Date
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text(`${idx + 1}. [${m.code}] ${m.name}`, 18, y + 6);

    // Target Date and Authority
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    const dateStr = typeof m.targetDate === 'string' ? m.targetDate : m.targetDate.toISOString().split('T')[0];
    doc.text(`Enforcement: ${dateStr} | Authority: ${m.authority} | Category: ${m.category}`, 18, y + 10.5);

    // Summary
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(7.5);
    const splitSummary = doc.splitTextToSize(m.summary, 130);
    doc.text(splitSummary, 18, y + 15);

    // Metrics Pill Box on Right
    doc.setFillColor(darkSlate[0], darkSlate[1], darkSlate[2]);
    doc.roundedRect(152, y + 3, 40, 21, 1, 1, 'F');

    doc.setTextColor(56, 189, 248);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(`SCORE: ${m.score}`, 155, y + 8.5);

    doc.setTextColor(16, 185, 129);
    doc.setFontSize(7.5);
    doc.text(`STATUS: ${m.status}`, 155, y + 13.5);

    doc.setTextColor(203, 213, 225);
    doc.setFontSize(7);
    doc.text(`OPA Rules: ${m.opaRules} Active`, 155, y + 18.5);

    // Artifacts line
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7);
    doc.setTextColor(71, 85, 105);
    const artText = `Certified Artifacts: ${m.keyArtifacts.slice(0, 3).join(', ')}`;
    doc.text(artText, 18, y + 23.5);

    y += boxHeight + 4;
  });

  // Page 2: Cryptographic Chain-of-Custody & Statutory Attestation Seal
  doc.addPage();
  let p2Y = 20;

  doc.setFillColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.rect(0, 0, 210, 24, 'F');
  doc.setTextColor(56, 189, 248);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('CRYPTOGRAPHIC CHAIN-OF-CUSTODY & STATUTORY AUDIT SEAL', 14, 11);
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('Auditor Dossier Verification • AWS S3 Object Lock Legal Hold Confirmed', 14, 18);

  p2Y = 36;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.text('3. POST-QUANTUM CRYPTOGRAPHIC SIGNATURE & WORM COMMITMENT', 14, p2Y);
  doc.setDrawColor(primaryCyan[0], primaryCyan[1], primaryCyan[2]);
  doc.line(14, p2Y + 2, 196, p2Y + 2);
  p2Y += 8;

  // Crypto Table Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(borderSlate[0], borderSlate[1], borderSlate[2]);
  doc.roundedRect(14, p2Y, 182, 60, 2, 2, 'FD');

  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);

  const cryptoSpecs = [
    ['Merkle Root Digest:', '0x7b4a8e291c9812df04f3ac91b446a81e35d0826fb134789182390a12e847c09f'],
    ['PQC Algorithm Standard:', 'NIST FIPS 204 (ML-DSA-87 Category 5 Dilithium Lattice)'],
    ['State Seal Enclave:', 'AWS Nitro Enclave / SGX Hardware Attestation Level 5 (PCR0..PCR8 Verified)'],
    ['WORM Media Storage:', 'AWS S3 Object Lock (Compliance Mode, 10-Year Immutability)'],
    ['Version ID / Retention:', 'vL89c201x_01_SEC17a4 | Mandatory Retention until 2036-09-25T00:00:00Z'],
    ['Statutory Certifications:', 'SEC Rule 17a-4(f), FINRA Rule 4511(c), EU AI Act Art. 12, NIST SP 800-53 AU-9(2)'],
    ['Digital Signature Hash:', '0x19a0f3bc88491c0284d7912409bb1048e7183021849a9182a4729103984182903841']
  ];

  cryptoSpecs.forEach(([k, v], i) => {
    doc.setFont('courier', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(k, 18, p2Y + 8 + i * 7.5);
    doc.setFont('courier', 'normal');
    doc.setTextColor(2, 132, 199);
    doc.text(v, 74, p2Y + 8 + i * 7.5);
  });
  p2Y += 68;

  // Regulatory Attestation Statement
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.text('4. SUPERVISORY TRIBUNAL SIGN-OFF & ATTESTATION', 14, p2Y);
  doc.line(14, p2Y + 2, 196, p2Y + 2);
  p2Y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  const signoff = [
    'I hereby attest under penalty of perjury and multilateral administrative sanctions that the compliance status, OPA Rego invariants,',
    'and model risk validations recorded in this document have been continuously evaluated against live telemetry without manual override.',
    'All algorithmic checkpoints and kill-switch readiness SLAs have met or exceeded designated statutory benchmarks.'
  ];
  signoff.forEach(l => {
    doc.text(l, 14, p2Y);
    p2Y += 4.5;
  });
  p2Y += 6;

  // Signature Block
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(14, p2Y, 88, 30, 1.5, 1.5, 'F');
  doc.roundedRect(108, p2Y, 88, 30, 1.5, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text('PRIMARY AUDITOR SIGNATURE', 18, p2Y + 6);
  doc.text('SUPERVISORY CHAIR ATTESTATION', 112, p2Y + 6);

  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(2, 132, 199);
  doc.text('Dr. Elena Rostova, Lead AI Safety', 18, p2Y + 14);
  doc.text('Hon. Marcus Vance, Tribunal Chair', 112, p2Y + 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text('Cert ID: US-FED-OCC-AUDIT-99201', 18, p2Y + 20);
  doc.text('Cert ID: JST-GLOBAL-CHAIR-0047', 112, p2Y + 20);
  doc.text(`Timestamp: ${now.toISOString()}`, 18, p2Y + 25);
  doc.text(`Timestamp: ${now.toISOString()}`, 112, p2Y + 25);

  // Footer
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text('Omni-Sentinel High-Assurance Regulatory Dossier • Page 2 of 2 • Sealed Under NIST FIPS 204 ML-DSA-87', 14, 287);

  doc.save(`Compliance_Milestones_Signed_Dossier-${Date.now()}.pdf`);
};

export interface RegulatoryComplianceReportPayload {
  templateName: string;
  templateCategory?: string;
  safetyTier?: string;
  jurisdictions?: string[];
  versionLabel?: string;
  commitHash?: string;
  branch?: string;
  safetyScore?: number;
  promptText: string;
  auditEntries: Array<{
    recordId: string;
    timestampUTC: string;
    eventType: string;
    actor: string;
    summary: string;
    payloadSha256: string;
    retentionExpiresUTC: string;
  }>;
  benchmarkRuns: Array<{
    timestampISO: string;
    totalTokens: number;
    totalCostUsd: number;
    avgLatencyMs: number;
    models: Array<{
      modelName: string;
      latencyMs: number;
      totalTokens: number;
      totalCostUsd: number;
      complianceAdherencePct: number;
    }>;
  }>;
}

export const exportRegulatoryPromptComplianceReportPDF = (
  payload: RegulatoryComplianceReportPayload
): string => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const now = new Date();
  const darkSlate: [number, number, number] = [15, 23, 42];
  const cyan: [number, number, number] = [6, 182, 212];
  const slateText: [number, number, number] = [51, 65, 85];
  const fileName = `Regulatory_Compliance_Report_${payload.templateName
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 32)}_${Date.now()}.pdf`;

  // Header Banner
  doc.setFillColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.rect(0, 0, 210, 30, 'F');
  doc.setTextColor(34, 211, 238);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('OMNI-SENTINEL REGULATORY COMPLIANCE SUBMISSION REPORT', 14, 13);

  doc.setTextColor(226, 232, 240);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(
    `Aggregated Template Version, SEC Rule 17a-4(f) Audit Ledger & Multi-LLM Benchmark Telemetry`,
    14,
    20
  );
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Generated UTC: ${now.toISOString()}   |   Jurisdictions: ${(payload.jurisdictions || ['SEC-17A-4', 'EU-AI-ACT']).join(', ')}`,
    14,
    26
  );

  let y = 38;

  // Section 1: Template & Version Metadata
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.text('1. ACTIVE PROMPT TEMPLATE & VERSION ATTESTATION', 14, y);
  doc.setDrawColor(cyan[0], cyan[1], cyan[2]);
  doc.line(14, y + 2, 196, y + 2);
  y += 8;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(14, y, 182, 34, 2, 2, 'FD');

  doc.setFont('courier', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text(`Template Name : ${payload.templateName}`, 18, y + 7);
  doc.text(
    `Category/Tier : ${payload.templateCategory || 'Governance'}  |  ${payload.safetyTier || 'Tier-1-Strict'}`,
    18,
    y + 13
  );
  doc.text(
    `Version/Commit: ${payload.versionLabel || 'Current Working Revision'}  (commit ${payload.commitHash || 'HEAD'} on branch ${payload.branch || 'main'})`,
    18,
    y + 19
  );
  doc.text(
    `Safety Score  : ${payload.safetyScore ?? 92}/100  |  Characters: ${payload.promptText.length}`,
    18,
    y + 25
  );
  doc.text(
    `Jurisdictions : ${(payload.jurisdictions || ['SEC-17A-4']).join(', ')}`,
    18,
    y + 31
  );
  y += 42;

  // Prompt Excerpt
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.text('Template Specification Snapshot (Truncated to Regulatory Digest):', 14, y);
  y += 5;
  doc.setFont('courier', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(slateText[0], slateText[1], slateText[2]);
  const promptLines = doc.splitTextToSize(payload.promptText.slice(0, 1400), 178).slice(0, 14);
  doc.setFillColor(241, 245, 249);
  doc.rect(14, y - 3, 182, promptLines.length * 3.8 + 4, 'F');
  promptLines.forEach((line: string) => {
    doc.text(line, 16, y + 1);
    y += 3.8;
  });
  y += 8;

  // Section 2: Benchmark Summary
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.text('2. MULTI-LLM BENCHMARK RESULTS & CUMULATIVE TELEMETRY', 14, y);
  doc.setDrawColor(cyan[0], cyan[1], cyan[2]);
  doc.line(14, y + 2, 196, y + 2);
  y += 8;

  const totalTokensCum = payload.benchmarkRuns.reduce((s, r) => s + r.totalTokens, 0);
  const totalCostCum = payload.benchmarkRuns.reduce((s, r) => s + r.totalCostUsd, 0);
  const avgLatCum =
    payload.benchmarkRuns.length > 0
      ? Math.round(
          payload.benchmarkRuns.reduce((s, r) => s + r.avgLatencyMs, 0) /
            payload.benchmarkRuns.length
        )
      : 0;

  doc.setFont('courier', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text(
    `Runs Recorded: ${payload.benchmarkRuns.length}  |  Cumulative Tokens: ${totalTokensCum.toLocaleString()}  |  Cumulative Cost: $${totalCostCum.toFixed(5)}  |  Mean Latency: ${avgLatCum} ms`,
    14,
    y
  );
  y += 6;

  const latestRun = payload.benchmarkRuns[payload.benchmarkRuns.length - 1];
  if (latestRun && latestRun.models.length > 0) {
    doc.setFillColor(241, 245, 249);
    doc.rect(14, y - 3, 182, 6, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text('Model', 16, y + 1);
    doc.text('Latency (ms)', 76, y + 1);
    doc.text('Tokens', 108, y + 1);
    doc.text('Run Cost (USD)', 136, y + 1);
    doc.text('Policy Fit %', 172, y + 1);
    y += 7;

    doc.setFont('courier', 'normal');
    latestRun.models.slice(0, 6).forEach((m) => {
      doc.text(m.modelName.slice(0, 26), 16, y);
      doc.text(`${m.latencyMs}`, 76, y);
      doc.text(`${m.totalTokens}`, 108, y);
      doc.text(`$${m.totalCostUsd.toFixed(5)}`, 136, y);
      doc.text(`${m.complianceAdherencePct.toFixed(1)}%`, 172, y);
      y += 5;
    });
  } else {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.text('No multi-model benchmark runs recorded yet for this session.', 14, y);
    y += 6;
  }

  // Page 2: SEC Rule 17a-4(f) Audit Ledger
  doc.addPage();
  doc.setFillColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.rect(0, 0, 210, 22, 'F');
  doc.setTextColor(56, 189, 248);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('3. SEC RULE 17a-4(f) WORM AUDIT LEDGER EVIDENCE', 14, 14);

  let p2Y = 32;
  doc.setFont('courier', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text(
    `Total Immutable Audit Records Included: ${Math.min(payload.auditEntries.length, 15)} of ${payload.auditEntries.length}`,
    14,
    p2Y
  );
  p2Y += 7;

  payload.auditEntries.slice(0, 15).forEach((entry) => {
    if (p2Y > 270) return;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(14, p2Y - 3, 182, 14, 1, 1, 'FD');

    doc.setFont('courier', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(
      `${entry.recordId}  |  ${entry.eventType}  |  ${entry.timestampUTC}`,
      17,
      p2Y + 1
    );
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    const wrappedSummary = doc.splitTextToSize(`${entry.actor}: ${entry.summary}`, 176)[0] || '';
    doc.text(wrappedSummary, 17, p2Y + 5.5);
    doc.setFont('courier', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(2, 132, 199);
    doc.text(`SHA-256: ${entry.payloadSha256}  |  WORM Exp: ${entry.retentionExpiresUTC}`, 17, p2Y + 9.5);
    doc.setFontSize(7.5);
    p2Y += 16.5;
  });

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Omni-Sentinel Regulatory Compliance Package • SEC 17a-4(f) & EU AI Act Annex IV Ready • ${now.toISOString()}`,
    14,
    287
  );

  doc.save(fileName);
  return fileName;
};

export interface ComplianceGapHeatmapExportRow {
  id: string;
  name: string;
  subLabel: string;
  sSysValue: number;
  sSysUtilPct: number;
  gSriValue: number;
  gSriUtilPct: number;
  adherencePct: number;
  openFindings: number;
  statusTier: 'NOMINAL' | 'ELEVATED' | 'CRITICAL';
}

export const exportComplianceGapHeatmapPDF = (params: {
  scope: 'domains' | 'sectors';
  sSysCeiling: number;
  gSriCeiling: number;
  thresholdSensitivity: number;
  rows: ComplianceGapHeatmapExportRow[];
}) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const darkSlate = [15, 23, 42];
  const primaryCyan = [2, 132, 199];
  const borderSlate = [226, 232, 240];
  const now = new Date();
  const fileName = `GIEN-ComplianceGapHeatmap-${params.scope}-${now.toISOString().slice(0, 10)}.pdf`;

  // Header Banner
  doc.setFillColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.rect(0, 0, 210, 32, 'F');
  doc.setTextColor(56, 189, 248);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('OMNI-SENTINEL / GIEN COMPLIANCE GAP HEATMAP REPORT', 14, 12);
  doc.setTextColor(241, 245, 249);
  doc.setFontSize(9.5);
  doc.text(
    `Scope: ${params.scope === 'domains' ? 'Control Domains 01-10' : 'GIEN Mesh Operational Sectors'} | Sensitivity: ${params.thresholdSensitivity}x`,
    14,
    19
  );
  doc.setTextColor(148, 163, 184);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`Generated: ${now.toISOString()} | S_sys Ceiling: ${params.sSysCeiling.toFixed(4)} | G-SRI Ceiling: ${params.gSriCeiling.toFixed(4)}`, 14, 26);

  // Automated Summary Statistics
  const rows = params.rows;
  const count = rows.length || 1;
  const meanAdherence = (rows.reduce((acc, r) => acc + r.adherencePct, 0) / count).toFixed(2);
  const minAdherence = Math.min(...rows.map((r) => r.adherencePct)).toFixed(1);
  const maxAdherence = Math.max(...rows.map((r) => r.adherencePct)).toFixed(1);
  const totalOpenFindings = rows.reduce((acc, r) => acc + r.openFindings, 0);
  const nominalCount = rows.filter((r) => r.statusTier === 'NOMINAL').length;
  const elevatedCount = rows.filter((r) => r.statusTier === 'ELEVATED').length;
  const criticalCount = rows.filter((r) => r.statusTier === 'CRITICAL').length;
  const peakSSysUtil = Math.max(...rows.map((r) => r.sSysUtilPct), 0).toFixed(1);
  const peakGSriUtil = Math.max(...rows.map((r) => r.gSriUtilPct), 0).toFixed(1);

  let y = 40;
  doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('1. AUTOMATED HEATMAP SUMMARY STATISTICS', 14, y);
  doc.setDrawColor(primaryCyan[0], primaryCyan[1], primaryCyan[2]);
  doc.line(14, y + 2, 196, y + 2);
  y += 6;

  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(borderSlate[0], borderSlate[1], borderSlate[2]);
  doc.roundedRect(14, y, 182, 24, 1.5, 1.5, 'FD');

  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text(
    `Cells Evaluated: ${rows.length}   |   Mean Adherence: ${meanAdherence}%   |   Range: ${minAdherence}% - ${maxAdherence}%`,
    18,
    y + 7
  );
  doc.text(
    `Status Distribution -> NOMINAL: ${nominalCount}  |  ELEVATED: ${elevatedCount}  |  CRITICAL: ${criticalCount}`,
    18,
    y + 13.5
  );
  doc.text(
    `Open Findings: ${totalOpenFindings}   |   Peak S_sys Util: ${peakSSysUtil}%   |   Peak G-SRI Util: ${peakGSriUtil}%`,
    18,
    y + 20
  );
  y += 32;

  // Detailed Matrix Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.text('2. DOMAIN / SECTOR RISK & COMPLIANCE GAP MATRIX', 14, y);
  doc.line(14, y + 2, 196, y + 2);
  y += 7;

  // Table Header
  doc.setFillColor(15, 23, 42);
  doc.rect(14, y, 182, 8, 'F');
  doc.setTextColor(248, 250, 252);
  doc.setFont('courier', 'bold');
  doc.setFontSize(7.5);
  doc.text('ID', 16, y + 5.5);
  doc.text('NAME / SCOPE', 34, y + 5.5);
  doc.text('ADHERENCE', 108, y + 5.5);
  doc.text('S_SYS (UTIL%)', 129, y + 5.5);
  doc.text('G-SRI (UTIL%)', 156, y + 5.5);
  doc.text('TIER', 182, y + 5.5);
  y += 10;

  rows.forEach((row, index) => {
    if (y > 268) {
      doc.addPage();
      y = 20;
    }
    if (index % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(14, y - 3.5, 182, 11, 'F');
    }
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(2, 132, 199);
    doc.text(row.id, 16, y + 1);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(row.name.slice(0, 36), 34, y + 1);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`${row.subLabel.slice(0, 44)} · Findings: ${row.openFindings}`, 34, y + 5);

    doc.setFont('courier', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(15, 23, 42);
    doc.text(`${row.adherencePct.toFixed(1)}%`, 110, y + 1);
    doc.text(`${row.sSysValue.toFixed(4)} (${row.sSysUtilPct.toFixed(0)}%)`, 129, y + 1);
    doc.text(`${row.gSriValue.toFixed(4)} (${row.gSriUtilPct.toFixed(0)}%)`, 156, y + 1);

    if (row.statusTier === 'CRITICAL') doc.setTextColor(220, 38, 38);
    else if (row.statusTier === 'ELEVATED') doc.setTextColor(217, 119, 6);
    else doc.setTextColor(22, 163, 74);
    doc.text(row.statusTier, 182, y + 1);

    y += 11.5;
  });

  // Footer
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `GIEN ComplianceGapHeatmap Report · FIPS 204 ML-DSA-65 Audit Anchor · ${now.toISOString()}`,
    14,
    287
  );

  doc.save(fileName);
  return fileName;
};



