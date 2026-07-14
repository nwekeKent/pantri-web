import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

export function useRemoveMember() {
  const mutation = useMutation(api.households.removeMember);

  return useCallback(
    async (args: {
      householdId: Id<"households">;
      memberId: Id<"householdMembers">;
    }) => {
      await mutation(args);
    },
    [mutation],
  );
}
