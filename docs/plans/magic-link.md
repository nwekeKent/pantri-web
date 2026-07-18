# Magic Link Auth Plan

## Goal

Replace anonymous-only testing auth with production-ready email magic link auth, starting from a clean Convex database/deployment.

This plan intentionally does **not** include anonymous-to-email migration. Anonymous auth is only for the current testing/build phase. When the app is ready, we will reset or use a clean DB and launch with magic link auth only.

## Final Auth Model

- Users sign in with email magic links.
- No anonymous provider in production.
- First signed-in user gets a household bootstrapped automatically.
- Existing signed-in users resolve their household through `householdMembers`.
- Invite links let new or existing signed-in users join another household.
- Auth state is durable across devices because identity is email-backed.

## Non-Goals

- No migration of anonymous test households.
- No account merge flow.
- No support for an email that already owns one household joining/merging another household unless explicitly added later.
- No OAuth providers in the first magic-link pass.
- No offline mutation queue.

## Provider Choice

Use Convex Auth with an email magic link provider.

Likely email sender: Resend.

Before implementation, confirm:

- Email sender provider: Resend or another supported provider.
- Dev-only setup or production-ready setup.
- Final app domain for production magic link redirects.

## Current Auth State

Relevant files:

- `convex/auth.ts`
- `src/routes/__root.tsx`
- `src/main.tsx`
- `convex/schema.ts`

Current behavior:

- `convex/auth.ts` uses `Anonymous` provider.
- `src/routes/__root.tsx` has `AnonymousAuthGate` that automatically signs in anonymous users.
- `getOrCreateUser` creates:
  - user membership
  - household
  - default categories
  - default units
  - restock list

## Desired Routes

Add:

```txt
/login
/join?invite=...
```

Keep:

```txt
/app
/app/...
```

Root behavior:

- If authenticated, `/` redirects to `/app`.
- If unauthenticated, `/` redirects to `/login`.

Protected app behavior:

- `/app/*` requires authenticated user.
- If unauthenticated, redirect to `/login` with a return URL.

## Magic Link Login Flow

### New Sign In

1. User visits `/login`.
2. User enters email.
3. App calls Convex Auth `signIn` for email magic link.
4. UI shows `Check your email` confirmation.
5. User clicks email link.
6. App authenticates user.
7. App runs `getOrCreateUser`.
8. If user has no membership, backend creates the household bootstrap.
9. Redirect to `/app` or the preserved return URL.

### Returning User

1. User signs in with the same email.
2. `getOrCreateUser` sees existing membership.
3. No new household is created.
4. User lands in their existing household.

## Invite Join Flow

Invite generation already exists at a basic level. Finish acceptance when magic link is implemented.

### Owner Generates Invite

Existing/settings flow should generate:

```txt
https://app-domain.com/join?invite=abc123
```

Invite stores:

- `householdId`
- `code`
- `role`
- `createdBy`
- `createdAt`
- `expiresAt`
- `usedBy`
- `usedAt`

### Invitee Opens Link While Signed Out

1. User opens `/join?invite=abc123`.
2. App validates invite enough to show preview if possible.
3. User enters email or is sent to `/login?redirect=/join?invite=abc123`.
4. Magic link preserves return URL.
5. User clicks magic link.
6. App returns to `/join?invite=abc123`.
7. User confirms join.
8. Backend accepts invite.
9. Redirect to `/app`.

### Invitee Opens Link While Signed In

1. User opens `/join?invite=abc123`.
2. App validates invite.
3. App shows household preview and requested role.
4. User taps `Join household`.
5. Backend accepts invite.
6. Redirect to `/app`.

## Backend Functions To Add

Likely file:

```txt
convex/invites.ts
```

Or add to existing:

```txt
convex/households.ts
```

### `validateInvite`

Args:

```ts
{ code: v.string() }
```

Returns safe preview data:

```ts
{
  valid: boolean;
  reason?: "not_found" | "expired" | "used";
  householdName?: string;
  role?: "editor" | "viewer";
  expiresAt?: number;
}
```

Rules:

- Code must exist.
- Invite must not be expired.
- Invite must not be used.
- Return household name, not private household internals.

### `acceptInvite`

Args:

```ts
{ code: v.string() }
```

Rules:

