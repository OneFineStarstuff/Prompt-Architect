/**
 * Contextual Memory System for GIEN Supervisory AI Assistant
 * Session-based memory that remembers user preferences, discussed topics,
 * and user-provided information within the active browser session.
 * Automatically resets when a new session begins or upon user request.
 */

export interface ContextualMemoryItem {
  id: string;
  category: 'PREFERENCE' | 'TOPIC' | 'USER_DATA' | 'DIRECTIVE';
  key: string;
  value: string;
  confidence: number;
  extractedAtUTC: string;
}

export interface SessionMemoryState {
  sessionId: string;
  sessionStartedAtUTC: string;
  interactionCount: number;
  userRole: string;
  preferredTone?: string;
  preferredFrameworks: string[];
  discussedTopics: string[];
  userProvidedEntities: Record<string, string>; // e.g. custom thresholds, cluster IDs
  recentFocusArea?: string;
  memoryItems: ContextualMemoryItem[];
}

const SESSION_STORAGE_KEY = 'gien_ai_contextual_session_memory_v1';
const MEMORY_EVENT_NAME = 'gien-session-memory-updated';

function createNewSession(role: string = 'regulator'): SessionMemoryState {
  const now = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
  return {
    sessionId: `session-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    sessionStartedAtUTC: now,
    interactionCount: 0,
    userRole: role,
    preferredTone: 'Formal Supervisory & Statutory',
    preferredFrameworks: ['EU AI Act', 'DORA Art. 9', 'NIST AI RMF 1.0'],
    discussedTopics: [],
    userProvidedEntities: {},
    recentFocusArea: 'Control Domain 04 (Confidential Compute & RTEE Attestation)',
    memoryItems: [
      {
        id: 'mem-initial-role',
        category: 'PREFERENCE',
        key: 'Operating Perspective',
        value: `Role: ${role.toUpperCase()}`,
        confidence: 1.0,
        extractedAtUTC: now
      },
      {
        id: 'mem-initial-frameworks',
        category: 'PREFERENCE',
        key: 'Primary Regulatory Focus',
        value: 'EU AI Act, DORA Article 9, NIST AI 600-1 GenAI',
        confidence: 0.95,
        extractedAtUTC: now
      }
    ]
  };
}

export function getSessionMemory(role?: string): SessionMemoryState {
  if (typeof window === 'undefined') return createNewSession(role);
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) {
      const initial = createNewSession(role);
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed: SessionMemoryState = JSON.parse(raw);
    if (role && parsed.userRole !== role) {
      parsed.userRole = role;
      saveSessionMemory(parsed);
    }
    return parsed;
  } catch {
    return createNewSession(role);
  }
}

export function saveSessionMemory(state: SessionMemoryState): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent(MEMORY_EVENT_NAME, { detail: state }));
  } catch {
    // ignore session storage quotas
  }
}

export function resetSessionMemory(role: string = 'regulator'): SessionMemoryState {
  const fresh = createNewSession(role);
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(fresh));
      window.dispatchEvent(new CustomEvent(MEMORY_EVENT_NAME, { detail: fresh }));
    } catch {
      // ignore
    }
  }
  return fresh;
}

export function updateSessionPreference(key: 'preferredTone' | 'recentFocusArea', value: string): void {
  const memory = getSessionMemory();
  memory[key] = value;
  const now = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
  const existingIdx = memory.memoryItems.findIndex((m) => m.key === key);
  const newItem: ContextualMemoryItem = {
    id: `mem-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
    category: 'PREFERENCE',
    key,
    value,
    confidence: 1.0,
    extractedAtUTC: now
  };
  if (existingIdx >= 0) {
    memory.memoryItems[existingIdx] = newItem;
  } else {
    memory.memoryItems.push(newItem);
  }
  saveSessionMemory(memory);
}

