"use server";

import { redirect } from "next/navigation";
import * as auth from "@/lib/auth/service";
import {
  collectErrors,
  validateCode,
  validateEmail,
  validateName,
  validatePassword,
} from "@/lib/auth/validation";

export type FormState = {
  /** Message for the whole form (shown above the submit button). */
  error?: string;
  /** Confirmation message, for forms that stay on the page after success. */
  success?: string;
  fieldErrors?: Record<string, string>;
  /** Submitted values to refill the form after an error. Never includes passwords. */
  values?: Record<string, string>;
};

const GENERIC_ERROR = "Something went wrong. Please try again.";

function field(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function verifyUrl(email: string) {
  return `/verify-email?email=${encodeURIComponent(email)}`;
}

export async function signUpAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = field(formData, "name").trim();
  const email = field(formData, "email").trim().toLowerCase();
  const password = field(formData, "password");
  const terms = formData.get("terms") === "on";
  const values = { name, email };

  const fieldErrors = collectErrors({
    name: validateName(name),
    email: validateEmail(email),
    password: validatePassword(password),
    terms: terms ? undefined : "You need to accept the Terms and Privacy Policy.",
  });
  if (Object.keys(fieldErrors).length) return { fieldErrors, values };

  try {
    await auth.createAccount({ name, email, password });
  } catch (error) {
    return { error: error instanceof auth.AuthError ? error.message : GENERIC_ERROR, values };
  }
  redirect(verifyUrl(email));
}

export async function signInAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = field(formData, "email").trim().toLowerCase();
  const password = field(formData, "password");
  const values = { email };

  const fieldErrors = collectErrors({
    email: validateEmail(email),
    password: password ? undefined : "Enter your password.",
  });
  if (Object.keys(fieldErrors).length) return { fieldErrors, values };

  let verified: boolean;
  try {
    ({ verified } = await auth.signIn({ email, password }));
  } catch (error) {
    return {
      error: error instanceof auth.AuthError ? error.message : "Incorrect email or password.",
      values,
    };
  }
  if (!verified) {
    await auth.sendVerificationCode(email);
    redirect(verifyUrl(email));
  }
  redirect("/dashboard");
}

export async function verifyEmailAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = field(formData, "email");
  const code = field(formData, "code").trim();

  const fieldErrors = collectErrors({ code: validateCode(code) });
  if (Object.keys(fieldErrors).length) return { fieldErrors };

  try {
    await auth.verifyEmailCode({ email, code });
  } catch (error) {
    return {
      error: error instanceof auth.AuthError ? error.message : "That code is invalid or has expired.",
    };
  }
  redirect("/dashboard");
}

/** Used by the "Resend code" button on the verification screen. */
export async function resendCodeAction(email: string): Promise<FormState> {
  if (validateEmail(email)) return { error: "We couldn't find the email to resend to." };
  try {
    await auth.sendVerificationCode(email);
  } catch {
    return { error: GENERIC_ERROR };
  }
  return { success: `We sent a new code to ${email}.` };
}

export async function resendVerificationAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const email = field(formData, "email").trim().toLowerCase();
  const emailError = validateEmail(email);
  if (emailError) return { fieldErrors: { email: emailError }, values: { email } };

  try {
    await auth.sendVerificationCode(email);
  } catch {
    return { error: GENERIC_ERROR, values: { email } };
  }
  // Same outcome whether or not the account exists, so the form can't be used
  // to find out who has an account.
  redirect(verifyUrl(email));
}

export async function changeEmailAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const currentEmail = field(formData, "currentEmail");
  const newEmail = field(formData, "newEmail").trim().toLowerCase();
  const password = field(formData, "password");
  const values = { newEmail };

  if (validateEmail(currentEmail)) {
    return {
      error: "We couldn't tell which account to update. Start again from Resend verification.",
      values,
    };
  }

  const fieldErrors = collectErrors({
    newEmail:
      validateEmail(newEmail) ??
      (newEmail === currentEmail.toLowerCase() ? "That's already your email." : undefined),
    password: password ? undefined : "Enter your password to confirm it's you.",
  });
  if (Object.keys(fieldErrors).length) return { fieldErrors, values };

  try {
    await auth.changePendingEmail({ currentEmail, newEmail, password });
  } catch (error) {
    return { error: error instanceof auth.AuthError ? error.message : GENERIC_ERROR, values };
  }
  redirect(verifyUrl(newEmail));
}

export async function forgotPasswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const email = field(formData, "email").trim().toLowerCase();
  const emailError = validateEmail(email);
  if (emailError) return { fieldErrors: { email: emailError }, values: { email } };

  try {
    await auth.requestPasswordReset(email);
  } catch {
    return { error: GENERIC_ERROR, values: { email } };
  }
  return {
    success: `If an account exists for ${email}, you'll get an email with a link to reset your password.`,
    values: { email },
  };
}

export async function resetPasswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const token = field(formData, "token");
  const password = field(formData, "password");
  const confirm = field(formData, "confirmPassword");

  const fieldErrors = collectErrors({
    password: validatePassword(password),
    confirmPassword: confirm === password ? undefined : "Passwords don't match.",
  });
  if (Object.keys(fieldErrors).length) return { fieldErrors };

  try {
    await auth.resetPassword({ token, password });
  } catch (error) {
    return {
      error:
        error instanceof auth.AuthError
          ? error.message
          : "This reset link is invalid or has expired. Request a new one.",
    };
  }
  redirect("/sign-in?reset=success");
}

export async function googleSignInAction(): Promise<FormState> {
  let url: string | null;
  try {
    url = await auth.getGoogleSignInUrl();
  } catch {
    return { error: GENERIC_ERROR };
  }
  if (!url) return { error: "Google sign-in isn't available yet. Use your email instead." };
  redirect(url);
}
