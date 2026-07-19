import { query, mutation } from "./_generated/server";
import type { QueryCtx } from "./_generated/server";
import { convexAuth, getAuthUserId } from "@convex-dev/auth/server";
import Resend from "@auth/core/providers/resend";
import { v } from "convex/values";

declare const process: { env: Record<string, string | undefined> };

const EMAIL_FROM = process.env.EMAIL_FROM ?? "Pantri <pantri@tochinweke.xyz>";
const EMAIL_LOGO_URL =
  process.env.EMAIL_LOGO_URL ?? "https://pantri.tochinweke.xyz/pantri-logo.png";

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [
    Resend({
      from: EMAIL_FROM,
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
<body style="margin:0;padding:32px 16px;background:#0f0f0f;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#0f0f0f">
    <tr>
      <td align="center">
        <table width="400" align="center" style="width:400px;max-width:100%" cellpadding="0" cellspacing="0" role="presentation">
          <tr>
            <td style="padding:32px 24px;background:#ffffff;border-radius:12px;text-align:center">
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                <tr>
                  <td align="center" style="padding-bottom:24px">
                    <img src="${EMAIL_LOGO_URL}" width="78" height="24" alt="Pantri" style="display:block;margin:0 auto;border:0;outline:none" />
                  </td>
                </tr>
                <tr>
                  <td style="padding-bottom:4px">
                    <h1 style="margin:0;font-size:20px;font-weight:600;color:#171717;text-align:center">
                      Sign in to Pantri
                    </h1>
                  </td>
                </tr>
                <tr>
                  <td style="padding-bottom:24px">
                    <p style="margin:0;font-size:14px;line-height:1.6;color:#525252;text-align:center">
                      Click below to securely sign in. This link expires in 24 hours and can only be used once.
                    </p>
                  </td>
                </tr>
                <tr>
                  <td align="center" style="padding-bottom:24px">
                    <a href="${signInUrl}" style="display:inline-block;padding:12px 28px;background:#10b981;color:#ffffff;border-radius:8px;text-decoration:none;font-size:14px;font-weight:500">
                      Sign in to Pantri
                    </a>
                  </td>
                </tr>
                <tr>
                  <td>
                    <p style="margin:0 0 8px;font-size:12px;line-height:1.5;color:#737373;text-align:center">
                      If the button doesn't work, copy and paste this link into your browser:
                    </p>
                    <p style="margin:0 0 24px;font-size:12px;line-height:1.5;color:#525252;text-align:center;word-break:break-all">
                      ${signInUrl}
                    </p>
                    <p style="margin:0;font-size:12px;line-height:1.5;color:#a3a3a3;text-align:center">
                      If you didn't request this, you can safely ignore it.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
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

export const updateProfile = mutation({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const name = args.name.trim();
    if (!name) throw new Error("Display name is required");

    await ctx.db.patch(userId, { name });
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
