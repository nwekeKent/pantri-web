import { invalidateSessions } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { internalAction } from "./_generated/server";

export const invalidateUserSessions = internalAction({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    await invalidateSessions(ctx, { userId: args.userId });
    return null;
  },
});
