"use client";

import { useEffect, useState, useTransition } from "react";
import { resendCodeAction, type FormState } from "@/app/(auth)/actions";

const COOLDOWN_SECONDS = 30;

export function ResendCodeButton({ email }: { email: string }) {
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [result, setResult] = useState<FormState>({});
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  function resend() {
    startTransition(async () => {
      const next = await resendCodeAction(email);
      setResult(next);
      if (next.success) setSecondsLeft(COOLDOWN_SECONDS);
    });
  }

  const disabled = pending || secondsLeft > 0;

  return (
    <div className="text-sm text-zinc-400">
      Didn&apos;t get it?{" "}
      <button
        type="button"
        onClick={resend}
        disabled={disabled}
        className="font-medium text-lime hover:underline disabled:cursor-not-allowed disabled:text-zinc-500 disabled:no-underline"
      >
        {pending ? "Sending…" : secondsLeft > 0 ? `Resend in ${secondsLeft}s` : "Resend code"}
      </button>
      <p aria-live="polite" className={`mt-2 text-xs ${result.error ? "text-red-400" : "text-lime"}`}>
        {result.error ?? result.success}
      </p>
    </div>
  );
}
