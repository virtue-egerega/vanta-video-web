import { describe, expect, it } from "vitest";
import { defaultStorySetup, initialStorySetup, parseStorySetup, STORY_MAX_LENGTH } from "./options";

describe("parseStorySetup", () => {
  it("accepts valid choices, including numbers sent as strings", () => {
    expect(
      parseStorySetup({
        title: "Neon Courier",
        story: "A courier in a city of light…",
        genre: "Sci-fi",
        style: "neo-noir",
        format: "9:16",
        lengthSeconds: "30",
      }),
    ).toEqual({
      title: "Neon Courier",
      story: "A courier in a city of light…",
      genre: "Sci-fi",
      style: "neo-noir",
      format: "9:16",
      lengthSeconds: 30,
    });
  });

  it("falls back to defaults for unknown or missing values", () => {
    expect(parseStorySetup({ genre: "Horror", style: "pixel", format: "4:3", lengthSeconds: "7" })).toEqual(
      defaultStorySetup,
    );
  });

  it("caps the story length", () => {
    expect(parseStorySetup({ story: "x".repeat(STORY_MAX_LENGTH + 50) }).story).toHaveLength(STORY_MAX_LENGTH);
  });
});

describe("initialStorySetup", () => {
  it("applies a template preset and the prompt", () => {
    expect(initialStorySetup({ template: "kids-storybook", prompt: "A shy firefly" })).toMatchObject({
      story: "A shy firefly",
      genre: "Kids",
      style: "watercolor",
      format: "16:9",
      lengthSeconds: 180,
    });
  });

  it("ignores unknown templates and repeated params", () => {
    expect(initialStorySetup({ template: "nope", prompt: ["a", "b"] })).toEqual(defaultStorySetup);
  });
});
