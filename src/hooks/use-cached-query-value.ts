import { useEffect, useState } from "react";
import { getCachedQuery, setCachedQuery } from "@/lib/offline-cache";

export function useCachedQueryValue<T>(
  cacheKey: string | null,
  liveValue: T | undefined,
) {
  const cachedSnapshot = cacheKey ? getCachedQuery<T>(cacheKey) : undefined;
  const [cachedValue, setCachedValue] = useState<T | undefined>(() =>
    cachedSnapshot,
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setCachedValue(cacheKey ? getCachedQuery<T>(cacheKey) : undefined);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [cacheKey]);

  useEffect(() => {
    if (!cacheKey) {
      return;
    }
    if (liveValue === undefined) return;

    setCachedQuery(cacheKey, liveValue);
    const timer = window.setTimeout(() => {
      setCachedValue(liveValue);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [cacheKey, liveValue]);

  return liveValue !== undefined
    ? liveValue
    : cachedValue ?? cachedSnapshot;
}
