import React, { useState, useEffect, useMemo } from 'react';
import {
  Folder,
  Search,
  Save,
  Tag,
  Plus,
  Trash2,
  Zap,
  RefreshCw,
  FileText,
  Edit2,
  GitBranch,
  History,
  RotateCcw,
  Star,
  CheckCircle2,
  XCircle,
  Clock,
  BarChart3,
  Filter,
  ShieldCheck,
  Code,
  Sparkles,
  Eye,
  Check,
  AlertCircle,
  ArrowRight,
  Play,
  Award,
  TrendingUp,
  Layers,
  FileCheck,
  X
} from 'lucide-react';
import { analyzePromptComplexity, generateAlternativePhrasings } from '../services/ai';
import { PromptAnalysisResult } from '../types';

// ---------------------------------------------------------------------------
// DATA MODELS: STRUCTURED PROMPTS, VCS, AND PERFORMANCE TRACKING
// ---------------------------------------------------------------------------

export type PromptFunctionCategory =
  | 'content-generation'
  | 'code-writing'
  | 'brainstorming'
  | 'data-analysis'
  | 'governance-audit'
  | 'custom';

export interface PromptVersionItem {
  versionId: string;
  versionNumber: number;
  timestamp: number;
  changeDescription: string;
  content: string;
  author: string;
}

export interface PromptPerformanceExecution {
  id: string;
  promptId: string;
  promptTitle: string;
  versionNumber: number;
  functionCategory: PromptFunctionCategory;
  timestamp: number;
  qualityRating: number; // 1 to 5 stars
  completionSuccess: boolean; // True if task completed successfully
  timeTakenMs: number;
  modelUsed: string;
  notes?: string;
}

export interface StructuredPromptItem {
  id: string;
  title: string;
  description: string;
  userNotes?: string;
  associatedAITask?: string;
  functionCategory: PromptFunctionCategory;
  keywords: string[];
  tags: string[];
  content: string;
  currentVersionNumber: number;
  versions: PromptVersionItem[];
  performanceMetrics: {
    totalExecutions: number;
    averageQuality: number;
    successRate: number;
    averageTimeMs: number;
  };
  createdAt: number;
  updatedAt: number;
}

// ---------------------------------------------------------------------------
// INITIAL STRUCTURED LIBRARY & VCS SEED DATA
// ---------------------------------------------------------------------------


