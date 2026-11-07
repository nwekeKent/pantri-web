import { useSyncExternalStore } from "react";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { getLastSyncedAt } from "@/lib/offline-cache";
import {
  getQueuedOps,
  subscribeQueuedOps,
  type QueuedListOp,
} from "@/lib/offline-queue";

const EMPTY_OPS: QueuedListOp[] = [];

function formatSyncedAt(timestamp: number) {
  const date = new Date(timestamp);
  const sameDay = date.toDateString() === new Date().toDateString();
  return sameDay
    ? date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : date.toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
}

export function OfflineBanner() {
  const { isOffline } = useOnlineStatus();
  const reduceMotion = useReducedMotion();
  const pendingCount = useSyncExternalStore(
    subscribeQueuedOps,
    getQueuedOps,
    () => EMPTY_OPS,
  ).length;
  const lastSyncedAt = isOffline ? getLastSyncedAt() : null;

  return (
    <AnimatePresence>
      {isOffline && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={
            reduceMotion
              ? { opacity: 0 }
              : { opacity: 0, transform: "translateY(-8px)" }
          }
          animate={
            reduceMotion
              ? { opacity: 1 }
              : { opacity: 1, transform: "translateY(0px)" }
          }
          exit={
            reduceMotion
              ? { opacity: 0 }
              : { opacity: 0, transform: "translateY(-8px)" }
          }
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="fixed inset-x-0 top-[calc(3.75rem+env(safe-area-inset-top))] z-30 border-b border-amber-500/20 bg-amber-500/[0.08] px-4 py-2.5 text-amber-600 dark:text-amber-400"
        >
          <div className="mx-auto flex max-w-5xl items-center justify-center gap-3 text-xs sm:justify-between sm:px-[10%]">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                aria-hidden="true"
                className="relative flex size-2 shrink-0 items-center justify-center"
              >
                <span className="absolute size-2 animate-ping rounded-full bg-amber-500/40 motion-reduce:animate-none" />
                <span className="relative size-1.5 rounded-full bg-amber-500" />
              </span>
              <p className="truncate">
                <span className="font-semibold">You&apos;re offline.</span>{" "}
                <span className="text-amber-700/80 dark:text-amber-300/80">
                  {pendingCount > 0
                    ? `${pendingCount} list change${pendingCount === 1 ? "" : "s"} will sync when you reconnect.`
                    : "You can still tick and add list items."}
                  {lastSyncedAt
                    ? ` Data from ${formatSyncedAt(lastSyncedAt)}.`
                    : ""}
                </span>
              </p>
            </div>
            <span className="hidden shrink-0 rounded-full border border-amber-500/25 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] sm:inline-flex">
              {pendingCount > 0 ? `${pendingCount} pending` : "Offline"}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
