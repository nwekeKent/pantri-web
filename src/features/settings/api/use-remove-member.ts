import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useOfflineGuard } from "@/hooks/use-offline-guard";

export function useRemoveMember() {
  const mutation = useMutation(api.households.removeMember);
  const { requireOnline } = useOfflineGuard();

  return useCallback(
    async (args: {
      householdId: Id<"households">;
      memberId: Id<"householdMembers">;
    }) => {
      requireOnline();
      await mutation(args);
    },
    [mutation, requireOnline],
  );
}
