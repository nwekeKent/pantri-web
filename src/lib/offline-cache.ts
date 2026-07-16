const CACHE_PREFIX = "convex-cache:v1:";
const memoryCache = new Map<string, unknown>();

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
  if (memoryCache.has(key)) return memoryCache.get(key) as T;
  if (!canUseStorage()) return undefined;

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return undefined;

    const parsed = JSON.parse(raw) as Partial<CachedQueryRecord<T>>;
    if (!parsed || !("value" in parsed)) return undefined;

    memoryCache.set(key, parsed.value);
    return parsed.value;
  } catch {
    return undefined;
  }
}

export function setCachedQuery<T>(key: string, value: T) {
  memoryCache.set(key, value);

  if (!canUseStorage()) return;

  try {
    const record: CachedQueryRecord<T> = {
      value,
      updatedAt: Date.now(),
    };
    window.localStorage.setItem(key, JSON.stringify(record));
  } catch {
    // Ignore quota/security errors. Live Convex data remains the source of truth.
  }
}
