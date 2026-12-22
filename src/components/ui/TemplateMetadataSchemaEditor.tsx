import React, { useEffect, useMemo, useState } from 'react';
import {
  Tag,
  Plus,
  Trash2,
  Save,
  Copy,
  CheckCircle2,
  Download,
  Shield,
  FolderKanban,
} from 'lucide-react';

export type SensitivityLevel = 'PUBLIC' | 'INTERNAL' | 'CONFIDENTIAL' | 'RESTRICTED';

export interface TemplateMetadataSchema {
  templateKey: string;
  project: string;
  sensitivity: SensitivityLevel;
  ownerTeam: string;
  dataClassification: string;
  retentionPolicy: string;
  jurisdictions: string[];
  tags: string[];
  customFields: Array<{ key: string; value: string }>;
  updatedAt: string;
}

const STORAGE_KEY = 'sentinel_template_metadata_v1';

const SENSITIVITY_STYLES: Record<SensitivityLevel, string> = {
  PUBLIC: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  INTERNAL: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300',
  CONFIDENTIAL: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  RESTRICTED: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
};

const JURISDICTION_OPTIONS = ['EU-AI-ACT', 'DORA', 'NIST-AI-RMF', 'ISO-42001', 'SEC-17A-4', 'GDPR', 'SOC-2'];

interface TemplateMetadataSchemaEditorProps {
  templateId?: string | null;
  templateName?: string;
  onMetadataChange?: (meta: TemplateMetadataSchema) => void;
}

function loadSavedRecord(key: string): Partial<TemplateMetadataSchema> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, Partial<TemplateMetadataSchema>>;
    return map[key] || null;
  } catch {
    return null;
  }
}

function persistRecord(meta: TemplateMetadataSchema) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, TemplateMetadataSchema>) : {};
    map[meta.templateKey] = meta;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // localStorage quota or private mode
  }
}

