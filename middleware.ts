import { NextResponse } from "next/server";
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { isBrowserNavigation } from "./lib/http/isBrowserNavigation";

const isProtectedRoute = createRouteMatcher(["/app(.*)", "/onboarding(.*)"]);
const isEntryRoute = createRouteMatcher(["/", "/login(.*)", "/signup(.*)"]);

export default clerkMiddleware(async (auth, req) => {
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
});

export const config = {
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
