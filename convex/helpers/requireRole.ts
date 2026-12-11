import type { QueryCtx, MutationCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";

// Role permissions (see docs/Architecture.md § Domain rules).
// Owner: full read/write + admin (members, settings, household delete)
// Editor: read + write pantry/lists/recipes
// Viewer: read-only, can tick list items

export type RoleAction = "read" | "tick" | "write" | "admin";

const PERMISSIONS: Record<Doc<"householdMembers">["role"], RoleAction[]> = {
  owner: ["read", "tick", "write", "admin"],
  editor: ["read", "tick", "write"],
  viewer: ["read", "tick"],
};

export function roleAllows(
  role: Doc<"householdMembers">["role"],
  action: RoleAction,
): boolean {
  return PERMISSIONS[role].includes(action);
}

// Resolve the caller's household membership for a given household.
// Throws if the user isn't a member.
export async function getMember(
  ctx: QueryCtx | MutationCtx,
  userId: Id<"users">,
  householdId: Id<"households">,
): Promise<Doc<"householdMembers">> {
  const member = await ctx.db
    .query("householdMembers")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .filter((q) => q.eq(q.field("householdId"), householdId))
    .first();

  if (!member) throw new Error("Not a member of this household");
  return member;
}

// Resolve membership AND enforce role for an action. Returns the membership
// doc so callers can also use the role for finer-grained UI logic.
export async function requireRole(
  ctx: MutationCtx,
  userId: Id<"users">,
  householdId: Id<"households">,
  action: RoleAction,
): Promise<Doc<"householdMembers">> {
  const member = await getMember(ctx, userId, householdId);
  if (!roleAllows(member.role, action)) {
    throw new Error(`Unauthorized: ${member.role} cannot ${action}`);
  }
  return member;
}
