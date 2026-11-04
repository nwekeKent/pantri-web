// @vitest-environment edge-runtime
import { describe, expect, test } from "vitest";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import {
  addMember,
  addPantryItem,
  asUser,
  listRows,
  makeT,
  seedHousehold,
} from "./test.setup";

type T = ReturnType<typeof makeT>;

async function addRow(
  t: T,
  listId: Id<"shoppingLists">,
  row: {
    name: string;
    amount?: number;
    unit?: string;
    ticked?: boolean;
    pantryItemId?: Id<"pantryItems">;
    addedBy?: Id<"users">;
  },
) {
  return await t.run((ctx) =>
    ctx.db.insert("listItems", {
      listId,
      name: row.name,
      amount: row.amount,
      unit: row.unit,
      ticked: row.ticked ?? false,
      tickedAt: row.ticked ? Date.now() : undefined,
      origin: row.pantryItemId ? "auto" : "manual",
      pantryItemId: row.pantryItemId,
      addedAt: Date.now(),
      addedBy: row.addedBy,
    }),
  );
}

async function addCustomList(t: T, householdId: Id<"households">, archived = false) {
  return await t.run((ctx) =>
    ctx.db.insert("shoppingLists", {
      householdId,
      name: "Weekend",
      type: "custom",
      groupBy: "category",
      createdAt: Date.now(),
      archivedAt: archived ? Date.now() : undefined,
    }),
  );
}

const getAmount = (t: T, id: Id<"pantryItems">) =>
  t.run(async (ctx) => (await ctx.db.get(id))?.amount);

describe("lists.completeShopping", () => {
  test("restocks linked and name-matched rows, then clears everything ticked", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const milk = await addPantryItem(t, seed, {
      name: "Milk",
      amount: 1,
      threshold: 0,
      unit: "L",
    });
    const eggs = await addPantryItem(t, seed, {
      name: "Eggs",
      amount: 2,
      threshold: 0,
    });
    const listId = await addCustomList(t, seed.householdId);
    const linked = await addRow(t, listId, {
      name: "Milk",
      amount: 2,
      unit: "L",
      ticked: true,
      pantryItemId: milk,
    });
    const byName = await addRow(t, listId, { name: "  eggs ", amount: 6, ticked: true });
    const notInPantry = await addRow(t, listId, { name: "Bread", ticked: true });
    await addRow(t, listId, { name: "Jam" }); // unticked: untouched

    const result = await asUser(t, seed.ownerId).mutation(
      api.lists.completeShopping,
      { listId, restockItemIds: [linked, byName, notInPantry] },
    );

    expect(result).toEqual({ cleared: 3, restocked: 2 });
    expect(await getAmount(t, milk)).toBe(3);
    expect(await getAmount(t, eggs)).toBe(8);
    const remaining = await listRows(t, listId);
    expect(remaining.map((r) => r.name)).toEqual(["Jam"]);
  });

  test("skips rows with a different unit and rows the user opted out of", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const flour = await addPantryItem(t, seed, {
      name: "Flour",
      amount: 500,
      threshold: 0,
      unit: "g",
    });
    const sugar = await addPantryItem(t, seed, {
      name: "Sugar",
      amount: 1,
      threshold: 0,
    });
    const listId = await addCustomList(t, seed.householdId);
    const wrongUnit = await addRow(t, listId, {
      name: "Flour",
      amount: 2,
      unit: "cups",
      ticked: true,
    });
    await addRow(t, listId, { name: "Sugar", amount: 1, ticked: true });

    const result = await asUser(t, seed.ownerId).mutation(
      api.lists.completeShopping,
      { listId, restockItemIds: [wrongUnit] }, // Sugar opted out
    );

    expect(result).toEqual({ cleared: 2, restocked: 0 });
    expect(await getAmount(t, flour)).toBe(500);
    expect(await getAmount(t, sugar)).toBe(1);
  });

  test("sums several rows for the same pantry item; rows without amount count as 1", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const apples = await addPantryItem(t, seed, {
      name: "Apples",
      amount: 0,
      threshold: 0,
    });
    const listId = await addCustomList(t, seed.householdId);
    const a = await addRow(t, listId, { name: "Apples", amount: 3, ticked: true, pantryItemId: apples });
    const b = await addRow(t, listId, { name: "apples", ticked: true });

    await asUser(t, seed.ownerId).mutation(api.lists.completeShopping, {
      listId,
      restockItemIds: [a, b],
    });

    expect(await getAmount(t, apples)).toBe(4);
  });

  test("an item still below threshold after shopping goes back on the restock list", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const rice = await addPantryItem(t, seed, {
      name: "Rice",
      amount: 0,
      threshold: 5,
    });
    const row = await addRow(t, seed.restockListId, {
      name: "Rice",
      amount: 2,
      ticked: true,
      pantryItemId: rice,
    });

    await asUser(t, seed.ownerId).mutation(api.lists.completeShopping, {
      listId: seed.restockListId,
      restockItemIds: [row],
    });

    expect(await getAmount(t, rice)).toBe(2);
    const rows = await listRows(t, seed.restockListId);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      pantryItemId: rice,
      ticked: false,
      origin: "auto",
      amount: 4, // threshold - amount + 1
    });
  });

  test("viewers can't finish a shopping trip", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const viewerId = await addMember(t, seed.householdId, "viewer");
    const listId = await addCustomList(t, seed.householdId);
    await addRow(t, listId, { name: "Milk", ticked: true });

    await expect(
      asUser(t, viewerId).mutation(api.lists.completeShopping, {
        listId,
        restockItemIds: [],
      }),
    ).rejects.toThrow(/Unauthorized/);
  });
});

