// @vitest-environment edge-runtime
import { describe, expect, test } from "vitest";
import { api } from "./_generated/api";
import {
  addMember,
  addPantryItem,
  asUser,
  listRows,
  makeT,
  seedHousehold,
} from "./test.setup";

describe("pantry.updateStock", () => {
  test("dropping to the threshold adds one auto row to the restock list", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const itemId = await addPantryItem(t, seed, {
      name: "Milk",
      amount: 5,
      threshold: 2,
      unit: "L",
    });

    await asUser(t, seed.ownerId).mutation(api.pantry.updateStock, {
      itemId,
      newAmount: 2,
    });

    const rows = await listRows(t, seed.restockListId);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      name: "Milk",
      origin: "auto",
      pantryItemId: itemId,
      amount: 1, // threshold - amount + 1
      unit: "L",
      ticked: false,
    });
  });

  test("staying low doesn't duplicate the row and re-opens a ticked one", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const itemId = await addPantryItem(t, seed, {
      name: "Eggs",
      amount: 1,
      threshold: 3,
    });
    const owner = asUser(t, seed.ownerId);

    await owner.mutation(api.pantry.updateStock, { itemId, newAmount: 1 });
    const [row] = await listRows(t, seed.restockListId);
    await t.run((ctx) =>
      ctx.db.patch(row._id, { ticked: true, tickedAt: Date.now() }),
    );

    await owner.mutation(api.pantry.updateStock, { itemId, newAmount: 0 });

    const rows = await listRows(t, seed.restockListId);
    expect(rows).toHaveLength(1);
    expect(rows[0].ticked).toBe(false);
  });

  test("going back above threshold removes the pending row", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const itemId = await addPantryItem(t, seed, {
      name: "Butter",
      amount: 0,
      threshold: 1,
    });
    const owner = asUser(t, seed.ownerId);

    await owner.mutation(api.pantry.updateStock, { itemId, newAmount: 0 });
    expect(await listRows(t, seed.restockListId)).toHaveLength(1);

    await owner.mutation(api.pantry.updateStock, { itemId, newAmount: 4 });
    expect(await listRows(t, seed.restockListId)).toHaveLength(0);
  });

  test("a ticked row survives restocking above threshold", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const itemId = await addPantryItem(t, seed, {
      name: "Cheese",
      amount: 0,
      threshold: 1,
    });
    const owner = asUser(t, seed.ownerId);

    await owner.mutation(api.pantry.updateStock, { itemId, newAmount: 0 });
    const [row] = await listRows(t, seed.restockListId);
    await t.run((ctx) => ctx.db.patch(row._id, { ticked: true }));

    await owner.mutation(api.pantry.updateStock, { itemId, newAmount: 5 });
    expect(await listRows(t, seed.restockListId)).toHaveLength(1);
  });

  test("items without auto-restock never get a row", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const itemId = await addPantryItem(t, seed, {
      name: "Yoghurt",
      amount: 4,
      threshold: 2,
      autoRestock: false,
    });

    await asUser(t, seed.ownerId).mutation(api.pantry.updateStock, {
      itemId,
      newAmount: 0,
    });

    expect(await listRows(t, seed.restockListId)).toHaveLength(0);
  });

  test("viewers can't change stock", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const viewerId = await addMember(t, seed.householdId, "viewer");
    const itemId = await addPantryItem(t, seed, {
      name: "Milk",
      amount: 5,
      threshold: 2,
    });

    await expect(
      asUser(t, viewerId).mutation(api.pantry.updateStock, {
        itemId,
        newAmount: 1,
      }),
    ).rejects.toThrow(/Unauthorized/);
  });

  test("rejects negative amounts", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const itemId = await addPantryItem(t, seed, {
      name: "Milk",
      amount: 5,
      threshold: 2,
    });

    await expect(
      asUser(t, seed.ownerId).mutation(api.pantry.updateStock, {
        itemId,
        newAmount: -1,
      }),
    ).rejects.toThrow(/0 or more/);
  });
});

