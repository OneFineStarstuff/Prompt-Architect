import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { useGovernance } from '../../contexts/GovernanceContext';
import { buildGienGovernanceContextString } from '../../services/indexedDbBriefingCache';
import { appendPromptHistoryEntry } from '../../services/promptWorkbenchService';
import { PromptTemplatingAndHistoryPanel } from './PromptTemplatingAndHistoryPanel';
import { StatusBadge } from './StatusBadge';
import {
  getSessionMemory,
  resetSessionMemory,
  extractAndRecordContextualMemory,
  buildContextualMemoryPromptString,
  subscribeSessionMemorySync,
  SessionMemoryState
} from '../../services/contextualMemoryService';
import {
  Sparkles,
  Send,
  X,
  BookOpen,
  ShieldCheck,
  Loader2,
  BookmarkPlus,
  CheckCircle2,
  RotateCcw,
  FileCode2,
  History,
  MessageSquare,
  Brain,
  Trash2
} from 'lucide-react';

export interface AssistantChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestampUTC: string;
  model?: string;
  isError?: boolean;
}

interface RegulatoryAssistantPanelProps {
  isOpen: boolean;
  onClose: () => void;
  selectedContextSummary?: string;
  queuedPrompt?: {
    text: string;
    nonce: number;
  } | null;
}

const SUGGESTED_QUESTIONS = [
  'Why is CD-04 marked PARTIAL under DORA Article 9 and what is the GIEN-ZTAI-02 remediation timeline?',
  'How does GIEN enforce EU AI Act Article 14 human oversight and Annex IV conformity across G-SIFIs?',
  'Compare Federal Reserve SR 11-7 and SR 26-2 obligations across CD-02, CD-05, and CD-07.',
  'How are SEC Rule 17a-4 WORM retention and Protocol SGR-028 post-quantum signatures verified?'
];

const INITIAL_WELCOME_MESSAGE: AssistantChatMessage = {
  id: 'welcome-msg',
  role: 'assistant',
  content: `**GIEN Supervisory Regulatory Assistant Active (Filing \`SGR-028-CFE-2026-07-001\`)**

I have loaded the live **GIEN Phase VI-δ Governance Documentation** and **Cross-Jurisdictional Compliance Matrix** context:
- **10 Control Domains (\`CD-01\` – \`CD-10\`)** & **20 Statutory/Treaty Frameworks** (98.7% overall compliance; 542/549 controls compliant)
- **Active Remediation:** \`CD-04\` under **DORA Art. 9** (\`GIEN-ZTAI-02\` speculative decoding cache side-channel at **89% microcode completion**, full closure **2026-10-03**)
- **OSCAL 1.1.2 SSP/SAR**, **OPA-Rego** policies, and **24 TLA+ Constitutional Invariants**

Ask any question below, or switch to the **Templates** or **History** tabs above to build reusable prompt structures (\`[topic]\`, \`[tone]\`) and reuse previously entered prompts.`,
  timestampUTC: '2026-10-01 09:00:00 UTC',
  model: 'gemini-4-hydrogen'
};

export const RegulatoryAssistantPanel: React.FC<
  RegulatoryAssistantPanelProps
