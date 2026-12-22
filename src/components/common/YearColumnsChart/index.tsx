import { Box, useMediaQuery, useTheme } from "@mui/material";
import { YEAR_COLUMNS_CHART } from "../../../const/DashboardLayout";
import type { SeasonMetric, SeasonStat } from "../../../utils/seasonReview";
import type { FireEvent } from "../../../utils/wildfire/unionFires";
import useDrawYearColumns from "./useDrawYearColumns";

type YearColumnsChartProps = {
  /** 화면낭독기에 읽어 줄 그래프 이름 */
  label: string;
  stats: SeasonStat[];
  metric: SeasonMetric;
  selectedYear: number;
  onSelect: (year: number) => void;
  /** 아직 끝나지 않은 시즌. 테두리만 그려 다 채워지지 않았음을 알린다 */
  ongoingYear?: number;
  /** 막대 사이에 세로선으로 표시할 대형 산불 */
  fires?: FireEvent[];
};

/** 기본값 배열을 모듈에 두어 매 렌더 새 배열이 차트를 다시 그리게 하지 않는다 */
const NO_FIRES: FireEvent[] = [];

/** 시즌별 막대 그래프. 누른 해의 결산이 위에 나타난다 */
const YearColumnsChart = ({ label, fires = NO_FIRES, ...chart }: YearColumnsChartProps) => {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const height = YEAR_COLUMNS_CHART.HEIGHT[isDesktop ? "DESKTOP" : "MOBILE"];
  const { containerRef, svgRef } = useDrawYearColumns({ ...chart, fires, height, theme });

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
          overflow: "visible",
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
