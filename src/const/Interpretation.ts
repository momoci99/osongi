/** 모델 파일 위치 */
export const USUAL_PRICE_MODEL = {
  BASE_PATH: "/models/usual-price",
  /** 모델이 아직 배우지 않은 새 시즌에 쓰는 이름 */
  ALL_SEASONS: "all",
} as const;

/** 모델 입력 계산. ml/features.py 와 같은 값이어야 한다 */
export const FEATURE_RULES = {
  /** 시기 기준일 (MM-DD) */
  SEASON_ORIGIN: "09-01",
  DAY_CENTER: 30,
  DAY_SCALE: 20,
  /** 최근 전국 시세에 쓰는 직전 거래일 수 */
  RECENT_DAYS: { SHORT: 1, LONG: 5 },
  /** 조합의 직전 거래가 이보다 오래됐으면 같은 것으로 본다 (일) */
  OWN_AGE_LIMIT: 10,
} as const;

/** 조건별 관련 크기 계산. 어느 기기에서나 같은 결과가 나오도록 표본 수를 고정한다 */
export const ATTRIBUTION_SAMPLES = {
  /** 물량이 많은 순으로 설명할 거래 수 */
  EXPLAINED: 32,
  /** 비교 대상으로 뽑는 다른 시즌 거래 수 */
  BACKGROUND: 32,
} as const;

/** CPU 로 계산할 때 화면이 멈추지 않게 끊어 가는 표본 수 */
export const CPU_CHUNK_SIZE = 4096;

/** GPU 셰이더 작업 그룹 크기 */
export const GPU_WORKGROUP_SIZE = 64;

/** 해석 문장 규칙 */
export const REPORT_RULES = {
  /** 예년 비교에 쓰는 직전 시즌 수 */
  NORMAL_SEASONS: 10,
  /** 예년 비교에 필요한 최소 시즌 수 */
  MIN_NORMAL_SEASONS: 3,
  /** 하루를 고르면 예년은 앞뒤 며칠까지 본다 */
  NORMAL_WINDOW_DAYS: 3,
  /** 이 거래일 수부터 구간용(좁은) 통상 범위를 쓴다 */
  RANGE_BAND_DAYS: 7,
  /** 이보다 작은 변화는 "비슷하다"고 적는다 (비율) */
  FLAT_CHANGE: 0.03,
  /** 물량이 이보다 적으면 주의 문구를 붙인다 (kg) */
  LOW_QUANTITY_KG: 10,
  /** 이 배수부터는 퍼센트 대신 "2.4배"로 적는다 */
  MULTIPLE_FROM: 2,
  /** 통상 가격의 이 배수부터는 원자료 오류를 의심한다 */
  SUSPICIOUS_MULTIPLE: 4,
  /** 흔치 않은 날이 이 비율을 넘는 시즌은 통상 가격이 잘 맞지 않는다고 알린다. 보통은 0.2 안팎이다 */
  POOR_FIT_SHARE: 0.4,
  /** 위 판단에 필요한 최소 거래일 */
  POOR_FIT_MIN_DAYS: 10,
} as const;

/** 해석 차트 — 위는 가격 선, 아래는 물량 막대. 가로축을 함께 쓴다 */
export const INTERPRET_CHART = {
  HEIGHT: { MOBILE: 340, DESKTOP: 440 },
  MARGIN: {
    MOBILE: { top: 14, right: 10, bottom: 28, left: 44 },
    DESKTOP: { top: 16, right: 16, bottom: 32, left: 60 },
  },
  /** 전체 그림 높이에서 물량이 차지하는 비율 */
  QUANTITY_RATIO: 0.24,
  /** 가격과 물량 사이 간격 (px) */
  PANEL_GAP: 34,
  PRICE_STROKE: 2.5,
  USUAL_STROKE: 1.75,
  USUAL_DASH: "5 4",
  DOT_RADIUS: 2.75,
  UNUSUAL_RADIUS: 5,
  BAR_MAX_WIDTH: 14,
  BAR_GAP: 2,
  /** 고르지 않은 날의 불투명도 */
  MUTED_OPACITY: 0.32,
  /** 하루만 골랐을 때 선택 띠의 최소 폭 (px) */
  MIN_SELECTION_WIDTH: 16,
  Y_PADDING_RATIO: 0.1,
  Y_TICKS: 4,
  QUANTITY_TICKS: 2,
  AXIS_FONT_SIZE: 12,
  /** x 눈금 하나에 필요한 폭 (px) */
  X_TICK_WIDTH: 84,
} as const;