export function addSessionMemoryItem(category: ContextualMemoryItem['category'], key: string, value: string): void {
  const memory = getSessionMemory();
  const now = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
  memory.memoryItems.unshift({
    id: `mem-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
    category,
    key,
    value,
    confidence: 1.0,
    extractedAtUTC: now
  });
  if (category === 'TOPIC' && !memory.discussedTopics.includes(value)) {
    memory.discussedTopics.unshift(value);
  }
  saveSessionMemory(memory);
}

/**
 * Analyzes user prompts and assistant replies to automatically extract discussed topics,
 * detected preferences, and user-provided parameters into session memory.
 */
export function extractAndRecordContextualMemory(
  userPrompt: string,
  _assistantReply?: string
): SessionMemoryState {
  const memory = getSessionMemory();
  memory.interactionCount += 1;
  const now = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
  const lower = userPrompt.toLowerCase();

  // Detect Topics
  const topicKeywords: Array<{ tag: string; match: string[] }> = [
    { tag: 'GIEN-ZTAI-02 Vulnerability', match: ['ztai-02', 'ztai02', 'side-channel', 'speculative decoding', 'microcode'] },
    { tag: 'EU AI Act Conformity', match: ['eu ai act', 'article 14', 'human oversight', 'annex iv', 'gpai'] },
    { tag: 'DORA Article 9 Resilience', match: ['dora', 'operational resilience', 'ict risk', 'threat-led'] },
    { tag: 'NIST Post-Quantum Cryptography', match: ['fips 204', 'fips 205', 'ml-dsa', 'slh-dsa', 'post-quantum', 'pqc', 'merkle'] },
    { tag: 'Systemic Coupling (S_sys)', match: ['s_sys', 'coupling', 'circuit breaker', 'contagion', 'systemic risk'] },
    { tag: 'StaR-MoE Routing Stability', match: ['star-moe', 'mixture of experts', 'token drop', 'routing entropy', 'expert domain'] },
    { tag: 'High-Assurance RAG Health', match: ['rag', 'retrieval accuracy', 'mrr', 'hallucination', 'ndcg', 'groundedness'] },
    { tag: 'Basel IV Capital Buffer', match: ['basel', 'icaap', 'capital buffer', 'c-sri', 'liquidity'] },
    { tag: 'Constitutional Invariants (CFE-1.0)', match: ['constitutional', 'invariant', 'cfe-1.0', 'sgr-028', 'tla+'] }
  ];

  topicKeywords.forEach(({ tag, match }) => {
    if (match.some((m) => lower.includes(m))) {
      if (!memory.discussedTopics.includes(tag)) {
        memory.discussedTopics.unshift(tag);
        memory.memoryItems.unshift({
          id: `mem-topic-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
          category: 'TOPIC',
          key: 'Discussed Topic',
          value: tag,
          confidence: 0.9,
          extractedAtUTC: now
        });
      }
    }
  });

  // Detect User Preferences in Prompt (e.g. "be concise", "use bullet points", "in executive tone")
  if (lower.includes('concise') || lower.includes('brief') || lower.includes('bullet points')) {
    memory.preferredTone = 'Concise & Bullet-Formatted';
  } else if (lower.includes('executive') || lower.includes('board') || lower.includes('c-suite')) {
    memory.preferredTone = 'Executive Boardroom Summary';
  } else if (lower.includes('technical') || lower.includes('devsecops') || lower.includes('code')) {
    memory.preferredTone = 'Technical DevSecOps & Cryptographic';
  }

  // Detect user-provided entities (e.g. specific cluster numbers, threshold values)
  const clusterMatch = userPrompt.match(/cluster[-\s]?(\d+)/i);
  if (clusterMatch) {
    const clusterId = `Cluster-${clusterMatch[1]}`;
    memory.userProvidedEntities['Target Cluster'] = clusterId;
    memory.memoryItems.unshift({
      id: `mem-entity-${Date.now()}`,
      category: 'USER_DATA',
      key: 'Target Cluster Specified',
      value: clusterId,
      confidence: 1.0,
      extractedAtUTC: now
    });
  }

  // Cap memory items list to 25 recent entries
  memory.memoryItems = memory.memoryItems.slice(0, 25);
  memory.discussedTopics = memory.discussedTopics.slice(0, 10);
  saveSessionMemory(memory);
  return memory;
}

/**
 * Compiles session memory into a clean, system-instruction string to prepend to LLM calls
 */
export function buildContextualMemoryPromptString(role?: string): string {
  const memory = getSessionMemory(role);
  const parts: string[] = [];

  parts.push(`[SESSION CONTEXTUAL MEMORY (Active Session ID: ${memory.sessionId})]`);
  parts.push(`- Session Interactions Count: ${memory.interactionCount}`);
  parts.push(`- Current User Role: ${memory.userRole.toUpperCase()}`);
  if (memory.preferredTone) {
    parts.push(`- Inferred User Output Preference: ${memory.preferredTone}`);
  }
  if (memory.discussedTopics.length > 0) {
    parts.push(`- Topics Previously Discussed in this Session: ${memory.discussedTopics.join(', ')}`);
  }
  const entityEntries = Object.entries(memory.userProvidedEntities);
  if (entityEntries.length > 0) {
    const entityStr = entityEntries.map(([k, v]) => `${k}=${v}`).join('; ');
    parts.push(`- User-Provided Session Information: ${entityStr}`);
  }
  parts.push(`Remember to maintain continuity with these discussed topics and respect user preferences across turns.`);

  return parts.join('\n');
}

export function subscribeSessionMemorySync(callback: (state: SessionMemoryState) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => {
    const custom = e as CustomEvent<SessionMemoryState>;
    callback(custom.detail || getSessionMemory());
  };
  window.addEventListener(MEMORY_EVENT_NAME, handler);
  return () => window.removeEventListener(MEMORY_EVENT_NAME, handler);
}
