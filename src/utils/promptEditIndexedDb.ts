export interface IndexedDbPromptEdit {
  id: string;
  templateId: string;
  templateName: string;
  branch: string;
  content: string;
  timestamp: number;
  charCount: number;
  tokenEstimate: number;
  safetyScore: number;
  editReason: string;
}

const DB_NAME = 'omni_prompt_architect_idb';
const DB_VERSION = 1;
const STORE_NAME = 'prompt_edits';
const MAX_RECORDS = 120;
const LOCAL_FALLBACK_KEY = 'omni_prompt_edits_idb_fallback';

let fallbackCounter = 0;

function generateRecordId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `idb_${crypto.randomUUID()}`;
  }
  fallbackCounter += 1;
  return `idb_${Date.now()}_${fallbackCounter}`;
}

export function isIndexedDbAvailable(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
  } catch {
    return false;
  }
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDbAvailable()) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('by_timestamp', 'timestamp', { unique: false });
        store.createIndex('by_templateId', 'templateId', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB'));
  });
}

function readFallbackList(): IndexedDbPromptEdit[] {
  try {
    const raw = localStorage.getItem(LOCAL_FALLBACK_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeFallbackList(items: IndexedDbPromptEdit[]): void {
  try {
    localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(items.slice(0, MAX_RECORDS)));
  } catch {
    // Ignore quota failure
  }
}

export async function listPromptEditsFromIndexedDb(limit = 80): Promise<IndexedDbPromptEdit[]> {
  if (!isIndexedDbAvailable()) {
    return readFallbackList()
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, limit);
  }

  try {
    const db = await openDatabase();
    return await new Promise<IndexedDbPromptEdit[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const all = (req.result as IndexedDbPromptEdit[]) || [];
        const sorted = [...all].sort((a, b) => b.timestamp - a.timestamp).slice(0, limit);
        resolve(sorted);
      };
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    return readFallbackList()
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, limit);
  }
}

export async function recordPromptEditToIndexedDb(input: {
  templateId: string;
  templateName: string;
  branch: string;
  content: string;
  safetyScore: number;
  editReason: string;
}): Promise<IndexedDbPromptEdit | null> {
  const trimmed = input.content.trim();
  if (!trimmed) return null;

  const existing = await listPromptEditsFromIndexedDb(MAX_RECORDS);
  if (
    existing.length > 0 &&
    existing[0].content === input.content &&
    existing[0].templateId === input.templateId
  ) {
    return null;
  }

  const record: IndexedDbPromptEdit = {
    id: generateRecordId(),
    templateId: input.templateId || 'custom_draft',
    templateName: input.templateName || 'Custom Prompt Draft',
    branch: input.branch || 'main',
    content: input.content,
    timestamp: Date.now(),
    charCount: input.content.length,
    tokenEstimate: Math.max(1, Math.ceil(input.content.length / 4)),
    safetyScore: Math.round(input.safetyScore),
    editReason: input.editReason || 'Editor modification',
  };

  if (!isIndexedDbAvailable()) {
    writeFallbackList([record, ...existing]);
    return record;
  }

  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(record);

      // Prune oldest records if exceeding MAX_RECORDS
      if (existing.length >= MAX_RECORDS) {
        const toDelete = existing.slice(MAX_RECORDS - 1);
        toDelete.forEach((oldItem) => {
          store.delete(oldItem.id);
        });
      }

      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
    return record;
  } catch {
    writeFallbackList([record, ...existing]);
    return record;
  }
}

export async function deletePromptEditFromIndexedDb(id: string): Promise<void> {
  if (!isIndexedDbAvailable()) {
    writeFallbackList(readFallbackList().filter((item) => item.id !== id));
    return;
  }
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    writeFallbackList(readFallbackList().filter((item) => item.id !== id));
  }
}

export async function clearPromptEditsFromIndexedDb(): Promise<void> {
  if (!isIndexedDbAvailable()) {
    writeFallbackList([]);
    return;
  }
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    writeFallbackList([]);
  }
}
