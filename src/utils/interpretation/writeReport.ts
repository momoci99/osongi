import { REPORT_RULES } from "../../const/Interpretation";
import formatWon from "../formatWon";
import { approximateWon } from "./approximateWon";
import koreanDate from "../koreanDate";
import type { BreadthFact, InterpretationFacts, PreviousFact, TrendFact, UsualFact } from "./facts";

export type Finding = { id: string; title: string; text: string };
export type Report = { headline: string; gap: string; findings: Finding[]; caution: string | null };

/** 계산이 크게 빗나간 날의 수 */
export type MissedDays = { count: number; total: number };

export type ReportContext = {
  /** 조합 하나를 보는 중인지 */
  isUnion: boolean;
  /** 직전 거래일 시세를 넣어 계산했는지. 시즌 첫날에는 없다 */
  hasRecentPrice: boolean;
  /** 계산이 자주 빗나간 시즌이면 그 횟수 */
  missed: MissedDays | null;
};

const PERCENT = 100;
/** 다른 조합이 "대체로 같이" 움직였다고 볼 비율 */
const MAJORITY = 0.6;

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

/** 계산한 가격과 실제 가격을 금액으로 바로 적는다. 예년 가격과 헷갈리지 않게 무엇으로 본 값인지 밝힌다 */
const writeHeadline = ({ price: usual, ratio }: UsualFact, price: number, isDay: boolean, hasRecentPrice: boolean): string => {
  const basis = hasRecentPrice ? "직전 시세" : "지난 시즌들";
  const expected = approximateWon(usual).text;
  const actual = approximateWon(price).text;
  if (isFlat(ratio) || expected === actual) return `${basis}로 본 가격과 비슷한 ${actual}쯤에 거래됐습니다`;
  return `${basis}로 보면 ${expected}쯤인데, ${isDay ? "" : "평균 "}${actual}에 거래됐습니다`;
};

/** 차이가 얼마이고 얼마나 드문지. 통상 범위는 열 번 중 여덟 번이 들어온 폭이라 한쪽 바깥은 열 번 중 한 번이다 */
const writeGap = ({ price: usual, ratio, verdict }: UsualFact, price: number, bandPercent: number, isDay: boolean): string => {
  const common = `열 번 중 여덟 번은 ${bandPercent}% 안쪽에서 오르내립니다.`;
  if (isFlat(ratio)) return `계산한 가격과 거의 같습니다. ${common}`;
  /** 제목의 두 금액을 빼면 그대로 나오도록 어림값끼리 뺀다 */
  const gap = Math.abs(approximateWon(price).value - approximateWon(usual).value);
  const word = ratio > 1 ? "비쌌습니다" : "쌌습니다";
  const size = ratio >= REPORT_RULES.MULTIPLE_FROM ? `계산한 가격의 ${ratio.toFixed(1)}배` : percentOf(ratio);
  const amount = `${Number(gap.toFixed(1)).toLocaleString("ko-KR")}만원(${size}) ${word}.`;
  if (verdict === "within") return `${amount} 이 정도 차이는 흔합니다. ${common}`;
  return `${amount} 이만큼 ${verdict === "above" ? "비싼" : "싼"} ${isDay ? "날은" : "기간은"} 열 번 중 한 번이 안 됩니다.`;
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
  const text = `직전 거래와 비교되는 전국의 ${isUnion ? "다른 " : ""}조합 ${total}곳 가운데 ${counts.join(", ")}`.replace(/(았|었|렸|랐|했)고$/, "$1습니다.");
  if (!isUnion || !own || isFlat(own.priceRatio)) return text;
  const sameWay = (own.priceRatio > 1 ? up : down) / total;
  if (sameWay >= MAJORITY) return `${text} 이 조합도 같은 방향이었습니다.`;
  return sameWay <= 1 - MAJORITY ? `${text} 이 조합은 다른 곳들과 다르게 움직였습니다.` : text;
};

/** 숫자를 그대로 믿기 전에 알아야 할 점을 한 문장으로 적는다 */
const writeCaution = ({ usual, quantity }: InterpretationFacts, missed: MissedDays | null): string | null => {
  if (usual.ratio >= REPORT_RULES.SUSPICIOUS_MULTIPLE) return "계산한 가격과 차이가 너무 커서 원자료의 입력 오류일 수도 있습니다.";
  const amount = `물량이 ${quantity.toFixed(1)}kg뿐이`;
  const misses = missed ? `이 시즌은 거래일 ${missed.total}일 가운데 ${missed.count}일이나 계산이 크게 빗나가` : null;
  const isSmall = quantity < REPORT_RULES.LOW_QUANTITY_KG;
  if (!isSmall && !misses) return null;
  const reason = isSmall && misses ? `${amount}고, ${misses}` : isSmall ? `${amount}라` : misses;
  return `${reason} 계산한 가격은 참고만 하세요.`;
};

/** 계산한 사실을 정해진 문장에 넣는다. 원인을 단정하는 표현은 쓰지 않는다 */
export const writeReport = (facts: InterpretationFacts, { isUnion, hasRecentPrice, missed }: ReportContext): Report => {
  const { usual, normal, previous, trend, breadth, national, price, tradingDays } = facts;
  const isDay = tradingDays === 1;
  const findings: Finding[] = [];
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
    headline: writeHeadline(usual, price, isDay, hasRecentPrice),
    gap: writeGap(usual, price, facts.bandPercent, isDay),
    findings,
    caution: writeCaution(facts, missed),
  };
};