describe("pantry.editItem", () => {
  test("a ticked auto row on a low item survives every kind of edit", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const itemId = await addPantryItem(t, seed, {
      name: "Milk",
      amount: 0,
      threshold: 2,
    });
    const owner = asUser(t, seed.ownerId);
    await owner.mutation(api.pantry.updateStock, { itemId, newAmount: 0 });
    const [row] = await listRows(t, seed.restockListId);
    await t.run((ctx) =>
      ctx.db.patch(row._id, { ticked: true, tickedAt: Date.now() }),
    );

    // Rename while still low: kept, still ticked (bought this trip).
    await owner.mutation(api.pantry.editItem, {
      itemId,
      updates: { name: "Oat milk" },
    });
    let rows = await listRows(t, seed.restockListId);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ name: "Oat milk", ticked: true });

    // Raise the amount above threshold: still kept.
    await owner.mutation(api.pantry.editItem, {
      itemId,
      updates: { amount: 5 },
    });
    rows = await listRows(t, seed.restockListId);
    expect(rows).toHaveLength(1);
    expect(rows[0].ticked).toBe(true);

    // Turn auto-restock off while low again: still kept.
    await owner.mutation(api.pantry.editItem, {
      itemId,
      updates: { amount: 1, autoRestock: false },
    });
    rows = await listRows(t, seed.restockListId);
    expect(rows).toHaveLength(1);
    expect(rows[0].ticked).toBe(true);
  });

  test("changing the amount of a low item re-opens its ticked row", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const itemId = await addPantryItem(t, seed, {
      name: "Eggs",
      amount: 1,
      threshold: 3,
    });
    const owner = asUser(t, seed.ownerId);
    await owner.mutation(api.pantry.updateStock, { itemId, newAmount: 1 });
    const [row] = await listRows(t, seed.restockListId);
    await t.run((ctx) =>
      ctx.db.patch(row._id, { ticked: true, tickedAt: Date.now() }),
    );

    await owner.mutation(api.pantry.editItem, {
      itemId,
      updates: { amount: 0 },
    });

    const rows = await listRows(t, seed.restockListId);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ ticked: false, amount: 4 });
  });

  test("a manual linked row is not duplicated by an edit", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const itemId = await addPantryItem(t, seed, {
      name: "Rice",
      amount: 5,
      threshold: 1,
      unit: "kg",
    });
    const owner = asUser(t, seed.ownerId);
    await owner.mutation(api.pantry.addToRestockList, { itemId });
    const [manual] = await listRows(t, seed.restockListId);

    // Drop below threshold and rename via the edit form.
    await owner.mutation(api.pantry.editItem, {
      itemId,
      updates: { amount: 0, threshold: 2, name: "Basmati rice" },
    });

    const rows = await listRows(t, seed.restockListId);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      _id: manual._id,
      origin: "manual",
      name: "Rice", // manual rows keep what the user entered
    });
  });

  test("editing name and unit updates the auto row", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const itemId = await addPantryItem(t, seed, {
      name: "Flour",
      amount: 0,
      threshold: 1,
      unit: "kg",
    });
    const owner = asUser(t, seed.ownerId);
    await owner.mutation(api.pantry.updateStock, { itemId, newAmount: 0 });

    await owner.mutation(api.pantry.editItem, {
      itemId,
      updates: { name: "Bread flour", unit: "g", threshold: 500 },
    });

    let rows = await listRows(t, seed.restockListId);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      name: "Bread flour",
      unit: "g",
      amount: 501,
      origin: "auto",
    });

    // Clearing the unit clears it on the item and the row.
    await owner.mutation(api.pantry.editItem, {
      itemId,
      updates: { unit: null },
    });
    rows = await listRows(t, seed.restockListId);
    expect(rows[0].unit).toBeUndefined();
    const item = await t.run((ctx) => ctx.db.get(itemId));
    expect(item?.unit).toBeUndefined();
  });

  test("turning auto-restock off removes an unticked auto row", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const itemId = await addPantryItem(t, seed, {
      name: "Yogurt",
      amount: 0,
      threshold: 2,
    });
    const owner = asUser(t, seed.ownerId);
    await owner.mutation(api.pantry.updateStock, { itemId, newAmount: 0 });
    expect(await listRows(t, seed.restockListId)).toHaveLength(1);

    await owner.mutation(api.pantry.editItem, {
      itemId,
      updates: { autoRestock: false },
    });
    expect(await listRows(t, seed.restockListId)).toHaveLength(0);
  });

  test("an edit that makes an item low adds one auto row", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const itemId = await addPantryItem(t, seed, {
      name: "Pasta",
      amount: 3,
      threshold: 1,
    });

    await asUser(t, seed.ownerId).mutation(api.pantry.editItem, {
      itemId,
      updates: { threshold: 3 },
    });

    const rows = await listRows(t, seed.restockListId);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ origin: "auto", amount: 1, ticked: false });
  });
});

describe("pantry.deleteItem", () => {
  test("removes the item and every list row linked to it", async () => {
    const t = makeT();
    const seed = await seedHousehold(t);
    const itemId = await addPantryItem(t, seed, {
      name: "Milk",
      amount: 0,
      threshold: 1,
    });
    const owner = asUser(t, seed.ownerId);
    await owner.mutation(api.pantry.updateStock, { itemId, newAmount: 0 });
    expect(await listRows(t, seed.restockListId)).toHaveLength(1);

    await owner.mutation(api.pantry.deleteItem, { itemId });

    expect(await t.run((ctx) => ctx.db.get(itemId))).toBeNull();
    expect(await listRows(t, seed.restockListId)).toHaveLength(0);
  });
});
