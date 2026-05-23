import { type NextRequest, NextResponse } from "next/server";

// Soft gate: middleware only checks for the presence of a better-auth session
// cookie. Server components / route handlers re-verify the session via
// /get-session on Neon Auth before doing anything sensitive. This keeps the
// middleware fast (no network call) while still funneling unauthenticated
// users to the sign-in screen.

const PROTECTED_PREFIXES = [
  "/studio",
  "/calendar",
  "/library",
  "/voice",
  "/podcast",
  "/connections",
  "/analytics",
  "/settings",
  "/onboarding",
];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
  if (!isProtected) return NextResponse.next();

  const hasSession = request.cookies
    .getAll()
    .some((c) => c.name.startsWith("better-auth"));

  if (!hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = "/sign-in";
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  // Skip Next internals, the auth backend, static assets, and the public
  // gallery / sign-in / sign-up pages.
  matcher: [
    "/((?!_next/static|_next/image|favicon|stitch-mockups|api/auth|api/generate|sign-in|sign-up|$).*)",
  ],
};
