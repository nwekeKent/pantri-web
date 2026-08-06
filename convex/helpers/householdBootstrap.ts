import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";

export const DEFAULT_HOUSEHOLD_NAME = "My household";

export const DEFAULT_CATEGORIES = [
  { name: "Produce", emoji: "🥬", color: "#7CB342" },
  { name: "Proteins", emoji: "🥩", color: "#C85432" },
  { name: "Dairy", emoji: "🥛", color: "#E8F4F8" },
  { name: "Bakery & Pastries", emoji: "🥐", color: "#D4A574" },
  { name: "Grains, Pasta & Cereals", emoji: "🌾", color: "#D2B48C" },
  { name: "Condiments & Cooking Essentials", emoji: "🧂", color: "#8D6E63" },
  { name: "Frozen Foods", emoji: "❄️", color: "#81D4FA" },
  { name: "Snacks & Sweets", emoji: "🍪", color: "#FFB74D" },
  { name: "Beverages", emoji: "🥤", color: "#42A5F5" },
  { name: "Household Supplies", emoji: "🧽", color: "#90CAF9" },
  { name: "Personal Care & Health", emoji: "🧴", color: "#CE93D8" },
  { name: "Other", emoji: "📦", color: "#B0BEC5" },
] as const;

export const DEFAULT_UNITS = [
  "g",
  "kg",
  "mL",
  "L",
  "pcs",
  "tbsp",
  "tsp",
  "cups",
  "oz",
] as const;

const LEGACY_CATEGORY_RENAMES: Record<string, string> = {
  Grains: "Grains, Pasta & Cereals",
  Condiments: "Condiments & Cooking Essentials",
  Snacks: "Snacks & Sweets",
  Toiletries: "Household Supplies",
  "Personal Care": "Personal Care & Health",
};

export async function migrateExistingCategories(
  ctx: MutationCtx,
  householdId: Id<"households">,
) {
  const categories = await ctx.db
    .query("categories")
    .withIndex("by_household_order", (q) => q.eq("householdId", householdId))
    .collect();

  const existingNames = new Set(categories.map((c) => c.name));

  for (const category of categories) {
    const newName = LEGACY_CATEGORY_RENAMES[category.name];
    if (newName && !existingNames.has(newName)) {
      await ctx.db.patch(category._id, { name: newName });
      existingNames.delete(category.name);
      existingNames.add(newName);
    }
  }

  const currentNames = new Set(
    (await ctx.db
      .query("categories")
      .withIndex("by_household_order", (q) => q.eq("householdId", householdId))
      .collect()
    ).map((c) => c.name),
  );

  const maxOrder = Math.max(...categories.map((c) => c.order), 0);

  let insertCount = 0;
  for (const def of DEFAULT_CATEGORIES) {
    if (!currentNames.has(def.name)) {
      await ctx.db.insert("categories", {
        householdId,
        name: def.name,
        emoji: def.emoji,
        color: def.color,
        isDefault: true,
        order: maxOrder + 1 + insertCount,
      });
      insertCount++;
    }
  }

  const staleCategories = await ctx.db
    .query("categories")
    .withIndex("by_household_order", (q) => q.eq("householdId", householdId))
    .collect();
  const validNames: Set<string> = new Set(DEFAULT_CATEGORIES.map((c) => c.name));
  for (const category of staleCategories) {
    if (validNames.has(category.name)) continue;
    const items = await ctx.db
      .query("pantryItems")
      .withIndex("by_household_category", (q) =>
        q.eq("householdId", householdId).eq("categoryId", category._id),
      )
      .first();
    if (!items) await ctx.db.delete(category._id);
  }
}

