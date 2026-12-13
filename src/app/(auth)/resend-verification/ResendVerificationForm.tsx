"use client";

import { useActionState } from "react";
import { resendVerificationAction } from "../actions";
import { Field, FormMessage, SubmitButton } from "@/components/auth/fields";

export function ResendVerificationForm() {
  const [state, action] = useActionState(resendVerificationAction, {});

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
        error={state.fieldErrors?.email}
      />
      <FormMessage error={state.error} />
      <SubmitButton pendingText="Sending…">Send new code</SubmitButton>
    </form>
  );
}
