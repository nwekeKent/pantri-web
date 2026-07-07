export const UNIT_OPTIONS = [
  { value: "_none", label: "—" },
  { value: "g", label: "g" },
  { value: "kg", label: "kg" },
  { value: "mL", label: "mL" },
  { value: "L", label: "L" },
  { value: "pcs", label: "pcs" },
  { value: "tbsp", label: "tbsp" },
  { value: "tsp", label: "tsp" },
  { value: "cups", label: "cups" },
  { value: "oz", label: "oz" },
  { value: "lb", label: "lb" },
  { value: "_other", label: "Other…" },
] as const;

export const PRESET_UNITS = UNIT_OPTIONS.filter(
  (u) => u.value !== "_none" && u.value !== "_other",
).map((u) => u.value);

export function isCustomUnit(val: string | null | undefined): boolean {
  if (!val) return false;
  return !(PRESET_UNITS as readonly string[]).includes(val);
}
