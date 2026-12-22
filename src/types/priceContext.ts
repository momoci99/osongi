/** [거래일, 수량 가중 평균 단가(원/kg)] */
export type PricePoint = [date: string, unitPriceWon: number];

/** 지난 시즌들의 같은 시기 평균 단가 분포 (원/kg) */
export type NormalRange = {
  min: number;
  median: number;
  max: number;
  /** 집계에 들어간 시즌 수 */
  years: number;
};

export type GradePriceContext = {
  /** 최신 시즌의 거래일별 단가 (오래된 날부터) */
  series: PricePoint[];
  /** 비교할 시즌이 모자라면 null */
  normal: NormalRange | null;
};

/** 등급 키 → 맥락. 최신 시즌에 거래된 등급만 담긴다 */
export type ScopePriceContext = Record<string, GradePriceContext>;

export type PriceContextManifest = {
  latestDate: string;
  /** 최신 시즌 첫 거래일 */
  seasonStart: string;
  /** 예년 비교에 쓴 첫 시즌 */
  firstYear: number;
  /** 전국·지역명·조합명 → 등급별 맥락 */
  scopes: Record<string, ScopePriceContext>;
};
