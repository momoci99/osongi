import { Box, ButtonBase, Typography } from "@mui/material";
import type { Theme } from "@mui/material/styles";
import formatChange from "../../../utils/formatChange";
import trendColor from "../../../utils/trendColor";
import formatWon from "../../../utils/formatWon";
import { shortDate, type GradeInsight } from "../../../utils/priceContext/priceInsight";
import gradeLabel from "./gradeLabel";

type GradeListProps = {
  insights: GradeInsight[];
  selectedKey: string;
  onSelect: (gradeKey: string) => void;
};

/** 바탕이 raised 라서, 밝은 화면은 한 단 낮추고 어두운 화면은 한 단 올려야 구분된다 */
const selectedSurface = ({ palette }: Theme): string =>
  palette.mode === "light" ? palette.surface.base : palette.surface.overlay;

type GradeRowProps = {
  insight: GradeInsight;
  selected: boolean;
  onSelect: (gradeKey: string) => void;
};

const GradeRow = ({ insight, selected, onSelect }: GradeRowProps) => {
  const { gradeKey, quantityKg, unitPriceWon, previous } = insight;
  const { main, qualifier } = gradeLabel(gradeKey);

  return (
    <ButtonBase
      aria-pressed={selected}
      onClick={() => onSelect(gradeKey)}
      sx={{
        width: "100%",
        display: "flex",
        justifyContent: "space-between",
        gap: 2,
        px: 2,
        py: { xs: 0.875, md: 1.75 },
        fontFamily: "inherit",
        lineHeight: 1.45,
        borderRadius: "12px",
        textAlign: "left",
        bgcolor: selected ? selectedSurface : "transparent",
        transition: "background-color 0.15s",
        "&:hover": { bgcolor: selected ? selectedSurface : "action.hover" },
        "&.Mui-focusVisible": { outline: "2px solid", outlineColor: "text.primary" },
      }}
    >
      <Box component="span" sx={{ minWidth: 0 }}>
        <Box component="span" sx={{ display: "block", fontSize: "1rem", fontWeight: 600 }}>
          {main}
        </Box>
        <Box component="span" sx={{ display: "block", fontSize: "0.8125rem", color: "text.secondary" }}>
          {qualifier ? `${qualifier} ` : ""}
          {quantityKg.toLocaleString("ko-KR")}kg
        </Box>
      </Box>
      <Box component="span" sx={{ textAlign: "right", whiteSpace: "nowrap" }}>
        <Box component="span" sx={{ display: "block", fontSize: { xs: "1.125rem", md: "1.25rem" }, fontWeight: 700, letterSpacing: "-0.01em" }}>
          {formatWon(unitPriceWon)}원
        </Box>
        <Box component="span" sx={{ display: "block", fontSize: "0.8125rem", color: "text.secondary" }}>
          {previous ? (
            <>
              {shortDate(previous.date)} 대비{" "}
              <Box component="span" sx={{ fontWeight: 600, color: (theme) => trendColor(theme, previous.changePercent) }}>
                {formatChange(previous.changePercent)}
              </Box>
            </>
          ) : (
            "비교할 거래 없음"
          )}
        </Box>
      </Box>
    </ButtonBase>
  );
};

/** 등급별 오늘 단가. 누른 등급이 그래프에 나타난다 */
const GradeList = ({ insights, selectedKey, onSelect }: GradeListProps) => (
  <Box component="ul" sx={{ listStyle: "none", m: 0, mx: -2, p: 0, display: "grid", gap: 0.25 }}>
    {insights.map((insight) => (
      <Typography component="li" key={insight.gradeKey}>
        <GradeRow insight={insight} selected={insight.gradeKey === selectedKey} onSelect={onSelect} />
      </Typography>
    ))}
  </Box>
);

export default GradeList;
