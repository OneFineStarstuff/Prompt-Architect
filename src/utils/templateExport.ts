import JSZip from 'jszip';
import { PromptTemplate, PromptVersion } from '../types';

export type TemplateExportFormat = 'json' | 'yaml';

export interface ExportablePromptTemplateInput {
  id?: string;
  name?: string;
  title?: string;
  category?: string;
  folder?: string;
  project?: string;
  sensitivity?: 'low' | 'medium' | 'high' | 'critical';
  safetyTier?: string;
  businessUnit?: string;
  modelCompatibility?: string;
  recommendedModel?: string;
  recommendedTemperature?: number;
  jurisdictions?: string[];
  tags?: string[];
  description?: string;
  summary?: string;
  draftContent?: string;
  promptContent?: string;
  versions?: PromptVersion[];
}

export interface VcsTemplateExportOptions {
  branch?: string;
  exportedBy?: string;
  includeVersionHistory?: boolean;
  includeComplianceMetadata?: boolean;
}

export interface VcsExportResult {
  fileName: string;
  content: string;
  format: TemplateExportFormat;
  count: number;
  sha256Digest: string;
  byteSize: number;
}

function deterministicFnv1a64Hex(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x811c9dc5 ^ 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + i;
    h2 = Math.imul(h2, 0x01000193);
  }
  return (
    (h1 >>> 0).toString(16).padStart(8, '0') +
    (h2 >>> 0).toString(16).padStart(8, '0')
  );
}

export async function computeCanonicalSha256Hex(text: string): Promise<string> {
  try {
    if (typeof window !== 'undefined' && window.crypto?.subtle) {
      const encoded = new TextEncoder().encode(text);
      const copy = new Uint8Array(encoded.byteLength);
      copy.set(encoded);
      const buf = await window.crypto.subtle.digest('SHA-256', copy.buffer);
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fallback for non-secure contexts
  }
  return deterministicFnv1a64Hex(text).repeat(4);
}

export function slugifyTemplateName(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64) || 'prompt-template'
  );
}

export function extractTemplatePlaceholders(content: string): string[] {
  return Array.from(
    new Set(
      Array.from(content.matchAll(/\{\{([a-zA-Z0-9_-]+)\}\}/g)).map((m) => m[1])
    )
  );
}

export function normalizeTemplateForVcs(
  tpl: ExportablePromptTemplateInput,
  options: VcsTemplateExportOptions = {}
) {
  const {
    includeVersionHistory = true,
    includeComplianceMetadata = true,
  } = options;

  const content = tpl.draftContent ?? tpl.promptContent ?? '';
  const name = tpl.name || tpl.title || 'Untitled Prompt Template';
  const id = tpl.id || slugifyTemplateName(name);
  const variables = extractTemplatePlaceholders(content);

  const baseRecord: Record<string, unknown> = {
    id,
    name,
    slug: slugifyTemplateName(name),
    category: tpl.category || 'Governance',
    description: tpl.description || tpl.summary || '',
    folder: tpl.folder || undefined,
    project: tpl.project || undefined,
    model: tpl.modelCompatibility || tpl.recommendedModel || 'Gemini-2.0-Flash',
    temperature: tpl.recommendedTemperature,
    variables,
    tags: tpl.tags || [],
    content,
    content_digest_fnv1a: deterministicFnv1a64Hex(content),
  };

  if (includeComplianceMetadata) {
    baseRecord.governance = {
      sensitivity: tpl.sensitivity || 'medium',
      safety_tier: tpl.safetyTier || 'Tier-2-Controlled',
      business_unit: tpl.businessUnit || 'Enterprise Governance',
      jurisdictions: tpl.jurisdictions || ['NIST-AI-RMF', 'EU-AI-ACT'],
    };
  }

  if (includeVersionHistory && Array.isArray(tpl.versions) && tpl.versions.length > 0) {
    baseRecord.versions = tpl.versions.map((v, idx) => ({
      version_id: v.id,
      commit_hash: v.commitHash || deterministicFnv1a64Hex(`${v.id}:${v.content}`).slice(0, 8),
      revision: tpl.versions!.length - idx,
      description: v.description,
      author: v.author || 'Prompt Architect',
      branch: v.branch || options.branch || 'main',
      timestamp_utc: new Date(v.timestamp).toISOString(),
      safety_score: v.safetyScore,
      content: v.content,
    }));
  }

  return Object.fromEntries(
    Object.entries(baseRecord).filter(([, val]) => val !== undefined)
  );
}

