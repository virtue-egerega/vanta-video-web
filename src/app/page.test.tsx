import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import Home from "./page";

describe("Home page", () => {
  it("renders the hero headline and story prompt", () => {
    render(<Home />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      /Write the story\.\s*Vanta shoots\s*the film\./,
    );
    expect(screen.getByLabelText("Describe your story")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /generate film/i })).toBeInTheDocument();
  });

  it("links the main nav to each section", () => {
    render(<Home />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).getByRole("link", { name: "How it works" })).toHaveAttribute("href", "#how-it-works");
    expect(within(nav).getByRole("link", { name: "Styles" })).toHaveAttribute("href", "#styles");
    expect(within(nav).getByRole("link", { name: "Pricing" })).toHaveAttribute("href", "#pricing");
  });

  it("shows the three steps and four styles", () => {
    render(<Home />);
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(3);
    for (const name of ["Cinematic", "3D animation", "Ink sketch", "Neo-noir"]) {
      expect(screen.getByRole("img", { name: `${name} style example` })).toBeInTheDocument();
    }
  });
});
