import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { createQueryCacheKey } from "@/lib/offline-cache";
import { useCachedQueryValue } from "@/hooks/use-cached-query-value";

export function useUnits(householdId: string | undefined) {
  const unitNames = useQuery(
    api.pantry.getUnits,
    householdId ? { householdId: householdId as Id<"households"> } : "skip",
  );
  const cachedUnitNames = useCachedQueryValue(
    householdId ? createQueryCacheKey("pantry.getUnits", { householdId }) : null,
    unitNames,
  );

  const addMutation = useMutation(api.pantry.addUnit);

  const unitOptions = [
    ...(cachedUnitNames ?? []).map((name) => ({ value: name, label: name })),
    { value: "_other", label: "Other…" },
  ];

  const addUnit = async (name: string) => {
    if (!householdId) return;
    await addMutation({ householdId: householdId as Id<"households">, name });
  };

  return { unitOptions, unitNames: cachedUnitNames ?? [], addUnit };
}
