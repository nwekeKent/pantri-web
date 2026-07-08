import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { UNIT_OPTIONS } from "@/lib/constants";
import type { Id } from "@/convex/_generated/dataModel";

export function useCustomUnits(householdId: string | undefined) {
  const customUnitNames = useQuery(
    api.pantry.getCustomUnits,
    householdId ? { householdId: householdId as Id<"households"> } : "skip",
  );

  const addMutation = useMutation(api.pantry.addCustomUnit);

  const customUnitOptions = (customUnitNames ?? []).map((name) => ({
    value: name,
    label: name,
  }));

  const unitOptions = [
    { value: "_none", label: "—" },
    ...UNIT_OPTIONS.filter((u) => u.value !== "_none" && u.value !== "_other"),
    ...customUnitOptions,
    { value: "_other", label: "Other…" },
  ];

  const addCustomUnit = async (name: string) => {
    if (!householdId) return;
    await addMutation({
      householdId: householdId as Id<"households">,
      name,
    });
  };

  return {
    unitOptions,
    customUnitNames: customUnitNames ?? [],
    addCustomUnit,
  };
}
