import { DASHBOARD_LAYOUT } from "../../const/DashboardLayout";

/** 지역 이름을 크게 늘어놓고 고른 곳만 진하게 하는 글자 탭 */
const scopeTabSx = (selected: boolean) =>
  ({
    minHeight: DASHBOARD_LAYOUT.TOUCH_HEIGHT,
    minWidth: DASHBOARD_LAYOUT.TOUCH_HEIGHT,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "flex-start",
    fontSize: { xs: "1.25rem", sm: "1.5rem" },
    fontWeight: 700,
    letterSpacing: "-0.02em",
    textDecoration: "none",
    color: selected ? "text.primary" : "text.disabled",
    transition: "color 0.15s",
    "&:hover": { color: selected ? "text.primary" : "text.secondary" },
    "&:focus-visible": { outline: "2px solid", outlineColor: "text.primary", borderRadius: 1 },
  }) as const;

export default scopeTabSx;
