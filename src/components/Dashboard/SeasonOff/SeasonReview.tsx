import { useState } from "react";
import { Box, Typography } from "@mui/material";
import {
  SEASON_METRIC_OPTIONS,
  describeRank,
  formatMetric,
  type SeasonMetric,
  type SeasonStat,
} from "../../../utils/seasonReview";
import SegmentedToggle from "../../common/SegmentedToggle";
import YearColumnsChart from "../../common/YearColumnsChart";

type SeasonReviewProps = {
  scopeLabel: string;
  stats: SeasonStat[];
  selected: SeasonStat;
  onSelectYear: (year: number) => void;
};

const METRIC_LABEL: Record<SeasonMetric, string> = {
  quantity: "거래량",
  price: "1kg 평균 단가",
};

/** 고른 시즌의 결론과 시즌별 막대 그래프 */
const SeasonReview = ({ scopeLabel, stats, selected, onSelectYear }: SeasonReviewProps) => {
  const [metric, setMetric] = useState<SeasonMetric>("quantity");
  const title = `${selected.year}년 ${scopeLabel} ${METRIC_LABEL[metric]}`;

  return (
    <Box component="section" sx={{ wordBreak: "keep-all" }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 2 }}>
        <Box>
          <Typography component="h2" sx={{ fontWeight: 600, color: "text.secondary" }}>
            {title}
          </Typography>
          <Typography
            component="p"
            sx={{
              fontSize: { xs: "2.5rem", md: "3.5rem" },
              fontWeight: 700,
              lineHeight: 1.15,
              letterSpacing: "-0.035em",
            }}
          >
            {formatMetric(selected, metric)}
          </Typography>
        </Box>
        <SegmentedToggle
          label="그래프 값 선택"
          value={metric}
          options={SEASON_METRIC_OPTIONS}
          onChange={setMetric}
        />
      </Box>
      <Typography sx={{ mt: 0.75, mb: { xs: 2, md: 3 } }}>
        {describeRank(stats, selected.year, metric) ?? "비교할 다른 시즌 기록이 없습니다."}
      </Typography>
      <YearColumnsChart
        label={`${scopeLabel} 시즌별 ${METRIC_LABEL[metric]} 막대 그래프. 좌우 방향키로 시즌을 바꿀 수 있습니다.`}
        stats={stats}
        metric={metric}
        selectedYear={selected.year}
        onSelect={onSelectYear}
      />
    </Box>
  );
};

export default SeasonReview;
