import React, { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import {
  Mic,
  MicOff,
  Square,
  MessageSquare,
  MessageSquarePlus,
  ChevronUp,
  ChevronDown,
  Users,
} from 'lucide-react';
import { useToast } from './Toast';
import { InlineAnnotation } from '../../types';
import { InlineAnnotationPopout, LineRegoViolationHint } from './InlineAnnotationPopout';

// Window declaration for Web Speech API
interface IWindow extends Window {
  SpeechRecognition?: any;
  webkitSpeechRecognition?: any;
}

interface VariableContextSuggestion {
  name: string;
  category?: string;
  sampleValue?: string;
}

interface EnhancedPromptEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  knownVariables?: string[];
  contextSuggestions?: Record<string, string>;
  annotations?: InlineAnnotation[];
  onAddAnnotation?: (lineNumber: number, text: string, category: InlineAnnotation['category'], authorName: string) => void;
  onAddReply?: (annotationId: string, text: string, authorName: string) => void;
  onToggleResolve?: (annotationId: string) => void;
  onDeleteAnnotation?: (annotationId: string) => void;
  activeAnnotationLine?: number | null;
  onSelectAnnotationLine?: (line: number | null) => void;
  activeReviewer?: string;
  onReviewerChange?: (reviewer: string) => void;
  flaggedLineMap?: Record<number, LineRegoViolationHint[]>;
}

