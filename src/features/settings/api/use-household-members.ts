import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import type { HouseholdMember } from "../types";

export function useHouseholdMembers(householdId: string | undefined) {
  const members = useQuery(
    api.households.getHouseholdMembersList,
    householdId ? { householdId: householdId as Id<"households"> } : "skip",
  );

  return {
    members: (members as HouseholdMember[] | undefined) ?? [],
    isLoading: members === undefined,
  };
}
