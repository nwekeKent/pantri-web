export const featureSections = [
  {
    id: "pantry",
    eyebrow: "Pantry",
    title: "A live inventory for the things you actually use.",
    copy: "Add pantry items with quantities, units, categories, and restock thresholds. See what is full, what is low, and what needs replacing.",
    bullets: [
      "Organize items by category",
      "Track amount and unit",
      "Set low-stock thresholds",
      "Send pantry items to shopping lists",
    ],
    visual: "pantry",
  },
  {
    id: "lists",
    eyebrow: "Lists",
    title: "Shopping lists that know where they came from.",
    copy: "Build lists manually, from pantry items, or from recipes. Tick items as you shop and keep the rest of the household updated.",
    bullets: [
      "Shared restock list",
      "Custom lists for specific shops",
      "Ticked progress",
      "Items from pantry or recipes",
    ],
    visual: "lists",
  },
  {
    id: "recipes",
    eyebrow: "Recipes",
    title: "Turn dinner plans into grocery lists.",
    copy: "Save recipes once, then send ingredients to the right shopping list when it is time to cook.",
    bullets: [
      "Save household recipes",
      "Store ingredients with units",
      "Push recipes to shopping lists",
      "Reduce retyping before every shop",
    ],
    visual: "recipes",
  },
  {
    id: "households",
    eyebrow: "Households",
    title: "Built for everyone who shares the kitchen.",
    copy: "Invite household members, assign roles, and keep pantry changes synced across devices.",
    bullets: [
      "Invite by magic link",
      "Owner, editor, and viewer roles",
      "Shared pantry and list updates",
      "Profile names for household clarity",
    ],
    visual: "households",
  },
] as const;

export type FeatureVisual = (typeof featureSections)[number]["visual"];
