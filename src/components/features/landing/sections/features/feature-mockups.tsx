import { LandingAssetSkeleton } from "../../components";
import type { FeatureVisual } from "./feature-data";

const assetDetails: Record<FeatureVisual, { label: string; detail: string }> = {
  pantry: {
    label: "Pantry dashboard",
    detail: "Categories, quantities, and low-stock states",
  },
  lists: {
    label: "Shopping list detail",
    detail: "Ticked and unticked items with their origins",
  },
  recipes: {
    label: "Recipe to list",
    detail: "Recipe detail paired with the add-to-list sheet",
  },
  households: {
    label: "Household settings",
    detail: "Members, roles, and secure invite state",
  },
};

export function FeatureMockup({ type }: { type: FeatureVisual }) {
  const asset = assetDetails[type];

  return (
    <LandingAssetSkeleton
      label={asset.label}
      detail={asset.detail}
      variant={type === "recipes" ? "sheet" : "screen"}
      className="min-h-[320px] lg:min-h-[420px]"
    />
  );
}
