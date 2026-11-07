/// <reference types="vite/client" />
// Test-only helpers. The Convex bundler skips files with multiple dots in the
// name, so this never ships with the backend.
import { convexTest } from "convex-test";
import schema from "./schema";
import type { Id } from "./_generated/dataModel";

export const modules = import.meta.glob("./**/*.ts");

export function makeT() {
  return convexTest(schema, modules);
}

type T = ReturnType<typeof makeT>;
type Role = "owner" | "editor" | "viewer";

/** Act as a user; matches how getAuthUserId splits identity.subject. */
export function asUser(t: T, userId: Id<"users">) {
  return t.withIdentity({ subject: `${userId}|test-session` });
}

/** A household with one category, an active restock list and an owner. */
export async function seedHousehold(t: T) {
  return await t.run(async (ctx) => {
    const ownerId = await ctx.db.insert("users", {
      name: "Owner",
      email: "owner@example.com",
    });
    const householdId = await ctx.db.insert("households", {
      name: "Home",
      ownerId,
      createdAt: Date.now(),
    });
    await ctx.db.insert("householdMembers", {
      householdId,
      userId: ownerId,
      role: "owner",
      joinedAt: Date.now(),
    });
    const categoryId = await ctx.db.insert("categories", {
      householdId,
      name: "Dairy",
      emoji: "🥛",
      color: "#fff",
      isDefault: true,
      order: 0,
    });
    const restockListId = await ctx.db.insert("shoppingLists", {
      householdId,
      name: "Restock",
      type: "restock",
      groupBy: "category",
      createdAt: Date.now(),
    });
    return { ownerId, householdId, categoryId, restockListId };
  });
}

export async function addMember(
  t: T,
  householdId: Id<"households">,
  role: Role,
  user: { name?: string; email?: string } = {},
) {
  return await t.run(async (ctx) => {
    const userId = await ctx.db.insert("users", user);
    await ctx.db.insert("householdMembers", {
      householdId,
      userId,
      role,
      joinedAt: Date.now(),
    });
    return userId;
  });
}

export async function addPantryItem(
  t: T,
  seed: { householdId: Id<"households">; categoryId: Id<"categories">; ownerId: Id<"users"> },
  item: { name: string; amount: number; threshold: number; unit?: string; autoRestock?: boolean },
) {
  return await t.run((ctx) =>
    ctx.db.insert("pantryItems", {
      householdId: seed.householdId,
      categoryId: seed.categoryId,
      name: item.name,
      amount: item.amount,
      unit: item.unit,
      threshold: item.threshold,
      autoRestock: item.autoRestock ?? true,
      addedAt: Date.now(),
      addedBy: seed.ownerId,
    }),
  );
}

export async function listRows(t: T, listId: Id<"shoppingLists">) {
  return await t.run((ctx) =>
    ctx.db
      .query("listItems")
      .withIndex("by_list", (q) => q.eq("listId", listId))
      .collect(),
  );
}
