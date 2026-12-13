import { beforeEach, describe, expect, it, vi } from "vitest";

const redirect = vi.hoisted(() =>
  vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
  }),
);
vi.mock("next/navigation", () => ({ redirect }));
vi.mock("@/lib/auth/service", () => ({
  AuthError: class AuthError extends Error {},
  createAccount: vi.fn(),
  signIn: vi.fn(async () => ({ verified: true })),
  sendVerificationCode: vi.fn(),
  verifyEmailCode: vi.fn(),
  changePendingEmail: vi.fn(),
  requestPasswordReset: vi.fn(),
  resetPassword: vi.fn(),
  getGoogleSignInUrl: vi.fn(async () => null),
}));

import * as auth from "@/lib/auth/service";
import {
  changeEmailAction,
  forgotPasswordAction,
  googleSignInAction,
  resetPasswordAction,
  signInAction,
  signUpAction,
  verifyEmailAction,
} from "./actions";

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

beforeEach(() => vi.clearAllMocks());

describe("signUpAction", () => {
  it("returns field errors and keeps non-secret values", async () => {
    const state = await signUpAction({}, form({ name: "Ada", email: "bad", password: "short" }));
    expect(state.fieldErrors).toEqual({
      email: "Enter a valid email address.",
      password: "Password must be at least 8 characters.",
      terms: "You need to accept the Terms and Privacy Policy.",
    });
    expect(state.values).toEqual({ name: "Ada", email: "bad" });
    expect(auth.createAccount).not.toHaveBeenCalled();
  });

  it("creates the account and sends the user to verification", async () => {
    await expect(
      signUpAction(
        {},
        form({ name: "Ada", email: "Ada@Studio.com", password: "longenough", terms: "on" }),
      ),
    ).rejects.toThrow("REDIRECT:/verify-email?email=ada%40studio.com");
    expect(auth.createAccount).toHaveBeenCalledWith({
      name: "Ada",
      email: "ada@studio.com",
      password: "longenough",
    });
  });

  it("shows a generic error when the backend fails", async () => {
    vi.mocked(auth.createAccount).mockRejectedValueOnce(new Error("db down"));
    const state = await signUpAction(
      {},
      form({ name: "Ada", email: "ada@studio.com", password: "longenough", terms: "on" }),
    );
    expect(state.error).toBe("Something went wrong. Please try again.");
  });
});

describe("signInAction", () => {
  it("sends unverified accounts to verification", async () => {
    vi.mocked(auth.signIn).mockResolvedValueOnce({ verified: false });
    await expect(
      signInAction({}, form({ email: "ada@studio.com", password: "x" })),
    ).rejects.toThrow("REDIRECT:/verify-email?email=ada%40studio.com");
    expect(auth.sendVerificationCode).toHaveBeenCalledWith("ada@studio.com");
  });

  it("does not reveal why sign-in failed", async () => {
    vi.mocked(auth.signIn).mockRejectedValueOnce(new Error("no such user"));
    const state = await signInAction({}, form({ email: "ada@studio.com", password: "x" }));
    expect(state.error).toBe("Incorrect email or password.");
  });
});

describe("verifyEmailAction", () => {
  it("rejects malformed codes before calling the backend", async () => {
    const state = await verifyEmailAction({}, form({ email: "ada@studio.com", code: "12" }));
    expect(state.fieldErrors?.code).toBeDefined();
    expect(auth.verifyEmailCode).not.toHaveBeenCalled();
  });

  it("opens the dashboard once the email is verified", async () => {
    await expect(
      verifyEmailAction({}, form({ email: "ada@studio.com", code: "123456" })),
    ).rejects.toThrow("REDIRECT:/dashboard");
  });
});

describe("changeEmailAction", () => {
  it("refuses the same email", async () => {
    const state = await changeEmailAction(
      {},
      form({ currentEmail: "ada@studio.com", newEmail: "ADA@studio.com", password: "x" }),
    );
    expect(state.fieldErrors?.newEmail).toBe("That's already your email.");
  });

  it("refuses when the current email is unknown", async () => {
    const state = await changeEmailAction(
      {},
      form({ currentEmail: "", newEmail: "new@studio.com", password: "x" }),
    );
    expect(state.error).toMatch(/couldn't tell which account/);
  });
});

describe("forgotPasswordAction", () => {
  it("gives the same answer whether or not the account exists", async () => {
    const state = await forgotPasswordAction({}, form({ email: "who@studio.com" }));
    expect(state.success).toMatch(/If an account exists for who@studio.com/);
  });
});

describe("resetPasswordAction", () => {
  it("requires matching passwords", async () => {
    const state = await resetPasswordAction(
      {},
      form({ token: "t", password: "longenough", confirmPassword: "different" }),
    );
    expect(state.fieldErrors).toEqual({ confirmPassword: "Passwords don't match." });
  });
});

describe("googleSignInAction", () => {
  it("explains when Google sign-in is not set up", async () => {
    const state = await googleSignInAction();
    expect(state.error).toMatch(/isn't available yet/);
  });
});
