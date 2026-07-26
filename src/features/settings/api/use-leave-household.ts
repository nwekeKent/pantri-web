import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useOfflineGuard } from "@/hooks/use-offline-guard";

export function useLeaveHousehold() {
  const mutation = useMutation(api.households.leaveHousehold);
  const { requireOnline } = useOfflineGuard();

  return useCallback(
    async (householdId: Id<"households">) => {
      requireOnline();
      await mutation({ householdId });
    },
    [mutation, requireOnline],
  );
}
