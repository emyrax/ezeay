import { NextResponse } from "next/server";
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { isBrowserNavigation } from "./lib/http/isBrowserNavigation";

const isProtectedRoute = createRouteMatcher(["/app(.*)"]);
const isEntryRoute = createRouteMatcher(["/", "/login(.*)", "/signup(.*)"]);

function isValidClerkPublishableKey(raw: string | undefined): boolean {
  if (!raw) return false;
  const cleaned = raw.trim().replace(/^["']|["']$/g, "");
  const match = /^pk_(test|live)_(.+)$/.exec(cleaned);
  if (!match) return false;
  const payload = match[2];
  if (!payload || payload.includes("...") || payload.length < 8) return false;
  try {
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
    const decoded = atob(padded);
    return decoded.endsWith("$") && decoded.length > 4 && decoded.includes(".");
  } catch {
    return false;
  }
}

function isValidClerkSecretKey(raw: string | undefined): boolean {
  if (!raw) return false;
  const cleaned = raw.trim().replace(/^["']|["']$/g, "");
  if (!/^sk_(test|live)_/.test(cleaned)) return false;
  return cleaned.length > 16 && !cleaned.includes("...");
}

const hasClerkKeys =
  isValidClerkPublishableKey(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) &&
  isValidClerkSecretKey(process.env.CLERK_SECRET_KEY);

function isDemoRequest(req: Parameters<typeof isProtectedRoute>[0]): boolean {
  const url = req.nextUrl;
  if (url.searchParams.get("demo") === "1") return true;
  return req.cookies.get("yuinx_demo")?.value === "1";
}

function allowDemoResponse(req: Parameters<typeof isProtectedRoute>[0]) {
  const res = NextResponse.next();
  if (req.nextUrl.searchParams.get("demo") === "1") {
    res.cookies.set("yuinx_demo", "1", {
      path: "/",
      maxAge: 86400,
      sameSite: "lax",
    });
  }
  return res;
}

export default hasClerkKeys
  ? clerkMiddleware(async (auth, req) => {
      if (isProtectedRoute(req) && isDemoRequest(req)) {
        return allowDemoResponse(req);
      }

      if (isEntryRoute(req) && isBrowserNavigation(req.headers)) {
        const { userId } = await auth();
        if (userId) {
          return NextResponse.redirect(new URL("/app", req.url));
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
  : function middleware(req: Parameters<typeof isProtectedRoute>[0]) {
      if (isProtectedRoute(req)) {
        if (isDemoRequest(req)) {
          return allowDemoResponse(req);
        }
        const signInUrl = new URL("/login", req.url);
        signInUrl.searchParams.set(
          "redirect_url",
          req.nextUrl.pathname + req.nextUrl.search,
        );
        return NextResponse.redirect(signInUrl);
      }
      return NextResponse.next();
    };

export const config = {
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
