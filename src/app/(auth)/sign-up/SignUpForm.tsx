"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signUpAction } from "../actions";
import { Field, FieldError, FormMessage, PasswordField, SubmitButton } from "@/components/auth/fields";
import { PASSWORD_MIN_LENGTH } from "@/lib/auth/validation";

export function SignUpForm() {
  const [state, action] = useActionState(signUpAction, {});
  const errors = state.fieldErrors ?? {};

  return (
    <form action={action} noValidate className="space-y-5">
      <Field
        name="name"
        label="Full name"
        autoComplete="name"
        placeholder="Ada Okafor"
        required
        defaultValue={state.values?.name}
        error={errors.name}
      />
      <Field
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="you@studio.com"
        required
        defaultValue={state.values?.email}
        error={errors.email}
      />
      <PasswordField
        name="password"
        label="Password"
        autoComplete="new-password"
        placeholder={`At least ${PASSWORD_MIN_LENGTH} characters`}
        minLength={PASSWORD_MIN_LENGTH}
        required
        error={errors.password}
      />

      <div>
        <label className="flex items-center gap-3 text-xs text-zinc-300">
          <input
            type="checkbox"
            name="terms"
            aria-invalid={errors.terms ? true : undefined}
            aria-describedby={errors.terms ? "terms-error" : undefined}
            className="size-4 accent-lime"
          />
          <span>
            I agree to the{" "}
            <Link href="/terms" className="font-medium text-lime hover:underline">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="font-medium text-lime hover:underline">
              Privacy Policy
            </Link>
          </span>
        </label>
        <FieldError id="terms-error" message={errors.terms} />
      </div>

      <FormMessage error={state.error} />
      <SubmitButton pendingText="Creating account…">Continue</SubmitButton>
    </form>
  );
}
