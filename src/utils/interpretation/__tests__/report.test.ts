import { describe, expect, it } from "vitest";
import type { GradeRow } from "../../analysisQuery/types";
import { collectFacts, findNotableDays } from "../facts";
import { isPoorFit } from "../season";
import type { SeasonDay } from "../season";
import { writeReport } from "../writeReport";

const trade = (date: string, union: string, unitPrice: number, quantity = 20): GradeRow => ({
  date, year: Number(date.slice(0, 4)), monthDay: date.slice(5), region: "강원", union,
  grade: "grade1", quantity, unitPrice, amount: quantity * unitPrice,
});
const day = (date: string, price: number, usualPrice: number, quantity = 20): SeasonDay => ({
  date, price, usualPrice, quantity, unusual: false,
});

const rows = [
  ...[2021, 2022, 2023].map((year) => trade(`${year}-09-28`, "양양", 200_000)),
  trade("2024-09-27", "양양", 300_000, 40), trade("2024-09-28", "양양", 390_000, 20),
  trade("2024-09-27", "인제", 300_000), trade("2024-09-28", "인제", 360_000),
  trade("2024-09-27", "홍천", 300_000), trade("2024-09-28", "홍천", 330_000),
];
const days = [day("2024-09-27", 300_000, 300_000, 40), day("2024-09-28", 390_000, 300_000)];
const base = { gradeRows: rows, days, year: 2024, scope: { region: "강원", union: "양양" }, spread: [0.85, 1.15] as [number, number] };
const textOf = (report: ReturnType<typeof writeReport>, id: string) => report.findings.find((item) => item.id === id)?.text;

describe("하루 해석", () => {
  const facts = collectFacts({ ...base, selection: { start: "2024-09-28", end: "2024-09-28" } })!;
  const report = writeReport(facts, true);

  it("통상 범위를 벗어나면 제목에서 알린다", () => {
    expect(facts.usual.verdict).toBe("above");
    expect(report.headline).toBe("조건을 감안해도 통상보다 30% 비쌉니다");
  });
  it("직전 거래일의 가격과 물량을 견준다", () => {
    expect(textOf(report, "previous")).toBe("직전 거래일인 9월 27일과 견주면 가격은 30% 올랐고, 물량은 50% 줄었습니다.");
  });
  it("지난 시즌 가운데값과 견준다", () => {
    expect(facts.normal).toEqual({ price: 200_000, ratio: 1.95, seasons: 3 });
  });
  it("자기 조합을 빼고 다른 조합의 방향을 센다", () => {
    expect(facts.breadth).toEqual({ total: 2, up: 2, down: 0 });
    expect(textOf(report, "breadth")).toBe("직전 거래와 비교되는 다른 조합 2곳 가운데 2곳이 올랐습니다. 이 조합도 같은 방향이었습니다.");
  });
  it("원인을 단정하지 않는다", () => {
    for (const { text } of report.findings) expect(text).not.toMatch(/때문|덕분|줄어서|늘어서/);
  });
});

describe("제목", () => {
  const facts = collectFacts({ ...base, spread: [0.5, 1.5], selection: { start: "2024-09-28", end: "2024-09-28" } })!;
  it("통상 범위 안이어도 예년과 크게 다르면 함께 적는다", () => {
    expect(writeReport(facts, true).headline).toBe("예년보다 95% 비싸지만, 조건을 감안하면 흔히 나오는 가격입니다");
    const tripled = { ...facts, normal: { price: 130_000, ratio: 3, seasons: 3 } };
    expect(writeReport(tripled, true).headline).toContain("예년의 3.0배지만");
    expect(textOf(writeReport(tripled, true), "normal")).toContain("실제 가격은 이 가격의 3.0배였습니다.");
  });
  it("통상 가격이 맞지 않는 시즌에는 예년과의 비교만 적는다", () => {
    expect(writeReport(facts, true, false).headline).toBe("예년보다 95% 비쌉니다");
    expect(writeReport({ ...facts, normal: null }, true, false).headline).toBe("평소와 견주기 어려운 시즌입니다");
  });
  it("예년과 비슷하면 짧게 적는다", () => {
    expect(writeReport({ ...facts, normal: null }, true).headline).toBe("조건을 감안하면 흔히 나오는 가격입니다");
  });
});

it("흔치 않은 날이 많은 시즌을 가려낸다", () => {
  const season = (unusualDays: number) => Array.from({ length: 10 }, (_, i) => ({ ...days[0], unusual: i < unusualDays }));
  expect(isPoorFit(season(5))).toBe(true);
  expect(isPoorFit(season(2))).toBe(false);
  expect(isPoorFit(season(5).slice(0, 5))).toBe(false);
});

describe("구간 해석", () => {
  it("흐름과 전국 평균을 적고 하루용 항목은 뺀다", () => {
    const facts = collectFacts({ ...base, selection: { start: "2024-09-27", end: "2024-09-28" } })!;
    expect(facts.previous).toBeNull();
    expect(facts.breadth).toBeNull();
    expect(facts.trend?.highest.date).toBe("2024-09-28");
    expect(facts.national?.price).toBeCloseTo(325_714, 0);
  });
  it("거래가 없는 기간은 해석하지 않는다", () => {
    expect(collectFacts({ ...base, selection: { start: "2024-10-20", end: "2024-10-21" } })).toBeNull();
  });
});

it("물량이 적으면 주의를 붙인다", () => {
  const facts = collectFacts({ ...base, selection: { start: "2024-09-28", end: "2024-09-28" } })!;
  expect(writeReport({ ...facts, quantity: 3 }, true).caution).toContain("3.0kg");
});

it("통상 가격의 몇 배면 입력 오류 가능성을 알린다", () => {
  const facts = collectFacts({ ...base, selection: { start: "2024-09-28", end: "2024-09-28" } })!;
  const report = writeReport({ ...facts, usual: { ...facts.usual, ratio: 6 } }, true);
  expect(report.headline).toBe("조건을 감안해도 통상의 6.0배입니다");
  expect(report.caution).toContain("입력 오류");
});

it("볼 만한 날을 고른다", () => {
  expect(findNotableDays(days)).toEqual({ highest: "2024-09-28", mostUnusual: "2024-09-28", movedMost: "2024-09-28" });
  expect(findNotableDays([])).toBeNull();
});
