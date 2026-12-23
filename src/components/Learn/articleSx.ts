import type { SxProps, Theme } from "@mui/material/styles";

const CODE_FONT = 'ui-monospace, Menlo, Consolas, monospace';

/** 긴 글을 읽기 위한 본문 서식 */
const articleSx: SxProps<Theme> = {
  maxWidth: 760,
  mx: "auto",
  fontSize: "1.0625rem",
  lineHeight: 1.75,
  wordBreak: "keep-all",
  /** 상단 메뉴가 붙어 있어 차례로 옮길 때 제목이 가려지지 않게 한다 */
  "& section": { mt: 8, pt: 4, borderTop: "1px solid", borderColor: "surface.border", scrollMarginTop: "56px" },
  "& h2": { m: 0, mb: 1.5, fontSize: { xs: "1.375rem", md: "1.5rem" }, lineHeight: 1.35, fontWeight: 700 },
  "& h3": { mt: 4, mb: 1, fontSize: "1.125rem", fontWeight: 700 },
  "& p": { my: 1.5, fontSize: "inherit", lineHeight: "inherit" },
  "& li": { my: 0.75 },
  "& ul, & ol": { pl: "1.4em" },
  "& code": { fontFamily: CODE_FONT, fontSize: "0.875em", overflowWrap: "anywhere" },
  "& :not(pre) > code": { px: 0.6, py: 0.25, borderRadius: 0.5, bgcolor: "action.hover" },
  "& pre": { my: 2, p: 2, borderRadius: 1.5, bgcolor: "action.hover", overflowX: "auto", lineHeight: 1.6 },
  "& pre code": { overflowWrap: "normal" },
  "& pre:focus-visible, & summary:focus-visible": { outline: "2px solid", outlineColor: "text.primary", outlineOffset: 2 },
  "& .scroll": { overflowX: "auto" },
  "& table": { width: "100%", my: 2, borderCollapse: "collapse", fontSize: "0.9375rem", fontVariantNumeric: "tabular-nums" },
  "& th, & td": { py: 1.25, pr: 2, textAlign: "left", verticalAlign: "top", borderBottom: "1px solid", borderColor: "surface.border" },
  "& th": { color: "text.secondary", fontWeight: 600 },
  "& details": { my: 2, py: 1, borderBlock: "1px solid", borderColor: "surface.border" },
  "& summary": { minHeight: 44, display: "list-item", py: 1, fontWeight: 600, cursor: "pointer" },
};

export default articleSx;
