import { describe, expect, it } from "vitest";
import type { GradeRow } from "../../analysisQuery/types";
import { attachConditions } from "../conditions";
import { collectFacts, findNotableDays } from "../facts";
import { isPoorFit } from "../season";
import type { SeasonDay } from "../season";
import { describeUsualBasis } from "../usualBasis";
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
const context = { isUnion: true, hasRecentPrice: true, missed: null };
const textOf = (report: ReturnType<typeof writeReport>, id: string) => report.findings.find((item) => item.id === id)?.text;

describe("하루 해석", () => {
  const facts = collectFacts({ ...base, selection: { start: "2024-09-28", end: "2024-09-28" } })!;
  const report = writeReport(facts, context);

  it("보통 가격과 실제 가격을 제목에 적고 얼마나 드문지 알린다", () => {
    expect(facts.usual.verdict).toBe("above");
    expect(report.headline).toBe("직전 시세로 보면 30만원쯤인데, 39만원에 거래됐습니다");
    expect(report.gap).toBe("9만원(30%) 비쌌습니다. 이만큼 비싼 날은 열 번 중 한 번이 안 됩니다.");
  });
  it("직전 거래일의 가격과 물량을 견준다", () => {
    expect(textOf(report, "previous")).toBe("직전 거래일인 9월 27일과 견주면 가격은 30% 올랐고, 물량은 50% 줄었습니다.");
  });
  it("지난 시즌 가운데값과 견준다", () => {
    expect(facts.normal).toEqual({ price: 200_000, ratio: 1.95, seasons: 3 });
  });
  it("자기 조합을 빼고 다른 조합의 방향을 센다", () => {
    expect(facts.breadth).toEqual({ total: 2, up: 2, down: 0 });
    expect(textOf(report, "breadth")).toBe("직전 거래와 비교되는 전국의 다른 조합 2곳 가운데 2곳이 올랐습니다. 이 조합도 같은 방향이었습니다.");
  });
  it("원인을 단정하지 않는다", () => {
    for (const { text } of report.findings) expect(text).not.toMatch(/때문|덕분|줄어서|늘어서/);
  });
});

describe("보통 가격과의 차이", () => {
  const facts = collectFacts({ ...base, spread: [0.5, 1.5], selection: { start: "2024-09-28", end: "2024-09-28" } })!;
  it("범위 안이면 흔한 차이라고 적고 폭을 숫자로 알린다", () => {
    expect(writeReport(facts, context).gap).toBe("9만원(30%) 비쌌습니다. 이 정도 차이는 흔합니다. 열 번 중 여덟 번은 50% 안쪽에서 오르내립니다.");
  });
  it("거의 같으면 한 금액만 적는다", () => {
    const same = writeReport({ ...facts, price: 303_000, usual: { ...facts.usual, ratio: 1.01 } }, context);
    expect(same.headline).toBe("직전 시세로 본 가격과 비슷한 30만원쯤에 거래됐습니다");
    expect(same.gap).toContain("거의 같습니다");
  });
  it("10만원보다 싼 등급은 천원까지 남긴다", () => {
    const cheap = { ...facts, price: 58_000, usual: { ...facts.usual, price: 64_200, ratio: 0.9, verdict: "within" as const } };
    expect(writeReport(cheap, context).headline).toBe("직전 시세로 보면 6.4만원쯤인데, 5.8만원에 거래됐습니다");
    expect(writeReport(cheap, context).gap).toContain("0.6만원(10%) 쌌습니다.");
  });
});

describe("계산에 넣은 값", () => {
  const trades = attachConditions(rows);
  const pick = (from: string, to: string, union?: string) =>
    trades.filter(({ row }) => row.date >= from && row.date <= to && (!union || row.union === union));
  it("하루는 날짜, 장소, 물량, 직전 시세를 그대로 적는다", () => {
    const selection = { start: "2024-09-28", end: "2024-09-28" };
    expect(describeUsualBasis(pick("2024-09-28", "2024-09-28", "양양"), base.scope, selection).map(({ value }) => value)).toEqual([
      "9월 28일", "양양", "20kg, 전국 물량은 직전 거래일보다 25% 줄어듦", "30만원", "30만원 (9월 27일)",
    ]);
  });
  it("전국 구간은 조합 수와 거래일 수를 적는다", () => {
    const selection = { start: "2024-09-27", end: "2024-09-28" };
    const values = describeUsualBasis(pick("2024-09-27", "2024-09-28"), { region: null, union: null }, selection).map(({ value }) => value);
    expect(values[0]).toBe("9월 27일 ~ 9월 28일, 거래일 2일을 하루씩");
    expect(values[1]).toBe("전국에서 거래한 조합 3곳을 따로 계산해 평균");
  });
  it("시즌 첫날은 직전 시세가 없다고 적는다", () => {
    const selection = { start: "2024-09-27", end: "2024-09-27" };
    expect(describeUsualBasis(pick("2024-09-27", "2024-09-27"), base.scope, selection)[3].value).toContain("시즌 첫 거래일");
  });
});

it("크게 차이 난 날이 많은 시즌을 가려낸다", () => {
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

describe("주의 문구", () => {
  const facts = collectFacts({ ...base, selection: { start: "2024-09-28", end: "2024-09-28" } })!;
  const missed = { count: 16, total: 36 };
  it("이유가 둘이어도 한 문장으로 적는다", () => {
    expect(writeReport({ ...facts, quantity: 6.4 }, { ...context, missed }).caution).toBe(
      "물량이 6.4kg뿐이고, 이 시즌은 거래일 36일 가운데 16일이나 계산이 크게 빗나가 계산한 가격은 참고만 하세요.",
    );
  });
  it("이유가 하나면 그것만, 없으면 적지 않는다", () => {
    expect(writeReport({ ...facts, quantity: 3 }, context).caution).toBe("물량이 3.0kg뿐이라 계산한 가격은 참고만 하세요.");
    expect(writeReport(facts, { ...context, missed }).caution).toMatch(/^이 시즌은/);
    expect(writeReport(facts, context).caution).toBeNull();
  });
});

it("시즌 첫날은 지난 시즌들로 본 값이라고 적는다", () => {
  const facts = collectFacts({ ...base, selection: { start: "2024-09-28", end: "2024-09-28" } })!;
  expect(writeReport(facts, { ...context, hasRecentPrice: false }).headline).toBe("지난 시즌들로 보면 30만원쯤인데, 39만원에 거래됐습니다");
});


it("보통 가격의 몇 배면 입력 오류 가능성을 알린다", () => {
  const facts = collectFacts({ ...base, selection: { start: "2024-09-28", end: "2024-09-28" } })!;
  const report = writeReport({ ...facts, usual: { ...facts.usual, ratio: 6 } }, context);
  expect(report.gap).toContain("계산한 가격의 6.0배");
  expect(report.caution).toContain("입력 오류");
});

it("볼 만한 날을 고른다", () => {
  expect(findNotableDays(days)).toEqual({ highest: "2024-09-28", mostUnusual: "2024-09-28", movedMost: "2024-09-28" });
  expect(findNotableDays([])).toBeNull();
});
