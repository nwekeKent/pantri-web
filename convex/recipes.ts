import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import type { Auth } from "convex/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { getMember, requireRole } from "./helpers/requireRole";
import type { Doc, Id } from "./_generated/dataModel";
import {
  getPantryByName,
  normalizeName,
  normalizeUnit,
  unitsMatch,
} from "./helpers/stock";

async function getCurrentUserId(ctx: { auth: Auth }) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new Error("Not authenticated");
  return userId;
}

async function requireCategoryInHousehold(
  ctx: MutationCtx,
  categoryId: Id<"categories"> | undefined,
  householdId: Id<"households">,
) {
  if (!categoryId) return;
  const category = await ctx.db.get(categoryId);
  if (!category || category.householdId !== householdId) {
    throw new Error("Category not found");
  }
}

// ── Queries ──

export const getRecipes = query({
  args: { householdId: v.id("households") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    await getMember(ctx, userId, args.householdId);

    const recipes = await ctx.db
      .query("recipes")
      .withIndex("by_household_created", (q) =>
        q.eq("householdId", args.householdId),
      )
      .order("desc")
      .collect();

    const result = [];
    for (const recipe of recipes) {
      const ingredients = await ctx.db
        .query("recipeIngredients")
        .withIndex("by_recipe", (q) => q.eq("recipeId", recipe._id))
        .collect();

      result.push({
        _id: recipe._id,
        _creationTime: recipe._creationTime,
        name: recipe.name,
        baseServings: recipe.baseServings,
        ingredientCount: ingredients.length,
        previewIngredients: ingredients.slice(0, 3).map((i) => i.name),
        createdAt: recipe.createdAt,
      });
    }

    return result;
  },
});

export const getRecipeDetail = query({
  args: { recipeId: v.id("recipes") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const recipe = await ctx.db.get(args.recipeId);
    if (!recipe) return null;
    await getMember(ctx, userId, recipe.householdId);

    const ingredients = await ctx.db
      .query("recipeIngredients")
      .withIndex("by_recipe", (q) => q.eq("recipeId", args.recipeId))
      .collect();

    return {
      _id: recipe._id,
      _creationTime: recipe._creationTime,
      name: recipe.name,
      baseServings: recipe.baseServings,
      ingredients: ingredients.map((i) => ({
        _id: i._id,
        name: i.name,
        amount: i.amount,
        unit: i.unit,
        categoryId: i.categoryId,
        order: i.order,
      })),
      createdAt: recipe.createdAt,
    };
  },
});

// ── Mutations ──

const ingredientInput = v.object({
  name: v.string(),
  amount: v.optional(v.number()),
  unit: v.optional(v.string()),
  categoryId: v.optional(v.id("categories")),
});

function requireNonEmpty(value: string, label: string) {
  const trimmed = value.trim();
  if (!trimmed) throw new Error(`${label} is required`);
  return trimmed;
}

function requirePositiveFinite(value: number, label: string) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be greater than 0`);
  }
}

function requireNonNegativeFinite(value: number, label: string) {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${label} must be 0 or more`);
  }
}

function validateIngredient(ingredient: {
  name: string;
  amount?: number;
}, index: number) {
  const name = requireNonEmpty(ingredient.name, `Ingredient ${index + 1} name`);
  if (ingredient.amount !== undefined) {
    requireNonNegativeFinite(ingredient.amount, `Ingredient ${index + 1} amount`);
  }
  return name;
}

export const createRecipe = mutation({
  args: {
    householdId: v.id("households"),
    name: v.string(),
    baseServings: v.number(),
    ingredients: v.array(ingredientInput),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    await requireRole(ctx, userId, args.householdId, "write");
    const name = requireNonEmpty(args.name, "Recipe name");
    requirePositiveFinite(args.baseServings, "Servings");
    if (args.ingredients.length === 0) throw new Error("Add at least one ingredient");

    const now = Date.now();
    const recipeId = await ctx.db.insert("recipes", {
      householdId: args.householdId,
      name,
      baseServings: args.baseServings,
      createdAt: now,
      createdBy: userId,
    });

    for (let i = 0; i < args.ingredients.length; i++) {
      const ing = args.ingredients[i];
      const ingredientName = validateIngredient(ing, i);
      await requireCategoryInHousehold(ctx, ing.categoryId, args.householdId);
      await ctx.db.insert("recipeIngredients", {
        recipeId,
        name: ingredientName,
        amount: ing.amount,
        unit: ing.unit,
        categoryId: ing.categoryId,
        order: i,
      });
    }

    return recipeId;
  },
});

