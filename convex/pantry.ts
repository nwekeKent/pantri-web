import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import type { Auth } from "convex/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { getMember, requireRole } from "./helpers/requireRole";

async function getCurrentUserId(ctx: { auth: Auth }) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new Error("Not authenticated");
  return userId;
}

// ── Queries ──

export const getCategories = query({
  args: { householdId: v.id("households") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    await getMember(ctx, userId, args.householdId);
    return await ctx.db
      .query("categories")
      .withIndex("by_household_order", (q) =>
        q.eq("householdId", args.householdId),
      )
      .collect();
  },
});

export const getPantryItems = query({
  args: { householdId: v.id("households") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    await getMember(ctx, userId, args.householdId);
    return await ctx.db
      .query("pantryItems")
      .withIndex("by_household", (q) =>
        q.eq("householdId", args.householdId),
      )
      .collect();
  },
});

// ── Mutations ──

const pantryItemInput = v.object({
  name: v.string(),
  categoryId: v.id("categories"),
  amount: v.number(),
  unit: v.optional(v.string()),
  threshold: v.number(),
  autoRestock: v.boolean(),
  expiryDate: v.optional(v.string()),
});

export const addItems = mutation({
  args: {
    householdId: v.id("households"),
    items: v.array(pantryItemInput),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    await requireRole(ctx, userId, args.householdId, "write");

    const now = Date.now();

    // Find the household's restock list
    const restockList = await ctx.db
      .query("shoppingLists")
      .withIndex("by_household_type", (q) =>
        q.eq("householdId", args.householdId).eq("type", "restock"),
      )
      .filter((q) => q.eq(q.field("archivedAt"), undefined))
      .first();

    for (const item of args.items) {
      const expiryTimestamp = item.expiryDate
        ? new Date(item.expiryDate).getTime()
        : undefined;

      const pantryItemId = await ctx.db.insert("pantryItems", {
        householdId: args.householdId,
        name: item.name,
        categoryId: item.categoryId,
        amount: item.amount,
        unit: item.unit,
        threshold: item.threshold,
        autoRestock: item.autoRestock,
        expiryDate: expiryTimestamp,
        addedAt: now,
        addedBy: userId,
      });

      // Auto-add to restock list if low and autoRestock enabled
      if (
        restockList &&
        item.autoRestock &&
        item.amount <= item.threshold
      ) {
        await ctx.db.insert("listItems", {
          listId: restockList._id,
          name: item.name,
          categoryId: item.categoryId,
          amount: item.threshold - item.amount + 1,
          unit: item.unit,
          ticked: false,
          tickedAt: undefined,
          origin: "auto",
          pantryItemId,
          recipeId: undefined,
          addedAt: now,
          addedBy: userId,
        });
      }
    }
  },
});

export const editItem = mutation({
  args: {
    itemId: v.id("pantryItems"),
    updates: v.object({
      name: v.optional(v.string()),
      amount: v.optional(v.number()),
      unit: v.optional(v.nullable(v.string())),
      threshold: v.optional(v.number()),
      autoRestock: v.optional(v.boolean()),
      expiryDate: v.optional(v.nullable(v.string())),
    }),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existing = await ctx.db.get(args.itemId);
    if (!existing) throw new Error("Item not found");

    await requireRole(ctx, userId, existing.householdId, "write");

    const updates: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(args.updates)) {
      if (val === undefined || val === null) continue;
      if (key === "expiryDate") {
        updates[key] = val ? new Date(val as string).getTime() : null;
      } else {
        updates[key] = val;
      }
    }

    await ctx.db.patch(args.itemId, updates);
  },
});

export const updateStock = mutation({
  args: {
    itemId: v.id("pantryItems"),
    newAmount: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const item = await ctx.db.get(args.itemId);
    if (!item) throw new Error("Item not found");

    await requireRole(ctx, userId, item.householdId, "write");

    await ctx.db.patch(args.itemId, { amount: args.newAmount });

    // Sync restock list per schema-review.md § Restock list semantics
    const restockList = await ctx.db
      .query("shoppingLists")
      .withIndex("by_household_type", (q) =>
        q.eq("householdId", item.householdId).eq("type", "restock"),
      )
      .filter((q) => q.eq(q.field("archivedAt"), undefined))
      .first();

    if (!restockList) return;

    // Find existing auto-added row for this pantry item
    const existingRow = await ctx.db
      .query("listItems")
      .withIndex("by_pantryItem", (q) =>
        q.eq("pantryItemId", args.itemId),
      )
      .filter((q) =>
        q.eq(q.field("listId"), restockList._id),
      )
      .first();

    if (item.autoRestock && args.newAmount <= item.threshold) {
      if (!existingRow) {
        // Newly low — auto-add to restock list
        await ctx.db.insert("listItems", {
          listId: restockList._id,
          name: item.name,
          categoryId: item.categoryId,
          amount: item.threshold - args.newAmount + 1,
          unit: item.unit,
          ticked: false,
          tickedAt: undefined,
          origin: "auto",
          pantryItemId: args.itemId,
          recipeId: undefined,
          addedAt: Date.now(),
          addedBy: userId,
        });
      } else if (existingRow.ticked === true) {
        // Re-low after tick — untick and bump to top (no duplicate)
        await ctx.db.patch(existingRow._id, {
          ticked: false,
          tickedAt: undefined,
        });
      }
      // If existingRow exists and is unticked — already on the list, no-op
    } else if (
      existingRow &&
      existingRow.ticked === false &&
      args.newAmount >= item.threshold
    ) {
      // Recovered — remove the auto-added row
      await ctx.db.delete(existingRow._id);
    }
  },
});

export const deleteItem = mutation({
  args: { itemId: v.id("pantryItems") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const item = await ctx.db.get(args.itemId);
    if (!item) throw new Error("Item not found");

    await requireRole(ctx, userId, item.householdId, "write");

    // Also remove any linked auto-added list items
    const linkedItems = await ctx.db
      .query("listItems")
      .withIndex("by_pantryItem", (q) =>
        q.eq("pantryItemId", args.itemId),
      )
      .collect();

    for (const li of linkedItems) {
      await ctx.db.delete(li._id);
    }

    await ctx.db.delete(args.itemId);
  },
});

// ── Custom Units ──

export const getCustomUnits = query({
  args: { householdId: v.id("households") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    await getMember(ctx, userId, args.householdId);
    const units = await ctx.db
      .query("customUnits")
      .withIndex("by_household", (q) =>
        q.eq("householdId", args.householdId),
      )
      .collect();
    return units.map((u) => u.name);
  },
});

export const addCustomUnit = mutation({
  args: {
    householdId: v.id("households"),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    await requireRole(ctx, userId, args.householdId, "write");
    const existing = await ctx.db
      .query("customUnits")
      .withIndex("by_household", (q) =>
        q.eq("householdId", args.householdId),
      )
      .filter((q) => q.eq(q.field("name"), args.name))
      .first();
    if (!existing) {
      await ctx.db.insert("customUnits", {
        householdId: args.householdId,
        name: args.name,
      });
    }
  },
});
