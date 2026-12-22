import { Box, Typography } from "@mui/material";
import { PRICE_CONTEXT, PRICE_INSIGHT } from "../../../const/PriceContext";
import type { PriceContextManifest } from "../../../types/priceContext";
import formatWon from "../../../utils/formatWon";
import { describeInsight, type GradeInsight } from "../../../utils/priceContext/priceInsight";
import trendColor from "../../../utils/trendColor";
import gradeLabel from "./gradeLabel";
import PriceHistoryChart from "./PriceHistoryChart";

type GradeDetailProps = {
  insight: GradeInsight;
  latestDate: string;
  context: PriceContextManifest | null;
};

/** "83.3% 올랐습니다"처럼 직전 거래 대비 변화를 말하는 부분 */
const CHANGE_PHRASE = /[\d.]+% (?:올랐|내렸)습니다/;

/** 시세 문장에서 오르내린 폭만 증감 색으로 강조한다 */
const TrendSentence = ({ sentence, change }: { sentence: string; change: number }) => {
  const phrase = sentence.match(CHANGE_PHRASE)?.[0];
  if (!phrase) return sentence;
  const [before, after] = sentence.split(phrase);
  return (
    <>
      {before}
      <Box component="span" sx={{ fontWeight: 600, color: (theme) => trendColor(theme, change) }}>
        {phrase}
      </Box>
      {after}
    </>
  );
};

/** 고른 등급의 단가, 그 값의 의미, 시즌 흐름 */
const GradeDetail = ({ insight, latestDate, context }: GradeDetailProps) => {
  const { gradeKey, quantityKg, unitPriceWon, series, previous, normal } = insight;
  const { main, qualifier } = gradeLabel(gradeKey);
  const sentence = describeInsight(insight).join(" ");
  const isLowVolume = quantityKg < PRICE_INSIGHT.LOW_VOLUME_KG;

  return (
    <Box sx={{ wordBreak: "keep-all" }}>
      <Typography sx={{ fontWeight: 600, color: "text.secondary" }}>
        {main}
        {qualifier ? ` ${qualifier}` : ""} 1kg
      </Typography>
      <Typography
        component="p"
        sx={{
          fontSize: { xs: "2.5rem", md: "3.5rem" },
          fontWeight: 700,
          lineHeight: 1.15,
          letterSpacing: "-0.035em",
        }}
      >
        {formatWon(unitPriceWon)}
        <Box component="span" sx={{ ml: 0.25, fontSize: "0.6em", fontWeight: 600, letterSpacing: 0 }}>
          원
        </Box>
      </Typography>
      <Typography sx={{ mt: 0.75, lineHeight: 1.55 }}>
        {sentence ? (
          <TrendSentence sentence={sentence} change={previous?.changePercent ?? 0} />
        ) : (
          "아직 비교할 거래 기록이 없습니다."
        )}
        {isLowVolume && (
          <Box component="span" sx={{ color: "text.secondary" }}>
            {" "}
            {quantityKg.toLocaleString("ko-KR")}kg만 거래돼 참고용입니다.
          </Box>
        )}
      </Typography>

      {context && series.length > 0 && (
        <Box component="figure" sx={{ m: 0, mt: { xs: 1, md: 3 } }}>
          <PriceHistoryChart
            label={`${main} 이번 시즌 단가 그래프. 좌우 방향키로 날짜별 단가를 볼 수 있습니다.`}
            series={series}
            normal={normal}
            changePercent={previous?.changePercent ?? null}
            seasonStart={context.seasonStart}
            latestDate={latestDate}
          />
          <Typography component="figcaption" sx={{ mt: 0.5, fontSize: "0.8125rem", color: "text.secondary" }}>
            {normal
              ? `예년: ${context.firstYear}년부터 같은 시기(앞뒤 ${PRICE_CONTEXT.WINDOW_DAYS}일)의 최저~최고`
              : "예년과 비교할 기록이 부족합니다."}
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default GradeDetail;
