export interface RecipeIngredient {
  _id: string;
  name: string;
  amount?: number;
  unit?: string;
  categoryId?: string;
  order: number;
}

export interface RecipeSummary {
  _id: string;
  _creationTime: number;
  name: string;
  baseServings: number;
  ingredientCount: number;
  previewIngredients: string[];
  createdAt: number;
}

export interface Recipe extends RecipeSummary {
  ingredients: RecipeIngredient[];
}
