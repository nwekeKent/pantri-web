import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

// Schema is the locked source of truth — see docs/plans/schema-review.md for
// decisions. Refinements vs the original plan are inline-commented.

export default defineSchema({
  ...authTables,

  // ── Application tables ──

  users: defineTable({
    name: v.optional(v.string()),
    image: v.optional(v.string()),
    email: v.optional(v.string()),
    emailVerificationTime: v.optional(v.number()),
    phone: v.optional(v.string()),
    phoneVerificationTime: v.optional(v.number()),
    isAnonymous: v.optional(v.boolean()),
  })
    .index("email", ["email"])
    .index("phone", ["phone"]),

  households: defineTable({
    name: v.string(),
    ownerId: v.id("users"),
    createdAt: v.number(),
  }).index("by_owner", ["ownerId"]),

  householdMembers: defineTable({
    householdId: v.id("households"),
    userId: v.id("users"),
    role: v.union(
      v.literal("owner"),
      v.literal("editor"),
      v.literal("viewer"),
    ),
    joinedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_household", ["householdId"]),

  invites: defineTable({
    householdId: v.id("households"),
    code: v.string(),
    role: v.union(v.literal("editor"), v.literal("viewer")),
    createdBy: v.id("users"),
    createdAt: v.number(),
    expiresAt: v.number(),
    usedBy: v.optional(v.id("users")),
    usedAt: v.optional(v.number()),
  })
    .index("by_code", ["code"])
    .index("by_household", ["householdId"]),

  categories: defineTable({
    householdId: v.id("households"),
    name: v.string(),
    emoji: v.string(),
    color: v.string(),
    isDefault: v.boolean(),
    order: v.number(),
  })
    .index("by_household", ["householdId"])
    .index("by_household_order", ["householdId", "order"]),

  customUnits: defineTable({
    householdId: v.id("households"),
    name: v.string(),
  }).index("by_household", ["householdId"]),

  pantryItems: defineTable({
    householdId: v.id("households"),
    name: v.string(),
    categoryId: v.id("categories"),
    amount: v.number(),
    unit: v.optional(v.string()),
    threshold: v.number(),
    autoRestock: v.boolean(),
    expiryDate: v.optional(v.number()),
    addedAt: v.number(),
    addedBy: v.id("users"),
  })
    .index("by_household", ["householdId"])
    .index("by_household_category", ["householdId", "categoryId"]),

  shoppingLists: defineTable({
    householdId: v.id("households"),
    name: v.string(),
    type: v.union(v.literal("restock"), v.literal("custom")),
    groupBy: v.union(v.literal("category"), v.literal("aisle")),
    createdAt: v.number(),
    archivedAt: v.optional(v.number()),
  })
    .index("by_household", ["householdId"])
    .index("by_household_type", ["householdId", "type"]),

  listItems: defineTable({
    listId: v.id("shoppingLists"),
    name: v.string(),
    categoryId: v.optional(v.id("categories")),
    amount: v.optional(v.number()),
    unit: v.optional(v.string()),
    ticked: v.boolean(),
    tickedAt: v.optional(v.number()),
    origin: v.union(
      v.literal("auto"),
      v.literal("recipe"),
      v.literal("manual"),
    ),
    pantryItemId: v.optional(v.id("pantryItems")),
    recipeId: v.optional(v.id("recipes")),
    addedAt: v.number(),
    addedBy: v.optional(v.id("users")),
  })
    .index("by_list", ["listId"])
    .index("by_pantryItem", ["pantryItemId"]),

  recipes: defineTable({
    householdId: v.id("households"),
    name: v.string(),
    baseServings: v.number(),
    createdAt: v.number(),
    createdBy: v.id("users"),
  })
    .index("by_household", ["householdId"])
    .index("by_household_created", ["householdId", "createdAt"]),

  recipeIngredients: defineTable({
    recipeId: v.id("recipes"),
    name: v.string(),
    amount: v.optional(v.number()),
    unit: v.optional(v.string()),
    categoryId: v.optional(v.id("categories")),
    order: v.number(),
  }).index("by_recipe", ["recipeId"]),
});