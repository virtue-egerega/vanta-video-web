import { describe, it, expect } from "vitest";
import { collectErrors, validateCode, validateEmail, validateName, validatePassword } from "./validation";

describe("auth validation", () => {
  it("validates names", () => {
    expect(validateName("Ada Okafor")).toBeUndefined();
    expect(validateName("   ")).toBe("Enter your full name.");
    expect(validateName("a".repeat(101))).toMatch(/100 characters/);
  });

  it("validates emails", () => {
    expect(validateEmail("you@studio.com")).toBeUndefined();
    expect(validateEmail("")).toBe("Enter your email address.");
    expect(validateEmail("not-an-email")).toBe("Enter a valid email address.");
  });

  it("requires passwords of at least 8 characters", () => {
    expect(validatePassword("12345678")).toBeUndefined();
    expect(validatePassword("")).toBe("Enter a password.");
    expect(validatePassword("1234567")).toMatch(/at least 8/);
  });

  it("requires a 6-digit code", () => {
    expect(validateCode("123456")).toBeUndefined();
    expect(validateCode(" 123456 ")).toBeUndefined();
    expect(validateCode("12345")).toBeDefined();
    expect(validateCode("12a456")).toBeDefined();
  });

  it("drops empty entries when collecting errors", () => {
    expect(collectErrors({ a: undefined, b: "Bad" })).toEqual({ b: "Bad" });
  });
});
