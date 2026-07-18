# Household Screen Implementation Plan

## Goal

Build the `/app/household` screen as the household command center for Pantri: a place to view shared pantry members, understand roles, invite collaborators, and safely manage household-level actions.

The screen should feel collaborative rather than like a generic settings list. It should answer three questions quickly:

- Who shares this pantry?
- What can each person do?
- How do I invite or manage people safely?

## Current State

- Route exists: `src/routes/app/household.tsx`
- Current route only renders `<div>Household</div>`
- Bottom nav already points to `/app/household`
- Convex schema already includes:
  - `households`
  - `householdMembers`
  - `invites`
  - `users`
- Existing frontend hook: `src/hooks/use-household.ts`
- Existing backend functions:
  - `auth.getCurrentHousehold`
  - `auth.getCurrentMembership`
  - `auth.getCurrentUser`
- Existing issue to fix: `getCurrentHousehold` currently resolves by ownership only, not membership, so invited editors/viewers would not get their household.

## Product Requirements From `pantri-web-plan.md`

The household/settings area should support:

- Profile and household summary
- Household name editing
- Member list with roles
- Owner-only role management
- Owner-only member removal
- Invite generation with role selection
- Invite link copy
- Danger zone for leaving/deleting household
- Category management entry point

Role behavior:

- Owner: manage members, invites, settings, and dangerous actions
- Editor: read/write pantry/lists/recipes, cannot manage household
- Viewer: read-only, can tick shopping list items

## Visual Direction

Use the existing app language:

- Rounded cards
- Dark `bg-card` surfaces
- Soft borders
- Hugeicons
- Bottom-nav-first mobile layout
- Compact but clear action rows

Signature element:
The top of the page should feel like a shared kitchen table, not an admin panel. Use a large household summary card with household name, role, member count, and small member avatar/initial chips.

Avoid:

- Generic settings list with identical rows only
- Dense desktop admin table on mobile
- Hiding important role/permission state behind too many menus

## Page Structure

Route: `/app/household`

```txt
Household
Manage who shares this pantry.

┌ Household summary card ┐
  My household                       [Edit]
  3 members · Your role: Owner
  [K] [A] [M] avatar chips
└───────────────────────┘

Members
┌ Member row ┐
  Avatar  Kent                     Owner
          You
                               [actions]
└────────────┘

┌ Member row ┐
  Avatar  Alex                     Editor
                               [Role] [Remove]
└────────────┘

Invite people
┌ Invite card ┐
  Invite role     [Editor v]
  Link expires    [7 days v]
  [Generate invite]

  After generated:
  pantri.app/join?invite=xk92p       [Copy]
└────────────┘

Categories
Manage pantry groups and colors
[Manage categories]

Danger zone
[Leave household] or [Delete household]
```

## Component Plan

Create a new feature module:

```txt
src/features/household/
  index.ts
  types.ts
  api/
    index.ts
    use-household-profile.ts
    use-household-members.ts
    use-edit-household.ts
    use-change-member-role.ts
    use-remove-member.ts
    use-generate-invite.ts
    use-leave-household.ts
  pages/
    index.ts
    household-page.tsx
  components/
    index.ts
    household-summary-card.tsx
    member-row.tsx
    invite-card.tsx
    danger-zone.tsx
```

Update:

```txt
src/routes/app/household.tsx
```

to render `HouseholdPage` from `@/features/household`.

### `HouseholdPage`

Responsibilities:

- Read current household and current role from `useHousehold()`
- Load household profile and members
- Render loading state
- Render not-found state if no household exists
- Compose summary, members, invite, categories entry, danger zone

Behavior:

- Owner sees edit/member/invite controls
- Editor/viewer sees read-only household info and members
- Non-owner sees leave household action
- Owner sees delete household area, initially disabled/deferred if backend cascade is not implemented

### `HouseholdSummaryCard`

Displays:

- Household name
- Member count
- Current user's role badge
- Owner name if available
- Created date if useful
- Stacked avatar/initial chips

Owner actions:

- Edit household name

First-pass edit behavior:

- Use an inline edit state inside the card or a small bottom sheet.
- Prefer inline edit for minimal implementation.

### `MemberRow`

Displays:

- Avatar or initials fallback
- Member display name
- `You` label for current user
- Role badge
- Joined date, optional

Owner-only controls:

- Role dropdown: owner/editor/viewer
- Remove member action

Rules:

- Owner cannot remove self
- Owner cannot demote/remove the only owner
- Do not show destructive action for current user in the member row

### `InviteCard`

Displays:

- Role selector: editor/viewer
- Expiry selector: 1 day, 7 days, 30 days
- Generate invite button
- Generated invite link field
- Copy link button

Behavior:

- Owner only
- Toast on generate success
- Toast on copy success
- Disable generate while mutation is pending

First-pass invite URL:

- Use `${window.location.origin}/join?invite=${code}` on the client if backend returns only a code.
- Or return the full URL from the backend if deployment origin is available.

### `DangerZone`

Displays:

- Non-owner: Leave household
- Owner: Delete household section

First-pass behavior:

- Implement `leaveHousehold` for non-owner/self-action.
- Defer delete household if cascade behavior is not implemented.
- If delete is deferred, show disabled button with explanatory copy.

## Backend Plan

Add or update Convex functions in a new file:

```txt
convex/households.ts
```

### Query: `getHouseholdProfile`

Args:

```ts
{ householdId: v.id("households") }
```

Auth:

- Household member read access

Returns:

- Household id
- Name
- Owner id
- Owner display name/image
- Created at
- Member count

### Query: `getHouseholdMembers`

Args:

```ts
{ householdId: v.id("households") }
```

Auth:

- Household member read access

Returns:

