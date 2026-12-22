import { Box } from "@mui/material";
import { Link as RouterLink } from "react-router";
import { UNION_PRICE_LIST } from "../../../const/DashboardLayout";
import { unionPath } from "../../../const/Regions";
import formatChange from "../../../utils/formatChange";
import formatWon from "../../../utils/formatWon";
import { shortDate } from "../../../utils/priceContext/priceInsight";
import trendColor from "../../../utils/trendColor";
import type { UnionPrice } from "../../../utils/unionPrices";

type UnionPriceRowProps = {
  price: UnionPrice;
  /** 막대 길이의 기준이 되는 가장 높은 단가 */
  maxWon: number;
  averageWon: number;
  isMine: boolean;
  showRegion: boolean;
};

const PERCENT = 100;

const subTextSx = { display: "block", fontSize: "0.8125rem", color: "text.secondary" } as const;

/** 내 조합은 거래량이 적어도 다른 막대에 묻히지 않게 덜 흐린다 */
const barOpacity = (isLowVolume: boolean, isMine: boolean): number => {
  if (!isLowVolume) return 1;
  return isMine ? UNION_PRICE_LIST.MY_LOW_VOLUME_OPACITY : UNION_PRICE_LIST.LOW_VOLUME_OPACITY;
};

const toPercent = (value: number, max: number): string => `${(value / max) * PERCENT}%`;

/** 조합 하나의 단가. 줄 전체가 그 조합의 시세 화면으로 가는 링크다 */
const UnionPriceRow = ({ price, maxWon, averageWon, isMine, showRegion }: UnionPriceRowProps) => {
  const { union, region, quantityKg, unitPriceWon, isLowVolume, previous } = price;

  return (
    <Box
      component={RouterLink}
      to={unionPath(region, union)}
      sx={{
        display: "grid",
        gridTemplateColumns: UNION_PRICE_LIST.COLUMNS,
        columnGap: { xs: 1.5, sm: 2.5 },
        alignItems: "center",
        py: 1,
        lineHeight: 1.45,
        color: "text.primary",
        textDecoration: "none",
        fontVariantNumeric: "tabular-nums",
        transition: "background-color 0.15s",
        "&:hover": { bgcolor: "action.hover" },
        "&:focus-visible": { outline: "2px solid", outlineColor: "text.primary", borderRadius: 1 },
      }}
    >
      <Box component="span" sx={{ minWidth: 0 }}>
        <Box
          component="span"
          sx={{ fontWeight: isMine ? 700 : 600, color: isMine ? "primary.main" : "text.primary" }}
        >
          {union}
        </Box>
        {showRegion ? (
          <Box component="span" sx={{ ...subTextSx, display: "inline", ml: 0.5 }}>
            {region}
          </Box>
        ) : null}{" "}
        <Box component="span" sx={{ ...subTextSx, whiteSpace: "nowrap" }}>
          {quantityKg.toLocaleString("ko-KR")}kg
        </Box>
      </Box>

      <Box component="span" aria-hidden sx={{ position: "relative", alignSelf: "stretch", my: -1, display: "flex", alignItems: "center" }}>
        <Box
          component="span"
          data-testid="union-price-bar"
          sx={{
            height: UNION_PRICE_LIST.BAR_HEIGHT,
            borderRadius: UNION_PRICE_LIST.BAR_RADIUS,
            bgcolor: isMine ? "chart.main" : "chart.soft",
            opacity: barOpacity(isLowVolume, isMine),
          }}
          style={{ width: toPercent(unitPriceWon, maxWon) }}
        />
        <Box
          component="span"
          sx={{ position: "absolute", top: 0, bottom: 0, borderLeft: "1px dashed", borderColor: "text.secondary" }}
          style={{ left: toPercent(averageWon, maxWon) }}
        />
      </Box>

      <Box component="span" sx={{ textAlign: "right", whiteSpace: "nowrap" }}>
        <Box component="span" sx={{ display: "block", fontSize: "1.0625rem", fontWeight: 700, letterSpacing: "-0.01em" }}>
          {formatWon(unitPriceWon)}원
        </Box>{" "}
        <Box component="span" sx={subTextSx}>
          {previous ? (
            <>
              {shortDate(previous.date)} 대비{" "}
              <Box component="span" sx={{ fontWeight: 600, color: (theme) => trendColor(theme, previous.changePercent) }}>
                {formatChange(previous.changePercent)}
              </Box>
            </>
          ) : (
            "비교할 거래 없음"
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default UnionPriceRow;