> = ({ isOpen, onClose, selectedContextSummary, queuedPrompt }) => {
  const {
    role,
    liveRiskIndices,
    rteeNodesTelemetry,
    addSupervisoryNote,
    recordAuditEvent
  } = useGovernance();

  const [panelTab, setPanelTab] = useState<'chat' | 'templates' | 'history'>('chat');
  const [sessionMemory, setSessionMemory] = useState<SessionMemoryState>(() => getSessionMemory(role));
  const [messages, setMessages] = useState<AssistantChatMessage[]>([
    INITIAL_WELCOME_MESSAGE
  ]);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [savedMsgId, setSavedMsgId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const lastExecutedNonceRef = useRef<number | null>(null);

  useEffect(() => {
    return subscribeSessionMemorySync((state) => setSessionMemory(state));
  }, []);

  useEffect(() => {
    if (isOpen && panelTab === 'chat') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, panelTab]);

  const sendQuestion = async (
    questionText: string,
    meta?: {
      source?: 'TEMPLATE_WORKBENCH' | 'ASSISTANT_CHAT' | 'SUGGESTED_PROMPT';
      templateId?: string;
      templateName?: string;
      placeholdersUsed?: Record<string, string>;
      skipHistoryAppend?: boolean;
    }
  ) => {
    const trimmed = questionText.trim();
    if (!trimmed || isLoading) return;

    setPanelTab('chat');

    const nowUTC =
      new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
    const userMsg: AssistantChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestampUTC: nowUTC
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setIsLoading(true);

    try {
      const governanceContext = buildGienGovernanceContextString(
        liveRiskIndices,
        rteeNodesTelemetry
      );

      const response = await fetch('/api/regulatory-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          role,
          governanceContext,
          selectedContextSummary: selectedContextSummary || '',
          contextualMemory: buildContextualMemoryPromptString(role),
          history: messages.map((m) => ({
            role: m.role,
            content: m.content
          }))
        })
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(
          data.error || `Server responded with status ${response.status}`
        );
      }

      const replyContent = String(data.reply || 'No response received.');
      const assistantMsg: AssistantChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: replyContent,
        timestampUTC:
          data.timestampUTC ||
          new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC',
        model: data.model || 'gemini-4-hydrogen'
      };

      setMessages((prev) => [...prev, assistantMsg]);

      // Update contextual session memory
      const updatedMem = extractAndRecordContextualMemory(trimmed, replyContent);
      setSessionMemory(updatedMem);

      if (!meta?.skipHistoryAppend) {
        appendPromptHistoryEntry({
          promptText: trimmed,
          templateId: meta?.templateId,
          templateName: meta?.templateName,
          placeholdersUsed: meta?.placeholdersUsed,
          role,
          source: meta?.source || 'ASSISTANT_CHAT',
          responsePreview: replyContent.replace(/[#*`]/g, '').slice(0, 220)
        });
      }

      void recordAuditEvent({
        eventType: 'BRIEFING_ACCESS',
        severity: 'NOMINAL',
        targetResource: 'AI Regulatory Assistant (/compliance)',
        actionSummary: `Queried GIEN Regulatory Assistant: "${trimmed.slice(0, 120)}"`
      });
    } catch (err: any) {
      const errMessage =
        err instanceof Error ? err.message : 'Unable to reach Gemini API endpoint.';
      const errorMsg: AssistantChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: `**Regulatory Assistant Notice:** ${errMessage}`,
        timestampUTC:
          new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC',
        isError: true
      };
      setMessages((prev) => [...prev, errorMsg]);

      if (!meta?.skipHistoryAppend) {
        appendPromptHistoryEntry({
          promptText: trimmed,
          templateId: meta?.templateId,
          templateName: meta?.templateName,
          placeholdersUsed: meta?.placeholdersUsed,
          role,
          source: meta?.source || 'ASSISTANT_CHAT'
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Execute queued prompt from Dashboard Prompt Workbench if present
  useEffect(() => {
    if (
      isOpen &&
      queuedPrompt &&
      queuedPrompt.text &&
      queuedPrompt.nonce !== lastExecutedNonceRef.current
    ) {
      lastExecutedNonceRef.current = queuedPrompt.nonce;
      void sendQuestion(queuedPrompt.text, {
        source: 'TEMPLATE_WORKBENCH',
        skipHistoryAppend: true
      });
    }
  }, [isOpen, queuedPrompt]);

  if (!isOpen) return null;

  const handleSaveToSupervisoryNotes = (msg: AssistantChatMessage) => {
    addSupervisoryNote({
      pagePath: '/compliance',
      pageTitle: 'Compliance Matrix (Regulatory Assistant)',
      authorRole: role,
      category: 'ATTESTATION_NOTE',
      severity: 'NOMINAL',
      transcript: msg.content.replace(/[#*`]/g, '').slice(0, 900),
      referencedEntity: 'SGR-028 / Compliance Matrix AI Synthesis',
      voiceRecorded: false
    });
    setSavedMsgId(msg.id);
    setTimeout(() => setSavedMsgId(null), 3500);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-2xl bg-gray-950 border-l border-indigo-500/40 h-full flex flex-col shadow-2xl">
        {/* Top Header */}
        <div className="p-4 bg-gray-900 border-b border-gray-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-indigo-950 border border-indigo-700/80 text-indigo-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-gray-100">
                  GIEN Regulatory Assistant &amp; Prompt Studio
                </h3>
                <StatusBadge status="ACTIVE" size="sm" />
              </div>
              <p className="text-[11px] font-mono text-gray-400">
                Grounded in 20 Frameworks · 10 Control Domains · OSCAL 1.1.2 &amp; CFE-1.0
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setMessages([INITIAL_WELCOME_MESSAGE])}
              className="p-1.5 rounded-lg bg-gray-950 hover:bg-gray-800 text-gray-400 hover:text-gray-200 border border-gray-800 cursor-pointer"
              title="Reset conversation"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-gray-950 hover:bg-gray-800 text-gray-400 hover:text-gray-200 border border-gray-800 cursor-pointer"
              title="Close Regulatory Assistant side-panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Contextual Session Memory Indicator & Controls */}
        <div className="px-4 py-2 bg-gray-950/90 border-b border-gray-800 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="flex items-center gap-1.5 text-indigo-400 font-bold text-[11px]">
              <Brain className="w-3.5 h-3.5 text-cyan-400" />
              <span>Session Memory:</span>
            </span>
            <span className="px-2 py-0.5 rounded bg-indigo-950 border border-indigo-800 text-[10px] text-indigo-300">
              {sessionMemory.discussedTopics.length} Topics
            </span>
            {sessionMemory.preferredTone && (
              <span className="px-2 py-0.5 rounded bg-gray-900 border border-gray-800 text-[10px] text-gray-300">
                {sessionMemory.preferredTone}
              </span>
            )}
            {sessionMemory.discussedTopics.slice(0, 2).map((top) => (
              <span key={top} className="px-1.5 py-0.5 rounded bg-gray-900 border border-gray-800 text-[9px] text-cyan-300">
                {top}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              const fresh = resetSessionMemory(role);
              setSessionMemory(fresh);
            }}
            className="flex items-center gap-1 px-2 py-0.5 rounded bg-gray-900 hover:bg-gray-800 border border-gray-700 text-gray-400 hover:text-rose-400 text-[10px] cursor-pointer transition-colors"
            title="Reset active contextual session memory (starts fresh session)"
          >
            <Trash2 className="w-3 h-3" />
            <span>Reset Memory</span>
          </button>
        </div>

        {/* Navigation Sub-Tabs: Chat | Prompt Templates | Prompt History */}
        <div className="px-4 py-2 bg-gray-900/90 border-b border-gray-800 flex items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPanelTab('chat')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                panelTab === 'chat'
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'bg-gray-950 text-gray-400 hover:text-gray-200 border border-gray-800'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Assistant Chat</span>
            </button>
            <button
              type="button"
              onClick={() => setPanelTab('templates')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                panelTab === 'templates'
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'bg-gray-950 text-gray-400 hover:text-gray-200 border border-gray-800'
              }`}
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span>Prompt Templates</span>
            </button>
            <button
              type="button"
              onClick={() => setPanelTab('history')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                panelTab === 'history'
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'bg-gray-950 text-gray-400 hover:text-gray-200 border border-gray-800'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Prompt History</span>
            </button>
          </div>

          <span className="text-[11px] text-emerald-400 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> {role.toUpperCase()}
          </span>
        </div>

        {/* Active Context Strip */}
        <div className="px-4 py-2 bg-indigo-950/30 border-b border-indigo-900/50 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
          <div className="flex items-center gap-1.5 text-indigo-300">
            <BookOpen className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span>Loaded Context:</span>
            <strong className="text-gray-100">
              {selectedContextSummary ||
                'Full Matrix (CD-01–CD-10 × 20 Frameworks + SGR-028 Dossier)'}
            </strong>
          </div>
        </div>

        {panelTab !== 'chat' ? (
          <div className="flex-1 overflow-y-auto p-4">
            <PromptTemplatingAndHistoryPanel
              compact={true}
              defaultTab={panelTab === 'templates' ? 'templates' : 'history'}
              onExecutePrompt={(compiled, meta) => {
                setPanelTab('chat');
                void sendQuestion(compiled, {
                  source: 'TEMPLATE_WORKBENCH',
                  templateId: meta?.templateId,
                  templateName: meta?.templateName,
                  placeholdersUsed: meta?.placeholdersUsed,
                  skipHistoryAppend: true
                });
              }}
              onSelectPromptForInput={(promptText) => {
                setInput(promptText);
                setPanelTab('chat');
              }}
            />
          </div>
        ) : (
          <>
            {/* Suggested Prompts Bar */}
            <div className="px-4 py-2.5 bg-gray-900/60 border-b border-gray-800 space-y-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 block">
                Suggested Compliance &amp; Dossier Prompts:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_QUESTIONS.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() =>
                      void sendQuestion(q, { source: 'SUGGESTED_PROMPT' })
                    }
                    disabled={isLoading}
                    className="text-left px-2.5 py-1 rounded-lg bg-gray-950 hover:bg-indigo-950/60 border border-gray-800 hover:border-indigo-600/60 text-[11px] font-mono text-gray-300 hover:text-indigo-200 transition-colors cursor-pointer line-clamp-1"
                    title={q}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Chat Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[92%] rounded-xl p-3.5 border text-xs leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-indigo-600 text-white border-indigo-500 font-sans'
                        : msg.isError
                        ? 'bg-rose-950/50 text-rose-200 border-rose-700 font-mono'
                        : 'bg-gray-900 text-gray-200 border-gray-800 font-sans'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-1.5 pb-1 border-b border-white/10 text-[10px] font-mono opacity-80">
                      <span>
                        {msg.role === 'user'
                          ? `OPERATOR (${role.toUpperCase()})`
                          : `GIEN REGULATORY ASSISTANT (${msg.model || 'gemini-4-hydrogen'})`}
                      </span>
                      <span>{msg.timestampUTC}</span>
                    </div>

                    {msg.role === 'assistant' ? (
                      <div className="prose prose-invert prose-xs max-w-none space-y-2 text-xs text-gray-200">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    )}

                    {msg.role === 'assistant' && !msg.isError && msg.id !== 'welcome-msg' && (
                      <div className="mt-3 pt-2 border-t border-gray-800 flex items-center justify-between">
                        <span className="text-[10px] font-mono text-gray-400">
                          Grounded in SGR-028-CFE-2026-07-001
                        </span>
                        <button
                          onClick={() => handleSaveToSupervisoryNotes(msg)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-gray-950 hover:bg-indigo-950 text-indigo-300 border border-gray-800 text-[10px] font-mono cursor-pointer"
                        >
                          {savedMsgId === msg.id ? (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-300">Anchored to Notes</span>
                            </>
                          ) : (
                            <>
                              <BookmarkPlus className="w-3 h-3" />
                              <span>Save to Supervisory Notes</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-gray-900 border border-gray-800 text-xs font-mono text-indigo-300">
                  <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                  <span>
                    Synthesizing regulatory response across 20 frameworks &amp; OSCAL 1.1.2 controls...
                  </span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </>
        )}

        {/* Input Form Footer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendQuestion(input, { source: 'ASSISTANT_CHAT' });
          }}
          className="p-4 bg-gray-900 border-t border-gray-800 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about DORA Art. 9, EU AI Act, SR 11-7, or load from Templates / History..."
            className="flex-1 px-3.5 py-2.5 rounded-lg bg-gray-950 border border-gray-800 text-xs font-mono text-gray-100 placeholder-gray-500 focus:outline-hidden focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
};
