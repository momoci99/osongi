import { Box, Typography, useTheme } from "@mui/material";
import { GradeKeyToKorean } from "../../../const/Common";
import { KRW_TEN_THOUSAND_UNIT } from "../../../const/Units";
import { getGradeColorMap } from "../../../utils/chartUtils";
import formatWon from "../../../utils/formatWon";
import splitGradeLabel from "../../../utils/splitGradeLabel";
import { shortDate, type GradeInsight } from "../../../utils/priceContext/priceInsight";
import ChangeBadge from "../ChangeBadge";
import NormalRangeBar from "./NormalRangeBar";
import SeasonSparkline from "./SeasonSparkline";

type GradePriceRowProps = {
  insight: GradeInsight;
  dateRange: [start: string, end: string];
};

/** 좁은 화면은 이름·가격 아래에 그림 두 개를 나란히, 넓은 화면은 한 줄로 */
const ROW_GRID = {
  gridTemplateColumns: {
    xs: "minmax(0, 1fr) minmax(0, 1fr)",
    md: "minmax(0, 1.1fr) minmax(0, 1.5fr) minmax(0, 2fr) minmax(0, 1.5fr)",
  },
  gridTemplateAreas: {
    xs: '"grade price" "spark range"',
    md: '"grade spark range price"',
  },
} as const;

const manwon = (won: number): string =>
  Math.round(won / KRW_TEN_THOUSAND_UNIT).toLocaleString("ko-KR");

/** 한 등급의 오늘 시세 + 시즌 추이 + 예년 속 위치 */
const GradePriceRow = ({ insight, dateRange }: GradePriceRowProps) => {
  const theme = useTheme();
  const { gradeKey, quantityKg, unitPriceWon, series, previous, normal } = insight;
  const color = getGradeColorMap(theme)[gradeKey];
  const { main, qualifier } = splitGradeLabel(
    GradeKeyToKorean[gradeKey as keyof typeof GradeKeyToKorean] ?? gradeKey,
  );
  const caption = { color: "text.secondary", display: "block" } as const;

  return (
    <Box
      component="li"
      sx={{
        display: "grid",
        ...ROW_GRID,
        columnGap: { xs: 2, md: 4 },
        rowGap: 1,
        alignItems: "center",
        py: 1.75,
        borderTop: 1,
        borderColor: "surface.border",
      }}
    >
      <Box sx={{ gridArea: "grade", display: "flex", gap: 1 }}>
        <Box sx={{ width: 10, height: 10, mt: 0.75, borderRadius: "2px", bgcolor: color, flexShrink: 0 }} />
        <Box>
          <Typography sx={{ fontWeight: 600 }}>{main}</Typography>
          <Typography variant="caption" sx={caption}>
            {qualifier ? `${qualifier} · ` : ""}
            {quantityKg.toLocaleString("ko-KR")}kg
          </Typography>
        </Box>
      </Box>

      <Box sx={{ gridArea: "spark", minWidth: 0 }}>
        <SeasonSparkline series={series} dateRange={dateRange} color={color} />
        <Typography variant="caption" sx={caption}>
          시즌 추이
        </Typography>
      </Box>

      <Box sx={{ gridArea: "range", minWidth: 0 }}>
        {normal ? (
          <>
            <NormalRangeBar unitPriceWon={unitPriceWon} normal={normal} color={color} />
            <Typography variant="caption" sx={caption}>
              예년 {manwon(normal.min)}만~{manwon(normal.max)}만원
            </Typography>
          </>
        ) : (
          <Typography variant="caption" sx={caption}>
            예년 기록 부족
          </Typography>
        )}
      </Box>

      <Box
        sx={{
          gridArea: "price",
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: { xs: "flex-end", md: "center" },
          justifyContent: "flex-end",
          columnGap: 2,
          rowGap: 0.5,
        }}
      >
        <Typography sx={{ fontSize: "1.125rem", fontWeight: 700, whiteSpace: "nowrap" }}>
          {formatWon(unitPriceWon)}원
        </Typography>
        {previous ? (
          <Box sx={{ display: "flex", flexDirection: { xs: "row-reverse", md: "column" }, alignItems: { xs: "center", md: "flex-end" }, gap: 0.5 }}>
            <ChangeBadge changePercent={previous.changePercent} />
            <Typography variant="caption" sx={{ ...caption, whiteSpace: "nowrap" }}>
              {shortDate(previous.date)} 대비
            </Typography>
          </Box>
        ) : (
          <Typography variant="caption" sx={{ ...caption, whiteSpace: "nowrap" }}>
            비교할 거래 없음
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export default GradePriceRow;
