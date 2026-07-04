import { getRecipes } from "../data";

export function useRecipes() {
  return { recipes: getRecipes() };
}
