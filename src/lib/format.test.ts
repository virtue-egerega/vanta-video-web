import { describe, expect, it } from "vitest";
import { firstName, formatDuration, formatRelativeTime, initials, partOfDay } from "./format";

describe("formatDuration", () => {
  it("formats minutes and padded seconds", () => {
    expect(formatDuration(222)).toBe("3:42");
    expect(formatDuration(45)).toBe("0:45");
    expect(formatDuration(70)).toBe("1:10");
    expect(formatDuration(600)).toBe("10:00");
  });
});

describe("formatRelativeTime", () => {
  const now = new Date("2026-12-13T12:00:00Z");
  const ago = (ms: number) => new Date(now.getTime() - ms);
  const MIN = 60_000;
  const DAY = 24 * 60 * MIN;

  it("uses natural phrases", () => {
    expect(formatRelativeTime(ago(10_000), now)).toBe("just now");
    expect(formatRelativeTime(ago(5 * MIN), now)).toBe("5 minutes ago");
    expect(formatRelativeTime(ago(3 * 60 * MIN), now)).toBe("3 hours ago");
    expect(formatRelativeTime(ago(DAY), now)).toBe("yesterday");
    expect(formatRelativeTime(ago(2 * DAY), now)).toBe("2 days ago");
    expect(formatRelativeTime(ago(8 * DAY), now)).toBe("last week");
    expect(formatRelativeTime(ago(400 * DAY), now)).toBe("last year");
  });
});

describe("names", () => {
  it("builds initials from the first and last name", () => {
    expect(initials("Ada Okafor")).toBe("AO");
    expect(initials("  ada  ngozi okafor ")).toBe("AO");
    expect(initials("Cher")).toBe("C");
  });

  it("takes the first name", () => {
    expect(firstName("Ada Okafor")).toBe("Ada");
  });
});

describe("partOfDay", () => {
  it("splits the day at noon and 6pm", () => {
    expect(partOfDay(0)).toBe("morning");
    expect(partOfDay(11)).toBe("morning");
    expect(partOfDay(12)).toBe("afternoon");
    expect(partOfDay(17)).toBe("afternoon");
    expect(partOfDay(18)).toBe("evening");
  });
});
