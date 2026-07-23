# Pantri Landing Page Plan

## Goal

Build a public landing page at `/` that explains Pantri clearly, feels polished, and visually separates the marketing site from the in-app experience while still using the same brand language.

The landing should feel:

- calm
- practical
- household-focused
- product-led
- warm, not corporate
- structured with fine-line framing and small cross markers inspired by Talise

The goal is not to copy Talise directly. We should borrow the framing language: thin grid lines, precise section boundaries, small plus/cross markers, and bracket-accent CTAs, then adapt it to Pantri's warmer pantry/household context.

## Core Positioning

Pantri is a shared household pantry app that keeps pantry inventory, shopping lists, recipes, and household members in sync.

Primary promise:

> Know what you have, what you need, and who already picked it up.

Expanded promise:

> Pantri keeps your household pantry, shopping lists, and recipes connected, so grocery planning stops living in memory, notes, and scattered texts.

## Audience

Primary users:

- people who share groceries with partners, roommates, or family
- households that often duplicate purchases or forget basics
- people who plan meals from recipes
- people who want one shared list instead of fragmented notes/messages

Secondary users:

- solo users who want pantry organization
- meal preppers
- people managing bulk buying or recurring restocks

## Page Structure

### 1. Header

Desktop:

- left: Pantri logo/wordmark
- center: section anchors
- right: `Open App` CTA

Navigation items:

- Why
- Features
- Households
- FAQ

Mobile:

- logo left
- `Open App` CTA right
- skip hamburger for first pass unless needed

CTA:

```txt
Open App
```

Link target:

```txt
/login
```

If authenticated users are already signed in, app routing can take them to `/app` later. First pass can simply link to `/login`.

### 2. Hero

Eyebrow:

```txt
SHARED PANTRY FOR REAL HOUSEHOLDS
```

Headline options:

```txt
Your household pantry, finally in sync.
```

Alternative:

```txt
Groceries, lists, and recipes in one shared place.
```

Subcopy:

```txt
Track what you have, catch what is running low, and turn recipes into shopping lists. Pantri keeps everyone in your household working from the same pantry.
```

Primary CTA:

```txt
Open Pantri
```

Secondary CTA:

```txt
See how it works
```

Hero visual:

- product collage using real Pantri UI screens
- mobile-first frames because the app is heavily mobile/PWA-oriented
- show pantry dashboard, shopping list, and recipe/list push

### 3. Metrics / Proof Row

Use Talise-like measurable cards, but avoid fake metrics. Use product truths instead.

Cards:

```txt
Real-time
Household updates sync across devices.

Shared
Invite the people who use the pantry.

Restock-ready
Low items can move into shopping lists.

Recipe-aware
Send recipe ingredients to a list.
```

### 4. Why Pantri

Eyebrow:

```txt
01 · WHY PANTRI
```

Heading:

```txt
Stop shopping from memory.
```

Copy:

```txt
Most households keep pantry knowledge scattered across one person's memory, a notes app, and a half-updated grocery list. Pantri gives everyone one shared place to check before they shop.
```

Feature blocks:

- Know what is in stock
- Catch low items early
- Avoid duplicate purchases
- Keep lists connected to inventory

### 5. Pantry Inventory Section

Eyebrow:

```txt
02 · PANTRY
```

Heading:

```txt
A live inventory for the things you actually use.
```

Copy:

```txt
Add pantry items with quantities, units, categories, and restock thresholds. Pantri helps you see what is full, what is low, and what needs replacing.
```

Bullets:

- organize items by category
- track amount and unit
- set low-stock thresholds
- send pantry items to shopping lists

Visual:

- framed screenshot of pantry dashboard
- small stat cards around it: Total items, Low stock, Out of stock

### 6. Shopping Lists Section

Eyebrow:

```txt
03 · LISTS
```

Heading:

```txt
Shopping lists that know where they came from.
```

Copy:

```txt
Build lists manually, from pantry items, or from recipes. Tick items as you shop and keep the rest of the household updated.
```

