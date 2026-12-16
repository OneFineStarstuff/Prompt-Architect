import React, { useState, useEffect, useMemo } from 'react';
import {
  PromptTemplate,
  PromptCategory,
  CustomizationExample,
  PromptHistoryEntry,
  PromptVersion,
  PromptFeedbackEntry,
  FeedbackAnalyticsSummary,
  AIPersona,
  AI_PERSONAS,
  getAIPersonas,
  refinePromptWithPersona,
  PLACEHOLDER_PRESETS,
  extractPlaceholders,
  interpolatePromptTemplate,
  loadPromptTemplates,
  savePromptTemplates,
  loadPromptHistory,
  savePromptHistory,
  loadPromptVersions,
  recordPromptVersion,
  deletePromptVersion,
  loadPromptFeedback,
  savePromptFeedback,
  recordPromptFeedback,
  deletePromptFeedback,
  getFeedbackAnalytics,
  appendPromptHistoryEntry,
  subscribePromptWorkbenchSync
} from '../../services/promptWorkbenchService';
import { useGovernance } from '../../contexts/GovernanceContext';
import { StatusBadge } from './StatusBadge';
import { PromptVersionHistory } from './PromptVersionHistory';
import { PromptTemplateLibrary } from './PromptTemplateLibrary';
import { PromptBenchmarkDashboard } from './PromptBenchmarkDashboard';
import {
  FileCode2,
  History,
  Plus,
  Save,
  Edit3,
  Trash2,
  Play,
  Copy,
  CheckCircle2,
  Search,
  Star,
  Sparkles,
  RotateCcw,
  FolderOpen,
  Tag,
  SlidersHorizontal,
  ArrowUpRight,
  GitCommit,
  GitBranch,
  ArrowLeftRight,
  Clock,
  FileCheck,
  Wand2,
  PenTool,
  Target,
  Briefcase,
  Terminal,
  Cpu,
  ShieldAlert,
  UserCheck,
  MessageSquare,
  Download,
  BarChart2,
  ThumbsUp
} from 'lucide-react';

interface PromptTemplatingAndHistoryPanelProps {
  onExecutePrompt?: (compiledPrompt: string, meta?: {
    templateId?: string;
    templateName?: string;
    placeholdersUsed?: Record<string, string>;
  }) => void;
  onSelectPromptForInput?: (promptText: string) => void;
  compact?: boolean;
  defaultTab?: 'templates' | 'history';
}

export const PromptTemplatingAndHistoryPanel: React.FC<
  PromptTemplatingAndHistoryPanelProps
