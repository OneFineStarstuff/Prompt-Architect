import React, { useState } from 'react';
import { PromptVersion, PromptBranch, PromptTemplate } from '../../types';
import { usePersonas } from '../../contexts/PersonaContext';
import {
  GitCommit,
  GitBranch,
  GitMerge,
  Save,
  RotateCcw,
  Clock,
  Tag,
  SplitSquareVertical,
  ArrowRightLeft,
  Activity,
  ShieldCheck,
  ShieldAlert,
  TrendingUp,
  Plus,
  Check,
  ChevronDown,
  User,
  Hash,
  AlertCircle,
  Mic,
} from 'lucide-react';
import { useToast } from './Toast';
import { PromptVisualDiffViewer, DiffRevertPayload } from './PromptVisualDiffViewer';
import { PromptSafetyScoreChart } from './PromptSafetyScoreChart';
import { PromptDriftMonitor } from './PromptDriftMonitor';
import { BranchTreeGraph } from './BranchTreeGraph';
import { evaluatePromptSafety } from '../../utils/safetyScorer';

interface PromptVersionsTabProps {
  promptText: string;
  setPromptText: (text: string) => void;
  versions: PromptVersion[];
  setVersions: (updater: (prev: PromptVersion[]) => PromptVersion[] | PromptVersion[]) => void;
  setActiveTab: (tab: any) => void;
  onRestoreVersion?: (version: PromptVersion) => void;
  onLoadBlogExample?: () => void;
  autoVersionEnabled?: boolean;
  currentBranch?: string;
  setCurrentBranch?: (b: string) => void;
  branches?: PromptBranch[];
  setBranches?: React.Dispatch<React.SetStateAction<PromptBranch[]>>;
  onRecordVoiceForVersion?: (versionId: string) => void;
  templates?: Partial<PromptTemplate>[];
  activeTemplateId?: string | null;
}

const DEFAULT_BRANCHES: PromptBranch[] = [
  { name: 'main', description: 'Production-ready stable prompts', createdAt: Date.now() - 86400000 * 10, isDefault: true },
  { name: 'experimental-rag', description: 'Testing high-density OPA/NIST context injection', createdAt: Date.now() - 86400000 * 3 },
  { name: 'strict-safety', description: 'Mandatory negative constraints and zero-speculation bounds', createdAt: Date.now() - 86400000 * 2 },
];

