import type { Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import { applyStockChange } from "./stock";

declare const process: { env: Record<string, string | undefined> };

// Demo data for preview deployments, which start empty. Enabled only when the
// deployment has PANTRI_SAMPLE_DATA=true (set it in the Convex project's
// default environment variables for *preview* deployments, never prod/dev).

type SampleItem = {
  category: string;
  name: string;
  amount: number;
  unit?: string;
  threshold: number;
};

const SAMPLE_PANTRY: SampleItem[] = [
  { category: "Produce", name: "Bananas", amount: 6, unit: "pcs", threshold: 3 },
  { category: "Produce", name: "Spinach", amount: 0, unit: "g", threshold: 100 },
  { category: "Dairy", name: "Milk", amount: 1, unit: "L", threshold: 2 },
  { category: "Dairy", name: "Eggs", amount: 12, unit: "pcs", threshold: 6 },
  { category: "Dairy", name: "Cheddar", amount: 0, unit: "g", threshold: 100 },
  { category: "Bakery & Pastries", name: "Bread", amount: 1, unit: "pcs", threshold: 1 },
  { category: "Grains, Pasta & Cereals", name: "Rice", amount: 2, unit: "kg", threshold: 1 },
  { category: "Grains, Pasta & Cereals", name: "Pasta", amount: 500, unit: "g", threshold: 250 },
  { category: "Condiments & Cooking Essentials", name: "Olive oil", amount: 0.2, unit: "L", threshold: 0.25 },
  { category: "Beverages", name: "Coffee", amount: 250, unit: "g", threshold: 100 },
  { category: "Household Supplies", name: "Dish soap", amount: 1, unit: "pcs", threshold: 1 },
];

const SAMPLE_LIST = {
  name: "Weekend BBQ",
  items: [
    { name: "Burger buns", amount: 8, unit: "pcs", ticked: false },
    { name: "Charcoal", ticked: false },
    { name: "Ketchup", ticked: true },
  ],
};

export function sampleDataEnabled() {
  return process.env.PANTRI_SAMPLE_DATA === "true";
}

/**
 * Seed demo data into a newly created household, but only for the first
 * household on the deployment. Later sign-ups keep an untouched default
 * household, which invite acceptance requires.
 */
export async function maybeAddSampleData(
  ctx: MutationCtx,
  householdId: Id<"households">,
  userId: Id<"users">,
) {
  if (!sampleDataEnabled()) return false;
  const households = await ctx.db.query("households").take(2);
  if (households.length !== 1 || households[0]._id !== householdId) {
    return false;
  }

  const categories = await ctx.db
    .query("categories")
    .withIndex("by_household", (q) => q.eq("householdId", householdId))
    .take(100);
  const categoryByName = new Map(categories.map((c) => [c.name, c._id]));
  const fallback = categoryByName.get("Other") ?? categories[0]?._id;
  if (!fallback) return false;

  const now = Date.now();
  for (const sample of SAMPLE_PANTRY) {
    const itemId = await ctx.db.insert("pantryItems", {
      householdId,
      categoryId: categoryByName.get(sample.category) ?? fallback,
      name: sample.name,
      amount: sample.amount,
      unit: sample.unit,
      threshold: sample.threshold,
      autoRestock: true,
      addedAt: now,
      addedBy: userId,
    });
    const item = await ctx.db.get(itemId);
    // Puts low/empty items on the restock list, like a real stock change.
    if (item) await applyStockChange(ctx, item, item.amount, userId);
  }

  const listId = await ctx.db.insert("shoppingLists", {
    householdId,
    name: SAMPLE_LIST.name,
    type: "custom",
    groupBy: "category",
    createdAt: now,
  });
  for (const item of SAMPLE_LIST.items) {
    await ctx.db.insert("listItems", {
      listId,
      name: item.name,
      amount: "amount" in item ? item.amount : undefined,
      unit: "unit" in item ? item.unit : undefined,
      ticked: item.ticked,
      tickedAt: item.ticked ? now : undefined,
      origin: "manual",
      addedAt: now,
      addedBy: userId,
    });
  }
  return true;
}
