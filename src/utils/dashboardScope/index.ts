import { AVAILABLE_REGIONS, REGION_UNION_MAP } from "../../const/Common";
import { PRICE_CONTEXT } from "../../const/PriceContext";
import type { WeeklyManifest } from "../../types/data";
import { sortGradeKeys } from "../chartUtils";
import dayOverDay from "./dayOverDay";
import { nationalKpis, regionKpis, unionKpis } from "./kpis";
import type { DashboardScope, LatestDaily, RegionType, UnionGrades } from "./types";

export type { DashboardScope, ScopeKpi, UnionGrades } from "./types";

/** 범위마다 다른 매니페스트 행 순서를 등급 순서로 맞춘다 */
const byGradeOrder = <Row extends { gradeKey: string }>(rows: Row[]): Row[] => {
  const order = sortGradeKeys(rows.map((row) => row.gradeKey));
  return [...rows].sort(
    (left, right) =>
      order.indexOf(left.gradeKey) - order.indexOf(right.gradeKey),
  );
};

/** 최신 공판일에 거래된 조합의 등급 시세. 지역을 주면 그 지역만 고른다 */
const peersIn = (latestDaily: LatestDaily, region: RegionType | null): UnionGrades[] =>
  (region ? [region] : AVAILABLE_REGIONS).flatMap((name) =>
    REGION_UNION_MAP[name].flatMap((union) => {
      const rows = latestDaily.unionGradeBreakdown?.[union];
      return rows ? [{ union, region: name, rows }] : [];
    }),
  );

type ResolveScopeParams = {
  latestDaily: LatestDaily;
  latestDate: string;
  weekly: WeeklyManifest;
  myRegion: RegionType | null;
  myUnion: string | null;
};

/**
 * 대시보드가 보여줄 범위를 고르고 표·카드·차트 데이터를 그 범위로 맞춘다.
 * - 지역 미선택 → 전국
 * - 내 지역 조합 선택 → 그 조합 (다른 지역 조합이 남아 있으면 무시하고 지역)
 * - 그 밖 → 지역
 * 전일 대비는 범위마다 7일 추이에서 다시 계산해 전국 수치가 섞이지 않게 한다.
 */
export const resolveDashboardScope = ({
  latestDaily,
  latestDate,
  weekly,
  myRegion,
  myUnion,
}: ResolveScopeParams): DashboardScope => {
  if (!myRegion) {
    return {
      kind: "national",
      label: "전국",
      contextKey: PRICE_CONTEXT.NATIONAL_KEY,
      gradeRows: byGradeOrder(latestDaily.gradeBreakdown),
      weekly: weekly.weeklyData,
      dayComparison: latestDaily.previousDayComparison,
      kpis: nationalKpis(latestDaily),
      peers: peersIn(latestDaily, null),
    };
  }

  if (myUnion && REGION_UNION_MAP[myRegion].includes(myUnion)) {
    const rows = byGradeOrder(
      latestDaily.unionGradeBreakdown?.[myUnion] ?? [],
    );
    const unionWeekly = weekly.unionWeeklyData?.[myUnion] ?? [];
    return {
      kind: "union",
      label: `${myUnion} 조합`,
      contextKey: myUnion,
      gradeRows: rows,
      weekly: unionWeekly,
      dayComparison: dayOverDay(unionWeekly, latestDate),
      kpis: unionKpis(latestDaily, myRegion, myUnion, rows),
      peers: peersIn(latestDaily, myRegion),
    };
  }

  const rows = byGradeOrder(
    latestDaily.regionGradeBreakdown?.[myRegion] ?? [],
  );
  const regionWeekly = weekly.regionWeeklyData?.[myRegion] ?? [];
  return {
    kind: "region",
    label: myRegion,
    contextKey: myRegion,
    gradeRows: rows,
    weekly: regionWeekly,
    dayComparison: dayOverDay(regionWeekly, latestDate),
    kpis: regionKpis(latestDaily, myRegion, rows),
    peers: peersIn(latestDaily, myRegion),
  };
};

/** 최신 공판일에 거래가 있었던 조합 이름 */
export const tradedUnionsOf = (latestDaily: LatestDaily): string[] =>
  Object.keys(latestDaily.unionGradeBreakdown ?? {});
