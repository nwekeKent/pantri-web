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
  expiryDate?: number | undefined;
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

export type ItemStatus = "low" | "expiring" | "empty" | "good";

export interface PantryStats {
  totalItems: number;
  runningLow: number;
  expiringSoon: number;
}
