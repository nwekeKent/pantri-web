import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

const APP_ERROR_MESSAGES: Record<string, string> = {
  NOT_AUTHENTICATED:
    "We couldn't confirm your sign-in. Sign in and try again.",
  INVITE_NOT_FOUND:
    "This invite could not be found. Ask for a new invite link.",
  INVITE_EXPIRED:
    "This invite has expired. Ask the household owner for a new one.",
  INVITE_USED:
    "This invite has already been used. Ask the household owner for a new one.",
  HOUSEHOLD_NOT_FOUND: "This household is no longer available.",
  ACCOUNT_HAS_HOUSEHOLD:
    "This account already belongs to a household with saved data.",
};

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  const data = getErrorData(error);
  if (typeof data === "object" && data !== null && "code" in data) {
    const code = String((data as { code: unknown }).code);
    if (APP_ERROR_MESSAGES[code]) return APP_ERROR_MESSAGES[code];
  }
  if (typeof data === "string" && data.trim()) {
    return sanitizeErrorMessage(data, fallback);
  }

  const message = getRawErrorMessage(error);
  if (!message) return fallback;
  return sanitizeErrorMessage(message, fallback);
}

function getErrorData(error: unknown): unknown {
  if (typeof error !== "object" || error === null || !("data" in error)) {
    return undefined;
  }
  return (error as { data: unknown }).data;
}

function getRawErrorMessage(error: unknown): string | null {
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error !== null && "message" in error) {
    return String((error as { message: unknown }).message);
  }
  return null;
}

function sanitizeErrorMessage(message: string, fallback: string): string {
  const serializedCode = message.match(/"code"\s*:\s*"([A-Z_]+)"/)?.[1];
  if (serializedCode && APP_ERROR_MESSAGES[serializedCode]) {
    return APP_ERROR_MESSAGES[serializedCode];
  }
  if (message.includes("Could not verify code")) {
    return "That code is invalid or has expired. Request a new code and try again.";
  }
  if (/failed to fetch|networkerror|network request failed/i.test(message)) {
    return "Check your connection and try again.";
  }

  const serverMessage = message.match(
    /Uncaught (?:Error|ConvexError):\s*([^\n]+)/,
  )?.[1];
  if (serverMessage) {
    const readableMessage = serverMessage.trim();
    if (readableMessage === "Not authenticated") {
      return "We couldn't confirm your sign-in. Sign in and try again.";
    }
    if (
      readableMessage.includes("{") ||
      readableMessage.includes("}") ||
      readableMessage.includes("[") ||
      readableMessage.includes("]") ||
      /argument|database|document|function|handler|undefined|validation/i.test(
        readableMessage,
      )
    ) {
      return fallback;
    }
    return readableMessage;
  }

  if (/\[CONVEX |request id|server error|internal server error/i.test(message)) {
    if (import.meta.env.DEV) console.error("Unexpected Convex error", message);
    return fallback;
  }

  return message.trim() || fallback;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
