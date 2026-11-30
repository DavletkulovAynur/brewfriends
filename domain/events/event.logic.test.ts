import { describe, expect, it } from "vitest";
import { formatEventDateLabel, isValidEventSchedule } from "./event.logic";

describe("formatEventDateLabel", () => {
  it("labels events without a date", () => {
    expect(formatEventDateLabel(null)).toBe("Без даты");
  });

  const now = new Date(2026, 8, 29, 12);

  it("labels an event today", () => {
    expect(formatEventDateLabel("2026-09-29", now)).toBe("Сегодня");
  });

  it("labels an event tomorrow", () => {
    expect(formatEventDateLabel("2026-09-30", now)).toBe("Завтра");
  });
});

describe("isValidEventSchedule", () => {
  it("accepts dates with or without a duration", () => {
    expect(isValidEventSchedule("2026-11-27", null)).toBe(true);
    expect(isValidEventSchedule("2026-11-27", 60)).toBe(true);
    expect(isValidEventSchedule(null, null)).toBe(true);
  });

  it("rejects invalid dates and durations without a date", () => {
    expect(isValidEventSchedule("2026-02-30", 60)).toBe(false);
    expect(isValidEventSchedule(null, 60)).toBe(false);
    expect(isValidEventSchedule("2026-11-27", 45)).toBe(false);
  });
});