import { Box, Typography } from "@mui/material";
import { buildScopeNarrative } from "../../utils/regionNarrative";
import type { ScopeStats } from "../../types/region";

type ScopeNarrativeProps = { stats: ScopeStats };

/**
 * 숫자를 문장으로 풀어 쓴 시즌 요약.
 * 검색엔진이 읽는 글이라 지울 수 없지만 화면의 숫자와 겹치므로 접어 둔다.
 * details 안의 글은 접혀 있어도 DOM 에 남는다.
 */
const ScopeNarrative = ({ stats }: ScopeNarrativeProps) => (
  <Box
    component="details"
    sx={{
      borderTop: 1,
      borderColor: "surface.border",
      wordBreak: "keep-all",
      "&[open] summary::after": { transform: "rotate(-135deg) translate(-2px, -2px)" },
    }}
  >
    <Box
      component="summary"
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        py: 1.5,
        pr: 0.5,
        cursor: "pointer",
        listStyle: "none",
        fontSize: "0.9375rem",
        color: "text.secondary",
        "&::-webkit-details-marker": { display: "none" },
        "&::after": {
          content: '""',
          width: "0.5rem",
          height: "0.5rem",
          borderRight: "1.5px solid",
          borderBottom: "1.5px solid",
          transform: "rotate(45deg)",
        },
        "&:hover": { color: "text.primary" },
        "&:focus-visible": { outline: "2px solid", outlineColor: "text.primary", borderRadius: 1 },
      }}
    >
      글로 읽는 시즌 요약
    </Box>
    {buildScopeNarrative(stats).map((paragraph) => (
      <Typography key={paragraph} sx={{ mb: 1.5, fontSize: "0.9375rem", lineHeight: 1.7 }}>
        {paragraph}
      </Typography>
    ))}
  </Box>
);

export default ScopeNarrative;
