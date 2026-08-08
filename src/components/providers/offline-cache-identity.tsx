import { useEffect, type ReactNode } from "react";
import { useConvexAuth, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useOnlineStatus } from "@/hooks/use-online-status";
import {
  clearOfflineCache,
  getOfflineCacheIdentity,
  setOfflineCacheIdentity,
  setOfflineCacheOnlineStatus,
} from "@/lib/offline-cache";

export function OfflineCacheIdentity({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const { isOnline } = useOnlineStatus();
  const user = useQuery(
    api.auth.getCurrentUser,
    isAuthenticated ? {} : "skip",
  );

  useEffect(() => {
    setOfflineCacheOnlineStatus(isOnline);
  }, [isOnline]);

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated && isOnline) {
      if (getOfflineCacheIdentity()) clearOfflineCache();
      return;
    }

    if (user?._id) setOfflineCacheIdentity(user._id);
  }, [isAuthenticated, isLoading, isOnline, user?._id]);

  return children;
}
