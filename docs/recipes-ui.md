# Recipes Module — UI Implementation Plan

## Overview

The Recipes module stores household recipes as ingredient lists with base serving sizes. No cooking steps, no method, no photos. Recipes can be pushed to shopping lists with scaled quantities.

## Pages

### `/app/recipes` — Recipes Root

**Layout**: `flex flex-col gap-5 pb-24`

**Sections**:
1. **Header** — "Saved recipes" title + "New recipe" button (opens `new-recipe` sheet)
2. **Recipe cards** — vertical stack of `RecipeCard` components
3. **Empty state** — `RecipesEmpty` when no recipes exist

### Sheets (not routes)

Per Architecture.md, all modals are sheets managed via `useSheetStore`.

| Sheet | Key | Purpose |
|---|---|---|
| New recipe | `new-recipe` | Create a new recipe with name, servings, ingredients |
| Recipe options | `recipe-options` | Edit / Duplicate / Delete actions for a recipe |
| Push to list | `push-to-list` | 3-step flow: servings → list → confirm |
| Confirm delete | `confirm-delete-recipe` | Delete confirmation |

## Data Model (UI phase)

```ts
interface RecipeIngredient {
  id: string;
  name: string;
  amount: number | null;
  unit: string | null;
  categoryId: string | null;
  categoryName: string | null;
  categoryColor: string | null;
  order: number;
}

interface Recipe {
  id: string;
  name: string;
  baseServings: number;
  ingredients: RecipeIngredient[];
  createdAt: string;
}

interface RecipeSummary {
  id: string;
  name: string;
  ingredientCount: number;
  baseServings: number;
  topIngredients: { name: string; categoryColor: string | null }[];
}
```

## Components

### `RecipeCard`
- **Props**: `recipe: RecipeSummary`, `index: number`
- **Layout**: Rounded card with border, padding 16px
- **Sections**:
  - Title row: recipe name (left) + options button (right, opens `recipe-options` sheet)
  - Subtitle: `{ingredientCount} ingredients · base {baseServings} servings`
  - Ingredient tags: first 3 ingredients as colored pills, then `+N more`
  - Action bar: Edit | Duplicate | Push to list (3 buttons in a row)
- **Motion**: `initial={{ opacity: 0, y: 16 }}`, staggered delay

### `NewRecipeSheet`
- **Key**: `new-recipe`
- **Snap**: `[0.92]`
- **Fields**:
  - Recipe name (text input)
  - Base servings (number with +/- stepper)
  - Ingredients list (fieldarray-style add/remove)
  - Each ingredient: name, amount, unit, category
- **Actions**: Cancel (close), Save (creates recipe, closes)

### `RecipeOptionsSheet`
- **Key**: `recipe-options`
- **Snap**: `[0.42]`
- **Actions**: Edit (opens `new-recipe` with prefill), Duplicate, Delete (opens `confirm-delete-recipe`)

### `PushToListSheet`
- **Key**: `push-to-list`
- **Snap**: `[0.92]`
- **3-step flow**:
  1. Adjust servings — number input, live scaled preview
  2. Choose list — dropdown of existing lists
  3. Confirm — summary, merge warnings

## Design System Compliance

- **Tokens**: `bg-background`, `text-foreground`, `text-para`, `bg-card`, `border-border`, `text-primary`, `bg-primary`
- **Typography**: Bricolage Grotesk (headings), Work Sans (body)
- **Motion**: Staggered card entrance, spring for interactive elements
- **Icons**: `@hugeicons/core-free-icons` via `<Icon />` wrapper
- **Card style**: `rounded-2xl border border-border bg-card`
- **Ingredient tags**: `rounded-full border px-2 py-0.5 text-[11px]` with category-colored left border

## Mock Data

3 recipes:
1. **Jollof rice** — 12 ingredients, base 4 servings
2. **Egusi soup** — 9 ingredients, base 6 servings
3. **Pancakes** — 6 ingredients, base 2 servings

## Implementation Order

1. Types + mock data
2. Hooks (stubs)
3. `RecipesPage` + `RecipeCard`
4. `NewRecipeSheet`
5. `RecipeOptionsSheet`
6. `PushToListSheet` (basic)
7. Wire routes + `SheetManager`
8. Build + verify
