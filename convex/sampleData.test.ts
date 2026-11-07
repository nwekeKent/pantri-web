// @vitest-environment edge-runtime
import { afterEach, describe, expect, test, vi } from "vitest";
import { api } from "./_generated/api";
import { asUser, makeT } from "./test.setup";

type T = ReturnType<typeof makeT>;

async function signUp(t: T, email: string) {
  const userId = await t.run((ctx) => ctx.db.insert("users", { email }));
  await asUser(t, userId).mutation(api.auth.getOrCreateUser, {});
  return userId;
}

async function householdContents(t: T, userId: Awaited<ReturnType<typeof signUp>>) {
  return await t.run(async (ctx) => {
    const membership = await ctx.db
      .query("householdMembers")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
    if (!membership) throw new Error("no household");
    const householdId = membership.householdId;
    const pantry = await ctx.db
      .query("pantryItems")
      .withIndex("by_household", (q) => q.eq("householdId", householdId))
      .collect();
    const lists = await ctx.db
      .query("shoppingLists")
      .withIndex("by_household", (q) => q.eq("householdId", householdId))
      .collect();
    const restock = lists.find((l) => l.type === "restock");
    const restockRows = restock
      ? await ctx.db
          .query("listItems")
          .withIndex("by_list", (q) => q.eq("listId", restock._id))
          .collect()
      : [];
    return { pantry, lists, restockRows };
  });
}

describe("sample data for preview deployments", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  test("is off unless PANTRI_SAMPLE_DATA=true", async () => {
    const t = makeT();
    const userId = await signUp(t, "first@example.com");

    const { pantry, lists } = await householdContents(t, userId);
    expect(pantry).toHaveLength(0);
    expect(lists).toHaveLength(1); // just the restock list
  });

  test("seeds the first household, with low items on the restock list", async () => {
    vi.stubEnv("PANTRI_SAMPLE_DATA", "true");
    const t = makeT();
    const userId = await signUp(t, "first@example.com");

    const { pantry, lists, restockRows } = await householdContents(t, userId);
    expect(pantry.length).toBeGreaterThan(5);
    expect(lists.map((l) => l.name).sort()).toEqual(["Restock list", "Weekend BBQ"]);
    const lowNames = pantry
      .filter((item) => item.amount <= item.threshold)
      .map((item) => item.name)
      .sort();
    expect(restockRows.map((row) => row.name).sort()).toEqual(lowNames);
  });

  test("later sign-ups get an untouched household so they can accept invites", async () => {
    vi.stubEnv("PANTRI_SAMPLE_DATA", "true");
    const t = makeT();
    await signUp(t, "first@example.com");
    const secondId = await signUp(t, "second@example.com");

    const { pantry, lists } = await householdContents(t, secondId);
    expect(pantry).toHaveLength(0);
    expect(lists).toHaveLength(1);
  });

  test("the second user can join the seeded household by invite", async () => {
    vi.stubEnv("PANTRI_SAMPLE_DATA", "true");
    const t = makeT();
    const ownerId = await signUp(t, "first@example.com");
    const secondId = await signUp(t, "second@example.com");
    const ownerHousehold = await t.run(async (ctx) =>
      (
        await ctx.db
          .query("householdMembers")
          .withIndex("by_user", (q) => q.eq("userId", ownerId))
          .unique()
      )?.householdId,
    );
    if (!ownerHousehold) throw new Error("owner has no household");

    const { code } = await asUser(t, ownerId).mutation(
      api.households.generateInvite,
      { householdId: ownerHousehold, role: "editor", expiryDays: 7 },
    );
    const joined = await asUser(t, secondId).mutation(
      api.households.acceptInvite,
      { code },
    );

    expect(joined.householdId).toBe(ownerHousehold);
  });
});