export async function createDefaultHousehold(
  ctx: MutationCtx,
  userId: Id<"users">,
) {
  const now = Date.now();
  const householdId = await ctx.db.insert("households", {
    name: DEFAULT_HOUSEHOLD_NAME,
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
    const category = DEFAULT_CATEGORIES[i];
    await ctx.db.insert("categories", {
      householdId,
      name: category.name,
      emoji: category.emoji,
      color: category.color,
      isDefault: true,
      order: i,
    });
  }

  for (const name of DEFAULT_UNITS) {
    await ctx.db.insert("units", { householdId, name });
  }

  await ctx.db.insert("shoppingLists", {
    householdId,
    name: "Restock list",
    type: "restock",
    groupBy: "category",
    createdAt: now,
  });

  return householdId;
}

function categorySetMatchesDefaults(
  ordered: { name: string; emoji: string; color: string; isDefault: boolean; order: number }[],
) {
  if (ordered.length !== DEFAULT_CATEGORIES.length) return false;
  return ordered.every((category, index) => {
    const expected = DEFAULT_CATEGORIES[index];
    return (
      category.name === expected.name &&
      category.emoji === expected.emoji &&
      category.color === expected.color &&
      category.isDefault === true &&
      category.order === index
    );
  });
}

const LEGACY_DEFAULT_CATEGORIES = [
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

function categorySetMatchesLegacyDefaults(
  ordered: { name: string; emoji: string; color: string; isDefault: boolean; order: number }[],
) {
  if (ordered.length !== LEGACY_DEFAULT_CATEGORIES.length) return false;
  return ordered.every((category, index) => {
    const expected = LEGACY_DEFAULT_CATEGORIES[index];
    return (
      category.name === expected.name &&
      category.emoji === expected.emoji &&
      category.color === expected.color &&
      category.isDefault === true &&
      category.order === index
    );
  });
}

export async function deletePristineDefaultHousehold(
  ctx: MutationCtx,
  membership: Doc<"householdMembers">,
) {
  // Invite acceptance may race initial provisioning. Only discard the exact,
  // untouched seed shape so a household with user data is never removed.
  if (membership.role !== "owner") return false;

  const household = await ctx.db.get(membership.householdId);
  if (
    !household ||
    household.ownerId !== membership.userId ||
    household.name !== DEFAULT_HOUSEHOLD_NAME
  ) {
    return false;
  }

  const [members, categories, units, lists, pantryItems, recipes, invites] =
    await Promise.all([
      ctx.db
        .query("householdMembers")
        .withIndex("by_household", (q) => q.eq("householdId", household._id))
        .collect(),
      ctx.db
        .query("categories")
        .withIndex("by_household", (q) => q.eq("householdId", household._id))
        .collect(),
      ctx.db
        .query("units")
        .withIndex("by_household", (q) => q.eq("householdId", household._id))
        .collect(),
      ctx.db
        .query("shoppingLists")
        .withIndex("by_household", (q) => q.eq("householdId", household._id))
        .collect(),
      ctx.db
        .query("pantryItems")
        .withIndex("by_household", (q) => q.eq("householdId", household._id))
        .collect(),
      ctx.db
        .query("recipes")
        .withIndex("by_household", (q) => q.eq("householdId", household._id))
        .collect(),
      ctx.db
        .query("invites")
        .withIndex("by_household", (q) => q.eq("householdId", household._id))
        .collect(),
    ]);

  if (
    members.length !== 1 ||
    members[0]._id !== membership._id ||
    pantryItems.length !== 0 ||
    recipes.length !== 0 ||
    invites.length !== 0 ||
    lists.length !== 1
  ) {
    return false;
  }

  const restockList = lists[0];
  const listItems = await ctx.db
    .query("listItems")
    .withIndex("by_list", (q) => q.eq("listId", restockList._id))
    .collect();
  if (
    restockList.name !== "Restock list" ||
    restockList.type !== "restock" ||
    restockList.groupBy !== "category" ||
    restockList.archivedAt !== undefined ||
    listItems.length !== 0
  ) {
    return false;
  }

  const orderedCategories = categories.toSorted((a, b) => a.order - b.order);
  if (
    !categorySetMatchesDefaults(orderedCategories) &&
    !categorySetMatchesLegacyDefaults(orderedCategories)
  ) {
    return false;
  }

  const unitNames = units.map((unit) => unit.name).toSorted();
  const expectedUnitNames = [...DEFAULT_UNITS].toSorted();
  if (
    unitNames.length !== expectedUnitNames.length ||
    unitNames.some((name, index) => name !== expectedUnitNames[index])
  ) {
    return false;
  }

  for (const category of categories) await ctx.db.delete(category._id);
  for (const unit of units) await ctx.db.delete(unit._id);
  await ctx.db.delete(restockList._id);
  await ctx.db.delete(membership._id);
  await ctx.db.delete(household._id);

  return true;
}
