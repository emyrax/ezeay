import assert from "node:assert/strict";
import test from "node:test";
import {
  loginUrlFor,
  onboardingUrlFor,
  safeRedirectPath,
  signupUrlFor,
} from "./redirect";

test("safeRedirectPath allows internal paths", () => {
  assert.equal(safeRedirectPath("/app/quests"), "/app/quests");
  assert.equal(safeRedirectPath(" /onboarding?x=1 "), "/onboarding?x=1");
  assert.equal(safeRedirectPath(["/app/profile"]), "/app/profile");
});

test("safeRedirectPath rejects external and malformed targets", () => {
  assert.equal(safeRedirectPath("https://evil.example"), "/app");
  assert.equal(safeRedirectPath("//evil.example"), "/app");
  assert.equal(safeRedirectPath("/\\evil.example"), "/app");
  assert.equal(safeRedirectPath("app"), "/app");
  assert.equal(safeRedirectPath(""), "/app");
  assert.equal(safeRedirectPath(null), "/app");
  assert.equal(safeRedirectPath(undefined, "/onboarding"), "/onboarding");
});

test("safeRedirectPath keeps an explicit fallback", () => {
  assert.equal(safeRedirectPath("https://evil.example", "/login"), "/login");
});

test("onboardingUrlFor preserves a safe redirect", () => {
  assert.equal(onboardingUrlFor(null), "/onboarding");
  assert.equal(
    onboardingUrlFor("/app/quests"),
    "/onboarding?redirect=%2Fapp%2Fquests",
  );
  assert.equal(
    onboardingUrlFor("https://evil.example"),
    "/onboarding?redirect=%2Fapp",
  );
});

test("signupUrlFor points at onboarding with the login utm", () => {
  assert.equal(
    signupUrlFor("/app/quests"),
    "/onboarding?utm_content=login-page&redirect=%2Fapp%2Fquests",
  );
  assert.equal(
    signupUrlFor("https://evil.example"),
    "/onboarding?utm_content=login-page&redirect=%2Fapp",
  );
});

test("loginUrlFor adds redirect_url only for non-default targets", () => {
  assert.equal(loginUrlFor("/app"), "/login");
  assert.equal(
    loginUrlFor("/app/quests"),
    "/login?redirect_url=%2Fapp%2Fquests",
  );
});
