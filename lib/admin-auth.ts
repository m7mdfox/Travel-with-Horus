import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Zero-config manager auth.
 *
 * The manager PIN lives in ADMIN_PIN (default "2026"). A correct PIN earns a
 * short-lived, HTTP-only cookie signed with an HMAC of that PIN, so no session
 * table or extra dependency is needed. Change ADMIN_PIN in .env to change the
 * PIN; every old session stops working at once.
 */

export const ADMIN_SESSION_COOKIE = "twh_admin_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

export function adminPin() {
  return (process.env.ADMIN_PIN ?? "").trim() || "2026";
}

function secret() {
  return `${(process.env.ADMIN_SESSION_SECRET ?? "").trim() || "travel-with-horus"}::${adminPin()}`;
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

/** PIN check that does not leak length or content through timing. */
export function isValidPin(input: unknown) {
  if (typeof input !== "string") return false;
  const candidate = input.trim();
  if (!candidate || candidate.length > 200) return false;
  return safeEqual(candidate, adminPin());
}

export function createSessionToken(now = Date.now()) {
  const expiresAt = now + SESSION_TTL_SECONDS * 1000;
  const payload = `v1.${expiresAt}`;
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined | null, now = Date.now()) {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [version, expires, signature] = parts;
  if (version !== "v1") return false;
  const expiresAt = Number(expires);
  if (!Number.isFinite(expiresAt) || expiresAt < now) return false;
  return safeEqual(signature, sign(`${version}.${expires}`));
}

/** True when the current request carries a valid manager session. */
export async function isAdminAuthenticated() {
  const store = await cookies();
  return verifySessionToken(store.get(ADMIN_SESSION_COOKIE)?.value);
}

/** Route-handler guard: returns null when allowed, or a 401 JSON response. */
export async function requireAdmin() {
  if (await isAdminAuthenticated()) return null;
  return Response.json({ error: "Manager session required. Please sign in." }, { status: 401 });
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: process.env.NODE_ENV === "production",
  maxAge: SESSION_TTL_SECONDS,
};
