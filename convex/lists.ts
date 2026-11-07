import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import type { Auth } from "convex/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { getMember, requireRole } from "./helpers/requireRole";
import {
  applyStockChange,
  boughtAmount,
  getPantryByName,
  matchListItemToPantry,
} from "./helpers/stock";

async function getCurrentUserId(ctx: { auth: Auth }) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new Error("Not authenticated");
  return userId;
}

async function requireCategoryInHousehold(
  ctx: MutationCtx,
  categoryId: Id<"categories"> | undefined,
  householdId: Id<"households">,
) {
  if (!categoryId) return;
  const category = await ctx.db.get(categoryId);
  if (!category || category.householdId !== householdId) {
    throw new Error("Category not found");
  }
}

async function requireWritableList(
  ctx: MutationCtx,
  userId: Id<"users">,
  listId: Id<"shoppingLists">,
) {
  const list = await ctx.db.get(listId);
  if (!list) throw new Error("List not found");
  await requireRole(ctx, userId, list.householdId, "write");
  if (list.archivedAt) throw new Error("Archived lists are read-only");
  return list;
}

function requireNonEmpty(value: string, label: string) {
  const trimmed = value.trim();
  if (!trimmed) throw new Error(`${label} is required`);
  return trimmed;
}

function requireNonNegativeFinite(value: number, label: string) {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${label} must be 0 or more`);
  }
}

function displayName(user: Doc<"users"> | null) {
  if (!user) return undefined;
  const name = user.name?.trim();
  if (name) return name;
  return user.email?.split("@")[0];
}

// ── Queries ──

export const getLists = query({
  args: { householdId: v.id("households") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    await getMember(ctx, userId, args.householdId);
    const all = await ctx.db
      .query("shoppingLists")
      .withIndex("by_household", (q) =>
        q.eq("householdId", args.householdId),
      )
      .collect();

    // Sort: restock first, then custom (active first, then archived)
    return all.sort((a, b) => {
      if (a.type !== b.type) return a.type === "restock" ? -1 : 1;
      if (a.archivedAt && !b.archivedAt) return 1;
      if (!a.archivedAt && b.archivedAt) return -1;
      return b.createdAt - a.createdAt;
    });
  },
});

export const getListDetail = query({
  args: { listId: v.id("shoppingLists") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const list = await ctx.db.get(args.listId);
    if (!list) return null;
    await getMember(ctx, userId, list.householdId);
    return list;
  },
});

export const getListItems = query({
  args: { listId: v.id("shoppingLists") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const list = await ctx.db.get(args.listId);
    if (!list) return [];
    await getMember(ctx, userId, list.householdId);
    const items = await ctx.db
      .query("listItems")
      .withIndex("by_list", (q) => q.eq("listId", args.listId))
      .collect();

    // Resolve who added each row so shared households can see it.
    const names = new Map<Id<"users">, string | undefined>();
    for (const item of items) {
      if (!item.addedBy || names.has(item.addedBy)) continue;
      const user = await ctx.db.get(item.addedBy);
      names.set(item.addedBy, displayName(user));
    }
    return items.map((item) => ({
      ...item,
      addedByName: item.addedBy ? names.get(item.addedBy) : undefined,
    }));
  },
});

export const getAllListItems = query({
  args: { householdId: v.id("households") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    await getMember(ctx, userId, args.householdId);

    const lists = await ctx.db
      .query("shoppingLists")
      .withIndex("by_household", (q) =>
        q.eq("householdId", args.householdId),
      )
      .collect();
    const items = [];

    for (const list of lists) {
      const listItems = await ctx.db
        .query("listItems")
        .withIndex("by_list", (q) => q.eq("listId", list._id))
        .collect();
      items.push(...listItems);
    }

    return items;
  },
});

// Preview for the "Done shopping" sheet: what each ticked row would add to
// the pantry if the shopping trip were completed now.
export const getShoppingCompletionPreview = query({
  args: { listId: v.id("shoppingLists") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const list = await ctx.db.get(args.listId);
    if (!list) return [];
    await getMember(ctx, userId, list.householdId);

    const ticked = await ctx.db
      .query("listItems")
      .withIndex("by_list", (q) => q.eq("listId", args.listId))
      .filter((q) => q.eq(q.field("ticked"), true))
      .collect();
    if (ticked.length === 0) return [];

    const pantryByName = await getPantryByName(ctx, list.householdId);
    const preview = [];
    for (const item of ticked) {
      const match = await matchListItemToPantry(
        ctx,
        item,
        list.householdId,
        pantryByName,
      );
      preview.push({
        itemId: item._id,
        name: item.name,
        amount: boughtAmount(item),
        unit: item.unit,
        match: match.kind,
        pantryItemId: match.kind === "none" ? undefined : match.pantryItem._id,
        pantryItemName:
          match.kind === "none" ? undefined : match.pantryItem.name,
        pantryUnit: match.kind === "none" ? undefined : match.pantryItem.unit,
        currentAmount:
          match.kind === "none" ? undefined : match.pantryItem.amount,
      });
    }
    return preview;
  },
});

// ── Mutations ──

export const createList = mutation({
  args: {
    householdId: v.id("households"),
    name: v.string(),
    groupBy: v.union(v.literal("category"), v.literal("aisle")),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    await requireRole(ctx, userId, args.householdId, "write");
    const name = requireNonEmpty(args.name, "List name");
    await ctx.db.insert("shoppingLists", {
      householdId: args.householdId,
      name,
      type: "custom",
      groupBy: args.groupBy,
      createdAt: Date.now(),
    });
  },
});

export const renameList = mutation({
  args: { listId: v.id("shoppingLists"), name: v.string() },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const list = await ctx.db.get(args.listId);
    if (!list) throw new Error("List not found");
    await requireWritableList(ctx, userId, args.listId);
    await ctx.db.patch(args.listId, { name: requireNonEmpty(args.name, "List name") });
  },
});

export const changeGroupBy = mutation({
  args: {
    listId: v.id("shoppingLists"),
    groupBy: v.union(v.literal("category"), v.literal("aisle")),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const list = await ctx.db.get(args.listId);
    if (!list) throw new Error("List not found");
    await requireWritableList(ctx, userId, args.listId);
    await ctx.db.patch(args.listId, { groupBy: args.groupBy });
  },
});

export const archiveList = mutation({
  args: { listId: v.id("shoppingLists") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const list = await ctx.db.get(args.listId);
    if (!list) throw new Error("List not found");
    if (list.type === "restock") throw new Error("Cannot archive the restock list");
    await requireWritableList(ctx, userId, args.listId);
    await ctx.db.patch(args.listId, { archivedAt: Date.now() });
  },
});

export const unarchiveList = mutation({
  args: { listId: v.id("shoppingLists") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const list = await ctx.db.get(args.listId);
    if (!list) throw new Error("List not found");
    if (list.type === "restock") throw new Error("Cannot unarchive the restock list");
    await requireRole(ctx, userId, list.householdId, "write");
    await ctx.db.patch(args.listId, { archivedAt: undefined });
  },
});

export const deleteList = mutation({
  args: { listId: v.id("shoppingLists") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const list = await ctx.db.get(args.listId);
    if (!list) throw new Error("List not found");
    if (list.type === "restock") throw new Error("Cannot delete the restock list");
    await requireRole(ctx, userId, list.householdId, "write");
    const items = await ctx.db
      .query("listItems")
      .withIndex("by_list", (q) => q.eq("listId", args.listId))
      .collect();
    for (const item of items) {
      await ctx.db.delete(item._id);
    }
    await ctx.db.delete(args.listId);
  },
});

export const addListItem = mutation({
  args: {
    listId: v.id("shoppingLists"),
    name: v.string(),
    categoryId: v.optional(v.id("categories")),
    amount: v.optional(v.number()),
    unit: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const list = await ctx.db.get(args.listId);
    if (!list) throw new Error("List not found");
    await requireWritableList(ctx, userId, args.listId);
    await requireCategoryInHousehold(ctx, args.categoryId, list.householdId);
    const name = requireNonEmpty(args.name, "List item name");
    if (args.amount !== undefined) requireNonNegativeFinite(args.amount, "Amount");
    await ctx.db.insert("listItems", {
      listId: args.listId,
      name,
      categoryId: args.categoryId,
      amount: args.amount,
      unit: args.unit,
      ticked: false,
      tickedAt: undefined,
      origin: "manual",
      pantryItemId: undefined,
      recipeId: undefined,
      addedAt: Date.now(),
      addedBy: userId,
    });
  },
});

export const toggleListItem = mutation({
  args: {
    itemId: v.id("listItems"),
    ticked: v.boolean(),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const item = await ctx.db.get(args.itemId);
    if (!item) return null;
    const list = await ctx.db.get(item.listId);
    if (!list) throw new Error("List not found");
    await requireRole(ctx, userId, list.householdId, "tick");
    if (list.archivedAt) throw new Error("Archived lists are read-only");
    await ctx.db.patch(args.itemId, {
      ticked: args.ticked,
      tickedAt: args.ticked ? Date.now() : undefined,
    });
    return null;
  },
});

export const clearTickedItems = mutation({
  args: { listId: v.id("shoppingLists") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const list = await ctx.db.get(args.listId);
    if (!list) throw new Error("List not found");
    await requireWritableList(ctx, userId, args.listId);
    const ticked = await ctx.db
      .query("listItems")
      .withIndex("by_list", (q) => q.eq("listId", args.listId))
      .filter((q) => q.eq(q.field("ticked"), true))
      .collect();
    for (const item of ticked) {
      await ctx.db.delete(item._id);
    }
  },
});

// Finish a shopping trip: add bought amounts for the selected ticked rows to
// their matching pantry items, then clear every ticked row from the list.
export const completeShopping = mutation({
  args: {
    listId: v.id("shoppingLists"),
    restockItemIds: v.array(v.id("listItems")),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const list = await requireWritableList(ctx, userId, args.listId);

    const ticked = await ctx.db
      .query("listItems")
      .withIndex("by_list", (q) => q.eq("listId", args.listId))
      .filter((q) => q.eq(q.field("ticked"), true))
      .collect();

    const selected = new Set<string>(args.restockItemIds);
    const pantryByName = await getPantryByName(ctx, list.householdId);
    const additions = new Map<
      Id<"pantryItems">,
      { pantryItem: Doc<"pantryItems">; amount: number }
    >();

    for (const item of ticked) {
      if (!selected.has(item._id)) continue;
      const match = await matchListItemToPantry(
        ctx,
        item,
        list.householdId,
        pantryByName,
      );
      if (match.kind !== "linked" && match.kind !== "name") continue;
      const entry = additions.get(match.pantryItem._id) ?? {
        pantryItem: match.pantryItem,
        amount: 0,
      };
      entry.amount += boughtAmount(item);
      additions.set(match.pantryItem._id, entry);
    }

    // Clear ticked rows first so restock-row syncing below sees the list as
    // it will be after the trip.
    for (const item of ticked) {
      await ctx.db.delete(item._id);
    }

    for (const { pantryItem, amount } of additions.values()) {
      await applyStockChange(
        ctx,
        pantryItem,
        pantryItem.amount + amount,
        userId,
      );
    }

    return { cleared: ticked.length, restocked: additions.size };
  },
});

export const editListItem = mutation({
  args: {
    itemId: v.id("listItems"),
    updates: v.object({
      name: v.optional(v.string()),
      // null clears the field.
      amount: v.optional(v.union(v.number(), v.null())),
      unit: v.optional(v.union(v.string(), v.null())),
      categoryId: v.optional(v.union(v.id("categories"), v.null())),
    }),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const item = await ctx.db.get(args.itemId);
    if (!item) throw new Error("Item not found");
    const list = await requireWritableList(ctx, userId, item.listId);
    const { updates } = args;

    const patch: Partial<Doc<"listItems">> = {};
    if (updates.name !== undefined) {
      patch.name = requireNonEmpty(updates.name, "List item name");
    }
    if (updates.amount !== undefined) {
      if (updates.amount !== null) {
        requireNonNegativeFinite(updates.amount, "Amount");
      }
      patch.amount = updates.amount ?? undefined;
    }
    if (updates.unit !== undefined) {
      patch.unit = updates.unit?.trim() || undefined;
    }
    if (updates.categoryId !== undefined) {
      await requireCategoryInHousehold(
        ctx,
        updates.categoryId ?? undefined,
        list.householdId,
      );
      patch.categoryId = updates.categoryId ?? undefined;
    }
    await ctx.db.patch(args.itemId, patch);
    return null;
  },
});

export const deleteListItem = mutation({
  args: { itemId: v.id("listItems") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const item = await ctx.db.get(args.itemId);
    if (!item) throw new Error("Item not found");
    const list = await ctx.db.get(item.listId);
    if (!list) throw new Error("List not found");
    await requireWritableList(ctx, userId, list._id);
    await ctx.db.delete(args.itemId);
  },
});
