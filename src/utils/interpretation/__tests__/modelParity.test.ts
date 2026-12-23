import { describe, expect, it } from "vitest";
import { attachConditions } from "../conditions";
import { encodeConditions } from "../encodeConditions";
import { explainUsualPrice } from "../attribution";
import { predictLogPrices } from "../runModel";
import { loadTestModel, loadTestRows } from "./loadTestModel";
import fixture from "./parity.fixture.json";

const trades = attachConditions(loadTestRows());
const findTrade = ({ date, union, grade }: (typeof fixture)[number]) =>
  trades.find(({ row }) => row.date === date && row.union === union && row.grade === grade)!;

describe.each([2017, 2026])("%i 시즌 모델", (year) => {
  const model = loadTestModel(year);
  const cases = fixture.filter(({ date }) => date.startsWith(String(year)));
  const conditions = cases.map((item) => findTrade(item).conditions);

  it("파이썬과 같은 입력을 만든다", () => {
    const { inputs } = encodeConditions(conditions, model);
    const expected = cases.flatMap(({ input }) => input);
    expect(inputs).toHaveLength(expected.length);
    expected.forEach((value, index) => expect(inputs[index]).toBeCloseTo(value, 4));
  });

  it("파이썬과 같은 통상 가격을 낸다", async () => {
    const { logPrices, run } = await predictLogPrices(conditions, model);
    expect(run?.device).toBe("cpu");
    cases.forEach(({ logPrice }, index) => expect(logPrices[index]).toBeCloseTo(logPrice, 4));
  });
});

describe("explainUsualPrice", () => {
  it("조건별 크기를 더하면 비교 시세와 통상 가격의 차이가 된다", async () => {
    const model = loadTestModel(2026);
    const selected = trades.filter(({ row }) => row.year === 2026 && row.grade === "grade1").slice(0, 1);
    const others = trades.filter(({ row }) => row.year !== 2026 && row.grade === "grade1").slice(0, 20);
    const result = await explainUsualPrice(selected, others, model);
    const target = await predictLogPrices(selected.map(({ conditions }) => conditions), model);
    const reference = await predictLogPrices(others.map(({ conditions }) => conditions), model);
    const mean = reference.logPrices.reduce((sum, value) => sum + value, 0) / others.length;
    const total = result!.contributions.reduce((sum, { effect }) => sum + effect, 0);
    expect(total).toBeCloseTo(target.logPrices[0] - mean, 4);
  });
});
