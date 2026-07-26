const CACHE_PREFIX = "convex-cache:v2:";
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const memoryCache = new Map<string, CachedQueryRecord<unknown>>();

type CachedQueryRecord<T> = {
  value: T;
  updatedAt: number;
};

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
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
  return `${CACHE_PREFIX}${queryName}:${stableStringify(args ?? {})}`;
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
  memoryCache.clear();

  if (!canUseStorage()) return;

  try {
    for (let index = window.localStorage.length - 1; index >= 0; index -= 1) {
      const key = window.localStorage.key(index);
      if (key?.startsWith("convex-cache:")) {
        window.localStorage.removeItem(key);
      }
    }
  } catch {
    // Ignore storage access errors; in-memory cache is already cleared.
  }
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
