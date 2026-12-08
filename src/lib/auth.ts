import { createHash, timingSafeEqual } from "crypto";

export const ADMIN_COOKIE = "portfolio_admin_session";

export function isAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD?.trim());
}

function sessionToken(): string | null {
  const password = process.env.ADMIN_PASSWORD?.trim();
  if (!password) return null;
  // Derive the cookie value from the password so the password itself is
  // never stored in the browser. Changing ADMIN_PASSWORD invalidates
  // existing sessions.
  return createHash("sha256")
    .update(`portfolio-admin:${password}`)
    .digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function checkPassword(candidate: string): boolean {
  const password = process.env.ADMIN_PASSWORD?.trim();
  if (!password || !candidate) return false;
  return safeEqual(candidate, password);
}

export function isAuthenticated(cookieValue: string | undefined): boolean {
  const expected = sessionToken();
  if (!expected || !cookieValue) return false;
  return safeEqual(cookieValue, expected);
}

export function adminCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  };
}

export function newSessionCookieValue(): string | null {
  return sessionToken();
}
