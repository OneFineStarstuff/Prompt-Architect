import jsPDF from 'jspdf';

export interface SubmissionBundleInput {
  packageTitle: string;
  classification: string;
  complianceMetrics: Record<string, unknown>;
  templates: Array<{
    name: string;
    category?: string;
    content: string;
    version?: string;
  }>;
  passphrase: string;
}

export interface EncryptedArchiveReceipt {
  fileName: string;
  plaintextSha256: string;
  algorithm: 'AES-GCM-256 + PBKDF2-SHA256';
  iterations: number;
  templateCount: number;
  byteSize: number;
  generatedAt: string;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return bytesToHex(new Uint8Array(digest));
}

export function generateStrongPassphrase(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*';
  const rand = new Uint8Array(20);
  crypto.getRandomValues(rand);
  return Array.from(rand)
    .map((v) => chars[v % chars.length])
    .join('');
}

export async function exportEncryptedSubmissionJson(
  input: SubmissionBundleInput
): Promise<EncryptedArchiveReceipt> {
  if (!input.passphrase || input.passphrase.length < 8) {
    throw new Error('Passphrase must be at least 8 characters long.');
  }

  const generatedAt = new Date().toISOString();
  const plaintextObj = {
    schema: 'sentinel.encrypted-submission-bundle/v2.4',
    notice: 'Simulated placeholder compliance metrics for sandbox/demonstration verification.',
    packageTitle: input.packageTitle,
    classification: input.classification,
    generatedAt,
    complianceMetrics: input.complianceMetrics,
    templates: input.templates,
  };
  const plaintext = JSON.stringify(plaintextObj, null, 2);
  const plaintextSha256 = await sha256Hex(plaintext);

  const iterations = 120000;
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(input.passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  const aesKey = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt']
  );

  const cipherBuf = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    aesKey,
    new TextEncoder().encode(plaintext)
  );
  const cipherBytes = new Uint8Array(cipherBuf);

  const envelope = {
    format: 'SENTINEL-AES-GCM-ARCHIVE-V2.4',
    packageTitle: input.packageTitle,
    classification: input.classification,
    generatedAt,
    kdf: {
      algorithm: 'PBKDF2',
      hash: 'SHA-256',
      iterations,
      saltBase64: bytesToBase64(salt),
    },
    cipher: {
      algorithm: 'AES-GCM-256',
      ivBase64: bytesToBase64(iv),
      ciphertextBase64: bytesToBase64(cipherBytes),
    },
    integrity: {
      plaintextSha256,
      templateCount: input.templates.length,
    },
  };

  const fileName = `${input.packageTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.encrypted.json`;
  const envelopeStr = JSON.stringify(envelope, null, 2);
  const blob = new Blob([envelopeStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);

  return {
    fileName,
    plaintextSha256,
    algorithm: 'AES-GCM-256 + PBKDF2-SHA256',
    iterations,
    templateCount: input.templates.length,
    byteSize: new TextEncoder().encode(envelopeStr).length,
    generatedAt,
  };
}

export async function exportEncryptedSubmissionPdfSummary(
  input: Omit<SubmissionBundleInput, 'passphrase'> & { plaintextSha256?: string }
): Promise<string> {
  const generatedAt = new Date().toISOString();
  const payloadHash =
    input.plaintextSha256 ||
    (await sha256Hex(
      JSON.stringify({
        packageTitle: input.packageTitle,
        complianceMetrics: input.complianceMetrics,
        templates: input.templates.map((t) => t.name),
      })
    ));

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  let y = 52;

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 86, 'F');
  doc.setTextColor(56, 189, 248);
  doc.setFontSize(10);
  doc.text('SENTINEL / OMNI-SENTINEL v2.4  ·  ENCRYPTED SUBMISSION ARCHIVE MANIFEST', 40, 32);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text(input.packageTitle, 40, 56);
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184);
  doc.text(`Classification: ${input.classification}  |  Generated: ${generatedAt}`, 40, 72);

  y = 114;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.text('Cryptographic Seal & Archive Fingerprint', 40, y);
  y += 16;
  doc.setFontSize(9);
  doc.text(`SHA-256 Digest: ${payloadHash}`, 40, y);
  y += 14;
  doc.text('Encryption Standard: AES-GCM-256 with PBKDF2-SHA256 (120,000 iterations)', 40, y);
  y += 14;
  doc.text('Notice: Fictional GIEN platform metrics are simulated placeholders for demonstration.', 40, y);

  y += 28;
  doc.setFontSize(11);
  doc.text('Bundled Compliance Metrics Snapshot', 40, y);
  y += 14;
  doc.setFontSize(8.5);
  const metricLines = JSON.stringify(input.complianceMetrics, null, 2).split('\n').slice(0, 22);
  metricLines.forEach((line) => {
    doc.text(line.slice(0, 95), 44, y);
    y += 11;
  });

  y += 18;
  doc.setFontSize(11);
  doc.text(`Included Prompt Templates (${input.templates.length})`, 40, y);
  y += 16;
  doc.setFontSize(9);
  input.templates.slice(0, 18).forEach((t, idx) => {
    if (y > 760) {
      doc.addPage();
      y = 50;
    }
    doc.text(`${idx + 1}. ${t.name}  [${t.version || 'draft'}]  (${t.content.length} chars)`, 44, y);
    y += 14;
  });

  const fileName = `${input.packageTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-archive-summary.pdf`;
  doc.save(fileName);
  return fileName;
}
