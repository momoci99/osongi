import { describe, it, expect } from "vitest";
import { makeRegionManifest, makeScopeStats } from "../../test-fixtures/region";
import { nationalSeason, scopeFacts, summarizeScope } from "../scopeSummary";

describe("summarizeScope", () => {
  it("최신 시즌 단가와 바로 앞 시즌 대비 변화를 낸다", () => {
    const summary = summarizeScope(makeScopeStats());
    expect(summary).toMatchObject({ year: 2025, priceWon: 300000, change: { fromYear: 2024 } });
    expect(summary.change?.percent).toBeCloseTo(7.14, 1);
  });

  it("최신 시즌 거래가 없으면 마지막 기록 시즌으로 대신한다", () => {
    expect(summarizeScope(makeScopeStats({ latestSeasonYear: 2026, season: null }))).toMatchObject({
      year: 2025,
      priceWon: 300000,
    });
  });

  it("앞 시즌 기록이 없으면 변화를 내지 않는다", () => {
    const { yearly } = makeScopeStats();
    expect(summarizeScope(makeScopeStats({ yearly: [yearly[0], yearly[2]] })).change).toBeUndefined();
  });

  it("기록이 전혀 없으면 단가가 null 이다", () => {
    expect(summarizeScope(makeScopeStats({ season: null, yearly: [] })).priceWon).toBeNull();
  });
});

describe("scopeFacts", () => {
  it("조합은 순위를, 지역은 소속 조합 수를 싣는다", () => {
    expect(scopeFacts(makeScopeStats())).toContainEqual({ title: "거래량 순위", content: "21개 조합 중 3위" });
    expect(scopeFacts(makeScopeStats({ quantityRank: undefined }), 13)).toContainEqual({
      title: "소속 조합",
      content: "13곳",
    });
  });

  it("최신 시즌 거래가 없으면 먼저 알리고, 지난 최고가와 순위는 뺀다", () => {
    const titles = scopeFacts(makeScopeStats({ latestSeasonYear: 2026, season: null })).map(({ title }) => title);
    expect(titles).toEqual(["2026 시즌", "거래량", "총 거래금액"]);
  });
});

describe("nationalSeason", () => {
  it("지역 합계로 물량 가중 평균을 낸다", () => {
    expect(nationalSeason(makeRegionManifest())).toEqual({ quantityKg: 12000, priceWon: 300000 });
  });
});
