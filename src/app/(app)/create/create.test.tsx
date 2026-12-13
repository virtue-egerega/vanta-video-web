import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const redirect = vi.hoisted(() =>
  vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
  }),
);
vi.mock("next/navigation", () => ({ redirect }));
vi.mock("@/lib/app/data", () => ({
  expandStory: vi.fn(async () => null),
}));
vi.mock("@/lib/studio/data", () => ({
  createProject: vi.fn(async () => ({ id: "film_1" })),
}));

import { createProject } from "@/lib/studio/data";
import { defaultStorySetup } from "@/lib/story/options";
import { createStoryAction, expandStoryAction } from "./actions";
import { StorySetupForm } from "./StorySetupForm";

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

beforeEach(() => vi.clearAllMocks());

describe("createStoryAction", () => {
  it("requires a story", async () => {
    const state = await createStoryAction({}, form({ title: "x", story: "   " }));
    expect(state.fieldErrors?.story).toMatch(/Write or paste your story/);
    expect(createProject).not.toHaveBeenCalled();
  });

  it("creates the project with a default title and opens the script", async () => {
    await expect(
      createStoryAction({}, form({ title: " ", story: " A keeper finds a letter. ", genre: "Drama" })),
    ).rejects.toThrow("REDIRECT:/studio/video/film_1/script");
    expect(createProject).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Untitled story", story: "A keeper finds a letter.", genre: "Drama" }),
    );
  });
});

describe("expandStoryAction", () => {
  it("says when AI expansion isn't connected", async () => {
    const result = await expandStoryAction({ story: "A line", genre: "Mystery", lengthSeconds: 60 });
    expect(result.error).toBe("Expand with AI isn't available yet.");
  });
});

describe("StorySetupForm", () => {
  it("updates the preview as choices change", async () => {
    const user = userEvent.setup();
    render(<StorySetupForm initial={defaultStorySetup} />);
    const preview = within(screen.getByRole("complementary", { name: "Preview" }));

    expect(preview.getByText("Cinematic")).toBeInTheDocument();
    expect(preview.getByText("5–7")).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Anime" }));
    await user.click(screen.getByRole("radio", { name: "Comedy" }));
    await user.click(screen.getByRole("radio", { name: "3 min" }));
    await user.click(screen.getByRole("radio", { name: "9:16" }));

    expect(preview.getByText("Anime")).toBeInTheDocument();
    expect(preview.getByText("Comedy")).toBeInTheDocument();
    expect(preview.getByText("14–18")).toBeInTheDocument();
    expect(preview.getByText("9:16")).toBeInTheDocument();
  });

  it("only offers AI expansion once there is some text", async () => {
    const user = userEvent.setup();
    render(<StorySetupForm initial={defaultStorySetup} />);
    const expand = screen.getByRole("button", { name: /expand with ai/i });
    expect(expand).toBeDisabled();
    await user.type(screen.getByLabelText("Your story or script"), "A keeper finds a letter");
    expect(expand).toBeEnabled();
  });
});
