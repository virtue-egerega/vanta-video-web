import type { ScenePalette } from "@/lib/app/data";

/** Choices on the "Set up your story" step. Product configuration, not user data. */

export const genres = [
  "Mystery",
  "Adventure",
  "Comedy",
  "Drama",
  "Sci-fi",
  "Fantasy",
  "Documentary",
  "Kids",
] as const;
export type Genre = (typeof genres)[number];

export const visualStyles = [
  { id: "cinematic", name: "Cinematic", palette: { sky: "#1B2A3A", sun: "#F4C66B", hills: "#0F1C28" } },
  { id: "3d-animation", name: "3D animation", palette: { sky: "#FFE8D6", sun: "#FF8A5B", hills: "#6BB7A8" } },
  { id: "ink-sketch", name: "Ink sketch", palette: { sky: "#F2EEE3", sun: "#D84A3A", hills: "#1C1C1C" } },
  { id: "neo-noir", name: "Neo-noir", palette: { sky: "#120F24", sun: "#FF4FD8", hills: "#2A2350" } },
  { id: "anime", name: "Anime", palette: { sky: "#BFE3FF", sun: "#FFFFFF", hills: "#3F7D58" } },
  { id: "watercolor", name: "Watercolor", palette: { sky: "#EEF1EA", sun: "#F2A7A0", hills: "#8FB3CF" } },
] as const satisfies readonly { id: string; name: string; palette: ScenePalette }[];
export type VisualStyleId = (typeof visualStyles)[number]["id"];

export const formats = ["16:9", "9:16", "1:1"] as const;
export type Format = (typeof formats)[number];

export const lengths = [
  { seconds: 30, label: "30 sec", scenes: "3–4" },
  { seconds: 60, label: "1 min", scenes: "5–7" },
  { seconds: 180, label: "3 min", scenes: "14–18" },
  { seconds: 300, label: "5 min", scenes: "22–28" },
] as const;
export type LengthSeconds = (typeof lengths)[number]["seconds"];

export type StorySetup = {
  title: string;
  story: string;
  genre: Genre;
  style: VisualStyleId;
  format: Format;
  lengthSeconds: LengthSeconds;
};

export const defaultStorySetup: StorySetup = {
  title: "",
  story: "",
  genre: "Mystery",
  style: "cinematic",
  format: "16:9",
  lengthSeconds: 60,
};

export type Template = {
  slug: string;
  name: string;
  length: string;
  preset: Partial<StorySetup>;
};

export const templates: Template[] = [
  { slug: "short-film", name: "Short film", length: "3–5 min", preset: { format: "16:9", lengthSeconds: 180 } },
  { slug: "vertical-story", name: "Vertical story", length: "30–60 sec", preset: { format: "9:16", lengthSeconds: 60 } },
  { slug: "product-ad", name: "Product ad", length: "15–30 sec", preset: { format: "1:1", lengthSeconds: 30 } },
  {
    slug: "kids-storybook",
    name: "Kids' storybook",
    length: "2–4 min",
    preset: { format: "16:9", lengthSeconds: 180, genre: "Kids", style: "watercolor" },
  },
];

/**
 * Render price. TODO: set when pricing is decided; until then the preview
 * shows "—" instead of a number.
 */
export const CREDITS_PER_MINUTE: number | null = null;

export function estimateCredits(lengthSeconds: number): number | null {
  if (CREDITS_PER_MINUTE === null) return null;
  return Math.ceil((lengthSeconds / 60) * CREDITS_PER_MINUTE);
}

export const STORY_MAX_LENGTH = 20_000;
export const TITLE_MAX_LENGTH = 120;

function pick<T extends string | number>(options: readonly T[], value: unknown): T | undefined {
  return options.find((option) => String(option) === String(value));
}

/**
 * Parses untrusted values (form data or URL params) into a valid setup.
 * Unknown values fall back to the defaults rather than failing.
 */
export function parseStorySetup(input: Record<string, unknown>, base = defaultStorySetup): StorySetup {
  const text = (value: unknown, max: number) =>
    typeof value === "string" ? value.slice(0, max) : undefined;

  return {
    title: text(input.title, TITLE_MAX_LENGTH) ?? base.title,
    story: text(input.story, STORY_MAX_LENGTH) ?? base.story,
    genre: pick(genres, input.genre) ?? base.genre,
    style: pick(visualStyles.map((s) => s.id), input.style) ?? base.style,
    format: pick(formats, input.format) ?? base.format,
    lengthSeconds: pick(lengths.map((l) => l.seconds), input.lengthSeconds) ?? base.lengthSeconds,
  };
}

/** Starting values from the URL: `?template=` presets plus a `?prompt=` from the dashboard or home page. */
export function initialStorySetup(params: { template?: unknown; prompt?: unknown }): StorySetup {
  const template = templates.find((t) => t.slug === params.template);
  const base = { ...defaultStorySetup, ...template?.preset };
  return parseStorySetup({ story: params.prompt }, base);
}

export function lengthOption(seconds: LengthSeconds) {
  return lengths.find((l) => l.seconds === seconds)!;
}

export function styleOption(id: VisualStyleId) {
  return visualStyles.find((s) => s.id === id)!;
}
