import { describe, it, expect } from "vitest";
import { buildGradeInsights, describeInsight, type GradeInsight } from "../priceInsight";

const LATEST = "2026-10-28";
const NORMAL = { min: 200, median: 400, max: 500, years: 9 };
const ROWS = [{ gradeKey: "grade1", quantityKg: 1, unitPriceWon: 1200 }];

const insight = (extra: Partial<GradeInsight>): GradeInsight => ({
  gradeKey: "grade1",
  quantityKg: 1,
  unitPriceWon: 1200,
  series: [],
  previous: null,
  normal: null,
  ...extra,
});

describe("buildGradeInsights", () => {
  it("어제 거래가 없던 등급은 마지막 거래일과 비교한다", () => {
    const [result] = buildGradeInsights({
      rows: ROWS,
      latestDate: LATEST,
      context: { grade1: { series: [["2026-10-26", 2000], [LATEST, 1200]], normal: NORMAL } },
      dayComparison: null,
    });
    expect(result.previous?.date).toBe("2026-10-26");
    expect(result.previous?.changePercent).toBeCloseTo(-40);
  });

  it("맥락이 없으면 전일 대비로 대신한다", () => {
    const [result] = buildGradeInsights({
      rows: ROWS,
      latestDate: LATEST,
      context: null,
      dayComparison: {
        previousDate: "2026-10-27",
        gradeChanges: [{ gradeKey: "grade1", currentPrice: 1200, previousPrice: 1000, changePercent: 20 }],
      },
    });
    expect(result).toMatchObject({ previous: { date: "2026-10-27", changePercent: 20 }, normal: null, series: [] });
  });

  it("거래량이 0인 등급은 뺀다", () => {
    const rows = [{ gradeKey: "grade1", quantityKg: 0, unitPriceWon: 0 }];
    expect(buildGradeInsights({ rows, latestDate: LATEST, context: null, dayComparison: null })).toEqual([]);
  });
});

describe("describeInsight", () => {
  it.each([
    [-40, "직전 거래(10/26)보다 40.0% 내렸습니다."],
    [12.34, "직전 거래(10/26)보다 12.3% 올랐습니다."],
    [0.2, "직전 거래(10/26)와 비슷합니다."],
  ])("직전 거래 대비 %s%%", (changePercent, sentence) => {
    expect(describeInsight(insight({ previous: { date: "2026-10-26", changePercent } }))).toEqual([sentence]);
  });

  it.each([
    [1200, "예년 이맘때의 3.0배입니다."],
    [600, "예년 이맘때보다 50% 높습니다."],
    [300, "예년 이맘때보다 25% 낮습니다."],
    [410, "예년 이맘때와 비슷합니다."],
  ])("예년 중앙값 400원에 단가 %s원", (unitPriceWon, sentence) => {
    expect(describeInsight(insight({ unitPriceWon, normal: NORMAL }))).toEqual([sentence]);
  });

  it("비교할 기록이 없으면 아무 말도 하지 않는다", () => {
    expect(describeInsight(insight({}))).toEqual([]);
  });
});
