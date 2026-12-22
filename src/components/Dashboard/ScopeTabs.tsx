import { Box, ToggleButton, ToggleButtonGroup } from "@mui/material";
import type { ReactNode } from "react";
import { AVAILABLE_REGIONS } from "../../const/Common";
import { DASHBOARD_LAYOUT } from "../../const/DashboardLayout";
import { useSettingsStore } from "../../stores/useSettingsStore";
import { TEST_IDS } from "../../test-ids";

/** 토글 버튼은 null 을 "선택 해제"로 쓰므로 전국은 이름을 값으로 둔다 */
const NATIONAL = "전국";
const SCOPES = [NATIONAL, ...AVAILABLE_REGIONS] as const;

type ScopeTabsProps = {
  /** 지역 옆에 붙는 조합 셀렉터 */
  children?: ReactNode;
  /** 오른쪽 끝의 날짜 안내 */
  note: string;
};

/** 화면 제목을 겸하는 지역 선택. 누르지 않아도 고를 수 있는 지역이 모두 보인다 */
const ScopeTabs = ({ children, note }: ScopeTabsProps) => {
  const myRegion = useSettingsStore((s) => s.myRegion);
  const setMyRegion = useSettingsStore((s) => s.setMyRegion);

  const handleChange = (_event: unknown, next: (typeof SCOPES)[number] | null) => {
    if (next === null) return;
    setMyRegion(next === NATIONAL ? null : next);
  };

  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 3, rowGap: 1 }}>
      <ToggleButtonGroup
        exclusive
        value={myRegion ?? NATIONAL}
        onChange={handleChange}
        aria-label="지역 선택"
        data-testid={TEST_IDS.REGION_SELECT}
        sx={{ gap: { xs: 2, sm: 2.5 } }}
      >
        {SCOPES.map((scope) => (
          <ToggleButton
            key={scope}
            value={scope}
            disableRipple
            sx={{
              minHeight: DASHBOARD_LAYOUT.TOUCH_HEIGHT,
              minWidth: DASHBOARD_LAYOUT.TOUCH_HEIGHT,
              p: 0,
              justifyContent: "flex-start",
              border: 0,
              fontSize: { xs: "1.25rem", sm: "1.5rem" },
              fontWeight: 700,
              letterSpacing: "-0.02em",
              color: "text.disabled",
              transition: "color 0.15s",
              "&:hover": { bgcolor: "transparent", color: "text.secondary" },
              "&.Mui-selected, &.Mui-selected:hover": {
                bgcolor: "transparent",
                color: "text.primary",
              },
              "&.Mui-focusVisible": {
                outline: "2px solid",
                outlineColor: "text.primary",
                borderRadius: 1,
              },
            }}
          >
            {scope}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      {children}
      <Box
        component="span"
        sx={{ ml: { sm: "auto" }, fontSize: "0.875rem", color: "text.secondary" }}
      >
        {note}
      </Box>
    </Box>
  );
};

export default ScopeTabs;
