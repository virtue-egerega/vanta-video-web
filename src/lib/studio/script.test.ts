import { describe, expect, it } from "vitest";
import {
  applyNoteEffect,
  newScene,
  parseScript,
  readinessChecklist,
  reviewBlockers,
  runtimeSeconds,
  newScript,
  sceneHeading,
} from "./script";
import type { Script } from "./types";

function script(overrides: Partial<Script> = {}): Script {
  const base = newScript({});
  return {
    ...base,
    brief: { ...base.brief, title: "The Lighthouse Letter" },
    scenes: [{ ...base.scenes[0]!, action: "Waves crash on black rocks." }],
    ...overrides,
  };
}

describe("newScript", () => {
  it("starts with one empty scene and the defaults", () => {
    const s = newScript({});
    expect(s.brief).toMatchObject({ title: "", logline: "", genre: "Mystery", format: "16:9", lengthSeconds: 60 });
    expect(s.scenes).toHaveLength(1);
    expect(s.characters).toEqual([]);
  });

  it("uses the prompt as the logline and applies template presets", () => {
    const s = newScript({ prompt: "  A shy firefly learns to glow ", template: "kids-storybook" });
    expect(s.brief).toMatchObject({ logline: "A shy firefly learns to glow", genre: "Kids", lengthSeconds: 180 });
    expect(s.world.style).toBe("watercolor");
  });

  it("ignores repeated or unknown params", () => {
    expect(newScript({ prompt: ["a", "b"], template: "nope" }).brief.logline).toBe("");
  });
});

describe("readinessChecklist", () => {
  it("tracks each item independently", () => {
    const base = script();
    const done = Object.fromEntries(readinessChecklist(base).map((i) => [i.label, i.done]));
    expect(done).toEqual({
      "Title and logline": false,
      "Visual style picked": true,
      "At least one character": false,
      "Every scene has action": true,
      "Sound noted per scene": false,
    });

    const complete = script({
      brief: { ...base.brief, logline: "A keeper finds a letter." },
      characters: [{ id: "c", name: "MARA", role: "Lead", description: "", look: "", voice: "" }],
      scenes: base.scenes.map((s) => ({ ...s, sound: "Wind" })),
    });
    expect(readinessChecklist(complete).every((i) => i.done)).toBe(true);
  });
});

describe("reviewBlockers", () => {
  it("needs a title and one written scene", () => {
    expect(reviewBlockers(script())).toEqual([]);
    const empty = script({ scenes: [newScene()] });
    empty.brief = { ...empty.brief, title: " " };
    expect(reviewBlockers(empty)).toEqual([
      "Give your film a title.",
      "Write what we see in at least one scene.",
    ]);
  });
});

describe("runtime and headings", () => {
  it("adds up scene lengths", () => {
    const s = script({ scenes: [{ ...newScene(), durationSeconds: 15 }, { ...newScene(), durationSeconds: 50 }] });
    expect(runtimeSeconds(s)).toBe(65);
  });

  it("formats a slug line", () => {
    expect(sceneHeading({ ...newScene(), place: "EXT.", location: "Lighthouse rocks", time: "DUSK" })).toBe(
      "EXT. LIGHTHOUSE ROCKS — DUSK",
    );
    expect(sceneHeading({ ...newScene(), location: " " })).toBe("EXT. UNTITLED LOCATION — DAY");
  });
});

describe("applyNoteEffect", () => {
  const s = script({
    scenes: [{ ...newScene(), id: "s2", durationSeconds: 50, action: "She opens it. She reads it again. The clock ticks." }],
  });

  it("removes quoted text and shortens the scene", () => {
    const next = applyNoteEffect(s, { sceneId: "s2", find: "She reads it again.", replaceWith: "", durationDelta: -20 });
    expect(next.scenes[0]).toMatchObject({ action: "She opens it. The clock ticks.", durationSeconds: 30 });
  });

  it("appends a suggested line", () => {
    const next = applyNoteEffect(s, { sceneId: "s2", append: "The beam stutters." });
    expect(next.scenes[0]!.action).toBe("She opens it. She reads it again. The clock ticks. The beam stutters.");
  });

  it("leaves other scenes and the original untouched", () => {
    const next = applyNoteEffect(s, { sceneId: "other", append: "x" });
    expect(next.scenes[0]).toBe(s.scenes[0]);
  });
});

describe("parseScript", () => {
  it("keeps valid data", () => {
    const original = script();
    expect(parseScript(JSON.parse(JSON.stringify(original)))).toEqual(original);
  });

  it("defaults or drops malformed data", () => {
    const parsed = parseScript({
      brief: { title: 42, genre: "Horror", lengthSeconds: "999" },
      world: { style: "pixel" },
      characters: [null, { name: "MARA", role: "Villain", id: "bad id!" }],
      scenes: [{ place: "OUTSIDE", time: "NOON", durationSeconds: 9999, lines: "nope", action: "Waves." }],
      notes: { evil: true },
    });
    expect(parsed.brief).toMatchObject({ title: "", genre: "Mystery", lengthSeconds: 60 });
    expect(parsed.world.style).toBe("cinematic");
    expect(parsed.characters).toHaveLength(1);
    expect(parsed.characters[0]).toMatchObject({ name: "MARA", role: "Supporting" });
    expect(parsed.characters[0]!.id).toMatch(/^char_/);
    expect(parsed.scenes[0]).toMatchObject({ place: "EXT.", time: "DAY", durationSeconds: 600, lines: [], action: "Waves." });
    expect(parsed.notes).toBe("");
  });

  it("handles garbage", () => {
    expect(parseScript(null).scenes).toEqual([]);
    expect(parseScript("text").characters).toEqual([]);
  });
});