- Membership id
- Household id
- User id
- User display name
- User image/avatar
- Role
- Joined at

Sort:

- Owner first
- Then editor
- Then viewer
- Then joined date/name

### Mutation: `editHousehold`

Args:

```ts
{ householdId: v.id("households"), name: v.string() }
```

Auth:

- Owner/admin only

Behavior:

- Trim name
- Reject empty name
- Patch household name

### Mutation: `changeMemberRole`

Args:

```ts
{
  householdId: v.id("households"),
  memberId: v.id("householdMembers"),
  role: v.union(v.literal("owner"), v.literal("editor"), v.literal("viewer")),
}
```

Auth:

- Owner/admin only

Rules:

- Target member must belong to the same household
- Prevent demoting the only owner

### Mutation: `removeMember`

Args:

```ts
{ householdId: v.id("households"), memberId: v.id("householdMembers") }
```

Auth:

- Owner/admin only

Rules:

- Target member must belong to same household
- Cannot remove self
- Cannot remove the only owner

### Mutation: `generateInvite`

Args:

```ts
{
  householdId: v.id("households"),
  role: v.union(v.literal("editor"), v.literal("viewer")),
  expiryDays: v.number(),
}
```

Auth:

- Owner/admin only

Behavior:

- Generate random short code
- Insert invite row
- Set `expiresAt` based on `expiryDays`
- Return code and expiry timestamp

### Mutation: `leaveHousehold`

Args:

```ts
{ householdId: v.id("households") }
```

Auth:

- Current member only

Rules:

- Delete caller's membership
- Prevent the only owner from leaving
- If user leaves, they may need a new household or app should show a no-household state

### Update: `auth.getCurrentHousehold`

Problem:
Current implementation returns only household where current user is owner.

Plan:
- Resolve current user's first/current membership.
- Return that membership's household.
- Keep single-household assumption for now.

## Frontend API Hooks

Create hooks matching existing project conventions:

```txt
useHouseholdProfile(householdId)
useHouseholdMembers(householdId)
useEditHousehold()
useChangeMemberRole()
useRemoveMember()
useGenerateInvite()
useLeaveHousehold()
```

Patterns:

- Query hooks use Convex `useQuery` with `"skip"` when `householdId` is missing.
- Mutation hooks wrap `useMutation` in `useCallback`.
- Components wrap actions in `toast.promise`.

## Types

Create `src/features/household/types.ts`:

```ts
export type HouseholdRole = "owner" | "editor" | "viewer";

export interface HouseholdProfile {
  _id: string;
  name: string;
  ownerId: string;
  ownerName: string | null;
  ownerImage: string | null;
  createdAt: number;
  memberCount: number;
}

export interface HouseholdMember {
  _id: string;
  householdId: string;
  userId: string;
  name: string | null;
  image: string | null;
  role: HouseholdRole;
  joinedAt: number;
}
```

## UI Copy

Page header:

- Title: `Household`
- Subtitle: `Manage who shares this pantry.`

Invite card:

- Title: `Invite people`
- Description: `Choose what they can do before sharing the link.`
- Button: `Generate invite`
- Copy button: `Copy link`

Members:

- Section title: `Members`
- Empty fallback: `No members yet`

Danger zone:

- Non-owner title: `Leave household`
- Non-owner description: `You will lose access to this pantry, its lists, and recipes.`
- Owner title: `Delete household`
- Owner deferred copy: `Household deletion needs a full data cleanup flow. This action is disabled for now.`

## Permissions UI

Use current role from `useHousehold()`:

```ts
const isOwner = role === "owner";
```

Owner-only controls:

- Edit household name
- Invite card
- Role changes
- Remove member
- Delete household area

Everyone:

- View summary
- View members
- Leave household if not owner

## Loading And Empty States

Loading:

- Skeleton for household summary card
- Skeleton member rows

No household:

- Show centered message: `No household found`
- Explain: `Create or join a household to start sharing pantry data.`
- First pass can omit create/join actions if the flow is not implemented.

Mutation states:

- Disable buttons while pending where local pending state exists.
- Toast success/error messages via `sonner`.

## Responsive Behavior

Mobile:

- Single column stack
- Member actions in ellipsis menu or compact role select
- Invite link wraps/truncates with copy button

Desktop/tablet:

- Two-column layout is optional:
  - Main column: summary + members
  - Side column: invite + danger zone
- Keep first pass single-column if faster and consistent with current app.

## Implementation Order

1. Update `auth.getCurrentHousehold` to resolve by membership.
2. Create `convex/households.ts` with profile/member queries and mutations.
3. Run `npx convex codegen`.
4. Create `src/features/household` module structure.
5. Add household API hooks.
6. Build `HouseholdPage` layout with loading and no-household states.
7. Build `HouseholdSummaryCard`.
8. Build `MemberRow` with owner-only role/remove controls.
9. Build `InviteCard` with generate/copy flow.
10. Build `DangerZone` with non-owner leave and owner disabled delete placeholder.
11. Update `src/routes/app/household.tsx` to render `HouseholdPage`.
12. Run verification.

## Verification

Run:

```bash
npx convex codegen
npm run check
npm run build
```

Manual smoke tests:

- Owner can view household summary.
- Owner can view all members.
- Owner can generate and copy invite link.
- Owner can change an editor/viewer role.
- Owner cannot remove self.
- Editor/viewer sees read-only household screen.
- Non-owner can leave household if allowed.
- `/app/household` renders through bottom nav.

## Deferred Work

- Full `/join?invite=` acceptance route
- Category management screen
- Delete household cascade
- Ownership transfer flow
- Multi-household selector
- Profile editing and avatar upload
- Household preferences like `Auto-update pantry on tick`
