import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

export function usePantryCategories(householdId: string | undefined) {
  return useQuery(
    api.pantry.getCategories,
    householdId ? { householdId: householdId as Id<"households"> } : "skip",
  );
}
