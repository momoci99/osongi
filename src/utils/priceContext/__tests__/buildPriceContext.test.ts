import { describe, it, expect } from "vitest";
import buildPriceContext, { type TradeRow } from "../buildPriceContext";

const trade = (date: string, unitPriceWon: number, extra: Partial<TradeRow> = {}): TradeRow => ({
  date,
  region: "경북",
  union: "봉화",
  gradeKey: "grade1",
  quantityKg: 1,
  unitPriceWon,
  ...extra,
});

/** 2021~2025 다섯 시즌의 같은 날 단가 100~500 */
const PAST = [2021, 2022, 2023, 2024, 2025].map((year, index) =>
  trade(`${year}-10-10`, (index + 1) * 100),
);

describe("buildPriceContext", () => {
  it("거래가 없으면 null", () => {
    expect(buildPriceContext([trade("2026-10-10", 0)])).toBeNull();
  });

  it("전국·지역·조합마다 수량 가중 평균으로 시즌 추이를 만든다", () => {
    const context = buildPriceContext([
      trade("2026-10-10", 100, { quantityKg: 3 }),
      trade("2026-10-10", 500, { quantityKg: 1, region: "강원", union: "양양" }),
      trade("2026-10-09", 300),
    ])!;

    expect(context).toMatchObject({ latestDate: "2026-10-10", seasonStart: "2026-10-09" });
    expect(context.scopes["전국"].grade1.series).toEqual([["2026-10-09", 300], ["2026-10-10", 200]]);
    expect(context.scopes["봉화"].grade1.series).toEqual([["2026-10-09", 300], ["2026-10-10", 100]]);
    expect(Object.keys(context.scopes).sort()).toEqual(["강원", "경북", "봉화", "양양", "전국"].sort());
  });

  it("예년 범위는 올해를 빼고 시즌별 평균의 최저·중앙·최고로 낸다", () => {
    const context = buildPriceContext([...PAST, trade("2026-10-10", 9999)])!;
    expect(context.scopes["전국"].grade1.normal).toEqual({ min: 100, median: 300, max: 500, years: 5 });
  });

  it("앞뒤 3일까지만 같은 시기로 본다", () => {
    const context = buildPriceContext([
      ...PAST.slice(1),
      trade("2021-10-13", 700),
      trade("2021-10-14", 1),
      trade("2026-10-10", 100),
    ])!;
    expect(context.scopes["전국"].grade1.normal).toMatchObject({ min: 200, max: 700 });
  });

  it("비교할 시즌이 다섯 미만이면 예년 범위를 내지 않는다", () => {
    const context = buildPriceContext([...PAST.slice(1), trade("2026-10-10", 100)])!;
    expect(context.scopes["전국"].grade1.normal).toBeNull();
  });
});
