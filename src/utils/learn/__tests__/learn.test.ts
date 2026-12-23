import { describe, expect, it } from "vitest";
import { PRICE_PAIRS, SEASON_PRICES } from "../../../const/LearnData";
import { descend, meanMiss, type Line } from "../line";
import { createNet, predictPrice, trainNet } from "../seasonNet";
import { splitPair } from "../shapley";

const walk = (start: Line, pairs: readonly (readonly [number, number])[], rate: number, count: number) => {
  let line = start;
  for (let i = 0; i < count; i += 1) line = descend(line, pairs, rate);
  return line;
};

describe("경사 하강법", () => {
  it("y = 3x + 1 을 찾아낸다", () => {
    const pairs = Array.from({ length: 10 }, (_, i) => [i / 5, (3 * i) / 5 + 1] as const);
    const line = walk({ w: 0, b: 0 }, pairs, 0.1, 2000);
    expect(line.w).toBeCloseTo(3, 3);
    expect(line.b).toBeCloseTo(1, 3);
  });
  it("학습률이 크면 발산한다", () => {
    const { w, b } = walk({ w: 0.2, b: 0.3 }, PRICE_PAIRS, 1.2, 12);
    expect(meanMiss((x) => w * x + b, PRICE_PAIRS)).toBeGreaterThan(10);
  });
});

describe("작은 신경망", () => {
  const missOf = (size: number) => {
    const net = trainNet(createNet(size, 7), SEASON_PRICES, 1500);
    return meanMiss((day) => predictPrice(net, day), SEASON_PRICES);
  };
  it("노드가 많으면 시즌 곡선을 더 잘 따라간다", () => {
    expect(missOf(16)).toBeLessThan(missOf(1) / 2);
  });
  it("씨앗이 같으면 시작값이 같다", () => {
    expect(createNet(4, 3)).toEqual(createNet(4, 3));
  });
});

it("섀플리 값의 합은 전체 차이와 같다", () => {
  expect(splitPair({ none: 60, price: 100, place: 70, both: 140 })).toEqual({ price: 55, place: 25 });
});
