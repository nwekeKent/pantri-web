import type { PantryCategory, PantryStats } from "./types";

export const pantryCategories: PantryCategory[] = [
  {
    id: "dairy",
    name: "Dairy",
    emoji: "💧",
    color: "#60A5FA",
    items: [
      { id: "d1", name: "Milk", amount: 1, unit: "L", threshold: 2, expiryDate: "2025-01-20", emoji: "🥛" },
      { id: "d2", name: "Cheddar cheese", amount: 250, unit: "g", threshold: 200, expiryDate: "2025-01-18", emoji: "🧀" },
      { id: "d3", name: "Eggs", amount: 4, unit: null, threshold: 6, expiryDate: null, emoji: "🥚" },
      { id: "d4", name: "Butter", amount: 1, unit: null, threshold: 1, expiryDate: null, emoji: "🧈" },
      { id: "d5", name: "Greek yoghurt", amount: 2, unit: "tubs", threshold: 1, expiryDate: null, emoji: "🍦" },
    ],
  },
  {
    id: "produce",
    name: "Produce",
    emoji: "🌿",
    color: "#34D399",
    items: [
      { id: "p1", name: "Tomatoes", amount: 4, unit: null, threshold: 3, expiryDate: "2025-01-22", emoji: "🍅" },
      { id: "p2", name: "Spinach", amount: 1, unit: "bag", threshold: 1, expiryDate: "2025-01-17", emoji: "🥬" },
      { id: "p3", name: "Onions", amount: 3, unit: null, threshold: 2, expiryDate: null, emoji: "🧅" },
      { id: "p4", name: "Bell peppers", amount: 5, unit: null, threshold: 2, expiryDate: null, emoji: "🫑" },
      { id: "p5", name: "Carrots", amount: 6, unit: null, threshold: 3, expiryDate: null, emoji: "🥕" },
      { id: "p6", name: "Bananas", amount: 2, unit: null, threshold: 3, expiryDate: "2025-01-16", emoji: "🍌" },
      { id: "p7", name: "Apples", amount: 4, unit: null, threshold: 2, expiryDate: null, emoji: "🍎" },
      { id: "p8", name: "Avocado", amount: 1, unit: null, threshold: 2, expiryDate: "2025-01-19", emoji: "🥑" },
    ],
  },
  {
    id: "grains",
    name: "Grains",
    emoji: "🌾",
    color: "#A78BFA",
    items: [
      { id: "g1", name: "Rice", amount: 2, unit: "kg", threshold: 1, expiryDate: null, emoji: "🍚" },
      { id: "g2", name: "Pasta", amount: 500, unit: "g", threshold: 200, expiryDate: null, emoji: "🍝" },
      { id: "g3", name: "Oats", amount: 1, unit: "kg", threshold: 500, expiryDate: null, emoji: "🥣" },
      { id: "g4", name: "Flour", amount: 1.5, unit: "kg", threshold: 1, expiryDate: null, emoji: "🌾" },
      { id: "g5", name: "Bread", amount: 1, unit: "loaf", threshold: 1, expiryDate: "2025-01-21", emoji: "🍞" },
      { id: "g6", name: "Cereal", amount: 1, unit: "box", threshold: 1, expiryDate: null, emoji: "🥣" },
    ],
  },
  {
    id: "proteins",
    name: "Proteins",
    emoji: "🔥",
    color: "#F87171",
    items: [
      { id: "pr1", name: "Chicken", amount: 500, unit: "g", threshold: 300, expiryDate: "2025-01-19", emoji: "🍗" },
      { id: "pr2", name: "Eggs", amount: 4, unit: null, threshold: 6, expiryDate: null, emoji: "🥚" },
      { id: "pr3", name: "Tuna", amount: 2, unit: "cans", threshold: 3, expiryDate: null, emoji: "🐟" },
      { id: "pr4", name: "Tofu", amount: 1, unit: "pack", threshold: 1, expiryDate: "2025-01-20", emoji: "🧊" },
    ],
  },
  {
    id: "condiments",
    name: "Condiments",
    emoji: "🍶",
    color: "#FBBF24",
    items: [
      { id: "c1", name: "Olive oil", amount: 500, unit: "mL", threshold: 200, expiryDate: null, emoji: "🫒" },
      { id: "c2", name: "Soy sauce", amount: 300, unit: "mL", threshold: 100, expiryDate: null, emoji: "🍶" },
      { id: "c3", name: "Ketchup", amount: 1, unit: "bottle", threshold: 1, expiryDate: null, emoji: "🥫" },
      { id: "c4", name: "Mustard", amount: 1, unit: "jar", threshold: 1, expiryDate: null, emoji: "🌭" },
      { id: "c5", name: "Honey", amount: 1, unit: "jar", threshold: 1, expiryDate: null, emoji: "🍯" },
      { id: "c6", name: "Vinegar", amount: 250, unit: "mL", threshold: 100, expiryDate: null, emoji: "🍷" },
      { id: "c7", name: "Hot sauce", amount: 1, unit: "bottle", threshold: 1, expiryDate: null, emoji: "🌶️" },
    ],
  },
];

export function getPantryStats(categories: PantryCategory[]): PantryStats {
  let totalItems = 0;
  let runningLow = 0;
  let expiringSoon = 0;

  const now = new Date();
  const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

  for (const category of categories) {
    for (const item of category.items) {
      totalItems++;
      if (item.amount <= item.threshold) runningLow++;
      if (item.expiryDate && new Date(item.expiryDate) <= threeDaysFromNow) {
        expiringSoon++;
      }
    }
  }

  return { totalItems, runningLow, expiringSoon };
}
