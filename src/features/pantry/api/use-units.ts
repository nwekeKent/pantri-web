import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

export function useUnits(householdId: string | undefined) {
  const unitNames = useQuery(
    api.pantry.getUnits,
    householdId ? { householdId: householdId as Id<"households"> } : "skip",
  );

  const addMutation = useMutation(api.pantry.addUnit);

  const unitOptions = [
    ...(unitNames ?? []).map((name) => ({ value: name, label: name })),
    { value: "_other", label: "Other…" },
  ];

  const addUnit = async (name: string) => {
    if (!householdId) return;
    await addMutation({ householdId: householdId as Id<"households">, name });
  };

  return { unitOptions, unitNames: unitNames ?? [], addUnit };
}
