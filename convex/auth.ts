import { query, mutation } from "./_generated/server";
import type { QueryCtx } from "./_generated/server";
import { convexAuth, getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { ResendOTP } from "./ResendOTP";

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [ResendOTP],
});

const DEFAULT_CATEGORIES = [
  { name: "Produce", emoji: "🥬", color: "#7CB342" },
  { name: "Proteins", emoji: "🥩", color: "#C85432" },
  { name: "Dairy", emoji: "🥛", color: "#E8F4F8" },
  { name: "Grains", emoji: "🌾", color: "#D2B48C" },
  { name: "Snacks", emoji: "🍪", color: "#FFB74D" },
  { name: "Condiments", emoji: "🍶", color: "#8D6E63" },
  { name: "Beverages", emoji: "☕", color: "#42A5F5" },
  { name: "Toiletries", emoji: "🧼", color: "#90CAF9" },
  { name: "Personal Care", emoji: "🧴", color: "#CE93D8" },
];

const DEFAULT_UNITS = [
  "g",
  "kg",
  "mL",
  "L",
  "pcs",
  "tbsp",
  "tsp",
  "cups",
  "oz",
];

async function getCurrentUserInner(ctx: QueryCtx) {
  const userId = await getAuthUserId(ctx);
  if (!userId) return null;
  return await ctx.db.get(userId);
}

export const getOrCreateUser = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existingMembership = await ctx.db
      .query("householdMembers")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();
    if (existingMembership) return userId;

    const now = Date.now();
    const householdId = await ctx.db.insert("households", {
      name: "My household",
      ownerId: userId,
      createdAt: now,
    });

    await ctx.db.insert("householdMembers", {
      householdId,
      userId,
      role: "owner",
      joinedAt: now,
    });

    for (let i = 0; i < DEFAULT_CATEGORIES.length; i++) {
      const cat = DEFAULT_CATEGORIES[i];
      await ctx.db.insert("categories", {
        householdId,
        name: cat.name,
        emoji: cat.emoji,
        color: cat.color,
        isDefault: true,
        order: i,
      });
    }

    for (const unitName of DEFAULT_UNITS) {
      await ctx.db.insert("units", { householdId, name: unitName });
    }

    await ctx.db.insert("shoppingLists", {
      householdId,
      name: "Restock list",
      type: "restock",
      groupBy: "category",
      createdAt: now,
    });

    return userId;
  },
});

export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    return await getCurrentUserInner(ctx);
  },
});

export const updateProfile = mutation({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const name = args.name.trim();
    if (!name) throw new Error("Display name is required");

    await ctx.db.patch(userId, { name });
  },
});

export const getCurrentHousehold = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUserInner(ctx);
    if (!user) return null;
    const membership = await ctx.db
      .query("householdMembers")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .first();
    if (!membership) return null;
    return await ctx.db.get(membership.householdId);
  },
});

export const getCurrentMembership = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUserInner(ctx);
    if (!user) return null;
    return await ctx.db
      .query("householdMembers")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .first();
  },
});
