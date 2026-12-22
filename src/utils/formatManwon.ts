import { KRW_TEN_THOUSAND_UNIT } from "../const/Units";

/** 좁은 축에 쓰는 만원 단위 표기 (1230000 → "123만") */
const formatManwon = (won: number): string =>
  won === 0 ? "0" : `${Math.round(won / KRW_TEN_THOUSAND_UNIT).toLocaleString("ko-KR")}만`;

export default formatManwon;
