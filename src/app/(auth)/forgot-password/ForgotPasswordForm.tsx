"use client";

import Link from "next/link";
import { useActionState } from "react";
import { forgotPasswordAction } from "../actions";
import { Field, FormMessage, SubmitButton } from "@/components/auth/fields";

export function ForgotPasswordForm() {
  const [state, action] = useActionState(forgotPasswordAction, {});

  if (state.success) {
    return (
      <div className="space-y-6">
        <FormMessage success={state.success} />
        <form action={action} className="text-sm text-zinc-400">
          <input type="hidden" name="email" value={state.values?.email ?? ""} />
          Nothing in your inbox? Check your spam folder or{" "}
          <button type="submit" className="font-medium text-lime hover:underline">
            send it again
          </button>
          .
        </form>
        <Link
          href="/sign-in"
          className="flex h-12 w-full items-center justify-center rounded-lg border border-line bg-panel text-sm font-semibold transition-colors hover:border-zinc-500"
        >
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="space-y-5">
      <Field
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="you@studio.com"
        required
        autoFocus
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email}
      />
      <FormMessage error={state.error} />
      <SubmitButton pendingText="Sending…">Send reset link</SubmitButton>
    </form>
  );
}
