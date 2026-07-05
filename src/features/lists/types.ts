export type ListType = "restock" | "custom";
export type GroupBy = "category" | "aisle";
export type ListOrigin = "auto" | "recipe" | "manual";

export interface ListItem {
  id: string;
  name: string;
  categoryId: string | null;
  categoryName: string | null;
  categoryColor: string | null;
  amount: number | null;
  unit: string | null;
  ticked: boolean;
  origin: ListOrigin;
  recipeName?: string | null;
}

export interface ShoppingList {
  id: string;
  name: string;
  type: ListType;
  groupBy: GroupBy;
  createdAt: string;
  archivedAt: string | null;
  items: ListItem[];
}

export interface ListSummary {
  id: string;
  name: string;
  type: ListType;
  itemCount: number;
  tickedCount: number;
  archivedAt: string | null;
}
