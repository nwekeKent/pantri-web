import { LandingAssetSkeleton } from "../../components";
import type { FeatureVisual } from "./feature-data";
import householdDark from "@/assets/pantri-screens/household-dark.webp";
import householdLight from "@/assets/pantri-screens/household-light.webp";
import listsDark from "@/assets/pantri-screens/list-dark.webp";
import listsLight from "@/assets/pantri-screens/list-light.webp";
import pantryDark from "@/assets/pantri-screens/category-dark.webp";
import pantryLight from "@/assets/pantri-screens/category-light.webp";
import recipesDark from "@/assets/pantri-screens/push-to-list-dark.webp";
import recipesLight from "@/assets/pantri-screens/push-to-list-light.webp";

const assetDetails: Record<
  FeatureVisual,
  { label: string; detail: string; lightSrc: string; darkSrc: string }
> = {
  pantry: {
    label: "Pantry dashboard",
    detail: "Categories, quantities, and low-stock states",
    lightSrc: pantryLight,
    darkSrc: pantryDark,
  },
  lists: {
    label: "Shopping list detail",
    detail: "Ticked and unticked items with their origins",
    lightSrc: listsLight,
    darkSrc: listsDark,
  },
  recipes: {
    label: "Recipe to list",
    detail: "Recipe detail paired with the add-to-list sheet",
    lightSrc: recipesLight,
    darkSrc: recipesDark,
  },
  households: {
    label: "Household settings",
    detail: "Members, roles, and secure invite state",
    lightSrc: householdLight,
    darkSrc: householdDark,
  },
};

export function FeatureMockup({ type }: { type: FeatureVisual }) {
  const asset = assetDetails[type];

  return (
    <LandingAssetSkeleton
      label={asset.label}
      detail={asset.detail}
      variant="screen"
      lightSrc={asset.lightSrc}
      darkSrc={asset.darkSrc}
      className="min-h-[320px] lg:min-h-[420px]"
      imageClassName="landing-mockup-zoom"
    />
  );
}
