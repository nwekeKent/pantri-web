import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";

// Deferred deletes with an Undo toast: the item is hidden right away, and the
// real delete only runs once the undo window passes. Nothing touches the
// database until then, so undo is just "don't send it".

const UNDO_WINDOW_MS = 5000;

type Pending = {
  timer: ReturnType<typeof setTimeout>;
  toastId: string | number;
  commit: () => void;
};

const pending = new Map<string, Pending>();
const listeners = new Set<() => void>();
let hiddenSnapshot: ReadonlySet<string> = new Set();

function publish() {
  hiddenSnapshot = new Set(pending.keys());
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getHidden() {
  return hiddenSnapshot;
}

/** Ids currently hidden while their delete waits out the undo window. */
export function useHiddenByUndo(): ReadonlySet<string> {
  return useSyncExternalStore(subscribe, getHidden, getHidden);
}

export function deleteWithUndo({
  id,
  message,
  commit,
  errorLabel = "Could not delete",
}: {
  /** Key of the item to hide; must be unique across features. */
  id: string;
  message: string;
  /** Performs the real delete. */
  commit: () => Promise<unknown> | void;
  errorLabel?: string;
}) {
  if (pending.has(id)) return;

  const run = () => {
    const entry = pending.get(id);
    if (!entry) return;
    clearTimeout(entry.timer);
    toast.dismiss(entry.toastId);
    void Promise.resolve()
      .then(commit)
      .catch((err) => {
        toast.error(`${errorLabel}: ${getErrorMessage(err)}`);
      })
      .finally(() => {
        // Keep the row hidden until the server result has replaced it.
        pending.delete(id);
        publish();
      });
  };

  const undo = () => {
    const entry = pending.get(id);
    if (!entry) return;
    clearTimeout(entry.timer);
    pending.delete(id);
    publish();
  };

  const toastId = toast(message, {
    duration: UNDO_WINDOW_MS,
    action: { label: "Undo", onClick: undo },
  });
  pending.set(id, {
    timer: setTimeout(run, UNDO_WINDOW_MS),
    toastId,
    commit: run,
  });
  publish();
}

// Don't lose deletes the user meant to make if they close the tab mid-window.
if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => {
    for (const entry of [...pending.values()]) entry.commit();
  });
}
