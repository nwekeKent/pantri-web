import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import type { HouseholdProfile } from "../types";

export function useHouseholdProfile(householdId: string | undefined) {
  const profile = useQuery(
    api.households.getHouseholdProfile,
    householdId ? { householdId: householdId as Id<"households"> } : "skip",
  );

  return {
    profile: (profile as HouseholdProfile | null | undefined) ?? null,
    isLoading: profile === undefined,
  };
}
