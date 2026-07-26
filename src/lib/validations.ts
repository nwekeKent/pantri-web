import { z } from "zod";

// ── Auth ──

export const emailAuthSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
});

export type EmailAuthFormValues = z.infer<typeof emailAuthSchema>;

// ── Categories ──

export const categorySchema = z.object({
  name: z.string().trim().min(1, "Category name is required"),
  emoji: z.string().trim().min(1, "Emoji is required"),
  color: z
    .string()
    .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Invalid hex color"),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;

// ── Pantry Items ──

export const pantryItemSchema = z.object({
  name: z.string().trim().min(1, "Item name is required"),
  categoryId: z.string().min(1, "Category is required"),
  amount: z.number().min(0, "Amount must be 0 or more"),
  unit: z.string().nullable().optional(),
  threshold: z.number().min(0, "Threshold must be 0 or more"),
  autoRestock: z.boolean(),
});

export type PantryItemFormValues = z.infer<typeof pantryItemSchema>;

export const addMultiplePantryItemsSchema = z.object({
  items: z.array(pantryItemSchema).min(1, "Add at least one item"),
});

export type AddMultiplePantryItemsFormValues = z.infer<
  typeof addMultiplePantryItemsSchema
>;

// ── Shopping Lists ──

export const listTypeSchema = z.enum(["restock", "custom"]);
export const groupBySchema = z.enum(["category", "aisle"]);
export const listOriginSchema = z.enum(["auto", "recipe", "manual"]);

export const shoppingListSchema = z.object({
  name: z.string().trim().min(1, "List name is required"),
  type: listTypeSchema.optional().default("custom"),
  groupBy: groupBySchema.optional().default("category"),
});

export type ShoppingListFormValues = z.infer<typeof shoppingListSchema>;
export type ShoppingListFormInput = z.input<typeof shoppingListSchema>;

export const householdNameSchema = z.object({
  name: z.string().trim().min(1, "Household name is required"),
});

export type HouseholdNameFormValues = z.infer<typeof householdNameSchema>;

export const listItemSchema = z.object({
  name: z.string().trim().min(1, "Item name is required"),
  categoryId: z.string().nullable().optional(),
  amount: z.coerce.number().min(0).nullable().optional(),
  unit: z.string().nullable().optional(),
});

export type ListItemFormValues = z.infer<typeof listItemSchema>;

// ── Recipes ──

export const recipeIngredientSchema = z.object({
  name: z.string().trim().min(1, "Ingredient name is required"),
  amount: z.coerce.number().min(0).nullable().optional(),
  unit: z.string().nullable().optional(),
  categoryId: z.string().nullable().optional(),
});

export type RecipeIngredientFormValues = z.infer<typeof recipeIngredientSchema>;

export const recipeSchema = z.object({
  name: z.string().trim().min(1, "Recipe name is required"),
  baseServings: z.coerce.number().int().min(1, "Servings must be at least 1"),
  ingredients: z.array(recipeIngredientSchema).min(1, "Add at least one ingredient"),
});

export type RecipeFormValues = z.infer<typeof recipeSchema>;

// ── Profile ──

export const profileSchema = z.object({
  displayName: z.string().trim().min(1, "Display name is required"),
  avatar: z.string().url("Must be a valid URL").nullable().optional(),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;

// ── Invite ──

export const inviteSchema = z.object({
  role: z.enum(["owner", "editor", "viewer"]),
  expiryDays: z.coerce.number().int().min(1).max(30).default(7),
});

export type InviteFormValues = z.infer<typeof inviteSchema>;
