import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("next/navigation", () => ({ redirect: vi.fn() }));

import { SignUpForm } from "./SignUpForm";

describe("SignUpForm", () => {
  it("shows an error on each invalid field after submitting", async () => {
    const user = userEvent.setup();
    render(<SignUpForm />);

    await user.type(screen.getByLabelText("Full name"), "Ada Okafor");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(await screen.findByText("Enter your email address.")).toBeInTheDocument();
    expect(screen.getByText("Enter a password.")).toBeInTheDocument();
    expect(screen.getByText("You need to accept the Terms and Privacy Policy.")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
    // The name survives the round trip.
    expect(screen.getByLabelText("Full name")).toHaveValue("Ada Okafor");
  });

  it("toggles password visibility", async () => {
    const user = userEvent.setup();
    render(<SignUpForm />);
    const password = screen.getByLabelText("Password");
    expect(password).toHaveAttribute("type", "password");
    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(password).toHaveAttribute("type", "text");
  });
});