export const PromptVersionsTab: React.FC<PromptVersionsTabProps> = ({
  promptText,
  setPromptText,
  versions,
  setVersions,
  setActiveTab,
  onRestoreVersion,
  onLoadBlogExample,
  autoVersionEnabled = true,
  currentBranch: propCurrentBranch,
  setCurrentBranch: propSetCurrentBranch,
  branches: propBranches,
  setBranches: propSetBranches,
  onRecordVoiceForVersion,
  templates: propTemplates,
  activeTemplateId,
}) => {
  const { templates: contextTemplates } = usePersonas();
  const resolvedTemplates = propTemplates || contextTemplates;
  const { addToast } = useToast();
  const [note, setNote] = useState('');
  const [authorName, setAuthorName] = useState('Senior Prompt Engineer');
  const [activeSubTab, setActiveSubTab] = useState<'list' | 'tree' | 'drift' | 'chart' | 'diff'>('list');

  // Branching State (uses lifted state if provided, otherwise internal fallback)
  const [localBranches, setLocalBranches] = useState<PromptBranch[]>(() => {
    const saved = localStorage.getItem('omni_prompt_branches');
    return saved ? JSON.parse(saved) : DEFAULT_BRANCHES;
  });
  const branches = propBranches || localBranches;
  const setBranches = propSetBranches || setLocalBranches;

  const [localCurrentBranch, setLocalCurrentBranch] = useState<string>(() => {
    return localStorage.getItem('omni_prompt_current_branch') || 'main';
  });
  const currentBranch = propCurrentBranch || localCurrentBranch;
  const setCurrentBranch = propSetCurrentBranch || setLocalCurrentBranch;

  const [showNewBranchModal, setShowNewBranchModal] = useState(false);
  const [newBranchName, setNewBranchName] = useState('');
  const [newBranchDesc, setNewBranchDesc] = useState('');
  const [showMergeConfirm, setShowMergeConfirm] = useState(false);
  const [filterByCurrentBranch, setFilterByCurrentBranch] = useState(false);

  const [selectedForDiff, setSelectedForDiff] = useState<{ originalId: string; modifiedId: string }>({
    originalId: versions[1]?.id || versions[0]?.id || 'current_draft',
    modifiedId: versions[0]?.id || 'current_draft',
  });
  const [compareIds, setCompareIds] = useState<string[]>(() =>
    versions.length >= 2 ? [versions[1].id, versions[0].id] : []
  );

  const toggleCompareVersion = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const handleCompareTwoSelected = () => {
    if (compareIds.length !== 2) {
      addToast('Select any 2 prompt versions to compare side-by-side.', 'warning');
      return;
    }
    const [firstId, secondId] = compareIds;
    const firstVer = versions.find((v) => v.id === firstId);
    const secondVer = versions.find((v) => v.id === secondId);
    const originalId =
      firstVer && secondVer && firstVer.timestamp <= secondVer.timestamp ? firstId : secondId;
    const modifiedId = originalId === firstId ? secondId : firstId;
    setSelectedForDiff({ originalId, modifiedId });
    setActiveSubTab('diff');
  };

  const generateCommitHash = () => {
    return Math.random().toString(16).substring(2, 9);
  };

  const handleCreateBranch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newBranchName.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-');
    if (!cleanName) {
      addToast('Branch name cannot be empty.', 'warning');
      return;
    }
    if (branches.some((b) => b.name === cleanName)) {
      addToast(`Branch "${cleanName}" already exists.`, 'error');
      return;
    }

    const latestCommit = versions.find((v) => (v.branch || 'main') === currentBranch);
    const newBranch: PromptBranch = {
      name: cleanName,
      description: newBranchDesc.trim() || `Branched from ${currentBranch}`,
      baseCommitHash: latestCommit?.commitHash || 'root-head',
      createdAt: Date.now(),
    };

    const updatedBranches = [...branches, newBranch];
    setBranches(updatedBranches);
    localStorage.setItem('omni_prompt_branches', JSON.stringify(updatedBranches));
    setCurrentBranch(cleanName);
    setShowNewBranchModal(false);
    setNewBranchName('');
    setNewBranchDesc('');
    addToast(`Created and checked out experimental branch "${cleanName}".`, 'success');
  };

  const handleCommitVersion = () => {
    if (!promptText.trim()) {
      addToast('Cannot commit an empty prompt.', 'warning');
      return;
    }
    const safety = evaluatePromptSafety(promptText);
    const score = Math.round(safety.safetyScore);
    const hash = generateCommitHash();
    const parent = versions.find((v) => (v.branch || 'main') === currentBranch)?.commitHash || 'root-init';

    const newVersion: PromptVersion = {
      id: `v_${Date.now()}`,
      content: promptText,
      timestamp: Date.now(),
      description: note.trim() || `Commit on branch ${currentBranch}`,
      safetyTier: safety.riskTier === 'SAFE' ? 'Tier-1-Strict' : 'Tier-2-Caution',
      businessUnit: 'Engineering',
      modelCompatibility: 'Gemini-2.0-Flash',
      safetyScore: score,
      branch: currentBranch,
      commitHash: hash,
      parentCommitHash: parent,
      author: authorName,
    };

    setVersions((prev) => [newVersion, ...prev]);
    setNote('');
    addToast(`Committed [${hash}] to branch "${currentBranch}" (Safety Score: ${score}/100).`, 'success');
  };

  const handleMergeBranchToMain = () => {
    if (currentBranch === 'main') {
      addToast('Already on main branch. Switch to an experimental branch to merge.', 'warning');
      return;
    }

    const branchHead = versions.find((v) => v.branch === currentBranch);
    if (!branchHead) {
      addToast(`No commits found on branch "${currentBranch}" to merge.`, 'warning');
      return;
    }

    const mergeHash = generateCommitHash();
    const mergeCommit: PromptVersion = {
      id: `v_merge_${Date.now()}`,
      content: branchHead.content,
      timestamp: Date.now(),
      description: `Merge branch '${currentBranch}' into main`,
      safetyTier: branchHead.safetyTier,
      businessUnit: 'Engineering',
      modelCompatibility: 'Gemini-2.0-Flash',
      safetyScore: branchHead.safetyScore,
      branch: 'main',
      commitHash: mergeHash,
      parentCommitHash: branchHead.commitHash,
      author: authorName,
      tags: ['Merge', currentBranch],
    };

    setVersions((prev) => [mergeCommit, ...prev]);
    setPromptText(branchHead.content);
    setCurrentBranch('main');
    setShowMergeConfirm(false);
    addToast(`Successfully merged "${currentBranch}" into "main" [${mergeHash}].`, 'success');
  };

  const handleCheckoutCommit = (version: PromptVersion) => {
    if (onRestoreVersion) {
      onRestoreVersion(version);
    } else {
      setPromptText(version.content);
      addToast(`Checked out commit [${version.commitHash || version.id.slice(0, 7)}] ("${version.description}").`, 'info');
    }
    if (version.branch && version.branch !== currentBranch) {
      setCurrentBranch(version.branch);
    }
    setActiveTab('editor');
  };

  const handleCompareWithDraft = (v: PromptVersion) => {
    setSelectedForDiff({
      originalId: v.id,
      modifiedId: 'current_draft',
    });
    setActiveSubTab('diff');
  };

  // Filter versions by current branch if toggled
  const displayedVersions = filterByCurrentBranch
    ? versions.filter((v) => (v.branch || 'main') === currentBranch)
    : versions;

  return (
    <div className="flex flex-col h-full bg-slate-900 overflow-hidden font-sans">
      {/* Top Header Controls */}
      <div className="p-4 border-b border-slate-800 bg-slate-950 shrink-0 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-slate-100 font-semibold flex items-center gap-2 text-sm sm:text-base">
            <GitCommit className="w-5 h-5 text-emerald-400" />
            <span>Git-Like Prompt Version Control &amp; Branching Engine</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Create experimental branches without touching the production baseline, commit prompt revisions, and merge changes with visual diffs.
          </p>
        </div>

        {/* Branch Selector & Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Branch Pill Selector */}
          <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-700/80 rounded-lg px-2.5 py-1">
            <GitBranch className="w-3.5 h-3.5 text-cyan-400" />
            <select
              value={currentBranch}
              onChange={(e) => setCurrentBranch(e.target.value)}
              className="bg-transparent text-xs font-mono font-bold text-slate-200 outline-none cursor-pointer"
            >
              {branches.map((b) => (
                <option key={b.name} value={b.name} className="bg-slate-900 text-slate-200">
                  {b.name} {b.isDefault ? '(default)' : ''}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setShowNewBranchModal(true)}
            className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1 bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700 transition-colors"
            title="Create a new branch from current prompt state"
          >
            <Plus className="w-3.5 h-3.5 text-emerald-400" /> New Branch
          </button>

          {currentBranch !== 'main' && (
            <button
              type="button"
              onClick={() => setShowMergeConfirm(true)}
              className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1 bg-indigo-950/80 hover:bg-indigo-900 text-indigo-300 border border-indigo-700 transition-colors"
              title={`Merge ${currentBranch} into main`}
            >
              <GitMerge className="w-3.5 h-3.5 text-indigo-400" /> Merge to Main
            </button>
          )}

          {/* Sub-Tabs */}
          <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-lg ml-2">
            <button
              onClick={() => setActiveSubTab('list')}
              className={`px-3 py-1 rounded-md text-xs font-bold font-mono flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeSubTab === 'list'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <GitCommit className="w-3.5 h-3.5" /> Commits ({displayedVersions.length})
            </button>
            <button
              onClick={() => setActiveSubTab('tree')}
              className={`px-3 py-1 rounded-md text-xs font-bold font-mono flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeSubTab === 'tree'
                  ? 'bg-cyan-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" /> Branch Tree
            </button>
            <button
              onClick={() => setActiveSubTab('drift')}
              className={`px-3 py-1 rounded-md text-xs font-bold font-mono flex items-center gap-1.5 transition-colors ${
                activeSubTab === 'drift'
                  ? 'bg-amber-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" /> Prompt Drift &amp; Consistency
            </button>
            <button
              onClick={() => setActiveSubTab('chart')}
              className={`px-3 py-1 rounded-md text-xs font-bold font-mono flex items-center gap-1.5 transition-colors ${
                activeSubTab === 'chart'
                  ? 'bg-cyan-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Activity className="w-3.5 h-3.5" /> Safety Trajectory
            </button>
            <button
              onClick={() => setActiveSubTab('diff')}
              className={`px-3 py-1 rounded-md text-xs font-bold font-mono flex items-center gap-1.5 transition-colors ${
                activeSubTab === 'diff'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <SplitSquareVertical className="w-3.5 h-3.5" /> Diff Viewer
            </button>
          </div>
        </div>
      </div>

      {/* New Branch Modal */}
      {showNewBranchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 w-full max-w-md shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 font-mono">
                <GitBranch className="w-4 h-4 text-cyan-400" />
                Create Experimental Branch
              </h3>
              <button
                type="button"
                onClick={() => setShowNewBranchModal(false)}
                className="text-slate-400 hover:text-white text-xs"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleCreateBranch} className="flex flex-col gap-3">
              <div>
                <label className="text-xs font-mono text-slate-300 block mb-1">
                  Branch Name (e.g. experimental-cot, strict-json):
                </label>
                <input
                  type="text"
                  placeholder="feature-name"
                  value={newBranchName}
                  onChange={(e) => setNewBranchName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 font-mono outline-none focus:border-cyan-500"
                  autoFocus
                />
              </div>

              <div>
                <label className="text-xs font-mono text-slate-300 block mb-1">
                  Branch Objective / Description:
                </label>
                <input
                  type="text"
                  placeholder="Testing reasoning chains with negative constraints..."
                  value={newBranchDesc}
                  onChange={(e) => setNewBranchDesc(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 font-mono outline-none focus:border-cyan-500"
                />
              </div>

              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[11px] text-slate-400 font-mono flex items-center gap-2">
                <span className="text-slate-500">Forking from:</span>
                <span className="text-cyan-400 font-bold">{currentBranch}</span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewBranchModal(false)}
                  className="px-3 py-1.5 rounded-lg text-xs bg-slate-800 hover:bg-slate-750 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newBranchName.trim()}
                  className="px-4 py-1.5 rounded-lg text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white font-mono disabled:opacity-40"
                >
                  Create &amp; Checkout Branch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Merge Confirmation Dialog */}
      {showMergeConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 w-full max-w-md shadow-2xl flex flex-col gap-4">
            <div className="flex items-center gap-2 text-indigo-400 font-bold font-mono text-sm border-b border-slate-800 pb-2">
              <GitMerge className="w-4 h-4" /> Merge Experimental Branch into Main
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Are you sure you want to merge latest prompt changes from{' '}
              <strong className="text-cyan-400 font-mono">{currentBranch}</strong> into the production{' '}
              <strong className="text-emerald-400 font-mono">main</strong> baseline?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowMergeConfirm(false)}
                className="px-3 py-1.5 rounded-lg text-xs bg-slate-800 text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleMergeBranchToMain}
                className="px-4 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white font-mono"
              >
                Confirm Merge to Main
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      {activeSubTab === 'diff' ? (
        <div className="flex-1 overflow-hidden">
          <PromptVisualDiffViewer
            currentPrompt={promptText}
            versions={versions}
            templates={resolvedTemplates}
            activeTemplateId={activeTemplateId}
            initialOriginalId={selectedForDiff.originalId}
            initialModifiedId={selectedForDiff.modifiedId}
            onApplyToEditor={(content) => {
              setPromptText(content);
              setActiveTab('editor');
              addToast('Loaded diff version into active prompt editor.', 'success');
            }}
            onRevertVersion={(payload: DiffRevertPayload) => {
              const matched = versions.find((v) => v.id === payload.versionId);
              if (matched && onRestoreVersion) {
                onRestoreVersion(matched);
              } else {
                setPromptText(payload.content);
                addToast(`Reverted active version to "${payload.versionLabel}".`, 'success');
              }
              setActiveTab('editor');
            }}
          />
        </div>
      ) : activeSubTab === 'tree' ? (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <BranchTreeGraph
            versions={versions}
            branches={branches}
            currentBranch={currentBranch}
            onRollback={(v) => handleCheckoutCommit(v)}
            onCompareForks={(vA, vB) => {
              const originalId = vA.timestamp <= vB.timestamp ? vA.id : vB.id;
              const modifiedId = originalId === vA.id ? vB.id : vA.id;
              setSelectedForDiff({ originalId, modifiedId });
              setActiveSubTab('diff');
            }}
          />
        </div>
      ) : activeSubTab === 'drift' ? (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <PromptDriftMonitor
            versions={versions}
            onSelectVersion={(v) => handleCheckoutCommit(v)}
          />
        </div>
      ) : activeSubTab === 'chart' ? (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <PromptSafetyScoreChart
            versions={versions}
            onSelectVersion={(v) => handleCheckoutCommit(v)}
          />
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Commit Prompt Form */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 shadow-lg flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono flex items-center gap-1.5">
                <GitCommit className="w-4 h-4 text-emerald-400" />
                Commit Current Prompt State
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono text-slate-400">Target Branch:</span>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                  {currentBranch}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Commit message (e.g. Added negative constraints for EU AI Act compliance)..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="sm:col-span-2 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 outline-none focus:border-emerald-500 transition-colors font-mono"
              />
              <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1">
                <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Author"
                  className="w-full bg-transparent text-xs text-slate-300 font-mono outline-none"
                />
              </div>
            </div>

            <div className="flex justify-between items-center pt-1 flex-wrap gap-2">
              <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                <label className="flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={filterByCurrentBranch}
                    onChange={(e) => setFilterByCurrentBranch(e.target.checked)}
                    className="rounded bg-slate-900 border-slate-700 text-cyan-500 focus:ring-0"
                  />
                  <span>Show only commits on &quot;{currentBranch}&quot;</span>
                </label>
              </div>

              <button
                type="button"
                onClick={handleCommitVersion}
                disabled={!promptText.trim()}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 shadow transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Commit to {currentBranch}</span>
              </button>
            </div>
          </div>

          {/* Blog Post Ideas Prompt Versioning Example Card */}
          <div className="bg-slate-950/90 border border-cyan-800/60 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <div className="text-xs font-bold text-cyan-300 font-mono flex items-center gap-2">
                  <span>Worked Example: Blog Post Ideas Prompt Versioning</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-700/70 text-[10px]">
                    Auto-Backup on Modify: {autoVersionEnabled ? 'ACTIVE' : 'PAUSED'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  When an existing Blog Post Ideas prompt is modified, the engine automatically archives the prior text before saving the new revision:
                  <span className="text-slate-200 font-mono"> v1.0 Basic Idea List</span> &rarr;
                  <span className="text-slate-200 font-mono"> v2.0 Audience &amp; Format Bounds</span> &rarr;
                  <span className="text-slate-200 font-mono"> v3.0 SEO Hook + Negative Constraints</span>.
                </p>
              </div>
              {onLoadBlogExample && (
                <button
                  type="button"
                  onClick={onLoadBlogExample}
                  className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Load Blog Post Ideas Example
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-[11px] font-mono">
              {versions
                .filter((v) => v.id.startsWith('v_blog_'))
                .slice(0, 3)
                .map((bv) => (
                  <div key={bv.id} className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 flex flex-col justify-between gap-2">
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-cyan-300 font-bold truncate">{bv.description}</span>
                        <span className="text-[10px] text-emerald-400 tabular-nums">{bv.safetyScore}/100</span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">{bv.content}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCheckoutCommit(bv)}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-cyan-950 text-cyan-300 border border-slate-700 hover:border-cyan-700 text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" /> Restore This Iteration
                    </button>
                  </div>
                ))}
            </div>
          </div>

          {/* Two-Version Side-by-Side ReactDiffViewer Comparison Bar */}
          <div className="bg-slate-950 border border-indigo-800/60 rounded-xl px-4 py-3 flex items-center justify-between flex-wrap gap-2">
            <div className="text-xs font-mono text-slate-300 flex items-center gap-2 flex-wrap">
              <SplitSquareVertical className="w-4 h-4 text-indigo-400 shrink-0" />
              <span className="font-bold text-indigo-300">Side-by-Side Comparison:</span>
              <span className="text-slate-400">
                Select any 2 prompt versions below ({compareIds.length}/2 selected) to diff in React Diff Viewer.
              </span>
            </div>
            <div className="flex items-center gap-2">
              {compareIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCompareIds([])}
                  className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800 text-[11px] font-mono cursor-pointer"
                >
                  Clear ({compareIds.length})
                </button>
              )}
              <button
                type="button"
                onClick={handleCompareTwoSelected}
                disabled={compareIds.length !== 2}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <SplitSquareVertical className="w-3.5 h-3.5" />
                <span>Compare Selected ({compareIds.length}/2)</span>
              </button>
            </div>
          </div>

          {/* Commits Timeline List */}
          <div className="space-y-3">
            {displayedVersions.map((v, index) => {
              const commitBranch = v.branch || 'main';
              const hash = v.commitHash || v.id.slice(0, 7);
              const isCurrentBranchHead = commitBranch === currentBranch && index === 0;
              const isCheckedForDiff = compareIds.includes(v.id);

              return (
                <div
                  key={v.id}
                  className={`bg-slate-950 border rounded-xl p-4 transition-all hover:border-slate-700 flex flex-col gap-2.5 ${
                    isCheckedForDiff
                      ? 'border-indigo-500 ring-1 ring-indigo-500/40'
                      : isCurrentBranchHead
                        ? 'border-cyan-500/80 shadow-cyan-950/40 shadow-lg'
                        : 'border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => toggleCompareVersion(v.id)}
                        aria-label={`Select version ${v.description || hash} for side-by-side diff`}
                        className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                          isCheckedForDiff
                            ? 'bg-indigo-600 border-indigo-400 text-white'
                            : 'bg-slate-900 border-slate-700 text-transparent hover:border-indigo-400'
                        }`}
                        title="Select for 2-version side-by-side diff"
                      >
                        <Check className="w-2.5 h-2.5" />
                      </button>
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300 font-bold flex items-center gap-1">
                        <Hash className="w-3 h-3 text-slate-500" />
                        {hash}
                      </span>

                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 flex items-center gap-1 font-bold">
                        <GitBranch className="w-3 h-3 text-cyan-400" />
                        {commitBranch}
                      </span>

                      <h4 className="text-xs font-bold text-slate-200">{v.description}</h4>

                      {v.safetyScore !== undefined && (
                        <span
                          className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border flex items-center gap-1 ${
                            v.safetyScore >= 80
                              ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700'
                              : 'bg-amber-950/80 text-amber-300 border-amber-700'
                          }`}
                        >
                          <ShieldCheck className="w-2.5 h-2.5" />
                          <span>{v.safetyScore}/100</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {onRecordVoiceForVersion && (
                        <button
                          type="button"
                          onClick={() => onRecordVoiceForVersion(v.id)}
                          className="px-2 py-1 rounded text-[10px] font-mono bg-slate-800 hover:bg-cyan-950 text-cyan-300 border border-slate-700 hover:border-cyan-700 flex items-center gap-1 transition-colors cursor-pointer"
                          title="Record spoken feedback metadata for this prompt iteration"
                        >
                          <Mic className="w-3 h-3 text-cyan-400" />
                          <span>Voice Note</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleCompareWithDraft(v)}
                        className="px-2 py-1 rounded text-[10px] font-mono bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700 flex items-center gap-1 transition-colors"
                        title="Diff against current working draft"
                      >
                        <ArrowRightLeft className="w-3 h-3 text-indigo-400" />
                        <span>Diff vs Draft</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCheckoutCommit(v)}
                        className="px-2.5 py-1 rounded text-[10px] font-mono font-bold bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-800 flex items-center gap-1 transition-colors"
                        title="Load this commit into the active editor"
                      >
                        <RotateCcw className="w-3 h-3 text-cyan-400" />
                        <span>Checkout Commit</span>
                      </button>
                    </div>
                  </div>

                  {/* Snippet Preview */}
                  <div className="bg-slate-900/80 border border-slate-800/80 rounded-lg p-2.5 font-mono text-[11px] text-slate-400 line-clamp-3 leading-relaxed">
                    {v.content}
                  </div>

                  {/* Attached Spoken Voice Annotations Metadata */}
                  {v.voiceAnnotations && v.voiceAnnotations.length > 0 && (
                    <div className="bg-slate-900/90 border border-cyan-900/60 rounded-lg p-2.5 space-y-1.5">
                      <div className="text-[10px] font-mono font-bold text-cyan-300 flex items-center gap-1.5">
                        <Mic className="w-3 h-3" />
                        <span>Spoken Review Metadata ({v.voiceAnnotations.length})</span>
                      </div>
                      {v.voiceAnnotations.map((va) => (
                        <div key={va.id} className="text-[11px] font-mono text-slate-300 border-t border-slate-800 pt-1.5">
                          <div className="text-[10px] text-slate-400 flex items-center justify-between">
                            <span>
                              <strong className="text-indigo-300">{va.category}</strong> · {va.author}
                            </span>
                            <span className="tabular-nums">
                              {new Date(va.timestamp).toLocaleTimeString()} ({va.durationSeconds}s)
                            </span>
                          </div>
                          <p className="text-slate-200 mt-0.5 italic">&ldquo;{va.transcript}&rdquo;</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Metadata Footer */}
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-850">
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3 text-slate-600" />
                      <span>{v.author || 'Author Unspecified'}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-600" />
                      <span>{new Date(v.timestamp).toLocaleString()}</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
