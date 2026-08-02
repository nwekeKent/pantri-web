export const featureSections = [
  {
    id: "pantry",
    eyebrow: "Pantry",
    title: "See what's here before you buy more.",
    copy: "Track quantities, units, categories, and low-stock points so your pantry reflects what you actually have.",
    bullets: [
      "Organize items by category",
      "Track amount and unit",
      "Set a low-stock point",
      "Send items to a shopping list",
    ],
    visual: "pantry",
  },
  {
    id: "lists",
    eyebrow: "Shopping lists",
    title: "Know why every item is on the list.",
    copy: "Add items manually, move low-stock pantry items into restock, or build a list from a recipe. Every item keeps its context.",
    bullets: [
      "Shared restock list",
      "Custom lists for specific shops",
      "Ticked progress",
      "Pantry and recipe origins",
    ],
    visual: "lists",
  },
  {
    id: "recipes",
    eyebrow: "Recipes",
    title: "Save the recipe. Build the list when you're ready.",
    copy: "Keep household recipes with their ingredients, then send what you need to the right shopping list.",
    bullets: [
      "Save household recipes",
      "Store ingredients with units",
      "Add ingredients to shopping lists",
      "Stop retyping the same ingredients every time",
    ],
    visual: "recipes",
  },
  {
    id: "households",
    eyebrow: "Households",
    title: "Keep the kitchen current, together.",
    copy: "Invite the people you live and shop with. Everyone gets the right level of access to keep the pantry and lists up to date.",
    bullets: [
      "Secure invite links",
      "Owner, editor, and viewer roles",
      "Shared pantry and list updates",
      "Profile names for household clarity",
    ],
    visual: "households",
  },
] as const;

export type FeatureVisual = (typeof featureSections)[number]["visual"];
