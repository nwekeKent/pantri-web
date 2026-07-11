export interface PantryItem {
  _id: string;
  _creationTime: number;
  householdId: string;
  name: string;
  categoryId: string;
  amount: number;
  unit?: string | undefined;
  threshold: number;
  autoRestock: boolean;
  addedAt: number;
  addedBy: string;
}

export interface PantryCategory {
  _id: string;
  _creationTime: number;
  householdId: string;
  name: string;
  emoji: string;
  color: string;
  isDefault: boolean;
  order: number;
}

export type ItemStatus = "low" | "empty" | "good";

export interface PantryStats {
  totalItems: number;
  runningLow: number;
  outOfStock: number;
}

export interface CategorySummary {
  category: PantryCategory;
  items: PantryItem[];
  remainingCount: number;
  totalItems: number;
  status: ItemStatus;
  statusLabel: string;
  totalAmount: number;
  totalThreshold: number;
}

export interface PantryDashboard {
  categories: CategorySummary[];
  stats: PantryStats;
}