const INITIAL_PROMPT_LIBRARY: StructuredPromptItem[] = [
  {
    id: 'prompt-creative-writing', title: 'Creative Writing: Story Outline', description: 'Generates a detailed story outline.', userNotes: 'Used for world-building.', associatedAITask: 'Creative Writing', functionCategory: 'content-generation', keywords: ['story'], tags: ['fiction'], content: `You are an expert storyteller. Generate a detailed, 3-act story outline based on:Genre: {{genre}}Premise: {{premise}}`, currentVersionNumber: 1, versions: [{versionId: 'v1', versionNumber: 1, timestamp: Date.now(), changeDescription: 'Init', content: `You are an expert storyteller. Generate a detailed, 3-act story outline based on:Genre: {{genre}}Premise: {{premise}}`, author: 'System'}], performanceMetrics: {totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0}, createdAt: Date.now(), updatedAt: Date.now()
  },
  {
    id: 'prompt-code-gen', title: 'Code Generation: React Component', description: 'Generates a functional React component.', userNotes: 'Specify exact props.', associatedAITask: 'Code Generation', functionCategory: 'code-writing', keywords: ['react', 'component'], tags: ['frontend'], content: `Create a React component:Name: {{component_name}}Props: {{props}}Requirements: {{requirements}}`, currentVersionNumber: 1, versions: [{versionId: 'v1', versionNumber: 1, timestamp: Date.now(), changeDescription: 'Init', content: `Create a React component:Name: {{component_name}}Props: {{props}}Requirements: {{requirements}}`, author: 'System'}], performanceMetrics: {totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0}, createdAt: Date.now(), updatedAt: Date.now()
  },
  {
    id: 'prompt-data-analysis', title: 'Data Analysis: Dataset Summary', description: 'Analyzes a dataset.', userNotes: 'Ensure format is specified.', associatedAITask: 'Data Analysis', functionCategory: 'data-analysis', keywords: ['data', 'analysis'], tags: ['data'], content: `Analyze this dataset:Format: {{format}}Data: {{dataset}}Metrics: {{metrics}}`, currentVersionNumber: 1, versions: [{versionId: 'v1', versionNumber: 1, timestamp: Date.now(), changeDescription: 'Init', content: `Analyze this dataset:Format: {{format}}Data: {{dataset}}Metrics: {{metrics}}`, author: 'System'}], performanceMetrics: {totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0}, createdAt: Date.now(), updatedAt: Date.now()
  },
  {
    id: 'prompt-marketing-copy', title: 'Marketing: SEO Blog Post', description: 'Generates an SEO blog post.', userNotes: 'Include keywords.', associatedAITask: 'Marketing Copy', functionCategory: 'content-generation', keywords: ['marketing', 'seo'], tags: ['marketing'], content: `Write an SEO blog post:Topic: {{topic}}Audience: {{audience}}Primary Keyword: {{primary_keyword}}Tone: {{tone}}`, currentVersionNumber: 1, versions: [{versionId: 'v1', versionNumber: 1, timestamp: Date.now(), changeDescription: 'Init', content: `Write an SEO blog post:Topic: {{topic}}Audience: {{audience}}Primary Keyword: {{primary_keyword}}Tone: {{tone}}`, author: 'System'}], performanceMetrics: {totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0}, createdAt: Date.now(), updatedAt: Date.now()
  },
  {
    id: 'prompt-customer-support', title: 'Customer Support: Email', description: 'Drafts a support response.', userNotes: 'Empathetic tone.', associatedAITask: 'Customer Support', functionCategory: 'content-generation', keywords: ['support'], tags: ['support'], content: `Draft a response:Customer: {{customer_name}}Issue: {{issue}}Resolution: {{resolution}}`, currentVersionNumber: 1, versions: [{versionId: 'v1', versionNumber: 1, timestamp: Date.now(), changeDescription: 'Init', content: `Draft a response:Customer: {{customer_name}}Issue: {{issue}}Resolution: {{resolution}}`, author: 'System'}], performanceMetrics: {totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0}, createdAt: Date.now(), updatedAt: Date.now()
  },
  {
    id: 'prompt-summarization', title: 'Summarization: Executive Summary', description: 'Creates an executive summary.', userNotes: 'Keep it concise.', associatedAITask: 'Summarization', functionCategory: 'content-generation', keywords: ['summary'], tags: ['business'], content: `Summarize the following document into a 1-page executive summary:Document: {{document_text}}`, currentVersionNumber: 1, versions: [{versionId: 'v1', versionNumber: 1, timestamp: Date.now(), changeDescription: 'Init', content: `Summarize the following document into a 1-page executive summary:Document: {{document_text}}`, author: 'System'}], performanceMetrics: {totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0}, createdAt: Date.now(), updatedAt: Date.now()
  },
  {
    id: 'prompt-translation', title: 'Translation: Technical Doc', description: 'Translates technical documentation.', userNotes: 'Preserve code blocks.', associatedAITask: 'Translation', functionCategory: 'content-generation', keywords: ['translation'], tags: ['technical'], content: `Translate the following technical text from {{source_lang}} to {{target_lang}}, preserving all markdown and code blocks:Text: {{source_text}}`, currentVersionNumber: 1, versions: [{versionId: 'v1', versionNumber: 1, timestamp: Date.now(), changeDescription: 'Init', content: `Translate the following technical text from {{source_lang}} to {{target_lang}}, preserving all markdown and code blocks:Text: {{source_text}}`, author: 'System'}], performanceMetrics: {totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0}, createdAt: Date.now(), updatedAt: Date.now()
  },
  {
    id: 'prompt-brainstorm', title: 'Brainstorming: Product Ideas', description: 'Generates product ideas.', userNotes: 'Encourage out-of-the-box thinking.', associatedAITask: 'Brainstorming', functionCategory: 'brainstorming', keywords: ['ideas', 'product'], tags: ['ideation'], content: `Brainstorm {{num_ideas}} innovative product ideas for the following target market:Target Market: {{target_market}}Constraints: {{constraints}}`, currentVersionNumber: 1, versions: [{versionId: 'v1', versionNumber: 1, timestamp: Date.now(), changeDescription: 'Init', content: `Brainstorm {{num_ideas}} innovative product ideas for the following target market:Target Market: {{target_market}}Constraints: {{constraints}}`, author: 'System'}], performanceMetrics: {totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0}, createdAt: Date.now(), updatedAt: Date.now()
  },
  {
    id: 'prompt-code-review', title: 'Code Review: Security Audit', description: 'Reviews code for security vulnerabilities.', userNotes: 'Focus on OWASP Top 10.', associatedAITask: 'Code Review', functionCategory: 'code-writing', keywords: ['security', 'review', 'code'], tags: ['security'], content: `Review the following {{language}} code for security vulnerabilities. Focus on OWASP top 10:Code:{{code_snippet}}`, currentVersionNumber: 1, versions: [{versionId: 'v1', versionNumber: 1, timestamp: Date.now(), changeDescription: 'Init', content: `Review the following {{language}} code for security vulnerabilities. Focus on OWASP top 10:Code:{{code_snippet}}`, author: 'System'}], performanceMetrics: {totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0}, createdAt: Date.now(), updatedAt: Date.now()
  },
  {
    id: 'prompt-roleplay', title: 'Roleplay: Interview Prep', description: 'Simulates a job interview.', userNotes: 'Act as the hiring manager.', associatedAITask: 'Roleplay', functionCategory: 'custom', keywords: ['interview', 'roleplay'], tags: ['career'], content: `Act as a hiring manager for the role of {{job_title}} at a {{industry}} company. Ask me interview questions one by one and wait for my response.`, currentVersionNumber: 1, versions: [{versionId: 'v1', versionNumber: 1, timestamp: Date.now(), changeDescription: 'Init', content: `Act as a hiring manager for the role of {{job_title}} at a {{industry}} company. Ask me interview questions one by one and wait for my response.`, author: 'System'}], performanceMetrics: {totalExecutions: 0, averageQuality: 0, successRate: 0, averageTimeMs: 0}, createdAt: Date.now(), updatedAt: Date.now()
  }
];const INITIAL_EXECUTION_LOGS: PromptPerformanceExecution[] = [];

