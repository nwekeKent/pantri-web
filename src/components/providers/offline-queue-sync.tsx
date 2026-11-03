import { useEffect, useRef, useSyncExternalStore } from "react";
import { useConvexAuth } from "convex/react";
import { toast } from "sonner";
import { useOnlineStatus } from "@/hooks/use-online-status";
import {
  getQueuedOps,
  isOpSent,
  subscribeQueuedOps,
  type QueuedListOp,
} from "@/lib/offline-queue";
import { sendQueuedOp } from "@/lib/offline-sync";

const EMPTY_OPS: QueuedListOp[] = [];

// Sends queued list changes that weren't handed to the Convex client in this
// page session (i.e. made offline before a reload), and tells the user once
// offline changes have all landed.
export function OfflineQueueSync() {
  const { isAuthenticated } = useConvexAuth();
  const { isOnline } = useOnlineStatus();
  const ops = useSyncExternalStore(
    subscribeQueuedOps,
    getQueuedOps,
    () => EMPTY_OPS,
  );
  const hadOfflineChanges = useRef(false);

  useEffect(() => {
    if (!isOnline && ops.length > 0) hadOfflineChanges.current = true;
  }, [isOnline, ops.length]);

  useEffect(() => {
    if (!isOnline || !isAuthenticated) return;
    const unsent = ops.filter((op) => !isOpSent(op.id));
    if (unsent.length === 0) return;
    hadOfflineChanges.current = true;

    void Promise.all(unsent.map((op) => sendQueuedOp(op))).then((results) => {
      const failed = results.filter((r): r is string => r !== null);
      if (failed.length > 0) {
        toast.error(
          `${failed.length} offline change${failed.length === 1 ? "" : "s"} couldn't be saved`,
          { description: failed[0] },
        );
      }
    });
  }, [isOnline, isAuthenticated, ops]);

  useEffect(() => {
    if (isOnline && ops.length === 0 && hadOfflineChanges.current) {
      hadOfflineChanges.current = false;
      toast.success("Offline changes synced");
    }
  }, [isOnline, ops.length]);

  return null;
}
