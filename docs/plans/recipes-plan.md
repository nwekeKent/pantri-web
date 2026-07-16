# Recipes Module Implementation Plan

## Current State
- Schema exists: `recipes` and `recipeIngredients` tables
- Route exists: `/app/recipes` but imports a non-existent feature
- No backend queries/mutations for recipes
- No frontend components, hooks, or pages

## Why Two Tables?

`recipes` holds the recipe header (name, baseServings, householdId). `recipeIngredients` holds each ingredient line (name, amount, unit, categoryId, order). This is a one-to-many relationship.

Separate tables are necessary because:
- **Query efficiency**: We can fetch recipe summaries (names + counts) without loading full ingredient arrays
- **Ordering**: The `order` field lets us preserve drag-reorder sequence
- **Independent querying**: We can query ingredients by recipeId index without loading the parent
- **Data integrity**: Convex doesn't support nested object arrays well for mutation patterns

## Backend (convex/recipes.ts)

### Queries
| Function | Args | Returns | Auth |
|---|---|---|---|
| `getRecipes(householdId)` | `householdId: Id<"households">` | `Recipe[]` with `ingredientCount` and `previewIngredients` (first 3) | Member read |
| `getRecipeDetail(recipeId)` | `recipeId: Id<"recipes">` | Recipe + all ingredients ordered by `order` | Member read |

### Mutations
| Function | Args | Auth | Behaviour |
|---|---|---|---|
| `createRecipe` | `householdId, name, baseServings, ingredients[]` | Editor+ | Insert recipe then bulk insert ingredients with `order` index |
| `editRecipe` | `recipeId, name?, baseServings?, ingredients[]` | Editor+ | Patch recipe, delete old ingredients, re-insert new ones |
| `deleteRecipe` | `recipeId` | Editor+ | Delete recipe + cascade delete ingredients |
| `addListItemsFromRecipe` | `listId, recipeId, servingMultiplier` | Editor+ | Scale amounts, merge duplicates by summing, tag `origin: "recipe"` |

**Note**: No `duplicateRecipe` mutation. Duplicate is a frontend flow that opens the New Recipe sheet pre-filled.

## Frontend (`src/features/recipes/`)

### Types (`types.ts`)
```typescript
interface Recipe {
  _id: string;
  name: string;
  baseServings: number;
  ingredientCount: number;
  previewIngredients: string[]; // first 3 names
  createdAt: number;
}

interface RecipeDetail extends Recipe {
  ingredients: RecipeIngredient[];
}

interface RecipeIngredient {
  _id: string;
  name: string;
  amount?: number;
  unit?: string;
  categoryId?: string;
  order: number;
}
```

### API Hooks (`api/`)
- `useRecipes(householdId)` → returns `Recipe[]` with counts/previews
- `useRecipeDetail(recipeId)` → returns `RecipeDetail`
- `useCreateRecipe()` → mutation
- `useEditRecipe()` → mutation
- `useDeleteRecipe()` → mutation
- `usePushToList()` → `addListItemsFromRecipe` mutation

### Pages
- **`pages/recipes-page.tsx`** — Grid of recipe cards (2-col desktop, 1-col mobile), search input, "New recipe" button
- **`pages/recipe-detail-page.tsx`** — Full recipe view with ingredients list, servings, push-to-list CTA

### Components
- **`components/recipe-card.tsx`** — Card layout:
  - Name (bold)
  - Meta row: `{ingredientCount} ingredients · Serves {baseServings}`
  - Preview row: `Ingredient 1, Ingredient 2, Ingredient 3 +{n} more`
  - **Ellipsis (⋯) button** → `<DropdownMenu>` with:
    - Edit (Pencil icon)
    - Duplicate (Copy icon)
    - Push to list (Shopping cart icon)
    - Separator
    - Delete (Trash icon, destructive variant)
- **`components/new-recipe-sheet.tsx`** — Bottom sheet for creating/editing recipes. Accepts optional `duplicateOf` prop:
  - If `duplicateOf` is set: fetches recipe detail, pre-fills form with `{name} copy` and all ingredients
  - If `recipeId` is set: fetches recipe detail for editing
  - Otherwise: blank form for new recipe
  - Fieldarray for ingredients (name, amount, unit, category)
  - Save calls `createRecipe` or `editRecipe`
- **`components/push-to-list-sheet.tsx`** — Bottom sheet for pushing to list (future, not in this pass)

### Sheet Flow: Duplicate
When user taps "Duplicate" from the recipe card dropdown:
1. Close dropdown
2. Open `new-recipe` sheet with `duplicateOf: recipeId` prop
3. Sheet fetches `getRecipeDetail(duplicateOf)`
4. Form pre-fills: name = `"{originalName} copy"`, baseServings = original, ingredients = all original ingredients
5. User can edit anything, then tap "Save" → calls `createRecipe` with the (possibly modified) data
6. Or tap "Cancel" → sheet closes, no mutation fired

### Hooks
- `hooks/use-recipes.ts` — Wraps `useRecipes` + search filter logic
- `hooks/use-recipe-mutations.ts` — Wraps all mutation hooks with `useCallback`

### Routes
- `/app/recipes` → `RecipesPage` (grid + search)
- `/app/recipes/$recipeId` → `RecipeDetailPage` (future)
- `/app/recipes/$recipeId/edit` → edit modal (future)
- `/app/recipes/$recipeId/push` → push flow modal (future)

## Design Decisions

1. **Card actions via DropdownMenu** — compact quick actions instead of full bottom sheet
2. **Preview ingredients** — backend returns first 3 names; no full array for grid view
3. **Duplicate via New Recipe sheet** — no immediate clone; user gets a chance to edit before saving
4. **Push to list** — for first pass, simple sheet to choose list and confirm. 3-step wizard later.
5. **Auth** — mutations require editor/owner. Viewers see cards but dropdown is hidden or read-only.

## Open Questions
- Inline search: client-side filter or backend?
- Push-to-list: default to restock list or remember last-used?

## Implementation Order
1. Backend: `convex/recipes.ts`
2. Frontend types + API hooks
3. `RecipeCard` with dropdown
4. `NewRecipeSheet` with fieldarray
5. `RecipesPage` with grid + search
6. Wire `/app/recipes` route
7. Test flows
