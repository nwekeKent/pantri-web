import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useOfflineGuard } from "@/hooks/use-offline-guard";

export function useEditHousehold() {
  const mutation = useMutation(api.households.editHousehold);
  const { requireOnline } = useOfflineGuard();

  return useCallback(
    async (householdId: Id<"households">, name: string) => {
      requireOnline();
      await mutation({ householdId, name });
    },
    [mutation, requireOnline],
  );
}
