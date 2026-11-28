export const DEMO_MODE_FRIENDLY_NOTE = 'Buddy is in demo mode right now';
export const SESSION_ID_HEADER = 'X-LearnPlay-Session-Id';

const SESSION_ID_STORAGE_KEY = 'learnplay_ai_session_id_v1';
const DEMO_FALLBACK_STORAGE_KEY = 'learnplay_ai_quota_demo_mode_v1';

export interface SessionStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

let inMemorySessionId: string | null = null;
let inMemoryDemoFallbackActive: boolean | null = null;
const listeners = new Set<(active: boolean) => void>();

function getDefaultSessionStorage(): SessionStorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function generateSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `lp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getClientSessionId(
  storage: SessionStorageLike | null = getDefaultSessionStorage(),
): string {
  if (inMemorySessionId) return inMemorySessionId;

  if (storage) {
    try {
      const existing = storage.getItem(SESSION_ID_STORAGE_KEY);
      if (existing && existing.trim().length > 0) {
        inMemorySessionId = existing.trim();
        return inMemorySessionId;
      }
    } catch {
      // Fall back to in-memory ID
    }
  }

  const created = generateSessionId();
  inMemorySessionId = created;
  if (storage) {
    try {
      storage.setItem(SESSION_ID_STORAGE_KEY, created);
    } catch {
      // Ignore storage write errors
    }
  }
  return created;
}

export function isSessionDemoModeActive(
  storage: SessionStorageLike | null = getDefaultSessionStorage(),
): boolean {
  if (inMemoryDemoFallbackActive !== null) {
    return inMemoryDemoFallbackActive;
  }
  if (storage) {
    try {
      const stored = storage.getItem(DEMO_FALLBACK_STORAGE_KEY);
      if (stored === '1') {
        inMemoryDemoFallbackActive = true;
        return true;
      }
    } catch {
      // Ignore storage read errors
    }
  }
  inMemoryDemoFallbackActive = false;
  return false;
}

export function activateSessionDemoMode(
  storage: SessionStorageLike | null = getDefaultSessionStorage(),
): void {
  const alreadyActive = inMemoryDemoFallbackActive === true;
  inMemoryDemoFallbackActive = true;
  if (storage) {
    try {
      storage.setItem(DEMO_FALLBACK_STORAGE_KEY, '1');
    } catch {
      // Ignore storage write errors
    }
  }
  if (!alreadyActive) {
    for (const listener of listeners) {
      listener(true);
    }
  }
}

export function subscribeSessionDemoMode(
  listener: (active: boolean) => void,
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function resetSessionDemoModeForTest(
  storage: SessionStorageLike | null = getDefaultSessionStorage(),
): void {
  inMemorySessionId = null;
  inMemoryDemoFallbackActive = null;
  if (storage) {
    try {
      storage.removeItem(SESSION_ID_STORAGE_KEY);
      storage.removeItem(DEMO_FALLBACK_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
}
