import { Box, useMediaQuery, useTheme } from "@mui/material";
import { YEAR_COLUMNS_CHART } from "../../../../const/DashboardLayout";
import type { SeasonMetric, SeasonStat } from "../../../../utils/seasonReview";
import useDrawYearColumns from "./useDrawYearColumns";

type YearColumnsChartProps = {
  /** 화면낭독기에 읽어 줄 그래프 이름 */
  label: string;
  stats: SeasonStat[];
  metric: SeasonMetric;
  selectedYear: number;
  onSelect: (year: number) => void;
};

/** 시즌별 막대 그래프. 누른 해의 결산이 위에 나타난다 */
const YearColumnsChart = ({ label, ...chart }: YearColumnsChartProps) => {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const height = YEAR_COLUMNS_CHART.HEIGHT[isDesktop ? "DESKTOP" : "MOBILE"];
  const { containerRef, svgRef } = useDrawYearColumns({ ...chart, height, theme });

  return (
    <Box ref={containerRef} sx={{ width: "100%", height }}>
      <Box
        component="svg"
        ref={svgRef}
        role="img"
        aria-label={label}
        tabIndex={0}
        width="100%"
        height={height}
        sx={{
          display: "block",
          borderRadius: 1,
          "& .column": { transition: "opacity 0.15s" },
          "& g:hover > .column": { opacity: 0.75 },
          "&:focus-visible": { outline: "2px solid", outlineColor: "text.primary" },
        }}
      />
    </Box>
  );
};

export default YearColumnsChart;
