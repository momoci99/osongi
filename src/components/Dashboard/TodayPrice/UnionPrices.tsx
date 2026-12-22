import { useState } from "react";
import { Box, ButtonBase, Typography } from "@mui/material";
import { DASHBOARD_LAYOUT, UNION_PRICE_LIST } from "../../../const/DashboardLayout";
import formatWon from "../../../utils/formatWon";
import { averagePrice, describeUnionSpread, type UnionPrice } from "../../../utils/unionPrices";
import UnionPriceRow from "./UnionPriceRow";

type UnionPricesProps = {
  /** 단가가 높은 순서 */
  prices: UnionPrice[];
  gradeName: string;
  /** 여러 지역이 섞인 전국 화면에서 조합 옆에 지역명을 쓴다 */
  showRegion: boolean;
  myUnion: string | null;
};

/** 고른 등급이 조합마다 얼마에 거래됐는지 견준다 */
const UnionPrices = ({ prices, gradeName, showRegion, myUnion }: UnionPricesProps) => {
  const [expanded, setExpanded] = useState(false);
  if (prices.length === 0) return null;

  const foldable = prices.length > UNION_PRICE_LIST.FOLD_OVER;
  const visible =
    foldable && !expanded
      ? prices.filter(({ union }, index) => index < UNION_PRICE_LIST.FOLDED_COUNT || union === myUnion)
      : prices;
  const averageWon = averagePrice(prices);

  return (
    <>
      <Typography component="h2" sx={{ mb: 0.5, fontSize: "1.125rem", fontWeight: 700 }}>
        조합별 {gradeName} 시세
      </Typography>
      {prices.length === 1 ? (
        <Typography sx={{ wordBreak: "keep-all" }}>
          이날 {gradeName} 거래는 {prices[0].union} 조합 한 곳뿐이라 견줄 곳이 없습니다.
        </Typography>
      ) : (
        <>
          <Typography sx={{ mb: 1.5, lineHeight: 1.55, wordBreak: "keep-all", textWrap: "pretty" }}>
            {describeUnionSpread(prices)}
          </Typography>
          <Box
            component="ol"
            sx={{ listStyle: "none", m: 0, p: 0, "& > li": { borderTop: 1, borderColor: "surface.border" } }}
          >
            {visible.map((price) => (
              <li key={price.union}>
                <UnionPriceRow
                  price={price}
                  maxWon={prices[0].unitPriceWon}
                  averageWon={averageWon}
                  isMine={price.union === myUnion}
                  showRegion={showRegion}
                />
              </li>
            ))}
          </Box>
          {foldable ? (
            <ButtonBase
              aria-expanded={expanded}
              onClick={() => setExpanded((previous) => !previous)}
              sx={{
                width: "100%",
                minHeight: DASHBOARD_LAYOUT.TOUCH_HEIGHT,
                borderTop: 1,
                borderColor: "surface.border",
                fontFamily: "inherit",
                fontSize: "0.9375rem",
                fontWeight: 600,
                "&:hover": { bgcolor: "action.hover" },
                "&.Mui-focusVisible": { outline: "2px solid", outlineColor: "text.primary" },
              }}
            >
              {expanded ? "접기" : `나머지 ${prices.length - visible.length}곳 보기`}
            </ButtonBase>
          ) : null}
          <Typography
            sx={{ mt: 1, fontSize: "0.8125rem", lineHeight: 1.55, color: "text.secondary", wordBreak: "keep-all" }}
          >
            점선은 거래량을 반영한 평균 {formatWon(averageWon)}원입니다. 같은 등급이라도 송이 상태와 거래량에 따라
            단가가 달라집니다.
            {prices.some(({ isLowVolume }) => isLowVolume) ? " 흐린 막대는 1kg 미만 거래라 참고용입니다." : ""}
          </Typography>
        </>
      )}
    </>
  );
};

export default UnionPrices;
