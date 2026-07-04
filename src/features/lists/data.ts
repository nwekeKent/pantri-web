import type { ShoppingList, ListSummary, ListItem } from "./types";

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

function makeItem(
  id: string,
  name: string,
  category: string,
  amount: number | null,
  unit: string | null,
  ticked: boolean,
  origin: ListItem["origin"],
  recipeName?: string,
): ListItem {
  return {
    id,
    name,
    categoryId: category.toLowerCase(),
    categoryName: category,
    categoryColor: CATEGORY_COLORS[category] ?? "#94A3B8",
    amount,
    unit,
    ticked,
    origin,
    recipeName: recipeName ?? null,
  };
}

export const mockLists: ShoppingList[] = [
  {
    id: "monthly-1",
    name: "Monthly restock",
    type: "monthly",
    groupBy: "category",
    createdAt: "2025-01-01",
    archivedAt: null,
    items: [
      makeItem("m1", "Tomatoes", "Produce", 4, null, true, "manual"),
      makeItem("m2", "Spinach", "Produce", 1, "bag", false, "auto"),
      makeItem("m3", "Onions", "Produce", 3, null, false, "auto"),
      makeItem("m4", "Milk", "Dairy", 2, "L", true, "manual"),
      makeItem("m5", "Eggs", "Dairy", 6, null, false, "auto"),
      makeItem("m6", "Butter", "Dairy", 1, null, false, "auto"),
      makeItem("m7", "Rice", "Grains", 1, "kg", true, "recipe", "Stir Fry"),
      makeItem(
        "m8",
        "Chicken",
        "Proteins",
        500,
        "g",
        false,
        "recipe",
        "Stir Fry",
      ),
    ],
  },
  {
    id: "custom-1",
    name: "Weekend BBQ",
    type: "custom",
    groupBy: "category",
    createdAt: "2025-01-10",
    archivedAt: null,
    items: [
      makeItem("bbq1", "Chicken wings", "Proteins", 1, "kg", true, "manual"),
      makeItem("bbq2", "Ground beef", "Proteins", 500, "g", true, "manual"),
      makeItem("bbq3", "Burger buns", "Grains", 8, null, false, "manual"),
      makeItem(
        "bbq4",
        "Lettuce",
        "Produce",
        1,
        "head",
        false,
        "recipe",
        "BBQ Feast",
      ),
      makeItem(
        "bbq5",
        "Tomatoes",
        "Produce",
        4,
        null,
        false,
        "recipe",
        "BBQ Feast",
      ),
      makeItem("bbq6", "Ketchup", "Condiments", 1, "bottle", false, "manual"),
    ],
  },
  {
    id: "custom-2",
    name: "Thanksgiving",
    type: "custom",
    groupBy: "aisle",
    createdAt: "2025-01-05",
    archivedAt: null,
    items: [
      makeItem("tg1", "Turkey", "Proteins", 1, "(15 lbs)", false, "manual"),
      makeItem("tg2", "Cranberries", "Produce", 2, "bags", false, "manual"),
      makeItem("tg3", "Sweet potatoes", "Produce", 3, "lbs", false, "manual"),
      makeItem("tg4", "Green beans", "Produce", 1, "lb", false, "manual"),
      makeItem("tg5", "Flour", "Baking", 2, "kg", false, "manual"),
      makeItem("tg6", "Sugar", "Baking", 1, "kg", false, "manual"),
      makeItem("tg7", "Butter", "Dairy", 4, "packs", false, "manual"),
      makeItem("tg8", "Heavy cream", "Dairy", 500, "mL", false, "manual"),
      makeItem("tg9", "Milk", "Dairy", 2, "L", false, "manual"),
      makeItem(
        "tg10",
        "Pumpkin pie spice",
        "Baking",
        1,
        "jar",
        false,
        "manual",
      ),
      makeItem("tg11", "Pie crust", "Frozen", 2, null, false, "manual"),
      makeItem("tg12", "Whipped cream", "Dairy", 1, "can", false, "manual"),
    ],
  },
  {
    id: "custom-3",
    name: "Beach Trip",
    type: "custom",
    groupBy: "category",
    createdAt: "2024-12-20",
    archivedAt: "2024-12-22",
    items: [
      makeItem("bt1", "Water bottles", "Beverages", 12, null, true, "manual"),
      makeItem("bt2", "Sandwiches", "Grains", 4, null, true, "manual"),
      makeItem("bt3", "Chips", "Grains", 2, "bags", true, "manual"),
      makeItem("bt4", "Sunscreen", "Condiments", 1, "bottle", true, "manual"),
      makeItem("bt5", "Fruit", "Produce", 6, null, true, "manual"),
    ],
  },
];

export function getLists(): ListSummary[] {
  return mockLists.map((list) => ({
    id: list.id,
    name: list.name,
    type: list.type,
    itemCount: list.items.length,
    tickedCount: list.items.filter((i) => i.ticked).length,
    archivedAt: list.archivedAt,
  }));
}

export function getListDetail(listId: string): ShoppingList | undefined {
  return mockLists.find((l) => l.id === listId);
}

export function groupItems(
  items: ListItem[],
  _groupBy: "category" | "aisle",
): [string, ListItem[]][] {
  const groups = new Map<string, ListItem[]>();

  for (const item of items) {
    const key = item.categoryName ?? "Uncategorized";
    const existing = groups.get(key) ?? [];
    existing.push(item);
    groups.set(key, existing);
  }

  for (const [, groupItems] of groups) {
    groupItems.sort((a, b) => Number(a.ticked) - Number(b.ticked));
  }

  return Array.from(groups.entries()).sort((a, b) => {
    const aAllTicked = a[1].length > 0 && a[1].every((i) => i.ticked);
    const bAllTicked = b[1].length > 0 && b[1].every((i) => i.ticked);
    return Number(aAllTicked) - Number(bAllTicked);
  });
}
