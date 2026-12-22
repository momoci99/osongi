import { Box, Typography } from "@mui/material";
import type { WeeklyPriceDatum } from "../../../types/data";
import formatWon from "../../../utils/formatWon";
import { shortDate } from "../../../utils/priceContext/priceInsight";

type RecentTradesProps = {
  /** 고른 등급의 최근 거래 */
  trades: WeeklyPriceDatum[];
  gradeName: string;
};

const cellSx = {
  py: { xs: 1.25, md: 1.5 },
  px: 0,
  fontWeight: 400,
  textAlign: "right",
  borderTop: 1,
  borderColor: "surface.border",
} as const;

/** 최근 7일의 날짜별 단가와 거래량. 그래프의 값을 글자로도 확인한다 */
const RecentTrades = ({ trades, gradeName }: RecentTradesProps) => {
  if (trades.length === 0) return null;
  const newestFirst = [...trades].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <Box component="section">
      <Typography component="h2" sx={{ mb: 1, fontSize: "1.125rem", fontWeight: 700 }}>
        {gradeName} 최근 7일
      </Typography>
      <Box component="table" sx={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9375rem" }}>
        <Box component="thead" sx={{ fontSize: "0.8125rem", color: "text.secondary" }}>
          <tr>
            {["날짜", "1kg 단가", "거래량"].map((title, index) => (
              <Box component="th" scope="col" key={title} sx={{ ...cellSx, py: 0.75, borderTop: 0, textAlign: index === 0 ? "left" : "right" }}>
                {title}
              </Box>
            ))}
          </tr>
        </Box>
        <tbody>
          {newestFirst.map(({ date, unitPriceWon, quantityKg }) => (
            <tr key={date}>
              <Box component="th" scope="row" sx={{ ...cellSx, textAlign: "left" }}>
                {shortDate(date)}
              </Box>
              <Box component="td" sx={{ ...cellSx, fontWeight: 600 }}>
                {formatWon(unitPriceWon)}원
              </Box>
              <Box component="td" sx={{ ...cellSx, color: "text.secondary" }}>
                {quantityKg.toLocaleString("ko-KR")}kg
              </Box>
            </tr>
          ))}
        </tbody>
      </Box>
    </Box>
  );
};

export default RecentTrades;
