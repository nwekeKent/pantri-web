import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useOfflineGuard } from "@/hooks/use-offline-guard";

export function useGenerateInvite() {
  const mutation = useMutation(api.households.generateInvite);
  const { requireOnline } = useOfflineGuard();

  return useCallback(
    async (args: {
      householdId: Id<"households">;
      role: "editor" | "viewer";
      expiryDays: number;
    }) => {
      requireOnline();
      return await mutation(args);
    },
    [mutation, requireOnline],
  );
}
