"use client";

import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import { useFormStatus } from "react-dom";

export const inputClass =
  "h-11 w-full rounded-lg border border-line bg-panel px-3 text-sm text-white placeholder:text-zinc-500 transition-colors focus:border-lime focus:outline-none aria-invalid:border-red-400";

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  name: string;
  label: string;
  error?: string;
  /** Extra content on the right of the label row, e.g. "Forgot password?". */
  labelAside?: ReactNode;
  /** Content placed inside the input's right edge, e.g. a show/hide toggle. */
  trailing?: ReactNode;
};

export function Field({ label, error, labelAside, trailing, id, className, ...input }: FieldProps) {
  const inputId = id ?? input.name;
  const errorId = `${inputId}-error`;
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label htmlFor={inputId} className="text-xs font-medium text-zinc-200">
          {label}
        </label>
        {labelAside}
      </div>
      <div className="relative">
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`${inputClass} ${className ?? ""}`}
          {...input}
        />
        {trailing && (
          <div className="absolute inset-y-0 right-3 flex items-center">{trailing}</div>
        )}
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  );
}

export function PasswordField(props: Omit<FieldProps, "type" | "trailing">) {
  const [visible, setVisible] = useState(false);
  return (
    <Field
      {...props}
      type={visible ? "text" : "password"}
      className="pr-16"
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="text-xs text-zinc-400 hover:text-white"
        >
          {visible ? "Hide" : "Show"}
        </button>
      }
    />
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-xs text-red-400">
      {message}
    </p>
  );
}

export function FormMessage({ error, success }: { error?: string; success?: string }) {
  return (
    <div aria-live="polite">
      {error && (
        <p role="alert" className="rounded-lg border border-red-400/30 bg-red-400/10 px-3 py-2.5 text-sm text-red-300">
          {error}
        </p>
      )}
      {success && (
        <p className="rounded-lg border border-lime/30 bg-lime/10 px-3 py-2.5 text-sm text-lime">
          {success}
        </p>
      )}
    </div>
  );
}

export function SubmitButton({ children, pendingText }: { children: ReactNode; pendingText: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="h-12 w-full rounded-lg bg-lime text-sm font-semibold text-ink transition-colors hover:bg-lime-hover disabled:cursor-wait disabled:opacity-70"
    >
      {pending ? pendingText : children}
    </button>
  );
}
