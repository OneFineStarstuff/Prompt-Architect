import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Square,
  Play,
  Pause,
  Trash2,
  CheckCircle2,
  Clock,
  Sparkles,
  Volume2,
  AlertCircle,
  FileText,
  Tag,
  Plus
} from 'lucide-react';
import { VoiceAnnotation, PromptVersion } from '../../types';
import { useToast } from './Toast';

interface VoiceAnnotationRecorderProps {
  currentVersionId?: string;
  versions?: PromptVersion[];
  selectedVersionId?: string;
  onSelectVersionId?: (versionId: string) => void;
  existingAnnotations?: VoiceAnnotation[];
  onSaveAnnotation: (annotation: VoiceAnnotation) => void;
  onDeleteAnnotation?: (id: string) => void;
  promptTitle?: string;
}

export const VoiceAnnotationRecorder: React.FC<VoiceAnnotationRecorderProps> = ({
  currentVersionId = 'v1.0.0',
  versions = [],
  selectedVersionId,
  onSelectVersionId,
  existingAnnotations = [],
  onSaveAnnotation,
  onDeleteAnnotation,
  promptTitle = 'Current Prompt'
}) => {
  const { addToast } = useToast();
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [category, setCategory] = useState<'Safety Review' | 'Clarity Feedback' | 'Statutory Compliance' | 'General'>('Safety Review');
  const [authorName, setAuthorName] = useState('Dr. Elena Rostova (Lead AI Safety)');
  const [isSpeechSupported, setIsSpeechSupported] = useState(true);

  const recognitionRef = useRef<any>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Check SpeechRecognition support
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSpeechSupported(false);
    }
  }, []);

  const startRecording = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSpeechSupported(false);
      addToast('Web Speech API is not supported in this browser. You can type manual voice feedback notes below.', 'warning');
      setIsRecording(true);
      setRecordingSeconds(0);
      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsRecording(true);
        setTranscript('');
        setInterimTranscript('');
        setRecordingSeconds(0);
        timerIntervalRef.current = setInterval(() => {
          setRecordingSeconds((prev) => prev + 1);
        }, 1000);
        addToast('Microphone active. Recording spoken feedback for prompt iteration...', 'info');
      };

      recognition.onresult = (event: any) => {
        let currentInterim = '';
        let currentFinal = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            currentFinal += event.results[i][0].transcript + ' ';
          } else {
            currentInterim += event.results[i][0].transcript;
          }
        }

        if (currentFinal) {
          setTranscript((prev) => (prev ? prev + ' ' + currentFinal.trim() : currentFinal.trim()));
        }
        setInterimTranscript(currentInterim);
      };

      recognition.onerror = (err: any) => {
        console.warn('Speech recognition error:', err);
        addToast(`Voice recognition notice: ${err.error || 'recording paused'}. You may also edit your transcript directly.`, 'warning');
      };

      recognition.onend = () => {
        setIsRecording(false);
        if (timerIntervalRef.current) {
          clearInterval(timerIntervalRef.current);
          timerIntervalRef.current = null;
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.error('Failed to start speech recognition', e);
      addToast('Could not initialize microphone. Please check browser microphone permissions.', 'error');
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.warn(err);
      }
      recognitionRef.current = null;
    }

    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }

    setIsRecording(false);
    addToast('Voice recording stopped. Review transcript and click "Append to Prompt Metadata".', 'success');
  };

  const handleSave = () => {
    const finalNote = transcript.trim() || interimTranscript.trim();
    if (!finalNote) {
      addToast('Please record audio or enter transcription notes before saving.', 'warning');
      return;
    }

    const newAnnotation: VoiceAnnotation = {
      id: `va_${Date.now()}`,
      timestamp: Date.now(),
      durationSeconds: Math.max(recordingSeconds, 1),
      transcript: finalNote,
      author: authorName,
      category,
    };

    onSaveAnnotation(newAnnotation);
    setTranscript('');
    setInterimTranscript('');
    setRecordingSeconds(0);
    addToast('Spoken feedback successfully appended to prompt iteration metadata!', 'success');
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-lg ${isRecording ? 'bg-red-500/20 text-red-400' : 'bg-cyan-500/10 text-cyan-400'}`}>
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 flex-wrap">
              Voice Annotation &amp; Spoken Review Studio
              <span className="text-[11px] font-mono text-cyan-300">
                Target: {currentVersionId}
              </span>
              {promptTitle && (
                <span className="text-[11px] font-mono text-slate-400">
                  · {promptTitle}
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-400">
              Select any prompt iteration, record spoken feedback via Web Speech API, and attach the transcript as metadata on that version.
            </p>
          </div>
        </div>

        {/* Recording Controls */}
        <div className="flex items-center gap-2">
          {isRecording ? (
            <button
              onClick={stopRecording}
              className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-mono font-bold flex items-center gap-2 transition-all shadow-[0_0_12px_rgba(239,68,68,0.5)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-current" /> Stop Recording ({formatTime(recordingSeconds)})
            </button>
          ) : (
            <button
              onClick={startRecording}
              className="px-3 py-1.5 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white rounded-lg text-xs font-mono font-bold flex items-center gap-2 transition-all shadow-md whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Mic className="w-3.5 h-3.5" /> Start Spoken Review
            </button>
          )}
        </div>
      </div>

      {/* Target Prompt Iteration Selector */}
      {versions.length > 0 && onSelectVersionId && (
        <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="text-xs font-mono text-slate-300 font-semibold">
            Target Prompt Iteration ({versions.length} versions available)
          </div>
          <select
            value={selectedVersionId || versions[0]?.id || ''}
            onChange={(e) => onSelectVersionId(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-cyan-300 outline-none focus:border-cyan-500 sm:min-w-[340px]"
          >
            {versions.map((ver) => (
              <option key={ver.id} value={ver.id}>
                [{ver.commitHash || ver.id.slice(0, 7)}] {ver.description} ({(ver.voiceAnnotations || []).length} voice notes)
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Recording Visualizer & Status */}
      {isRecording && (
        <div className="p-3 bg-red-950/20 border border-red-800/40 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-mono font-bold">
              REC
            </span>
            <span className="text-xs font-mono text-red-300 font-bold tabular-nums">
              LISTENING &amp; TRANSCRIBING... {formatTime(recordingSeconds)}
            </span>
          </div>
          <div className="flex items-center gap-1">
            {[40, 70, 30, 90, 60, 100, 45, 80].map((h, i) => (
              <div
                key={i}
                className="w-1 bg-red-400 rounded-full"
                style={{ height: `${h * 0.25}px` }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Live Transcript / Input Area */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400">
          <span className="flex items-center gap-1 font-bold">
            <FileText className="w-3.5 h-3.5 text-cyan-400" /> Spoken Review Transcript
          </span>
          <span className="text-[11px] text-slate-500">
            {isSpeechSupported ? 'Web Speech API Active' : 'Manual Transcription Mode'}
          </span>
        </div>
        <textarea
          value={transcript + (interimTranscript ? ` [${interimTranscript}]` : '')}
          onChange={(e) => setTranscript(e.target.value)}
          placeholder={
            isRecording
              ? 'Listening to microphone... speak clearly to capture feedback...'
              : 'Click "Start Spoken Review" or type spoken feedback notes directly here...'
          }
          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500 font-mono resize-none h-24"
        />
      </div>

      {/* Annotation Metadata Configuration */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="text-[11px] font-mono text-slate-400 block mb-1">Feedback Category</label>
          <select
            value={category}
            onChange={(e: any) => setCategory(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 font-mono focus:border-cyan-500 focus:outline-none"
          >
            <option value="Safety Review">Safety Review</option>
            <option value="Clarity Feedback">Clarity Feedback</option>
            <option value="Statutory Compliance">Statutory Compliance</option>
            <option value="General">General Review</option>
          </select>
        </div>

        <div>
          <label className="text-[11px] font-mono text-slate-400 block mb-1">Reviewer Identity</label>
          <input
            type="text"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 font-mono focus:border-cyan-500 focus:outline-none"
            placeholder="Reviewer Name / Title"
          />
        </div>

        <div className="flex items-end">
          <button
            onClick={handleSave}
            disabled={!transcript.trim() && !interimTranscript.trim()}
            className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all shadow-md"
          >
            <Plus className="w-3.5 h-3.5" /> Append to Prompt Metadata
          </button>
        </div>
      </div>

      {/* Historical Voice Annotations List */}
      {existingAnnotations && existingAnnotations.length > 0 && (
        <div className="pt-3 border-t border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-slate-300 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-indigo-400" />
              Recorded Spoken Annotations ({existingAnnotations.length})
            </span>
            <span className="text-[10px] font-mono text-slate-500">Immutable Metadata Record</span>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {existingAnnotations.map((ann) => (
              <div
                key={ann.id}
                className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800/80 space-y-1.5 text-xs font-mono"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-950 text-indigo-300 border border-indigo-800">
                      {ann.category}
                    </span>
                    <span className="text-slate-400 text-[11px] font-bold">{ann.author}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-500">
                      {new Date(ann.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({ann.durationSeconds}s)
                    </span>
                    {onDeleteAnnotation && (
                      <button
                        onClick={() => onDeleteAnnotation(ann.id)}
                        className="text-slate-500 hover:text-red-400 transition-colors"
                        title="Remove Annotation"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-slate-200 text-xs italic bg-slate-900/60 p-2 rounded border border-slate-800/40">
                  "{ann.transcript}"
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