- Require authenticated user via `getAuthUserId(ctx)`.
- Invite must exist.
- Invite must not be expired.
- Invite must not be used.
- User must not already be a member of that household.
- Insert `householdMembers` row with invite role.
- Mark invite as used with `usedBy` and `usedAt`.

Return:

```ts
{ householdId: Id<"households"> }
```

### Existing Household Edge Case

First pass recommendation:

- If the signed-in user already has a household membership, block accepting another invite.
- Message:

```txt
This account already belongs to a household.
```

Later, support household switching or multiple household memberships if desired.

## Backend Auth Changes

### `convex/auth.ts`

Current:

```ts
providers: [Anonymous(...)]
```

Target:

```ts
providers: [EmailProvider(...)]
```

Exact provider setup depends on Convex Auth docs and selected email sender.

Remove anonymous provider for production auth.

### `getOrCreateUser`

Keep bootstrap behavior:

- If membership exists, return user ID.
- If no membership exists:
  - Create household.
  - Create owner membership.
  - Create default categories.
  - Create default units.
  - Create restock list.

No migration logic needed.

## Frontend Changes

### Remove Anonymous Auto Sign-In

Remove or replace `AnonymousAuthGate` in:

```txt
src/routes/__root.tsx
```

New root auth behavior:

- Run `getOrCreateUser` only after authenticated.
- Do not auto-sign-in anonymous users.

### Add Login Page

Likely file:

```txt
src/routes/login.tsx
```

Feature folder if needed:

```txt
src/features/auth/
```

Login UI:

- Email input.
- `Send magic link` button.
- Confirmation state after send.
- Error state for failed send.
- Respect app-wide UI primitives.
- No button/input radius overrides.

### Add Join Page

Likely file:

```txt
src/routes/join.tsx
```

Join UI states:

- Loading invite.
- Invalid invite.
- Expired invite.
- Used invite.
- Signed out: prompt to sign in with magic link.
- Signed in: preview household and confirm join.
- Already member / already has household edge case.

### Protect App Routes

Add an auth gate for `/app` routes.

If unauthenticated:

```txt
redirect to /login?redirect=<current path>
```

If authenticated:

```txt
ensure getOrCreateUser has run, then render app
```

## Offline Cache Considerations

We now persist Convex query cache locally.

When moving to magic link auth:

- Clear offline cache on sign-out.
- Clear offline cache when auth identity changes.
- Consider adding user/household namespace to cache keys later.

Minimum first pass:

```ts
clearOfflineCache()
```

Add helper to `src/lib/offline-cache.ts` when needed.

## Environment Variables

Exact names depend on the selected Convex Auth email provider.

Likely needed:

- Convex Auth secret/config from `npx @convex-dev/auth`.
- Email sender API key, for example Resend API key.
- Sender email address/domain.
- Production app URL / allowed redirect URL.

Configure for:

- local/dev Convex deployment
- production Convex deployment
- Vercel environment variables if frontend needs public origin config

## Clean DB Launch Steps

Since anonymous test data does not need migration:

1. Finish testing with anonymous auth.
2. Choose clean Convex deployment or clear test tables.
3. Remove anonymous provider.
4. Add magic link provider.
5. Add `/login` and `/join` flows.
6. Verify first signed-in user bootstrap.
7. Verify returning user sees same household.
8. Verify invite acceptance.
9. Deploy production with magic link env vars.

## Verification Checklist

Auth:

- Signed-out user sees login page.
- User can request magic link.
- User can click magic link and become authenticated.
- First user gets household, categories, units, and restock list.
- Returning user does not create duplicate household.
- Sign out works.
- Offline cache clears on sign out.

Join:

- Valid invite shows household preview.
- Signed-out invitee can sign in and return to join page.
- Signed-in invitee can accept invite.
- Used invite is rejected.
- Expired invite is rejected.
- Already-member case is handled.
- Existing-household edge case is blocked or handled intentionally.

Build:

```sh
npx convex codegen
pnpm check
pnpm build
```

Manual:

- Test magic link on desktop browser.
- Test magic link on iPhone Safari.
- Test installed PWA after sign-in.
- Test Vercel production URL redirects.

## Open Decisions

- Email sender provider: Resend or another provider.
- Whether users can belong to multiple households later.
- Whether existing-household users can accept invites or must sign out first.
- Whether `/join` should show invite preview before sign-in or only after sign-in.
- Whether launch should use a new Convex production deployment or cleared existing deployment.
