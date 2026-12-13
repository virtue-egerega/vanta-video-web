import { connection } from "next/server";
import { newId } from "./script";
import { SAMPLE_TITLE, sampleReview, sampleScript } from "./sample";
import type { ChatMessage, Project, RenderStatus, Review, Script } from "./types";

/**
 * Data boundary for the film studio. Replace the bodies with calls to your API;
 * pages and actions only use these functions.
 *
 * How a film comes to exist:
 * - Writing and reviewing happen on /studio/video/new and are not saved: the
 *   script lives in the browser, and the review functions below are stateless
 *   calls that take the current script.
 * - "Lock script & generate" calls createVideo(). That is the first time the film
 *   is stored and the only place its id is created.
 *
 * SECURITY: functions that take a film id receive it from the browser. The real
 * implementation must check the signed-in user owns that film and treat any
 * other id as not found.
 *
 * DEVELOPMENT STUB: films live in memory (reset when the dev server restarts)
 * and the AI calls aren't connected. Throws in production.
 */

type Store = {
  videos: Map<string, Project>;
  renders: Map<string, RenderStatus>;
};

const globalStore = globalThis as typeof globalThis & { __vantaStudio?: Store };

async function store(source: string): Promise<Store> {
  await connection();
  if (process.env.NODE_ENV === "production") {
    throw new Error(`Studio data not connected: ${source}. Implement src/lib/studio/data.ts.`);
  }
  globalStore.__vantaStudio ??= seed();
  return globalStore.__vantaStudio;
}

// ---------- Before the film exists: AI help on the current script ----------

/**
 * Asks Vanta to read the script and leave notes. Returns null while the AI
 * backend isn't connected. (The stub answers with the mockup's notes when it
 * is given the sample script, so the review screen can be tried out.)
 */
export async function reviewScript(script: Script): Promise<Review | null> {
  await store("reviewScript");
  const isSample =
    script.brief.title === SAMPLE_TITLE && ["s1", "s2", "s3"].every((id) => script.scenes.some((s) => s.id === id));
  return isSample ? sampleReview() : null;
}

/** Asks Vanta a question about the script. Returns the reply, or null while the AI isn't connected. */
export async function askVanta(input: {
  script: Script;
  history: ChatMessage[];
  question: string;
}): Promise<ChatMessage | null> {
  await store("askVanta");
  void input;
  return null;
}

/** Drafts the scenes the writer hasn't written yet. Returns null while the AI isn't connected. */
export async function draftRemainingScenes(script: Script): Promise<Script | null> {
  await store("draftRemainingScenes");
  void script;
  return null;
}

// ---------- Creating the film ----------

/** Locks the script, stores the film for the first time and starts rendering. */
export async function createVideo(script: Script, version: number): Promise<{ id: string }> {
  const s = await store("createVideo");
  const id = newId("video");
  s.videos.set(id, { id, version, script });
  // Real implementation: start the render pipeline.
  s.renders.set(id, {
    etaSeconds: script.scenes.length * 60,
    jobs: script.scenes.map((scene) => ({ sceneId: scene.id, status: "queued", progress: 0, approved: false })),
  });
  return { id };
}

// ---------- After the film exists ----------

export async function getVideo(id: string): Promise<Project | null> {
  const s = await store("getVideo");
  return s.videos.get(id) ?? null;
}

export async function getRenderStatus(id: string): Promise<RenderStatus | null> {
  const s = await store("getRenderStatus");
  return s.renders.get(id) ?? null;
}

export async function approveScene(videoId: string, sceneId: string): Promise<void> {
  const s = await store("approveScene");
  const render = s.renders.get(videoId);
  if (!render) return;
  s.renders.set(videoId, {
    ...render,
    jobs: render.jobs.map((j) => (j.sceneId === sceneId && j.status === "rendered" ? { ...j, approved: true } : j)),
  });
}

export async function redoShot(videoId: string, sceneId: string): Promise<void> {
  const s = await store("redoShot");
  const render = s.renders.get(videoId);
  if (!render) return;
  s.renders.set(videoId, {
    ...render,
    jobs: render.jobs.map((j) => (j.sceneId === sceneId ? { sceneId, status: "queued", progress: 0, approved: false } : j)),
  });
}

export async function exportVideo(videoId: string): Promise<null> {
  await store("exportVideo");
  void videoId;
  return null;
}

// ---------- Sample films for development ----------

function seed(): Store {
  const videos = new Map<string, Project>();
  const renders = new Map<string, RenderStatus>();
  const ids = ["s1", "s2", "s3", "s4", "s5", "s6"];

  const add = (id: string, title: string, statuses: RenderStatus["jobs"][number]["status"][]) => {
    videos.set(id, { id, version: 3, script: { ...sampleScript(), brief: { ...sampleScript().brief, title } } });
    renders.set(id, {
      etaSeconds: statuses.filter((st) => st !== "rendered").length * 60,
      jobs: ids.map((sceneId, i) => {
        const status = statuses[i]!;
        return {
          sceneId,
          status,
          progress: status === "rendered" ? 100 : status === "rendering" ? 42 : 0,
          renderedSeconds: status === "rendered" ? [14, 31, 28, 44, 33, 24][i] : undefined,
          approved: false,
        };
      }),
    });
  };

  // Matches the mockup: two scenes rendered, the third rendering, the rest queued.
  add("lighthouse-letter", SAMPLE_TITLE, ["rendered", "rendered", "rendering", "queued", "queued", "queued"]);
  add("neon-courier", "Neon Courier", ["rendered", "rendered", "rendered", "rendering", "queued", "queued"]);
  add("grandmas-tortoise", "Grandma's Tortoise", ["rendered", "rendered", "rendered", "rendered", "rendered", "rendered"]);

  return { videos, renders };
}
