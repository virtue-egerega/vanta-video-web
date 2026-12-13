/**
 * Auth backend boundary. Every page and server action talks to auth only
 * through these functions, so swapping in a real provider (your API, Auth.js,
 * Clerk, Supabase, ...) means rewriting this file alone.
 *
 * DEVELOPMENT STUB: each function pretends to succeed so the screens can be
 * built and clicked through. In development any 6-digit verification code is
 * accepted. In production every call throws, so the stub can never ship.
 */

export class AuthError extends Error {}

function devOnly(action: string, details: Record<string, unknown> = {}) {
  if (process.env.NODE_ENV === "production") {
    throw new Error(`Auth backend not configured: ${action}. Implement src/lib/auth/service.ts.`);
  }
  const safe = Object.fromEntries(
    Object.entries(details).filter(([key]) => !/password|token/i.test(key)),
  );
  console.info(`[auth stub] ${action}`, safe);
}

export async function createAccount(input: { name: string; email: string; password: string }) {
  devOnly("createAccount", input);
  await sendVerificationCode(input.email);
}

export async function signIn(input: { email: string; password: string }) {
  devOnly("signIn", input);
  // Real implementation: verify the credentials, set the session cookie, and
  // return { verified: false } for accounts that have not confirmed their email.
  return { verified: true };
}

export async function sendVerificationCode(email: string) {
  devOnly("sendVerificationCode", { email });
}

export async function verifyEmailCode(input: { email: string; code: string }) {
  devOnly("verifyEmailCode", input);
}

export async function changePendingEmail(input: {
  currentEmail: string;
  newEmail: string;
  password: string;
}) {
  devOnly("changePendingEmail", input);
  await sendVerificationCode(input.newEmail);
}

export async function requestPasswordReset(email: string) {
  devOnly("requestPasswordReset", { email });
}

export async function resetPassword(input: { token: string; password: string }) {
  devOnly("resetPassword", input);
}

/**
 * Returns the URL of Google's consent screen, or null while Google sign-in
 * isn't set up.
 */
export async function getGoogleSignInUrl(): Promise<string | null> {
  devOnly("getGoogleSignInUrl");
  return null;
}
