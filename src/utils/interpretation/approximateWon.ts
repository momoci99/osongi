import { KRW_TEN_THOUSAND_UNIT } from "../../const/Units";

/** 이보다 싼 가격은 만원 단위로 줄이면 너무 뭉개져 천원까지 남긴다 (만원) */
const COARSE_FROM = 10;

/** 읽기 쉬운 만원 단위 어림값. 1,423,383 → 142만원, 64,200 → 6.4만원 */
export const approximateWon = (won: number): { value: number; text: string } => {
  const manwon = won / KRW_TEN_THOUSAND_UNIT;
  const value = Math.abs(manwon) >= COARSE_FROM ? Math.round(manwon) : Math.round(manwon * 10) / 10;
  return { value, text: `${value.toLocaleString("ko-KR")}만원` };
};
