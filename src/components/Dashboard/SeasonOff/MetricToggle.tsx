import { ToggleButton, ToggleButtonGroup } from "@mui/material";
import type { Theme } from "@mui/material/styles";
import type { SeasonMetric } from "../../../utils/seasonReview";

type MetricToggleProps = {
  metric: SeasonMetric;
  onChange: (metric: SeasonMetric) => void;
};

/** 거래량과 평균 단가 중 무엇을 볼지 고른다 */
const MetricToggle = ({ metric, onChange }: MetricToggleProps) => (
  <ToggleButtonGroup
    exclusive
    value={metric}
    onChange={(_event, next: SeasonMetric | null) => {
      if (next) onChange(next);
    }}
    aria-label="그래프 값 선택"
    sx={{
      p: 0.375,
      borderRadius: "10px",
      bgcolor: "action.hover",
      "& .MuiToggleButton-root": {
        px: 1.75,
        py: 0,
        height: 38,
        whiteSpace: "nowrap",
        border: 0,
        borderRadius: "8px !important",
        fontSize: "0.875rem",
        fontWeight: 600,
        color: "text.secondary",
        "&.Mui-selected, &.Mui-selected:hover": {
          bgcolor: ({ palette }: Theme) =>
            palette.mode === "light" ? palette.surface.raised : palette.surface.borderStrong,
          color: "text.primary",
          boxShadow: 1,
        },
      },
    }}
  >
    <ToggleButton value="quantity">거래량</ToggleButton>
    <ToggleButton value="price">평균 단가</ToggleButton>
  </ToggleButtonGroup>
);

export default MetricToggle;
