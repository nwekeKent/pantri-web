# Pantri Landing Page Plan

## Goal

Build a public landing page at `/` that explains Pantri clearly, feels warm and practical, and uses the product's real visual language instead of looking like a separate tech product.

The landing page is product-led, household-focused, and light-only. It should feel like a calm shared kitchen: useful, welcoming, and easy to understand.

## Design Reference

Talise remains a **layout and pacing reference only**. Use its broad composition:

- Strong hero copy before the product visual.
- Clear proof/value row.
- Editorial feature sections with generous spacing.
- FAQ and final CTA near the end.

Do not carry over Talise's crypto/fintech visual language. Remove the following from the Pantri direction:

- Bracket or angled CTA corners.
- `rounded-none` marketing buttons.
- Repeated cross markers at every section boundary.
- Dense numbered `[01 of 06]` labels.
- Dark technical product cards and invented metrics.
- Generic floating CSS device mockups.

## Visual Direction

- Use the existing light-mode `background`, `card`, `foreground`, `para`, `border`, and `primary` tokens.
- The landing page has no theme toggle and always renders with the light-mode palette, even if the app theme is dark elsewhere.
- Use the shared `Button` component for every CTA.
- Use `rounded-lg` or the existing shared radius for buttons, screenshot frames, and cards.
- Use existing UI primitives from `src/components/ui/`, especially `Button` and `Skeleton`.
- Keep Bricolage Grotesque for headings and Inter for body copy.
- Keep borders and dividers restrained. The product screenshots should provide most of the visual interest.
- Use real Pantri UI assets when available. Until then, use labeled skeleton placeholders that preserve the intended composition and dimensions.

## Positioning

Pantri is a shared household pantry app for pantry inventory, shopping lists, recipes, and household members.

Primary promise:

> One kitchen. Everyone in the loop.

Expanded promise:

> Pantri connects your pantry, shopping lists, and recipes so everyone can see what's running low, what's already on the list, and what dinner needs.

Do not promise purchase ownership or claim that Pantri tracks who picked something up. The current product tracks pantry items, lists, recipes, members, roles, and shared updates.

## Audience

- Partners, roommates, and families who share groceries.
- Households that forget basics or buy duplicates.
- People who plan meals from recipes.
- People replacing scattered notes and messages with one shared list.
- Solo users who want a clearer pantry.

## Page Structure And Copy

### 1. Header

Desktop navigation:

- Why it works
- Features
- Households
- FAQ

CTA:

```txt
Open Pantri
```

Link target: `/login`.

Mobile layout:

- Pantri wordmark on the left.
- Rounded `Open Pantri` button on the right.
- No theme toggle.
- No hamburger menu for the first pass.

### 2. Hero

The hero is stacked like the Talise composition: copy and CTAs first, product asset area below. Do not use a two-column desktop hero.

Eyebrow:

```txt
FOR THE PEOPLE WHO SHARE A KITCHEN
```

Heading:

```txt
One kitchen. Everyone in the loop.
```

Copy:

```txt
Pantri connects your pantry, shopping lists, and recipes so everyone can see what's running low, what's already on the list, and what dinner needs.
```

Primary CTA: `Start using Pantri` → `/login`.

Secondary CTA: `See how it works` → `#why`.

Hero asset placeholder:

- Wide product collage area below the copy.
- Pantry dashboard as the dominant screen.
- Shopping list and recipe screens as supporting screens.
- Use `LandingAssetSkeleton` until the generated collage is available.

### 3. Proof Row

Use three product truths instead of abstract metrics:

```txt
One shared view
Inventory, lists, and recipes stay connected.

No more buying what you already have
Check what's already at home before you shop.

Built for shared kitchens
Invite partners, roommates, or family.
```

### 4. Why Pantri

Eyebrow: `Why Pantri`.

Heading:

```txt
Your pantry shouldn't live in one person's head.
```

Copy:

```txt
When one person knows what's left, everyone else has to guess. Pantri gives the household one current place to check, update, and shop from.
```

Supporting points:

- See what is already in stock.
- See what's running low before it runs out.
- Avoid buying the same thing twice.
- Keep pantry items connected to shopping lists.

### 5. Pantry

Eyebrow: `Pantry`.

Heading:

```txt
See what's here before you buy more.
```

Copy:

```txt
Track quantities, units, categories, and low-stock points so your pantry reflects what you actually have.
```

Supporting points:

- Organize items by category.
- Track amount and unit.
- Set a low-stock point.
- Send items to a shopping list.

Asset placeholder: pantry dashboard with real item states and summary stats.

### 6. Shopping Lists

Eyebrow: `Shopping lists`.

Heading:

```txt
Know why every item is on the list.
```

Copy:

```txt
Add items manually, move low-stock pantry items into restock, or build a list from a recipe. Every item keeps its context.
```

Supporting points:

- Shared restock list.
- Custom lists for specific shops.
- Ticked progress while shopping.
- Pantry and recipe origins.

Asset placeholder: active shopping list with ticked and unticked items.

### 7. Recipes

Eyebrow: `Recipes`.

Heading:

```txt
Save the recipe. Build the list when you're ready.
```

Copy:

