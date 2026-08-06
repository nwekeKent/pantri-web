# Deferred Work

Last updated: 2026-08-06

This file tracks work intentionally postponed while Pantri remains a personal
portfolio project. Items should be reassessed before a public launch or if the
app starts receiving meaningful traffic.

## OTP Issuance Hardening

Status: Deferred. The client-side 30-second cooldown remains UX only.

### Current Behavior

Convex Auth currently performs OTP issuance in this order:

1. Generate the OTP.
2. Look up or create the `users` and `authAccounts` records.
3. Create or replace the `authVerificationCodes` record.
4. Call `sendVerificationRequest`.
5. Send the email through Resend.

This means first-time users are created before they prove ownership of the
email address. A direct caller can bypass the browser cooldown, consume the
Resend quota, send repeated emails, replace pending codes, and create auth
records for many unique addresses. Pantri household data is not provisioned
until after successful verification.

Relevant files:

- `convex/auth.ts`
- `convex/ResendOTP.ts`
- `src/components/features/auth/email-otp-form.tsx`

### Proportional Fix

For the current threat model, add a small server-side limiter immediately
before the Resend API call. Do not require a CAPTCHA initially.

Suggested limits:

- One OTP per normalized email every 60 seconds.
- Five OTPs per normalized email per hour.
- Ten OTPs per normalized email per day.
- A global hourly limit appropriate for the configured Resend plan.
- A global daily limit below the Resend plan's daily allowance.

Suggested implementation:

- Add an `otpSendLimits` table in `convex/schema.ts`.
- Store one record per normalized email and one global record.
- Track the last send time plus hourly and daily window counts.
- Add an internal mutation that checks and consumes the email and global
  allowances atomically.
- Call that mutation from `sendVerificationRequest` before calling Resend.
- Keep the browser countdown, but treat the backend decision as authoritative.
- Return a sanitized throttling message and optionally a `retryAfter` value.
- Count failed Resend attempts against the allowance to avoid retry-based abuse.
- Clean up stale limiter records periodically or opportunistically.

Before selecting the global limits, check the active Resend plan. Leave enough
headroom for operational emails and account testing.

### Accepted Residual Risk

The proportional fix protects recipients and the Resend quota, but the current
Convex Auth email-provider flow writes auth records before the send callback.
It therefore cannot fully prevent:

- Auth-table growth from many unique email addresses.
- A throttled request replacing a previously issued code.
- Creation of an unverified `users` record when sending is rejected or fails.

This residual risk is accepted while Pantri is a low-traffic portfolio project.

### Stronger Future Fix

If abuse appears or Pantri becomes a public product, replace built-in email OTP
issuance with a custom request-and-verify flow:

- Add a public `requestOtp` action.
- Apply server-side rate limits before creating an OTP challenge.
- Store only a hash of the OTP with expiry, attempt count, and consumed state.
- Send through Resend only after the limiter succeeds.
- Use a custom Convex Credentials provider to verify the challenge and create a
  session.
- Retrieve or create the auth account only after successful email proof.
- Retain the `resend-otp` provider ID where possible to preserve existing
  accounts.
- Add Cloudflare Turnstile only if rate limiting alone is insufficient.

Turnstile requires a free Cloudflare account, but the domain does not need to
use Cloudflare DNS or proxying. It should not be added unless the threat model
justifies the extra dependency and user interaction.

## Invite Link Hardening

Status: Deferred for the portfolio threat model.

Current invite links are single-use and expire after at most 30 days through
the normal UI, but the bearer code is stored in plaintext and placed in the
query string. Invites also cannot be revoked before use, and the current
10-character code provides about 50 bits of entropy.

Future work:

- Generate at least 128 bits of random token data.
- Store only a SHA-256 token hash and return plaintext once at creation.
- Move new links to a URL fragment and scrub legacy query parameters
  immediately after reading them.
- Add `Referrer-Policy: no-referrer` as defense in depth.
- Add active-invite listing and targeted revocation for household owners.
- Rate-limit invite validation attempts.
- Reject non-finite or non-integer `expiryDays` and fail closed for malformed
  `expiresAt` values.
- Invalidate or migrate existing short plaintext invites before removing
  compatibility fields.

## Authentication Maintenance

- [x] Update `@auth/core` to the patched `0.41.3` release.
- [ ] Review `@convex-dev/auth` for a compatible maintenance update.
- [ ] Re-test OTP request, verification, refresh, sign-out, invite acceptance,
      removed-member access, and session invalidation after upgrading.
- [ ] Confirm whether a newer Convex Auth release provides an official OTP
      issuance hook with action context or built-in send throttling.
- [ ] Rotate `AUTH_RESEND_KEY` before the final production launch.
- [ ] Recheck Resend domain reputation and deliverability.

## Accessibility And Motion

- [ ] Audit text and interactive-state contrast in both themes.
- [ ] Standardize visible keyboard focus tokens across interactive controls.
- [x] Add or verify bottom-sheet exit transitions.
- [x] Complete reduced-motion handling for nonessential transitions and layout
      animations.
- [ ] Verify that measured-height category animations do not regress on dynamic
      content, narrow screens, or reduced-motion settings.

## Authorization UX

- [x] Hide viewer write controls while retaining the explicit list-item tick
      capability.
- [x] Keep backend authorization checks authoritative even when controls are
      hidden or disabled in the client.
- [ ] Verify removed members, members who leave, and members of a deleted
      household are signed out and provisioned correctly on their next login.

## Search And Scaling

- [x] Delay bulk global-search subscriptions until a query is entered.
- [x] Replace the pantry category-summary N+1 reads with two household reads.
- [ ] Revisit global search if household datasets become large.
- [ ] Avoid broad client-side reads when indexed or paginated Convex search is
      warranted.
- [ ] Measure read amplification and subscription sizes before redesigning the
      current search behavior.

## Release Validation

- [ ] Test account-scoped cache behavior for online login, offline relaunch,
      sign-out, account switching, and cross-tab sign-out.
- [ ] Verify that cached routes still avoid skeletons after the current user is
      verified.
- [ ] Test household leave, admin member removal, and next-login provisioning.
- [ ] Run typed household deletion against disposable data and verify cleanup
      of every related table.
- [ ] Perform the planned database reset after destructive-flow testing.
- [ ] Confirm the production Convex deployment and Vercel environment values.
- [ ] Run `pnpm check`, `pnpm build`, and `git diff --check` before release.
