import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { fieldLabelClass } from "@/components/ui/choices";

export const inputClass =
  "w-full rounded-lg border border-line bg-ink/60 px-3 text-sm text-white placeholder:text-zinc-500 transition-colors focus:border-lime focus:outline-none";

export function Section({
  id,
  number,
  title,
  aside,
  children,
}: {
  id: string;
  number: number;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-6 rounded-2xl border border-line bg-panel p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={`${id}-heading`} className="text-lg font-bold tracking-tight">
          <span className="mr-2 font-mono text-sm text-zinc-500">{String(number).padStart(2, "0")}</span>
          {title}
        </h2>
        {aside}
      </div>
      <div className="space-y-6">{children}</div>
    </section>
  );
}

type LabelProps = { label: string; hint?: string };

export function TextField({ label, hint, id, ...input }: LabelProps & InputHTMLAttributes<HTMLInputElement> & { id: string }) {
  return (
    <div>
      <label htmlFor={id} className={fieldLabelClass}>
        {label}
        {hint && <span className="ml-2 font-normal text-zinc-500">{hint}</span>}
      </label>
      <input id={id} className={`${inputClass} h-10`} {...input} />
    </div>
  );
}

export function TextAreaField({
  label,
  hint,
  id,
  ...textarea
}: LabelProps & TextareaHTMLAttributes<HTMLTextAreaElement> & { id: string }) {
  return (
    <div>
      <label htmlFor={id} className={fieldLabelClass}>
        {label}
        {hint && <span className="ml-2 font-normal text-zinc-500">{hint}</span>}
      </label>
      <textarea id={id} className={`${inputClass} resize-y py-2.5 leading-relaxed`} {...textarea} />
    </div>
  );
}

export function Select<T extends string | number>({
  options,
  value,
  onValueChange,
  className = "",
  ...select
}: Omit<SelectHTMLAttributes<HTMLSelectElement>, "value" | "onChange"> & {
  options: readonly { value: T; label: string }[];
  value: T;
  onValueChange: (value: T) => void;
}) {
  return (
    <select
      value={String(value)}
      onChange={(e) => {
        const match = options.find((o) => String(o.value) === e.target.value);
        if (match) onValueChange(match.value);
      }}
      className={`${inputClass} h-9 w-auto pr-8 ${className}`}
      {...select}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export const textOptions = <T extends string>(values: readonly T[]) =>
  values.map((value) => ({ value, label: value }));

export function TextButton({ children, ...button }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className="text-xs font-semibold text-lime hover:underline disabled:cursor-not-allowed disabled:text-zinc-500 disabled:no-underline"
      {...button}
    >
      {children}
    </button>
  );
}
