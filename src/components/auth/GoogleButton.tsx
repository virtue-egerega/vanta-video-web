"use client";

import { useActionState } from "react";
import { googleSignInAction, type FormState } from "@/app/(auth)/actions";
import { FormMessage } from "./fields";

export function GoogleButton() {
  const [state, action, pending] = useActionState<FormState>(googleSignInAction, {});
  return (
    <>
      <form action={action}>
        <button
          type="submit"
          disabled={pending}
          className="flex h-12 w-full items-center justify-center gap-2.5 rounded-lg border border-line bg-panel text-sm font-semibold transition-colors hover:border-zinc-500 disabled:opacity-70"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
            <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8Z" />
            <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z" />
            <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z" />
            <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.8 3.6-4.9 6.7-4.9Z" />
          </svg>
          Continue with Google
        </button>
      </form>
      {state.error && (
        <div className="mt-3">
          <FormMessage error={state.error} />
        </div>
      )}
      <div className="my-6 flex items-center gap-3 text-xs text-zinc-500">
        <span className="h-px flex-1 bg-line" />
        or with email
        <span className="h-px flex-1 bg-line" />
      </div>
    </>
  );
}
