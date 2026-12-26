import assert from "node:assert/strict";
import test from "node:test";
import {
  hasErrors,
  isValidEmail,
  validateCode,
  validateCredentials,
  validateNewPassword,
  validateSignUp,
} from "./validation";

test("isValidEmail accepts regular addresses", () => {
  assert.equal(isValidEmail("learner@example.com"), true);
  assert.equal(isValidEmail("bad"), false);
  assert.equal(isValidEmail("a@b"), false);
});

test("validateCredentials requires an email and password", () => {
  assert.deepEqual(validateCredentials("", ""), {
    email: "Email address is required.",
    password: "Password is required.",
  });
  assert.deepEqual(validateCredentials("nope", "secret"), {
    email: "Enter a valid email address.",
  });
  assert.equal(hasErrors(validateCredentials("a@b.co", "secret")), false);
});

test("validateSignUp enforces minimum password length", () => {
  assert.deepEqual(validateSignUp("a@b.co", "short"), {
    password: "Password must be at least 8 characters.",
  });
  assert.equal(hasErrors(validateSignUp("a@b.co", "longenough")), false);
});

test("validateNewPassword checks confirmation", () => {
  assert.deepEqual(validateNewPassword("longenough", "different"), {
    confirmPassword: "Passwords do not match.",
  });
  assert.equal(hasErrors(validateNewPassword("longenough", "longenough")), false);
});

test("validateCode requires 4-8 numeric digits", () => {
  assert.equal(validateCode(""), "Enter the verification code.");
  assert.equal(validateCode("abc123"), "Enter the numeric code from your email.");
  assert.equal(validateCode("123"), "Enter the numeric code from your email.");
  assert.equal(validateCode("123456"), null);
  assert.equal(validateCode("1234"), null);
});
