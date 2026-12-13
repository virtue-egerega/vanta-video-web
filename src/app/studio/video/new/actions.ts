"use server";

import { redirect } from "next/navigation";
import * as studio from "@/lib/studio/data";
import { parseScript, reviewBlockers } from "@/lib/studio/script";
import type { ChatMessage, Review, Script } from "@/lib/studio/types";

/*
 * Actions for a film that doesn't exist yet. The browser sends the current
 * script with every call (it is untrusted, so it's parsed first); nothing is
 * stored until createVideoAction.
 */

const GENERIC_ERROR = "Something went wrong. Please try again.";

export type ReviewResult = { review?: Review; problems?: string[]; error?: string };

export async function reviewScriptAction(input: Script): Promise<ReviewResult> {
  const script = parseScript(input);
  const problems = reviewBlockers(script);
  if (problems.length) return { problems };

  try {
    const review = await studio.reviewScript(script);
    return { review: review ?? { summary: "", notes: [], messages: [] } };
  } catch {
    return { error: GENERIC_ERROR };
  }
}

export async function askVantaAction(input: {
  script: Script;
  history: ChatMessage[];
  question: string;
}): Promise<{ reply?: ChatMessage; error?: string; notice?: string }> {
  const question = String(input.question ?? "").trim().slice(0, 2_000);
  if (!question) return {};
  const history = (Array.isArray(input.history) ? input.history : [])
    .slice(-50)
    .map((m) => ({ id: String(m.id).slice(0, 64), from: m.from === "vanta" ? ("vanta" as const) : ("user" as const), text: String(m.text).slice(0, 2_000) }));

  try {
    const reply = await studio.askVanta({ script: parseScript(input.script), history, question });
    return reply ? { reply } : { notice: "Vanta isn't connected yet, so there's no reply to this one." };
  } catch {
    return { error: GENERIC_ERROR };
  }
}

export async function draftScenesAction(input: Script): Promise<{ script?: Script; error?: string }> {
  try {
    const drafted = await studio.draftRemainingScenes(parseScript(input));
    return drafted ? { script: drafted } : { error: "Drafting scenes with AI isn't available yet." };
  } catch {
    return { error: GENERIC_ERROR };
  }
}

/** "Lock script & generate": the film is created here, and gets its id, for the first time. */
export async function createVideoAction(input: Script, version: number): Promise<{ error?: string; problems?: string[] }> {
  const script = parseScript(input);
  const problems = reviewBlockers(script);
  if (problems.length) return { problems };

  let id: string;
  try {
    ({ id } = await studio.createVideo(script, Number.isInteger(version) && version > 0 ? version : 1));
  } catch {
    return { error: GENERIC_ERROR };
  }
  redirect(`/studio/video/${id}`);
}
