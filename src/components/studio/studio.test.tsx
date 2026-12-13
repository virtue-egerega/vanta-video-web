import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/app/studio/video/new/actions", () => ({
  reviewScriptAction: vi.fn(),
  askVantaAction: vi.fn(async () => ({ notice: "Vanta isn't connected yet, so there's no reply to this one." })),
  draftScenesAction: vi.fn(async () => ({ error: "Drafting scenes with AI isn't available yet." })),
  createVideoAction: vi.fn(async () => ({})),
}));

import { createVideoAction, reviewScriptAction } from "@/app/studio/video/new/actions";
import { renderSummary } from "./generate/RenderProgress";
import { NewFilmStudio } from "./NewFilmStudio";
import { ScriptDocument } from "./review/ScriptDocument";
import { sampleReview, sampleScript } from "@/lib/studio/sample";
import { newScript } from "@/lib/studio/script";

beforeEach(() => vi.clearAllMocks());

describe("NewFilmStudio", () => {
  it("reviews the script in the browser and only creates the film on lock", async () => {
    vi.mocked(reviewScriptAction).mockResolvedValueOnce({ review: sampleReview() });
    const user = userEvent.setup();
    render(<NewFilmStudio initialScript={sampleScript()} />);
    expect(screen.getByText("New film · not saved")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /send to vanta for review/i }));
    expect(await screen.findByRole("complementary", { name: "Vanta, your co-director" })).toBeInTheDocument();
    expect(screen.getByText("Script v1 · In review")).toBeInTheDocument();
    expect(createVideoAction).not.toHaveBeenCalled();

    // Cutting the passage changes the script on the page.
    const cutText = "She reads the letter again. And again, slowly, as the clock ticks for a long beat.";
    expect(screen.getByRole("article", { name: "Script" })).toHaveTextContent(cutText);
    await user.click(screen.getByRole("button", { name: "Cut it" }));
    expect(screen.getByRole("article", { name: "Script" })).not.toHaveTextContent(cutText);
    expect(screen.getByText("Script v1 · 1 change applied")).toBeInTheDocument();

    // Back to writing keeps the change, and nothing has been created.
    await user.click(screen.getByRole("button", { name: /write script/i }));
    expect(screen.getByLabelText("Title")).toHaveValue("The Lighthouse Letter");

    await user.click(screen.getByRole("button", { name: /review with vanta/i }));
    await user.click(screen.getByRole("button", { name: /lock script & generate/i }));
    const [lockedScript, version] = vi.mocked(createVideoAction).mock.calls[0]!;
    expect(version).toBe(1);
    expect(lockedScript.scenes[1]!.action).not.toContain("She reads the letter again");
  });

  it("shows what's missing when the script can't be reviewed yet", async () => {
    vi.mocked(reviewScriptAction).mockResolvedValueOnce({ problems: ["Give your film a title."] });
    const user = userEvent.setup();
    render(<NewFilmStudio initialScript={newScript({})} />);
    await user.click(screen.getByRole("button", { name: /send to vanta for review/i }));
    expect(await screen.findByText("Give your film a title.")).toBeInTheDocument();
    expect(screen.queryByRole("complementary", { name: "Vanta, your co-director" })).toBeNull();
  });

  it("updates the readiness checklist while writing", async () => {
    const user = userEvent.setup();
    render(<NewFilmStudio initialScript={newScript({})} />);
    const panel = within(screen.getByRole("complementary", { name: "Review readiness" }));
    expect(panel.getByText(/Title and logline/)).toHaveTextContent("(not yet)");
    await user.type(screen.getByLabelText("Title"), "The Lighthouse Letter");
    await user.type(screen.getByLabelText(/Logline/), "A keeper finds a letter.");
    expect(panel.getByText(/Title and logline/)).toHaveTextContent("(done)");
  });

  it("adds characters and scenes", async () => {
    const user = userEvent.setup();
    render(<NewFilmStudio initialScript={newScript({})} />);
    await user.click(screen.getByRole("button", { name: "+ Add character" }));
    await user.type(screen.getByLabelText("Character 1: name"), "mara");
    expect(screen.getByLabelText("MARA: name")).toHaveValue("MARA");
    await user.click(screen.getByRole("button", { name: "+ Add scene" }));
    expect(screen.getByLabelText("Scene 2: location")).toBeInTheDocument();
  });

  it("doesn't send for review when Enter is pressed in a field", async () => {
    const user = userEvent.setup();
    render(<NewFilmStudio initialScript={newScript({})} />);
    await user.type(screen.getByLabelText("Title"), "Draft{Enter}");
    expect(reviewScriptAction).not.toHaveBeenCalled();
  });
});

describe("ScriptDocument", () => {
  it("marks quoted text for open notes only", () => {
    const review = sampleReview();
    const { rerender, container } = render(<ScriptDocument script={sampleScript()} notes={review.notes} />);
    expect(container.querySelector("del")).toHaveTextContent("She reads the letter again.");

    const resolved = review.notes.map((n) => ({ ...n, resolution: "Keep" }));
    rerender(<ScriptDocument script={sampleScript()} notes={resolved} />);
    expect(container.querySelector("del")).toBeNull();
  });
});

describe("renderSummary", () => {
  it("reports the current scene and blended progress", () => {
    expect(
      renderSummary({
        etaSeconds: 330,
        jobs: [
          { sceneId: "a", status: "rendered", progress: 100, approved: false },
          { sceneId: "b", status: "rendering", progress: 40, approved: false },
          { sceneId: "c", status: "queued", progress: 0, approved: false },
          { sceneId: "d", status: "queued", progress: 0, approved: false },
        ],
      }),
    ).toEqual({ total: 4, done: 1, percent: 35, current: 2, minutesLeft: 6, finished: false });
  });
});
