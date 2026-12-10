import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  createSessionToken,
  isAdminAuthenticated,
  isValidPin,
  sessionCookieOptions,
} from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

// Simple in-memory throttle: 8 failed attempts per IP per 10 minutes.
const attempts = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 8;

function clientKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  return (forwarded ? forwarded.split(",")[0] : request.headers.get("x-real-ip")) ?? "local";
}

function tooMany(key: string) {
  const entry = attempts.get(key);
  if (!entry) return false;
  if (entry.resetAt < Date.now()) {
    attempts.delete(key);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

function recordFailure(key: string) {
  const entry = attempts.get(key);
  if (!entry || entry.resetAt < Date.now()) {
    attempts.set(key, { count: 1, resetAt: Date.now() + WINDOW_MS });
    return;
  }
  entry.count += 1;
}

export async function GET() {
  return NextResponse.json({ authenticated: await isAdminAuthenticated() });
}

export async function POST(request: Request) {
  const key = clientKey(request);
  if (tooMany(key)) {
    return NextResponse.json(
      { error: "Too many attempts. Wait ten minutes and try again." },
      { status: 429 },
    );
  }

  let pin: unknown;
  try {
    const body = await request.json();
    pin = (body as { pin?: unknown })?.pin;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!isValidPin(pin)) {
    recordFailure(key);
    return NextResponse.json({ error: "That PIN is not correct." }, { status: 401 });
  }

  attempts.delete(key);
  const store = await cookies();
  store.set(ADMIN_SESSION_COOKIE, createSessionToken(), sessionCookieOptions);
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const store = await cookies();
  store.set(ADMIN_SESSION_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
  return NextResponse.json({ ok: true });
}
