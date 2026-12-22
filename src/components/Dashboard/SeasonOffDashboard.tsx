import {
  Box,
  Card,
  CardContent,
  Grid,
  Skeleton,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import useSeasonOffData from "../../hooks/useSeasonOffData";
import { FIRST_AUCTION_RANGE_LABEL } from "../../const/Numbers";
import { daysUntilNextSeason } from "../../utils/isInSeason";
import SeasonSummaryCards from "./SeasonOff/SeasonSummaryCards";
import YearlyTrendBars from "./SeasonOff/YearlyTrendBars";
import MonthlyPatternList from "./SeasonOff/MonthlyPatternList";
import RegionRankingList from "./SeasonOff/RegionRankingList";

type SeasonOffDashboardProps = {
  myRegion?: string | null;
};

type CountdownCardProps = {
  daysLeft: number;
};

const CountdownCard = ({ daysLeft }: CountdownCardProps) => {
  if (daysLeft <= 0) return null;

  return (
    <Card
      variant="outlined"
      sx={(theme) => ({
        mb: 3,
        borderRadius: "0.75rem",
        borderColor: alpha(theme.palette.primary.main, 0.4),
        backgroundColor: alpha(theme.palette.primary.main, 0.1),
      })}
    >
      <CardContent
        sx={{
          p: 2.5,
          "&:last-child": { pb: 2.5 },
          display: "flex",
          flexWrap: "wrap",
          alignItems: "baseline",
          columnGap: 2,
          rowGap: 0.5,
          wordBreak: "keep-all",
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          다음 송이 시즌
        </Typography>
        <Typography
          variant="h4"
          sx={{ fontWeight: 700, lineHeight: 1.1, color: "primary.main" }}
        >
          D-{daysLeft}
        </Typography>
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          9월 1일 기준입니다. 2013년 이후 첫 공판은 {FIRST_AUCTION_RANGE_LABEL}{" "}
          사이에 열렸습니다.
        </Typography>
      </CardContent>
    </Card>
  );
};

const SeasonOffDashboard = ({ myRegion }: SeasonOffDashboardProps) => {
  const data = useSeasonOffData(myRegion);
  const daysLeft = daysUntilNextSeason(new Date());

  if (!data) {
    return (
      <Box>
        <Skeleton variant="text" width={180} height={32} sx={{ mb: 1.5 }} />
        <Grid container spacing={2}>
          {[1, 2, 3, 4].map((i) => (
            <Grid key={i} size={{ xs: 6, sm: 3 }}>
              <Skeleton
                variant="rounded"
                height={100}
                sx={{ borderRadius: "0.75rem" }}
              />
            </Grid>
          ))}
        </Grid>
        <Skeleton
          variant="rounded"
          height={200}
          sx={{ mt: 3, borderRadius: "0.75rem" }}
        />
      </Box>
    );
  }

  const { seasonData, yearlyEntries } = data;
  const summary = seasonData.latestSeasonSummary;
  const patterns = seasonData.monthlyPatterns;
  const rankings = seasonData.regionRanking;

  const regionSeason = myRegion
    ? seasonData.regionSeasonSummaries?.[myRegion]
    : null;

  const yearlyLabel = myRegion
    ? `${myRegion} 연간 거래량 추이`
    : "연간 거래량 추이";

  return (
    <Box>
      <CountdownCard daysLeft={daysLeft} />

      {summary && (
        <SeasonSummaryCards
          summary={summary}
          regionSeason={regionSeason ?? null}
          myRegion={myRegion}
        />
      )}

      <YearlyTrendBars
        yearlyEntries={yearlyEntries}
        yearlyLabel={yearlyLabel}
      />

      <Grid container spacing={2}>
        {patterns.length > 0 && (
          <Grid size={{ xs: 12, md: 6 }}>
            <MonthlyPatternList patterns={patterns} />
          </Grid>
        )}
        {rankings.length > 0 && (
          <Grid size={{ xs: 12, md: 6 }}>
            <RegionRankingList rankings={rankings} myRegion={myRegion} />
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default SeasonOffDashboard;
