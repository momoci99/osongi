import type { AVAILABLE_REGIONS } from "../../const/Common";
import type { DailyDataType } from "../../types/DailyData";
import type { WeeklyPriceDatum } from "../../types/data";

export type RegionType = (typeof AVAILABLE_REGIONS)[number];

export type LatestDaily = DailyDataType["latestDaily"];

export type GradeRow = LatestDaily["gradeBreakdown"][number];

export type DayComparison = LatestDaily["previousDayComparison"];

/** 대시보드 KPI 카드 하나. 날짜 캡션은 카드 줄에서 붙인다 */
export type ScopeKpi = {
  title: string;
  content: string;
  suffix?: string;
};

/** 같은 범위 안에서 견줄 조합 하나의 등급 시세 */
export type UnionGrades = {
  union: string;
  region: RegionType;
  rows: GradeRow[];
};

/** 대시보드가 보여줄 범위: 전국, 지역, 조합 */
export type DashboardScope = {
  kind: "national" | "region" | "union";
  /** 제목에 붙이는 범위 이름 (예: "전국", "경북", "봉화 조합") */
  label: string;
  /** 가격 맥락 매니페스트에서 이 범위를 찾는 키 */
  contextKey: string;
  gradeRows: GradeRow[];
  weekly: WeeklyPriceDatum[];
  dayComparison: DayComparison;
  kpis: ScopeKpi[];
  /** 견줄 조합들. 전국이면 모든 지역, 지역이나 조합이면 그 지역에서 거래된 조합 */
  peers: UnionGrades[];
};
