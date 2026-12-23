import { useState } from "react";
import type { ReactNode } from "react";
import { Box, Button, Typography } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import type { BasisItem } from "../../utils/interpretation/usualBasis";

type UsualBasisProps = {
  /** "142만원" */
  usualPrice: string;
  items: BasisItem[];
  /** 펼쳤을 때 보여 줄 자세한 계산 */
  detail: ReactNode;
};

const DETAIL_ID = "interpret-calculation-detail";

/** 보통 가격이 어떤 값을 넣어 나왔는지 보여 준다 */
const UsualBasis = ({ usualPrice, items, detail }: UsualBasisProps) => {
  const [open, setOpen] = useState(false);
  return (
    <Box component="section">
      <Box sx={{ py: 1.5, borderTop: "1px solid", borderColor: "surface.border" }}>
        <Typography component="h3" sx={{ fontSize: "1rem", fontWeight: 700 }}>{`${usualPrice}은 어떻게 나왔나`}</Typography>
        <Typography sx={{ mt: 0.5, lineHeight: 1.65 }}>다른 시즌들의 거래를 바탕으로, 아래 네 가지를 넣어 계산했습니다.</Typography>
        <Box component="dl" sx={{ m: 0, mt: 1.5, display: "grid", gridTemplateColumns: "max-content minmax(0, 1fr)", columnGap: 2.5, rowGap: 1 }}>
          {items.map(({ label, value }) => (
            <Box key={label} sx={{ display: "contents" }}>
              <Box component="dt" sx={{ color: "text.secondary" }}>{label}</Box>
              <Box component="dd" sx={{ m: 0, fontWeight: 600 }}>{value}</Box>
            </Box>
          ))}
        </Box>
      </Box>
      <Button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls={DETAIL_ID}
        endIcon={<ExpandMoreIcon sx={{ transform: open ? "rotate(180deg)" : "none", transition: "transform 120ms" }} />}
        sx={{ minHeight: 44, ml: -1, px: 1, fontWeight: 600, color: "text.secondary" }}
      >
        계산 자세히 보기
      </Button>
      <Box id={DETAIL_ID} sx={{ mt: open ? 1 : 0 }}>{open ? detail : null}</Box>
    </Box>
  );
};

export default UsualBasis;