export const EnhancedPromptEditor: React.FC<EnhancedPromptEditorProps> = ({
  value,
  onChange,
  placeholder,
  className,
  knownVariables = [],
  contextSuggestions = {},
  annotations = [],
  onAddAnnotation,
  onAddReply,
  onToggleResolve,
  onDeleteAnnotation,
  activeAnnotationLine,
  onSelectAnnotationLine,
  activeReviewer: controlledReviewer,
  onReviewerChange,
  flaggedLineMap = {},
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  const [internalActiveLine, setInternalActiveLine] = useState<number | null>(null);
  const currentActiveLine = activeAnnotationLine !== undefined ? activeAnnotationLine : internalActiveLine;
  const setActiveLine = onSelectAnnotationLine || setInternalActiveLine;
  const [cursorLine, setCursorLine] = useState<number>(1);
  const [internalReviewer, setInternalReviewer] = useState<string>('Lead Governance Engineer');
  const activeReviewer = controlledReviewer ?? internalReviewer;
  const setActiveReviewer = (role: string) => {
    setInternalReviewer(role);
    onReviewerChange?.(role);
  };

  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [autocompleteFilter, setAutocompleteFilter] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const { addToast } = useToast();

  // Smoothly scroll editor layers to the selected annotation or violation line
  useEffect(() => {
    if (currentActiveLine === null || currentActiveLine < 1) return;
    const lineHeightPx = 24;
    const targetTop = Math.max(0, (currentActiveLine - 3) * lineHeightPx);
    if (textareaRef.current) {
      textareaRef.current.scrollTo({ top: targetTop, behavior: 'smooth' });
    }
    if (backdropRef.current) {
      backdropRef.current.scrollTo({ top: targetTop, behavior: 'smooth' });
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTo({ top: targetTop, behavior: 'smooth' });
    }
  }, [currentActiveLine]);

  const updateCursorLineFromTextarea = useCallback((el: HTMLTextAreaElement | null) => {
    if (!el) return;
    const pos = el.selectionStart ?? 0;
    const lineNum = el.value.slice(0, pos).split('\n').length;
    setCursorLine(Math.max(1, lineNum));
  }, []);

  const annotatedLineNumbers = useMemo(() => {
    const nums = new Set<number>();
    annotations.forEach((a) => nums.add(a.lineNumber));
    return Array.from(nums).sort((a, b) => a - b);
  }, [annotations]);

  const openAnnotationCount = useMemo(
    () => annotations.filter((a) => a.status === 'open').length,
    [annotations]
  );
  const resolvedAnnotationCount = useMemo(
    () => annotations.filter((a) => a.status === 'resolved').length,
    [annotations]
  );

  const handleStepAnnotatedLine = (direction: -1 | 1) => {
    if (annotatedLineNumbers.length === 0) return;
    if (currentActiveLine === null) {
      setActiveLine(direction === 1 ? annotatedLineNumbers[0] : annotatedLineNumbers[annotatedLineNumbers.length - 1]);
      return;
    }
    const idx = annotatedLineNumbers.indexOf(currentActiveLine);
    if (idx === -1) {
      setActiveLine(annotatedLineNumbers[0]);
      return;
    }
    const nextIdx = (idx + direction + annotatedLineNumbers.length) % annotatedLineNumbers.length;
    setActiveLine(annotatedLineNumbers[nextIdx]);
  };

  // Web Speech API Voice-to-Text state
  const [isListening, setIsListening] = useState<boolean>(false);
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [isSpeechSupported, setIsSpeechSupported] = useState<boolean>(true);
  const recognitionRef = useRef<any>(null);
  const latestValueRef = useRef<string>(value);
  latestValueRef.current = value;

  useEffect(() => {
    const win = typeof window !== 'undefined' ? (window as IWindow) : null;
    const hasSpeech = !!(win && (win.SpeechRecognition || win.webkitSpeechRecognition));
    setIsSpeechSupported(hasSpeech);
  }, []);

  // Cleanup speech recognition on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const handleToggleDictation = useCallback(() => {
    const win = typeof window !== 'undefined' ? (window as IWindow) : null;
    const SpeechRecognitionClass = win?.SpeechRecognition || win?.webkitSpeechRecognition;

    if (!SpeechRecognitionClass) {
      addToast(
        'Web Speech API is not supported in this browser. Please use Chrome, Edge, or a modern browser with microphone capabilities.',
        'warning'
      );
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      setIsListening(false);
      setInterimTranscript('');
      addToast('Voice dictation stopped.', 'info');
      return;
    }

    try {
      const recognition = new SpeechRecognitionClass();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setInterimTranscript('');
        addToast('Voice dictation active. Speak prompt requirements directly...', 'info');
      };

      recognition.onresult = (event: any) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcriptChunk = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            const cleanText = transcriptChunk.trim();
            if (cleanText) {
              const currentText = latestValueRef.current;
              const textarea = textareaRef.current;
              let newValue = currentText;
              if (textarea) {
                const start = textarea.selectionStart;
                const end = textarea.selectionEnd;
                const before = currentText.substring(0, start);
                const after = currentText.substring(end);
                const spacerBefore = before.length > 0 && !before.endsWith(' ') && !before.endsWith('\n') ? ' ' : '';
                const spacerAfter = after.length > 0 && !after.startsWith(' ') && !after.startsWith('\n') ? ' ' : '';
                newValue = `${before}${spacerBefore}${cleanText}${spacerAfter}${after}`;
                latestValueRef.current = newValue;
                onChange(newValue);
                const nextPos = start + spacerBefore.length + cleanText.length;
                setTimeout(() => {
                  textarea.focus();
                  textarea.setSelectionRange(nextPos, nextPos);
                }, 0);
              } else {
                const spacer = currentText.length > 0 && !currentText.endsWith('\n') ? '\n' : '';
                newValue = `${currentText}${spacer}${cleanText}`;
                latestValueRef.current = newValue;
                onChange(newValue);
              }
            }
          } else {
            interim += transcriptChunk;
          }
        }
        setInterimTranscript(interim);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          addToast('Microphone access denied. Please grant microphone permissions in browser settings.', 'error');
        } else if (event.error === 'no-speech') {
          // No speech detected, quietly stop
        } else {
          addToast(`Voice dictation note: ${event.error}`, 'warning');
        }
        setIsListening(false);
        setInterimTranscript('');
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimTranscript('');
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Failed to start speech recognition:', err);
      addToast('Could not initialize microphone speech recognition.', 'error');
      setIsListening(false);
    }
  }, [isListening, onChange, addToast]);

  // Combine known variables and context suggestions
  const allSuggestions: VariableContextSuggestion[] = React.useMemo(() => {
    const list: VariableContextSuggestion[] = [];
    const seen = new Set<string>();

    // Add known variables with samples if available
    knownVariables.forEach((v) => {
      seen.add(v);
      list.push({
        name: v,
        category: 'Template Variable',
        sampleValue: contextSuggestions[v],
      });
    });

    // Add other common context variables if not already added
    const defaults: VariableContextSuggestion[] = [
      { name: 'topic', category: 'Content', sampleValue: 'Enterprise AI Governance & Auditability' },
      { name: 'target_audience', category: 'Content', sampleValue: 'Executive CISOs and Engineering Leads' },
      { name: 'primary_keyword', category: 'SEO', sampleValue: 'zero-trust AI architecture' },
      { name: 'word_count', category: 'Parameters', sampleValue: '1200 words' },
      { name: 'code_snippet', category: 'Engineering', sampleValue: 'async function verifySignatures() { ... }' },
      { name: 'language', category: 'Engineering', sampleValue: 'TypeScript' },
      { name: 'story_premise', category: 'Creative', sampleValue: 'An orbital archivist discovers a redacted constellation' },
      { name: 'protagonist', category: 'Creative', sampleValue: 'Dr. Evelyn Vance, pragmatic cryptographic historian' },
      { name: 'world_setting', category: 'Creative', sampleValue: 'Post-singularity atmospheric halo stations' },
      { name: 'patient_symptoms', category: 'Clinical', sampleValue: 'Acute bilateral thoracic discomfort on exertion' },
      { name: 'historical_vitals', category: 'Clinical', sampleValue: 'BP 138/88, HR 74, SpO2 98%' },
      { name: 'DEPLOYMENT_CONFIG', category: 'Governance', sampleValue: 'Model: Sentinel-70B, Memory Sandbox: Enforced' },
      { name: 'REPORT', category: 'Governance', sampleValue: 'Q1 Compliance Audit: 100% WORM signed' },
      { name: 'CODE', category: 'Engineering', sampleValue: 'const verified = crypto.verify(payload, signature);' },
    ];

    defaults.forEach((item) => {
      if (!seen.has(item.name)) {
        seen.add(item.name);
        list.push(item);
      }
    });

    return list;
  }, [knownVariables, contextSuggestions]);

  const filteredSuggestions = allSuggestions.filter((item) =>
    item.name.toLowerCase().includes(autocompleteFilter.toLowerCase())
  );

  // Synchronize scrolling between textarea, backdrop, and line number gutter
  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    if (backdropRef.current) {
      backdropRef.current.scrollTop = e.currentTarget.scrollTop;
      backdropRef.current.scrollLeft = e.currentTarget.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = e.currentTarget.scrollTop;
    }
  };

  // Auto-closing brackets and intelligent typing logic
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const isRangeSelected = start !== end;

    // Autocomplete navigation
    if (showAutocomplete && filteredSuggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % filteredSuggestions.length);
        return;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredSuggestions.length) % filteredSuggestions.length);
        return;
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        insertVariable(filteredSuggestions[selectedIndex].name);
        return;
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setShowAutocomplete(false);
        return;
      }
    }

    // Auto-closing brackets definitions
    const pairs: Record<string, string> = {
      '(': ')',
      '[': ']',
      '{': '}',
      '"': '"',
      "'": "'",
      '`': '`',
    };

    // Special auto-closing for {{ -> }}
    if (e.key === '{' && !isRangeSelected) {
      const prevChar = value[start - 1];
      if (prevChar === '{') {
        // User just typed second `{`, so we now have `{{`. Insert `}}` and place cursor inside!
        e.preventDefault();
        const nextChar = value[start];
        const nextNextChar = value[start + 1];
        if (nextChar === '}' && nextNextChar === '}') {
          // Already closed, just move cursor
          textarea.setSelectionRange(start, start);
          return;
        }

        const newValue = value.slice(0, start) + '{}}' + value.slice(start);
        onChange(newValue);
        setTimeout(() => {
          textarea.setSelectionRange(start + 1, start + 1);
        }, 0);
        return;
      }
    }

    // Auto-closing standard brackets
    if (pairs[e.key]) {
      e.preventDefault();
      const open = e.key;
      const close = pairs[open];
      const selectedText = value.slice(start, end);
      const newValue = value.slice(0, start) + open + selectedText + close + value.slice(end);
      onChange(newValue);
      setTimeout(() => {
        if (isRangeSelected) {
          textarea.setSelectionRange(start + 1, end + 1);
        } else {
          textarea.setSelectionRange(start + 1, start + 1);
        }
      }, 0);
      return;
    }

    // Skip closing bracket if already present
    const closePairs = [')', ']', '}', '"', "'", '`'];
    if (closePairs.includes(e.key) && !isRangeSelected) {
      if (value[start] === e.key) {
        e.preventDefault();
        textarea.setSelectionRange(start + 1, start + 1);
        return;
      }
    }

    // Tab key indentation
    if (e.key === 'Tab') {
      e.preventDefault();
      const newValue = value.slice(0, start) + '  ' + value.slice(end);
      onChange(newValue);
      setTimeout(() => {
        textarea.setSelectionRange(start + 2, start + 2);
      }, 0);
      return;
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    onChange(text);

    // Detect variable typing for autocomplete ({{var or {var)
    const cursor = e.target.selectionStart;
    const textBeforeCursor = text.slice(0, cursor);
    const doubleMatch = textBeforeCursor.match(/\{\{([a-zA-Z0-9_]*)$/);
    const singleMatch = !doubleMatch ? textBeforeCursor.match(/(?:^|[^\{])\{([a-zA-Z_][a-zA-Z0-9_]*)$/) : null;

    if (doubleMatch) {
      setAutocompleteFilter(doubleMatch[1]);
      setShowAutocomplete(true);
      setSelectedIndex(0);
    } else if (singleMatch) {
      setAutocompleteFilter(singleMatch[1]);
      setShowAutocomplete(true);
      setSelectedIndex(0);
    } else {
      setShowAutocomplete(false);
    }
  };

  const insertVariable = (varName: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const cursorPosition = textarea.selectionStart;
    const textBeforeCursor = value.slice(0, cursorPosition);
    const doubleMatch = textBeforeCursor.match(/\{\{([a-zA-Z0-9_]*)$/);
    const singleMatch = !doubleMatch ? textBeforeCursor.match(/(?:^|[^\{])\{([a-zA-Z_][a-zA-Z0-9_]*)$/) : null;

    if (doubleMatch) {
      const start = cursorPosition - doubleMatch[1].length;
      const afterCursor = value.slice(cursorPosition);
      const hasClosing = afterCursor.startsWith('}}');

      const insertion = varName + (hasClosing ? '' : '}}');
      const newValue = value.slice(0, start) + insertion + value.slice(cursorPosition);
      onChange(newValue);
      setShowAutocomplete(false);

      setTimeout(() => {
        textarea.focus();
        const nextPos = start + varName.length + 2;
        textarea.setSelectionRange(nextPos, nextPos);
      }, 0);
    } else if (singleMatch) {
      const start = cursorPosition - singleMatch[1].length;
      const afterCursor = value.slice(cursorPosition);
      const hasClosing = afterCursor.startsWith('}');

      const insertion = varName + (hasClosing ? '' : '}');
      const newValue = value.slice(0, start) + insertion + value.slice(cursorPosition);
      onChange(newValue);
      setShowAutocomplete(false);

      setTimeout(() => {
        textarea.focus();
        const nextPos = start + varName.length + 1;
        textarea.setSelectionRange(nextPos, nextPos);
      }, 0);
    }
  };

  // Generate line numbers
  const lineCount = Math.max(1, value.split('\n').length);
  const lineNumbers = Array.from({ length: lineCount }, (_, i) => i + 1);

  // Syntax highlighting renderer
  const renderHighlightedContent = () => {
    if (!value) {
      return placeholder ? <span className="text-slate-500 italic">{placeholder}</span> : null;
    }

    const lines = value.split('\n');
    return lines.map((line, lIdx) => {
      const isHeader = line.startsWith('#');
      const isNegativeConstraints = /Negative Constraints/i.test(line);
      const isAssumptions = /Underlying Assumptions/i.test(line);
      const isNegativeBullet = /^-\s*(DO NOT|AVOID|MUST NOT|NEVER|PROHIBIT)/i.test(line);

      // Tokenize by {{variables}} or {variables}
      const tokens = line.split(/(\{\{[^{}\n]+\}\}|\{[a-zA-Z_][a-zA-Z0-9_.-]*(?:\s*(?::|\|)\s*[^{}\n"']{0,60})?\})/g);
      const lineNum = lIdx + 1;
      const lineAnns = annotations.filter((a) => a.lineNumber === lineNum);
      const lineViolations = flaggedLineMap[lineNum] || [];
      const hasOpenAnn = lineAnns.some((a) => a.status === 'open');
      const hasResolvedOnly = lineAnns.length > 0 && !hasOpenAnn;
      const hasCriticalRego = lineViolations.some((v) => v.severity === 'CRITICAL');
      const hasRegoFlag = lineViolations.length > 0;
      const isSelectedLine = currentActiveLine === lineNum;

      return (
        <div
          key={lIdx}
          className={`min-h-[1.5rem] rounded-r transition-colors ${
            isSelectedLine
              ? 'bg-cyan-950/35 border-l-2 border-cyan-400 pl-1 -ml-1'
              : hasCriticalRego
              ? 'bg-rose-950/25 border-l-2 border-rose-500/80 pl-1 -ml-1'
              : hasRegoFlag
              ? 'bg-amber-950/20 border-l-2 border-amber-500/80 pl-1 -ml-1'
              : hasOpenAnn
              ? 'bg-amber-950/20 border-l-2 border-amber-500/70 pl-1 -ml-1'
              : hasResolvedOnly
              ? 'bg-emerald-950/15 border-l-2 border-emerald-600/50 pl-1 -ml-1'
              : ''
          }`}
        >
          {tokens.map((token, tIdx) => {
            const isDoubleVar = token.startsWith('{{') && token.endsWith('}}');
            const isSingleVar =
              !isDoubleVar &&
              /^\{[a-zA-Z_][a-zA-Z0-9_.-]*(?:\s*(?::|\|)\s*[^{}\n"']{0,60})?\}$/.test(token);
            if (isDoubleVar || isSingleVar) {
              return (
                <span
                  key={tIdx}
                  className="text-emerald-300 font-bold bg-emerald-950/80 border border-emerald-700/60 rounded px-1.5 py-0.5 mx-0.5 inline-block shadow-sm"
                >
                  {token}
                </span>
              );
            }

            if (isNegativeConstraints || isNegativeBullet) {
              return (
                <span key={tIdx} className={isNegativeConstraints ? 'text-amber-300 font-bold' : 'text-amber-200'}>
                  {token}
                </span>
              );
            }

            if (isAssumptions) {
              return (
                <span key={tIdx} className="text-indigo-300 font-bold">
                  {token}
                </span>
              );
            }

            if (isHeader) {
              return (
                <span key={tIdx} className="text-slate-100 font-bold">
                  {token}
                </span>
              );
            }

            return <span key={tIdx}>{token}</span>;
          })}
        </div>
      );
    });
  };

  return (
    <div className={`relative flex flex-col h-full w-full bg-slate-950 overflow-hidden font-mono text-xs leading-relaxed ${className || ''}`}>
      {/* In-Editor Collaborative Line Annotation & Peer Review Bar */}
      <div className="px-3 py-1.5 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2 text-[11px] shrink-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-emerald-300 font-bold">
            <Users className="w-3.5 h-3.5 text-emerald-400" />
            <span>Peer Review Annotations</span>
          </span>
          <span className="px-1.5 py-0.5 rounded bg-amber-950/70 border border-amber-800/70 text-amber-300 text-[10px] tabular-nums">
            {openAnnotationCount} Open
          </span>
          <span className="px-1.5 py-0.5 rounded bg-emerald-950/60 border border-emerald-800/60 text-emerald-300 text-[10px] tabular-nums">
            {resolvedAnnotationCount} Resolved
          </span>
          {annotatedLineNumbers.length > 0 && (
            <div className="inline-flex items-center gap-1 bg-slate-950 border border-slate-800 rounded px-1 py-0.5">
              <button
                type="button"
                onClick={() => handleStepAnnotatedLine(-1)}
                className="p-0.5 text-slate-400 hover:text-cyan-300 cursor-pointer"
                title="Jump to previous annotated line"
              >
                <ChevronUp className="w-3 h-3" />
              </button>
              <span className="text-[10px] text-slate-400 tabular-nums px-1">
                {currentActiveLine && annotatedLineNumbers.includes(currentActiveLine)
                  ? `Line ${currentActiveLine}`
                  : `${annotatedLineNumbers.length} Lines`}
              </span>
              <button
                type="button"
                onClick={() => handleStepAnnotatedLine(1)}
                className="p-0.5 text-slate-400 hover:text-cyan-300 cursor-pointer"
                title="Jump to next annotated line"
              >
                <ChevronDown className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={activeReviewer}
            onChange={(e) => setActiveReviewer(e.target.value)}
            aria-label="Active peer reviewer role"
            className="bg-slate-950 border border-slate-700 text-slate-300 text-[10px] rounded px-2 py-0.5 outline-none focus:border-cyan-500"
          >
            <option value="Lead Governance Engineer">Reviewer: Lead Governance Engineer</option>
            <option value="AI Safety Architect">Reviewer: AI Safety Architect</option>
            <option value="Lead AI Engineer">Reviewer: Lead AI Engineer</option>
            <option value="Compliance Officer">Reviewer: Compliance Officer</option>
            <option value="DevSecOps Auditor">Reviewer: DevSecOps Auditor</option>
            <option value="Risk Analyst">Reviewer: Risk Analyst</option>
            <option value="Governance Counsel">Reviewer: Governance Counsel</option>
          </select>

          <button
            type="button"
            onClick={() => setActiveLine(currentActiveLine === cursorLine ? null : cursorLine)}
            className="px-2 py-0.5 rounded bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700/80 text-emerald-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap shrink-0"
            title={`Annotate line ${cursorLine} for peer review`}
          >
            <MessageSquarePlus className="w-3 h-3" />
            <span>Annotate Line {cursorLine}</span>
          </button>
        </div>
      </div>

      <div className="relative flex flex-1 min-h-0 overflow-hidden">
      {/* Line Numbers Gutter */}
      <div
        ref={gutterRef}
        className="w-18 shrink-0 bg-slate-900/95 text-slate-500 select-none py-4 font-mono text-xs leading-relaxed border-r border-slate-800 overflow-hidden"
        aria-hidden="false"
      >
        {lineNumbers.map((num) => {
          const lineAnns = annotations.filter((a) => a.lineNumber === num);
          const lineViolations = flaggedLineMap[num] || [];
          const hasAnns = lineAnns.length > 0;
          const hasUnresolved = lineAnns.some((a) => a.status === 'open');
          const hasRegoFlag = lineViolations.length > 0;
          const isCriticalFlag = lineViolations.some((v) => v.severity === 'CRITICAL');
          const isLineActive = currentActiveLine === num;

          return (
            <div
              key={num}
              onClick={() => setActiveLine(isLineActive ? null : num)}
              className={`min-h-[1.5rem] flex items-center justify-between px-1.5 cursor-pointer group transition-colors ${
                isLineActive
                  ? 'bg-slate-800 text-cyan-400 font-bold'
                  : hasRegoFlag
                  ? 'bg-rose-950/25 text-rose-300 hover:bg-rose-950/40'
                  : hasAnns
                  ? 'hover:bg-slate-850 text-slate-300'
                  : 'hover:bg-slate-850 hover:text-slate-300'
              }`}
              title={
                hasRegoFlag
                  ? `Line ${num}: OPA-Rego flagged (${lineViolations.map((v) => v.title).join('; ')}) — click to annotate`
                  : hasAnns
                  ? `Line ${num}: ${lineAnns.length} note(s) (${hasUnresolved ? 'Needs review' : 'Resolved'}) - click to view/add`
                  : `Line ${num}: Click to add an inline annotation`
              }
            >
              <span className="text-[11px] font-mono tabular-nums flex items-center gap-1">
                {hasRegoFlag && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      isCriticalFlag ? 'bg-rose-400' : 'bg-amber-400'
                    }`}
                  />
                )}
                <span>{num}</span>
              </span>

              {hasAnns ? (
                <span
                  className={`flex items-center gap-0.5 text-[9px] font-bold px-1 py-0.2 rounded-full border tabular-nums ${
                    hasUnresolved
                      ? 'bg-amber-950/80 text-amber-300 border-amber-600/80'
                      : 'bg-emerald-950/80 text-emerald-300 border-emerald-600/80'
                  }`}
                >
                  <MessageSquare className="w-2.5 h-2.5" />
                  <span>{lineAnns.length}</span>
                </span>
              ) : (
                <MessageSquarePlus className="w-3 h-3 text-slate-600 group-hover:text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              )}
            </div>
          );
        })}
      </div>

      {/* Editor Content Area */}
      <div className="relative flex-1 h-full overflow-hidden">
        {/* Floating Inline Annotation Popout anchored to line */}
        {currentActiveLine !== null && (
          <InlineAnnotationPopout
            lineNumber={currentActiveLine}
            lineContent={value.split('\n')[currentActiveLine - 1]}
            lineViolations={flaggedLineMap[currentActiveLine] || []}
            defaultAuthorName={activeReviewer}
            annotations={annotations}
            onClose={() => setActiveLine(null)}
            onAddAnnotation={(line, text, cat, author) => {
              if (onAddAnnotation) {
                onAddAnnotation(line, text, cat, author);
              }
            }}
            onAddReply={(annId, text, author) => {
              if (onAddReply) {
                onAddReply(annId, text, author);
              }
            }}
            onToggleResolve={(annId) => {
              if (onToggleResolve) {
                onToggleResolve(annId);
              }
            }}
            onDeleteAnnotation={(annId) => {
              if (onDeleteAnnotation) {
                onDeleteAnnotation(annId);
              }
            }}
          />
        )}
        {/* Visual Highlighting Layer */}
        <div
          ref={backdropRef}
          className="absolute inset-0 w-full h-full p-4 whitespace-pre-wrap break-words overflow-auto pointer-events-none text-slate-300"
          aria-hidden="true"
        >
          {renderHighlightedContent()}
          <div className="h-12" />
        </div>

        {/* Voice-to-Text Floating Control & Speech Wave Overlay */}
        <div className="absolute top-2 right-4 z-40 flex items-center gap-2">
          {isListening && (
            <div className="flex items-center gap-2 bg-rose-950/90 border border-rose-600/80 text-rose-200 px-3 py-1.5 rounded-full shadow-lg backdrop-blur-md animate-pulse">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping inline-block" />
              <div className="flex items-center gap-0.5 h-3">
                <span className="w-0.5 h-3 bg-rose-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-0.5 h-2 bg-rose-300 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-0.5 h-3.5 bg-rose-200 animate-bounce" style={{ animationDelay: '300ms' }} />
                <span className="w-0.5 h-1.5 bg-rose-400 animate-bounce" style={{ animationDelay: '75ms' }} />
              </div>
              <span className="text-[11px] font-sans font-bold">
                {interimTranscript ? `"${interimTranscript.slice(-30)}..."` : 'Listening... Speak prompt'}
              </span>
              <button
                type="button"
                onClick={handleToggleDictation}
                className="ml-1 p-0.5 bg-rose-900 hover:bg-rose-800 text-white rounded-full transition-colors"
                title="Stop Dictation"
              >
                <Square className="w-3 h-3 fill-current" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleToggleDictation}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-sans font-bold border transition-all shadow-md cursor-pointer ${
              isListening
                ? 'bg-rose-600 hover:bg-rose-500 text-white border-rose-400 shadow-rose-950/80 ring-2 ring-rose-500/50'
                : 'bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white border-slate-700/80 hover:border-cyan-500/60'
            }`}
            title={
              isSpeechSupported
                ? isListening
                  ? 'Click to stop voice dictation'
                  : 'Dictate prompt requirements directly via Web Speech API (Voice-to-Text)'
                : 'Web Speech API is not supported in this browser'
            }
          >
            {isListening ? (
              <>
                <MicOff className="w-3.5 h-3.5 text-white" />
                <span className="font-mono text-[11px]">Stop Dictating</span>
              </>
            ) : (
              <>
                <Mic className="w-3.5 h-3.5 text-cyan-400" />
                <span className="font-mono text-[11px] hidden sm:inline">Voice Dictation</span>
              </>
            )}
          </button>
        </div>

        {/* Input Textarea Layer */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => {
            handleChange(e);
            updateCursorLineFromTextarea(e.currentTarget);
          }}
          onClick={(e) => updateCursorLineFromTextarea(e.currentTarget)}
          onKeyUp={(e) => updateCursorLineFromTextarea(e.currentTarget)}
          onKeyDown={handleKeyDown}
          onScroll={handleScroll}
          placeholder=""
          className="absolute inset-0 w-full h-full p-4 resize-none outline-none font-mono text-xs leading-relaxed bg-transparent text-transparent caret-white selection:bg-indigo-600/40"
          spellCheck="false"
        />

        {/* Dynamic Suggestions Overlay for {{variables}} */}
        {showAutocomplete && filteredSuggestions.length > 0 && (
          <div className="absolute bottom-6 left-6 z-50 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden w-80 max-h-64 flex flex-col backdrop-blur-md">
            <div className="px-3 py-2 bg-slate-950 border-b border-slate-800 flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              <span>Variable Suggestions</span>
              <span className="text-slate-500 font-mono">Tab/Enter to insert</span>
            </div>

            <div className="overflow-y-auto divide-y divide-slate-800/60 flex-1">
              {filteredSuggestions.map((item, idx) => (
                <div
                  key={item.name}
                  onClick={() => insertVariable(item.name)}
                  className={`px-3 py-2 cursor-pointer transition-colors text-xs flex flex-col gap-0.5 ${
                    idx === selectedIndex ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold">
                      &#123;&#123;<span className={idx === selectedIndex ? 'text-white' : 'text-emerald-400'}>{item.name}</span>&#125;&#125;
                    </span>
                    {item.category && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-sans ${
                        idx === selectedIndex ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {item.category}
                      </span>
                    )}
                  </div>

                  {item.sampleValue && (
                    <div className={`text-[10px] font-mono truncate ${
                      idx === selectedIndex ? 'text-indigo-200' : 'text-slate-500'
                    }`}>
                      Context: {item.sampleValue}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      </div>
    </div>
  );
};
