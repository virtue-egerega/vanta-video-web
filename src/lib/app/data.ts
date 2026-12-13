import { connection } from "next/server";
import type { StorySetup } from "@/lib/story/options";

/**
 * Data boundary for the signed-in app. Pages read and write the current user,
 * films and story drafts only through these functions; swap the bodies for real API or
 * database calls when the backend exists.
 *
 * DEVELOPMENT STUB: returns sample data in development and throws in
 * production, like src/lib/auth/service.ts.
 */

export type CurrentUser = {
  id: string;
  name: string;
  plan: "free" | "pro";
  credits: { remaining: number; monthly: number };
};

/** Colours for the generated scene thumbnail until real renders exist. */
export type ScenePalette = { sky: string; sun: string; hills: string };

export type Film = {
  id: string;
  title: string;
  durationSeconds: number;
  updatedAt: Date;
  palette: ScenePalette;
  status:
    | { kind: "rendered" }
    | { kind: "draft"; scenes: number }
    | { kind: "rendering"; progress: number };
};

const DAY = 24 * 60 * 60 * 1000;

async function devOnly(source: string) {
  // Per-user data must be read at request time, never baked into the build.
  await connection();
  if (process.env.NODE_ENV === "production") {
    throw new Error(`App data not connected: ${source}. Implement src/lib/app/data.ts.`);
  }
}

export async function getCurrentUser(): Promise<CurrentUser> {
  await devOnly("getCurrentUser");
  // Real implementation: read the session, and redirect("/sign-in") when there is none.
  return {
    id: "user_dev",
    name: "Ada Okafor",
    plan: "free",
    credits: { remaining: 120, monthly: 200 },
  };
}

export async function getRecentFilms(limit = 4): Promise<Film[]> {
  await devOnly("getRecentFilms");
  const now = Date.now();
  const films: Film[] = [
    {
      id: "lighthouse-letter",
      title: "The Lighthouse Letter",
      durationSeconds: 222,
      updatedAt: new Date(now - 2 * DAY),
      palette: { sky: "#1B2A3A", sun: "#F4C66B", hills: "#0F1C28" },
      status: { kind: "rendered" },
    },
    {
      id: "market-day-abuja",
      title: "Market Day in Abuja",
      durationSeconds: 70,
      updatedAt: new Date(now - 3 * 60 * 60 * 1000),
      palette: { sky: "#3A2418", sun: "#FF8A5B", hills: "#24150E" },
      status: { kind: "draft", scenes: 6 },
    },
    {
      id: "neon-courier",
      title: "Neon Courier",
      durationSeconds: 45,
      updatedAt: new Date(now - 10 * 60 * 1000),
      palette: { sky: "#1A1530", sun: "#FF4FD8", hills: "#120F24" },
      status: { kind: "rendering", progress: 64 },
    },
    {
      id: "grandmas-tortoise",
      title: "Grandma's Tortoise",
      durationSeconds: 135,
      updatedAt: new Date(now - 8 * DAY),
      palette: { sky: "#2A3A22", sun: "#E6E07A", hills: "#1A2614" },
      status: { kind: "rendered" },
    },
  ];
  return films.slice(0, limit);
}

/** Saves step 1 of a new story and returns the draft's id. */
export async function createStoryDraft(setup: StorySetup): Promise<{ id: string }> {
  await devOnly("createStoryDraft");
  console.info("[data stub] createStoryDraft", { ...setup, story: `${setup.story.length} chars` });
  return { id: `draft_${Math.random().toString(36).slice(2, 10)}` };
}

/**
 * Asks the model to turn a few lines into a fuller story. Returns null while
 * the AI backend isn't connected.
 */
export async function expandStory(input: Pick<StorySetup, "story" | "genre" | "lengthSeconds">): Promise<string | null> {
  await devOnly("expandStory");
  void input;
  return null;
}