export default function PromptLibrary() {
  const [activeTab, setActiveTab] = useState<'library' | 'vcs' | 'analytics'>('library');
  const [prompts, setPrompts] = useState<StructuredPromptItem[]>([]);
  const [executionLogs, setExecutionLogs] = useState<PromptPerformanceExecution[]>([]);
  
  // Library filtering & search state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('All');
  
  // Create / Edit modal state
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingPromptId, setEditingPromptId] = useState<string | null>(null);
  const [editorTitle, setEditorTitle] = useState('');
  const [editorDescription, setEditorDescription] = useState('');
  const [editorUserNotes, setEditorUserNotes] = useState('');
  const [editorAssociatedAITask, setEditorAssociatedAITask] = useState('');
  const [editorCategory, setEditorCategory] = useState<PromptFunctionCategory>('content-generation');
  const [editorKeywords, setEditorKeywords] = useState('');
  const [editorTags, setEditorTags] = useState('');
  const [editorContent, setEditorContent] = useState('');
  const [versionChangeDescription, setVersionChangeDescription] = useState('');
  
  // VCS selected prompt state
  const [vcsSelectedPromptId, setVcsSelectedPromptId] = useState<string>('prompt-fastapi-prod');
  
  // Performance Log Modal state
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [logPromptId, setLogPromptId] = useState<string>('prompt-fastapi-prod');
  const [logQualityRating, setLogQualityRating] = useState<number>(5);
  const [logSuccess, setLogSuccess] = useState<boolean>(true);
  const [logTimeMs, setLogTimeMs] = useState<number>(1100);
  const [logModel, setLogModel] = useState<string>('gemini-3.1-pro-preview');
  const [logNotes, setLogNotes] = useState<string>('');

  // AI refinement states inside studio
  const [analysisResult, setAnalysisResult] = useState<PromptAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [alternatives, setAlternatives] = useState<string[]>([]);
  const [isGeneratingAlternatives, setIsGeneratingAlternatives] = useState(false);

  // Load from LocalStorage or seed defaults
  useEffect(() => {
    const savedLibrary = localStorage.getItem('ai_prompt_library_vcs_v2');
    if (savedLibrary) {
      try {
        setPrompts(JSON.parse(savedLibrary));
      } catch (e) {
        console.error("Failed to parse prompt library from localStorage", e);
        setPrompts(INITIAL_PROMPT_LIBRARY);
      }
    } else {
      setPrompts(INITIAL_PROMPT_LIBRARY);
    }

    const savedLogs = localStorage.getItem('ai_prompt_performance_logs_v2');
    if (savedLogs) {
      try {
        setExecutionLogs(JSON.parse(savedLogs));
      } catch (e) {
        console.error("Failed to parse execution logs from localStorage", e);
        setExecutionLogs(INITIAL_EXECUTION_LOGS);
      }
    } else {
      setExecutionLogs(INITIAL_EXECUTION_LOGS);
    }
  }, []);

  const saveLibrary = (newPrompts: StructuredPromptItem[]) => {
    setPrompts(newPrompts);
    localStorage.setItem('ai_prompt_library_vcs_v2', JSON.stringify(newPrompts));
  };

  const saveExecutionLogs = (newLogs: PromptPerformanceExecution[], updatedPrompts?: StructuredPromptItem[]) => {
    setExecutionLogs(newLogs);
    localStorage.setItem('ai_prompt_performance_logs_v2', JSON.stringify(newLogs));
    if (updatedPrompts) {
      saveLibrary(updatedPrompts);
    }
  };

  // ---------------------------------------------------------------------------
  // FILTERED PROMPTS
  // ---------------------------------------------------------------------------
  const filteredPrompts = useMemo(() => {
    return prompts.filter(p => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q) ||
        p.keywords.some(k => k.toLowerCase().includes(q)) ||
        p.tags.some(t => t.toLowerCase().includes(q));

      const matchesCategory =
        selectedCategoryFilter === 'All' || p.functionCategory === selectedCategoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [prompts, searchQuery, selectedCategoryFilter]);

  // ---------------------------------------------------------------------------
  // VCS SELECTED PROMPT
  // ---------------------------------------------------------------------------
  const vcsSelectedPrompt = useMemo(() => {
    return prompts.find(p => p.id === vcsSelectedPromptId) || prompts[0] || null;
  }, [prompts, vcsSelectedPromptId]);

  // ---------------------------------------------------------------------------
  // CREATE / EDIT & VERSION CONTROL HANDLERS
  // ---------------------------------------------------------------------------
  const handleOpenCreateModal = () => {
    setEditingPromptId(null);
    setEditorTitle('');
    setEditorDescription('');
    setEditorUserNotes('');
    setEditorAssociatedAITask('');
    setEditorCategory('content-generation');
    setEditorKeywords('');
    setEditorTags('');
    setEditorContent('');
    setVersionChangeDescription('Initial prompt version.');
    setAnalysisResult(null);
    setAlternatives([]);
    setIsEditorOpen(true);
  };

  const handleOpenEditModal = (prompt: StructuredPromptItem) => {
    setEditingPromptId(prompt.id);
    setEditorTitle(prompt.title);
    setEditorDescription(prompt.description);
    setEditorUserNotes(prompt.userNotes || '');
    setEditorAssociatedAITask(prompt.associatedAITask || '');
    setEditorCategory(prompt.functionCategory);
    setEditorKeywords(prompt.keywords.join(', '));
    setEditorTags(prompt.tags.join(', '));
    setEditorContent(prompt.content);
    setVersionChangeDescription('');
    setAnalysisResult(null);
    setAlternatives([]);
    setIsEditorOpen(true);
  };

  const handleSavePromptWithVCS = () => {
    if (!editorTitle.trim() || !editorContent.trim()) return;

    const parsedKeywords = editorKeywords
      .split(',')
      .map(k => k.trim())
      .filter(Boolean);
    const parsedTags = editorTags
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);

    if (editingPromptId) {
      // Modifying an existing prompt -> Create new timestamped Version if content changed or user provided version change description
      const existingPrompt = prompts.find(p => p.id === editingPromptId);
      if (!existingPrompt) return;

      const newVersionNum = existingPrompt.currentVersionNumber + 1;
      const newVersion: PromptVersionItem = {
        versionId: `v${newVersionNum}-${existingPrompt.id}-${Date.now()}`,
        versionNumber: newVersionNum,
        timestamp: Date.now(),
        changeDescription: versionChangeDescription.trim() || `Updated prompt content to v${newVersionNum}.`,
        content: editorContent,
        author: 'Current User'
      };

      const updatedPrompts = prompts.map(p => {
        if (p.id === editingPromptId) {
          return {
            ...p,
            title: editorTitle.trim(),
            description: editorDescription.trim(),
            functionCategory: editorCategory,
            keywords: parsedKeywords.length > 0 ? parsedKeywords : ['general'],
            tags: parsedTags.length > 0 ? parsedTags : ['custom'],
            content: editorContent,
            currentVersionNumber: newVersionNum,
            versions: [newVersion, ...p.versions],
            updatedAt: Date.now()
          };
        }
        return p;
      });

      saveLibrary(updatedPrompts);
      setVcsSelectedPromptId(editingPromptId);
    } else {
      // Creating a new prompt -> Start at Version 1
      const newId = `prompt-${Math.random().toString(36).substring(2, 9)}`;
      const firstVersion: PromptVersionItem = {
        versionId: `v1-${newId}-${Date.now()}`,
        versionNumber: 1,
        timestamp: Date.now(),
        changeDescription: versionChangeDescription.trim() || 'Initial prompt creation.',
        content: editorContent,
        author: 'Current User'
      };

      const newPrompt: StructuredPromptItem = {
        id: newId,
        title: editorTitle.trim(),
        description: editorDescription.trim(),
        functionCategory: editorCategory,
        keywords: parsedKeywords.length > 0 ? parsedKeywords : ['general'],
        tags: parsedTags.length > 0 ? parsedTags : ['custom'],
        content: editorContent,
        currentVersionNumber: 1,
        versions: [firstVersion],
        performanceMetrics: {
          totalExecutions: 0,
          averageQuality: 0,
          successRate: 0,
          averageTimeMs: 0
        },
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      saveLibrary([newPrompt, ...prompts]);
      setVcsSelectedPromptId(newId);
    }

    setIsEditorOpen(false);
  };

  const handleRestoreVersion = (promptId: string, version: PromptVersionItem) => {
    const targetPrompt = prompts.find(p => p.id === promptId);
    if (!targetPrompt) return;

    const newVersionNum = targetPrompt.currentVersionNumber + 1;
    const restoreVersion: PromptVersionItem = {
      versionId: `v${newVersionNum}-${targetPrompt.id}-${Date.now()}`,
      versionNumber: newVersionNum,
      timestamp: Date.now(),
      changeDescription: `Restored from v${version.versionNumber}: ${version.changeDescription}`,
      content: version.content,
      author: 'Current User'
    };

    const updatedPrompts = prompts.map(p => {
      if (p.id === promptId) {
        return {
          ...p,
          content: version.content,
          currentVersionNumber: newVersionNum,
          versions: [restoreVersion, ...p.versions],
          updatedAt: Date.now()
        };
      }
      return p;
    });

    saveLibrary(updatedPrompts);
  };

  const handleDeletePrompt = (promptId: string) => {
    const remaining = prompts.filter(p => p.id !== promptId);
    saveLibrary(remaining);
    if (vcsSelectedPromptId === promptId && remaining.length > 0) {
      setVcsSelectedPromptId(remaining[0].id);
    }
  };

  // ---------------------------------------------------------------------------
  // PERFORMANCE METRICS & LOGGING
  // ---------------------------------------------------------------------------
  const handleOpenLogModal = (promptId: string) => {
    setLogPromptId(promptId);
    setLogQualityRating(5);
    setLogSuccess(true);
    setLogTimeMs(1100);
    setLogModel('gemini-3.1-pro-preview');
    setLogNotes('');
    setIsLogModalOpen(true);
  };

  const handleSaveExecutionLog = () => {
    const targetPrompt = prompts.find(p => p.id === logPromptId);
    if (!targetPrompt) return;

    const newExec: PromptPerformanceExecution = {
      id: `exec-${Date.now()}`,
      promptId: targetPrompt.id,
      promptTitle: targetPrompt.title,
      versionNumber: targetPrompt.currentVersionNumber,
      functionCategory: targetPrompt.functionCategory,
      timestamp: Date.now(),
      qualityRating: logQualityRating,
      completionSuccess: logSuccess,
      timeTakenMs: logTimeMs,
      modelUsed: logModel,
      notes: logNotes.trim() || undefined
    };

    const nextLogs = [newExec, ...executionLogs];

    // Recompute prompt's aggregate metrics
    const promptExecs = nextLogs.filter(l => l.promptId === targetPrompt.id);
    const totalExecs = promptExecs.length;
    const avgQuality = Number(
      (promptExecs.reduce((sum, e) => sum + e.qualityRating, 0) / totalExecs).toFixed(1)
    );
    const successCount = promptExecs.filter(e => e.completionSuccess).length;
    const successRate = Number(((successCount / totalExecs) * 100).toFixed(1));
    const avgTimeMs = Math.round(
      promptExecs.reduce((sum, e) => sum + e.timeTakenMs, 0) / totalExecs
    );

    const updatedPrompts = prompts.map(p => {
      if (p.id === targetPrompt.id) {
        return {
          ...p,
          performanceMetrics: {
            totalExecutions: totalExecs,
            averageQuality: avgQuality,
            successRate: successRate,
            averageTimeMs: avgTimeMs
          }
        };
      }
      return p;
    });

    saveExecutionLogs(nextLogs, updatedPrompts);
    setIsLogModalOpen(false);
  };

  // ---------------------------------------------------------------------------
  // CATEGORY AND INSIGHT SUMMARY COMPUTATIONS
  // ---------------------------------------------------------------------------
  const categorySummaryStats = useMemo(() => {
    const categories: PromptFunctionCategory[] = [
      'content-generation',
      'code-writing',
      'brainstorming',
      'data-analysis',
      'governance-audit'
    ];

    return categories.map(cat => {
      const logsForCat = executionLogs.filter(l => l.functionCategory === cat);
      const totalRuns = logsForCat.length;
      const avgRating = totalRuns
        ? Number((logsForCat.reduce((sum, l) => sum + l.qualityRating, 0) / totalRuns).toFixed(1))
        : 0;
      const successRate = totalRuns
        ? Number(((logsForCat.filter(l => l.completionSuccess).length / totalRuns) * 100).toFixed(1))
        : 0;
      const avgLatency = totalRuns
        ? Math.round(logsForCat.reduce((sum, l) => sum + l.timeTakenMs, 0) / totalRuns)
        : 0;

      return {
        category: cat,
        totalRuns,
        avgRating,
        successRate,
        avgLatency
      };
    });
  }, [executionLogs]);

  // Overall Library KPIs
  const overallKPIs = useMemo(() => {
    const totalRuns = executionLogs.length;
    const avgRating = totalRuns
      ? Number((executionLogs.reduce((sum, l) => sum + l.qualityRating, 0) / totalRuns).toFixed(1))
      : 0;
    const successRate = totalRuns
      ? Number(((executionLogs.filter(l => l.completionSuccess).length / totalRuns) * 100).toFixed(1))
      : 0;
    const avgTimeMs = totalRuns
      ? Math.round(executionLogs.reduce((sum, l) => sum + l.timeTakenMs, 0) / totalRuns)
      : 0;

    return { totalRuns, avgRating, successRate, avgTimeMs };
  }, [executionLogs]);

  // ---------------------------------------------------------------------------
  // AI REFINEMENT HELPERS INSIDE EDITOR
  // ---------------------------------------------------------------------------
  const handleAnalyzePromptContent = async () => {
    if (!editorContent.trim()) return;
    setIsAnalyzing(true);
    const res = await analyzePromptComplexity(editorContent);
    setAnalysisResult(res || null);
    setIsAnalyzing(false);
  };

  const handleGenerateAlternativesContent = async () => {
    if (!editorContent.trim()) return;
    setIsGeneratingAlternatives(true);
    const res = await generateAlternativePhrasings(editorContent);
    setAlternatives(res);
    setIsGeneratingAlternatives(false);
  };

  // ---------------------------------------------------------------------------
  // RENDER UI
  // ---------------------------------------------------------------------------
  return (
    <div className="flex flex-col h-full bg-zinc-50 rounded-xl overflow-hidden shadow-xs border border-zinc-200">
      {/* Top Header & Tab Navigation */}
      <div className="p-6 bg-white border-b border-zinc-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-indigo-50 text-indigo-700 border border-indigo-200">
              Enterprise Prompt Architecture v2.4
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
              VCS &amp; Performance Telemetry Enabled
            </span>
          </div>
          <h2 className="text-xl font-bold text-zinc-900 flex items-center gap-2.5 mt-1.5">
            <Folder className="w-6 h-6 text-indigo-600" />
            AI Prompt Library, Version Control &amp; Performance Analytics
          </h2>
          <p className="text-sm text-zinc-500 mt-1">
            Manage structured AI prompts by function category, track timestamped version histories with rollback, and measure output quality &amp; latency.
          </p>
        </div>

        {/* Action Tabs */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('library')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'library'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            Structured Library ({prompts.length})
          </button>
          <button
            onClick={() => setActiveTab('vcs')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'vcs'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
            }`}
          >
            <GitBranch className="w-4 h-4" />
            Version Control (VCS)
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'analytics'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Performance &amp; Insights ({executionLogs.length} runs)
          </button>
          <button
            onClick={handleOpenCreateModal}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs transition ml-2"
          >
            <Plus className="w-4 h-4" />
            New Prompt
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: STRUCTURED PROMPT LIBRARY */}
      {/* ===================================================================== */}
      {activeTab === 'library' && (
        <div className="flex-1 overflow-y-auto p-6 space-y-6 animate-fade-in">
          {/* Search and Category Filter Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-zinc-200 shadow-3xs">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'All', label: 'All Categories' },
                  { id: 'content-generation', label: 'Content Gen' },
                  { id: 'code-writing', label: 'Code Writing' },
                  { id: 'brainstorming', label: 'Brainstorming' },
                  { id: 'data-analysis', label: 'Data Analysis' },
                  { id: 'governance-audit', label: 'Governance Audit' }
                ] as const
              ).map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategoryFilter(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    selectedCategoryFilter === cat.id
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="relative min-w-[280px]">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search prompt titles, keywords, tags, or content..."
                className="w-full pl-9 pr-4 py-2 border border-zinc-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Prompts Grid */}
          {filteredPrompts.length === 0 ? (
            <div className="bg-white rounded-xl border border-zinc-200 p-12 text-center text-zinc-500">
              <Folder className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
              <div className="text-base font-bold text-zinc-700">No matching prompts found</div>
              <p className="text-xs text-zinc-400 mt-1">
                Try clearing your search query or switching the function category filter.
              </p>
              <button
                onClick={handleOpenCreateModal}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition"
              >
                <Plus className="w-4 h-4" />
                Create New Prompt
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredPrompts.map(prompt => {
                const isHighPerformance =
                  prompt.performanceMetrics.averageQuality >= 4.5 &&
                  prompt.performanceMetrics.successRate >= 90;

                return (
                  <div
                    key={prompt.id}
                    className="bg-white p-5 rounded-xl border border-zinc-200 shadow-3xs hover:border-indigo-300 transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Top Row: Category badge & Version Badge */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-indigo-50 text-indigo-700 border border-indigo-200">
                            {prompt.functionCategory.replace('-', ' ')}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-zinc-100 text-zinc-700 border border-zinc-200 flex items-center gap-1">
                            <GitBranch className="w-3 h-3 text-indigo-600" />
                            v{prompt.currentVersionNumber}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleOpenEditModal(prompt)}
                            className="p-1.5 text-zinc-500 hover:text-indigo-600 hover:bg-indigo-50 rounded transition"
                            title="Edit & Create New Version"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setVcsSelectedPromptId(prompt.id);
                              setActiveTab('vcs');
                            }}
                            className="p-1.5 text-zinc-500 hover:text-indigo-600 hover:bg-indigo-50 rounded transition"
                            title="View VCS History"
                          >
                            <History className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeletePrompt(prompt.id)}
                            className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded transition"
                            title="Delete Prompt"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Title & Description */}
                      <h3 className="text-base font-bold text-zinc-900 mb-1">{prompt.title}</h3>
                      <p className="text-xs text-zinc-600 leading-relaxed mb-3">
                        {prompt.description}
                      </p>

                      {/* Keywords */}
                      <div className="flex flex-wrap gap-1 mb-3">
                        {prompt.keywords.map(kw => (
                          <span
                            key={kw}
                            className="px-2 py-0.5 bg-zinc-100 text-zinc-600 text-[10px] font-mono rounded"
                          >
                            #{kw}
                          </span>
                        ))}
                      </div>

                      {/* Prompt Content Preview */}
                      <div className="bg-zinc-900 text-zinc-200 font-mono text-xs p-3 rounded-lg border border-zinc-800 max-h-32 overflow-y-auto mb-4 whitespace-pre-wrap">
                        {prompt.content}
                      </div>
                    </div>

                    {/* Footer: Performance Metrics Strip & Action Buttons */}
                    <div className="pt-3 border-t border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1 text-xs font-bold text-zinc-800">
                          <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-400" />
                          {prompt.performanceMetrics.averageQuality > 0
                            ? prompt.performanceMetrics.averageQuality
                            : 'N/A'}{' '}
                          <span className="text-zinc-400 font-normal">
                            ({prompt.performanceMetrics.totalExecutions})
                          </span>
                        </div>

                        <div className="flex items-center gap-1 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          {prompt.performanceMetrics.successRate > 0
                            ? `${prompt.performanceMetrics.successRate}%`
                            : 'N/A'}{' '}
                          <span className="text-[10px] text-zinc-400 font-normal">Success</span>
                        </div>

                        <div className="flex items-center gap-1 text-xs text-zinc-500">
                          <Clock className="w-3.5 h-3.5 text-zinc-400" />
                          {prompt.performanceMetrics.averageTimeMs > 0
                            ? `${prompt.performanceMetrics.averageTimeMs}ms`
                            : 'N/A'}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenLogModal(prompt.id)}
                          className="px-2.5 py-1 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded text-xs font-bold flex items-center gap-1 transition"
                        >
                          <Play className="w-3.5 h-3.5 text-indigo-600" />
                          Log Run
                        </button>
                        <button
                          onClick={() => {
                            setVcsSelectedPromptId(prompt.id);
                            setActiveTab('vcs');
                          }}
                          className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded text-xs font-bold flex items-center gap-1 transition"
                        >
                          <GitBranch className="w-3.5 h-3.5" />
                          Versions ({prompt.versions.length})
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: PROMPT VERSION CONTROL SYSTEM (VCS) */}
      {/* ===================================================================== */}
      {activeTab === 'vcs' && (
        <div className="flex-1 overflow-y-auto p-6 space-y-6 animate-fade-in">
          {/* Prompt Selector Bar */}
          <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-3xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg">
                <GitBranch className="w-5 h-5" />
              </div>
              <div>
                <label className="text-[10px] font-mono font-bold text-zinc-400 uppercase block">
                  Select Prompt for Version Inspection
                </label>
                <select
                  value={vcsSelectedPromptId}
                  onChange={e => setVcsSelectedPromptId(e.target.value)}
                  className="text-sm font-bold text-zinc-900 bg-transparent border-0 pr-6 py-0.5 outline-none cursor-pointer"
                >
                  {prompts.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.title} (v{p.currentVersionNumber})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {vcsSelectedPrompt && (
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-mono font-bold rounded-lg border border-indigo-200">
                  Total Versions: {vcsSelectedPrompt.versions.length}
                </span>
                <button
                  onClick={() => handleOpenEditModal(vcsSelectedPrompt)}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  Modify &amp; Create Version
                </button>
              </div>
            )}
          </div>

          {/* Version Timeline */}
          {vcsSelectedPrompt ? (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-zinc-800 uppercase tracking-wider flex items-center gap-2">
                <History className="w-4 h-4 text-indigo-600" />
                Version Timeline for &ldquo;{vcsSelectedPrompt.title}&rdquo;
              </h3>

              <div className="space-y-4 relative before:absolute before:left-6 before:top-4 before:bottom-4 before:w-0.5 before:bg-zinc-200">
                {vcsSelectedPrompt.versions.map((version, idx) => {
                  const isCurrent = version.versionNumber === vcsSelectedPrompt.currentVersionNumber;

                  return (
                    <div
                      key={version.versionId}
                      className={`relative pl-12 bg-white p-5 rounded-xl border transition-all ${
                        isCurrent
                          ? 'border-indigo-500 shadow-md bg-indigo-50/10'
                          : 'border-zinc-200 shadow-3xs hover:border-zinc-300'
                      }`}
                    >
                      {/* Timeline Node */}
                      <div
                        className={`absolute left-3.5 top-5 w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] font-bold ${
                          isCurrent
                            ? 'bg-indigo-600 border-white text-white shadow-sm ring-4 ring-indigo-100'
                            : 'bg-white border-zinc-400 text-zinc-700'
                        }`}
                      >
                        {version.versionNumber}
                      </div>

                      {/* Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2.5">
                          <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-zinc-900 text-white">
                            v{version.versionNumber}
                          </span>
                          {isCurrent && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-emerald-100 text-emerald-800 border border-emerald-300">
                              Active Version
                            </span>
                          )}
                          <span className="text-xs text-zinc-500 font-medium">
                            {new Date(version.timestamp).toLocaleString()}
                          </span>
                        </div>

                        {!isCurrent && (
                          <button
                            onClick={() => handleRestoreVersion(vcsSelectedPrompt.id, version)}
                            className="px-3 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-xs font-bold flex items-center gap-1.5 transition self-start sm:self-auto"
                          >
                            <RotateCcw className="w-3.5 h-3.5 text-amber-600" />
                            Restore This Version
                          </button>
                        )}
                      </div>

                      {/* Change Description */}
                      <div className="bg-zinc-50 p-3 rounded-lg border border-zinc-200 mb-3 text-xs text-zinc-700">
                        <span className="font-bold text-zinc-900">Change Note: </span>
                        {version.changeDescription}
                        <span className="block text-[11px] text-zinc-400 mt-1">
                          Author: {version.author || 'System User'}
                        </span>
                      </div>

                      {/* Prompt Content */}
                      <div className="bg-zinc-900 text-zinc-200 font-mono text-xs p-4 rounded-lg border border-zinc-800 whitespace-pre-wrap">
                        {version.content}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-zinc-200 p-12 text-center text-zinc-500">
              Please select a prompt to inspect its version timeline.
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: PROMPT PERFORMANCE TRACKING & ANALYTICS */}
      {/* ===================================================================== */}
      {activeTab === 'analytics' && (
        <div className="flex-1 overflow-y-auto p-6 space-y-6 animate-fade-in">
          {/* Top KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-3xs">
              <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase block mb-1">
                Library Quality Rating
              </span>
              <div className="flex items-center gap-2">
                <Star className="w-6 h-6 text-yellow-500 fill-yellow-400" />
                <span className="text-2xl font-black text-zinc-900">
                  {overallKPIs.avgRating} / 5.0
                </span>
              </div>
              <span className="text-xs text-zinc-400 mt-1 block">
                User-provided rating across all executions
              </span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-3xs">
              <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase block mb-1">
                Task Completion Success
              </span>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                <span className="text-2xl font-black text-emerald-700">
                  {overallKPIs.successRate}%
                </span>
              </div>
              <span className="text-xs text-zinc-400 mt-1 block">
                Percentage of prompt executions completed successfully
              </span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-3xs">
              <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase block mb-1">
                Average Latency
              </span>
              <div className="flex items-center gap-2">
                <Clock className="w-6 h-6 text-indigo-600" />
                <span className="text-2xl font-black text-zinc-900">{overallKPIs.avgTimeMs} ms</span>
              </div>
              <span className="text-xs text-zinc-400 mt-1 block">
                Average roundtrip generation time
              </span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-3xs">
              <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase block mb-1">
                Total Executions Tracked
              </span>
              <div className="flex items-center gap-2">
                <BarChart3 className="w-6 h-6 text-purple-600" />
                <span className="text-2xl font-black text-zinc-900">{overallKPIs.totalRuns}</span>
              </div>
              <span className="text-xs text-zinc-400 mt-1 block">
                Log entries across 5 function categories
              </span>
            </div>
          </div>

          {/* Use Case Effectiveness Breakdown Table */}
          <div className="bg-white rounded-xl border border-zinc-200 shadow-3xs overflow-hidden">
            <div className="p-5 border-b border-zinc-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
                  <Award className="w-5 h-5 text-indigo-600" />
                  Prompt Performance by Use Case / Function Category
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Analyze which prompt categories deliver highest quality ratings and completion success rates.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-50 border-b border-zinc-200 text-[10px] font-mono font-bold text-zinc-500 uppercase">
                    <th className="p-3.5">Function Category</th>
                    <th className="p-3.5">Total Runs</th>
                    <th className="p-3.5">Avg Quality Rating</th>
                    <th className="p-3.5">Completion Success Rate</th>
                    <th className="p-3.5">Avg Latency</th>
                    <th className="p-3.5 text-right">Insight Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-xs text-zinc-800">
                  {categorySummaryStats.map(stat => (
                    <tr key={stat.category} className="hover:bg-zinc-50/80">
                      <td className="p-3.5 font-bold text-zinc-900 capitalize">
                        {stat.category.replace('-', ' ')}
                      </td>
                      <td className="p-3.5 font-mono">{stat.totalRuns}</td>
                      <td className="p-3.5">
                        <div className="flex items-center gap-1 font-bold">
                          <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-400" />
                          {stat.avgRating > 0 ? `${stat.avgRating} / 5.0` : 'No runs'}
                        </div>
                      </td>
                      <td className="p-3.5">
                        <div className="flex items-center gap-1.5">
                          <div className="w-16 bg-zinc-200 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-emerald-500 h-full rounded-full"
                              style={{ width: `${stat.successRate}%` }}
                            />
                          </div>
                          <span className="font-mono font-bold text-emerald-700">
                            {stat.successRate}%
                          </span>
                        </div>
                      </td>
                      <td className="p-3.5 font-mono">
                        {stat.avgLatency > 0 ? `${stat.avgLatency} ms` : 'N/A'}
                      </td>
                      <td className="p-3.5 text-right">
                        {stat.avgRating >= 4.7 && stat.successRate >= 90 ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            HIGH PERFORMING
                          </span>
                        ) : stat.totalRuns === 0 ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-zinc-100 text-zinc-500 border border-zinc-200">
                            NO TELEMETRY
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                            OPTIMAL
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Performance Logs Table */}
          <div className="bg-white rounded-xl border border-zinc-200 shadow-3xs overflow-hidden">
            <div className="p-5 border-b border-zinc-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-indigo-600" />
                  Execution Performance Logs ({executionLogs.length})
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Individual prompt runs with model, latency, quality rating, and completion success.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-50 border-b border-zinc-200 text-[10px] font-mono font-bold text-zinc-500 uppercase">
                    <th className="p-3.5">Timestamp</th>
                    <th className="p-3.5">Prompt Title / Version</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5">Model</th>
                    <th className="p-3.5">Quality Rating</th>
                    <th className="p-3.5">Completion</th>
                    <th className="p-3.5">Latency</th>
                    <th className="p-3.5">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-xs text-zinc-800">
                  {executionLogs.map(log => (
                    <tr key={log.id} className="hover:bg-zinc-50/80">
                      <td className="p-3.5 font-mono text-[11px] text-zinc-500 whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td className="p-3.5 font-bold text-zinc-900">
                        {log.promptTitle}{' '}
                        <span className="text-[10px] font-mono text-zinc-500 bg-zinc-100 px-1.5 py-0.5 rounded ml-1">
                          v{log.versionNumber}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-50 text-indigo-700">
                          {log.functionCategory}
                        </span>
                      </td>
                      <td className="p-3.5 font-mono text-zinc-600">{log.modelUsed}</td>
                      <td className="p-3.5">
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map(star => (
                            <Star
                              key={star}
                              className={`w-3.5 h-3.5 ${
                                star <= log.qualityRating
                                  ? 'text-yellow-500 fill-yellow-400'
                                  : 'text-zinc-200'
                              }`}
                            />
                          ))}
                        </div>
                      </td>
                      <td className="p-3.5">
                        {log.completionSuccess ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                            <Check className="w-3.5 h-3.5" /> SUCCESS
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-rose-600 font-bold">
                            <X className="w-3.5 h-3.5" /> FAILED
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 font-mono text-zinc-700">{log.timeTakenMs} ms</td>
                      <td className="p-3.5 text-zinc-500 max-w-xs truncate">{log.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL: CREATE / EDIT PROMPT WITH VCS CHANGE DESCRIPTION */}
      {/* ===================================================================== */}
      {isEditorOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="p-5 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
              <h3 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-indigo-600" />
                {editingPromptId
                  ? 'Edit Prompt & Create New Version Checkpoint'
                  : 'Create Structured Prompt'}
              </h3>
              <button
                onClick={() => setIsEditorOpen(false)}
                className="p-1 text-zinc-400 hover:text-zinc-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">
                    Prompt Title *
                  </label>
                  <input
                    type="text"
                    value={editorTitle}
                    onChange={e => setEditorTitle(e.target.value)}
                    placeholder="e.g. FastAPI Production Endpoint Generator"
                    className="w-full p-2.5 border border-zinc-300 rounded-lg text-xs font-medium outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">
                    Function Category *
                  </label>
                  <select
                    value={editorCategory}
                    onChange={e => setEditorCategory(e.target.value as PromptFunctionCategory)}
                    className="w-full p-2.5 border border-zinc-300 rounded-lg text-xs font-bold text-zinc-900 outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="content-generation">Content Generation</option>
                    <option value="code-writing">Code Writing</option>
                    <option value="brainstorming">Brainstorming</option>
                    <option value="data-analysis">Data Analysis</option>
                    <option value="governance-audit">Governance Audit</option>
                    <option value="custom">Custom Use Case</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Description *</label>
                <input
                  type="text"
                  value={editorDescription}
                  onChange={e => setEditorDescription(e.target.value)}
                  placeholder="Short description of what this prompt accomplishes..."
                  className="w-full p-2.5 border border-zinc-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">
                    Keywords (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={editorKeywords}
                    onChange={e => setEditorKeywords(e.target.value)}
                    placeholder="e.g. fastapi, python, pydantic, openapi"
                    className="w-full p-2.5 border border-zinc-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">
                    Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={editorTags}
                    onChange={e => setEditorTags(e.target.value)}
                    placeholder="e.g. backend, production, v2"
                    className="w-full p-2.5 border border-zinc-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Version Control Change Description */}
              <div className="bg-indigo-50/70 p-3.5 rounded-xl border border-indigo-200">
                <label className="block text-xs font-bold text-indigo-900 mb-1 flex items-center gap-1.5">
                  <GitBranch className="w-4 h-4 text-indigo-600" />
                  Version Control: Description of Changes *
                </label>
                <input
                  type="text"
                  value={versionChangeDescription}
                  onChange={e => setVersionChangeDescription(e.target.value)}
                  placeholder={
                    editingPromptId
                      ? 'What changed in this version? (e.g. Added OAuth2 headers)'
                      : 'Initial prompt creation.'
                  }
                  className="w-full p-2.5 bg-white border border-indigo-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Prompt Text Content */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Prompt Content (with placeholders e.g. {'{{variable_name}}'}) *
                </label>
                <textarea
                  value={editorContent}
                  onChange={e => setEditorContent(e.target.value)}
                  placeholder="Enter your prompt text here..."
                  rows={8}
                  className="w-full p-3 border border-zinc-300 rounded-lg text-xs font-mono outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* AI Refinement & Analysis inside Editor */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={handleAnalyzePromptContent}
                  disabled={!editorContent.trim() || isAnalyzing}
                  className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-xs font-bold flex items-center gap-1.5 disabled:opacity-50 transition"
                >
                  {isAnalyzing ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  )}
                  AI Clarity Analysis
                </button>
                <button
                  type="button"
                  onClick={handleGenerateAlternativesContent}
                  disabled={!editorContent.trim() || isGeneratingAlternatives}
                  className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-bold flex items-center gap-1.5 disabled:opacity-50 transition"
                >
                  {isGeneratingAlternatives ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Zap className="w-3.5 h-3.5 text-emerald-600" />
                  )}
                  Generate Alternative Variations
                </button>
              </div>

              {analysisResult && (
                <div className="p-4 bg-amber-50/50 border border-amber-200 rounded-xl space-y-2 text-xs">
                  <div className="font-bold text-amber-900 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-amber-600" /> Clarity Score:{' '}
                    {analysisResult.ambiguityScore ?? analysisResult.score}/100
                  </div>
                  {analysisResult.suggestions?.map((s, i) => (
                    <div
                      key={i}
                      className="bg-white p-2 rounded border border-amber-100 text-zinc-700"
                    >
                      <span className="font-bold text-amber-800">{s.reason}:</span>{' '}
                      <span className="text-emerald-700">&rarr; {s.improved}</span>
                    </div>
                  ))}
                </div>
              )}

              {alternatives.length > 0 && (
                <div className="p-4 bg-emerald-50/50 border border-emerald-200 rounded-xl space-y-2 text-xs">
                  <div className="font-bold text-emerald-900">Alternative Phrasings:</div>
                  {alternatives.map((alt, i) => (
                    <div
                      key={i}
                      onClick={() => setEditorContent(alt)}
                      className="bg-white p-2.5 rounded border border-emerald-100 text-zinc-800 cursor-pointer hover:border-emerald-400 font-mono"
                    >
                      {alt}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-zinc-200 bg-zinc-50 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                className="px-4 py-2 bg-zinc-200 hover:bg-zinc-300 text-zinc-800 rounded-lg text-xs font-bold transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSavePromptWithVCS}
                disabled={!editorTitle.trim() || !editorContent.trim()}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs disabled:opacity-50 transition"
              >
                <Save className="w-4 h-4" />
                {editingPromptId ? 'Save & Version Checkpoint' : 'Create Prompt'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL: LOG PROMPT PERFORMANCE EXECUTION */}
      {/* ===================================================================== */}
      {isLogModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="p-5 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
              <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
                <Play className="w-5 h-5 text-indigo-600" />
                Record Prompt Execution Telemetry
              </h3>
              <button
                onClick={() => setIsLogModalOpen(false)}
                className="p-1 text-zinc-400 hover:text-zinc-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Model Used
                </label>
                <select
                  value={logModel}
                  onChange={e => setLogModel(e.target.value)}
                  className="w-full p-2.5 border border-zinc-300 rounded-lg text-xs font-mono outline-none"
                >
                  <option value="gemini-3.1-pro-preview">gemini-3.1-pro-preview</option>
                  <option value="gemini-2.5-pro">gemini-2.5-pro</option>
                  <option value="gemini-2.5-flash">gemini-2.5-flash</option>
                  <option value="gemini-1.5-pro">gemini-1.5-pro</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">
                    Quality Rating (1 to 5 Stars) *
                  </label>
                  <div className="flex items-center gap-1.5 pt-1">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setLogQualityRating(star)}
                        className="p-1 hover:scale-110 transition-transform"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= logQualityRating
                              ? 'text-yellow-500 fill-yellow-400'
                              : 'text-zinc-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">
                    Task Completion Success *
                  </label>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setLogSuccess(true)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition ${
                        logSuccess
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-zinc-100 border-zinc-300 text-zinc-700'
                      }`}
                    >
                      Yes (Success)
                    </button>
                    <button
                      type="button"
                      onClick={() => setLogSuccess(false)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition ${
                        !logSuccess
                          ? 'bg-rose-600 border-rose-600 text-white'
                          : 'bg-zinc-100 border-zinc-300 text-zinc-700'
                      }`}
                    >
                      No (Failed)
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Time Taken / Latency (ms) *
                </label>
                <input
                  type="number"
                  value={logTimeMs}
                  onChange={e => setLogTimeMs(Number(e.target.value))}
                  className="w-full p-2.5 border border-zinc-300 rounded-lg text-xs font-mono outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Notes / Qualitative Observation (Optional)
                </label>
                <input
                  type="text"
                  value={logNotes}
                  onChange={e => setLogNotes(e.target.value)}
                  placeholder="e.g. Excellent Pydantic schemas, response in under 1.1s."
                  className="w-full p-2.5 border border-zinc-300 rounded-lg text-xs outline-none"
                />
              </div>
            </div>

            <div className="p-4 border-t border-zinc-200 bg-zinc-50 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsLogModalOpen(false)}
                className="px-4 py-2 bg-zinc-200 hover:bg-zinc-300 text-zinc-800 rounded-lg text-xs font-bold transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveExecutionLog}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition"
              >
                <Save className="w-4 h-4" />
                Record Execution Log
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

