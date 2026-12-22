/** 대시보드 두 단 배치. 왼쪽은 고르는 목록, 오른쪽은 고른 것의 상세 */
export const DASHBOARD_LAYOUT = {
  COLUMNS: "minmax(0, 5fr) minmax(0, 8fr)",
  /** 손가락으로 누르는 요소의 최소 높이 (px) */
  TOUCH_HEIGHT: 44,
  /** 회색 홈 선택 버튼의 칸 높이 (px) */
  TOGGLE_HEIGHT: 38,
  DENSE_TOGGLE_HEIGHT: 30,
} as const;

/** 조합별 가격 비교 */
export const UNION_PRICE_LIST = {
  /** 이보다 많으면 접는다 */
  FOLD_OVER: 10,
  /** 접었을 때 보이는 조합 수. 내 조합은 순위와 상관없이 함께 보인다 */
  FOLDED_COUNT: 8,
  /** 이름·막대·단가 열. 줄마다 막대 시작점과 평균선이 맞도록 폭을 고정한다 */
  COLUMNS: "4.75rem minmax(0, 1fr) 7.25rem",
  BAR_HEIGHT: 10,
  BAR_RADIUS: "4px",
  /** 거래량이 적어 참고용인 막대의 투명도 */
  LOW_VOLUME_OPACITY: 0.45,
  MY_LOW_VOLUME_OPACITY: 0.7,
} as const;

/** 시즌 단가 그래프 */
export const PRICE_HISTORY_CHART = {
  HEIGHT: { MOBILE: 184, DESKTOP: 320 },
  /** 오른쪽 여백에는 예년 범위 막대가 들어간다 */
  MARGIN: { top: 28, right: 72, bottom: 28, left: 44 },
  Y_TICKS: 4,
  X_TICKS: { MOBILE: 4, DESKTOP: 6 },
  /** 이 폭부터 데스크톱 눈금 수를 쓴다 (px) */
  WIDE_FROM: 520,
  LINE_WIDTH: 2,
  TODAY_RADIUS: 5,
  FOCUS_RADIUS: 4,
  /** 예년 범위 막대의 위치와 폭 (그래프 오른쪽 끝 기준 px) */
  NORMAL_OFFSET: 24,
  NORMAL_WIDTH: 10,
  NORMAL_LABEL_GAP: 7,
  /** 최고·최저 글자가 겹치지 않는 최소 간격 (px) */
  NORMAL_LABEL_MIN_GAP: 16,
  /** 읽는 날짜의 글자가 넘치지 않게 정렬을 바꾸는 가장자리 폭 (px) */
  READOUT_EDGE: 90,
} as const;

/** 연도별 막대 그래프 */
export const YEAR_COLUMNS_CHART = {
  HEIGHT: { MOBILE: 220, DESKTOP: 320 },
  MARGIN: { top: 28, right: 0, bottom: 28, left: 0 },
  BAND_PADDING: 0.28,
  BAR_RADIUS: 3,
  LABEL_GAP: 8,
  /** 진행 중인 시즌은 옅은 채움과 점선 테두리로 그린다 */
  ONGOING_OPACITY: 0.3,
  ONGOING_DASH: "3 2",
} as const;

/** 대형 산불 표식. 불난 뒤 첫 시즌 막대의 왼쪽 경계에 세로선과 머리 점을 그린다 */
export const FIRE_MARKER = {
  /** 머리 점이 들어갈 위쪽 여백 추가분 (px) */
  TOP_SPACE: 18,
  /** 머리 점 반지름 — 피해 규모를 로그 눈금으로 (100ha → 최소, 10배마다 한 단계) */
  RADIUS_MIN: 3,
  RADIUS_MAX: 7,
  RADIUS_PER_DECADE: 1.4,
  LINE_WIDTH: 1.5,
  DASH: "3,3",
} as const;

/** 축 글자 크기. rem 이라 큰글씨 모드에서 함께 커진다 */
export const CHART_LABEL_SIZE = "0.75rem";
/** 축 글자를 축에서 띄우는 거리 (px) */
export const CHART_LABEL_OFFSET = 20;
