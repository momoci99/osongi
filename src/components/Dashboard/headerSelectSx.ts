import type { Theme } from "@mui/material/styles";
import { DASHBOARD_LAYOUT } from "../../const/DashboardLayout";

/** 지역 이름 옆 조합 셀렉터. 테두리 대신 옅은 면으로 눌러 고를 수 있음을 알린다 */
const headerSelectSx = (theme: Theme) =>
  ({
    height: DASHBOARD_LAYOUT.TOUCH_HEIGHT - 4,
    fontSize: "0.9375rem",
    fontWeight: 600,
    borderRadius: "10px",
    bgcolor: "action.hover",
    "& .MuiOutlinedInput-notchedOutline": { borderColor: "transparent" },
    "&:hover .MuiOutlinedInput-notchedOutline": {
      borderColor: theme.palette.surface.borderStrong,
    },
  }) as const;

export default headerSelectSx;