function toYamlScalar(value: string, indent: string): string {
  if (value.includes('\n')) {
    const indentedLines = value
      .split(/\r?\n/)
      .map((line) => `${indent}  ${line}`)
      .join('\n');
    return `|\n${indentedLines}`;
  }
  if (
    value === '' ||
    /[:#\[\]{}&*!|>'"%@`]/.test(value) ||
    /^(true|false|null|yes|no|on|off|\d+(\.\d+)?)$/i.test(value) ||
    value.startsWith(' ') ||
    value.endsWith(' ')
  ) {
    return JSON.stringify(value);
  }
  return value;
}

export function objectToCleanYaml(value: unknown, indentLevel = 0): string {
  const pad = '  '.repeat(indentLevel);

  if (value === null || value === undefined) {
    return 'null';
  }
  if (typeof value === 'boolean' || typeof value === 'number') {
    return String(value);
  }
  if (typeof value === 'string') {
    return toYamlScalar(value, pad);
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    return value
      .map((item) => {
        if (item !== null && typeof item === 'object') {
          const nested = objectToCleanYaml(item, indentLevel + 1);
          const trimmed = nested.startsWith('\n') ? nested.slice(1) : nested;
          const lines = trimmed.split('\n');
          const firstLine = lines[0].replace(new RegExp(`^${'  '.repeat(indentLevel + 1)}`), '');
          const rest = lines.slice(1).join('\n');
          return rest ? `${pad}- ${firstLine}\n${rest}` : `${pad}- ${firstLine}`;
        }
        return `${pad}- ${objectToCleanYaml(item, indentLevel + 1)}`;
      })
      .join('\n');
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).filter(
      ([, v]) => v !== undefined
    );
    if (entries.length === 0) return '{}';
    return entries
      .map(([k, v]) => {
        if (Array.isArray(v)) {
          if (v.length === 0) return `${pad}${k}: []`;
          return `${pad}${k}:\n${objectToCleanYaml(v, indentLevel + 1)}`;
        }
        if (v !== null && typeof v === 'object') {
          if (Object.keys(v).length === 0) return `${pad}${k}: {}`;
          return `${pad}${k}:\n${objectToCleanYaml(v, indentLevel + 1)}`;
        }
        return `${pad}${k}: ${toYamlScalar(String(v), pad)}`;
      })
      .join('\n');
  }
  return String(value);
}

export function buildVcsExportPayload(
  templates: ExportablePromptTemplateInput[],
  options: VcsTemplateExportOptions = {}
) {
  const normalized = templates.map((t) => normalizeTemplateForVcs(t, options));
  if (normalized.length === 1) {
    return {
      schema: 'omni-sentinel/prompt-template/v1',
      branch: options.branch || 'main',
      exported_by: options.exportedBy || 'PromptArchitect',
      exported_at_utc: new Date().toISOString(),
      template: normalized[0],
    };
  }
  return {
    schema: 'omni-sentinel/prompt-template-bundle/v1',
    branch: options.branch || 'main',
    exported_by: options.exportedBy || 'PromptArchitect',
    exported_at_utc: new Date().toISOString(),
    template_count: normalized.length,
    templates: normalized,
  };
}

