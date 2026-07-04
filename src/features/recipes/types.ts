export interface RecipeIngredient {
  id: string;
  name: string;
  amount: number | null;
  unit: string | null;
  categoryId: string | null;
  categoryName: string | null;
  categoryColor: string | null;
  order: number;
}

export interface Recipe {
  id: string;
  name: string;
  baseServings: number;
  ingredients: RecipeIngredient[];
  createdAt: string;
}

export interface RecipeSummary {
  id: string;
  name: string;
  ingredientCount: number;
  baseServings: number;
  topIngredients: { name: string; categoryColor: string | null }[];
}
