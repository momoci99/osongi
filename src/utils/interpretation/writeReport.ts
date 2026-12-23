import { REPORT_RULES } from "../../const/Interpretation";
import formatWon from "../formatWon";
import koreanDate from "../koreanDate";
import type { BreadthFact, InterpretationFacts, NormalFact, PreviousFact, TrendFact, UsualFact } from "./facts";

export type Finding = { id: string; title: string; text: string };
export type Report = { headline: string; findings: Finding[]; caution: string | null };

const PERCENT = 100;
/** 다른 조합이 "대체로 같이" 움직였다고 볼 비율 */
const MAJORITY = 0.6;
/** 제목에 적을 만큼 예년과 다른 정도 */
const NOTABLE_CHANGE = 0.2;

const percentOf = (ratio: number): string => `${Math.max(1, Math.round(Math.abs(ratio - 1) * PERCENT))}%`;
const isFlat = (ratio: number): boolean => Math.abs(ratio - 1) < REPORT_RULES.FLAT_CHANGE;

type Words = { more: string; less: string; same: string };

/** 비율을 "12% 올랐고"처럼 옮긴다 */
const describeRatio = (ratio: number, { more, less, same }: Words): string => {
  if (isFlat(ratio)) return same;
  if (ratio >= REPORT_RULES.MULTIPLE_FROM) return `${ratio.toFixed(1)}배로 ${more}`;
  return `${percentOf(ratio)} ${ratio > 1 ? more : less}`;
};

/** 바로 앞 문장의 가격과 실제 가격을 견준다 */
const compareActual = (ratio: number): string => {
  if (isFlat(ratio)) return "실제 가격도 이와 비슷했습니다.";
  if (ratio >= REPORT_RULES.MULTIPLE_FROM) return `실제 가격은 이 가격의 ${ratio.toFixed(1)}배였습니다.`;
  return `실제 가격은 이보다 ${percentOf(ratio)} ${ratio > 1 ? "비쌌습니다" : "쌌습니다"}.`;
};

/** 통상 가격이 잘 맞지 않는 시즌에는 예년과의 비교만 제목에 쓴다 */
const writeNormalHeadline = (normal: NormalFact | null): string => {
  if (!normal) return "평소와 견주기 어려운 시즌입니다";
  if (isFlat(normal.ratio)) return "예년과 비슷한 가격입니다";
  if (normal.ratio >= REPORT_RULES.MULTIPLE_FROM) return `예년의 ${normal.ratio.toFixed(1)}배입니다`;
  return `예년보다 ${percentOf(normal.ratio)} ${normal.ratio > 1 ? "비쌉니다" : "쌉니다"}`;
};

/** 통상 범위 안이어도 예년과 크게 다르면 그 사실을 먼저 적는다 */
const writeHeadline = ({ ratio, verdict }: UsualFact, normal: NormalFact | null, trustUsual: boolean): string => {
  if (!trustUsual) return writeNormalHeadline(normal);
  if (ratio >= REPORT_RULES.MULTIPLE_FROM) return `조건을 감안해도 통상의 ${ratio.toFixed(1)}배입니다`;
  if (verdict !== "within") return `조건을 감안해도 통상보다 ${percentOf(ratio)} ${verdict === "above" ? "비쌉니다" : "쌉니다"}`;
  const usual = "조건을 감안하면 흔히 나오는 가격입니다";
  if (!normal || Math.abs(normal.ratio - 1) < NOTABLE_CHANGE) return usual;
  const compared = normal.ratio >= REPORT_RULES.MULTIPLE_FROM
    ? `예년의 ${normal.ratio.toFixed(1)}배지만`
    : `예년보다 ${percentOf(normal.ratio)} ${normal.ratio > 1 ? "비싸지만" : "싸지만"}`;
  return `${compared}, ${usual}`;
};

const writeUsual = ({ price, ratio, low, high, verdict }: UsualFact): string => {
  const range = `흔히 나오는 범위(${formatWon(low)}~${formatWon(high)}원)`;
  return `시기, 지역, 물량, 직전 시세가 이 정도면 보통 1kg에 ${formatWon(price)}원입니다. ${compareActual(ratio)} ${range}${verdict === "within" ? " 안입니다." : "를 벗어났습니다."}`;
};

