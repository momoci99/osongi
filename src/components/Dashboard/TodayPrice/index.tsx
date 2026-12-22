import { Box, Typography } from "@mui/material";
import { PRICE_CONTEXT } from "../../../const/PriceContext";
import type { PriceContextManifest } from "../../../types/priceContext";
import type { DashboardScope } from "../../../utils/dashboardScope";
import { buildGradeInsights, shortDate } from "../../../utils/priceContext/priceInsight";
import DashboardCard from "../DashboardCard";
import GradePriceRow from "./GradePriceRow";
import TodayHeadline from "./TodayHeadline";

type TodayPriceProps = {
  scope: DashboardScope;
  latestDate: string;
  /** 받는 중이거나 실패하면 null — 시세는 그대로 보이고 비교 그림만 빠진다 */
  context: PriceContextManifest | null;
};

/** 오늘 시세가 얼마인지, 그 값이 시즌·예년에 비해 어느 정도인지 답하는 첫 화면 */
const TodayPrice = ({ scope, latestDate, context }: TodayPriceProps) => {
  const insights = buildGradeInsights({
    rows: scope.gradeRows,
    latestDate,
    context: context?.scopes[scope.contextKey] ?? null,
    dayComparison: scope.dayComparison,
  });
  const title = `${scope.label} 등급별 시세`;

  if (insights.length === 0) {
    return (
      <DashboardCard>
        <Typography component="h2" variant="h6">{title}</Typography>
        <Typography variant="body2" sx={{ py: 3, color: "text.secondary" }}>
          {scope.label}의 최신 공판일 거래가 없습니다.
        </Typography>
      </DashboardCard>
    );
  }

  return (
    <DashboardCard>
      <TodayHeadline insight={insights[0]} kpis={scope.kpis} />
      <Typography component="h2" variant="h6" sx={{ mt: 4, mb: 1.5, fontSize: "1rem", fontWeight: 700 }}>
        {title}
      </Typography>
      <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
        {insights.map((insight) => (
          <GradePriceRow
            key={insight.gradeKey}
            insight={insight}
            dateRange={[context?.seasonStart ?? latestDate, latestDate]}
          />
        ))}
      </Box>
      {context && (
        <Typography variant="caption" sx={{ display: "block", mt: 1, color: "text.secondary", wordBreak: "keep-all" }}>
          시즌 추이는 {shortDate(context.seasonStart)}~{shortDate(latestDate)}입니다. 예년은{" "}
          {context.firstYear}년부터 지난 시즌까지 같은 시기(앞뒤 {PRICE_CONTEXT.WINDOW_DAYS}일) 평균 단가의 최저~최고이고, 세로
          눈금은 중앙값, 점은 오늘입니다.
        </Typography>
      )}
    </DashboardCard>
  );
};

export default TodayPrice;
