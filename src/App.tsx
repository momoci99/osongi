import "./App.css";
import { lazy, Suspense, useEffect, useMemo } from "react";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { createAppTheme } from "./theme";
import Dashboard from "./pages/Dashboard";
import { Routes, Route, Navigate } from "react-router";
import RegionIndex from "./pages/RegionIndex";
import RegionDetail from "./pages/RegionDetail";
import GlobalNavbar from "./components/GlobalNavbar";
import ErrorBoundary from "./components/ErrorBoundary";
import RouteFallback from "./components/common/RouteFallback";
import AppFooter from "./components/common/AppFooter";
import { useSettingsStore } from "./stores/useSettingsStore";

/**
 * 전체 데이터셋(IndexedDB)이 필요한 화면은 분석과 해석 페이지뿐이다.
 * 로더까지 함께 분리해, 시세만 보러 온 사용자는 13MB 데이터셋도 분석 코드도 받지 않는다.
 *
 * 지역 페이지는 분리하지 않는다. 프리렌더된 본문이 로딩 화면으로 바뀌며 깜빡이기 때문이다.
 */
const DataAnalysisRoute = lazy(() => import("./pages/DataAnalysisRoute"));
/** 고른 날의 시세를 풀어 주는 화면. 분석 페이지처럼 전체 데이터셋이 필요하다 */
const Interpretation = lazy(() => import("./pages/Interpretation"));
/** 신경망 학습 자료. 실습 코드가 커서 따로 받는다 */
const Learn = lazy(() => import("./pages/Learn"));

const App = () => {
  const themeMode = useSettingsStore((s) => s.themeMode);
  const displayMode = useSettingsStore((s) => s.displayMode);
  const currentTheme = useMemo(() => createAppTheme(themeMode), [themeMode]);

  /** 디스플레이 모드를 html data 속성에 반영 */
  useEffect(() => {
    document.documentElement.setAttribute("data-display", displayMode);
  }, [displayMode]);

  return (
    <ThemeProvider theme={currentTheme}>
      <CssBaseline />
      <ErrorBoundary>
        <GlobalNavbar />
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Navigate to="/" replace />} />
          <Route
            path="data-analysis"
            element={
              <Suspense fallback={<RouteFallback />}>
                <DataAnalysisRoute />
              </Suspense>
            }
          />
          <Route
            path="interpret"
            element={
              <Suspense fallback={<RouteFallback />}>
                <Interpretation />
              </Suspense>
            }
          />
          <Route
            path="learn"
            element={
              <Suspense fallback={<RouteFallback />}>
                <Learn />
              </Suspense>
            }
          />
          <Route path="region" element={<RegionIndex />} />
          <Route path="region/:region" element={<RegionDetail />} />
          <Route path="region/:region/:union" element={<RegionDetail />} />
        </Routes>
        <AppFooter />
      </ErrorBoundary>
    </ThemeProvider>
  );
};

export default App;
