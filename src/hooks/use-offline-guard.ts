import { toast } from "sonner";
import { useOnlineStatus } from "./use-online-status";

export function useOfflineGuard() {
  const { isOffline } = useOnlineStatus();
  const offlineMessage = "You're offline. Reconnect to save changes.";

  return {
    isOffline,
    guardOnline: () => {
      if (!isOffline) return true;
      toast.error(offlineMessage);
      return false;
    },
    requireOnline: () => {
      if (!isOffline) return;
      throw new Error(offlineMessage);
    },
  };
}
