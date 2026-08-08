import { useDeferredValue, useMemo, useState } from "react";
import { useHousehold } from "@/hooks/use-household";
import { usePantryItems } from "@/features/pantry";
import { useRecipes } from "@/features/recipes";
import { useAllListItems } from "@/features/lists";

export type GlobalSearchResultType = "pantryItem" | "recipe" | "shoppingListItem";

export type GlobalSearchResult = {
  id: string;
  type: GlobalSearchResultType;
  title: string;
  subtitle: string;
  href: string;
};

export type GlobalSearchGroup = {
  label: string;
  results: GlobalSearchResult[];
};

const RESULT_LIMIT = 6;

export function useGlobalSearch(enabled = true) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const normalizedQuery = deferredQuery.trim().toLowerCase();
  const { household, isLoading: householdLoading } = useHousehold();
  const hasQuery = normalizedQuery.length > 0;
  const shouldSearch = enabled && hasQuery;
  const householdId = shouldSearch ? household?._id : undefined;
  const { items: pantryItems, isLoading: pantryLoading } = usePantryItems(householdId);
  const { recipes, isLoading: recipesLoading } = useRecipes(householdId);
  const { items: listItems, isLoading: listItemsLoading } = useAllListItems(householdId);

  const groups = useMemo<GlobalSearchGroup[]>(() => {
    if (!normalizedQuery) {
      return [];
    }

    const pantryResults = pantryItems
      .map((item) => ({
        result: {
          id: item._id,
          type: "pantryItem" as const,
          title: item.name,
          subtitle: `Pantry item${item.unit ? ` · ${item.amount} ${item.unit}` : ` · ${item.amount}`}`,
          href: `/app/${item.categoryId}`,
        },
        rank: getRank(normalizedQuery, item.name),
      }))
      .filter((entry) => entry.rank !== null)
      .sort(compareRankedResults)
      .slice(0, RESULT_LIMIT)
      .map((entry) => entry.result);

    const recipeResults = recipes
      .map((recipe) => {
        const subtitle = recipe.previewIngredients.length
          ? recipe.previewIngredients.join(", ")
          : `${recipe.ingredientCount} ingredients`;
        return {
          result: {
            id: recipe._id,
            type: "recipe" as const,
            title: recipe.name,
            subtitle,
            href: `/app/recipes/${recipe._id}`,
          },
          rank: getRank(normalizedQuery, recipe.name, subtitle),
        };
      })
      .filter((entry) => entry.rank !== null)
      .sort(compareRankedResults)
      .slice(0, RESULT_LIMIT)
      .map((entry) => entry.result);

    const listItemResults = listItems
      .map((item) => ({
        result: {
          id: item._id,
          type: "shoppingListItem" as const,
          title: item.name,
          subtitle: item.ticked ? "Shopping list item · ticked" : "Shopping list item",
          href: `/app/shopping-lists/${item.listId}`,
        },
        rank: getRank(normalizedQuery, item.name),
      }))
      .filter((entry) => entry.rank !== null)
      .sort(compareRankedResults)
      .slice(0, RESULT_LIMIT)
      .map((entry) => entry.result);

    return [
      { label: "Pantry", results: pantryResults },
      { label: "Recipes", results: recipeResults },
      { label: "Shopping list items", results: listItemResults },
    ];
  }, [listItems, normalizedQuery, pantryItems, recipes]);

  return {
    query,
    setQuery,
    groups,
    hasQuery,
    isLoading:
      shouldSearch &&
      (householdLoading || pantryLoading || recipesLoading || listItemsLoading),
  };
}

function getRank(query: string, title: string, subtitle = "") {
  const normalizedTitle = title.toLowerCase();
  const normalizedSubtitle = subtitle.toLowerCase();

  if (normalizedTitle === query) return 0;
  if (normalizedTitle.startsWith(query)) return 1;
  if (normalizedTitle.includes(query)) return 2;
  if (normalizedSubtitle.includes(query)) return 3;
  return null;
}

function compareRankedResults<T extends { rank: number | null; result: GlobalSearchResult }>(
  a: T,
  b: T,
) {
  return (a.rank ?? 99) - (b.rank ?? 99) || a.result.title.localeCompare(b.result.title);
}