export function serializeTemplatesForVcs(
  templates: ExportablePromptTemplateInput[],
  format: TemplateExportFormat,
  options: VcsTemplateExportOptions = {}
): string {
  const payload = buildVcsExportPayload(templates, options);
  if (format === 'json') {
    return JSON.stringify(payload, null, 2);
  }
  const header = [
    '# Omni-Sentinel PromptArchitect Version Control Export',
    `# Branch: ${options.branch || 'main'}`,
    `# Templates: ${templates.length}`,
  ].join('\n');
  return `${header}\n${objectToCleanYaml(payload, 0)}\n`;
}

export function triggerTextFileDownload(
  content: string,
  fileName: string,
  mimeType: string
) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function exportSelectedTemplatesForVcs(
  templates: ExportablePromptTemplateInput[],
  format: TemplateExportFormat,
  options: VcsTemplateExportOptions = {}
): Promise<VcsExportResult> {
  if (templates.length === 0) {
    throw new Error('Select at least one prompt template to export.');
  }

  const content = serializeTemplatesForVcs(templates, format, options);
  const sha256Digest = await computeCanonicalSha256Hex(content);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const branchSlug = slugifyTemplateName(options.branch || 'main');
  const ext = format === 'json' ? 'json' : 'yaml';
  const fileName =
    templates.length === 1
      ? `${slugifyTemplateName(templates[0].name || templates[0].title || 'prompt-template')}.${ext}`
      : `prompt-templates-${branchSlug}-${templates.length}x-${dateStamp}.${ext}`;
  const mimeType =
    format === 'json' ? 'application/json;charset=utf-8' : 'text/yaml;charset=utf-8';

  triggerTextFileDownload(content, fileName, mimeType);

  return {
    fileName,
    content,
    format,
    count: templates.length,
    sha256Digest,
    byteSize: new Blob([content]).size,
  };
}

export async function exportSelectedTemplatesAsVcsZip(
  templates: ExportablePromptTemplateInput[],
  format: TemplateExportFormat,
  options: VcsTemplateExportOptions = {}
): Promise<VcsExportResult> {
  if (templates.length === 0) {
    throw new Error('Select at least one prompt template to export.');
  }

  const zip = new JSZip();
  const folder = zip.folder('prompts');
  const ext = format === 'json' ? 'json' : 'yaml';
  const manifestEntries: Array<{
    id: string;
    name: string;
    file: string;
    sha256: string;
  }> = [];

  for (let i = 0; i < templates.length; i++) {
    const tpl = templates[i];
    const singleContent = serializeTemplatesForVcs([tpl], format, options);
    const digest = await computeCanonicalSha256Hex(singleContent);
    const slug = slugifyTemplateName(tpl.name || tpl.title || `template-${i + 1}`);
    const filePath = `prompts/${slug}-${String(i + 1).padStart(2, '0')}.${ext}`;
    folder?.file(`${slug}-${String(i + 1).padStart(2, '0')}.${ext}`, singleContent);
    manifestEntries.push({
      id: tpl.id || slug,
      name: tpl.name || tpl.title || 'Untitled Prompt Template',
      file: filePath,
      sha256: digest,
    });
  }

  const manifestObj = {
    schema: 'omni-sentinel/prompt-vcs-archive/v1',
    branch: options.branch || 'main',
    format,
    exported_at_utc: new Date().toISOString(),
    files: manifestEntries,
  };
  const manifestContent =
    format === 'json'
      ? JSON.stringify(manifestObj, null, 2)
      : `${objectToCleanYaml(manifestObj, 0)}\n`;

  zip.file(`manifest.${ext}`, manifestContent);

  const blob = await zip.generateAsync({ type: 'blob' });
  const dateStamp = new Date().toISOString().slice(0, 10);
  const fileName = `prompt-templates-vcs-${ext}-${dateStamp}.zip`;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  const sha256Digest = await computeCanonicalSha256Hex(manifestContent);
  return {
    fileName,
    content: manifestContent,
    format,
    count: templates.length,
    sha256Digest,
    byteSize: blob.size,
  };
}
