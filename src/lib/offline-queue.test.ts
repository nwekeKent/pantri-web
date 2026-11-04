import { beforeEach, describe, expect, test, vi } from "vitest";

// Minimal browser storage so the modules run under node.
function installWindow() {
  const store = new Map<string, string>();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
      key: (i: number) => [...store.keys()][i] ?? null,
      get length() {
        return store.size;
      },
    },
    addEventListener: () => {},
  });
  return store;
}

async function load() {
  vi.resetModules();
  const store = installWindow();
  const cache = await import("./offline-cache");
  const queue = await import("./offline-queue");
  return { store, cache, queue };
}

describe("offline queue", () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });

  test("doesn't persist ops before a user identity is known", async () => {
    const { queue } = await load();
    expect(queue.enqueueOp({ kind: "add", listId: "L", name: "Milk" })).toBeNull();
    expect(queue.getQueuedOps()).toEqual([]);
  });

  test("persists ops per user", async () => {
    const { cache, queue, store } = await load();
    cache.setOfflineCacheIdentity("user1");
    queue.enqueueOp({ kind: "add", listId: "L", name: "Milk" });

    const raw = store.get("pantri:offline-queue:v1:user1");
    expect(JSON.parse(raw ?? "[]")).toHaveLength(1);
  });

  test("a newer toggle replaces an unsent older one, but not a sent one", async () => {
    const { cache, queue } = await load();
    cache.setOfflineCacheIdentity("user1");

    const first = queue.enqueueOp({ kind: "toggle", listId: "L", itemId: "i1", ticked: true })!;
    const second = queue.enqueueOp({ kind: "toggle", listId: "L", itemId: "i1", ticked: false })!;
    expect(queue.getQueuedOps().map((o) => o.id)).toEqual([second.id]);
    expect(first.id).not.toBe(second.id);

    queue.markOpSent(second.id);
    queue.enqueueOp({ kind: "toggle", listId: "L", itemId: "i1", ticked: true });
    expect(queue.getQueuedOps()).toHaveLength(2);
  });

  test("removeOp drops the op and notifies subscribers", async () => {
    const { cache, queue } = await load();
    cache.setOfflineCacheIdentity("user1");
    const listener = vi.fn();
    queue.subscribeQueuedOps(listener);

    const op = queue.enqueueOp({ kind: "delete", listId: "L", itemId: "i1" })!;
    queue.removeOp(op.id);

    expect(queue.getQueuedOps()).toEqual([]);
    expect(listener).toHaveBeenCalledTimes(2);
  });
});

describe("last synced time", () => {
  test("is only recorded when data arrives while online", async () => {
    const { cache } = await load();
    cache.setOfflineCacheIdentity("user1");

    cache.setOfflineCacheOnlineStatus(false);
    cache.setCachedQuery("convex-cache:v3:user1:q:{}", 1);
    expect(cache.getLastSyncedAt()).toBeNull();

    cache.setOfflineCacheOnlineStatus(true);
    cache.setCachedQuery("convex-cache:v3:user1:q:{}", 2);
    expect(cache.getLastSyncedAt()).toEqual(expect.any(Number));
  });
});
