/**
 * Domain restriction rules. Pure functions with no Firebase or React imports,
 * so they are easy to unit test and reuse on any platform.
 */

export const ACCESS_RESTRICTED_MESSAGE = 'Access restricted. Please login using your official domain email.';

/**
 * True only when the email's domain is exactly `allowedDomain` (case-insensitive).
 * Subdomains, look-alike domains and malformed addresses are rejected.
 */
export function isAllowedEmail(email: string | null | undefined, allowedDomain: string): boolean {
  if (typeof email !== 'string') return false;
  const normalized = email.trim().toLowerCase();
  const parts = normalized.split('@');
  if (parts.length !== 2) return false;
  const [localPart, domain] = parts;
  return localPart.length > 0 && domain === allowedDomain.trim().toLowerCase();
}

export type AccessDecision = { allowed: true } | { allowed: false; reason: string };

/** Decides whether a signed-in Google account may use the app. */
export function checkAccess(
  user: { email: string | null | undefined; emailVerified: boolean },
  allowedDomain: string,
): AccessDecision {
  if (!user.emailVerified || !isAllowedEmail(user.email, allowedDomain)) {
    return { allowed: false, reason: ACCESS_RESTRICTED_MESSAGE };
  }
  return { allowed: true };
}
