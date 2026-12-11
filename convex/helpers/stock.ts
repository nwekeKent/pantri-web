import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";

// Upper bound on pantry items read when matching by name. Households are
// small; this keeps reads bounded if one ever grows unexpectedly.
const PANTRY_MATCH_LIMIT = 2000;

export function normalizeName(name: string) {
  return name.trim().toLowerCase();
}

export function normalizeUnit(unit: string | null | undefined) {
  const trimmed = unit?.trim().toLowerCase();
  return trimmed ? trimmed : null;
}

export function unitsMatch(
  a: string | null | undefined,
  b: string | null | undefined,
) {
  return normalizeUnit(a) === normalizeUnit(b);
}

export async function getActiveRestockList(
  ctx: QueryCtx | MutationCtx,
  householdId: Id<"households">,
) {
  return await ctx.db
    .query("shoppingLists")
    .withIndex("by_household_type", (q) =>
      q.eq("householdId", householdId).eq("type", "restock"),
    )
    .filter((q) => q.eq(q.field("archivedAt"), undefined))
    .first();
}

// Index a household's pantry by normalized name so list items and recipe
// ingredients without a direct pantry link can be matched.
export async function getPantryByName(
  ctx: QueryCtx | MutationCtx,
  householdId: Id<"households">,
) {
  const items = await ctx.db
    .query("pantryItems")
    .withIndex("by_household", (q) => q.eq("householdId", householdId))
    .take(PANTRY_MATCH_LIMIT);
  const byName = new Map<string, Doc<"pantryItems">>();
  for (const item of items) {
    const key = normalizeName(item.name);
    if (!byName.has(key)) byName.set(key, item);
  }
  return byName;
}

// Restock-list rule — the single implementation, shared by every write that
// changes a pantry item (updateStock, editItem, completeShopping, sample data).
//
// The linked row is the item's row on the active restock list (any origin).
// An item needs restocking when `autoRestock && amount <= threshold`.
//   - needs, no row         → insert an unticked `origin: "auto"` row.
//   - needs, row ticked     → re-open it, but only when the amount changed
//                             (`reopenTicked`); edits to name/unit/threshold
//                             leave a row already bought this trip ticked.
//   - doesn't need, row unticked → delete it when stock recovered
//                             (`amount >= threshold`, any origin), or when
//                             auto-restock is off and the row is an auto row.
//   - ticked rows are never deleted.
// With `syncDetails` (edits), an auto row also takes the item's name and unit,
// and its amount is recalculated while the item still needs restocking.
// Manual rows keep whatever the user entered.
export async function syncRestockRow(
  ctx: MutationCtx,
  item: Doc<"pantryItems">,
  userId: Id<"users">,
  opts: { reopenTicked: boolean; syncDetails: boolean },
) {
  const restockList = await getActiveRestockList(ctx, item.householdId);
  if (!restockList) return;

  const row = await ctx.db
    .query("listItems")
    .withIndex("by_pantryItem", (q) => q.eq("pantryItemId", item._id))
    .filter((q) => q.eq(q.field("listId"), restockList._id))
    .first();

  const needs = item.autoRestock && item.amount <= item.threshold;
  const neededAmount = item.threshold - item.amount + 1;

  if (!row) {
    if (needs) {
      await ctx.db.insert("listItems", {
        listId: restockList._id,
        name: item.name,
        categoryId: item.categoryId,
        amount: neededAmount,
        unit: item.unit,
        ticked: false,
        tickedAt: undefined,
        origin: "auto",
        pantryItemId: item._id,
        recipeId: undefined,
        addedAt: Date.now(),
        addedBy: userId,
      });
    }
    return;
  }

  if (!needs && !row.ticked) {
    const recovered = item.amount >= item.threshold;
    const autoOff = !item.autoRestock && row.origin === "auto";
    if (recovered || autoOff) {
      await ctx.db.delete(row._id);
      return;
    }
  }

  const patch: Partial<Doc<"listItems">> = {};
  if (needs && row.ticked && opts.reopenTicked) {
    patch.ticked = false;
    patch.tickedAt = undefined;
  }
  if (opts.syncDetails && row.origin === "auto") {
    patch.name = item.name;
    patch.unit = item.unit;
    if (needs) patch.amount = neededAmount;
  }
  if (Object.keys(patch).length > 0) await ctx.db.patch(row._id, patch);
}

// Set a pantry item's amount and keep its restock row in sync. Always counts
// as a stock change, so a ticked row on a still-low item is re-opened.
export async function applyStockChange(
  ctx: MutationCtx,
  item: Doc<"pantryItems">,
  newAmount: number,
  userId: Id<"users">,
) {
  await ctx.db.patch(item._id, { amount: newAmount });
  await syncRestockRow(ctx, { ...item, amount: newAmount }, userId, {
    reopenTicked: true,
    syncDetails: false,
  });
}

export type PantryMatch =
  | { kind: "linked" | "name"; pantryItem: Doc<"pantryItems"> }
  | { kind: "unit_mismatch"; pantryItem: Doc<"pantryItems"> }
  | { kind: "none" };

// Find the pantry item a shopping-list row should restock.
export async function matchListItemToPantry(
  ctx: QueryCtx | MutationCtx,
  listItem: Doc<"listItems">,
  householdId: Id<"households">,
  pantryByName: Map<string, Doc<"pantryItems">>,
): Promise<PantryMatch> {
  if (listItem.pantryItemId) {
    const linked = await ctx.db.get(listItem.pantryItemId);
    if (linked && linked.householdId === householdId) {
      return unitsMatch(linked.unit, listItem.unit)
        ? { kind: "linked", pantryItem: linked }
        : { kind: "unit_mismatch", pantryItem: linked };
    }
  }
  const byName = pantryByName.get(normalizeName(listItem.name));
  if (!byName) return { kind: "none" };
  return unitsMatch(byName.unit, listItem.unit)
    ? { kind: "name", pantryItem: byName }
    : { kind: "unit_mismatch", pantryItem: byName };
}

// Amount a bought list row adds to the pantry. Rows with no amount count as 1.
export function boughtAmount(listItem: Doc<"listItems">) {
  return listItem.amount !== undefined && listItem.amount > 0
    ? listItem.amount
    : 1;
}
