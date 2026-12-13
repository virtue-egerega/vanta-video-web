import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("next/navigation", () => ({ usePathname: () => "/films/neon-courier" }));

import { AppNav } from "./AppNav";
import { FilmThumbnail } from "./FilmThumbnail";
import { Greeting } from "./Greeting";
import { StoryPrompt, promptSuggestions } from "./StoryPrompt";

describe("AppNav", () => {
  it("marks the section containing the current page", () => {
    render(<AppNav layout="sidebar" />);
    const nav = screen.getByRole("navigation", { name: "App" });
    expect(within(nav).getByRole("link", { name: "My films" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "Home" })).not.toHaveAttribute("aria-current");
  });
});

describe("StoryPrompt", () => {
  it("fills the input from a suggestion", async () => {
    const user = userEvent.setup();
    render(<StoryPrompt />);
    const [first] = promptSuggestions;
    await user.click(screen.getByRole("button", { name: first!.label }));
    const input = screen.getByLabelText("Describe a story in one line");
    expect(input).toHaveValue(first!.prompt);
    expect(input).toHaveFocus();
  });
});

describe("Greeting", () => {
  it("greets by the visitor's local time of day", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 13, 8, 30));
    render(<Greeting firstName="Ada" />);
    expect(screen.getByText("Good morning, Ada.")).toBeInTheDocument();
    vi.useRealTimers();
  });
});

describe("FilmThumbnail", () => {
  it("is decorative", () => {
    const { container } = render(
      <FilmThumbnail palette={{ sky: "#000", sun: "#fff", hills: "#111" }} />,
    );
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
});
