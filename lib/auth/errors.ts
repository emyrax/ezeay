const ERROR_MESSAGES: Record<string, string> = {
  form_identifier_not_found:
    "We couldn't find an account with that email address.",
  form_password_incorrect:
    "That password doesn't match. Try again or reset your password.",
  form_password_pwned:
    "That password has appeared in a data breach. Choose a different password.",
  form_password_length_too_short:
    "Password is too short. Use at least 8 characters.",
  form_password_not_strong_enough:
    "Choose a stronger password with a mix of letters, numbers, and symbols.",
  form_password_validation_failed:
    "That password doesn't meet the requirements. Try a stronger one.",
  form_identifier_exists:
    "An account with this email already exists. Sign in instead.",
  form_param_format_invalid: "Enter a valid email address.",
  form_param_nil: "Please fill in all required fields.",
  form_code_incorrect:
    "That code is incorrect. Check your email and try again.",
  form_code_expired: "That code has expired. Request a new one.",
  verification_expired: "That code has expired. Request a new one.",
  verification_failed: "We couldn't verify that code. Try again.",
  too_many_requests:
    "Too many attempts. Please wait a moment and try again.",
  captcha_invalid:
    "We couldn't verify you're human. Please refresh and try again.",
  session_exists: "You're already signed in. Redirecting…",
  not_allowed_to_sign_up: "New sign-ups are currently unavailable.",
  sign_up_mode_restricted: "New sign-ups are currently unavailable.",
  oauth_access_denied: "Sign-in was cancelled.",
  external_account_not_found:
    "No account is linked to that provider. Try signing up instead.",
  external_account_exists:
    "That account is already linked. Try signing in instead.",
  strategy_for_user_invalid:
    "That sign-in method isn't available for this account.",
  user_locked: "This account is locked. Contact support for help.",
  user_banned: "This account is unavailable. Contact support for help.",
  user_deactivated: "This account is unavailable. Contact support for help.",
};

interface ErrorLike {
  code?: unknown;
  message?: unknown;
  longMessage?: unknown;
  errors?: unknown;
}

function readString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : undefined;
}

export interface ExtractedAuthError {
  code?: string;
  message?: string;
}

export function extractAuthError(error: unknown): ExtractedAuthError {
  if (!error || typeof error !== "object") return {};
  const result: ExtractedAuthError = {};
  const source = error as ErrorLike;

  if (Array.isArray(source.errors) && source.errors.length > 0) {
    const nested = extractAuthError(source.errors[0]);
    if (nested.code) result.code = nested.code;
    if (nested.message) result.message = nested.message;
  }

  const code = readString(source.code);
  if (code && !result.code) result.code = code;

  const message =
    readString(source.longMessage) ?? readString(source.message);
  if (message && !result.message) result.message = message;

  return result;
}

export function authErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  const { code, message } = extractAuthError(error);
  if (code && ERROR_MESSAGES[code]) return ERROR_MESSAGES[code];
  return message ?? fallback;
}
