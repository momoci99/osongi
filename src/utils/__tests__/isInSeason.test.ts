import { describe, it, expect } from "vitest";
import { daysUntilNextSeason } from "../isInSeason";

describe("daysUntilNextSeason", () => {
  it("같은 해 9월 1일까지 센다", () => {
    expect(daysUntilNextSeason(new Date(2027, 7, 31))).toBe(1);
  });

  it("12월에는 이듬해 9월 1일까지 센다", () => {
    expect(daysUntilNextSeason(new Date(2026, 11, 22))).toBe(253);
  });

  it("공판 기간(9~11월)에는 0이다", () => {
    expect(daysUntilNextSeason(new Date(2026, 8, 1))).toBe(0);
    expect(daysUntilNextSeason(new Date(2026, 10, 30))).toBe(0);
  });
});
