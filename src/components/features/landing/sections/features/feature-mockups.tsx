import { MockItem, MockupShell } from "../../components";
import type { FeatureVisual } from "./feature-data";

export function FeatureMockup({ type }: { type: FeatureVisual }) {
  if (type === "lists") return <ListMockup />;
  if (type === "recipes") return <RecipeMockup />;
  if (type === "households") return <HouseholdMockup />;
  return <PantryMockup />;
}

function PantryMockup() {
  return (
    <MockupShell title="Pantry" caption="Thresholds keep the signal clear.">
      <MockItem name="Pasta" meta="5 packs · min 2" status="Good" />
      <MockItem name="Chickpeas" meta="1 can · min 4" status="Low" low />
      <MockItem name="Flour" meta="2 kg · min 1 kg" status="Good" />
    </MockupShell>
  );
}

function ListMockup() {
  return (
    <MockupShell title="Restock" caption="Built from pantry items and recipes.">
      {[
        ["Tomatoes", "Pantry"],
        ["Garlic", "Recipe"],
        ["Coconut milk", "Recipe"],
        ["Dish soap", "Pantry"],
      ].map(([name, source]) => (
        <div
          key={name}
          className="flex items-center justify-between rounded-lg border border-[#e5e7eb] bg-white px-4 py-3"
        >
          <div className="flex items-center gap-3">
            <span className="size-5 rounded border border-[#1d9e75]/40" />
            <span className="font-medium">{name}</span>
          </div>
          <span className="text-xs text-[#6b6b65]">{source}</span>
        </div>
      ))}
    </MockupShell>
  );
}

function RecipeMockup() {
  return (
    <MockupShell title="Sunday curry" caption="Send ingredients straight to a list.">
      <div className="rounded-lg border border-[#e5e7eb] bg-white p-4">
        <p className="text-xs uppercase tracking-[0.2em] text-[#6b6b65]">
          Ingredients
        </p>
        <div className="mt-4 flex flex-col gap-2 text-sm">
          <span>2 cans coconut milk</span>
          <span>1 tbsp curry paste</span>
          <span>3 cups rice</span>
        </div>
      </div>
      <div className="rounded-lg bg-[#1d9e75] px-4 py-3 text-center font-heading text-sm font-semibold text-white">
        Push to shopping list
      </div>
    </MockupShell>
  );
}

function HouseholdMockup() {
  return (
    <MockupShell title="Household" caption="Owners manage invites and roles.">
      {[
        ["Amara", "Owner"],
        ["Kent", "Editor"],
        ["Maya", "Viewer"],
      ].map(([name, role]) => (
        <div
          key={name}
          className="flex items-center justify-between rounded-lg border border-[#e5e7eb] bg-white px-4 py-3"
        >
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-lg bg-[#eef1ea] font-heading font-semibold">
              {name.slice(0, 1)}
            </span>
            <span className="font-medium">{name}</span>
          </div>
          <span className="text-xs text-[#6b6b65]">{role}</span>
        </div>
      ))}
    </MockupShell>
  );
}
