import { config } from "@/lib/api/config";

export const passwordPolicy = config.authentication.passwordPolicy;

export function checkNewPassword(password: string): string | undefined {
  const policy = passwordPolicy;
  if (password.length < policy.minLength)
    return `New password must be at least ${policy.minLength} characters.`;
  if (policy.requireUppercase && !/[A-Z]/.test(password))
    return "New password needs an uppercase letter.";
  if (policy.requireLowercase && !/[a-z]/.test(password))
    return "New password needs a lowercase letter.";
  if (policy.requireNumber && !/[0-9]/.test(password))
    return "New password needs a number.";
  return undefined;
}

export function errorText(error: unknown, fallback: string): string {
  const items = Array.isArray(error) ? error : [error];
  const messages = items
    .map((item) =>
      typeof item === "string"
        ? item
        : typeof item === "object" && item && "message" in item
          ? String(item.message)
          : "",
    )
    .filter(Boolean);
  return messages.join(" ") || fallback;
}
