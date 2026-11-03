export type ListType = "restock" | "custom";
export type GroupBy = "category" | "aisle";
export type ListOrigin = "auto" | "recipe" | "manual";

export interface ListItem {
  _id: string;
  _creationTime: number;
  listId: string;
  name: string;
  categoryId?: string | undefined;
  amount?: number | undefined;
  unit?: string | undefined;
  ticked: boolean;
  tickedAt?: number | undefined;
  origin: ListOrigin;
  pantryItemId?: string | undefined;
  recipeId?: string | undefined;
  addedAt: number;
  addedBy?: string | undefined;
  /** Client-only: change queued locally and not yet confirmed by the server. */
  pending?: boolean;
  addedByName?: string | undefined;
}

export interface ShoppingList {
  _id: string;
  _creationTime: number;
  householdId: string;
  name: string;
  type: ListType;
  groupBy: GroupBy;
  createdAt: number;
  archivedAt?: number | undefined;
}

export interface ListSummary {
  _id: string;
  name: string;
  type: ListType;
  itemCount: number;
  tickedCount: number;
  archivedAt?: number | undefined;
}
