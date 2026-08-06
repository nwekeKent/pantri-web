import { getAuthUserId } from "@convex-dev/auth/server";
import type { Auth } from "convex/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { appError } from "./helpers/errors";
import { deletePristineDefaultHousehold } from "./helpers/householdBootstrap";
import { getMember, requireRole } from "./helpers/requireRole";

async function getCurrentUserId(ctx: { auth: Auth }) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw appError("NOT_AUTHENTICATED");
  return userId;
}

async function getHouseholdMembers(
  ctx: QueryCtx | MutationCtx,
  householdId: Id<"households">,
) {
  return await ctx.db
    .query("householdMembers")
    .withIndex("by_household", (q) => q.eq("householdId", householdId))
    .collect();
}

function roleRank(role: Doc<"householdMembers">["role"]) {
  switch (role) {
    case "owner":
      return 0;
    case "editor":
      return 1;
    case "viewer":
      return 2;
  }
}

function randomInviteCode() {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = new Uint8Array(10);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
}

export const getHouseholdProfile = query({
  args: { householdId: v.id("households") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    await getMember(ctx, userId, args.householdId);

    const household = await ctx.db.get(args.householdId);
    if (!household) return null;

    const [owner, members] = await Promise.all([
      ctx.db.get(household.ownerId),
      getHouseholdMembers(ctx, args.householdId),
    ]);

    return {
      _id: household._id,
      name: household.name,
      ownerId: household.ownerId,
      ownerName: owner?.name ?? null,
      ownerImage: owner?.image ?? null,
      createdAt: household.createdAt,
      memberCount: members.length,
    };
  },
});

export const getHouseholdMembersList = query({
  args: { householdId: v.id("households") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    await getMember(ctx, userId, args.householdId);

    const members = await getHouseholdMembers(ctx, args.householdId);
    const rows = [];

    for (const member of members) {
      const user = await ctx.db.get(member.userId);
      rows.push({
        _id: member._id,
        householdId: member.householdId,
        userId: member.userId,
        name: user?.name ?? null,
        image: user?.image ?? null,
        role: member.role,
        joinedAt: member.joinedAt,
      });
    }

    return rows.sort((a, b) => {
      const roleDelta = roleRank(a.role) - roleRank(b.role);
      if (roleDelta !== 0) return roleDelta;
      return a.joinedAt - b.joinedAt;
    });
  },
});

export const editHousehold = mutation({
  args: { householdId: v.id("households"), name: v.string() },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    await requireRole(ctx, userId, args.householdId, "admin");

    const name = args.name.trim();
    if (!name) throw new Error("Household name is required");

    await ctx.db.patch(args.householdId, { name });
  },
});

export const changeMemberRole = mutation({
  args: {
    householdId: v.id("households"),
    memberId: v.id("householdMembers"),
    role: v.union(v.literal("owner"), v.literal("editor"), v.literal("viewer")),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    await requireRole(ctx, userId, args.householdId, "admin");

    const target = await ctx.db.get(args.memberId);
    if (!target || target.householdId !== args.householdId) {
      throw new Error("Member not found");
    }

    const members = await getHouseholdMembers(ctx, args.householdId);
    const ownerCount = members.filter((member) => member.role === "owner").length;
    if (target.role === "owner" && args.role !== "owner" && ownerCount <= 1) {
      throw new Error("A household needs at least one owner");
    }

    await ctx.db.patch(args.memberId, { role: args.role });

    if (args.role === "owner") {
      const household = await ctx.db.get(args.householdId);
      if (household && household.ownerId !== target.userId) {
        await ctx.db.patch(args.householdId, { ownerId: target.userId });
      }
    } else {
      const household = await ctx.db.get(args.householdId);
      if (household?.ownerId === target.userId) {
        const replacement = members.find(
          (member) => member._id !== target._id && member.role === "owner",
        );
        if (!replacement) {
          throw new Error("A household needs at least one owner");
        }
        await ctx.db.patch(args.householdId, { ownerId: replacement.userId });
      }
    }
  },
});

export const removeMember = mutation({
  args: { householdId: v.id("households"), memberId: v.id("householdMembers") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    await requireRole(ctx, userId, args.householdId, "admin");

    const target = await ctx.db.get(args.memberId);
    if (!target || target.householdId !== args.householdId) {
      throw new Error("Member not found");
    }
    if (target.userId === userId) throw new Error("You cannot remove yourself");

    const members = await getHouseholdMembers(ctx, args.householdId);
    const ownerCount = members.filter((member) => member.role === "owner").length;
    if (target.role === "owner" && ownerCount <= 1) {
      throw new Error("A household needs at least one owner");
    }

    await ctx.db.delete(args.memberId);
    await ctx.scheduler.runAfter(
      0,
      internal.sessionManagement.invalidateUserSessions,
      { userId: target.userId },
    );

    const household = await ctx.db.get(args.householdId);
    if (household?.ownerId === target.userId) {
      const replacement = members.find(
        (member) => member._id !== target._id && member.role === "owner",
      );
      if (replacement) {
        await ctx.db.patch(args.householdId, { ownerId: replacement.userId });
      }
    }
  },
});

