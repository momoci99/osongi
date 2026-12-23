/** 학습 페이지 차트 */
export const LEARN_CHART = {
  HEIGHT: 320,
  MARGIN: { top: 12, right: 12, bottom: 44, left: 60 },
  FONT_SIZE: 12,
  DOT_RADIUS: 4.5,
  LINE_WIDTH: 3,
  /** 예측 선을 그릴 때 가로를 나누는 수 */
  LINE_STEPS: 160,
} as const;

/** 직선 실습의 처음 값 */
export const LINE_START = { w: 0.2, b: 0.3 } as const;

/** 경사 하강법 실습 */
export const DESCENT = {
  RATE: { MIN: 0.01, MAX: 1.5, STEP: 0.01, START: 0.1 },
  MANY_STEPS: 50,
  /** 평균 오차가 이보다 크면 발산으로 본다 (100만원 단위) */
  DIVERGED: 10,
} as const;

/** 시즌 가격을 배우는 작은 신경망 */
export const SEASON_NET = {
  NODES: { MIN: 1, MAX: 32, START: 2 },
  /** 날짜를 0 근처의 작은 수로 바꾼다 */
  DAY_CENTER: 33,
  DAY_SCALE: 25,
  /** 노드를 늘릴수록 고르게 나아지는 시작값을 골랐다. 운이 나쁜 시작값은 화면에서 바꿔 볼 수 있다 */
  FIRST_SEED: 9,
  STEPS_PER_RUN: 3000,
  STEPS_PER_FRAME: 30,
  /** 이 간격으로 한 점씩 시험용으로 숨긴다 */
  HIDE_EVERY: 3,
} as const;

/** Adam 최적화 설정 */
export const ADAM = { RATE: 0.01, BETA1: 0.9, BETA2: 0.999, EPSILON: 1e-8 } as const;