export const editRecipe = mutation({
  args: {
    recipeId: v.id("recipes"),
    name: v.optional(v.string()),
    baseServings: v.optional(v.number()),
    ingredients: v.optional(v.array(ingredientInput)),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const recipe = await ctx.db.get(args.recipeId);
    if (!recipe) throw new Error("Recipe not found");
    await requireRole(ctx, userId, recipe.householdId, "write");

    if (args.name !== undefined) args.name = requireNonEmpty(args.name, "Recipe name");
    if (args.baseServings !== undefined) {
      requirePositiveFinite(args.baseServings, "Servings");
    }
    if (args.ingredients !== undefined && args.ingredients.length === 0) {
      throw new Error("Add at least one ingredient");
    }

    const patch: Record<string, unknown> = {};
    if (args.name !== undefined) patch.name = args.name;
    if (args.baseServings !== undefined) patch.baseServings = args.baseServings;
    if (Object.keys(patch).length > 0) {
      await ctx.db.patch(args.recipeId, patch);
    }

    if (args.ingredients !== undefined) {
      const oldIngredients = await ctx.db
        .query("recipeIngredients")
        .withIndex("by_recipe", (q) => q.eq("recipeId", args.recipeId))
        .collect();
      for (const ing of oldIngredients) {
        await ctx.db.delete(ing._id);
      }

      for (let i = 0; i < args.ingredients.length; i++) {
        const ing = args.ingredients[i];
        const ingredientName = validateIngredient(ing, i);
        await requireCategoryInHousehold(ctx, ing.categoryId, recipe.householdId);
        await ctx.db.insert("recipeIngredients", {
          recipeId: args.recipeId,
          name: ingredientName,
          amount: ing.amount,
          unit: ing.unit,
          categoryId: ing.categoryId,
          order: i,
        });
      }
    }
  },
});

export const deleteRecipe = mutation({
  args: { recipeId: v.id("recipes") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const recipe = await ctx.db.get(args.recipeId);
    if (!recipe) throw new Error("Recipe not found");
    await requireRole(ctx, userId, recipe.householdId, "write");

    const ingredients = await ctx.db
      .query("recipeIngredients")
      .withIndex("by_recipe", (q) => q.eq("recipeId", args.recipeId))
      .collect();
    for (const ing of ingredients) {
      await ctx.db.delete(ing._id);
    }
    await ctx.db.delete(args.recipeId);
  },
});

// Per-ingredient pantry coverage for a recipe at a given serving scale, so the
// push-to-list sheet can skip what the household already has.
export const getRecipePantryCoverage = query({
  args: { recipeId: v.id("recipes"), servingMultiplier: v.number() },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const recipe = await ctx.db.get(args.recipeId);
    if (!recipe) return [];
    await getMember(ctx, userId, recipe.householdId);
    requirePositiveFinite(args.servingMultiplier, "Serving multiplier");

    const ingredients = await ctx.db
      .query("recipeIngredients")
      .withIndex("by_recipe", (q) => q.eq("recipeId", args.recipeId))
      .collect();
    const pantryByName = await getPantryByName(ctx, recipe.householdId);

    return ingredients.map((ing) => {
      const needed =
        ing.amount !== undefined ? ing.amount * args.servingMultiplier : undefined;
      const pantryItem = pantryByName.get(normalizeName(ing.name));
      let status: "have" | "partial" | "missing" | "unknown" = "missing";
      if (pantryItem) {
        if (!unitsMatch(pantryItem.unit, ing.unit)) {
          // Same item tracked in a different unit — can't compare amounts.
          status = pantryItem.amount > 0 ? "unknown" : "missing";
        } else if (needed === undefined) {
          status = pantryItem.amount > 0 ? "have" : "missing";
        } else if (pantryItem.amount >= needed) {
          status = "have";
        } else if (pantryItem.amount > 0) {
          status = "partial";
        }
      }
      return {
        ingredientId: ing._id,
        name: ing.name,
        needed,
        unit: ing.unit,
        status,
        pantryAmount: pantryItem?.amount,
        pantryUnit: pantryItem?.unit,
      };
    });
  },
});

