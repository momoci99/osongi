import { ToggleButton, ToggleButtonGroup } from "@mui/material";
import type { Theme } from "@mui/material/styles";
import { DASHBOARD_LAYOUT } from "../../const/DashboardLayout";

type SegmentedToggleProps<T extends string> = {
  /** 화면낭독기에 읽어 줄 이름 */
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  /** 좁은 옆 칸에서 쓰는 낮은 높이. 마우스로 쓰는 화면에만 쓴다 */
  dense?: boolean;
  fullWidth?: boolean;
};

/** 회색 홈 안에서 고른 칸만 도드라지는 선택 버튼 */
const SegmentedToggle = <T extends string>({
  label,
  value,
  options,
  onChange,
  dense = false,
  fullWidth = false,
}: SegmentedToggleProps<T>) => (
  <ToggleButtonGroup
    exclusive
    fullWidth={fullWidth}
    value={value}
    onChange={(_event, next: T | null) => {
      if (next !== null) onChange(next);
    }}
    aria-label={label}
    sx={{
      flexShrink: 0,
      p: 0.375,
      borderRadius: "10px",
      bgcolor: "action.hover",
      "& .MuiToggleButton-root": {
        px: dense ? 1 : 1.75,
        py: 0,
        height: dense ? DASHBOARD_LAYOUT.DENSE_TOGGLE_HEIGHT : DASHBOARD_LAYOUT.TOGGLE_HEIGHT,
        whiteSpace: "nowrap",
        border: 0,
        borderRadius: "8px !important",
        fontSize: dense ? "0.8125rem" : "0.875rem",
        fontWeight: 600,
        color: "text.secondary",
        "&.Mui-selected, &.Mui-selected:hover": {
          bgcolor: ({ palette }: Theme) =>
            palette.mode === "light" ? palette.surface.raised : palette.surface.borderStrong,
          color: "text.primary",
          boxShadow: 1,
        },
        "&.Mui-focusVisible": { outline: "2px solid", outlineColor: "text.primary" },
      },
    }}
  >
    {options.map((option) => (
      <ToggleButton key={option.value} value={option.value}>
        {option.label}
      </ToggleButton>
    ))}
  </ToggleButtonGroup>
);

export default SegmentedToggle;
