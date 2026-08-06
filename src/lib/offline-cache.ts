const CACHE_PREFIX = "convex-cache:v3:";
const CACHE_FAMILY_PREFIX = "convex-cache:";
const ACTIVE_IDENTITY_KEY = "pantri:offline-identity:v1";
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const memoryCache = new Map<string, CachedQueryRecord<unknown>>();
const identityListeners = new Set<() => void>();
let storedIdentity = readStoredIdentity();
let verifiedIdentity: string | null = null;
let isOnline = typeof navigator === "undefined" ? true : navigator.onLine;

type CachedQueryRecord<T> = {
  value: T;
  updatedAt: number;
};

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readStoredIdentity() {
  if (!canUseStorage()) return null;
  try {
    return window.localStorage.getItem(ACTIVE_IDENTITY_KEY);
  } catch {
    return null;
  }
}

function notifyIdentityListeners() {
  for (const listener of identityListeners) listener();
}

function clearQueryRecords() {
  memoryCache.clear();

  if (!canUseStorage()) return;
  try {
    for (let index = window.localStorage.length - 1; index >= 0; index -= 1) {
      const key = window.localStorage.key(index);
      if (key?.startsWith(CACHE_FAMILY_PREFIX)) {
        window.localStorage.removeItem(key);
      }
    }
  } catch {
    // Ignore storage access errors; in-memory cache is already cleared.
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key !== ACTIVE_IDENTITY_KEY) return;
    memoryCache.clear();
    storedIdentity = event.newValue;
    if (verifiedIdentity !== storedIdentity) verifiedIdentity = null;
    notifyIdentityListeners();
  });
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;

  const record = value as Record<string, unknown>;
  return `{${Object.keys(record)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`)
    .join(",")}}`;
}

export function createQueryCacheKey(
  queryName: string,
  args?: Record<string, unknown>,
) {
  const identity = getOfflineCacheIdentity();
  if (!identity) return null;
  return `${CACHE_PREFIX}${identity}:${queryName}:${stableStringify(args ?? {})}`;
}

export function getOfflineCacheIdentity() {
  return verifiedIdentity ?? (!isOnline ? storedIdentity : null);
}

export function subscribeOfflineCacheIdentity(listener: () => void) {
  identityListeners.add(listener);
  return () => identityListeners.delete(listener);
}

export function setOfflineCacheIdentity(userId: string) {
  const previousIdentity = getOfflineCacheIdentity();

  if (storedIdentity !== userId) clearQueryRecords();
  storedIdentity = userId;
  verifiedIdentity = userId;
  if (canUseStorage()) {
    try {
      window.localStorage.setItem(ACTIVE_IDENTITY_KEY, userId);
    } catch {
      // In-memory identity still scopes cache use for this session.
    }
  }
  if (previousIdentity !== userId) notifyIdentityListeners();
}

export function setOfflineCacheOnlineStatus(online: boolean) {
  const previousIdentity = getOfflineCacheIdentity();
  isOnline = online;
  if (previousIdentity !== getOfflineCacheIdentity()) {
    notifyIdentityListeners();
  }
}

export function getCachedQuery<T>(key: string): T | undefined {
  const memoryRecord = memoryCache.get(key);
  if (memoryRecord) {
    if (Date.now() - memoryRecord.updatedAt <= CACHE_TTL_MS) {
      return memoryRecord.value as T;
    }
    memoryCache.delete(key);
  }
  if (!canUseStorage()) return undefined;

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return undefined;

    const parsed = JSON.parse(raw) as Partial<CachedQueryRecord<T>>;
    if (!parsed || !("value" in parsed)) return undefined;
    if (
      typeof parsed.updatedAt !== "number" ||
      Date.now() - parsed.updatedAt > CACHE_TTL_MS
    ) {
      window.localStorage.removeItem(key);
      return undefined;
    }

    memoryCache.set(key, {
      value: parsed.value,
      updatedAt: parsed.updatedAt,
    });
    return parsed.value;
  } catch {
    return undefined;
  }
}

export function clearOfflineCache() {
  clearQueryRecords();
  storedIdentity = null;
  verifiedIdentity = null;
  if (canUseStorage()) {
    try {
      window.localStorage.removeItem(ACTIVE_IDENTITY_KEY);
    } catch {
      // In-memory identity is already cleared.
    }
  }
  notifyIdentityListeners();
}

export function setCachedQuery<T>(key: string, value: T) {
  const updatedAt = Date.now();
  memoryCache.set(key, { value, updatedAt });

  if (!canUseStorage()) return;

  try {
    const record: CachedQueryRecord<T> = {
      value,
      updatedAt,
    };
    window.localStorage.setItem(key, JSON.stringify(record));
  } catch {
    // Ignore quota/security errors. Live Convex data remains the source of truth.
  }
}