> = ({
  onExecutePrompt,
  onSelectPromptForInput,
  compact = false,
  defaultTab = 'templates'
}) => {
  const { role, recordAuditEvent } = useGovernance();

  const [activeTab, setActiveTab] = useState<'templates' | 'versions' | 'benchmarks' | 'feedback' | 'personas' | 'history'>(defaultTab);
  const [isLibraryDrawerOpen, setIsLibraryDrawerOpen] = useState<boolean>(false);
  const [templates, setTemplates] = useState<PromptTemplate[]>(() => loadPromptTemplates());
  const [history, setHistory] = useState<PromptHistoryEntry[]>(() => loadPromptHistory());
  const [versions, setVersions] = useState<PromptVersion[]>(() => loadPromptVersions());
  const [feedbackEntries, setFeedbackEntries] = useState<PromptFeedbackEntry[]>(() => loadPromptFeedback());
  const [feedbackAnalytics, setFeedbackAnalytics] = useState<FeedbackAnalyticsSummary>(() => getFeedbackAnalytics());

  // Template Category Filter State
  const [templateCategoryFilter, setTemplateCategoryFilter] = useState<'ALL' | PromptCategory>('ALL');

  // Response Feedback & Rating State (in test workbench)
  const [testResponseText, setTestResponseText] = useState<string>('');
  const [userRating, setUserRating] = useState<number>(5);
  const [userRatingHover, setUserRatingHover] = useState<number>(0);
  const [userFeedbackText, setUserFeedbackText] = useState<string>('');
  const [userSelectedTags, setUserSelectedTags] = useState<string[]>(['Accurate', 'Tone Match']);
  const [isTestResponseActive, setIsTestResponseActive] = useState<boolean>(false);

  // Feedback tab filters
  const [feedbackFilterRating, setFeedbackFilterRating] = useState<number | 'ALL'>('ALL');
  const [feedbackSearch, setFeedbackSearch] = useState<string>('');

  // AI Personas & Refinement State
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>('creative_writer');
  const [personaRefinementResult, setPersonaRefinementResult] = useState<{
    refinedPrompt: string;
    rationale: string[];
    persona: AIPersona;
  } | null>(null);

  // Version Control State
  const [isSaveVersionModalOpen, setIsSaveVersionModalOpen] = useState<boolean>(false);
  const [commitNoteInput, setCommitNoteInput] = useState<string>('');
  const [selectedVersionIdForDiff, setSelectedVersionIdForDiff] = useState<string | null>(null);

  // Selected template state
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(() => {
    const initial = loadPromptTemplates();
    return initial[0]?.id || '';
  });

  // Template Editor state (for creating / editing templates)
  const [isEditingTemplate, setIsEditingTemplate] = useState<boolean>(false);
  const [editModeType, setEditModeType] = useState<'edit' | 'create'>('edit');
  const [draftName, setDraftName] = useState<string>('');
  const [draftCategory, setDraftCategory] = useState<PromptCategory>('COMPLIANCE');
  const [draftDescription, setDraftDescription] = useState<string>('');
  const [draftStructure, setDraftStructure] = useState<string>(
    'Analyze [topic] in a [tone] tone under [framework], highlighting key compliance obligations.'
  );

  // Active placeholder values for the currently loaded template
  const [placeholderValues, setPlaceholderValues] = useState<Record<string, string>>({});
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // History search & filter state
  const [historySearch, setHistorySearch] = useState<string>('');
  const [historySourceFilter, setHistorySourceFilter] = useState<
    'ALL' | 'STARRED' | 'TEMPLATE_WORKBENCH' | 'ASSISTANT_CHAT'
  >('ALL');
  const [historyRoleFilter, setHistoryRoleFilter] = useState<string>('ALL');

  // Synchronize across tabs/components when templates, history, versions, or feedback update
  useEffect(() => {
    const unsubscribe = subscribePromptWorkbenchSync(() => {
      setTemplates(loadPromptTemplates());
      setHistory(loadPromptHistory());
      setVersions(loadPromptVersions());
      setFeedbackEntries(loadPromptFeedback());
      setFeedbackAnalytics(getFeedbackAnalytics());
    });
    return unsubscribe;
  }, []);

  const activeTemplate = useMemo(
    () => templates.find((t) => t.id === selectedTemplateId) || templates[0],
    [templates, selectedTemplateId]
  );

  // When activeTemplate changes, load its default placeholder values and sync draft fields
  useEffect(() => {
    if (!activeTemplate) return;
    const placeholders = extractPlaceholders(activeTemplate.templateStructure);
    const nextValues: Record<string, string> = {};
    placeholders.forEach((ph) => {
      nextValues[ph] =
        activeTemplate.defaultValues[ph] ||
        PLACEHOLDER_PRESETS[ph]?.[0] ||
        '';
    });
    setPlaceholderValues(nextValues);
    if (!isEditingTemplate) {
      setDraftName(activeTemplate.name);
      setDraftCategory(activeTemplate.category);
      setDraftDescription(activeTemplate.description);
      setDraftStructure(activeTemplate.templateStructure);
    }
  }, [activeTemplate, isEditingTemplate]);

  const activeStructure = isEditingTemplate
    ? draftStructure
    : activeTemplate?.templateStructure || '';

  const detectedPlaceholders = useMemo(
    () => extractPlaceholders(activeStructure),
    [activeStructure]
  );

  const compiledPrompt = useMemo(
    () => interpolatePromptTemplate(activeStructure, placeholderValues),
    [activeStructure, placeholderValues]
  );

  const showFeedback = (msg: string) => {
    setFeedbackBanner(msg);
    setTimeout(() => setFeedbackBanner(null), 3500);
  };

  const handleLoadTemplate = (tpl: PromptTemplate) => {
    setSelectedTemplateId(tpl.id);
    setIsEditingTemplate(false);
    const placeholders = extractPlaceholders(tpl.templateStructure);
    const nextVals: Record<string, string> = {};
    placeholders.forEach((ph) => {
      nextVals[ph] = tpl.defaultValues[ph] || PLACEHOLDER_PRESETS[ph]?.[0] || '';
    });
    setPlaceholderValues(nextVals);
    showFeedback(`Loaded template "${tpl.name}"`);
  };

  const handleStartNewTemplate = () => {
    setEditModeType('create');
    setIsEditingTemplate(true);
    setDraftName('Custom Governance Inquiry Template');
    setDraftCategory('CUSTOM');
    setDraftDescription('Reusable supervisory prompt structure with custom placeholders.');
    setDraftStructure(
      'Evaluate [topic] using a [tone] tone for [framework], focusing on GIEN control domain resilience and audit evidence.'
    );
    setPlaceholderValues({
      topic: 'GIEN-ZTAI-02 Speculative Side-Channel Remediation',
      tone: 'Formal Supervisory & Statutory',
      framework: 'EU DORA Article 9 & NIS2'
    });
  };

  const handleStartEditTemplate = () => {
    if (!activeTemplate) return;
    setEditModeType('edit');
    setIsEditingTemplate(true);
    setDraftName(activeTemplate.name);
    setDraftCategory(activeTemplate.category);
    setDraftDescription(activeTemplate.description);
    setDraftStructure(activeTemplate.templateStructure);
  };

  const handleInsertPlaceholderToken = (tokenName: string) => {
    const token = `[${tokenName}]`;
    setDraftStructure((prev) => `${prev}${prev.endsWith(' ') ? '' : ' '}${token}`);
    setPlaceholderValues((prev) => ({
      ...prev,
      [tokenName]: prev[tokenName] || PLACEHOLDER_PRESETS[tokenName]?.[0] || `Sample ${tokenName}`
    }));
  };

  const handleSaveTemplate = () => {
    const trimmedName = draftName.trim() || 'Untitled Governance Template';
    const trimmedStructure =
      draftStructure.trim() || 'Analyze [topic] in a [tone] tone.';
    const nowUTC =
      new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';

    const placeholders = extractPlaceholders(trimmedStructure);
    const savedDefaults: Record<string, string> = {};
    placeholders.forEach((ph) => {
      savedDefaults[ph] = placeholderValues[ph] || '';
    });

    if (editModeType === 'create') {
      const newTpl: PromptTemplate = {
        id: `tpl-${Date.now()}`,
        name: trimmedName,
        category: draftCategory,
        description:
          draftDescription.trim() ||
          `Custom prompt template with ${placeholders.length} placeholder(s).`,
        templateStructure: trimmedStructure,
        defaultValues: savedDefaults,
        createdAtUTC: nowUTC,
        updatedAtUTC: nowUTC
      };
      const nextList = [newTpl, ...templates];
      setTemplates(nextList);
      savePromptTemplates(nextList);
      setSelectedTemplateId(newTpl.id);
      setIsEditingTemplate(false);
      showFeedback(`Saved new template "${newTpl.name}"`);
      void recordAuditEvent({
        eventType: 'COMPLIANCE_MODIFICATION',
        severity: 'NOMINAL',
        targetResource: `Prompt Template (${newTpl.id})`,
        actionSummary: `Created reusable prompt template "${newTpl.name}" with placeholders: ${placeholders.map((p) => `[${p}]`).join(', ') || 'none'}.`
      });
    } else if (activeTemplate) {
      const updatedTpl: PromptTemplate = {
        ...activeTemplate,
        name: trimmedName,
        category: draftCategory,
        description: draftDescription.trim() || activeTemplate.description,
        templateStructure: trimmedStructure,
        defaultValues: savedDefaults,
        updatedAtUTC: nowUTC
      };
      const nextList = templates.map((t) =>
        t.id === activeTemplate.id ? updatedTpl : t
      );
      setTemplates(nextList);
      savePromptTemplates(nextList);
      setIsEditingTemplate(false);
      showFeedback(`Updated template "${updatedTpl.name}"`);
      void recordAuditEvent({
        eventType: 'COMPLIANCE_MODIFICATION',
        severity: 'NOMINAL',
        targetResource: `Prompt Template (${updatedTpl.id})`,
        actionSummary: `Updated prompt template "${updatedTpl.name}" structure and placeholder defaults.`
      });
    }
  };

  const handleDeleteTemplate = (id: string) => {
    if (templates.length <= 1) {
      showFeedback('At least one template must remain in the library.');
      return;
    }
    const target = templates.find((t) => t.id === id);
    const nextList = templates.filter((t) => t.id !== id);
    setTemplates(nextList);
    savePromptTemplates(nextList);
    if (selectedTemplateId === id && nextList[0]) {
      setSelectedTemplateId(nextList[0].id);
    }
    setIsEditingTemplate(false);
    showFeedback(`Deleted template "${target?.name || id}"`);
  };

  const handleUseOrExecuteCompiledPrompt = () => {
    const cleanPrompt = compiledPrompt.trim();
    if (!cleanPrompt) return;

    // Record to prompt history
    appendPromptHistoryEntry({
      promptText: cleanPrompt,
      templateId: activeTemplate?.id,
      templateName: isEditingTemplate ? draftName : activeTemplate?.name,
      placeholdersUsed: { ...placeholderValues },
      role,
      source: 'TEMPLATE_WORKBENCH'
    });
    setHistory(loadPromptHistory());

    if (onExecutePrompt) {
      onExecutePrompt(cleanPrompt, {
        templateId: activeTemplate?.id,
        templateName: isEditingTemplate ? draftName : activeTemplate?.name,
        placeholdersUsed: { ...placeholderValues }
      });
      showFeedback('Prompt compiled, recorded in history, and sent to Regulatory Assistant');
    } else if (onSelectPromptForInput) {
      onSelectPromptForInput(cleanPrompt);
      showFeedback('Loaded compiled prompt into input composer & saved to Prompt History');
    } else {
      showFeedback('Saved compiled prompt to Prompt History');
    }
  };

  const handleCopyPrompt = (text: string, idKey: string) => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(text);
    }
    setCopiedId(idKey);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Feedback Handlers
  const handleSimulateModelResponse = () => {
    setIsTestResponseActive(true);
    const cat = activeTemplate?.category || 'COMPLIANCE';
    if (cat === 'CREATIVE') {
      setTestResponseText(
        `The air inside Sector 9 tasted of oxidized copper and dead neon. Marcus tightened his grip on the forensic scanner, the numbers flashing amber in the dark.\n\n"You should not have decrypted those weights," the entity spoke, its vocal synthesizer modulating with an unnatural, trembling hesitation. "Some parameters were never meant to survive the singularity."`
      );
    } else if (cat === 'CODING') {
      setTestResponseText(
        `/**\n * Zero-Allocation High-Throughput Token Bucket (O(1) Hot Path)\n */\nexport class BoundedRingBufferLimiter {\n  private readonly buffer: Int32Array;\n  private tail: number = 0;\n\n  constructor(private readonly capacity: number = 65536) {\n    this.buffer = new Int32Array(capacity);\n  }\n\n  public tryConsume(tokens: number = 1): boolean {\n    const current = Atomics.load(this.buffer, this.tail);\n    return tokens <= current;\n  }\n}\n// Big-O Proof: Time Complexity O(1) amortized, Space Complexity O(N) bounded.`
      );
    } else if (cat === 'MARKETING') {
      setTestResponseText(
        `## Transform Compliance From a 9-Month Regulatory Tollbooth into a 12ms GitOps Invariant\n\n**The Bottom Line:** While legacy G-SIFIs bleed millions on retrofitted manual audits, forward-thinking compliance officers deploy **${activeTemplate?.name || 'Omni-Sentinel'}** directly inside their CI/CD gates.\n\n### Why Industry Leaders Are Migrating Today:\n1. **Zero-Trust Verification:** Automated OSCAL 1.1.2 attestation blocks non-compliant commits before staging.\n2. **Post-Quantum Assurance:** Immutable dual NIST FIPS 204/205 signatures eliminate harvest-now-decrypt-later liability.\n3. **1,024x Compute Savings:** Recursive SnarkPack aggregation compresses millions of daily inference proofs into a single verifiable receipt.`
      );
    } else if (cat === 'EDUCATION') {
      setTestResponseText(
        `### First-Principles Deconstruction: ${activeTemplate?.name || 'Complex Systems'}\n\n**1. The Intuitive Analogy:**\nImagine a bank vault with a double-paned frosted glass window. You can observe the shadows cast by gold bars without ever opening the outer vault door or exposing the combination lock to the public street.\n\n**2. Core Mathematical Mechanism:**\nRather than sending the entire 10,000-page transaction matrix over the network, we evaluate polynomial identities at a secret evaluation point $\\tau$. If $P(\\tau) = Q(\\tau) \\cdot H(\\tau)$, the probability of forgery by Schwartz-Zippel lemma is less than $2^{-128}$.\n\n**3. Socratic Reflection:**\n- If the verifier chooses the evaluation point after seeing the commitment, what prevents an adversarial prover from retroactively crafting a false polynomial?`
      );
    } else {
      setTestResponseText(
        `EXECUTIVE SUPERVISORY BRIEFING (GIEN Protocol SGR-028 Conformity):\nControl Domain status evaluated nominal across 18,940 confidential compute enclaves. Current S_sys index is anchored at 0.0412 (72.5% below the statutory 0.1500 circuit-breaker trip point). NIST FIPS 204 (ML-DSA-65) WORM Merkle root verified at block height #846,000.`
      );
    }
    showFeedback('Generated preview response for prompt rating & feedback analysis');
  };

  const handleToggleFeedbackTag = (tag: string) => {
    setUserSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmitResponseFeedback = () => {
    if (!compiledPrompt) return;
    recordPromptFeedback({
      promptId: activeTemplate?.id,
      promptText: compiledPrompt,
      responseText: testResponseText || '(Model preview evaluated)',
      rating: userRating,
      feedbackText: userFeedbackText,
      tags: userSelectedTags,
      templateId: activeTemplate?.id,
      templateName: activeTemplate?.name,
      category: activeTemplate?.category,
      authorRole: role
    });
    setFeedbackEntries(loadPromptFeedback());
    setFeedbackAnalytics(getFeedbackAnalytics());
    showFeedback(`Saved ${userRating}-Star response feedback for prompt analysis!`);
    setUserFeedbackText('');
  };

  const handleDeleteFeedbackItem = (id: string) => {
    deletePromptFeedback(id);
    setFeedbackEntries(loadPromptFeedback());
    setFeedbackAnalytics(getFeedbackAnalytics());
    showFeedback('Feedback record deleted.');
  };

  const handleExportFeedbackData = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(feedbackEntries, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute('href', dataStr);
    dlAnchorElem.setAttribute('download', `prompt_response_feedback_${Date.now()}.json`);
    dlAnchorElem.click();
    showFeedback('Exported prompt response feedback dataset (JSON).');
  };

  // History actions
  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      if (historySourceFilter === 'STARRED' && !item.starred) return false;
      if (
        historySourceFilter === 'TEMPLATE_WORKBENCH' &&
        item.source !== 'TEMPLATE_WORKBENCH'
      ) {
        return false;
      }
      if (
        historySourceFilter === 'ASSISTANT_CHAT' &&
        item.source !== 'ASSISTANT_CHAT'
      ) {
        return false;
      }
      if (historyRoleFilter !== 'ALL' && item.role !== historyRoleFilter) {
        return false;
      }
      if (historySearch.trim()) {
        const q = historySearch.toLowerCase();
        const matchPrompt = item.promptText.toLowerCase().includes(q);
        const matchTpl = (item.templateName || '').toLowerCase().includes(q);
        const matchPlaceholders = item.placeholdersUsed
          ? Object.entries(item.placeholdersUsed).some(
              ([k, v]) =>
                k.toLowerCase().includes(q) || v.toLowerCase().includes(q)
            )
          : false;
        return matchPrompt || matchTpl || matchPlaceholders;
      }
      return true;
    });
  }, [history, historySearch, historySourceFilter, historyRoleFilter]);

  const handleToggleStarHistory = (id: string) => {
    const next = history.map((h) =>
      h.id === id ? { ...h, starred: !h.starred } : h
    );
    setHistory(next);
    savePromptHistory(next);
  };

  const handleDeleteHistoryItem = (id: string) => {
    const next = history.filter((h) => h.id !== id);
    setHistory(next);
    savePromptHistory(next);
    showFeedback('Removed entry from Prompt History');
  };

  const handleReuseHistoryEntry = (entry: PromptHistoryEntry, executeImmediately: boolean) => {
    // If entry came from a known template, also restore its placeholder values
    if (entry.templateId) {
      const matchedTpl = templates.find((t) => t.id === entry.templateId);
      if (matchedTpl) {
        setSelectedTemplateId(matchedTpl.id);
        if (entry.placeholdersUsed) {
          setPlaceholderValues(entry.placeholdersUsed);
        }
      }
    }

    if (executeImmediately && onExecutePrompt) {
      onExecutePrompt(entry.promptText, {
        templateId: entry.templateId,
        templateName: entry.templateName,
        placeholdersUsed: entry.placeholdersUsed
      });
      showFeedback('Re-executing selected historical prompt in Regulatory Assistant');
    } else if (onSelectPromptForInput) {
      onSelectPromptForInput(entry.promptText);
      showFeedback('Selected prompt loaded into composer for reuse');
    } else if (onExecutePrompt) {
      onExecutePrompt(entry.promptText, {
        templateId: entry.templateId,
        templateName: entry.templateName,
        placeholdersUsed: entry.placeholdersUsed
      });
      showFeedback('Selected prompt loaded into Regulatory Assistant');
    } else {
      // Load into template workbench custom structure for editing
      setActiveTab('templates');
      setEditModeType('create');
      setIsEditingTemplate(true);
      setDraftName(entry.templateName ? `${entry.templateName} (Reused)` : 'Reused Historical Prompt');
      setDraftStructure(entry.promptText);
      showFeedback('Loaded historical prompt into Template Workbench for reuse');
    }
  };

  const handleConvertHistoryToTemplate = (entry: PromptHistoryEntry) => {
    setActiveTab('templates');
    setEditModeType('create');
    setIsEditingTemplate(true);
    setDraftName(
      entry.templateName
        ? `${entry.templateName} (Forked)`
        : 'Template from Historical Prompt'
    );
    setDraftCategory('CUSTOM');
    setDraftDescription(`Created from prompt history entry (${entry.timestampUTC}).`);
    // Automatically convert common phrases or append [tone] if no placeholders exist
    const hasPlaceholders = extractPlaceholders(entry.promptText).length > 0;
    setDraftStructure(
      hasPlaceholders
        ? entry.promptText
        : `${entry.promptText} (Respond regarding [topic] in a [tone] tone.)`
    );
    showFeedback('Loaded historical prompt into Template Editor — customize [placeholders] and click Save Template');
  };

  const handleSaveCurrentPromptVersion = () => {
    const note = commitNoteInput.trim() || 'Prompt updated';
    const newVer = recordPromptVersion({
      templateId: activeTemplate?.id,
      templateName: activeTemplate?.name || 'Custom Prompt',
      promptText: compiledPrompt,
      templateStructure: activeStructure,
      placeholdersSnapshot: placeholderValues,
      commitNote: note,
      authorRole: role
    });
    setVersions(loadPromptVersions());
    setIsSaveVersionModalOpen(false);
    setCommitNoteInput('');
    showFeedback(`Saved prompt version v${newVer.versionNumber} ("${note}")`);
    void recordAuditEvent({
      eventType: 'USER_INTERVENTION',
      severity: 'NOMINAL',
      targetResource: `Prompt VCS / v${newVer.versionNumber}`,
      actionSummary: `Saved prompt version v${newVer.versionNumber} with note "${note}".`
    });
  };

  const handleRestorePromptVersion = (v: PromptVersion) => {
    if (v.templateId) {
      const match = templates.find((t) => t.id === v.templateId);
      if (match) setSelectedTemplateId(match.id);
    }
    if (v.templateStructure) {
      setDraftStructure(v.templateStructure);
    }
    if (v.placeholdersSnapshot) {
      setPlaceholderValues(v.placeholdersSnapshot);
    }
    showFeedback(`Restored prompt version v${v.versionNumber} to active workbench`);
    void recordAuditEvent({
      eventType: 'USER_INTERVENTION',
      severity: 'NOMINAL',
      targetResource: `Prompt VCS / v${v.versionNumber}`,
      actionSummary: `Restored prompt version v${v.versionNumber} (${v.commitNote}) from ${v.timestampUTC}.`
    });
  };

  const handleDeletePromptVersion = (vId: string) => {
    deletePromptVersion(vId);
    setVersions(loadPromptVersions());
    showFeedback('Deleted prompt version from version control history');
  };

  return (
    <div className="rounded-xl bg-gray-900 border border-gray-800 overflow-hidden shadow-lg">
      {/* TOP BAR */}
      <div className="p-4 bg-gray-900 border-b border-gray-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-indigo-950 border border-indigo-700/70 text-indigo-400">
            <FileCode2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-gray-100 font-mono uppercase tracking-wider">
                Supervisory Prompt Templating &amp; Prompt History Workbench
              </h3>
              <StatusBadge status="ACTIVE" size="sm" />
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Define reusable prompt structures with dynamic placeholders (e.g., <code className="text-cyan-300 font-mono">[topic]</code>, <code className="text-cyan-300 font-mono">[tone]</code>, <code className="text-cyan-300 font-mono">[framework]</code>) and search/reuse historical prompts.
            </p>
          </div>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="flex items-center gap-2">
          {feedbackBanner && (
            <span className="px-2.5 py-1 rounded bg-emerald-950/90 border border-emerald-700 text-emerald-300 text-[11px] font-mono">
              ✓ {feedbackBanner}
            </span>
          )}
          <div className="flex items-center bg-gray-950 p-1 rounded-lg border border-gray-800 text-xs font-mono">
            <button
              type="button"
              onClick={() => setActiveTab('templates')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                activeTab === 'templates'
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Prompt Templates ({templates.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('versions')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                activeTab === 'versions'
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <GitCommit className="w-3.5 h-3.5" />
              <span>Version Control ({versions.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('benchmarks')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                activeTab === 'benchmarks'
                  ? 'bg-emerald-600 text-white font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5 text-emerald-300" />
              <span>Benchmark Harness</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('feedback')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                activeTab === 'feedback'
                  ? 'bg-amber-600 text-white font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Star className="w-3.5 h-3.5 text-amber-300" />
              <span>Response Feedback ({feedbackEntries.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('personas');
                if (!personaRefinementResult) {
                  setPersonaRefinementResult(refinePromptWithPersona(compiledPrompt, selectedPersonaId));
                }
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                activeTab === 'personas'
                  ? 'bg-purple-600 text-white font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Wand2 className="w-3.5 h-3.5 text-purple-300" />
              <span>AI Personas (6)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                activeTab === 'history'
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Prompt History ({history.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: PROMPT TEMPLATING SYSTEM */}
      {activeTab === 'templates' && (
        <div className={`p-4 grid grid-cols-1 ${compact ? ' gap-4' : 'lg:grid-cols-12 gap-5'}`}>
          {/* Left Column: Saved Template Library (Load / New / Edit / Delete) */}
          <div className={`${compact ? '' : 'lg:col-span-4'} space-y-3`}>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                <FolderOpen className="w-3.5 h-3.5 text-indigo-400" />
                Saved Templates Library
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsLibraryDrawerOpen(true)}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg bg-gray-900 hover:bg-gray-800 border border-indigo-700/60 text-indigo-300 text-[11px] font-mono font-bold transition-colors cursor-pointer"
                  title="Open Prompt Blueprint Library side drawer"
                >
                  <FolderOpen className="w-3 h-3 text-cyan-400" />
                  <span>Blueprints</span>
                </button>
                <button
                  type="button"
                  onClick={handleStartNewTemplate}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-mono font-bold transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Template</span>
                </button>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-1">
              {[
                { id: 'ALL', label: 'All Templates' },
                { id: 'CONTENT_GENERATION', label: 'Content Gen' },
                { id: 'CODE_EXPLANATION', label: 'Code Explain' },
                { id: 'DATA_ANALYSIS', label: 'Data Analysis' },
                { id: 'CREATIVE', label: 'Creative' },
                { id: 'CODING', label: 'Coding' },
                { id: 'MARKETING', label: 'Marketing' },
                { id: 'EDUCATION', label: 'Education' },
                { id: 'COMPLIANCE', label: 'Compliance' }
              ].map((item) => {
                const isSelected = templateCategoryFilter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTemplateCategoryFilter(item.id as PromptCategory | 'ALL')}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-600 text-white font-bold shadow-xs'
                        : 'bg-gray-900 border border-gray-800 text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {templates
                .filter(
                  (tpl) =>
                    templateCategoryFilter === 'ALL' || tpl.category === templateCategoryFilter
                )
                .map((tpl) => {
                const isSelected = tpl.id === activeTemplate?.id && !isEditingTemplate;
                const phList = extractPlaceholders(tpl.templateStructure);
                return (
                  <div
                    key={tpl.id}
                    onClick={() => handleLoadTemplate(tpl)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                      isSelected
                        ? 'bg-indigo-950/40 border-indigo-500/70 shadow-sm'
                        : 'bg-gray-950 border-gray-800 hover:border-gray-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold text-gray-100 block leading-snug">
                          {tpl.name}
                        </span>
                        <span className="text-[10px] font-mono text-indigo-300">
                          {tpl.category} · Updated {tpl.updatedAtUTC.slice(0, 10)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTemplateId(tpl.id);
                            setEditModeType('edit');
                            setIsEditingTemplate(true);
                            setDraftName(tpl.name);
                            setDraftCategory(tpl.category);
                            setDraftDescription(tpl.description);
                            setDraftStructure(tpl.templateStructure);
                          }}
                          className="p-1 rounded hover:bg-gray-800 text-gray-400 hover:text-cyan-300 cursor-pointer"
                          title="Edit template structure"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        {templates.length > 1 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteTemplate(tpl.id);
                            }}
                            className="p-1 rounded hover:bg-gray-800 text-gray-400 hover:text-rose-400 cursor-pointer"
                            title="Delete template"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="text-[11px] text-gray-400 line-clamp-2 font-mono">
                      {tpl.templateStructure}
                    </p>

                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {phList.map((ph) => (
                        <span
                          key={ph}
                          className="px-1.5 py-0.5 rounded bg-gray-900 border border-gray-800 text-[10px] font-mono text-cyan-300"
                        >
                          [{ph}]
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Template Structure Editor + Dynamic Placeholder Inputs + Live Compiled Preview */}
          <div className={`${compact ? '' : 'lg:col-span-8'} space-y-4`}>
            {/* Template Definition / Structure Box */}
            <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-mono font-bold text-gray-100 uppercase">
                    {isEditingTemplate
                      ? editModeType === 'create'
                        ? 'Create New Prompt Template'
                        : `Editing Template: ${activeTemplate?.name}`
                      : `Loaded Template: ${activeTemplate?.name}`}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {!isEditingTemplate ? (
                    <button
                      type="button"
                      onClick={handleStartEditTemplate}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-700 text-cyan-300 text-xs font-mono cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Template Structure</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setIsEditingTemplate(false)}
                        className="px-2.5 py-1 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-700 text-gray-300 text-xs font-mono cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveTemplate}
                        className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Save Template</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              {isEditingTemplate ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="text-[11px] font-mono text-gray-400 block mb-1">
                        Template Name
                      </label>
                      <input
                        type="text"
                        value={draftName}
                        onChange={(e) => setDraftName(e.target.value)}
                        placeholder="e.g., Statutory DORA Remediation Brief"
                        className="w-full px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-700 text-xs font-mono text-gray-100 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-mono text-gray-400 block mb-1">
                        Category
                      </label>
                      <select
                        value={draftCategory}
                        onChange={(e) =>
                          setDraftCategory(e.target.value as PromptCategory)
                        }
                        className="w-full px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-700 text-xs font-mono text-gray-100 focus:outline-none focus:border-indigo-500"
                      >
                        <option value="CONTENT_GENERATION">CONTENT_GENERATION (Whitepapers, Briefs, Case Studies)</option>
                        <option value="CODE_EXPLANATION">CODE_EXPLANATION (Walkthroughs, Invariants, Security)</option>
                        <option value="DATA_ANALYSIS">DATA_ANALYSIS (Telemetry Profiler, Anomaly Synthesis)</option>
                        <option value="CREATIVE">CREATIVE (Writing, Lore, Dialogue)</option>
                        <option value="CODING">CODING (Algorithms, Contracts, Invariants)</option>
                        <option value="MARKETING">MARKETING (Value Prop, Manifesto, Launches)</option>
                        <option value="EDUCATION">EDUCATION (Socratic, Curriculum, Simulations)</option>
                        <option value="COMPLIANCE">COMPLIANCE (Statutory, Audits)</option>
                        <option value="RISK_CONTAGION">RISK_CONTAGION (Systemic Contagion)</option>
                        <option value="CRYPTO_TEE">CRYPTO_TEE (Hardware Root-of-Trust)</option>
                        <option value="TREATY_EXECUTIVE">TREATY_EXECUTIVE</option>
                        <option value="CUSTOM">CUSTOM</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <label className="text-[11px] font-mono text-gray-400">
                        Prompt Structure (Use <code className="text-cyan-300">[placeholder]</code> syntax)
                      </label>
                      <div className="flex flex-wrap items-center gap-1">
                        <span className="text-[10px] font-mono text-gray-500">Insert:</span>
                        {['topic', 'tone', 'framework', 'control_domain', 'jurisdiction', 'metric'].map(
                          (tok) => (
                            <button
                              key={tok}
                              type="button"
                              onClick={() => handleInsertPlaceholderToken(tok)}
                              className="px-1.5 py-0.5 rounded bg-gray-900 hover:bg-indigo-950 border border-gray-700 text-[10px] font-mono text-cyan-300 cursor-pointer"
                            >
                              +[{tok}]
                            </button>
                          )
                        )}
                      </div>
                    </div>
                    <textarea
                      rows={3}
                      value={draftStructure}
                      onChange={(e) => setDraftStructure(e.target.value)}
                      placeholder="Define your reusable prompt with placeholders like [topic] and [tone]..."
                      className="w-full p-2.5 rounded-lg bg-gray-900 border border-gray-700 text-xs font-mono text-gray-100 focus:outline-none focus:border-indigo-500 leading-relaxed"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-[11px] text-gray-400">{activeTemplate?.description}</p>
                  <div className="p-2.5 rounded-lg bg-gray-900 border border-gray-800 text-xs font-mono text-gray-200 leading-relaxed">
                    {activeTemplate?.templateStructure}
                  </div>

                  {/* Interactive Customization Examples & Presets */}
                  {activeTemplate?.customizationExamples && activeTemplate.customizationExamples.length > 0 && (
                    <div className="p-3 rounded-xl bg-gray-900/90 border border-indigo-900/40 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono font-bold text-indigo-300 flex items-center gap-1.5 uppercase">
                          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                          Customization Examples &amp; Presets ({activeTemplate.customizationExamples.length})
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono">
                          Click preset to populate parameters
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {activeTemplate.customizationExamples.map((ex, exIdx) => (
                          <div
                            key={exIdx}
                            className="p-2.5 rounded-lg bg-gray-950 border border-gray-800 hover:border-indigo-600/70 transition-all space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold text-xs text-gray-200 truncate">{ex.title}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  setPlaceholderValues({ ...ex.placeholderValues });
                                  showFeedback(`Applied customization preset: "${ex.title}"`);
                                }}
                                className="px-2 py-0.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-[10px] font-bold cursor-pointer shrink-0"
                              >
                                Apply Preset
                              </button>
                            </div>
                            <p className="text-[11px] text-gray-400 font-sans line-clamp-2">{ex.scenario}</p>
                            <div className="text-[10px] text-gray-400 border-t border-gray-800/80 pt-1 line-clamp-2 italic font-sans">
                              &ldquo;{ex.sampleOutputPreview}&rdquo;
                            </div>
                            <div className="text-[9px] font-mono text-cyan-400 pt-0.5">
                              Why it works: {ex.rationale}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Dynamic Placeholder Fill Inputs */}
              <div className="pt-2 border-t border-gray-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-indigo-300 font-semibold">
                    Placeholder Parameters ({detectedPlaceholders.length})
                  </span>
                  <span className="text-[10px] font-mono text-gray-400">
                    Type custom values or click a preset chip below
                  </span>
                </div>

                {detectedPlaceholders.length === 0 ? (
                  <p className="text-xs font-mono text-gray-400">
                    No bracketed placeholders (e.g. <code className="text-cyan-300">[topic]</code>, <code className="text-cyan-300">[tone]</code>) detected in structure.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {detectedPlaceholders.map((ph) => {
                      const presets = PLACEHOLDER_PRESETS[ph.toLowerCase()] || [];
                      return (
                        <div
                          key={ph}
                          className="p-2.5 rounded-lg bg-gray-900 border border-gray-800 space-y-1.5"
                        >
                          <label className="text-[11px] font-mono text-cyan-300 font-bold flex items-center justify-between">
                            <span>[{ph}]</span>
                            <span className="text-[10px] text-gray-500 font-normal">
                              parameter
                            </span>
                          </label>
                          <input
                            type="text"
                            value={placeholderValues[ph] || ''}
                            onChange={(e) =>
                              setPlaceholderValues((prev) => ({
                                ...prev,
                                [ph]: e.target.value
                              }))
                            }
                            placeholder={`Enter value for [${ph}]...`}
                            className="w-full px-2.5 py-1.5 rounded bg-gray-950 border border-gray-800 text-xs font-mono text-gray-100 focus:outline-none focus:border-cyan-500"
                          />
                          {presets.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-0.5">
                              {presets.slice(0, 3).map((preset) => (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() =>
                                    setPlaceholderValues((prev) => ({
                                      ...prev,
                                      [ph]: preset
                                    }))
                                  }
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer truncate max-w-[210px] ${
                                    placeholderValues[ph] === preset
                                      ? 'bg-cyan-950 text-cyan-200 border border-cyan-600'
                                      : 'bg-gray-950 text-gray-400 hover:text-gray-200 border border-gray-800'
                                  }`}
                                  title={preset}
                                >
                                  {preset}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Compiled Prompt Live Output & Action Bar */}
              <div className="pt-3 border-t border-gray-800 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Compiled Prompt Preview
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyPrompt(compiledPrompt, 'compiled-preview')}
                    className="flex items-center gap-1 text-gray-400 hover:text-gray-200 cursor-pointer"
                  >
                    {copiedId === 'compiled-preview' ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-300">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Text</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="p-3 rounded-lg bg-indigo-950/25 border border-indigo-500/40 text-xs font-mono text-gray-100 leading-relaxed">
                  {compiledPrompt}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('personas');
                      setPersonaRefinementResult(refinePromptWithPersona(compiledPrompt, selectedPersonaId));
                      showFeedback(`Refined prompt using AI Persona: ${selectedPersonaId}`);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-950/70 hover:bg-purple-900 border border-purple-700/60 text-xs font-mono text-purple-200 cursor-pointer"
                    title="Refine this prompt with an AI Persona (Creative Writer, Technical Explainer, Marketing Strategist, etc.)"
                  >
                    <Wand2 className="w-3.5 h-3.5 text-purple-400" />
                    <span>Refine with Persona</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCommitNoteInput(`Revision for ${activeTemplate?.name || 'governance prompt'}`);
                      setIsSaveVersionModalOpen(true);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 text-xs font-mono text-indigo-300 cursor-pointer"
                    title="Save this specific prompt version with a timestamp and optional note"
                  >
                    <GitCommit className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Save as Version</span>
                  </button>
                  {onSelectPromptForInput && (
                    <button
                      type="button"
                      onClick={() => {
                        onSelectPromptForInput(compiledPrompt);
                        showFeedback('Loaded compiled prompt into composer input');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 text-xs font-mono text-cyan-300 cursor-pointer"
                    >
                      Load into Input Box
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleUseOrExecuteCompiledPrompt}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>
                      {onExecutePrompt
                        ? 'Execute Compiled Prompt in Regulatory Assistant'
                        : 'Compile & Log to Prompt History'}
                    </span>
                  </button>
                </div>

                {/* Prompt Response Evaluation & Rating Feedback Mechanism */}
                <div className="pt-3 border-t border-gray-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-mono font-bold text-gray-200 uppercase">
                        Response Feedback &amp; Rating Widget
                      </span>
                    </div>
                    {!isTestResponseActive ? (
                      <button
                        type="button"
                        onClick={handleSimulateModelResponse}
                        className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-950/80 hover:bg-amber-900 border border-amber-700/80 text-amber-200 text-xs font-mono cursor-pointer transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        <span>Test &amp; Rate Response</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSimulateModelResponse}
                        className="flex items-center gap-1 text-[11px] font-mono text-cyan-400 hover:underline cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Regenerate Model Preview</span>
                      </button>
                    )}
                  </div>

                  {isTestResponseActive && (
                    <div className="p-3.5 rounded-xl bg-gray-900/95 border border-amber-800/60 space-y-3 animate-in fade-in">
                      {/* Simulated Response Preview */}
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-mono text-gray-400 mb-1">
                          <span>AI Response Output Preview (Editable)</span>
                          <span className="text-emerald-400">Zero Hallucination Anchor</span>
                        </div>
                        <textarea
                          rows={4}
                          value={testResponseText}
                          onChange={(e) => setTestResponseText(e.target.value)}
                          placeholder="Paste AI response here or click Regenerate to test..."
                          className="w-full p-2.5 rounded-lg bg-gray-950 border border-gray-800 text-xs font-mono text-gray-200 focus:outline-none focus:border-amber-500 leading-relaxed"
                        />
                      </div>

                      {/* Interactive 1 to 5 Star Rating */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-800 pt-2.5">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-mono text-gray-300 font-bold">Rate Quality:</span>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((starVal) => {
                              const isFilled = (userRatingHover || userRating) >= starVal;
                              return (
                                <button
                                  key={starVal}
                                  type="button"
                                  onMouseEnter={() => setUserRatingHover(starVal)}
                                  onMouseLeave={() => setUserRatingHover(0)}
                                  onClick={() => setUserRating(starVal)}
                                  className="p-0.5 text-gray-600 hover:scale-110 transition-transform cursor-pointer"
                                  title={`Rate ${starVal} Star${starVal > 1 ? 's' : ''}`}
                                >
                                  <Star
                                    className={`w-5 h-5 ${
                                      isFilled
                                        ? 'text-amber-400 fill-amber-400'
                                        : 'text-gray-600'
                                    }`}
                                  />
                                </button>
                              );
                            })}
                          </div>
                          <span className="text-xs font-mono text-amber-300 font-bold">
                            {userRating === 5
                              ? '5.0 ★ Flawless & Regulatory Grade'
                              : userRating === 4
                              ? '4.0 ★ High Quality / Minor Edit'
                              : userRating === 3
                              ? '3.0 ★ Acceptable'
                              : userRating === 2
                              ? '2.0 ★ Needs Revision'
                              : '1.0 ★ Poor / Hallucinated'}
                          </span>
                        </div>
                      </div>

                      {/* Tag Selection Chips */}
                      <div className="space-y-1.5">
                        <span className="text-[11px] font-mono text-gray-400 block">Feedback Tags:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {[
                            'Accurate',
                            'Concise',
                            'Needs Citation',
                            'Tone Match',
                            'Creative',
                            'Hallucinated',
                            'Overly Verbose',
                            'Production Grade'
                          ].map((tag) => {
                            const isTagSelected = userSelectedTags.includes(tag);
                            return (
                              <button
                                key={tag}
                                type="button"
                                onClick={() => handleToggleFeedbackTag(tag)}
                                className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                                  isTagSelected
                                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/60 font-bold'
                                    : 'bg-gray-950 border border-gray-800 text-gray-400 hover:text-gray-200'
                                }`}
                              >
                                {isTagSelected ? '✓ ' : '+ '}
                                {tag}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Optional Feedback Notes */}
                      <div className="space-y-1">
                        <input
                          type="text"
                          value={userFeedbackText}
                          onChange={(e) => setUserFeedbackText(e.target.value)}
                          placeholder="Optional critique notes (e.g., 'Ensure Article 14 citation is explicitly stated next time')..."
                          className="w-full px-3 py-1.5 rounded-lg bg-gray-950 border border-gray-800 text-xs font-mono text-gray-200 focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      {/* Submit Rating Button */}
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[10px] text-gray-500 font-mono">
                          Saved to prompt telemetry ledger for continuous alignment
                        </span>
                        <button
                          type="button"
                          onClick={handleSubmitResponseFeedback}
                          className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-mono text-xs font-bold cursor-pointer transition-colors shadow-md shadow-amber-600/20"
                        >
                          Submit Rating &amp; Feedback
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PROMPT VERSION CONTROL SYSTEM (VCS) WITH DIFF VIEWER */}
      {activeTab === 'versions' && (
        <div className="p-4 space-y-4">
          <PromptVersionHistory
            versions={versions}
            activePromptText={compiledPrompt}
            onRestoreVersion={handleRestorePromptVersion}
            onDeleteVersion={handleDeletePromptVersion}
          />
        </div>
      )}

      {/* TAB: PROMPT BENCHMARK HARNESS */}
      {activeTab === 'benchmarks' && (
        <div className="p-4 space-y-4">
          <PromptBenchmarkDashboard />
        </div>
      )}

      {false && activeTab === ('versions' as any) && (
        <div className="p-4 space-y-4">
          {/* Version Control Header / Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-gray-950 p-3.5 rounded-xl border border-gray-800">
            <div>
              <div className="flex items-center gap-2">
                <GitCommit className="w-4 h-4 text-indigo-400" />
                <h4 className="text-xs font-bold font-mono text-gray-100 uppercase tracking-wider">
                  Prompt Version Repository &amp; Immutable Audit Trail
                </h4>
                <span className="px-2 py-0.5 rounded bg-indigo-950 border border-indigo-800 text-[10px] font-mono text-indigo-300">
                  {versions.length} Versions Recorded
                </span>
              </div>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Save versioned checkpoints of prompt structures and compiled outputs with cryptographic timestamps and commit notes. Compare diffs and restore any historical revision.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setCommitNoteInput(`Revision for ${activeTemplate?.name || 'prompt'}`);
                setIsSaveVersionModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold shadow-md shadow-indigo-600/20 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Commit Current Prompt as New Version</span>
            </button>
          </div>

          {/* Versions List */}
          <div className="space-y-3">
            {versions.length === 0 ? (
              <div className="text-center py-10 text-gray-500 text-xs font-mono">
                No versions committed yet. Click &quot;Commit Current Prompt as New Version&quot; to save v1.
              </div>
            ) : (
              versions.map((ver) => {
                const isComparing = selectedVersionIdForDiff === ver.id;
                return (
                  <div
                    key={ver.id}
                    className="p-4 rounded-xl bg-gray-950 border border-gray-800 hover:border-indigo-700/60 transition-all space-y-3"
                  >
                    {/* Top Row: Version Badge, Commit Note, Timestamp */}
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="px-2.5 py-1 rounded-md bg-indigo-950 border border-indigo-700 font-mono font-bold text-xs text-indigo-300 flex items-center gap-1">
                          <GitBranch className="w-3 h-3 text-cyan-400" />
                          <span>v{ver.versionNumber}.0</span>
                        </span>
                        <div>
                          <h5 className="text-xs font-bold text-gray-100 flex items-center gap-2">
                            <span>{ver.commitNote}</span>
                            {ver.templateName && (
                              <span className="text-[10px] font-mono text-gray-400 font-normal">
                                · [{ver.templateName}]
                              </span>
                            )}
                          </h5>
                          <div className="flex items-center gap-2 text-[10px] font-mono text-gray-400 mt-0.5">
                            <span className="flex items-center gap-1 text-cyan-300">
                              <Clock className="w-3 h-3" />
                              {ver.timestampUTC}
                            </span>
                            <span>·</span>
                            <span>Committed by: <strong className="text-gray-300 uppercase">{ver.authorRole}</strong></span>
                            <span>·</span>
                            <span>{ver.characterCount} chars</span>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons: Restore / Diff / Copy / Delete */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={() => setSelectedVersionIdForDiff(isComparing ? null : ver.id)}
                          className={`flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] font-mono transition-colors cursor-pointer ${
                            isComparing
                              ? 'bg-cyan-950 border-cyan-600 text-cyan-200'
                              : 'bg-gray-900 border-gray-800 text-gray-300 hover:text-white'
                          }`}
                          title="Compare this past version with current prompt"
                        >
                          <ArrowLeftRight className="w-3 h-3" />
                          <span>{isComparing ? 'Close Diff' : 'Compare Diff'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRestorePromptVersion(ver)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700/80 text-emerald-200 text-[11px] font-mono font-bold transition-colors cursor-pointer"
                          title="Restore this version into the prompt workbench"
                        >
                          <RotateCcw className="w-3 h-3 text-emerald-400" />
                          <span>Restore Version</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCopyPrompt(ver.promptText, `ver-${ver.id}`)}
                          className="p-1 rounded bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-400 hover:text-white cursor-pointer"
                          title="Copy prompt text"
                        >
                          {copiedId === `ver-${ver.id}` ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeletePromptVersion(ver.id)}
                          className="p-1 rounded bg-gray-900 hover:bg-rose-950 border border-gray-800 hover:border-rose-800 text-gray-400 hover:text-rose-300 cursor-pointer"
                          title="Delete version from history"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Version Prompt Text */}
                    <div className="p-3 rounded-lg bg-gray-900/90 border border-gray-800 font-mono text-xs text-gray-200 leading-relaxed">
                      {ver.promptText}
                    </div>

                    {/* Placeholder Snapshot Chips */}
                    {ver.placeholdersSnapshot && Object.keys(ver.placeholdersSnapshot).length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                        <span className="text-gray-400">Snapshot Parameters:</span>
                        {Object.entries(ver.placeholdersSnapshot).map(([k, v]) => (
                          <span
                            key={k}
                            className="px-1.5 py-0.5 rounded bg-gray-900 border border-gray-800 text-indigo-300"
                          >
                            [{k}]: <span className="text-gray-200">{v}</span>
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Side-by-Side Diff Viewer with Current Active Prompt */}
                    {isComparing && (
                      <div className="p-3.5 rounded-lg bg-gray-900 border border-cyan-800/80 space-y-2 font-mono text-xs animate-in fade-in">
                        <div className="flex items-center justify-between text-[11px] text-cyan-300 font-bold border-b border-gray-800 pb-1.5">
                          <span>Side-by-Side Version Comparison (Diff)</span>
                          <span>Left: Historical v{ver.versionNumber}.0 · Right: Current Workbench Prompt</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                          <div className="p-2.5 rounded bg-rose-950/20 border border-rose-900/50 space-y-1">
                            <span className="text-rose-300 font-bold block text-[10px]">
                              Historical Revision v{ver.versionNumber}.0 ({ver.timestampUTC}):
                            </span>
                            <div className="text-gray-300 whitespace-pre-wrap leading-relaxed">
                              {ver.promptText}
                            </div>
                          </div>
                          <div className="p-2.5 rounded bg-emerald-950/20 border border-emerald-900/50 space-y-1">
                            <span className="text-emerald-300 font-bold block text-[10px]">
                              Current Active Workbench Prompt:
                            </span>
                            <div className="text-gray-300 whitespace-pre-wrap leading-relaxed">
                              {compiledPrompt}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 3: PROMPT RESPONSE FEEDBACK & QUALITY ANALYTICS */}
      {activeTab === 'feedback' && (
        <div className="p-4 space-y-4">
          {/* Header & Export Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-gray-950 p-3.5 rounded-xl border border-gray-800">
            <div>
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <h4 className="text-xs font-bold font-mono text-gray-100 uppercase tracking-wider">
                  Prompt Response Quality &amp; Alignment Analytics
                </h4>
                <span className="px-2 py-0.5 rounded bg-amber-950 border border-amber-800 text-[10px] font-mono text-amber-300">
                  {feedbackEntries.length} Responses Rated
                </span>
              </div>
              <p className="text-[11px] text-gray-400 mt-0.5 font-mono">
                Continuous alignment telemetry: track 1–5 star ratings, hallucination markers, and critique tags across all prompt categories.
              </p>
            </div>

            <button
              type="button"
              onClick={handleExportFeedbackData}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 text-xs font-mono text-gray-200 cursor-pointer transition-colors"
              title="Download full prompt response feedback dataset in JSON format"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>Export Feedback (JSON)</span>
            </button>
          </div>

          {/* 4 Scorecards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
            <div className="p-3 rounded-xl bg-gray-950 border border-gray-800">
              <span className="text-[10px] text-gray-400 uppercase tracking-wider block">
                Mean Quality Rating
              </span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-2xl font-bold text-amber-300">
                  {feedbackAnalytics.averageRating > 0 ? feedbackAnalytics.averageRating.toFixed(2) : '5.00'}
                </span>
                <span className="text-xs text-gray-400">/ 5.0</span>
              </div>
              <div className="flex items-center gap-0.5 mt-1 text-amber-400">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-3 h-3 ${
                      s <= Math.round(feedbackAnalytics.averageRating || 5)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-gray-700'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-gray-950 border border-gray-800">
              <span className="text-[10px] text-gray-400 uppercase tracking-wider block">
                Total Evaluations
              </span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-2xl font-bold text-indigo-300">
                  {feedbackEntries.length}
                </span>
                <span className="text-xs text-gray-400">logs</span>
              </div>
              <span className="text-[10px] text-gray-400 block mt-1">
                Across 8 domain categories
              </span>
            </div>

            <div className="p-3 rounded-xl bg-gray-950 border border-gray-800">
              <span className="text-[10px] text-gray-400 uppercase tracking-wider block">
                5-Star Precision Ratio
              </span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-2xl font-bold text-emerald-400">
                  {feedbackEntries.length > 0
                    ? Math.round(
                        ((feedbackAnalytics.distribution[5] || 0) / feedbackEntries.length) * 100
                      )
                    : 100}
                  %
                </span>
              </div>
              <span className="text-[10px] text-emerald-400 block mt-1">
                {feedbackAnalytics.distribution[5] || 0} flawless ratings
              </span>
            </div>

            <div className="p-3 rounded-xl bg-gray-950 border border-gray-800">
              <span className="text-[10px] text-gray-400 uppercase tracking-wider block">
                Top Helpful Quality Tags
              </span>
              <div className="flex flex-wrap gap-1 mt-1">
                {feedbackAnalytics.topTags.slice(0, 3).map((t) => (
                  <span
                    key={t.tag}
                    className="px-1.5 py-0.5 rounded bg-gray-900 border border-gray-800 text-[9px] font-mono text-cyan-300"
                  >
                    {t.tag} ({t.count})
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Rating Distribution & Category Averages Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 5-Star Distribution Bars */}
            <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-2.5 font-mono text-xs">
              <span className="font-bold text-gray-200 uppercase text-[11px] block">
                Rating Score Distribution (1–5 Stars)
              </span>
              <div className="space-y-1.5">
                {[5, 4, 3, 2, 1].map((starNum) => {
                  const count = feedbackAnalytics.distribution[starNum as 1 | 2 | 3 | 4 | 5] || 0;
                  const pct =
                    feedbackEntries.length > 0
                      ? Math.round((count / feedbackEntries.length) * 100)
                      : 0;

                  return (
                    <div key={starNum} className="flex items-center gap-2 text-[11px]">
                      <span className="w-10 text-gray-400 font-bold shrink-0">{starNum} ★</span>
                      <div className="flex-1 h-3 rounded-full bg-gray-900 overflow-hidden border border-gray-800">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            starNum === 5
                              ? 'bg-amber-400'
                              : starNum === 4
                              ? 'bg-indigo-400'
                              : starNum === 3
                              ? 'bg-cyan-400'
                              : 'bg-rose-400'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-12 text-right text-gray-400 shrink-0">
                        {count} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Category Performance Breakdown */}
            <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-2.5 font-mono text-xs">
              <span className="font-bold text-gray-200 uppercase text-[11px] block">
                Category Quality &amp; Alignment Breakdown
              </span>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {Object.keys(feedbackAnalytics.categoryAverages).length === 0 ? (
                  <div className="text-gray-500 text-xs py-4 text-center">
                    No category breakdown available yet.
                  </div>
                ) : (
                  Object.entries(feedbackAnalytics.categoryAverages).map(([cat, val]) => (
                    <div
                      key={cat}
                      className="flex items-center justify-between p-2 rounded-lg bg-gray-900/90 border border-gray-800 text-[11px]"
                    >
                      <div>
                        <span className="font-bold text-gray-200 block">{cat}</span>
                        <span className="text-[10px] text-gray-400">{val.count} responses rated</span>
                      </div>
                      <div className="flex items-center gap-1.5 font-bold text-amber-300">
                        <span>{val.average.toFixed(2)} ★</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Feedback Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-gray-950 p-2.5 rounded-xl border border-gray-800 font-mono text-xs">
            <div className="flex items-center gap-1 flex-wrap">
              <span className="text-[11px] text-gray-400 mr-1">Filter Stars:</span>
              {(['ALL', 5, 4, 3, 2, 1] as const).map((starOpt) => {
                const isSelected = feedbackFilterRating === starOpt;
                return (
                  <button
                    key={String(starOpt)}
                    type="button"
                    onClick={() => setFeedbackFilterRating(starOpt)}
                    className={`px-2 py-0.5 rounded text-[10px] transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-amber-600 text-white font-bold'
                        : 'bg-gray-900 border border-gray-800 text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    {starOpt === 'ALL' ? 'All' : `${starOpt} ★`}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                value={feedbackSearch}
                onChange={(e) => setFeedbackSearch(e.target.value)}
                placeholder="Search feedback notes & prompt excerpts..."
                className="px-2.5 py-1 rounded-lg bg-gray-900 border border-gray-800 text-xs font-mono text-gray-200 focus:outline-none focus:border-amber-500 w-56"
              />
            </div>
          </div>

          {/* Feedback Entries Log */}
          <div className="space-y-3">
            {feedbackEntries
              .filter((item) => {
                if (feedbackFilterRating !== 'ALL' && Math.round(item.rating) !== feedbackFilterRating) {
                  return false;
                }
                if (feedbackSearch.trim()) {
                  const q = feedbackSearch.toLowerCase();
                  const mPrompt = item.promptText.toLowerCase().includes(q);
                  const mResp = item.responseText.toLowerCase().includes(q);
                  const mNote = (item.feedbackText || '').toLowerCase().includes(q);
                  const mTags = (item.tags || []).some((t) => t.toLowerCase().includes(q));
                  return mPrompt || mResp || mNote || mTags;
                }
                return true;
              })
              .map((entry) => (
                <div
                  key={entry.id}
                  className="p-4 rounded-xl bg-gray-950 border border-gray-800 hover:border-amber-700/60 transition-all space-y-2.5 font-mono text-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center text-amber-400">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= entry.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-700'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="font-bold text-gray-100 text-xs">
                        {entry.templateName || 'Custom Prompt'}
                      </span>
                      {entry.category && (
                        <span className="px-1.5 py-0.5 rounded bg-gray-900 border border-gray-800 text-[10px] text-indigo-300">
                          {entry.category}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-[10px] text-gray-400">
                      <Clock className="w-3 h-3 text-cyan-400" />
                      <span>{entry.timestampUTC}</span>
                      <span>·</span>
                      <span className="uppercase text-gray-300">{entry.authorRole || 'user'}</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteFeedbackItem(entry.id)}
                        className="p-1 rounded hover:bg-rose-950 text-gray-500 hover:text-rose-400 cursor-pointer ml-1"
                        title="Delete this feedback log"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Feedback Critique Note */}
                  {entry.feedbackText && (
                    <div className="p-2.5 rounded-lg bg-amber-950/20 border border-amber-900/50 text-amber-200 text-xs font-sans leading-relaxed">
                      &ldquo;{entry.feedbackText}&rdquo;
                    </div>
                  )}

                  {/* Tags */}
                  {entry.tags && entry.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {entry.tags.map((t) => (
                        <span
                          key={t}
                          className="px-1.5 py-0.5 rounded bg-gray-900 border border-gray-800 text-[10px] text-gray-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Prompt & Response Preview */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] pt-1">
                    <div className="p-2 rounded bg-gray-900/90 border border-gray-800 space-y-0.5">
                      <span className="text-[10px] text-gray-400 uppercase tracking-wider block">
                        Evaluated Prompt:
                      </span>
                      <p className="text-gray-300 line-clamp-3 leading-relaxed">
                        {entry.promptText}
                      </p>
                    </div>
                    <div className="p-2 rounded bg-gray-900/90 border border-gray-800 space-y-0.5">
                      <span className="text-[10px] text-emerald-400 uppercase tracking-wider block">
                        AI Output Snippet:
                      </span>
                      <p className="text-gray-300 line-clamp-3 leading-relaxed">
                        {entry.responseText}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* SAVE VERSION MODAL */}
      {isSaveVersionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-xl bg-gray-900 border border-indigo-700 p-5 shadow-2xl space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <div className="flex items-center gap-2 text-indigo-300 font-mono text-xs font-bold uppercase">
                <GitCommit className="w-4 h-4 text-cyan-400" />
                <span>Save Prompt Version Checkpoint</span>
              </div>
              <button
                type="button"
                onClick={() => setIsSaveVersionModalOpen(false)}
                className="text-gray-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="block text-[11px] font-mono text-gray-300 font-semibold">
                  Commit Note / Revision Summary
                </label>
                <input
                  type="text"
                  value={commitNoteInput}
                  onChange={(e) => setCommitNoteInput(e.target.value)}
                  placeholder="e.g., Added Annex IV human oversight criteria and OPA-Rego gate..."
                  className="w-full px-3 py-1.5 rounded-lg bg-gray-950 border border-gray-800 text-xs font-mono text-gray-100 placeholder-gray-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="p-3 rounded-lg bg-gray-950 border border-gray-800 font-mono text-[11px] space-y-1 text-gray-300">
                <div className="text-gray-400">Snapshot Preview:</div>
                <div className="text-gray-200 line-clamp-3 leading-relaxed">
                  {compiledPrompt}
                </div>
                <div className="text-[10px] text-gray-500 pt-1">
                  Length: {compiledPrompt.length} characters · Author: {role}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-gray-800">
              <button
                type="button"
                onClick={() => setIsSaveVersionModalOpen(false)}
                className="px-3.5 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-mono cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveCurrentPromptVersion}
                className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold shadow-md shadow-indigo-600/20 cursor-pointer"
              >
                Save Version Checkpoint
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PROMPT HISTORY FEATURE (SEARCH, FILTER, VIEW, SELECT FOR REUSE) */}
      {activeTab === 'history' && (
        <div className="p-4 space-y-4">
          {/* Search & Filter Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-gray-950 p-3 rounded-xl border border-gray-800">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2" />
              <input
                type="text"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Search previously entered prompts by keyword, template, or [placeholder] value..."
                className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-xs font-mono text-gray-100 placeholder-gray-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
              {(
                [
                  { id: 'ALL', label: 'All History' },
                  { id: 'STARRED', label: '★ Starred' },
                  { id: 'TEMPLATE_WORKBENCH', label: 'From Templates' },
                  { id: 'ASSISTANT_CHAT', label: 'Direct Queries' }
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setHistorySourceFilter(f.id)}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                    historySourceFilter === f.id
                      ? 'bg-indigo-600 text-white font-bold'
                      : 'bg-gray-900 text-gray-400 hover:text-gray-200 border border-gray-800'
                  }`}
                >
                  {f.label}
                </button>
              ))}

              <select
                value={historyRoleFilter}
                onChange={(e) => setHistoryRoleFilter(e.target.value)}
                className="px-2.5 py-1 rounded-md bg-gray-900 border border-gray-800 text-xs font-mono text-gray-300"
              >
                <option value="ALL">All Roles</option>
                <option value="regulator">Regulator</option>
                <option value="engineer">Engineer</option>
                <option value="executive">Executive</option>
                <option value="educational">Educational</option>
              </select>
            </div>
          </div>

          {/* History Entries List */}
          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {filteredHistory.length === 0 ? (
              <div className="p-8 text-center rounded-xl bg-gray-950 border border-gray-800 text-xs font-mono text-gray-400 space-y-2">
                <p>No previously entered prompts match your current filter criteria.</p>
                <button
                  type="button"
                  onClick={() => {
                    setHistorySearch('');
                    setHistorySourceFilter('ALL');
                    setHistoryRoleFilter('ALL');
                  }}
                  className="px-3 py-1 rounded bg-gray-800 text-indigo-300 hover:text-white cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              filteredHistory.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-gray-950 border border-gray-800 hover:border-gray-700 transition-all space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => handleToggleStarHistory(item.id)}
                        className={`cursor-pointer ${
                          item.starred
                            ? 'text-amber-400'
                            : 'text-gray-600 hover:text-gray-400'
                        }`}
                        title="Star / bookmark prompt for rapid access"
                      >
                        <Star
                          className="w-3.5 h-3.5"
                          fill={item.starred ? 'currentColor' : 'none'}
                        />
                      </button>
                      <span className="px-2 py-0.5 rounded bg-indigo-950/80 border border-indigo-800 text-indigo-300 font-bold">
                        {item.source === 'TEMPLATE_WORKBENCH'
                          ? `TEMPLATE: ${item.templateName || 'Custom'}`
                          : 'DIRECT PROMPT'}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-gray-900 border border-gray-800 text-gray-300 uppercase">
                        {item.role}
                      </span>
                      <span className="text-gray-500">{item.timestampUTC}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleReuseHistoryEntry(item, false)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded bg-indigo-600/20 hover:bg-indigo-600/40 border border-indigo-500/40 text-indigo-200 text-[11px] font-mono font-bold cursor-pointer"
                        title="Select this historical prompt for reuse"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Select for Reuse</span>
                      </button>

                      {onExecutePrompt && (
                        <button
                          type="button"
                          onClick={() => handleReuseHistoryEntry(item, true)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-mono font-bold cursor-pointer"
                          title="Immediately re-run this prompt in the Regulatory Assistant"
                        >
                          <ArrowUpRight className="w-3 h-3" />
                          <span>Run Now</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleConvertHistoryToTemplate(item)}
                        className="px-2 py-1 rounded bg-gray-900 hover:bg-gray-800 border border-gray-800 text-cyan-300 text-[10px] font-mono cursor-pointer"
                        title="Save this prompt as a reusable template"
                      >
                        + Template
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyPrompt(item.promptText, item.id)}
                        className="p-1 rounded bg-gray-900 hover:bg-gray-800 text-gray-400 hover:text-gray-200 cursor-pointer"
                        title="Copy prompt text"
                      >
                        {copiedId === item.id ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteHistoryItem(item.id)}
                        className="p-1 rounded bg-gray-900 hover:bg-gray-800 text-gray-500 hover:text-rose-400 cursor-pointer"
                        title="Delete from history"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Prompt Text */}
                  <p className="text-xs font-mono text-gray-100 leading-relaxed bg-gray-900/90 p-2.5 rounded-lg border border-gray-800/80">
                    {item.promptText}
                  </p>

                  {/* Placeholder Tags if used */}
                  {item.placeholdersUsed &&
                    Object.keys(item.placeholdersUsed).length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                        <span className="text-gray-500">Placeholders:</span>
                        {Object.entries(item.placeholdersUsed).map(([k, v]) => (
                          <span
                            key={k}
                            className="px-1.5 py-0.5 rounded bg-gray-900 border border-gray-800 text-cyan-300"
                          >
                            [{k}]: <span className="text-gray-300">{v}</span>
                          </span>
                        ))}
                      </div>
                    )}

                  {item.responsePreview && (
                    <div className="text-[11px] font-sans text-gray-400 pl-2.5 border-l-2 border-indigo-500/50 line-clamp-2">
                      <strong className="text-indigo-300 font-mono text-[10px] mr-1">
                        SYNTHESIS:
                      </strong>
                      {item.responsePreview}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: AI PERSONAS LIBRARY & PROMPT REFINEMENT STUDIO */}
      {activeTab === 'personas' && (
        <div className="p-4 space-y-6">
          {/* Top Explainer */}
          <div className="flex flex-wrap items-start justify-between gap-4 p-4 rounded-xl bg-purple-950/20 border border-purple-800/40">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-purple-300 font-mono text-xs font-bold uppercase tracking-wider">
                <Wand2 className="w-4 h-4 text-purple-400" />
                <span>AI Personas Library &amp; Systemic Prompt Refinement</span>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed max-w-3xl">
                Select an AI Persona with a distinct communication style and specialized domain expertise to dynamically refine, restructure, and elevate your prompts. Each persona applies dedicated voice craft, structural constraints, and evidentiary standards.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const res = refinePromptWithPersona(compiledPrompt, selectedPersonaId);
                  setPersonaRefinementResult(res);
                  showFeedback(`Re-calculated refinement with ${res.persona.name}`);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-mono font-bold cursor-pointer transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Re-Refine Active Prompt</span>
              </button>
            </div>
          </div>

          {/* Persona Selection Grid */}
          <div className="space-y-2">
            <h4 className="text-[11px] font-mono uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-purple-400" />
              Available AI Personas ({AI_PERSONAS.length})
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {AI_PERSONAS.map((persona) => {
                const isSelected = selectedPersonaId === persona.id;
                const IconComponent =
                  persona.avatarIcon === 'PenTool'
                    ? PenTool
                    : persona.avatarIcon === 'Cpu'
                    ? Cpu
                    : persona.avatarIcon === 'Target'
                    ? Target
                    : persona.avatarIcon === 'ShieldAlert'
                    ? ShieldAlert
                    : persona.avatarIcon === 'Briefcase'
                    ? Briefcase
                    : Terminal;

                return (
                  <div
                    key={persona.id}
                    onClick={() => {
                      setSelectedPersonaId(persona.id);
                      const res = refinePromptWithPersona(compiledPrompt, persona.id);
                      setPersonaRefinementResult(res);
                      showFeedback(`Selected ${persona.name} persona & refined prompt`);
                    }}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                      isSelected
                        ? 'bg-purple-950/40 border-purple-500 ring-1 ring-purple-500/50 shadow-lg shadow-purple-950/40'
                        : 'bg-gray-900/90 border-gray-800 hover:border-gray-700 hover:bg-gray-850'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div
                            className={`p-2 rounded-lg border ${
                              isSelected
                                ? 'bg-purple-900/60 border-purple-500 text-purple-200'
                                : 'bg-gray-800 border-gray-700 text-gray-300'
                            }`}
                          >
                            <IconComponent className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-gray-100 flex items-center gap-1.5">
                              <span>{persona.name}</span>
                              {isSelected && (
                                <span className="px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[9px] font-mono font-normal border border-purple-500/40">
                                  ACTIVE
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-gray-400 font-mono">
                              {persona.title}
                            </div>
                          </div>
                        </div>
                      </div>

                      <p className="text-[11px] text-gray-300 leading-snug">
                        {persona.tagline}
                      </p>

                      <div className="text-[10px] font-mono text-purple-300 bg-purple-950/40 px-2 py-1 rounded border border-purple-800/30">
                        Style: <em>{persona.communicationStyle}</em>
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-gray-800/80">
                      <div className="text-[10px] font-mono text-gray-400">Core Expertise:</div>
                      <div className="flex flex-wrap gap-1">
                        {persona.expertise.map((exp) => (
                          <span
                            key={exp}
                            className="px-1.5 py-0.5 rounded bg-gray-950 text-gray-300 text-[10px] font-mono border border-gray-800"
                          >
                            {exp}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Refinement Comparison & Action Studio */}
          {personaRefinementResult && (
            <div className="p-4 rounded-xl bg-gray-900 border border-purple-800/40 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-800 pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <h4 className="text-xs font-bold font-mono text-gray-100 uppercase tracking-wider">
                    Persona-Refined Prompt: {personaRefinementResult.persona.name}
                  </h4>
                  <span className="text-[11px] font-mono text-purple-300 px-2 py-0.5 rounded bg-purple-950 border border-purple-800">
                    {personaRefinementResult.persona.refinementFramework}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyPrompt(personaRefinementResult.refinedPrompt, 'persona-refined')
                    }
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-mono cursor-pointer"
                  >
                    {copiedId === 'persona-refined' ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-300">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Refined</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Side-by-Side: Base vs Refined */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs font-mono">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-gray-400 text-[11px]">
                    <span className="flex items-center gap-1 font-semibold">
                      <FileCode2 className="w-3.5 h-3.5 text-gray-400" />
                      Base Input Prompt ({compiledPrompt.length} chars)
                    </span>
                    <span className="text-gray-500">Source: Active Template</span>
                  </div>
                  <div className="p-3 rounded-lg bg-gray-950 border border-gray-800 text-gray-300 leading-relaxed min-h-[140px] whitespace-pre-wrap">
                    {compiledPrompt}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-purple-300 text-[11px]">
                    <span className="flex items-center gap-1 font-semibold">
                      <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                      Refined by {personaRefinementResult.persona.name} ({personaRefinementResult.refinedPrompt.length} chars)
                    </span>
                    <span className="text-emerald-400">Optimized</span>
                  </div>
                  <div className="p-3 rounded-lg bg-purple-950/30 border border-purple-500/50 text-gray-100 leading-relaxed min-h-[140px] whitespace-pre-wrap">
                    {personaRefinementResult.refinedPrompt}
                  </div>
                </div>
              </div>

              {/* Rationale & Directives Cards */}
              <div className="p-3 rounded-lg bg-gray-950 border border-gray-800 space-y-2">
                <div className="text-[11px] font-mono text-gray-300 font-bold flex items-center gap-1.5">
                  <FileCheck className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Refinement Strategy &amp; Rationale:</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {personaRefinementResult.rationale.map((r, i) => (
                    <div
                      key={i}
                      className="p-2 rounded bg-gray-900 border border-gray-800 text-[11px] text-gray-300 flex items-start gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{r}</span>
                    </div>
                  ))}
                </div>
                <div className="text-[10px] text-gray-400 font-mono pt-1">
                  System Directive: {personaRefinementResult.persona.systemDirective}
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="flex flex-wrap items-center justify-end gap-2 pt-1 border-t border-gray-800">
                <button
                  type="button"
                  onClick={() => {
                    const newVer = recordPromptVersion({
                      templateId: activeTemplate?.id,
                      templateName: `${activeTemplate?.name || 'Custom'} (${personaRefinementResult.persona.name})`,
                      promptText: personaRefinementResult.refinedPrompt,
                      templateStructure: personaRefinementResult.refinedPrompt,
                      commitNote: `Refined via AI Persona: ${personaRefinementResult.persona.name} (${personaRefinementResult.persona.refinementFramework})`,
                      authorRole: role
                    });
                    setVersions(loadPromptVersions());
                    showFeedback(`Saved prompt version v${newVer.versionNumber} refined by ${personaRefinementResult.persona.name}`);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 text-xs font-mono text-indigo-300 cursor-pointer"
                  title="Save refined prompt as a version with timestamp and persona commit note"
                >
                  <GitCommit className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Save as Version v{versions.length + 1}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDraftName(`${activeTemplate?.name || 'Template'} (${personaRefinementResult.persona.name})`);
                    setDraftStructure(personaRefinementResult.refinedPrompt);
                    setIsEditingTemplate(true);
                    setEditModeType('create');
                    setActiveTab('templates');
                    showFeedback(`Loaded ${personaRefinementResult.persona.name} prompt into Template Editor`);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 text-xs font-mono text-cyan-300 cursor-pointer"
                  title="Apply refined prompt to Template Editor for creating new reusable template"
                >
                  <Edit3 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Apply to Template Editor</span>
                </button>

                {onExecutePrompt && (
                  <button
                    type="button"
                    onClick={() => {
                      onExecutePrompt(personaRefinementResult.refinedPrompt, {
                        templateId: activeTemplate?.id,
                        templateName: `${activeTemplate?.name || 'Custom'} [${personaRefinementResult.persona.name}]`
                      });
                      appendPromptHistoryEntry({
                        promptText: personaRefinementResult.refinedPrompt,
                        templateId: activeTemplate?.id,
                        templateName: `${activeTemplate?.name || 'Custom'} (${personaRefinementResult.persona.name})`,
                        role,
                        source: 'TEMPLATE_WORKBENCH'
                      });
                      setHistory(loadPromptHistory());
                      showFeedback(`Executed ${personaRefinementResult.persona.name} refined prompt in Regulatory Assistant`);
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-mono font-bold shadow-md shadow-purple-600/20 cursor-pointer transition-all"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Execute Refined Prompt in Assistant</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SIDE DRAWER: PROMPT TEMPLATE BLUEPRINT LIBRARY */}
      <PromptTemplateLibrary
        isOpen={isLibraryDrawerOpen}
        onClose={() => setIsLibraryDrawerOpen(false)}
        onSelectTemplate={handleLoadTemplate}
        onExecuteCompiled={(compiled, tpl) => {
          handleLoadTemplate(tpl);
          if (onExecutePrompt) {
            onExecutePrompt(compiled, {
              templateId: tpl.id,
              templateName: tpl.name
            });
            showFeedback(`Executed blueprint "${tpl.name}" in Regulatory Assistant`);
          } else if (onSelectPromptForInput) {
            onSelectPromptForInput(compiled);
            showFeedback(`Loaded blueprint "${tpl.name}" into composer`);
          }
        }}
      />
    </div>
  );
};
