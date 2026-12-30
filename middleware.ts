import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { isBrowserNavigation } from "./lib/http/isBrowserNavigation";

const isProtectedRoute = createRouteMatcher(["/app(.*)"]);
const isEntryRoute = createRouteMatcher(["/", "/login(.*)", "/signup(.*)"]);

function getClerkPublishableKeyMode(raw: string | undefined): "test" | "live" | null {
  if (!raw || raw !== raw.trim()) return null;
  if (raw.startsWith('"') || raw.startsWith("'")) return null;
  const match = /^pk_(test|live)_(.+)$/.exec(raw);
  if (!match) return null;
  const payload = match[2];
  if (!payload || payload.includes("...") || payload.length < 8) return null;
  try {
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
    const decoded = atob(padded);
    if (decoded.endsWith("$") && decoded.length > 4 && decoded.includes(".")) {
      return match[1] as "test" | "live";
    }
    return null;
  } catch {
    return null;
  }
}

function getClerkSecretKeyMode(raw: string | undefined): "test" | "live" | null {
  if (!raw || raw !== raw.trim()) return null;
  if (raw.startsWith('"') || raw.startsWith("'")) return null;
  const match = /^sk_(test|live)_(.+)$/.exec(raw);
  if (!match) return null;
  if (raw.length <= 16 || raw.includes("...")) return null;
  return match[1] as "test" | "live";
}

const pkMode = getClerkPublishableKeyMode(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
const skMode = getClerkSecretKeyMode(process.env.CLERK_SECRET_KEY);
const hasClerkKeys = pkMode !== null && skMode !== null && pkMode === skMode;

if (pkMode !== null && skMode !== null && pkMode !== skMode) {
  console.error(
    `[middleware] Clerk key mode mismatch: NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is "${pkMode}" but CLERK_SECRET_KEY is "${skMode}". Falling back safely to avoid 500 errors.`,
  );
}

function fallbackForError(req: NextRequest, error: unknown) {
  console.error("[middleware] Clerk middleware error:", error);
  const hasHandshake = req.nextUrl.searchParams.has("__clerk_handshake");

  if (hasHandshake && !isProtectedRoute(req)) {
    if (req.nextUrl.pathname.startsWith("/sso-callback")) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    const cleanUrl = req.nextUrl.clone();
    cleanUrl.searchParams.delete("__clerk_handshake");
    return NextResponse.redirect(cleanUrl);
  }

  if (isProtectedRoute(req)) {
    const signInUrl = new URL("/login", req.url);
    signInUrl.searchParams.set(
      "redirect_url",
      req.nextUrl.pathname + req.nextUrl.search,
    );
    return NextResponse.redirect(signInUrl);
  }

  return NextResponse.next();
}

const clerkHandler = hasClerkKeys
  ? clerkMiddleware(async (auth, req) => {
      // Skip redundant auth() redirect checks while Clerk is completing a handshake on entry routes
      if (isEntryRoute(req) && req.nextUrl.searchParams.has("__clerk_handshake")) {
        return;
      }

      if (isEntryRoute(req) && isBrowserNavigation(req.headers)) {
        try {
          const { userId } = await auth();
          if (userId) {
            return NextResponse.redirect(new URL("/app", req.url));
          }
        } catch (err) {
          console.error("[middleware] Entry route auth() error:", err);
        }
        return;
      }

      if (!isProtectedRoute(req)) return;

      if (isBrowserNavigation(req.headers)) {
        await auth.protect();
        return;
      }

      const signInUrl = new URL("/login", req.url);
      signInUrl.searchParams.set(
        "redirect_url",
        req.nextUrl.pathname + req.nextUrl.search,
      );
      await auth.protect({ unauthenticatedUrl: signInUrl.toString() });
    })
  : null;

export default async function middleware(req: NextRequest, event: NextFetchEvent) {
  if (!clerkHandler) {
    return fallbackForMissingKeys(req);
  }

  try {
    return await clerkHandler(req, event);
  } catch (error) {
    return fallbackForError(req, error);
  }
}

function fallbackForMissingKeys(req: NextRequest) {
  if (isProtectedRoute(req)) {
    const signInUrl = new URL("/login", req.url);
    signInUrl.searchParams.set(
      "redirect_url",
      req.nextUrl.pathname + req.nextUrl.search,
    );
    return NextResponse.redirect(signInUrl);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
