"use server";

import { redirect } from "next/navigation";
import { expandStory } from "@/lib/app/data";
import { createProject } from "@/lib/studio/data";
import { parseStorySetup, type StorySetup } from "@/lib/story/options";

export type CreateStoryState = {
  error?: string;
  fieldErrors?: { story?: string };
};

export async function createStoryAction(
  _prev: CreateStoryState,
  formData: FormData,
): Promise<CreateStoryState> {
  const setup = parseStorySetup(Object.fromEntries(formData));
  const story = setup.story.trim();

  if (!story) {
    return { fieldErrors: { story: "Write or paste your story first — even one line is enough." } };
  }

  let id: string;
  try {
    ({ id } = await createProject({
      ...setup,
      story,
      title: setup.title.trim() || "Untitled story",
    }));
  } catch {
    return { error: "We couldn't save your story. Please try again." };
  }
  redirect(`/studio/video/${id}/script`);
}

export async function expandStoryAction(
  input: Pick<StorySetup, "story" | "genre" | "lengthSeconds">,
): Promise<{ story?: string; error?: string }> {
  const { story, genre, lengthSeconds } = parseStorySetup(input);
  if (!story.trim()) return { error: "Write a line or two first, then expand it." };

  try {
    const expanded = await expandStory({ story, genre, lengthSeconds });
    if (expanded === null) return { error: "Expand with AI isn't available yet." };
    return { story: expanded };
  } catch {
    return { error: "We couldn't expand your story. Please try again." };
  }
}
