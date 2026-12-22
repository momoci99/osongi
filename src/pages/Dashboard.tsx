import { Box, Container, Grid, Skeleton } from "@mui/material";
import { useSettingsStore } from "../stores/useSettingsStore";
import useDashboardManifests from "../hooks/useDashboardManifests";
import usePriceContext from "../hooks/usePriceContext";
import usePageMeta from "../hooks/usePageMeta";
import { PAGE_META } from "../const/Seo";
import isInSeason from "../utils/isInSeason";
import { resolveDashboardScope, tradedUnionsOf } from "../utils/dashboardScope";
import { TEST_IDS } from "../test-ids";
import RegionOnboarding from "../components/RegionOnboarding";
import DashboardHeader from "../components/Dashboard/DashboardHeader";
import TodayPrice from "../components/Dashboard/TodayPrice";
import DashboardCharts from "../components/Dashboard/DashboardCharts";
import SeasonOffDashboard from "../components/Dashboard/SeasonOffDashboard";

const Dashboard = () => {
  usePageMeta(PAGE_META.dashboard);

  const myRegion = useSettingsStore((s) => s.myRegion);
  const myUnion = useSettingsStore((s) => s.myUnion);
  const { data, isRefreshing, handleRefresh } = useDashboardManifests();
  const priceContext = usePriceContext(data?.dailyData.latestDate);

  if (!data) {
    return (
      <Container maxWidth="lg" sx={{ pt: 3 }}>
        <Skeleton variant="text" width={200} height={40} />
        <Grid container spacing={2} sx={{ mt: 1 }}>
          {[1, 2, 3].map((i) => (
            <Grid key={i} size={{ xs: 12, sm: 4 }}>
              <Skeleton variant="rounded" height={120} />
            </Grid>
          ))}
        </Grid>
      </Container>
    );
  }

  const { dailyData, weeklyData } = data;
  const { latestDaily, latestDate } = dailyData;
  const inSeason = isInSeason(latestDate);

  if (!inSeason) {
    return (
      <Container
        maxWidth="lg"
        data-testid={TEST_IDS.APP_CONTENT}
        sx={{ pt: 2, pb: 4 }}
      >
        <RegionOnboarding />
        <DashboardHeader
          latestDate={latestDate}
          isRefreshing={isRefreshing}
          onRefresh={handleRefresh}
          inSeason={false}
        />
        <SeasonOffDashboard myRegion={myRegion} />
      </Container>
    );
  }

  const scope = resolveDashboardScope({
    latestDaily,
    latestDate,
    weekly: weeklyData,
    myRegion,
    myUnion,
  });

  return (
    <Container
      maxWidth="lg"
      data-testid={TEST_IDS.APP_CONTENT}
      sx={{ pt: 2, pb: 4 }}
    >
      <RegionOnboarding />
      <Box sx={{ mb: 3 }}>
        <DashboardHeader
          latestDate={latestDate}
          isRefreshing={isRefreshing}
          onRefresh={handleRefresh}
          inSeason={true}
          tradedUnions={tradedUnionsOf(latestDaily)}
        />
        <TodayPrice scope={scope} latestDate={latestDate} context={priceContext} />
      </Box>

      <DashboardCharts scopeLabel={scope.label} weeklyData={scope.weekly} />
    </Container>
  );
};

export default Dashboard;
