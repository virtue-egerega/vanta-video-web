"use client";

import type { ReactNode } from "react";
import { FilmThumbnail } from "@/components/app/FilmThumbnail";
import { visualStyles, type VisualStyleId } from "@/lib/story/options";

/**
 * Single-choice pickers built on real radio inputs (keyboard and screen-reader
 * friendly), styled through Tailwind's `peer-checked`. The `name` makes the
 * choice part of any surrounding form's data.
 */

export const fieldLabelClass = "mb-2 block text-xs font-medium text-zinc-200";

export function ChoiceGroup({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className={fieldLabelClass}>{legend}</legend>
      {children}
    </fieldset>
  );
}

export function Choice({
  name,
  value,
  checked,
  onChange,
  className,
  children,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  className: string;
  children: ReactNode;
}) {
  return (
    <label className="relative cursor-pointer">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="peer sr-only"
      />
      <span
        className={`${className} transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-lime`}
      >
        {children}
      </span>
    </label>
  );
}

type Option<T> = { value: T; label: ReactNode };

type ChoicesProps<T extends string | number> = {
  legend: string;
  name: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

/** Rounded pills, e.g. genres. */
export function ChipChoices<T extends string | number>({ legend, name, options, value, onChange }: ChoicesProps<T>) {
  return (
    <ChoiceGroup legend={legend}>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <Choice
            key={option.value}
            name={name}
            value={String(option.value)}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            className="inline-block rounded-full border border-line bg-panel px-4 py-2 text-xs font-medium text-zinc-200 peer-checked:border-lime peer-checked:bg-lime peer-checked:text-ink"
          >
            {option.label}
          </Choice>
        ))}
      </div>
    </ChoiceGroup>
  );
}

/** Joined buttons in a tray, e.g. format and length. */
export function SegmentedChoices<T extends string | number>({ legend, name, options, value, onChange }: ChoicesProps<T>) {
  return (
    <ChoiceGroup legend={legend}>
      <div className="inline-flex flex-wrap gap-1 rounded-lg border border-line bg-panel p-1">
        {options.map((option) => (
          <Choice
            key={option.value}
            name={name}
            value={String(option.value)}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            className="block rounded-md px-3 py-1.5 text-xs font-medium text-zinc-400 peer-checked:bg-line peer-checked:text-white"
          >
            {option.label}
          </Choice>
        ))}
      </div>
    </ChoiceGroup>
  );
}

/** Thumbnail cards for the visual styles. */
export function StyleChoices({
  name = "style",
  value,
  onChange,
  columns = "grid-cols-2 sm:grid-cols-3 xl:grid-cols-5",
}: {
  name?: string;
  value: VisualStyleId;
  onChange: (value: VisualStyleId) => void;
  columns?: string;
}) {
  return (
    <ChoiceGroup legend="Visual style">
      <div className={`grid gap-3 ${columns}`}>
        {visualStyles.map((style) => (
          <Choice
            key={style.id}
            name={name}
            value={style.id}
            checked={value === style.id}
            onChange={() => onChange(style.id)}
            className="block overflow-hidden rounded-xl border-2 border-transparent bg-panel peer-checked:border-lime"
          >
            <FilmThumbnail palette={style.palette} className="aspect-[16/10] w-full" />
            <span className="block px-2.5 py-2 text-xs font-semibold">{style.name}</span>
          </Choice>
        ))}
      </div>
    </ChoiceGroup>
  );
}

export const asOptions = <T extends string | number>(values: readonly T[]): Option<T>[] =>
  values.map((value) => ({ value, label: value }));
