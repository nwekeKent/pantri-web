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

// Set a pantry item's amount and keep its auto-restock row in sync:
// below threshold → ensure an unticked row exists; back at/above threshold →
// drop the pending row.
export async function applyStockChange(
  ctx: MutationCtx,
  item: Doc<"pantryItems">,
  newAmount: number,
  userId: Id<"users">,
) {
  await ctx.db.patch(item._id, { amount: newAmount });

  const restockList = await getActiveRestockList(ctx, item.householdId);
  if (!restockList) return;

  const existingRow = await ctx.db
    .query("listItems")
    .withIndex("by_pantryItem", (q) => q.eq("pantryItemId", item._id))
    .filter((q) => q.eq(q.field("listId"), restockList._id))
    .first();

  if (item.autoRestock && newAmount <= item.threshold) {
    if (!existingRow) {
      await ctx.db.insert("listItems", {
        listId: restockList._id,
        name: item.name,
        categoryId: item.categoryId,
        amount: item.threshold - newAmount + 1,
        unit: item.unit,
        ticked: false,
        tickedAt: undefined,
        origin: "auto",
        pantryItemId: item._id,
        recipeId: undefined,
        addedAt: Date.now(),
        addedBy: userId,
      });
    } else if (existingRow.ticked === true) {
      await ctx.db.patch(existingRow._id, {
        ticked: false,
        tickedAt: undefined,
      });
    }
  } else if (
    existingRow &&
    existingRow.ticked === false &&
    newAmount >= item.threshold
  ) {
    await ctx.db.delete(existingRow._id);
  }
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
