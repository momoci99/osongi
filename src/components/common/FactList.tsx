import { Box } from "@mui/material";
import trendColor from "../../utils/trendColor";

export type Fact = {
  title: string;
  content: string;
  suffix?: string;
  /** 증감 값이면 부호에 맞는 색을 입힌다 */
  change?: number;
};

type FactListProps = { facts: Fact[] };

/** 이름과 값을 한 줄씩 맞춘 요약 */
const FactList = ({ facts }: FactListProps) => (
  <Box component="dl" sx={{ m: 0 }}>
    {facts.map(({ title, content, suffix, change }) => (
      <Box
        key={title}
        sx={{
          display: "flex",
          justifyContent: "space-between",
          gap: 2,
          py: { xs: 1.25, md: 1.5 },
          fontSize: "0.9375rem",
          borderTop: 1,
          borderColor: "surface.border",
        }}
      >
        <Box component="dt" sx={{ color: "text.secondary" }}>
          {title}
        </Box>
        <Box component="dd" sx={{ m: 0, fontWeight: 600, textAlign: "right", color: (theme) => change === undefined ? theme.palette.text.primary : trendColor(theme, change) }}>
          {content}
          {suffix ? ` ${suffix}` : ""}
        </Box>
      </Box>
    ))}
  </Box>
);

export default FactList;