Bullets:

- shared restock list
- custom lists for specific shops
- ticked progress
- list items from pantry or recipes

Visual:

- shopping list detail screen
- show ticked and unticked items

### 7. Recipes Section

Eyebrow:

```txt
04 · RECIPES
```

Heading:

```txt
Turn dinner plans into grocery lists.
```

Copy:

```txt
Save recipes once, then send ingredients to the right shopping list when it is time to cook.
```

Bullets:

- save household recipes
- store ingredients with amounts and units
- push recipes to restock or custom lists
- reduce retyping before every shop

Visual:

- recipe detail screen
- secondary small card showing `Push to list`

### 8. Households Section

Eyebrow:

```txt
05 · HOUSEHOLDS
```

Heading:

```txt
Built for everyone who shares the kitchen.
```

Copy:

```txt
Invite household members, assign roles, and keep pantry changes synced across devices. Owners manage the household, editors help keep things updated, and viewers can follow along.
```

Bullets:

- invite by magic link
- owner, editor, viewer roles
- shared pantry and list updates
- profile names for household clarity

Visual:

- settings/members screen
- invite card or members list

### 9. Offline / PWA Section

Eyebrow:

```txt
06 · MOBILE READY
```

Heading:

```txt
Check your pantry from the aisle.
```

Copy:

```txt
Pantri is built as a mobile-friendly web app. Recently loaded data remains visible when the connection drops, and saving changes waits until you are back online.
```

Bullets:

- installable PWA
- mobile-first layout
- cached read-only data
- clear offline state

### 10. FAQ

Questions:

```txt
Do I need a password?
No. Pantri uses email magic links, so you can sign in without managing a password.

Can I share it with my household?
Yes. Owners can create invite links and assign roles.

Can I use Pantri offline?
You can view recently loaded data offline. Saving changes requires a connection.

Can recipes become shopping lists?
Yes. Save a recipe once, then push its ingredients to restock or custom shopping lists.

Can I use it on my phone?
Yes. Pantri is mobile-friendly and installable as a PWA.
```

### 11. Final CTA

Heading:

```txt
Make your pantry easier to share, shop, and maintain.
```

Copy:

```txt
Start with what is already in your kitchen. Pantri helps your household keep the rest organized.
```

CTA:

```txt
Open Pantri
```

## Visual System

### Framed Layout

Use a centered page frame with thin vertical borders:

```txt
max-width: 1280px
border-left: 1px solid border color
border-right: 1px solid border color
```

Sections use horizontal rules:

```txt
border-top: 1px solid border color
```

Frame markers are small plus/cross marks at section intersections.

Implementation component:

```tsx
function FrameMarker({ className }: { className?: string }) {
  return (
    <span className={cn("absolute size-3 text-primary", className)}>
      <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-current" />
      <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-current" />
    </span>
  );
}
```

### Bracket CTAs

Use bracket-corner accents for hero CTA and header CTA only. Do not overuse.

```tsx
function BracketButton({ children }: { children: React.ReactNode }) {
  return (
    <Button className="relative rounded-none">
      <span className="absolute -left-1 -top-1 size-2 border-l border-t border-primary" />
      <span className="absolute -right-1 -top-1 size-2 border-r border-t border-primary" />
      <span className="absolute -bottom-1 -left-1 size-2 border-b border-l border-primary" />
      <span className="absolute -bottom-1 -right-1 size-2 border-b border-r border-primary" />
      {children}
    </Button>
  );
}
```

For Pantri, keep app UI surfaces rounded-lg. The bracket style belongs to marketing CTAs and frame details, not every component.

### Background

Use a light landing background if we want closer Talise inspiration:

```txt
bg-[#eef1ea] or bg-background with a custom landing token
text deep green/near-black
```

Alternative: keep dark mode consistent with the app. Recommended first pass: light landing page with green frame accents because it separates marketing from the app while still feeling branded.

### Typography

