"use client";

import Link from "next/link";
import { useActionState } from "react";
import { verifyEmailAction } from "../actions";
import { Field, FormMessage, SubmitButton } from "@/components/auth/fields";
import { ResendCodeButton } from "@/components/auth/ResendCodeButton";
import { CODE_LENGTH } from "@/lib/auth/validation";

export function VerifyEmailForm({ email }: { email: string }) {
  const [state, action] = useActionState(verifyEmailAction, {});

  return (
    <div className="space-y-6">
      <p className="rounded-lg border border-line bg-panel px-3 py-2.5 text-sm text-zinc-300">
        Sent to <span className="font-medium text-white">{email}</span>
        <span className="text-zinc-500"> · </span>
        <Link
          href={`/change-email?email=${encodeURIComponent(email)}`}
          className="font-medium text-lime hover:underline"
        >
          Change email
        </Link>
      </p>

      <form action={action} noValidate className="space-y-5">
        <input type="hidden" name="email" value={email} />
        <Field
          name="code"
          label="Verification code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern={`\\d{${CODE_LENGTH}}`}
          maxLength={CODE_LENGTH}
          placeholder={"0".repeat(CODE_LENGTH)}
          required
          autoFocus
          className="h-14 text-center font-mono text-2xl tracking-[0.5em]"
          error={state.fieldErrors?.code}
        />
        <FormMessage error={state.error} />
        <SubmitButton pendingText="Verifying…">Verify email</SubmitButton>
      </form>

      <ResendCodeButton email={email} />
    </div>
  );
}