```txt
Keep household recipes with their ingredients, then send what you need to the right shopping list.
```

Supporting points:

- Save household recipes.
- Store ingredients with amounts and units.
- Add ingredients to restock or custom lists.
- Stop retyping the same ingredients every time.

Asset placeholder: recipe detail paired with the add-to-list sheet.

### 8. Households

Eyebrow: `Households`.

Heading:

```txt
Keep the kitchen current, together.
```

Copy:

```txt
Invite the people you live and shop with. Everyone gets the right level of access to keep the pantry and lists up to date.
```

Supporting points:

- Invite members with a secure invite link.
- Owner, editor, and viewer roles.
- Shared pantry and list updates.
- Clear profile names for the household.

Asset placeholder: members/settings screen with invite state and roles.

### 9. Mobile And Offline

Eyebrow: `When you're shopping`.

Heading:

```txt
Take Pantri into the aisle.
```

Copy:

```txt
Install Pantri on your phone, check what you have when the connection drops, and make changes when you're back online.
```

Supporting points:

- Install Pantri on your phone.
- Works in the aisle, even without signal.
- Changes wait until you're back online.

Asset placeholder: mobile pantry screen showing the real read-only offline status strip.

### 10. FAQ

Use an accessible accordion with one answer open at a time.

```txt
How do I sign in?
Enter your email and we'll send a one-time verification code. No password to remember.

Can I share Pantri with my household?
Yes. Owners can create secure invite links and assign editor or viewer access.

Can I use Pantri offline?
Recently loaded data stays available to view offline. Changes require a connection and are not queued.

Can recipes become shopping lists?
Yes. Save a recipe, then add its ingredients to the restock list or a custom list.

Can I install Pantri on my phone?
Yes. Pantri is a mobile-first PWA that can be installed from a supported browser.
```

### 11. Final CTA

Heading:

```txt
Make every shop easier than the last.
```

Copy:

```txt
Start with the pantry you have. Keep the household in sync from there.
```

CTA: `Open Pantri` → `/login`.

Footer tagline:

```txt
Your pantry shouldn't live in one person's head.
```

## Asset Skeletons

The first implementation must reserve space for these assets without inventing final visuals:

```txt
src/assets/pantri-mockups/hero-collage-light.webp
src/assets/pantri-mockups/hero-collage.webp
src/assets/pantri-mockups/pantry-light.webp
src/assets/pantri-mockups/pantry-dark.webp
src/assets/pantri-mockups/lists-light.webp
src/assets/pantri-mockups/lists-dark.webp
src/assets/pantri-mockups/recipes-light.webp
src/assets/pantri-mockups/recipes-dark.webp
src/assets/pantri-mockups/push-to-list-light.webp
src/assets/pantri-mockups/push-to-list-dark.webp
src/assets/pantri-mockups/household-light.webp
src/assets/pantri-mockups/household-dark.webp
src/assets/pantri-mockups/offline-light.webp
src/assets/pantri-mockups/offline-dark.webp
```

Skeleton requirements:

- Use the shared `Skeleton` component.
- Show a short asset label inside each placeholder.
- Preserve the final screenshot aspect ratio.
- Use `bg-card`, `border-border`, and existing radius tokens.
- Do not use fake metrics or unrelated illustration artwork.

## Product Mockups To Generate

- Hero collage: pantry, list, and recipe screens composed together.
- Pantry dashboard: categories, quantities, low-stock state, and summary stats.
- Pantry item detail: amount, unit, threshold, and restock control.
- Shopping list detail: ticked and unticked items with origins.
- Recipe detail: ingredients, amounts, and add-to-list action in one phone mockup.
- Add-to-list sheet: retained as an optional future interaction asset.
- Household settings: member list, roles, and invite card.
- Offline pantry state: cached data and the read-only header strip.
- Open Graph image: logo, headline, and product collage.

Use real Pantri UI captures or faithful Figma recreations. Generate at 2x resolution, use matching light/dark product screens, and remove personal data.
The dark pantry asset must be named `pantry-dark.webp`; avoid the previous `panrry-dark.png` typo.

## Implementation Rules

- Use `Button` from `src/components/ui/button.tsx` for all CTAs.
- Use `Skeleton` from `src/components/ui/skeleton.tsx` for missing assets.
- Remove `BracketButton` usage and delete the component if no other consumer remains.
- Use `bg-background`, `bg-card`, `text-foreground`, `text-para`, `border-border`, and `bg-primary` wherever applicable.
- Keep the landing page theme-aware with the shared `ThemeToggle` and theme-specific product assets.
- Keep the hero copy above the asset area on desktop and mobile.
- Keep the landing page responsive at 320px width.
- Respect reduced motion and keyboard focus.
- Keep the FAQ interactive and accessible.

## Verification

```bash
pnpm check
pnpm build
```

Manual checks:

- `/` is public and always uses light-mode colors.
- Header and hero CTAs use rounded shared buttons.
- Skeletons preserve the intended asset layout.
- Hero copy appears above the product visual at all widths.
- FAQ opens and closes with keyboard and screen readers.
- `/login` and `/app` behavior remain unchanged.
- No asset placeholder overflows at 320px width.
