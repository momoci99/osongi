import { describe, it, expect } from "vitest";
import type { PriceContextManifest } from "../../types/priceContext";
import type { UnionGrades } from "../dashboardScope";
import { averagePrice, buildUnionPrices, describeUnionSpread } from "../unionPrices";

const peer = (union: string, quantityKg: number, unitPriceWon: number): UnionGrades => ({
  union,
  region: "경북",
  rows: [{ gradeKey: "grade1", quantityKg, unitPriceWon }],
});

const build = (peers: UnionGrades[], context: PriceContextManifest | null = null) =>
  buildUnionPrices({ peers, gradeKey: "grade1", latestDate: "2026-09-29", context });

describe("buildUnionPrices", () => {
  it("단가가 높은 순서로 놓고 그 등급의 거래가 없는 조합은 뺀다", () => {
    const other = { ...peer("영덕", 3, 1), rows: [{ gradeKey: "grade2", quantityKg: 3, unitPriceWon: 1 }] };
    const prices = build([peer("봉화", 5, 500000), other, peer("울진", 5, 800000), peer("청송", 0, 0)]);
    expect(prices.map(({ union }) => union)).toEqual(["울진", "봉화"]);
  });

  it("조합마다 자기 직전 거래일과 견준다", () => {
    const context: PriceContextManifest = {
      latestDate: "2026-09-29",
      seasonStart: "2026-09-15",
      firstYear: 2013,
      scopes: {
        울진: { grade1: { series: [["2026-09-26", 400000], ["2026-09-29", 800000]], normal: null } },
      },
    };
    const [uljin, bonghwa] = build([peer("울진", 5, 800000), peer("봉화", 5, 500000)], context);
    expect(uljin.previous).toEqual({ date: "2026-09-26", changePercent: 100 });
    expect(bonghwa.previous).toBeNull();
  });
});

describe("averagePrice", () => {
  it("거래량으로 가중한다", () => {
    expect(averagePrice(build([peer("울진", 1, 900000), peer("봉화", 3, 500000)]))).toBe(600000);
  });
});

describe("describeUnionSpread", () => {
  it("가장 높은 곳과 낮은 곳, 그 차이를 말한다", () => {
    expect(describeUnionSpread(build([peer("울진", 5, 800000), peer("봉화", 5, 500000)]))).toBe(
      "가장 높은 곳은 울진, 가장 낮은 곳은 봉화입니다. 1kg에 300,000원 차이 납니다.",
    );
  });

  it("1kg 미만 거래는 최고가여도 빼고 견준다", () => {
    const prices = build([peer("청송", 0.2, 2000000), peer("울진", 5, 800000), peer("봉화", 1, 500000)]);
    expect(describeUnionSpread(prices)).toMatch(/^1kg 이상 거래된 곳 가운데 가장 높은 곳은 울진/);
  });

  it("견줄 만한 곳이 둘이 안 되면 단정하지 않는다", () => {
    expect(describeUnionSpread(build([peer("청송", 0.2, 2000000), peer("울진", 5, 800000)]))).toMatch(/견주기 어렵습니다/);
  });

  it("단가가 같으면 같다고 말한다", () => {
    expect(describeUnionSpread(build([peer("울진", 5, 500000), peer("봉화", 5, 500000)]))).toBe("단가가 모두 같습니다.");
  });
});
