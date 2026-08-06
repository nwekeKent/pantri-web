import { ConvexError } from "convex/values";

export type AppErrorCode =
  | "NOT_AUTHENTICATED"
  | "INVITE_NOT_FOUND"
  | "INVITE_EXPIRED"
  | "INVITE_USED"
  | "HOUSEHOLD_NOT_FOUND"
  | "ACCOUNT_HAS_HOUSEHOLD";

export function appError(
  code: AppErrorCode,
): ConvexError<{ code: AppErrorCode }> {
  return new ConvexError({ code });
}
