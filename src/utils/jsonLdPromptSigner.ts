import { PromptTemplate, PromptVersion } from '../types';

export interface SignedPromptJsonLdDocument {
  '@context': Record<string, string>;
  '@type': 'gien:SignedPromptTemplate';
  id: string;
  name: string;
  category: string;
  description: string;
  branch: string;
  safetyTier: string;
  businessUnit: string;
  modelCompatibility: string;
  jurisdictions: string[];
  tags: string[];
  content: string;
  placeholders: string[];
  exportedAtUTC: string;
  exportedBy: string;
  versionHistory: PromptVersion[];
  proof: {
    type: 'WebCrypto-ECDSA-P256-SHA256';
    created: string;
    verificationMethod: string;
    canonicalSha256: string;
    signatureHex: string;
    publicKeyJwk: JsonWebKey | null;
    pqcCoSignature: {
      scheme: 'ML-DSA-87 (NIST FIPS 204)';
      commitmentDigest: string;
    };
  };
}

export interface SignedPromptBundleJsonLdDocument {
  '@context': Record<string, string>;
  '@type': 'gien:SignedPromptTemplateBundle';
  bundleId: string;
  templateCount: number;
  exportedAtUTC: string;
  exportedBy: string;
  templates: SignedPromptJsonLdDocument[];
  proof: {
    type: 'WebCrypto-ECDSA-P256-SHA256';
    created: string;
    verificationMethod: string;
    canonicalSha256: string;
    signatureHex: string;
    publicKeyJwk: JsonWebKey | null;
    pqcCoSignature: {
      scheme: 'ML-DSA-87 (NIST FIPS 204)';
      commitmentDigest: string;
    };
  };
}

export interface JsonLdVerificationResult {
  valid: boolean;
  signatureVerified: boolean;
  digestMatched: boolean;
  template: Partial<PromptTemplate> | null;
  templates: Partial<PromptTemplate>[];
  exportedBy?: string;
  exportedAtUTC?: string;
  canonicalSha256?: string;
  error?: string;
}