describe("lists.getShoppingCompletionPreview", () => {
  test("labels each ticked row with how it matches the pantry", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const milk = await addPantryItem(t, seed, { name: "Milk", amount: 1, threshold: 0, unit: "L" });
    await addPantryItem(t, seed, { name: "Oats", amount: 1, threshold: 0, unit: "g" });
    const listId = await addCustomList(t, seed.householdId);
    await addRow(t, listId, { name: "Milk", unit: "L", ticked: true, pantryItemId: milk });
    await addRow(t, listId, { name: "MILK", unit: "l", ticked: true });
    await addRow(t, listId, { name: "Oats", unit: "kg", ticked: true });
    await addRow(t, listId, { name: "Bread", ticked: true });
    await addRow(t, listId, { name: "Unticked" });

    const preview = await asUser(t, seed.ownerId).query(
      api.lists.getShoppingCompletionPreview,
      { listId },
    );

    expect(preview.map((p) => [p.name, p.match])).toEqual([
      ["Milk", "linked"],
      ["MILK", "name"],
      ["Oats", "unit_mismatch"],
      ["Bread", "none"],
    ]);
    expect(preview[0]).toMatchObject({ currentAmount: 1, amount: 1 });
  });
});

describe("lists.editListItem", () => {
  test("updates fields and clears amount/unit with null", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const listId = await addCustomList(t, seed.householdId);
    const itemId = await addRow(t, listId, { name: "Milk", amount: 2, unit: "L" });
    const owner = asUser(t, seed.ownerId);

    await owner.mutation(api.lists.editListItem, {
      itemId,
      updates: { name: "  Oat milk ", categoryId: seed.categoryId },
    });
    let row = await t.run((ctx) => ctx.db.get(itemId));
    expect(row).toMatchObject({
      name: "Oat milk",
      amount: 2,
      unit: "L",
      categoryId: seed.categoryId,
    });

    await owner.mutation(api.lists.editListItem, {
      itemId,
      updates: { amount: null, unit: null, categoryId: null },
    });
    row = await t.run((ctx) => ctx.db.get(itemId));
    expect(row?.amount).toBeUndefined();
    expect(row?.unit).toBeUndefined();
    expect(row?.categoryId).toBeUndefined();
  });

  test("rejects an empty name and a category from another household", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const other = await seedHousehold(t);
    const listId = await addCustomList(t, seed.householdId);
    const itemId = await addRow(t, listId, { name: "Milk" });
    const owner = asUser(t, seed.ownerId);

    await expect(
      owner.mutation(api.lists.editListItem, { itemId, updates: { name: "  " } }),
    ).rejects.toThrow(/required/);
    await expect(
      owner.mutation(api.lists.editListItem, {
        itemId,
        updates: { categoryId: other.categoryId },
      }),
    ).rejects.toThrow(/Category not found/);
  });

  test("archived lists are read-only and viewers can't edit", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const viewerId = await addMember(t, seed.householdId, "viewer");
    const archived = await addCustomList(t, seed.householdId, true);
    const archivedRow = await addRow(t, archived, { name: "Milk" });
    const listId = await addCustomList(t, seed.householdId);
    const row = await addRow(t, listId, { name: "Milk" });

    await expect(
      asUser(t, seed.ownerId).mutation(api.lists.editListItem, {
        itemId: archivedRow,
        updates: { name: "Cream" },
      }),
    ).rejects.toThrow(/read-only/);
    await expect(
      asUser(t, viewerId).mutation(api.lists.editListItem, {
        itemId: row,
        updates: { name: "Cream" },
      }),
    ).rejects.toThrow(/Unauthorized/);
  });
});

describe("list permissions and reads", () => {
  test("viewers can tick items but not add them", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const viewerId = await addMember(t, seed.householdId, "viewer");
    const listId = await addCustomList(t, seed.householdId);
    const itemId = await addRow(t, listId, { name: "Milk" });
    const viewer = asUser(t, viewerId);

    await viewer.mutation(api.lists.toggleListItem, { itemId, ticked: true });
    expect((await t.run((ctx) => ctx.db.get(itemId)))?.ticked).toBe(true);

    await expect(
      viewer.mutation(api.lists.addListItem, { listId, name: "Bread" }),
    ).rejects.toThrow(/Unauthorized/);
  });

  test("getListItems names who added each row", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const samId = await addMember(t, seed.householdId, "editor", {
      email: "sam@example.com",
    });
    const listId = await addCustomList(t, seed.householdId);
    await addRow(t, listId, { name: "Milk", addedBy: seed.ownerId });
    await addRow(t, listId, { name: "Bread", addedBy: samId });
    await addRow(t, listId, { name: "Jam" });

    const rows = await asUser(t, seed.ownerId).query(api.lists.getListItems, {
      listId,
    });

    expect(rows.map((r) => [r.name, r.addedByName])).toEqual([
      ["Milk", "Owner"],
      ["Bread", "sam"], // no name → email prefix
      ["Jam", undefined],
    ]);
  });

  test("non-members can't read a household's list", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const outsider = await seedHousehold(t);
    const listId = await addCustomList(t, seed.householdId);

    await expect(
      asUser(t, outsider.ownerId).query(api.lists.getListItems, { listId }),
    ).rejects.toThrow(/Not a member/);
  });
});