export const addListItemsFromRecipe = mutation({
  args: {
    listId: v.id("shoppingLists"),
    recipeId: v.id("recipes"),
    servingMultiplier: v.number(),
    // Restrict the push to these ingredients; omit to push all of them.
    ingredientIds: v.optional(v.array(v.id("recipeIngredients"))),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const recipe = await ctx.db.get(args.recipeId);
    if (!recipe) throw new Error("Recipe not found");
    await requireRole(ctx, userId, recipe.householdId, "write");

    const list = await ctx.db.get(args.listId);
    if (!list) throw new Error("List not found");
    if (list.householdId !== recipe.householdId) {
      throw new Error("List not found");
    }
    if (list.archivedAt) {
      throw new Error("Archived lists are read-only");
    }
    requirePositiveFinite(args.servingMultiplier, "Serving multiplier");

    const allowed = args.ingredientIds ? new Set<string>(args.ingredientIds) : null;
    const ingredients = (
      await ctx.db
        .query("recipeIngredients")
        .withIndex("by_recipe", (q) => q.eq("recipeId", args.recipeId))
        .collect()
    ).filter((ing) => !allowed || allowed.has(ing._id));

    // Combine duplicate ingredients (same name and unit) within the recipe.
    const merged = new Map<
      string,
      {
        name: string;
        amount: number;
        unit?: string;
        categoryId?: Id<"categories">;
      }
    >();
    for (const ing of ingredients) {
      const key = `${normalizeName(ing.name)}|${normalizeUnit(ing.unit) ?? ""}`;
      const scaledAmount =
        ing.amount !== undefined ? ing.amount * args.servingMultiplier : 0;

      const existing = merged.get(key);
      if (existing) {
        existing.amount += scaledAmount;
      } else {
        merged.set(key, {
          name: ing.name,
          amount: scaledAmount,
          unit: ing.unit,
          categoryId: ing.categoryId,
        });
      }
    }

    // Unticked rows already on the list, keyed the same way, so pushing a
    // recipe twice (or two recipes sharing an ingredient) bumps amounts
    // instead of adding duplicate rows.
    const existingRows = new Map<string, Doc<"listItems">>();
    const listRows = await ctx.db
      .query("listItems")
      .withIndex("by_list", (q) => q.eq("listId", args.listId))
      .collect();
    for (const row of listRows) {
      if (row.ticked) continue;
      const key = `${normalizeName(row.name)}|${normalizeUnit(row.unit) ?? ""}`;
      if (!existingRows.has(key)) existingRows.set(key, row);
    }

    const pantryByName = await getPantryByName(ctx, recipe.householdId);
    const now = Date.now();
    let added = 0;
    let updated = 0;
    for (const [key, item] of merged) {
      const existingRow = existingRows.get(key);
      if (existingRow) {
        if (item.amount > 0) {
          await ctx.db.patch(existingRow._id, {
            amount: (existingRow.amount ?? 0) + item.amount,
          });
        }
        updated += 1;
        continue;
      }

      // Link to the matching pantry item so finishing the shopping trip
      // restocks it.
      const pantryItem = pantryByName.get(normalizeName(item.name));
      const linked =
        pantryItem && unitsMatch(pantryItem.unit, item.unit)
          ? pantryItem
          : undefined;

      await ctx.db.insert("listItems", {
        listId: args.listId,
        name: item.name,
        categoryId: item.categoryId ?? linked?.categoryId,
        amount: item.amount || undefined,
        unit: item.unit,
        ticked: false,
        tickedAt: undefined,
        origin: "recipe",
        pantryItemId: linked?._id,
        recipeId: args.recipeId,
        addedAt: now,
        addedBy: userId,
      });
      added += 1;
    }

    return { added, updated };
  },
});
