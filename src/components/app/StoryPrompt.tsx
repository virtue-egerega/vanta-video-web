"use client";

import { useRef, useState } from "react";

export const promptSuggestions = [
  { label: "Bedtime fable", prompt: "A bedtime fable about a shy firefly who learns to glow" },
  { label: "Product launch ad", prompt: "A 30-second launch ad for a solar-powered phone charger" },
  { label: "History explainer", prompt: "A 2-minute explainer on how the printing press changed the world" },
];

export function StoryPrompt() {
  const [prompt, setPrompt] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div>
      <form
        action="/studio/video/new"
        className="flex max-w-xl flex-col gap-2 rounded-xl border border-line bg-ink/60 p-1.5 sm:flex-row sm:items-center"
      >
        <label htmlFor="story-idea" className="sr-only">
          Describe a story in one line
        </label>
        <input
          ref={inputRef}
          id="story-idea"
          name="prompt"
          required
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="Describe a story in one line…"
          className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-lg bg-lime px-4 py-2 text-sm font-semibold whitespace-nowrap text-ink transition-colors hover:bg-lime-hover"
        >
          Start story
        </button>
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
        <span className="text-zinc-500">Try:</span>
        {promptSuggestions.map((suggestion) => (
          <button
            key={suggestion.label}
            type="button"
            onClick={() => {
              setPrompt(suggestion.prompt);
              inputRef.current?.focus();
            }}
            className="rounded-full border border-line bg-ink/60 px-3 py-1.5 font-medium text-zinc-200 transition-colors hover:border-lime hover:text-white"
          >
            {suggestion.label}
          </button>
        ))}
      </div>
    </div>
  );
}
