export interface PantryItem {
  id: string;
  name: string;
  amount: number;
  unit: string | null;
  threshold: number;
  expiryDate: string | null;
  emoji: string;
}

export interface PantryCategory {
  id: string;
  name: string;
  emoji: string;
  color: string;
  items: PantryItem[];
}

export type ItemStatus = "low" | "expiring" | "good";

export interface PantryStats {
  totalItems: number;
  runningLow: number;
  expiringSoon: number;
}