export const generateInvite = mutation({
  args: {
    householdId: v.id("households"),
    role: v.union(v.literal("editor"), v.literal("viewer")),
    expiryDays: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    await requireRole(ctx, userId, args.householdId, "admin");

    const expiryDays = Math.max(1, Math.min(30, Math.round(args.expiryDays)));
    let code: string | null = null;
    for (let i = 0; i < 20; i++) {
      const candidate = randomInviteCode();
      const existing = await ctx.db
        .query("invites")
        .withIndex("by_code", (q) => q.eq("code", candidate))
        .unique();
      if (!existing) {
        code = candidate;
        break;
      }
    }

    if (!code) throw new Error("Could not create a unique invite code");

    const now = Date.now();
    const expiresAt = now + expiryDays * 24 * 60 * 60 * 1000;
    await ctx.db.insert("invites", {
      householdId: args.householdId,
      code,
      role: args.role,
      createdBy: userId,
      createdAt: now,
      expiresAt,
      usedBy: undefined,
      usedAt: undefined,
    });

    return { code, expiresAt };
  },
});

export const validateInvite = query({
  args: { code: v.string() },
  handler: async (ctx, args) => {
    const code = args.code.trim().toUpperCase();
    if (!code) return { valid: false, reason: "not_found" as const };

    const invite = await ctx.db
      .query("invites")
      .withIndex("by_code", (q) => q.eq("code", code))
      .unique();

    if (!invite) return { valid: false, reason: "not_found" as const };
    if (invite.usedAt || invite.usedBy) {
      return { valid: false, reason: "used" as const };
    }
    if (invite.expiresAt <= Date.now()) {
      return { valid: false, reason: "expired" as const };
    }

    const household = await ctx.db.get(invite.householdId);
    if (!household || household.deletingAt) {
      return { valid: false, reason: "not_found" as const };
    }

    return {
      valid: true,
      householdName: household.name,
      role: invite.role,
      expiresAt: invite.expiresAt,
    };
  },
});

export const acceptInvite = mutation({
  args: { code: v.string() },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const code = args.code.trim().toUpperCase();
    if (!code) throw appError("INVITE_NOT_FOUND");

    const invite = await ctx.db
      .query("invites")
      .withIndex("by_code", (q) => q.eq("code", code))
      .unique();

    if (!invite) throw appError("INVITE_NOT_FOUND");

    const existingMembership = await ctx.db
      .query("householdMembers")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (invite.usedAt || invite.usedBy) {
      if (
        invite.usedBy === userId &&
        existingMembership?.householdId === invite.householdId
      ) {
        return { householdId: invite.householdId };
      }
      throw appError("INVITE_USED");
    }
    if (invite.expiresAt <= Date.now()) throw appError("INVITE_EXPIRED");

    const household = await ctx.db.get(invite.householdId);
    if (!household || household.deletingAt) {
      throw appError("HOUSEHOLD_NOT_FOUND");
    }

    if (existingMembership) {
      if (existingMembership.householdId === invite.householdId) {
        const usedAt = Date.now();
        await ctx.db.patch(invite._id, { usedBy: userId, usedAt });
        return { householdId: invite.householdId };
      }

      const removed = await deletePristineDefaultHousehold(
        ctx,
        existingMembership,
      );
      if (!removed) {
        throw appError("ACCOUNT_HAS_HOUSEHOLD");
      }
    }

    const usedAt = Date.now();
    await ctx.db.insert("householdMembers", {
      householdId: invite.householdId,
      userId,
      role: invite.role,
      joinedAt: usedAt,
    });

    await ctx.db.patch(invite._id, {
      usedBy: userId,
      usedAt,
    });

    return { householdId: invite.householdId };
  },
});

export const leaveHousehold = mutation({
  args: { householdId: v.id("households") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const member = await getMember(ctx, userId, args.householdId);
    const members = await getHouseholdMembers(ctx, args.householdId);
    const ownerCount = members.filter((row) => row.role === "owner").length;

    if (member.role === "owner" && ownerCount <= 1) {
      throw new Error("Transfer ownership before leaving");
    }

    await ctx.db.delete(member._id);
    await ctx.scheduler.runAfter(
      0,
      internal.sessionManagement.invalidateUserSessions,
      { userId },
    );

    const household = await ctx.db.get(args.householdId);
    if (household?.ownerId === userId) {
      const replacement = members.find(
        (candidate) => candidate._id !== member._id && candidate.role === "owner",
      );
      if (replacement) {
        await ctx.db.patch(args.householdId, { ownerId: replacement.userId });
      }
    }
  },
});

export const deleteHousehold = mutation({
  args: {
    householdId: v.id("households"),
    confirmation: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    await requireRole(ctx, userId, args.householdId, "admin");

    const household = await ctx.db.get(args.householdId);
    if (!household || household.deletingAt) {
      throw new Error("Household not found");
    }
    if (args.confirmation.trim() !== household.name) {
      throw new Error("Household name does not match");
    }

    const members = await getHouseholdMembers(ctx, args.householdId);
    await ctx.db.patch(args.householdId, { deletingAt: Date.now() });

    for (const member of members) {
      await ctx.db.delete(member._id);
      await ctx.scheduler.runAfter(
        0,
        internal.sessionManagement.invalidateUserSessions,
        { userId: member.userId },
      );
    }

    await ctx.scheduler.runAfter(
      0,
      internal.householdDeletion.deleteHouseholdBatch,
      { householdId: args.householdId, phase: "lists" },
    );

    return null;
  },
});
