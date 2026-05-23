import "server-only";
import { cookies, headers } from "next/headers";

// Server-side session retrieval. better-auth sets a session cookie when the
// user signs in via the client. We forward the cookie to the Neon Auth backend
// and ask for the session — this returns the user record if the session is valid.

export type Session = {
  user: {
    id: string;
    email: string;
    name: string | null;
    image: string | null;
    emailVerified: boolean;
  };
  session: {
    id: string;
    expiresAt: string;
  };
};

export async function getSession(): Promise<Session | null> {
  const baseUrl = process.env.NEON_AUTH_URL;
  if (!baseUrl) return null;

  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");

  if (!cookieHeader) return null;

  try {
    const res = await fetch(`${baseUrl}/get-session`, {
      method: "GET",
      headers: {
        cookie: cookieHeader,
      },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const body = await res.json();
    if (!body || !body.user) return null;
    return body as Session;
  } catch {
    return null;
  }
}

// Convenience: returns the user id or null. Use this in server components and
// route handlers as the auth gate.
export async function getUserId(): Promise<string | null> {
  const session = await getSession();
  return session?.user.id ?? null;
}

// Forward the request's own headers (used inside route handlers where you
// already have a NextRequest).
export async function getSessionFromHeaders(
  reqHeaders: Headers,
): Promise<Session | null> {
  const baseUrl = process.env.NEON_AUTH_URL;
  if (!baseUrl) return null;

  const cookie = reqHeaders.get("cookie") ?? "";
  if (!cookie) return null;

  try {
    const res = await fetch(`${baseUrl}/get-session`, {
      method: "GET",
      headers: { cookie },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const body = await res.json();
    if (!body || !body.user) return null;
    return body as Session;
  } catch {
    return null;
  }
}

// Suppress unused-import warning if `headers()` is removed in a refactor.
void headers;
