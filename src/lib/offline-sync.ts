import { convex } from "../convex";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { getErrorMessage } from "@/lib/utils";
import { markOpSent, removeOp, type QueuedListOp } from "./offline-queue";

// Errors meaning the target is already gone: the op's intent is satisfied (or
// moot), so drop it quietly rather than reporting a failure.
const GONE = /not found/i;

/**
 * Hand a queued op to the Convex client and drop it from the queue once the
 * server has applied it. While offline the Convex client buffers the call and
 * sends it on reconnect, so this promise simply stays pending until then.
 * Resolves to an error message if the server rejected the op.
 */
export async function sendQueuedOp(op: QueuedListOp): Promise<string | null> {
  markOpSent(op.id);
  try {
    switch (op.kind) {
      case "toggle":
        await convex.mutation(api.lists.toggleListItem, {
          itemId: op.itemId as Id<"listItems">,
          ticked: op.ticked,
        });
        break;
      case "add":
        await convex.mutation(api.lists.addListItem, {
          listId: op.listId as Id<"shoppingLists">,
          name: op.name,
        });
        break;
      case "delete":
        await convex.mutation(api.lists.deleteListItem, {
          itemId: op.itemId as Id<"listItems">,
        });
        break;
    }
    return null;
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err);
    return GONE.test(raw) ? null : getErrorMessage(err);
  } finally {
    removeOp(op.id);
  }
}
