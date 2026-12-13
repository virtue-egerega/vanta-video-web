import { beforeEach, describe, expect, it, vi } from "vitest";

const redirect = vi.hoisted(() =>
  vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
  }),
);
vi.mock("next/navigation", () => ({ redirect }));
vi.mock("@/lib/studio/data", () => ({
  reviewScript: vi.fn(async () => null),
  askVanta: vi.fn(async () => null),
  draftRemainingScenes: vi.fn(async () => null),
  createVideo: vi.fn(async () => ({ id: "video_1" })),
}));

import * as studio from "@/lib/studio/data";
import { sampleReview, sampleScript } from "@/lib/studio/sample";
import { askVantaAction, createVideoAction, draftScenesAction, reviewScriptAction } from "./actions";

const untitled = () => ({ ...sampleScript(), brief: { ...sampleScript().brief, title: "" } });

beforeEach(() => vi.clearAllMocks());

describe("reviewScriptAction", () => {
  it("lists what's missing instead of asking Vanta", async () => {
    expect(await reviewScriptAction(untitled())).toEqual({ problems: ["Give your film a title."] });
    expect(studio.reviewScript).not.toHaveBeenCalled();
  });

  it("returns Vanta's notes", async () => {
    vi.mocked(studio.reviewScript).mockResolvedValueOnce(sampleReview());
    const result = await reviewScriptAction(sampleScript());
    expect(result.review?.notes).toHaveLength(3);
  });

  it("returns an empty review while the AI isn't connected", async () => {
    expect(await reviewScriptAction(sampleScript())).toEqual({ review: { summary: "", notes: [], messages: [] } });
  });

  it("does not create anything", async () => {
    await reviewScriptAction(sampleScript());
    expect(studio.createVideo).not.toHaveBeenCalled();
  });
});

describe("createVideoAction", () => {
  it("creates the film and opens it by its new id", async () => {
    await expect(createVideoAction(sampleScript(), 2)).rejects.toThrow("REDIRECT:/studio/video/video_1");
    expect(studio.createVideo).toHaveBeenCalledWith(sampleScript(), 2);
  });

  it("refuses an incomplete script", async () => {
    expect(await createVideoAction(untitled(), 1)).toEqual({ problems: ["Give your film a title."] });
    expect(studio.createVideo).not.toHaveBeenCalled();
  });

  it("falls back to version 1 for a bad version", async () => {
    await expect(createVideoAction(sampleScript(), -3)).rejects.toThrow("REDIRECT");
    expect(studio.createVideo).toHaveBeenCalledWith(sampleScript(), 1);
  });
});

describe("askVantaAction", () => {
  it("explains that replies aren't connected", async () => {
    const result = await askVantaAction({ script: sampleScript(), history: [], question: "  Can it rain?  " });
    expect(studio.askVanta).toHaveBeenCalledWith(expect.objectContaining({ question: "Can it rain?" }));
    expect(result.notice).toMatch(/isn't connected yet/);
  });

  it("ignores empty questions", async () => {
    expect(await askVantaAction({ script: sampleScript(), history: [], question: "  " })).toEqual({});
  });
});

describe("draftScenesAction", () => {
  it("says when drafting isn't available", async () => {
    expect((await draftScenesAction(sampleScript())).error).toMatch(/isn't available yet/);
  });
});
