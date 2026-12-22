import { describe, it, expect } from "vitest";
import { describeRank, formatEok, formatMetric, formatWeight, quantityChange, toSeasonStats } from "../seasonReview";

const entry = (year: number, totalQuantityKg: number, avgPriceWon: number) => ({
  year,
  totalQuantityKg,
  totalAmountWon: totalQuantityKg * avgPriceWon,
});

const stats = toSeasonStats([
  entry(2013, 60_000, 190_000),
  entry(2014, 90_000, 160_000),
  entry(2015, 80_000, 180_000),
  entry(2016, 20_000, 390_000),
]);

describe("seasonReview", () => {
  it("거래가 없던 해는 뺀다", () => {
    expect(toSeasonStats([entry(2020, 0, 0), entry(2021, 10, 5)]).map(({ year }) => year)).toEqual([2021]);
  });

  it.each([
    [2014, "quantity", "2013년 이후 가장 많았습니다."],
    [2015, "quantity", "2013년 이후 2번째로 많았습니다."],
    [2013, "quantity", "2013년 이후 2번째로 적었습니다."],
    [2016, "quantity", "2013년 이후 가장 적었습니다."],
    [2016, "price", "2013년 이후 가장 비쌌습니다."],
    [2014, "price", "2013년 이후 가장 쌌습니다."],
  ] as const)("%i년 %s 순위를 가까운 끝에서 센다", (year, metric, sentence) => {
    expect(describeRank(stats, year, metric)).toBe(sentence);
  });

  it("비교할 해가 없으면 순위를 말하지 않는다", () => {
    expect(describeRank(stats.slice(0, 1), 2013, "quantity")).toBeNull();
  });

  it("전년 기록이 있을 때만 변화율을 낸다", () => {
    expect(quantityChange(stats, 2014)).toBeCloseTo(50);
    expect(quantityChange(stats, 2013)).toBeNull();
  });

  it("값을 단위와 함께 쓴다", () => {
    expect(formatMetric(stats[0], "quantity")).toBe("60.0톤");
    expect(formatMetric(stats[0], "price")).toBe("190,000원");
  });

  it("작은 거래가 0으로 보이지 않게 단위를 낮춘다", () => {
    expect(formatWeight(118.4)).toBe("118kg");
    expect(formatWeight(0.34)).toBe("0.3kg");
    expect(formatWeight(1_250)).toBe("1.3톤");
    expect(formatEok(29_800_000)).toBe("2,980만원");
    expect(formatEok(2_200_000_000)).toBe("22.0억원");
  });
});
