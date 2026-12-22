import type { ReactNode } from "react";
import { Box, Skeleton } from "@mui/material";
import { useSettingsStore } from "../stores/useSettingsStore";
import useDashboardManifests from "../hooks/useDashboardManifests";
import usePriceContext from "../hooks/usePriceContext";
import usePageMeta from "../hooks/usePageMeta";
import { PAGE_META } from "../const/Seo";
import isInSeason, { daysUntilNextSeason } from "../utils/isInSeason";
import { resolveDashboardScope, tradedUnionsOf } from "../utils/dashboardScope";
import koreanDate from "../utils/koreanDate";
import PageFrame from "../components/common/PageFrame";
import ScopeTabs from "../components/Dashboard/ScopeTabs";
import UnionSelector from "../components/Dashboard/UnionSelector";
import TodayPrice from "../components/Dashboard/TodayPrice";
import SeasonOffDashboard from "../components/Dashboard/SeasonOffDashboard";

/** 화면에는 숨기고 화면낭독기와 검색엔진에만 전하는 제목 */
const visuallyHidden = {
  position: "absolute",
  width: "1px",
  height: "1px",
  overflow: "hidden",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
} as const;

type DashboardFrameProps = { children: ReactNode; ready?: boolean };

const DashboardFrame = ({ children, ready }: DashboardFrameProps) => (
  <PageFrame ready={ready}>
    <Box component="h1" sx={visuallyHidden}>
      송이버섯 공판 시세
    </Box>
    {children}
  </PageFrame>
);

const seasonOffNote = (daysLeft: number): string =>
  daysLeft > 0 ? `다음 시즌(9월 1일)까지 ${daysLeft}일` : "새 시즌 첫 공판을 기다리고 있습니다";

const Dashboard = () => {
  usePageMeta(PAGE_META.dashboard);

  const myRegion = useSettingsStore((s) => s.myRegion);
  const myUnion = useSettingsStore((s) => s.myUnion);
  const { data } = useDashboardManifests();
  const priceContext = usePriceContext(data?.dailyData.latestDate);

  if (!data) {
    return (
      <DashboardFrame>
        <Skeleton variant="text" width={220} height={44} />
        <Skeleton variant="rounded" height={480} sx={{ mt: 3, borderRadius: "12px" }} />
      </DashboardFrame>
    );
  }

  const { latestDaily, latestDate } = data.dailyData;

  if (!isInSeason(latestDate)) {
    return (
      <DashboardFrame ready>
        <Box sx={{ mb: { xs: 3, md: 5 } }}>
          <ScopeTabs note={seasonOffNote(daysUntilNextSeason(new Date()))} />
        </Box>
        <SeasonOffDashboard myRegion={myRegion} lastTradeDate={latestDate} />
      </DashboardFrame>
    );
  }

  const scope = resolveDashboardScope({
    latestDaily,
    latestDate,
    weekly: data.weeklyData,
    myRegion,
    myUnion,
  });

  return (
    <DashboardFrame ready>
      <Box sx={{ mb: { xs: 1.5, md: 5 } }}>
        <ScopeTabs note={`${koreanDate(latestDate)} 공판`}>
          <UnionSelector tradedUnions={tradedUnionsOf(latestDaily)} />
        </ScopeTabs>
      </Box>
      <TodayPrice scope={scope} latestDate={latestDate} context={priceContext} />
    </DashboardFrame>
  );
};

export default Dashboard;
