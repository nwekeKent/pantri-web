import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalMutation } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import type { MutationCtx } from "./_generated/server";

const BATCH_SIZE = 50;

const deletionPhase = v.union(
  v.literal("lists"),
  v.literal("recipes"),
  v.literal("pantryItems"),
  v.literal("categories"),
  v.literal("units"),
  v.literal("invites"),
  v.literal("memberships"),
  v.literal("household"),
);

type DeletionPhase =
  | "lists"
  | "recipes"
  | "pantryItems"
  | "categories"
  | "units"
  | "invites"
  | "memberships"
  | "household";

async function scheduleNext(
  ctx: MutationCtx,
  householdId: Id<"households">,
  phase: DeletionPhase,
) {
  await ctx.scheduler.runAfter(
    0,
    internal.householdDeletion.deleteHouseholdBatch,
    { householdId, phase },
  );
}

export const deleteHouseholdBatch = internalMutation({
  args: {
    householdId: v.id("households"),
    phase: deletionPhase,
  },
  handler: async (ctx, args): Promise<null> => {
    switch (args.phase) {
      case "lists": {
        const list = await ctx.db
          .query("shoppingLists")
          .withIndex("by_household", (q) =>
            q.eq("householdId", args.householdId),
          )
          .first();
        if (!list) {
          await scheduleNext(ctx, args.householdId, "recipes");
          return null;
        }

        const items = await ctx.db
          .query("listItems")
          .withIndex("by_list", (q) => q.eq("listId", list._id))
          .take(BATCH_SIZE);
        if (items.length > 0) {
          for (const item of items) await ctx.db.delete(item._id);
        } else {
          await ctx.db.delete(list._id);
        }
        await scheduleNext(ctx, args.householdId, "lists");
        return null;
      }

      case "recipes": {
        const recipe = await ctx.db
          .query("recipes")
          .withIndex("by_household", (q) =>
            q.eq("householdId", args.householdId),
          )
          .first();
        if (!recipe) {
          await scheduleNext(ctx, args.householdId, "pantryItems");
          return null;
        }

        const ingredients = await ctx.db
          .query("recipeIngredients")
          .withIndex("by_recipe", (q) => q.eq("recipeId", recipe._id))
          .take(BATCH_SIZE);
        if (ingredients.length > 0) {
          for (const ingredient of ingredients) {
            await ctx.db.delete(ingredient._id);
          }
        } else {
          await ctx.db.delete(recipe._id);
        }
        await scheduleNext(ctx, args.householdId, "recipes");
        return null;
      }

      case "pantryItems": {
        const items = await ctx.db
          .query("pantryItems")
          .withIndex("by_household", (q) =>
            q.eq("householdId", args.householdId),
          )
          .take(BATCH_SIZE);
        for (const item of items) await ctx.db.delete(item._id);
        await scheduleNext(
          ctx,
          args.householdId,
          items.length > 0 ? "pantryItems" : "categories",
        );
        return null;
      }

      case "categories": {
        const categories = await ctx.db
          .query("categories")
          .withIndex("by_household", (q) =>
            q.eq("householdId", args.householdId),
          )
          .take(BATCH_SIZE);
        for (const category of categories) await ctx.db.delete(category._id);
        await scheduleNext(
          ctx,
          args.householdId,
          categories.length > 0 ? "categories" : "units",
        );
        return null;
      }

      case "units": {
        const units = await ctx.db
          .query("units")
          .withIndex("by_household", (q) =>
            q.eq("householdId", args.householdId),
          )
          .take(BATCH_SIZE);
        for (const unit of units) await ctx.db.delete(unit._id);
        await scheduleNext(
          ctx,
          args.householdId,
          units.length > 0 ? "units" : "invites",
        );
        return null;
      }

      case "invites": {
        const invites = await ctx.db
          .query("invites")
          .withIndex("by_household", (q) =>
            q.eq("householdId", args.householdId),
          )
          .take(BATCH_SIZE);
        for (const invite of invites) await ctx.db.delete(invite._id);
        await scheduleNext(
          ctx,
          args.householdId,
          invites.length > 0 ? "invites" : "memberships",
        );
        return null;
      }

      case "memberships": {
        const memberships = await ctx.db
          .query("householdMembers")
          .withIndex("by_household", (q) =>
            q.eq("householdId", args.householdId),
          )
          .take(BATCH_SIZE);
        for (const membership of memberships) {
          await ctx.db.delete(membership._id);
        }
        await scheduleNext(
          ctx,
          args.householdId,
          memberships.length > 0 ? "memberships" : "household",
        );
        return null;
      }

      case "household": {
        const household = await ctx.db.get(args.householdId);
        if (household) await ctx.db.delete(household._id);
        return null;
      }
    }
  },
});
