import { Box, Typography } from "@mui/material";
import { DASHBOARD_CHART_EMPTY } from "../../const/Common";
import DashboardCard from "./DashboardCard";
import DashboardChartWeeklyToggle from "./DashboardChartWeeklyToggle";
import type { WeeklyPriceDatum } from "../../types/data";

type DashboardChartsProps = {
  /** 제목 앞에 붙는 범위 이름 (예: "전국", "경북", "봉화 조합") */
  scopeLabel: string;
  weeklyData: WeeklyPriceDatum[];
};

/** 최근 7일의 날짜별 값을 자세히 보는 차트 */
const DashboardCharts = ({ scopeLabel, weeklyData }: DashboardChartsProps) => (
  <DashboardCard>
    <Typography component="h2" variant="subtitle1">
      {scopeLabel} 7일간 등급별 가격·수량 변동
    </Typography>
    {weeklyData.length > 0 ? (
      <DashboardChartWeeklyToggle data={weeklyData} />
    ) : (
      <Box
        sx={{
          minHeight: DASHBOARD_CHART_EMPTY.MIN_HEIGHT,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          {scopeLabel}의 최근 7일 거래가 없습니다.
        </Typography>
      </Box>
    )}
  </DashboardCard>
);

export default DashboardCharts;
