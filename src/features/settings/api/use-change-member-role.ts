import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import type { HouseholdRole } from "../types";

export function useChangeMemberRole() {
  const mutation = useMutation(api.households.changeMemberRole);

  return useCallback(
    async (args: {
      householdId: Id<"households">;
      memberId: Id<"householdMembers">;
      role: HouseholdRole;
    }) => {
      await mutation(args);
    },
    [mutation],
  );
}
