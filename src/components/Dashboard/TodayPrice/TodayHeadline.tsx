import { Box, Typography } from "@mui/material";
import { GradeKeyToKorean } from "../../../const/Common";
import { PRICE_INSIGHT } from "../../../const/PriceContext";
import formatWon from "../../../utils/formatWon";
import { describeInsight, type GradeInsight } from "../../../utils/priceContext/priceInsight";
import type { ScopeKpi } from "../../../utils/dashboardScope";

type TodayHeadlineProps = {
  /** 오늘 거래된 가장 높은 등급 */
  insight: GradeInsight;
  kpis: ScopeKpi[];
};

/** 오늘 시세의 결론 한 줄과 거래 요약 */
const TodayHeadline = ({ insight, kpis }: TodayHeadlineProps) => {
  const { gradeKey, quantityKg, unitPriceWon } = insight;
  const label = GradeKeyToKorean[gradeKey as keyof typeof GradeKeyToKorean] ?? gradeKey;

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 1.4fr) minmax(0, 1fr)" },
        gap: { xs: 2.5, md: 5 },
        alignItems: "center",
        wordBreak: "keep-all",
      }}
    >
      <Box>
        <Typography sx={{ fontWeight: 600 }}>{label}</Typography>
        <Typography
          component="p"
          sx={{
            fontSize: { xs: "2.25rem", sm: "3rem" },
            fontWeight: 700,
            lineHeight: 1.15,
            letterSpacing: "-0.02em",
            color: "chart.price.main",
          }}
        >
          {formatWon(unitPriceWon)}
          <Box component="span" sx={{ ml: 0.75, fontSize: "1rem", fontWeight: 500, letterSpacing: 0, color: "text.secondary" }}>
            원/kg
          </Box>
        </Typography>
        <Typography sx={{ mt: 1, fontSize: { xs: "1rem", sm: "1.125rem" }, lineHeight: 1.6 }}>
          {describeInsight(insight).join(" ") || "아직 비교할 거래 기록이 없습니다."}
        </Typography>
        {quantityKg < PRICE_INSIGHT.LOW_VOLUME_KG && (
          <Typography variant="body2" sx={{ mt: 0.5, color: "text.secondary" }}>
            거래량이 {quantityKg.toLocaleString("ko-KR")}kg로 적어 참고용입니다.
          </Typography>
        )}
      </Box>

      <Box component="dl" sx={{ m: 0, display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 3, rowGap: 2 }}>
        {kpis.map(({ title, content, suffix }) => (
          <Box key={title}>
            <Typography component="dt" variant="caption" sx={{ color: "text.secondary" }}>
              {title}
            </Typography>
            <Typography component="dd" sx={{ m: 0, fontSize: "1.125rem", fontWeight: 700 }}>
              {content}
              {suffix && (
                <Box component="span" sx={{ ml: 0.5, fontSize: "0.8125rem", fontWeight: 500, color: "text.secondary" }}>
                  {suffix}
                </Box>
              )}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default TodayHeadline;
