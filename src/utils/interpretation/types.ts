import type { GradeKey, GradeRow } from "../analysisQuery/types";

/** [평균, 표준편차] */
type MeanStd = [number, number];

/** 시즌 하나를 뺀 학습 자료의 통계 */
export type ModelStats = {
  ownQuantity: MeanStd;
  /** 등급별 평균 로그 단가 */
  gradePrice: number[];
};

/** 통상 범위 종류 — 조합·전국 × 하루·구간 */
export type SpreadKey = "union.day" | "union.range" | "national.day" | "national.range";

/** public/models/usual-price/manifest.json */
export type ModelManifest = {
  inputSize: number;
  hidden: number;
  networks: number;
  grades: GradeKey[];
  unions: string[];
  regions: string[];
  /** 실제 ÷ 통상 가격이 열 번 중 여덟 번 들어온 범위 */
  spread: Record<SpreadKey, [number, number]>;
  stats: Record<string, ModelStats>;
};

/** 실행에 필요한 모델 한 벌 */
export type UsualPriceModel = {
  manifest: ModelManifest;
  stats: ModelStats;
  weights: Float32Array<ArrayBuffer>;
};

/** 거래 한 건의 조건. 시즌 첫 거래일이라 알 수 없는 값은 null */
export type TradeConditions = {
  grade: GradeKey;
  seasonDay: number;
  union: string;
  region: string;
  logQuantity: number;
  gradeQuantityChange: number | null;
  totalQuantityChange: number | null;
  recentPrice: number | null;
  recentPriceLong: number | null;
  /** 이 조합의 직전 가격이 직전 전국 시세와 다른 정도 (로그). 시즌 첫 거래면 null */
  ownPriceGap: number | null;
  /** 그 직전 거래가 며칠 전인지 */
  ownPriceAge: number | null;
};

/** 조건이 붙은 거래 */
export type ConditionedTrade = { row: GradeRow; conditions: TradeConditions };

/** 조건 묶음 */
export type ConditionGroup = "season" | "place" | "ownQuantity" | "marketQuantity" | "marketPrice" | "ownPrice";

/** 조건 묶음별 관련 크기. 로그 비율이라 0 이면 영향 없음 */
export type Contribution = { group: ConditionGroup; effect: number };

/** 신경망 실행 결과 */
export type RunResult = {
  output: Float32Array;
  device: "webgpu" | "cpu";
  elapsedMs: number;
};
