"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signInAction } from "../actions";
import { Field, FormMessage, PasswordField, SubmitButton } from "@/components/auth/fields";

export function SignInForm() {
  const [state, action] = useActionState(signInAction, {});
  const errors = state.fieldErrors ?? {};

  return (
    <form action={action} noValidate className="space-y-5">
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
        autoComplete="current-password"
        placeholder="Your password"
        required
        error={errors.password}
        labelAside={
          <Link href="/forgot-password" className="text-xs font-medium text-lime hover:underline">
            Forgot password?
          </Link>
        }
      />

      <FormMessage error={state.error} />
      <SubmitButton pendingText="Signing in…">Sign in</SubmitButton>

      <p className="text-center text-xs text-zinc-400">
        Didn&apos;t verify your email?{" "}
        <Link href="/resend-verification" className="font-medium text-lime hover:underline">
          Resend verification
        </Link>
      </p>
    </form>
  );
}
