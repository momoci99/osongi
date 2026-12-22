import { Box, useMediaQuery, useTheme } from "@mui/material";
import { PRICE_HISTORY_CHART } from "../../../../const/DashboardLayout";
import type { NormalRange, PricePoint } from "../../../../types/priceContext";
import useDrawPriceHistory from "./useDrawPriceHistory";

type PriceHistoryChartProps = {
  /** 화면낭독기에 읽어 줄 그래프 이름 */
  label: string;
  series: PricePoint[];
  normal: NormalRange | null;
  changePercent: number | null;
  seasonStart: string;
  latestDate: string;
};

/** 고른 등급의 이번 시즌 단가 그래프 */
const PriceHistoryChart = ({ label, ...chart }: PriceHistoryChartProps) => {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const height = PRICE_HISTORY_CHART.HEIGHT[isDesktop ? "DESKTOP" : "MOBILE"];
  const { containerRef, svgRef } = useDrawPriceHistory({ ...chart, height, theme });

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
          touchAction: "pan-y",
          borderRadius: 1,
          "&:focus-visible": { outline: "2px solid", outlineColor: "text.primary" },
        }}
      />
    </Box>
  );
};

export default PriceHistoryChart;
