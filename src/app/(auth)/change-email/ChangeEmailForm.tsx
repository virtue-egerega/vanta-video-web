"use client";

import { useActionState } from "react";
import { changeEmailAction } from "../actions";
import { Field, FormMessage, PasswordField, SubmitButton } from "@/components/auth/fields";

export function ChangeEmailForm({ currentEmail }: { currentEmail: string }) {
  const [state, action] = useActionState(changeEmailAction, {});
  const errors = state.fieldErrors ?? {};

  return (
    <form action={action} noValidate className="space-y-5">
      <input type="hidden" name="currentEmail" value={currentEmail} />
      {currentEmail && (
        <p className="text-sm text-zinc-400">
          Current email: <span className="font-medium text-white">{currentEmail}</span>
        </p>
      )}
      <Field
        name="newEmail"
        label="New email"
        type="email"
        autoComplete="email"
        placeholder="you@studio.com"
        required
        defaultValue={state.values?.newEmail}
        error={errors.newEmail}
      />
      <PasswordField
        name="password"
        label="Password"
        autoComplete="current-password"
        placeholder="The password you just created"
        required
        error={errors.password}
      />
      <FormMessage error={state.error} />
      <SubmitButton pendingText="Updating…">Update email and send code</SubmitButton>
    </form>
  );
}
