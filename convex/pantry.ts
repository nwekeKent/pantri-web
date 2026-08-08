import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import type { Auth } from "convex/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { DEFAULT_UNITS } from "./helpers/householdBootstrap";
import { getMember, requireRole } from "./helpers/requireRole";

async function getCurrentUserId(ctx: { auth: Auth }) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new Error("Not authenticated");
  return userId;
}

async function requireCategoryInHousehold(
  ctx: MutationCtx,
  categoryId: Id<"categories">,
  householdId: Id<"households">,
) {
  const category = await ctx.db.get(categoryId);
  if (!category || category.householdId !== householdId) {
    throw new Error("Category not found");
  }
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
      .withIndex("by_household", (q) => q.eq("householdId", args.householdId))
      .collect();
  },
});

export const getCategorySummaries = query({
  args: { householdId: v.id("households") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    await getMember(ctx, userId, args.householdId);

    const [categories, householdItems] = await Promise.all([
      ctx.db
        .query("categories")
        .withIndex("by_household_order", (q) =>
          q.eq("householdId", args.householdId),
        )
        .collect(),
      ctx.db
        .query("pantryItems")
        .withIndex("by_household", (q) =>
          q.eq("householdId", args.householdId),
        )
        .collect(),
    ]);
    const itemsByCategory = new Map<Id<"categories">, typeof householdItems>();
    for (const item of householdItems) {
      const items = itemsByCategory.get(item.categoryId) ?? [];
      items.push(item);
      itemsByCategory.set(item.categoryId, items);
    }

    const summaries = [];
    let totalItems = 0;
    let runningLow = 0;
    let outOfStock = 0;

    for (const category of categories) {
      const items = itemsByCategory.get(category._id) ?? [];

      let catLowCount = 0;
      let catEmptyCount = 0;
      let catTotalAmount = 0;
      let catTotalThreshold = 0;

      for (const item of items) {
        totalItems++;
        catTotalAmount += item.amount;
        catTotalThreshold += item.threshold;

        if (item.amount === 0) {
          outOfStock++;
          catEmptyCount++;
        } else if (item.amount <= item.threshold) {
          runningLow++;
          catLowCount++;
        }
      }

      let status: "good" | "low" | "empty";
      let statusLabel: string;

      if (catEmptyCount > 0) {
        status = "empty";
        statusLabel = `${catEmptyCount} empty`;
      } else if (catLowCount > 0) {
        status = "low";
        statusLabel = `${catLowCount} low`;
      } else {
        status = "good";
        statusLabel = "All good";
      }

      summaries.push({
        category,
        items: items.slice(0, 3),
        remainingCount: Math.max(0, items.length - 3),
        totalItems: items.length,
        status,
        statusLabel,
        totalAmount: catTotalAmount,
        totalThreshold: catTotalThreshold,
      });
    }

    const sorted = summaries.toSorted((a, b) => {
      if (a.totalItems === 0 && b.totalItems > 0) return 1;
      if (a.totalItems > 0 && b.totalItems === 0) return -1;
      return a.category.order - b.category.order;
    });

    return {
      categories: sorted,
      stats: { totalItems, runningLow, outOfStock },
    };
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
});

function requireNonNegativeFinite(value: number, label: string) {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${label} must be 0 or more`);
  }
}

function requireNonEmpty(value: string, label: string) {
  const trimmed = value.trim();
  if (!trimmed) throw new Error(`${label} is required`);
  return trimmed;
}

export const addItems = mutation({
  args: { householdId: v.id("households"), items: v.array(pantryItemInput) },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    await requireRole(ctx, userId, args.householdId, "write");
    const now = Date.now();

    const restockList = await ctx.db
      .query("shoppingLists")
      .withIndex("by_household_type", (q) =>
        q.eq("householdId", args.householdId).eq("type", "restock"),
      )
      .filter((q) => q.eq(q.field("archivedAt"), undefined))
      .first();

    for (const item of args.items) {
      await requireCategoryInHousehold(ctx, item.categoryId, args.householdId);
      const name = requireNonEmpty(item.name, "Item name");
      requireNonNegativeFinite(item.amount, "Amount");
      requireNonNegativeFinite(item.threshold, "Threshold");

      const pantryItemId = await ctx.db.insert("pantryItems", {
        householdId: args.householdId,
        name,
        categoryId: item.categoryId,
        amount: item.amount,
        unit: item.unit,
        threshold: item.threshold,
        autoRestock: item.autoRestock,
        addedAt: now,
        addedBy: userId,
      });

      if (restockList && item.autoRestock && item.amount <= item.threshold) {
        await ctx.db.insert("listItems", {
          listId: restockList._id,
         name,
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
    }),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const existing = await ctx.db.get(args.itemId);
    if (!existing) throw new Error("Item not found");
    await requireRole(ctx, userId, existing.householdId, "write");

    if (args.updates.name !== undefined) {
      args.updates.name = requireNonEmpty(args.updates.name, "Item name");
    }
    if (args.updates.amount !== undefined) {
      requireNonNegativeFinite(args.updates.amount, "Amount");
    }
    if (args.updates.threshold !== undefined) {
      requireNonNegativeFinite(args.updates.threshold, "Threshold");
    }

    const updates: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(args.updates)) {
      if (val === undefined) continue;
      updates[key] = val;
    }
    await ctx.db.patch(args.itemId, updates);

    const nextAmount = args.updates.amount ?? existing.amount;
    const nextThreshold = args.updates.threshold ?? existing.threshold;
    const nextAutoRestock = args.updates.autoRestock ?? existing.autoRestock;
    const nextName = args.updates.name ?? existing.name;
    const nextUnit =
      args.updates.unit === undefined ? existing.unit : args.updates.unit;
    const restockList = await ctx.db
      .query("shoppingLists")
      .withIndex("by_household_type", (q) =>
        q.eq("householdId", existing.householdId).eq("type", "restock"),
      )
      .filter((q) => q.eq(q.field("archivedAt"), undefined))
      .first();

    if (!restockList) return;

    const autoRow = await ctx.db
      .query("listItems")
      .withIndex("by_pantryItem", (q) => q.eq("pantryItemId", args.itemId))
      .filter((q) =>
        q.and(
          q.eq(q.field("listId"), restockList._id),
          q.eq(q.field("origin"), "auto"),
        ),
      )
      .first();
    const shouldRestock = nextAutoRestock && nextAmount <= nextThreshold;

    if (shouldRestock) {
      const amount = nextThreshold - nextAmount + 1;
      if (autoRow) {
        await ctx.db.patch(autoRow._id, {
          name: nextName,
          amount,
          unit: nextUnit ?? undefined,
        });
      } else {
        await ctx.db.insert("listItems", {
          listId: restockList._id,
          name: nextName,
          categoryId: existing.categoryId,
          amount,
          unit: nextUnit ?? undefined,
          ticked: false,
          tickedAt: undefined,
          origin: "auto",
          pantryItemId: args.itemId,
          recipeId: undefined,
          addedAt: Date.now(),
          addedBy: userId,
        });
      }
    } else if (autoRow) {
      await ctx.db.delete(autoRow._id);
    }
  },
});

export const updateStock = mutation({
  args: { itemId: v.id("pantryItems"), newAmount: v.number() },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const item = await ctx.db.get(args.itemId);
    if (!item) throw new Error("Item not found");
    await requireRole(ctx, userId, item.householdId, "write");
    requireNonNegativeFinite(args.newAmount, "Amount");
    await ctx.db.patch(args.itemId, { amount: args.newAmount });

    const restockList = await ctx.db
      .query("shoppingLists")
      .withIndex("by_household_type", (q) =>
        q.eq("householdId", item.householdId).eq("type", "restock"),
      )
      .filter((q) => q.eq(q.field("archivedAt"), undefined))
      .first();
    if (!restockList) return;

    const existingRow = await ctx.db
      .query("listItems")
      .withIndex("by_pantryItem", (q) => q.eq("pantryItemId", args.itemId))
      .filter((q) => q.eq(q.field("listId"), restockList._id))
      .first();

    if (item.autoRestock && args.newAmount <= item.threshold) {
      if (!existingRow) {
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
        await ctx.db.patch(existingRow._id, {
          ticked: false,
          tickedAt: undefined,
        });
      }
    } else if (
      existingRow &&
      existingRow.ticked === false &&
      args.newAmount >= item.threshold
    ) {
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

    const linkedItems = await ctx.db
      .query("listItems")
      .withIndex("by_pantryItem", (q) => q.eq("pantryItemId", args.itemId))
      .collect();
    for (const li of linkedItems) await ctx.db.delete(li._id);
    await ctx.db.delete(args.itemId);
  },
});

export const addToRestockList = mutation({
  args: { itemId: v.id("pantryItems") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const item = await ctx.db.get(args.itemId);
    if (!item) throw new Error("Item not found");
    await requireRole(ctx, userId, item.householdId, "write");

    const restockList = await ctx.db
      .query("shoppingLists")
      .withIndex("by_household_type", (q) =>
        q.eq("householdId", item.householdId).eq("type", "restock"),
      )
      .filter((q) => q.eq(q.field("archivedAt"), undefined))
      .first();

    if (!restockList) throw new Error("No restock list found");

    const existing = await ctx.db
      .query("listItems")
      .withIndex("by_pantryItem", (q) => q.eq("pantryItemId", args.itemId))
      .filter((q) => q.eq(q.field("listId"), restockList._id))
      .first();

    if (existing) throw new Error("Already on restock list");

    await ctx.db.insert("listItems", {
      listId: restockList._id,
      name: item.name,
      categoryId: item.categoryId,
      amount: Math.max(1, item.threshold - item.amount + 1),
      unit: item.unit,
      ticked: false,
      tickedAt: undefined,
      origin: "manual",
      pantryItemId: args.itemId,
      recipeId: undefined,
      addedAt: Date.now(),
      addedBy: userId,
    });
  },
});

export const addToList = mutation({
  args: { itemId: v.id("pantryItems"), listId: v.id("shoppingLists") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const item = await ctx.db.get(args.itemId);
    if (!item) throw new Error("Item not found");

    const list = await ctx.db.get(args.listId);
    if (!list || list.householdId !== item.householdId || list.archivedAt) {
      throw new Error("List not found");
    }

    await requireRole(ctx, userId, item.householdId, "write");

    const existing = await ctx.db
      .query("listItems")
      .withIndex("by_pantryItem", (q) => q.eq("pantryItemId", args.itemId))
      .filter((q) => q.eq(q.field("listId"), args.listId))
      .first();

    if (existing) throw new Error("Already on this list");

    await ctx.db.insert("listItems", {
      listId: args.listId,
      name: item.name,
      categoryId: item.categoryId,
      amount: Math.max(1, item.threshold - item.amount + 1),
      unit: item.unit,
      ticked: false,
      tickedAt: undefined,
      origin: "manual",
      pantryItemId: args.itemId,
      recipeId: undefined,
      addedAt: Date.now(),
      addedBy: userId,
    });
  },
});

// ── Units ──

export const getUnits = query({
  args: { householdId: v.id("households") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    await getMember(ctx, userId, args.householdId);
    const dbUnits = await ctx.db
      .query("units")
      .withIndex("by_household", (q) => q.eq("householdId", args.householdId))
      .collect();
    const dbNames = new Set(dbUnits.map((u) => u.name));
    const merged = [
      ...DEFAULT_UNITS.filter((name) => !dbNames.has(name)).map((name) => ({
        name,
      })),
      ...dbUnits.map((u) => ({ name: u.name })),
    ];
    return merged.map((u) => u.name);
  },
});

export const addUnit = mutation({
  args: { householdId: v.id("households"), name: v.string() },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    await requireRole(ctx, userId, args.householdId, "write");
    const existing = await ctx.db
      .query("units")
      .withIndex("by_household", (q) => q.eq("householdId", args.householdId))
      .filter((q) => q.eq(q.field("name"), args.name))
      .first();
    if (!existing) {
      await ctx.db.insert("units", {
        householdId: args.householdId,
        name: args.name,
      });
    }
  },
});
