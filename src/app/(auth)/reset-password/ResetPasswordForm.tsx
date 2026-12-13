"use client";

import { useActionState } from "react";
import { resetPasswordAction } from "../actions";
import { FormMessage, PasswordField, SubmitButton } from "@/components/auth/fields";
import { PASSWORD_MIN_LENGTH } from "@/lib/auth/validation";

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action] = useActionState(resetPasswordAction, {});
  const errors = state.fieldErrors ?? {};

  return (
    <form action={action} noValidate className="space-y-5">
      <input type="hidden" name="token" value={token} />
      <PasswordField
        name="password"
        label="New password"
        autoComplete="new-password"
        placeholder={`At least ${PASSWORD_MIN_LENGTH} characters`}
        minLength={PASSWORD_MIN_LENGTH}
        required
        autoFocus
        error={errors.password}
      />
      <PasswordField
        name="confirmPassword"
        label="Confirm new password"
        autoComplete="new-password"
        placeholder="Type it again"
        required
        error={errors.confirmPassword}
      />
      <FormMessage error={state.error} />
      <SubmitButton pendingText="Saving…">Reset password</SubmitButton>
    </form>
  );
}