Use existing fonts from the app. Suggested hierarchy:

- hero heading: large, tight tracking
- labels/eyebrows: uppercase, letter-spaced, mono-like feel if available
- body copy: readable, muted

Talise uses a mono-ish secondary voice. Pantri can echo that in section labels and small metrics, not in long body copy.

### Product Visuals

Prefer real UI screenshots or recreated UI cards over abstract AI art.

Assets needed:

```txt
public/landing/hero-collage.png
public/landing/pantry-screen.png
public/landing/lists-screen.png
public/landing/recipes-screen.png
public/landing/household-screen.png
public/landing/og-image.png
```

If assets are not ready, build CSS mockups using existing app components/cards, then replace with screenshots later.

## Implementation Plan

### Phase 1: Static Landing Skeleton

Files:

```txt
src/routes/index.tsx
src/components/features/landing/landing-page.tsx
src/components/features/landing/landing-frame.tsx
src/components/features/landing/bracket-button.tsx
src/components/features/landing/section-label.tsx
src/components/features/landing/index.ts
```

Tasks:

- replace `LandingPage` null route with real landing page
- add framed page container
- add header
- add hero section
- add final CTA
- use placeholder product cards

### Phase 2: Product Sections

Add sections:

- why Pantri
- pantry
- shopping lists
- recipes
- households
- mobile/offline
- FAQ

### Phase 3: Assets

Add product screenshots:

- capture app screens manually or with Playwright
- place landing assets in `public/landing`
- update hero and feature visuals
- add OG image metadata if routing setup supports it

### Phase 4: Polish

- responsive spacing
- mobile header behavior
- subtle entrance animation
- section frame markers
- hover states for bracket buttons
- confirm keyboard/focus accessibility

## Responsive Behavior

Desktop:

- framed max-width layout
- centered hero
- product collage below or beside copy
- two-column feature sections

Mobile:

- frame borders can remain but with smaller gutters
- hide center nav
- stack visuals below copy
- keep CTA visible near top
- reduce hero heading size

## First-Pass Route Behavior

`/` should be public and should not redirect.

Primary CTA target:

```txt
/login
```

Secondary CTA target:

```txt
#why
```

Later improvement:

- if authenticated, CTA can route to `/app`
- if unauthenticated, route to `/login`

## Copy Draft

Hero:

```txt
Your household pantry, finally in sync.

Track what you have, catch what is running low, and turn recipes into shopping lists. Pantri keeps everyone in your household working from the same pantry.
```

Why:

```txt
Stop shopping from memory.

Most households keep pantry knowledge scattered across one person's memory, a notes app, and a half-updated grocery list. Pantri gives everyone one shared place to check before they shop.
```

Pantry:

```txt
A live inventory for the things you actually use.

Add pantry items with quantities, units, categories, and restock thresholds. See what is full, what is low, and what needs replacing.
```

Lists:

```txt
Shopping lists that know where they came from.

Build lists manually, from pantry items, or from recipes. Tick items as you shop and keep the rest of the household updated.
```

Recipes:

```txt
Turn dinner plans into grocery lists.

Save recipes once, then send ingredients to the right shopping list when it is time to cook.
```

Households:

```txt
Built for everyone who shares the kitchen.

Invite household members, assign roles, and keep pantry changes synced across devices.
```

Final CTA:

```txt
Make your pantry easier to share, shop, and maintain.

Start with what is already in your kitchen. Pantri helps your household keep the rest organized.
```

## Non-Goals For First Pass

- no pricing section
- no blog section
- no testimonials unless real ones exist
- no fake metrics
- no AI-generated food illustrations
- no complex scroll-jacking
- no custom animation system

## Verification

Run:

```bash
pnpm check
pnpm build
```

Manual checks:

- `/` loads publicly
- `/login` still works
- `/app` auth guard still works
- landing layout works on mobile and desktop
- header CTA routes correctly
- cross markers do not overflow horizontally on mobile
- contrast is accessible
