import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import type { PantryDashboard } from "../types";

export function usePantryDashboard(householdId: string | undefined) {
  const result = useQuery(
    api.pantry.getCategorySummaries,
    householdId ? { householdId: householdId as Id<"households"> } : "skip",
  );

  return {
    data: result as PantryDashboard | undefined,
    isLoading: result === undefined,
  };
}
