import { query, mutation } from "./_generated/server";
import type { QueryCtx } from "./_generated/server";
import { convexAuth, getAuthUserId } from "@convex-dev/auth/server";
import Resend from "@auth/core/providers/resend";

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [
    Resend({
      from: "noreply@tochinweke.xyz",
      sendVerificationRequest: async ({ identifier, url, provider }) => {
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${provider.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: provider.from,
            to: identifier,
            subject: "Sign in to Pantri",
            html: renderMagicLinkEmail({ url }),
          }),
        });

        if (!response.ok) {
          const body = await response.text();
          throw new Error(`Resend error: ${body}`);
        }
      },
    }),
  ],
});

function renderMagicLinkEmail({ url }: { url: string }) {
  const signInUrl = decodeURIComponent(url);
  return `\
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;padding:32px 16px;background:#0f0f0f;color:#e4e4e4">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
    <tr><td align="center">
      <table width="100%" style="max-width:400px" cellpadding="0" cellspacing="0" role="presentation">
        <tr>
          <td style="padding:24px;background:#1a1a1a;border-radius:8px;border:1px solid #2a2a2a">
            <h1 style="margin:0 0 8px;font-size:20px;font-weight:600;color:#f5f5f5">Sign in to Pantri</h1>
            <p style="margin:0 0 20px;font-size:14px;line-height:1.5;color:#a3a3a3">
              Click the button below to sign in to your household pantry.
            </p>
            <a href="${signInUrl}" style="display:inline-block;padding:10px 20px;background:#10b981;color:#fff;border-radius:8px;text-decoration:none;font-size:14px;font-weight:500">
              Sign in
            </a>
            <p style="margin:20px 0 0;font-size:12px;color:#737373">
              If you didn't request this, you can safely ignore it.
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

const DEFAULT_CATEGORIES = [
  { name: "Produce", emoji: "🥬", color: "#7CB342" },
  { name: "Proteins", emoji: "🥩", color: "#C85432" },
  { name: "Dairy", emoji: "🥛", color: "#E8F4F8" },
  { name: "Grains", emoji: "🌾", color: "#D2B48C" },
  { name: "Snacks", emoji: "🍪", color: "#FFB74D" },
  { name: "Condiments", emoji: "🍶", color: "#8D6E63" },
  { name: "Beverages", emoji: "☕", color: "#42A5F5" },
  { name: "Toiletries", emoji: "🧼", color: "#90CAF9" },
  { name: "Personal Care", emoji: "🧴", color: "#CE93D8" },
];

const DEFAULT_UNITS = [
  "g",
  "kg",
  "mL",
  "L",
  "pcs",
  "tbsp",
  "tsp",
  "cups",
  "oz",
];

async function getCurrentUserInner(ctx: QueryCtx) {
  const userId = await getAuthUserId(ctx);
  if (!userId) return null;
  return await ctx.db.get(userId);
}

export const getOrCreateUser = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existingMembership = await ctx.db
      .query("householdMembers")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();
    if (existingMembership) return userId;

    const now = Date.now();
    const householdId = await ctx.db.insert("households", {
      name: "My household",
      ownerId: userId,
      createdAt: now,
    });

    await ctx.db.insert("householdMembers", {
      householdId,
      userId,
      role: "owner",
      joinedAt: now,
    });

    for (let i = 0; i < DEFAULT_CATEGORIES.length; i++) {
      const cat = DEFAULT_CATEGORIES[i];
      await ctx.db.insert("categories", {
        householdId,
        name: cat.name,
        emoji: cat.emoji,
        color: cat.color,
        isDefault: true,
        order: i,
      });
    }

    for (const unitName of DEFAULT_UNITS) {
      await ctx.db.insert("units", { householdId, name: unitName });
    }

    await ctx.db.insert("shoppingLists", {
      householdId,
      name: "Restock list",
      type: "restock",
      groupBy: "category",
      createdAt: now,
    });

    return userId;
  },
});

export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    return await getCurrentUserInner(ctx);
  },
});

export const getCurrentHousehold = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUserInner(ctx);
    if (!user) return null;
    const membership = await ctx.db
      .query("householdMembers")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .first();
    if (!membership) return null;
    return await ctx.db.get(membership.householdId);
  },
});

export const getCurrentMembership = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUserInner(ctx);
    if (!user) return null;
    return await ctx.db
      .query("householdMembers")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .first();
  },
});
