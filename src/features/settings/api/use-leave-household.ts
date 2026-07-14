import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

export function useLeaveHousehold() {
  const mutation = useMutation(api.households.leaveHousehold);

  return useCallback(
    async (householdId: Id<"households">) => {
      await mutation({ householdId });
    },
    [mutation],
  );
}
