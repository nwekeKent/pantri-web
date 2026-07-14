import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

export function useGenerateInvite() {
  const mutation = useMutation(api.households.generateInvite);

  return useCallback(
    async (args: {
      householdId: Id<"households">;
      role: "editor" | "viewer";
      expiryDays: number;
    }) => {
      return await mutation(args);
    },
    [mutation],
  );
}
