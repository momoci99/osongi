import { Box, Grid, Typography, useTheme } from "@mui/material";
import DashboardCard from "../DashboardCard";
import type {
  SeasonSummary,
  RegionSeasonSummary,
} from "../../../types/seasonOff";
import formatWon from "../../../utils/formatWon";
import { KILOGRAMS_PER_TON, WON_PER_EOK } from "../../../const/Units";

type SeasonSummaryCardsProps = {
  summary: SeasonSummary;
  regionSeason: RegionSeasonSummary | null;
  myRegion?: string | null;
};

/** 직전 시즌 요약 카드 4장 */
const SeasonSummaryCards = ({
  summary,
  regionSeason,
  myRegion,
}: SeasonSummaryCardsProps) => {
  const theme = useTheme();

  return (
    <Box sx={{ mb: 3 }}>
      <Typography
        variant="h6"
        sx={{ fontWeight: 700, fontSize: "1rem", mb: 1.5 }}
      >
        {myRegion ? `${myRegion} ` : ""}
        {summary.year}년 시즌 요약
      </Typography>
      <Grid container spacing={2}>
        <Grid size={{ xs: 6, sm: 3 }}>
          <DashboardCard>
            <Typography
              variant="caption"
              sx={{ color: theme.palette.text.secondary }}
            >
              총 거래량
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {(
                (regionSeason?.totalQuantityKg ?? summary.totalQuantityKg) /
                KILOGRAMS_PER_TON
              ).toFixed(1)}
              <Typography
                component="span"
                variant="caption"
                sx={{ ml: 0.5, color: theme.palette.text.secondary }}
              >
                톤
              </Typography>
            </Typography>
          </DashboardCard>
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <DashboardCard>
            <Typography
              variant="caption"
              sx={{ color: theme.palette.text.secondary }}
            >
              총 거래금액
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {(
                (regionSeason?.totalAmountWon ?? summary.totalAmountWon) /
                WON_PER_EOK
              ).toFixed(1)}
              <Typography
                component="span"
                variant="caption"
                sx={{ ml: 0.5, color: theme.palette.text.secondary }}
              >
                억원
              </Typography>
            </Typography>
          </DashboardCard>
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <DashboardCard>
            <Typography
              variant="caption"
              sx={{ color: theme.palette.text.secondary }}
            >
              최고가
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {summary.highestPrice
                ? formatWon(summary.highestPrice.price)
                : "—"}
              <Typography
                component="span"
                variant="caption"
                sx={{ ml: 0.5, color: theme.palette.text.secondary }}
              >
                원/kg
              </Typography>
            </Typography>
          </DashboardCard>
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <DashboardCard>
            <Typography
              variant="caption"
              sx={{ color: theme.palette.text.secondary }}
            >
              최저가
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {summary.lowestPrice
                ? formatWon(summary.lowestPrice.price)
                : "—"}
              <Typography
                component="span"
                variant="caption"
                sx={{ ml: 0.5, color: theme.palette.text.secondary }}
              >
                원/kg
              </Typography>
            </Typography>
          </DashboardCard>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SeasonSummaryCards;
