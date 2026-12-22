/** 오늘 시세를 읽는 맥락(시즌 추이·예년 범위) 매니페스트 */
export const PRICE_CONTEXT = {
  PUBLIC_PATH: "/auction-stats/price-context-manifest.json",
  /** 전국 범위의 키. 나머지 범위는 지역명·조합명을 그대로 쓴다 */
  NATIONAL_KEY: "전국",
  /** 예년 같은 시기로 묶는 앞뒤 일수 */
  WINDOW_DAYS: 3,
  /** 예년 범위를 말하려면 필요한 최소 시즌 수 */
  MIN_NORMAL_YEARS: 5,
} as const;

/** 시세 문장의 표현 경계 */
export const PRICE_INSIGHT = {
  /** 직전 거래와 "비슷하다"고 말하는 변화율 (%) */
  FLAT_CHANGE_PERCENT: 0.5,
  /** 예년과 "비슷하다"고 말하는 차이 (%) */
  SIMILAR_NORMAL_PERCENT: 5,
  /** 이 배수부터는 퍼센트 대신 "N배"로 말한다 */
  MULTIPLE_FROM: 2,
  /** 이보다 적게 거래된 등급은 참고용임을 알린다 (kg) */
  LOW_VOLUME_KG: 1,
} as const;

/** 등급별 시세 행의 그림 크기 (px) */
export const TODAY_PRICE_LAYOUT = {
  GRAPHIC_HEIGHT: 32,
  SPARK_PADDING: 4,
  DOT_SIZE: 8,
  LINE_WIDTH: 2,
  BAND_HEIGHT: 8,
  MEDIAN_HEIGHT: 16,
  RANGE_DOT_RADIUS: 6,
  /** 범위 막대 오른쪽 끝의 점이 잘리지 않게 두는 여유 비율 */
  RANGE_HEADROOM: 1.06,
} as const;
