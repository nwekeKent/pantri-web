import { getOfflineCacheIdentity } from "./offline-cache";

// Persisted queue of low-risk shopping-list writes (tick, add, remove) so they
// survive offline reloads. While the page stays open, the Convex client holds
// in-flight mutations itself; this queue covers what the UI shows meanwhile
// and what must be re-sent after a reload.

const QUEUE_PREFIX = "pantri:offline-queue:v1:";

export type QueuedListOp =
  | {
      id: string;
      kind: "toggle";
      listId: string;
      itemId: string;
      ticked: boolean;
      createdAt: number;
    }
  | {
      id: string;
      kind: "add";
      listId: string;
      name: string;
      createdAt: number;
    }
  | {
      id: string;
      kind: "delete";
      listId: string;
      itemId: string;
      createdAt: number;
    };

type NewOp = QueuedListOp extends infer T
  ? T extends QueuedListOp
    ? Omit<T, "id" | "createdAt">
    : never
  : never;

const EMPTY: QueuedListOp[] = [];
const listeners = new Set<() => void>();
let snapshotKey: string | null = null;
let snapshot: QueuedListOp[] = EMPTY;
// Op ids already handed to the Convex client in this page session. Anything
// queued but not in here (e.g. after a reload) still needs to be sent.
const sentThisSession = new Set<string>();

function storageKey() {
  const identity = getOfflineCacheIdentity();
  return identity ? `${QUEUE_PREFIX}${identity}` : null;
}

function read(key: string): QueuedListOp[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as QueuedListOp[]) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function write(key: string, ops: QueuedListOp[]) {
  snapshotKey = key;
  snapshot = ops.length ? ops : EMPTY;
  try {
    if (ops.length) window.localStorage.setItem(key, JSON.stringify(ops));
    else window.localStorage.removeItem(key);
  } catch {
    // Storage unavailable: the in-memory snapshot still drives this session.
  }
  for (const listener of listeners) listener();
}

export function getQueuedOps(): QueuedListOp[] {
  const key = storageKey();
  if (!key) return EMPTY;
  if (snapshotKey !== key) {
    snapshotKey = key;
    snapshot = typeof window === "undefined" ? EMPTY : read(key);
  }
  return snapshot;
}

export function subscribeQueuedOps(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export type NewListOp = NewOp;

export function createOp(op: NewOp): QueuedListOp {
  return { ...op, id: newId(), createdAt: Date.now() } as QueuedListOp;
}

/**
 * Persist an op. Returns null when there is no cache identity to scope it
 * (e.g. right after sign-in, before the user record loads).
 */
export function enqueueOp(op: NewOp): QueuedListOp | null {
  const key = storageKey();
  if (!key) return null;
  const full = createOp(op);
  let ops = getQueuedOps();
  // A newer tick/untick of the same row supersedes an unsent older one.
  if (full.kind === "toggle") {
    ops = ops.filter(
      (o) =>
        !(
          o.kind === "toggle" &&
          o.itemId === full.itemId &&
          !sentThisSession.has(o.id)
        ),
    );
  }
  write(key, [...ops, full]);
  return full;
}

export function removeOp(id: string) {
  sentThisSession.delete(id);
  const key = storageKey();
  if (!key) return;
  const ops = getQueuedOps();
  if (!ops.some((o) => o.id === id)) return;
  write(
    key,
    ops.filter((o) => o.id !== id),
  );
}

export function markOpSent(id: string) {
  sentThisSession.add(id);
}

export function isOpSent(id: string) {
  return sentThisSession.has(id);
}

/** Temp id used to render a queued "add" before the server assigns one. */
export function pendingItemId(opId: string) {
  return `pending:${opId}`;
}
