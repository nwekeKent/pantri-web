import { query, mutation } from "./_generated/server";
import type { QueryCtx } from "./_generated/server";
import { convexAuth, getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { ResendOTP } from "./ResendOTP";
import { createDefaultHousehold } from "./helpers/householdBootstrap";
import { maybeAddSampleData } from "./helpers/sampleData";

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [ResendOTP],
});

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
      .unique();
    if (existingMembership) return userId;

    const householdId = await createDefaultHousehold(ctx, userId);
    await maybeAddSampleData(ctx, householdId, userId);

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