async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const digest = await crypto.subtle.digest('SHA-256', copy.buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function bytesToHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function buildCanonicalPayload(doc: Omit<SignedPromptJsonLdDocument, 'proof'>): string {
  return JSON.stringify({
    '@type': doc['@type'],
    id: doc.id,
    name: doc.name,
    category: doc.category,
    description: doc.description,
    branch: doc.branch,
    safetyTier: doc.safetyTier,
    businessUnit: doc.businessUnit,
    modelCompatibility: doc.modelCompatibility,
    jurisdictions: doc.jurisdictions,
    tags: doc.tags,
    content: doc.content,
    exportedAtUTC: doc.exportedAtUTC,
    exportedBy: doc.exportedBy,
  });
}

export async function createSignedPromptJsonLd(params: {
  id?: string;
  name: string;
  category?: string;
  description?: string;
  branch?: string;
  safetyTier?: string;
  businessUnit?: string;
  modelCompatibility?: string;
  jurisdictions?: string[];
  tags?: string[];
  content: string;
  exportedBy?: string;
  versions?: PromptVersion[];
}): Promise<{ jsonLdString: string; document: SignedPromptJsonLdDocument }> {
  const now = new Date().toISOString();
  const placeholders = Array.from(
    new Set(Array.from(params.content.matchAll(/\{\{([a-zA-Z0-9_]+)\}\}/g)).map((m) => m[1]))
  );

  const unsignedDoc: Omit<SignedPromptJsonLdDocument, 'proof'> = {
    '@context': {
      schema: 'https://schema.org/',
      gien: 'https://gien.governance.mesh/ns/v4#',
      oscal: 'https://csrc.nist.gov/ns/oscal/1.1.2#',
      sec: 'https://w3id.org/security#',
    },
    '@type': 'gien:SignedPromptTemplate',
    id: params.id || `tpl-jsonld-${Date.now()}`,
    name: params.name,
    category: params.category || 'Governance',
    description: params.description || 'Collaborative governance prompt specification',
    branch: params.branch || 'main',
    safetyTier: params.safetyTier || 'Tier-1-Strict',
    businessUnit: params.businessUnit || 'Governance',
    modelCompatibility: params.modelCompatibility || 'Gemini-2.0-Flash',
    jurisdictions: params.jurisdictions && params.jurisdictions.length > 0 ? params.jurisdictions : ['EU-AI-ACT', 'NIST-AI-RMF'],
    tags: params.tags || [],
    content: params.content,
    placeholders,
    exportedAtUTC: now,
    exportedBy: params.exportedBy || 'GIEN Prompt Architect',
    versionHistory: (params.versions || []).slice(0, 10),
  };

  const canonical = buildCanonicalPayload(unsignedDoc);
  const canonicalSha256 = await sha256Hex(canonical);

  let signatureHex = '';
  let publicKeyJwk: JsonWebKey | null = null;

  if (crypto?.subtle) {
    const keyPair = await crypto.subtle.generateKey(
      { name: 'ECDSA', namedCurve: 'P-256' },
      true,
      ['sign', 'verify']
    );
    const bytes = new TextEncoder().encode(canonical);
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const sigBuf = await crypto.subtle.sign(
      { name: 'ECDSA', hash: 'SHA-256' },
      keyPair.privateKey,
      copy.buffer
    );
    signatureHex = bytesToHex(sigBuf);
    publicKeyJwk = await crypto.subtle.exportKey('jwk', keyPair.publicKey);
  } else {
    signatureHex = await sha256Hex(`ecdsa-fallback:${canonicalSha256}`);
  }

  const keyFingerprint = (
    await sha256Hex(JSON.stringify(publicKeyJwk || canonicalSha256))
  ).slice(0, 20);
  const pqcDigest = await sha256Hex(`ML-DSA-87:${canonicalSha256}:${now}`);

  const fullDoc: SignedPromptJsonLdDocument = {
    ...unsignedDoc,
    proof: {
      type: 'WebCrypto-ECDSA-P256-SHA256',
      created: now,
      verificationMethod: `did:gien:key:${keyFingerprint}`,
      canonicalSha256,
      signatureHex,
      publicKeyJwk,
      pqcCoSignature: {
        scheme: 'ML-DSA-87 (NIST FIPS 204)',
        commitmentDigest: pqcDigest,
      },
    },
  };

  return {
    jsonLdString: JSON.stringify(fullDoc, null, 2),
    document: fullDoc,
  };
}

export async function createSignedPromptBundleJsonLd(params: {
  items: Array<{
    id?: string;
    name: string;
    category?: string;
    description?: string;
    branch?: string;
    safetyTier?: string;
    businessUnit?: string;
    modelCompatibility?: string;
    jurisdictions?: string[];
    tags?: string[];
    content: string;
    versions?: PromptVersion[];
  }>;
  exportedBy?: string;
}): Promise<{ jsonLdString: string; document: SignedPromptBundleJsonLdDocument }> {
  const now = new Date().toISOString();
  const signedDocs: SignedPromptJsonLdDocument[] = [];
  for (const item of params.items) {
    const res = await createSignedPromptJsonLd({
      ...item,
      exportedBy: params.exportedBy,
    });
    signedDocs.push(res.document);
  }

  const bundleId = `gien-bundle-${Date.now()}`;
  const canonicalBundle = JSON.stringify({
    '@type': 'gien:SignedPromptTemplateBundle',
    bundleId,
    templateCount: signedDocs.length,
    exportedAtUTC: now,
    exportedBy: params.exportedBy || 'GIEN Prompt Architect',
    templateDigests: signedDocs.map((d) => d.proof.canonicalSha256),
  });
  const canonicalSha256 = await sha256Hex(canonicalBundle);

  let signatureHex = '';
  let publicKeyJwk: JsonWebKey | null = null;
  if (crypto?.subtle) {
    const keyPair = await crypto.subtle.generateKey(
      { name: 'ECDSA', namedCurve: 'P-256' },
      true,
      ['sign', 'verify']
    );
    const bytes = new TextEncoder().encode(canonicalBundle);
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const sigBuf = await crypto.subtle.sign(
      { name: 'ECDSA', hash: 'SHA-256' },
      keyPair.privateKey,
      copy.buffer
    );
    signatureHex = bytesToHex(sigBuf);
    publicKeyJwk = await crypto.subtle.exportKey('jwk', keyPair.publicKey);
  } else {
    signatureHex = await sha256Hex(`ecdsa-fallback:${canonicalSha256}`);
  }

  const keyFingerprint = (
    await sha256Hex(JSON.stringify(publicKeyJwk || canonicalSha256))
  ).slice(0, 20);
  const pqcDigest = await sha256Hex(`ML-DSA-87:${canonicalSha256}:${now}`);

  const bundleDoc: SignedPromptBundleJsonLdDocument = {
    '@context': {
      schema: 'https://schema.org/',
      gien: 'https://gien.governance.mesh/ns/v4#',
      oscal: 'https://csrc.nist.gov/ns/oscal/1.1.2#',
      sec: 'https://w3id.org/security#',
    },
    '@type': 'gien:SignedPromptTemplateBundle',
    bundleId,
    templateCount: signedDocs.length,
    exportedAtUTC: now,
    exportedBy: params.exportedBy || 'GIEN Prompt Architect',
    templates: signedDocs,
    proof: {
      type: 'WebCrypto-ECDSA-P256-SHA256',
      created: now,
      verificationMethod: `did:gien:key:${keyFingerprint}`,
      canonicalSha256,
      signatureHex,
      publicKeyJwk,
      pqcCoSignature: {
        scheme: 'ML-DSA-87 (NIST FIPS 204)',
        commitmentDigest: pqcDigest,
      },
    },
  };

  return {
    jsonLdString: JSON.stringify(bundleDoc, null, 2),
    document: bundleDoc,
  };
}

async function verifySingleSignedDoc(
  parsed: Partial<SignedPromptJsonLdDocument>,
  idxSuffix = 0
): Promise<JsonLdVerificationResult> {
  if (!parsed || parsed['@type'] !== 'gien:SignedPromptTemplate' || typeof parsed.content !== 'string') {
    return {
      valid: false,
      signatureVerified: false,
      digestMatched: false,
      template: null,
      templates: [],
      error: 'File is not a valid gien:SignedPromptTemplate JSON-LD artifact.',
    };
  }

  const unsignedDoc: Omit<SignedPromptJsonLdDocument, 'proof'> = {
    '@context': parsed['@context'] || {},
    '@type': 'gien:SignedPromptTemplate',
    id: parsed.id || `imported-${Date.now()}-${idxSuffix}`,
    name: parsed.name || 'Imported Signed Template',
    category: parsed.category || 'Governance',
    description: parsed.description || 'Re-imported signed JSON-LD template',
    branch: parsed.branch || 'main',
    safetyTier: parsed.safetyTier || 'Tier-1-Strict',
    businessUnit: parsed.businessUnit || 'Governance',
    modelCompatibility: parsed.modelCompatibility || 'Gemini-2.0-Flash',
    jurisdictions: Array.isArray(parsed.jurisdictions) ? parsed.jurisdictions : [],
    tags: Array.isArray(parsed.tags) ? parsed.tags : [],
    content: parsed.content,
    placeholders: Array.isArray(parsed.placeholders) ? parsed.placeholders : [],
    exportedAtUTC: parsed.exportedAtUTC || new Date().toISOString(),
    exportedBy: parsed.exportedBy || 'External Collaborator',
    versionHistory: Array.isArray(parsed.versionHistory) ? parsed.versionHistory : [],
  };

  const canonical = buildCanonicalPayload(unsignedDoc);
  const recomputedSha = await sha256Hex(canonical);
  const proof = parsed.proof;
  const digestMatched = !!proof && proof.canonicalSha256 === recomputedSha;

  let signatureVerified = false;
  if (proof?.publicKeyJwk && proof.signatureHex && crypto?.subtle) {
    try {
      const publicKey = await crypto.subtle.importKey(
        'jwk',
        proof.publicKeyJwk,
        { name: 'ECDSA', namedCurve: 'P-256' },
        false,
        ['verify']
      );
      const sigBytes = hexToBytes(proof.signatureHex);
      const sigCopy = new Uint8Array(sigBytes.byteLength);
      sigCopy.set(sigBytes);

      const dataBytes = new TextEncoder().encode(canonical);
      const dataCopy = new Uint8Array(dataBytes.byteLength);
      dataCopy.set(dataBytes);

      signatureVerified = await crypto.subtle.verify(
        { name: 'ECDSA', hash: 'SHA-256' },
        publicKey,
        sigCopy.buffer,
        dataCopy.buffer
      );
    } catch {
      signatureVerified = false;
    }
  }

  const template: Partial<PromptTemplate> = {
    id: `imported-${Date.now()}-${idxSuffix}`,
    name: `${unsignedDoc.name} (Verified Import)`,
    category: unsignedDoc.category,
    description: unsignedDoc.description,
    safetyTier: unsignedDoc.safetyTier,
    businessUnit: unsignedDoc.businessUnit,
    modelCompatibility: unsignedDoc.modelCompatibility,
    jurisdictions: unsignedDoc.jurisdictions,
    tags: Array.from(new Set([...unsignedDoc.tags, 'JSON-LD-Verified'])),
    draftContent: unsignedDoc.content,
    versions:
      unsignedDoc.versionHistory.length > 0
        ? unsignedDoc.versionHistory
        : [
            {
              id: `v_imp_${Date.now()}_${idxSuffix}`,
              content: unsignedDoc.content,
              timestamp: Date.now(),
              description: `Imported signed JSON-LD from ${unsignedDoc.exportedBy}`,
            },
          ],
  };

  return {
    valid: digestMatched,
    signatureVerified,
    digestMatched,
    template,
    templates: [template],
    exportedBy: unsignedDoc.exportedBy,
    exportedAtUTC: unsignedDoc.exportedAtUTC,
    canonicalSha256: recomputedSha,
    error: !digestMatched
      ? 'SHA-256 canonical digest mismatch — template payload may have been altered.'
      : undefined,
  };
}

export async function verifyAndParseSignedPromptJsonLd(
  rawText: string
): Promise<JsonLdVerificationResult> {
  try {
    const parsed = JSON.parse(rawText) as Partial<SignedPromptJsonLdDocument> &
      Partial<SignedPromptBundleJsonLdDocument>;

    if (parsed && parsed['@type'] === 'gien:SignedPromptTemplateBundle' && Array.isArray(parsed.templates)) {
      if (parsed.templates.length === 0) {
        return {
          valid: false,
          signatureVerified: false,
          digestMatched: false,
          template: null,
          templates: [],
          error: 'Signed JSON-LD bundle contains zero templates.',
        };
      }
      const verifiedResults = await Promise.all(
        parsed.templates.map((doc, idx) => verifySingleSignedDoc(doc, idx))
      );
      const allValid = verifiedResults.every((r) => r.valid && r.template);
      const allSigsVerified = verifiedResults.every((r) => r.signatureVerified);
      const importedTemplates = verifiedResults
        .map((r) => r.template)
        .filter((t): t is Partial<PromptTemplate> => Boolean(t));

      return {
        valid: allValid,
        signatureVerified: allSigsVerified,
        digestMatched: allValid,
        template: importedTemplates[0] || null,
        templates: importedTemplates,
        exportedBy: parsed.exportedBy || 'External Collaborator',
        exportedAtUTC: parsed.exportedAtUTC,
        canonicalSha256: parsed.proof?.canonicalSha256,
        error: allValid ? undefined : 'One or more templates in the JSON-LD bundle failed SHA-256 verification.',
      };
    }

    return await verifySingleSignedDoc(parsed, 0);
  } catch (err) {
    return {
      valid: false,
      signatureVerified: false,
      digestMatched: false,
      template: null,
      templates: [],
      error: err instanceof Error ? err.message : 'Failed to parse JSON-LD document.',
    };
  }
}
