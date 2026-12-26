import assert from "node:assert/strict";
import test from "node:test";
import { authErrorMessage, extractAuthError } from "./errors";

test("maps known Clerk error codes to friendly messages", () => {
  assert.equal(
    authErrorMessage({ code: "form_password_incorrect", message: "raw" }),
    "That password doesn't match. Try again or reset your password.",
  );
  assert.equal(
    authErrorMessage({ code: "form_identifier_exists" }),
    "An account with this email already exists. Sign in instead.",
  );
});

test("extracts nested API response errors", () => {
  const error = {
    message: "Request failed",
    errors: [
      {
        code: "form_identifier_not_found",
        message: "Couldn't find your account.",
        longMessage: "Couldn't find your account.",
      },
    ],
  };
  assert.deepEqual(extractAuthError(error), {
    code: "form_identifier_not_found",
    message: "Couldn't find your account.",
  });
  assert.equal(
    authErrorMessage(error),
    "We couldn't find an account with that email address.",
  );
});

test("prefers longMessage for unknown codes", () => {
  assert.equal(
    authErrorMessage({
      code: "something_new",
      message: "internal detail",
      longMessage: "Please try another method.",
    }),
    "Please try another method.",
  );
});

test("falls back for empty or non-object errors", () => {
  assert.equal(authErrorMessage(null), "Something went wrong. Please try again.");
  assert.equal(
    authErrorMessage({}, "Could not sign in."),
    "Could not sign in.",
  );
});
