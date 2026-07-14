import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

export function useEditHousehold() {
  const mutation = useMutation(api.households.editHousehold);

  return useCallback(
    async (householdId: Id<"households">, name: string) => {
      await mutation({ householdId, name });
    },
    [mutation],
  );
}
