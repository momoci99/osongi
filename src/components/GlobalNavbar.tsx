import { useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  useTheme,
  IconButton,
  Tooltip,
  Box,
  useMediaQuery,
} from "@mui/material";
import Brightness4 from "@mui/icons-material/Brightness4";
import Brightness7 from "@mui/icons-material/Brightness7";
import MenuIcon from "@mui/icons-material/Menu";
import GitHubIcon from "@mui/icons-material/GitHub";

const GITHUB_REPO_URL = "https://github.com/momoci99/osongi";
import { useNavigate, useLocation } from "react-router";
import { TEST_IDS } from "../test-ids";
import { useSettingsStore } from "../stores/useSettingsStore";
import useLatestAuctionDate from "../hooks/useLatestAuctionDate";
import NavItems from "./Navbar/NavItems";
import DataDateBadge from "./Navbar/DataDateBadge";
import RefreshButton from "./Navbar/RefreshButton";
import MobileDrawer from "./Navbar/MobileDrawer";

const ANALYSIS_PATH = "/data-analysis";
const INTERPRET_PATH = "/interpret";
/** 이보다 좁으면 메뉴를 서랍으로 접는다 (px). 큰글씨 모드에서 네 메뉴가 들어가는 폭이다 */
const NAV_COLLAPSE_WIDTH = 720;
/** IndexedDB 의 전체 데이터셋을 쓰는 화면 */
const DATASET_PATHS = [ANALYSIS_PATH, INTERPRET_PATH];

const NAV_ITEMS = [
  { label: "대시보드", path: "/" },
  { label: "지역별 시세", path: "/region" },
  { label: "시세 해석", path: INTERPRET_PATH },
  { label: "데이터 분석", path: ANALYSIS_PATH },
];

const GlobalNavbar = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMediaQuery(theme.breakpoints.down(NAV_COLLAPSE_WIDTH));
  const [drawerOpen, setDrawerOpen] = useState(false);

  const themeMode = useSettingsStore((s) => s.themeMode);
  const toggleThemeMode = useSettingsStore((s) => s.toggleThemeMode);
  const displayMode = useSettingsStore((s) => s.displayMode);
  const toggleDisplayMode = useSettingsStore((s) => s.toggleDisplayMode);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const latestDataDate = useLatestAuctionDate();

  /**
   * 수동 새로고침. 분석과 해석 페이지는 데이터셋을 다시 받아 새 버전일 때만 화면을 다시 열고,
   * 매니페스트만 쓰는 나머지 페이지는 그대로 다시 연다.
   */
  const handleRefresh = async () => {
    if (!DATASET_PATHS.includes(location.pathname)) {
      window.location.reload();
      return;
    }
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      /** 정적으로 import 하면 로더와 IndexedDB 코드가 첫 화면 번들에 들어간다 */
      const { dataLoader } = await import("../utils/dataLoader");
      const { updated } = await dataLoader.softRefresh();
      if (updated) window.location.reload();
    } catch (err) {
      console.error("[handleRefresh] 실패:", err);
    }
    setIsRefreshing(false);
  };

  /** 지역·조합 상세처럼 하위 화면에 있어도 상위 메뉴를 표시한다 */
  const isActive = (path: string) =>
    location.pathname === path || (path !== "/" && location.pathname.startsWith(`${path}/`));

  return (
    <>
      <AppBar
        data-testid={TEST_IDS.APP_BAR}
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: theme.palette.background.paper,
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Toolbar sx={{ gap: 0.5 }}>
          {isMobile && (
            <IconButton
              onClick={() => setDrawerOpen(true)}
              sx={{ color: theme.palette.text.primary, mr: 0.5 }}
            >
              <MenuIcon />
            </IconButton>
          )}

          <Typography
            variant="h6"
            component="div"
            sx={{ fontWeight: 700, cursor: "pointer", mr: 1.5, whiteSpace: "nowrap" }}
            onClick={() => navigate("/")}
          >
            <Box component="span" sx={{ color: theme.palette.primary.main }}>
              오
            </Box>
            <Box component="span" sx={{ color: theme.palette.text.primary }}>
              송이
            </Box>
          </Typography>

          <Box sx={{ flexGrow: 1 }} />

          {!isMobile && <NavItems items={NAV_ITEMS} isActive={isActive} />}

          <DataDateBadge latestDataDate={latestDataDate} />
          <RefreshButton
            isRefreshing={isRefreshing}
            onRefresh={handleRefresh}
          />

          {/* GitHub 저장소 링크. 좁은 화면은 큰글씨 모드에서 아이콘이 넘쳐 푸터 링크로 대신한다 */}
          <Tooltip title="GitHub 저장소">
            <IconButton
              component="a"
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                color: theme.palette.text.primary,
                display: { xs: "none", sm: "inline-flex" },
              }}
            >
              <GitHubIcon />
            </IconButton>
          </Tooltip>

          {/* 큰글씨 토글 */}
          <Tooltip
            title={
              displayMode === "default"
                ? "큰글씨 모드로 전환"
                : "기본 모드로 전환"
            }
          >
            <IconButton
              onClick={toggleDisplayMode}
              sx={{
                color: theme.palette.text.primary,
                width: 40,
                height: 40,
              }}
            >
              <Typography
                sx={{
                  fontSize: displayMode === "large" ? "1.125rem" : "0.8125rem",
                  fontWeight: 700,
                  lineHeight: 1,
                  opacity: displayMode === "large" ? 1 : 0.5,
                }}
              >
                가
              </Typography>
            </IconButton>
          </Tooltip>

          {/* 다크모드 토글 */}
          <Tooltip
            title={
              themeMode === "light" ? "다크 모드로 전환" : "라이트 모드로 전환"
            }
          >
            <IconButton
              onClick={toggleThemeMode}
              sx={{
                color: theme.palette.text.primary,
                transition: "transform 0.3s ease-in-out",
                "&:hover": {
                  transform: "rotate(180deg)",
                },
              }}
            >
              {themeMode === "light" ? <Brightness4 /> : <Brightness7 />}
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      <MobileDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        navItems={NAV_ITEMS}
        isActive={isActive}
      />
    </>
  );
};

export default GlobalNavbar;
