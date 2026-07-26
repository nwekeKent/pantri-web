import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import type { Auth } from "convex/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { getMember, requireRole } from "./helpers/requireRole";
import type { Id } from "./_generated/dataModel";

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

export const addListItemsFromRecipe = mutation({
  args: {
    listId: v.id("shoppingLists"),
    recipeId: v.id("recipes"),
    servingMultiplier: v.number(),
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

    const ingredients = await ctx.db
      .query("recipeIngredients")
      .withIndex("by_recipe", (q) => q.eq("recipeId", args.recipeId))
      .collect();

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
      const key = ing.name.toLowerCase();
      const scaledAmount =
        ing.amount !== undefined
          ? ing.amount * args.servingMultiplier
          : 0;

      const existing = merged.get(key);
      if (existing) {
        existing.amount += scaledAmount;
      } else {
        merged.set(key, {
          name: ing.name,
          amount: scaledAmount,
          unit: ing.unit,
          categoryId: ing.categoryId
            ? ing.categoryId
            : undefined,
        });
      }
    }

    const now = Date.now();
    for (const [, item] of merged) {
      await ctx.db.insert("listItems", {
        listId: args.listId,
        name: item.name,
        categoryId: item.categoryId,
        amount: item.amount || undefined,
        unit: item.unit,
        ticked: false,
        tickedAt: undefined,
        origin: "recipe",
        pantryItemId: undefined,
        recipeId: args.recipeId,
        addedAt: now,
        addedBy: userId,
      });
    }
  },
});
