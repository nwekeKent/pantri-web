import { useEffect, useSyncExternalStore } from "react";
import {
  getCachedQuery,
  getOfflineCacheIdentity,
  setCachedQuery,
  subscribeOfflineCacheIdentity,
} from "@/lib/offline-cache";

export function useCachedQueryValue<T>(
  cacheKey: string | null,
  liveValue: T | undefined,
) {
  useSyncExternalStore(
    subscribeOfflineCacheIdentity,
    getOfflineCacheIdentity,
    () => null,
  );
  const cachedSnapshot = cacheKey ? getCachedQuery<T>(cacheKey) : undefined;

  useEffect(() => {
    if (!cacheKey || liveValue === undefined) return;

    setCachedQuery(cacheKey, liveValue);
  }, [cacheKey, liveValue]);

  return liveValue !== undefined ? liveValue : cachedSnapshot;
}
