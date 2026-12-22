import { Box, Typography, useTheme } from "@mui/material";
import DashboardCard from "../DashboardCard";
import type { YearlyChartEntry } from "../../../hooks/useSeasonOffData";
import { PAST_SEASON_BAR_OPACITY } from "../../../const/Numbers";
import { KILOGRAMS_PER_TON } from "../../../const/Units";

type YearlyTrendBarsProps = {
  yearlyEntries: YearlyChartEntry[];
  yearlyLabel: string;
};

/** 연간 거래량 추이 수평 바 차트 */
const YearlyTrendBars = ({
  yearlyEntries,
  yearlyLabel,
}: YearlyTrendBarsProps) => {
  const theme = useTheme();
  const latestYear = Math.max(...yearlyEntries.map((e) => e.year));
  const maxQty = Math.max(...yearlyEntries.map((e) => e.totalQuantityKg));

  return (
    <Box sx={{ mb: 3 }}>
      <Typography
        variant="h6"
        sx={{ fontWeight: 700, fontSize: "1rem", mb: 1.5 }}
      >
        {yearlyLabel} ({yearlyEntries[0]?.year}~
        {yearlyEntries[yearlyEntries.length - 1]?.year})
      </Typography>
      <DashboardCard>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {yearlyEntries.map((entry) => {
            const widthPercent =
              maxQty > 0 ? (entry.totalQuantityKg / maxQty) * 100 : 0;
            const isLatest = entry.year === latestYear;
            return (
              <Box
                key={entry.year}
                sx={{ display: "flex", alignItems: "center", gap: 1 }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    width: 36,
                    flexShrink: 0,
                    color: isLatest
                      ? theme.palette.text.primary
                      : theme.palette.text.secondary,
                    fontWeight: isLatest ? 700 : 400,
                    textAlign: "right",
                  }}
                >
                  {entry.year}
                </Typography>
                <Box
                  sx={{
                    height: 20,
                    width: `${widthPercent}%`,
                    minWidth: 2,
                    bgcolor: theme.palette.primary.main,
                    borderRadius: "0 4px 4px 0",
                    /** 최신 시즌만 또렷하게 — 나머지는 비교 배경 */
                    opacity: isLatest ? 1 : PAST_SEASON_BAR_OPACITY,
                    transition: "width 0.6s ease",
                  }}
                />
                <Typography
                  variant="caption"
                  sx={{ flexShrink: 0, fontWeight: isLatest ? 700 : 500 }}
                >
                  {(entry.totalQuantityKg / KILOGRAMS_PER_TON).toFixed(0)}톤
                </Typography>
              </Box>
            );
          })}
        </Box>
      </DashboardCard>
    </Box>
  );
};

export default YearlyTrendBars;
