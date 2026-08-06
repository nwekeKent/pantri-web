import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useOfflineGuard } from "@/hooks/use-offline-guard";

export function useDeleteHousehold() {
  const mutation = useMutation(api.households.deleteHousehold);
  const { requireOnline } = useOfflineGuard();

  return useCallback(
    async (args: {
      householdId: Id<"households">;
      confirmation: string;
    }) => {
      requireOnline();
      await mutation(args);
    },
    [mutation, requireOnline],
  );
}
