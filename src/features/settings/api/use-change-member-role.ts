import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import type { HouseholdRole } from "../types";
import { useOfflineGuard } from "@/hooks/use-offline-guard";

export function useChangeMemberRole() {
  const mutation = useMutation(api.households.changeMemberRole);
  const { requireOnline } = useOfflineGuard();

  return useCallback(
    async (args: {
      householdId: Id<"households">;
      memberId: Id<"householdMembers">;
      role: HouseholdRole;
    }) => {
      requireOnline();
      await mutation(args);
    },
    [mutation, requireOnline],
  );
}
