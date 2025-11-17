import { describe, expect, it } from "vitest";

import {
  buildMonthDays,
  buildWeekDays,
  deriveDefaultView,
  getFirstDayOfWeek,
  groupBlogsByDate,
} from "./calendarUtils";

describe("calendarUtils", () => {
  it("selects default view by breakpoint", () => {
    expect(deriveDefaultView(500)).toBe("list");
    expect(deriveDefaultView(800)).toBe("week");
    expect(deriveDefaultView(1200)).toBe("month");
  });

  it("detects first day of week from locale", () => {
    expect(getFirstDayOfWeek("en-US")).toBe(0);
    expect(getFirstDayOfWeek("fr-FR")).toBe(1);
  });

  it("groups blogs by date and builds month grid with events", () => {
    const today = new Date("2025-01-15T10:00:00Z");
    const sample = [
      { id: "a", title: "One", status: "scheduled" as const, scheduledFor: today.getTime() },
      { id: "b", title: "Two", status: "scheduled" as const, scheduledFor: today.getTime() },
    ];
    const grouped = groupBlogsByDate(sample);
    expect(Object.keys(grouped)).toHaveLength(1);
    const days = buildMonthDays(today, 1, grouped);
    const match = days.find((d) => d.date.getUTCDate() === 15);
    expect(match?.events.length).toBe(2);
  });

  it("builds week days with event mapping", () => {
    const anchor = new Date("2025-01-05T00:00:00Z");
    const grouped = groupBlogsByDate([
      { id: "c", title: "Week", status: "scheduled", scheduledFor: anchor.getTime() },
    ]);
    const days = buildWeekDays(anchor, 0, grouped);
    expect(days).toHaveLength(7);
    expect(days[0].events[0].title).toBe("Week");
  });
});