export const TemplateMetadataSchemaEditor: React.FC<TemplateMetadataSchemaEditorProps> = ({
  templateId,
  templateName = 'Active Draft',
  onMetadataChange,
}) => {
  const templateKey = templateId || `draft:${templateName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  const [project, setProject] = useState('Omni-Sentinel Core Governance');
  const [sensitivity, setSensitivity] = useState<SensitivityLevel>('CONFIDENTIAL');
  const [ownerTeam, setOwnerTeam] = useState('AI Safety & Compliance Engineering');
  const [dataClassification, setDataClassification] = useState('Regulatory Evidence / Non-PII');
  const [retentionPolicy, setRetentionPolicy] = useState('SEC 17a-4 WORM · 7 Years');
  const [jurisdictions, setJurisdictions] = useState<string[]>(['EU-AI-ACT', 'DORA', 'NIST-AI-RMF']);
  const [tags, setTags] = useState<string[]>(['frontier-eval', 'oscal-1.2.3', 'hitl-required']);
  const [newTag, setNewTag] = useState('');
  const [customFields, setCustomFields] = useState<Array<{ key: string; value: string }>>([
    { key: 'review_cadence', value: 'Quarterly' },
    { key: 'risk_tier', value: 'HIGH' },
  ]);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const existing = loadSavedRecord(templateKey);
    if (!existing) return;
    if (existing.project) setProject(existing.project);
    if (existing.sensitivity) setSensitivity(existing.sensitivity);
    if (existing.ownerTeam) setOwnerTeam(existing.ownerTeam);
    if (existing.dataClassification) setDataClassification(existing.dataClassification);
    if (existing.retentionPolicy) setRetentionPolicy(existing.retentionPolicy);
    if (Array.isArray(existing.jurisdictions)) setJurisdictions(existing.jurisdictions);
    if (Array.isArray(existing.tags)) setTags(existing.tags);
    if (Array.isArray(existing.customFields)) setCustomFields(existing.customFields);
  }, [templateKey]);

  const schemaObject = useMemo<TemplateMetadataSchema>(
    () => ({
      templateKey,
      project,
      sensitivity,
      ownerTeam,
      dataClassification,
      retentionPolicy,
      jurisdictions,
      tags,
      customFields: customFields.filter((f) => f.key.trim()),
      updatedAt: new Date().toISOString(),
    }),
    [templateKey, project, sensitivity, ownerTeam, dataClassification, retentionPolicy, jurisdictions, tags, customFields]
  );

  const schemaJson = useMemo(
    () =>
      JSON.stringify(
        {
          $schema: 'https://sentinel.governance/schemas/template-metadata-v2.4.json',
          templateName,
          ...schemaObject,
          attributes: Object.fromEntries(schemaObject.customFields.map((f) => [f.key.trim(), f.value])),
        },
        null,
        2
      ),
    [schemaObject, templateName]
  );

  const toggleJurisdiction = (fw: string) => {
    setJurisdictions((prev) => (prev.includes(fw) ? prev.filter((j) => j !== fw) : [...prev, fw]));
  };

  const addTag = () => {
    const cleaned = newTag.trim().toLowerCase().replace(/[^a-z0-9._-]+/g, '-');
    if (!cleaned || tags.includes(cleaned)) return;
    setTags((prev) => [...prev, cleaned]);
    setNewTag('');
  };

  const handleSave = () => {
    persistRecord(schemaObject);
    onMetadataChange?.(schemaObject);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(schemaJson);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleDownload = () => {
    const blob = new Blob([schemaJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${templateName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.metadata-schema.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <Tag className="h-4 w-4 text-cyan-400" />
              <h3 className="text-sm font-semibold text-white">Tagging &amp; Metadata Schema Editor</h3>
              <span className={`rounded border px-2 py-0.5 text-[10px] font-mono font-bold ${SENSITIVITY_STYLES[sensitivity]}`}>
                {sensitivity}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Classify <strong className="text-slate-200">{templateName}</strong> by project, sensitivity tier, regulatory scope, and structured custom attributes.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSave}
              className="flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer"
            >
              {savedNotice ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
              {savedNotice ? 'Saved Schema' : 'Save Metadata'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              JSON
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Form Controls */}
        <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4 lg:col-span-7">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="flex items-center gap-1 text-[11px] font-medium text-slate-300">
                <FolderKanban className="h-3.5 w-3.5 text-cyan-400" />
                Project Classification
              </label>
              <input
                type="text"
                value={project}
                onChange={(e) => setProject(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="flex items-center gap-1 text-[11px] font-medium text-slate-300">
                <Shield className="h-3.5 w-3.5 text-amber-400" />
                Sensitivity Level
              </label>
              <select
                value={sensitivity}
                onChange={(e) => setSensitivity(e.target.value as SensitivityLevel)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
              >
                <option value="PUBLIC">PUBLIC — Open / Non-sensitive</option>
                <option value="INTERNAL">INTERNAL — Organization-wide</option>
                <option value="CONFIDENTIAL">CONFIDENTIAL — Restricted Team</option>
                <option value="RESTRICTED">RESTRICTED — Regulated / Audit-Locked</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-medium text-slate-300">Owner Team</label>
              <input
                type="text"
                value={ownerTeam}
                onChange={(e) => setOwnerTeam(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-300">Data Classification</label>
              <input
                type="text"
                value={dataClassification}
                onChange={(e) => setDataClassification(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-300">Retention / Archival Policy</label>
            <input
              type="text"
              value={retentionPolicy}
              onChange={(e) => setRetentionPolicy(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>

          {/* Jurisdictions */}
          <div>
            <div className="text-[11px] font-medium text-slate-300 mb-1.5">Jurisdiction &amp; Regulatory Scope</div>
            <div className="flex flex-wrap gap-1.5">
              {JURISDICTION_OPTIONS.map((fw) => {
                const active = jurisdictions.includes(fw);
                return (
                  <button
                    key={fw}
                    type="button"
                    onClick={() => toggleJurisdiction(fw)}
                    className={`rounded-md border px-2.5 py-1 text-[11px] font-mono transition cursor-pointer ${
                      active
                        ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                        : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {fw}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tags */}
          <div>
            <div className="text-[11px] font-medium text-slate-300 mb-1.5">Taxonomy Tags</div>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-950 px-2 py-0.5 text-[11px] font-mono text-cyan-300"
                >
                  #{tag}
                  <button
                    type="button"
                    onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
                    className="text-slate-500 hover:text-rose-400 cursor-pointer"
                    aria-label={`Remove tag ${tag}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag();
                  }
                }}
                placeholder="Add tag (e.g. prod-tier-1)"
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white focus:border-cyan-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={addTag}
                className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
          </div>

          {/* Custom Key-Value Schema Fields */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-medium text-slate-300">Custom Schema Attributes</span>
              <button
                type="button"
                onClick={() => setCustomFields((prev) => [...prev, { key: '', value: '' }])}
                className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
              >
                <Plus className="h-3 w-3" /> Add Field
              </button>
            </div>
            <div className="space-y-2">
              {customFields.map((field, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="key"
                    value={field.key}
                    onChange={(e) =>
                      setCustomFields((prev) =>
                        prev.map((f, i) => (i === idx ? { ...f, key: e.target.value } : f))
                      )
                    }
                    className="w-2/5 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-cyan-300 focus:border-cyan-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="value"
                    value={field.value}
                    onChange={(e) =>
                      setCustomFields((prev) =>
                        prev.map((f, i) => (i === idx ? { ...f, value: e.target.value } : f))
                      )
                    }
                    className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-cyan-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setCustomFields((prev) => prev.filter((_, i) => i !== idx))}
                    className="rounded-lg border border-rose-900/50 bg-rose-950/30 p-1.5 text-rose-400 hover:text-rose-200 cursor-pointer"
                    aria-label="Remove custom field"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live Schema Preview */}
        <div className="flex flex-col rounded-xl border border-slate-800 bg-slate-900/60 p-4 lg:col-span-5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-white">Live Metadata JSON Schema</span>
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              {copied ? <CheckCircle2 className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="flex-1 max-h-[420px] overflow-auto rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-[11px] leading-relaxed text-emerald-200 whitespace-pre-wrap">
            {schemaJson}
          </pre>
        </div>
      </div>
    </div>
  );
};
