"use client";

import { useActionState, useState, useTransition, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { FilmThumbnail } from "@/components/app/FilmThumbnail";
import {
  estimateCredits,
  formats,
  genres,
  lengthOption,
  lengths,
  STORY_MAX_LENGTH,
  styleOption,
  TITLE_MAX_LENGTH,
  visualStyles,
  type StorySetup,
} from "@/lib/story/options";
import { createStoryAction, expandStoryAction } from "./actions";

const fieldClass =
  "w-full rounded-lg border border-line bg-panel px-3 text-sm text-white placeholder:text-zinc-500 transition-colors focus:border-lime focus:outline-none";
const labelClass = "mb-2 block text-xs font-medium text-zinc-200";

export function StorySetupForm({ initial }: { initial: StorySetup }) {
  const [setup, setSetup] = useState(initial);
  const [state, formAction] = useActionState(createStoryAction, {});
  const [expanding, startExpanding] = useTransition();
  const [expandError, setExpandError] = useState<string>();

  const update = <K extends keyof StorySetup>(key: K, value: StorySetup[K]) =>
    setSetup((current) => ({ ...current, [key]: value }));

  function expand() {
    setExpandError(undefined);
    startExpanding(async () => {
      const result = await expandStoryAction({
        story: setup.story,
        genre: setup.genre,
        lengthSeconds: setup.lengthSeconds,
      });
      if (result.story) update("story", result.story);
      else setExpandError(result.error);
    });
  }

  const storyError = state.fieldErrors?.story;

  return (
    <form action={formAction} className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-7">
        <div>
          <label htmlFor="title" className={labelClass}>
            Title
          </label>
          <input
            id="title"
            name="title"
            value={setup.title}
            onChange={(e) => update("title", e.target.value)}
            maxLength={TITLE_MAX_LENGTH}
            placeholder="The Lighthouse Letter"
            className={`${fieldClass} h-11`}
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <label htmlFor="story" className="text-xs font-medium text-zinc-200">
              Your story or script
            </label>
            <button
              type="button"
              onClick={expand}
              disabled={expanding || !setup.story.trim()}
              className="flex items-center gap-1.5 rounded-lg border border-line bg-panel px-2.5 py-1.5 text-xs font-medium text-lime transition-colors hover:border-lime disabled:cursor-not-allowed disabled:opacity-50"
            >
              <SparkleIcon />
              {expanding ? "Expanding…" : "Expand with AI"}
            </button>
          </div>
          <textarea
            id="story"
            name="story"
            value={setup.story}
            onChange={(e) => update("story", e.target.value)}
            maxLength={STORY_MAX_LENGTH}
            rows={7}
            aria-invalid={storyError ? true : undefined}
            aria-describedby="story-hint"
            placeholder="On a storm-beaten island, an old lighthouse keeper finds a bottle with a letter dated fifty years in the future. It's in her own handwriting…"
            className={`${fieldClass} resize-y py-3 leading-relaxed aria-invalid:border-red-400`}
          />
          <div id="story-hint" aria-live="polite" className="mt-1.5 space-y-1 text-xs">
            {storyError && <p className="text-red-400">{storyError}</p>}
            {expandError && <p className="text-red-400">{expandError}</p>}
            <p className="text-zinc-500">
              Paste a full script, or a few lines — Vanta will break it into scenes.
            </p>
          </div>
        </div>

        <ChoiceGroup legend="Genre & mood">
          <div className="flex flex-wrap gap-2">
            {genres.map((genre) => (
              <Choice
                key={genre}
                name="genre"
                value={genre}
                checked={setup.genre === genre}
                onChange={() => update("genre", genre)}
                className="inline-block rounded-full border border-line bg-panel px-4 py-2 text-xs font-medium text-zinc-200 peer-checked:border-lime peer-checked:bg-lime peer-checked:text-ink"
              >
                {genre}
              </Choice>
            ))}
          </div>
        </ChoiceGroup>

        <ChoiceGroup legend="Visual style">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
            {visualStyles.map((style) => (
              <Choice
                key={style.id}
                name="style"
                value={style.id}
                checked={setup.style === style.id}
                onChange={() => update("style", style.id)}
                className="block overflow-hidden rounded-xl border-2 border-transparent bg-panel peer-checked:border-lime"
              >
                <FilmThumbnail palette={style.palette} className="aspect-[16/10] w-full" />
                <span className="block px-2.5 py-2 text-xs font-semibold">{style.name}</span>
              </Choice>
            ))}
          </div>
        </ChoiceGroup>

        <div className="flex flex-wrap gap-8">
          <ChoiceGroup legend="Format">
            <Segmented>
              {formats.map((format) => (
                <Choice
                  key={format}
                  name="format"
                  value={format}
                  checked={setup.format === format}
                  onChange={() => update("format", format)}
                  className={segmentClass}
                >
                  {format}
                </Choice>
              ))}
            </Segmented>
          </ChoiceGroup>

          <ChoiceGroup legend="Length">
            <Segmented>
              {lengths.map((length) => (
                <Choice
                  key={length.seconds}
                  name="lengthSeconds"
                  value={String(length.seconds)}
                  checked={setup.lengthSeconds === length.seconds}
                  onChange={() => update("lengthSeconds", length.seconds)}
                  className={segmentClass}
                >
                  {length.label}
                </Choice>
              ))}
            </Segmented>
          </ChoiceGroup>
        </div>
      </div>

      <Preview setup={setup} error={state.error} />
    </form>
  );
}

function Preview({ setup, error }: { setup: StorySetup; error?: string }) {
  const style = styleOption(setup.style);
  const length = lengthOption(setup.lengthSeconds);
  const credits = estimateCredits(setup.lengthSeconds);
  const frameClass = {
    "16:9": "aspect-video w-full",
    "9:16": "aspect-[9/16] h-full",
    "1:1": "aspect-square h-full",
  }[setup.format];

  const rows: [string, ReactNode][] = [
    ["Genre", setup.genre],
    ["Style", style.name],
    ["Format", setup.format],
    ["Length", length.label],
    ["Est. scenes", length.scenes],
    ["Credits", credits === null ? "—" : `${credits} credits`],
  ];

  return (
    <aside aria-label="Preview" className="lg:sticky lg:top-6 lg:self-start">
      <div className="rounded-2xl border border-line bg-panel p-5">
        <h2 className="text-sm font-bold">Preview</h2>
        <div className="mt-4 flex aspect-[5/4] items-center justify-center overflow-hidden rounded-lg bg-ink p-3">
          <div className={`${frameClass} overflow-hidden rounded`}>
            <FilmThumbnail palette={style.palette} className="size-full" />
          </div>
        </div>

        <dl className="mt-4 space-y-2 text-xs">
          {rows.map(([term, value]) => (
            <div key={term} className="flex justify-between gap-4">
              <dt className="text-zinc-400">{term}</dt>
              <dd className="font-semibold text-white">{value}</dd>
            </div>
          ))}
        </dl>

        {error && (
          <p role="alert" className="mt-4 rounded-lg border border-red-400/30 bg-red-400/10 px-3 py-2 text-xs text-red-300">
            {error}
          </p>
        )}
        <ContinueButton />
        <p className="mt-3 text-center text-xs text-zinc-500">Nothing renders until step 5.</p>
      </div>
    </aside>
  );
}

function ContinueButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="mt-5 h-11 w-full rounded-lg bg-lime text-sm font-semibold text-ink transition-colors hover:bg-lime-hover disabled:cursor-wait disabled:opacity-70"
    >
      {pending ? "Saving…" : <>Continue to characters <span aria-hidden="true">→</span></>}
    </button>
  );
}

function ChoiceGroup({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className={labelClass}>{legend}</legend>
      {children}
    </fieldset>
  );
}

const segmentClass =
  "block rounded-md px-3 py-1.5 text-xs font-medium text-zinc-400 peer-checked:bg-line peer-checked:text-white";

function Segmented({ children }: { children: ReactNode }) {
  return <div className="inline-flex gap-1 rounded-lg border border-line bg-panel p-1">{children}</div>;
}

/** A real radio input (keyboard and screen-reader friendly) styled through `peer-checked`. */
function Choice({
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

function SparkleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3.5" fill="currentColor">
      <path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7L12 2Z" />
    </svg>
  );
}
