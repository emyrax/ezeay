import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { isBrowserNavigation } from "./lib/http/isBrowserNavigation";

const isProtectedRoute = createRouteMatcher(["/app(.*)", "/onboarding(.*)"]);

export default clerkMiddleware(async (auth, req) => {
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
