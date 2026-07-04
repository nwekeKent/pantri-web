import type { Recipe, RecipeSummary, RecipeIngredient } from "./types";

const CATEGORY_COLORS: Record<string, string> = {
  Produce: "#34D399",
  Dairy: "#60A5FA",
  Grains: "#A78BFA",
  Proteins: "#F87171",
  Condiments: "#FBBF24",
  Baking: "#FB923C",
  Beverages: "#818CF8",
  Frozen: "#2DD4BF",
};

function makeIngredient(
  id: string,
  name: string,
  category: string,
  amount: number | null,
  unit: string | null,
  order: number,
): RecipeIngredient {
  return {
    id,
    name,
    amount,
    unit,
    categoryId: category.toLowerCase(),
    categoryName: category,
    categoryColor: CATEGORY_COLORS[category] ?? "#94A3B8",
    order,
  };
}

export const mockRecipes: Recipe[] = [
  {
    id: "recipe-1",
    name: "Jollof rice",
    baseServings: 4,
    createdAt: "2025-01-10",
    ingredients: [
      makeIngredient("r1-i1", "Long grain rice", "Grains", 500, "g", 0),
      makeIngredient("r1-i2", "Plum tomatoes", "Produce", 4, "pcs", 1),
      makeIngredient("r1-i3", "Tomato paste", "Condiments", 2, "tbsp", 2),
      makeIngredient("r1-i4", "Chicken stock", "Beverages", 500, "ml", 3),
      makeIngredient("r1-i5", "Vegetable oil", "Condiments", 3, "tbsp", 4),
      makeIngredient("r1-i6", "Seasoning cubes", "Condiments", 2, "pcs", 5),
      makeIngredient("r1-i7", "Onions", "Produce", 2, null, 6),
      makeIngredient("r1-i8", "Garlic", "Produce", 3, "cloves", 7),
      makeIngredient("r1-i9", "Ginger", "Produce", 1, "thumb", 8),
      makeIngredient("r1-i10", "Scotch bonnet", "Produce", 2, null, 9),
      makeIngredient("r1-i11", "Thyme", "Condiments", 1, "tsp", 10),
      makeIngredient("r1-i12", "Bay leaves", "Condiments", 2, null, 11),
    ],
  },
  {
    id: "recipe-2",
    name: "Egusi soup",
    baseServings: 6,
    createdAt: "2025-01-08",
    ingredients: [
      makeIngredient("r2-i1", "Egusi seeds", "Grains", 200, "g", 0),
      makeIngredient("r2-i2", "Spinach", "Produce", 2, "bunches", 1),
      makeIngredient("r2-i3", "Palm oil", "Condiments", 100, "ml", 2),
      makeIngredient("r2-i4", "Stock fish", "Proteins", 100, "g", 3),
      makeIngredient("r2-i5", "Crayfish", "Proteins", 50, "g", 4),
      makeIngredient("r2-i6", "Onions", "Produce", 1, null, 5),
      makeIngredient("r2-i7", "Pepper", "Produce", 3, null, 6),
      makeIngredient("r2-i8", "Seasoning cubes", "Condiments", 3, "pcs", 7),
      makeIngredient("r2-i9", "Goat meat", "Proteins", 500, "g", 8),
    ],
  },
  {
    id: "recipe-3",
    name: "Pancakes",
    baseServings: 2,
    createdAt: "2025-01-05",
    ingredients: [
      makeIngredient("r3-i1", "Flour", "Baking", 150, "g", 0),
      makeIngredient("r3-i2", "Milk", "Dairy", 200, "ml", 1),
      makeIngredient("r3-i3", "Eggs", "Dairy", 2, null, 2),
      makeIngredient("r3-i4", "Butter", "Dairy", 30, "g", 3),
      makeIngredient("r3-i5", "Sugar", "Baking", 20, "g", 4),
      makeIngredient("r3-i6", "Baking powder", "Baking", 1, "tsp", 5),
    ],
  },
];

export function getRecipes(): RecipeSummary[] {
  return mockRecipes.map((recipe) => ({
    id: recipe.id,
    name: recipe.name,
    ingredientCount: recipe.ingredients.length,
    baseServings: recipe.baseServings,
    topIngredients: recipe.ingredients.slice(0, 3).map((i) => ({
      name: i.name,
      categoryColor: i.categoryColor,
    })),
  }));
}

export function getRecipeById(id: string): Recipe | undefined {
  return mockRecipes.find((r) => r.id === id);
}
