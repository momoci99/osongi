import { useState } from "react";
import { Box, Typography } from "@mui/material";
import SegmentedToggle from "../../common/SegmentedToggle";
import YearColumnsChart from "../../common/YearColumnsChart";
import {
  SEASON_METRIC_OPTIONS,
  describeRank,
  formatMetric,
  toSeasonStats,
  type SeasonMetric,
} from "../../../utils/seasonReview";
import type { YearStat } from "../../../types/region";
import type { FireEvent } from "../../../utils/wildfire/unionFires";
import FireEventList from "./FireEventList";

type ScopeYearlyChartProps = {
  yearly: YearStat[];
  /** 아직 끝나지 않은 시즌 연도 */
  ongoingYear?: number;
  scopeName: string;
  /** 이 범위 조합들의 대형 산불 */
  fires?: FireEvent[];
};

/** 연도별 거래량과 평균 단가. 누른 해의 값이 제목 아래에 나타난다 */
const ScopeYearlyChart = ({ yearly, ongoingYear, scopeName, fires }: ScopeYearlyChartProps) => {
  const [metric, setMetric] = useState<SeasonMetric>("quantity");
  const [pickedYear, setPickedYear] = useState<number | null>(null);
  const stats = toSeasonStats(yearly);
  const selected = stats.find(({ year }) => year === pickedYear) ?? stats.at(-1);
  if (!selected) return null;

  const title = metric === "quantity" ? "연도별 거래량" : "연도별 1kg 평균 단가";
  /** 끝나지 않은 시즌은 순위를 매기면 오해를 부른다 */
  const description =
    selected.year === ongoingYear
      ? "아직 진행 중인 시즌입니다."
      : describeRank(stats, selected.year, metric);
  /** 그래프 범위 밖(기록 이전) 산불은 목록에서도 뺀다 */
  const visibleFires = fires?.filter(
    ({ seasonYear }) => seasonYear >= stats[0].year && seasonYear <= stats[stats.length - 1].year,
  );

  return (
    <Box component="section" sx={{ wordBreak: "keep-all" }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 2 }}>
        <Typography component="h2" sx={{ fontSize: "1.125rem", fontWeight: 700 }}>
          {title}
        </Typography>
        <SegmentedToggle label="그래프 값 선택" value={metric} options={SEASON_METRIC_OPTIONS} onChange={setMetric} />
      </Box>
      <Typography sx={{ mt: 1, mb: { xs: 2, md: 3 } }}>
        <Box component="span" sx={{ fontWeight: 700 }}>
          {selected.year}년 {formatMetric(selected, metric)}.
        </Box>{" "}
        {description}
      </Typography>
      <YearColumnsChart
        label={`${scopeName} ${title} 막대 그래프. 좌우 방향키로 연도를 바꿀 수 있습니다.`}
        stats={stats}
        metric={metric}
        selectedYear={selected.year}
        onSelect={setPickedYear}
        ongoingYear={ongoingYear}
        fires={visibleFires}
      />
      {visibleFires?.length ? <FireEventList events={visibleFires} /> : null}
    </Box>
  );
};

export default ScopeYearlyChart;
