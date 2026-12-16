import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import {
  Users,
  Radio,
  ArrowRight,
  GitCommit,
  RefreshCw,
  Copy,
  Check,
} from 'lucide-react';
import { useToast } from './Toast';

interface CollaboratorPresence {
  socketId: string;
  name: string;
  role: string;
  color: string;
  cursorIndex: number;
  line: number;
  column: number;
  lastActiveAt: number;
}

interface WorkspaceChangeHighlight {
  id: string;
  authorSocketId: string;
  authorName: string;
  authorColor: string;
  lineStart: number;
  lineEnd: number;
  summary: string;
  timestamp: number;
}

interface PromptSharedWorkspaceProps {
  activePromptText: string;
  templateName: string;
  onSyncToArchitect: (sharedContent: string) => void;
}

const COLLAB_COLORS = ['#22d3ee', '#34d399', '#a78bfa', '#f59e0b', '#f472b6'];

function getLineColFromIndex(text: string, index: number): { line: number; column: number } {
  const safeIdx = Math.max(0, Math.min(index, text.length));
  const slice = text.slice(0, safeIdx);
  const lines = slice.split('\n');
  return {
    line: lines.length,
    column: lines[lines.length - 1].length + 1,
  };
}

export const PromptSharedWorkspace: React.FC<PromptSharedWorkspaceProps> = ({
  activePromptText,
  templateName,
  onSyncToArchitect,
}) => {
  const { addToast } = useToast();
  const [roomId, setRoomId] = useState<string>('gien-prompt-room-01');
  const [engineerName, setEngineerName] = useState<string>(() => {
    const saved = localStorage.getItem('omni_collab_engineer_name');
    return saved || 'Dr. Elena Rostova';
  });
  const [engineerRole, setEngineerRole] = useState<string>('Lead Governance Engineer');
  const [myColor] = useState<string>(() => {
    const idx = Math.abs((engineerName?.length || 3) % COLLAB_COLORS.length);
    return COLLAB_COLORS[idx];
  });

  const [connectionState, setConnectionState] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');
  const [mySocketId, setMySocketId] = useState<string>('');
  const [sharedContent, setSharedContent] = useState<string>(activePromptText);
  const [revision, setRevision] = useState<number>(1);
  const [collaborators, setCollaborators] = useState<CollaboratorPresence[]>([]);
  const [recentChanges, setRecentChanges] = useState<WorkspaceChangeHighlight[]>([]);
  const [myCursor, setMyCursor] = useState<{ line: number; column: number }>({ line: 1, column: 1 });
  const [copiedRoomLink, setCopiedRoomLink] = useState<boolean>(false);

  const socketRef = useRef<Socket | null>(null);
  const isRemoteUpdateRef = useRef<boolean>(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const lastCursorEmitRef = useRef<number>(0);

  useEffect(() => {
    localStorage.setItem('omni_collab_engineer_name', engineerName);
  }, [engineerName]);

  useEffect(() => {
    const socket = io({
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });
    socketRef.current = socket;

    const joinActiveRoom = () => {
      socket.emit('workspace:join', {
        roomId,
        userName: engineerName,
        role: engineerRole,
        color: myColor,
        initialContent: activePromptText,
      });
    };

    socket.on('connect', () => {
      setConnectionState('connected');
      setMySocketId(socket.id || '');
      joinActiveRoom();
    });

    socket.on('disconnect', () => {
      setConnectionState('disconnected');
    });

    socket.io.on('reconnect_attempt', () => {
      setConnectionState('connecting');
    });

    socket.on(
      'workspace:state',
      (state: {
        roomId: string;
        content: string;
        revision: number;
        collaborators: CollaboratorPresence[];
        recentChanges: WorkspaceChangeHighlight[];
      }) => {
        if (state.roomId !== roomId) return;
        isRemoteUpdateRef.current = true;
        if (state.content) {
          setSharedContent(state.content);
        }
        setRevision(state.revision);
        setCollaborators(state.collaborators);
        setRecentChanges(state.recentChanges);
        requestAnimationFrame(() => {
          isRemoteUpdateRef.current = false;
        });
      }
    );

    socket.on(
      'workspace:presence',
      (payload: { roomId: string; collaborators: CollaboratorPresence[] }) => {
        if (payload.roomId !== roomId) return;
        setCollaborators(payload.collaborators);
      }
    );

    socket.on(
      'workspace:update',
      (payload: {
        roomId: string;
        content: string;
        revision: number;
        changeHighlight: WorkspaceChangeHighlight;
        recentChanges: WorkspaceChangeHighlight[];
      }) => {
        if (payload.roomId !== roomId) return;
        isRemoteUpdateRef.current = true;
        setSharedContent(payload.content);
        setRevision(payload.revision);
        setRecentChanges(payload.recentChanges);
        requestAnimationFrame(() => {
          isRemoteUpdateRef.current = false;
        });
      }
    );

    socket.on(
      'workspace:ack',
      (payload: {
        roomId: string;
        revision: number;
        recentChanges: WorkspaceChangeHighlight[];
      }) => {
        if (payload.roomId !== roomId) return;
        setRevision(payload.revision);
        setRecentChanges(payload.recentChanges);
      }
    );

    socket.on(
      'workspace:cursor_update',
      (payload: { roomId: string; collaborator: CollaboratorPresence }) => {
        if (payload.roomId !== roomId) return;
        setCollaborators((prev) => {
          const exists = prev.some((c) => c.socketId === payload.collaborator.socketId);
          if (!exists) return [...prev, payload.collaborator];
          return prev.map((c) =>
            c.socketId === payload.collaborator.socketId ? payload.collaborator : c
          );
        });
      }
    );

    return () => {
      socket.emit('workspace:leave', roomId);
      socket.disconnect();
      socketRef.current = null;
    };
    // Reconnect / rejoin when roomId changes
  }, [roomId]);

  const emitCursorPosition = useCallback(
    (text: string, selectionStart: number) => {
      const now = Date.now();
      const { line, column } = getLineColFromIndex(text, selectionStart);
      setMyCursor({ line, column });
      if (now - lastCursorEmitRef.current < 45) return;
      lastCursorEmitRef.current = now;
      socketRef.current?.emit('workspace:cursor', {
        roomId,
        cursorIndex: selectionStart,
        line,
        column,
      });
    },
    [roomId]
  );

  const handleEditorChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const nextText = e.target.value;
    const cursorIdx = e.target.selectionStart || 0;
    const prevLines = sharedContent.split('\n');
    const nextLines = nextText.split('\n');
    const { line } = getLineColFromIndex(nextText, cursorIdx);

    let lineStart = line;
    for (let i = 0; i < Math.max(prevLines.length, nextLines.length); i++) {
      if (prevLines[i] !== nextLines[i]) {
        lineStart = i + 1;
        break;
      }
    }
    const lineEnd = Math.max(lineStart, line);

    setSharedContent(nextText);
    emitCursorPosition(nextText, cursorIdx);

    if (isRemoteUpdateRef.current) return;

    socketRef.current?.emit('workspace:edit', {
      roomId,
      content: nextText,
      lineStart,
      lineEnd,
      summary: `Edited line ${lineStart}${lineEnd > lineStart ? `–${lineEnd}` : ''} (${nextText.length} chars)`,
    });
  };

  const handlePullEditorDraft = () => {
    setSharedContent(activePromptText);
    socketRef.current?.emit('workspace:edit', {
      roomId,
      content: activePromptText,
      lineStart: 1,
      lineEnd: activePromptText.split('\n').length,
      summary: `Pulled baseline "${templateName}" into shared room`,
    });
    addToast(`Pulled "${templateName}" into shared room "${roomId}".`, 'info');
  };

  const handleCopyRoomId = () => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(roomId);
    }
    setCopiedRoomLink(true);
    setTimeout(() => setCopiedRoomLink(false), 1800);
    addToast(
      `Room ID "${roomId}" copied. Open this app in another browser tab and join "${roomId}" to co-edit live.`,
      'success'
    );
  };

  const contentLines = useMemo(() => sharedContent.split('\n'), [sharedContent]);

  const highlightedLineSet = useMemo(() => {
    const map = new Map<number, WorkspaceChangeHighlight>();
    const cutoff = Date.now() - 45000;
    recentChanges.forEach((chg) => {
      if (chg.timestamp < cutoff) return;
      for (let ln = chg.lineStart; ln <= chg.lineEnd; ln++) {
        if (!map.has(ln)) map.set(ln, chg);
      }
    });
    return map;
  }, [recentChanges]);

  const cursorsByLine = useMemo(() => {
    const map = new Map<number, CollaboratorPresence[]>();
    collaborators.forEach((c) => {
      const list = map.get(c.line) || [];
      list.push(c);
      map.set(c.line, list);
    });
    return map;
  }, [collaborators]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4 overflow-y-auto h-full">
      {/* Header & Socket Status */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Users className="w-4 h-4 text-cyan-400" />
            <span>Shared Collaborative Prompt Workspace (Socket.IO Multi-User)</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time WebSocket multi-engineer room sync with authoritative revisioning, live cursor tracking, and line-level change highlights.
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs flex-wrap">
          <span
            className={`px-2.5 py-1 rounded-lg border flex items-center gap-1.5 ${
              connectionState === 'connected'
                ? 'bg-emerald-950/60 border-emerald-800 text-emerald-300'
                : connectionState === 'connecting'
                ? 'bg-amber-950/60 border-amber-800 text-amber-300'
                : 'bg-rose-950/60 border-rose-800 text-rose-300'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>
              {connectionState === 'connected'
                ? `LIVE WS · REV #${revision}`
                : connectionState.toUpperCase()}
            </span>
          </span>

          <button
            type="button"
            onClick={handlePullEditorDraft}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
            <span>Pull Active Draft</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSyncToArchitect(sharedContent);
              addToast(`Synced collaborative revision #${revision} back to Prompt Architect editor.`, 'success');
            }}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <GitCommit className="w-3.5 h-3.5" />
            <span>Push to Architect Editor</span>
          </button>
        </div>
      </div>

      {/* Room Identity & Active Collaborators Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 bg-slate-950 border border-slate-800 rounded-xl p-3.5 font-mono text-xs">
        <div className="lg:col-span-5 flex flex-wrap items-center gap-2">
          <label className="text-slate-400 text-[11px]">Room:</label>
          <input
            type="text"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value.replace(/\s+/g, '-'))}
            className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-cyan-300 outline-none focus:border-cyan-500 w-44"
          />
          <button
            type="button"
            onClick={handleCopyRoomId}
            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1 cursor-pointer"
            title="Copy room ID to join from a second tab"
          >
            {copiedRoomLink ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span>{copiedRoomLink ? 'Copied' : 'Share ID'}</span>
          </button>
        </div>

        <div className="lg:col-span-4 flex items-center gap-2">
          <label className="text-slate-400 text-[11px] shrink-0">Engineer:</label>
          <input
            type="text"
            value={engineerName}
            onChange={(e) => setEngineerName(e.target.value)}
            onBlur={() =>
              socketRef.current?.emit('workspace:join', {
                roomId,
                userName: engineerName,
                role: engineerRole,
                color: myColor,
                initialContent: sharedContent,
              })
            }
            className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-slate-100 outline-none focus:border-cyan-500 flex-1 min-w-0"
          />
        </div>

        <div className="lg:col-span-3 flex items-center justify-end gap-2 text-[11px] tabular-nums">
          <span className="text-slate-400">Your Cursor:</span>
          <span className="text-cyan-300 font-bold">
            Ln {myCursor.line}, Col {myCursor.column}
          </span>
        </div>
      </div>

      {/* Connected Engineers Presence Strip */}
      <div className="flex flex-wrap items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs font-mono">
        <span className="text-slate-400 text-[11px] mr-1">
          Connected Engineers ({collaborators.length}):
        </span>
        {collaborators.map((c) => {
          const isMe = c.socketId === mySocketId;
          return (
            <div
              key={c.socketId}
              className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px]"
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: c.color }}
              />
              <span className="text-slate-100 font-semibold">
                {c.name} {isMe ? '(You)' : ''}
              </span>
              <span className="text-slate-500">·</span>
              <span className="text-cyan-300 tabular-nums">
                L{c.line}:C{c.column}
              </span>
            </div>
          );
        })}
      </div>

      {/* Main Collaborative Workspace: Live Editor + Annotated Line/Cursor Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Shared Template Buffer ({templateName})</span>
            <span className="tabular-nums">{contentLines.length} lines · {sharedContent.length} chars</span>
          </div>
          <textarea
            ref={textareaRef}
            value={sharedContent}
            onChange={handleEditorChange}
            onSelect={(e) =>
              emitCursorPosition(sharedContent, e.currentTarget.selectionStart || 0)
            }
            onKeyUp={(e) =>
              emitCursorPosition(sharedContent, e.currentTarget.selectionStart || 0)
            }
            onClick={(e) =>
              emitCursorPosition(sharedContent, e.currentTarget.selectionStart || 0)
            }
            rows={16}
            className="w-full flex-1 bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs font-mono text-slate-100 leading-relaxed outline-none focus:border-cyan-500 resize-y"
          />
        </div>

        {/* Live Line-by-Line Cursor Tracking & Change Highlights View */}
        <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col gap-3">
          <div className="flex items-center justify-between text-[11px] font-mono border-b border-slate-800 pb-2">
            <span className="font-bold text-slate-200">
              Live Cursor Positions &amp; Line Change Highlights
            </span>
            <span className="text-slate-500">Auto-synced</span>
          </div>

          <div className="flex-1 max-h-72 overflow-y-auto space-y-1 font-mono text-[11px] bg-slate-900/70 border border-slate-800 rounded-lg p-2">
            {contentLines.map((lineText, idx) => {
              const lineNum = idx + 1;
              const lineCursors = cursorsByLine.get(lineNum) || [];
              const highlight = highlightedLineSet.get(lineNum);
              return (
                <div
                  key={lineNum}
                  className="flex items-start gap-2 px-1.5 py-0.5 rounded"
                  style={
                    highlight
                      ? { backgroundColor: `${highlight.authorColor}18` }
                      : undefined
                  }
                >
                  <span className="w-6 text-right text-slate-500 select-none shrink-0 tabular-nums">
                    {lineNum}
                  </span>
                  <span className="flex-1 text-slate-200 break-all whitespace-pre-wrap">
                    {lineText || ' '}
                  </span>
                  {lineCursors.length > 0 && (
                    <span className="flex items-center gap-1 shrink-0">
                      {lineCursors.map((c) => (
                        <span
                          key={c.socketId}
                          className="px-1.5 py-0.5 rounded text-[9px] font-bold text-slate-950"
                          style={{ backgroundColor: c.color }}
                        >
                          {c.name.split(' ')[0]}:{c.column}
                        </span>
                      ))}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Recent Collaborative Change Feed */}
          <div className="space-y-1.5 pt-1 border-t border-slate-800">
            <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">
              Recent Room Change Highlights ({recentChanges.length})
            </div>
            {recentChanges.length === 0 ? (
              <div className="text-[11px] text-slate-500 font-mono">
                Edit in the shared buffer or join from another tab with room ID &ldquo;{roomId}&rdquo; to observe live WebSocket deltas.
              </div>
            ) : (
              <div className="space-y-1 max-h-28 overflow-y-auto font-mono text-[11px]">
                {recentChanges.map((chg) => (
                  <div
                    key={chg.id}
                    className="flex items-center justify-between gap-2 px-2 py-1 rounded bg-slate-900 border border-slate-800"
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: chg.authorColor }}
                      />
                      <strong className="text-slate-200">{chg.authorName}</strong>
                      <ArrowRight className="w-3 h-3 text-slate-600 shrink-0" />
                      <span className="text-slate-300 truncate">{chg.summary}</span>
                    </span>
                    <span className="text-slate-500 shrink-0 tabular-nums">
                      {new Date(chg.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