const writePrevious = ({ date, priceRatio, quantityRatio }: PreviousFact): string => {
  const price = describeRatio(priceRatio, { more: "올랐고", less: "내렸고", same: "비슷했고" });
  const quantity = describeRatio(quantityRatio, { more: "늘었습니다", less: "줄었습니다", same: "비슷했습니다" });
  return `직전 거래일인 ${koreanDate(date)}과 견주면 가격은 ${price}, 물량은 ${quantity}.`;
};

const writeTrend = ({ first, last, highest, lowest }: TrendFact): string => {
  const change = describeRatio(last.price / first.price, { more: "올랐습니다", less: "내렸습니다", same: "비슷하게 끝났습니다" });
  return `첫날 ${formatWon(first.price)}원에서 마지막 날 ${formatWon(last.price)}원으로 ${change}. 가장 비쌌던 날은 ${koreanDate(highest.date)}(${formatWon(highest.price)}원), 가장 쌌던 날은 ${koreanDate(lowest.date)}(${formatWon(lowest.price)}원)입니다.`;
};

const writeBreadth = ({ total, up, down }: BreadthFact, own: PreviousFact | null, isUnion: boolean): string => {
  const flat = total - up - down;
  const counts = [up ? `${up}곳이 올랐고` : "", down ? `${down}곳이 내렸고` : "", flat ? `${flat}곳은 비슷했고` : ""].filter(Boolean);
  const text = `직전 거래와 비교되는 ${isUnion ? "다른 " : ""}조합 ${total}곳 가운데 ${counts.join(", ")}`.replace(/(았|었|렸|랐|했)고$/, "$1습니다.");
  if (!isUnion || !own || isFlat(own.priceRatio)) return text;
  const sameWay = (own.priceRatio > 1 ? up : down) / total;
  if (sameWay >= MAJORITY) return `${text} 이 조합도 같은 방향이었습니다.`;
  return sameWay <= 1 - MAJORITY ? `${text} 이 조합은 다른 곳들과 다르게 움직였습니다.` : text;
};

/** 숫자를 그대로 믿기 전에 알아야 할 점 */
const writeCaution = ({ usual, quantity }: InterpretationFacts): string | null => {
  if (usual.ratio >= REPORT_RULES.SUSPICIOUS_MULTIPLE) return "통상 가격과 차이가 너무 커서 원자료의 입력 오류일 수도 있습니다.";
  if (quantity >= REPORT_RULES.LOW_QUANTITY_KG) return null;
  return `거래된 물량이 ${quantity.toFixed(1)}kg뿐이라 평소와의 차이를 크게 받아들이지 않는 편이 좋습니다.`;
};

/** 계산한 사실을 정해진 문장에 넣는다. 원인을 단정하는 표현은 쓰지 않는다 */
export const writeReport = (facts: InterpretationFacts, isUnion: boolean, trustUsual = true): Report => {
  const { usual, normal, previous, trend, breadth, national } = facts;
  const findings: Finding[] = [{ id: "usual", title: "통상 가격과 비교", text: writeUsual(usual) }];
  if (previous) findings.push({ id: "previous", title: "직전 거래일과 비교", text: writePrevious(previous) });
  if (trend) findings.push({ id: "trend", title: "기간 안의 흐름", text: writeTrend(trend) });
  if (normal) {
    findings.push({
      id: "normal",
      title: "예년과 비교",
      text: `지난 ${normal.seasons}개 시즌 같은 시기의 가운데값은 ${formatWon(normal.price)}원입니다. ${compareActual(normal.ratio)}`,
    });
  }
  if (breadth) findings.push({ id: "breadth", title: "다른 조합의 움직임", text: writeBreadth(breadth, previous, isUnion) });
  if (national) {
    findings.push({
      id: "national",
      title: "전국 평균과 비교",
      text: `같은 기간 전국 평균은 ${formatWon(national.price)}원입니다. ${compareActual(national.ratio)}`,
    });
  }
  return {
    headline: writeHeadline(usual, normal, trustUsual),
    findings,
    caution: writeCaution(facts),
  };
};
