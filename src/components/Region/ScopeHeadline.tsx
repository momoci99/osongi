import type { ReactNode } from "react";
import { Box, Typography } from "@mui/material";
import formatChange from "../../utils/formatChange";
import formatWon from "../../utils/formatWon";
import trendColor from "../../utils/trendColor";

type ScopeHeadlineProps = {
  /** 화면 제목 (h1) */
  title: string;
  /** 큰 숫자가 무엇인지 (예: "2026 시즌 1kg 평균") */
  caption: string;
  /** 기록이 없으면 null */
  priceWon: number | null;
  /** 앞 시즌과의 비교 */
  change?: { fromYear: number; percent: number };
  children?: ReactNode;
};

/** 화면 제목과 대표 단가 하나 */
const ScopeHeadline = ({ title, caption, priceWon, change, children }: ScopeHeadlineProps) => (
  <Box component="header" sx={{ wordBreak: "keep-all" }}>
    <Typography component="h1" sx={{ fontSize: "1.25rem", fontWeight: 700, letterSpacing: "-0.02em" }}>
      {title}
    </Typography>
    <Typography sx={{ mt: 1.5, fontWeight: 600, color: "text.secondary" }}>{caption}</Typography>
    <Typography
      component="p"
      sx={{
        fontSize: { xs: "2.5rem", md: "3.5rem" },
        fontWeight: 700,
        lineHeight: 1.15,
        letterSpacing: "-0.035em",
        whiteSpace: "nowrap",
        color: priceWon === null ? "text.secondary" : "text.primary",
      }}
    >
      {priceWon === null ? "기록 없음" : `${formatWon(priceWon)}원`}
    </Typography>
    {change ? (
      <Typography sx={{ mt: 0.75 }}>
        {change.fromYear} 시즌보다{" "}
        <Box component="span" sx={{ fontWeight: 600, color: (theme) => trendColor(theme, change.percent) }}>
          {formatChange(change.percent)}
        </Box>
      </Typography>
    ) : null}
    {children}
  </Box>
);

export default ScopeHeadline;
