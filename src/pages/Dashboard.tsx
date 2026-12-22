import type { ReactNode } from "react";
import { Box, Container, Skeleton } from "@mui/material";
import { useSettingsStore } from "../stores/useSettingsStore";
import useDashboardManifests from "../hooks/useDashboardManifests";
import usePriceContext from "../hooks/usePriceContext";
import usePageMeta from "../hooks/usePageMeta";
import { PAGE_META } from "../const/Seo";
import isInSeason, { daysUntilNextSeason } from "../utils/isInSeason";
import { resolveDashboardScope, tradedUnionsOf } from "../utils/dashboardScope";
import { TEST_IDS } from "../test-ids";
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

type DashboardFrameProps = {
  children: ReactNode;
  /** 데이터가 붙은 뒤에만 준비 완료 표식을 단다 */
  ready?: boolean;
};

/** 카드 상자 없이 내비게이션과 이어지는 한 장의 바탕 */
const DashboardFrame = ({ children, ready = false }: DashboardFrameProps) => (
  <Box component="main" sx={{ bgcolor: "background.paper", mb: -8, pb: { xs: 7, md: 10 } }}>
    <Container
      maxWidth="lg"
      data-testid={ready ? TEST_IDS.APP_CONTENT : undefined}
      sx={{ pt: { xs: 1, md: 3 } }}
    >
      <Box component="h1" sx={visuallyHidden}>
        송이버섯 공판 시세
      </Box>
      {children}
    </Container>
  </Box>
);

/** "2026-10-30" → "10월 30일" */
const koreanDate = (date: string): string =>
  `${Number(date.slice(5, 7))}월 ${Number(date.slice(8, 10))}일`;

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
