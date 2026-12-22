import type { ReactNode } from "react";
import { Box, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router";
import { SCOPE_DELTA } from "../../const/Charts";
import { SCOPE_RANK_BAR } from "../../const/RegionLayout";
import type { ScopeLinkItem, UnionSortKey } from "../../types/region";
import formatChange from "../../utils/formatChange";
import formatWon from "../../utils/formatWon";
import { formatWeight } from "../../utils/seasonReview";
import trendColor from "../../utils/trendColor";
import { cellSx, headCellSx, nameCellSx, subTextSx, tableSx } from "./tableSx";

type ScopeRankListProps = {
  title: string;
  items: ScopeLinkItem[];
  /** 제목 오른쪽 컨트롤 (정렬 등) */
  action?: ReactNode;
  /** 단가를 견줄 기준. 주면 차이 열이 붙는다 */
  compareTo?: { name: string; priceWon: number };
  /** 여러 지역이 섞인 목록에서 조합 옆에 지역명을 쓴다 */
  showRegion?: boolean;
  /** 막대가 나타낼 값. 목록의 정렬 기준과 같다 */
  metric?: UnionSortKey;
  /** 행이 몇 안 되는 비교에는 순위와 막대를 뺀다 */
  plain?: boolean;
};

type TradedItem = ScopeLinkItem & { avgPricePerKg: number; totalQuantityKg: number };

const PERCENT = 100;

const isTraded = (item: ScopeLinkItem): item is TradedItem =>
  item.avgPricePerKg !== null && item.totalQuantityKg !== null;

const focusSx = { outline: "2px solid", outlineColor: "text.primary", borderRadius: 1 } as const;

const PriceDelta = ({ price, base }: { price: number; base: number }) => {
  const delta = (price / base - 1) * PERCENT;
  if (Math.abs(delta) < SCOPE_DELTA.FLAT_THRESHOLD) return "비슷함";
  return (
    <Box component="span" sx={{ fontWeight: 600, color: (theme) => trendColor(theme, delta) }}>
      {formatChange(delta)}
    </Box>
  );
};

/** 이번 시즌 거래가 없는 곳. 표에 빈 행을 늘어놓지 않고 이름만 잇는다 */
const UntradedLinks = ({ items }: { items: ScopeLinkItem[] }) => (
  <Box
    sx={{
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      columnGap: 2,
      pt: 1,
      borderTop: 1,
      borderColor: "surface.border",
      fontSize: "0.9375rem",
    }}
  >
    <Box component="span" sx={{ color: "text.secondary" }}>
      이번 시즌 거래 없음
    </Box>
    {items.map(({ name, path }) => (
      <Box
        key={path}
        component={RouterLink}
        to={path}
        sx={{
          display: "inline-flex",
          alignItems: "center",
          minHeight: 44,
          color: "text.primary",
          textDecoration: "none",
          "&:hover": { textDecoration: "underline" },
          "&:focus-visible": focusSx,
        }}
      >
        {name}
      </Box>
    ))}
  </Box>
);

/**
 * 지역·조합끼리 견주는 표. 행 전체가 그곳의 시세 화면으로 가는 링크다.
 * 검색엔진이 25개 화면을 모두 돌도록 거래가 없는 곳의 링크도 남긴다.
 */
const ScopeRankList = ({
  title,
  items,
  action,
  compareTo,
  showRegion = false,
  metric = "quantity",
  plain = false,
}: ScopeRankListProps) => {
  const traded = items.filter(isTraded);
  const untraded = items.filter((item) => !isTraded(item));
  const valueOf = (item: TradedItem) => (metric === "quantity" ? item.totalQuantityKg : item.avgPricePerKg);
  const max = Math.max(...traded.map(valueOf));
  const barCellSx = { display: { xs: "none", sm: "table-cell" }, width: SCOPE_RANK_BAR.COLUMN_WIDTH, pl: 2 };

  return (
    <Box component="nav" aria-label={title}>
      <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 1, mb: 1 }}>
        <Typography component="h2" sx={{ fontSize: "1.125rem", fontWeight: 700 }}>
          {title}
        </Typography>
        {action}
      </Box>
      {traded.length > 0 ? (
        <Box component="table" sx={tableSx}>
          <thead>
            <tr>
              <Box component="td" sx={headCellSx} />
              {plain ? null : <Box component="td" sx={{ ...headCellSx, ...barCellSx }} />}
              <Box component="th" scope="col" sx={headCellSx}>거래량</Box>
              <Box component="th" scope="col" sx={headCellSx}>1kg 평균</Box>
              {compareTo ? <Box component="th" scope="col" sx={headCellSx}>{compareTo.name} 대비</Box> : null}
            </tr>
          </thead>
          <tbody>
            {traded.map((item, index) => (
              <Box
                component="tr"
                key={item.path}
                sx={{ position: "relative", transition: "background-color 0.15s", "&:hover": { bgcolor: "action.hover" } }}
              >
                <Box component="th" scope="row" sx={nameCellSx}>
                  {plain ? null : (
                    <Box component="span" sx={{ ...subTextSx, display: "inline-block", width: "1.75rem" }}>
                      {index + 1}
                    </Box>
                  )}
                  <Box
                    component={RouterLink}
                    to={item.path}
                    sx={{
                      color: "text.primary",
                      textDecoration: "none",
                      /** 이름만이 아니라 행 어디를 눌러도 열리게 한다 */
                      "&::after": { content: '""', position: "absolute", inset: 0 },
                      "&:focus-visible": { outline: "none" },
                      "&:focus-visible::after": focusSx,
                    }}
                  >
                    {item.name}
                  </Box>
                  {showRegion ? (
                    <Box component="span" sx={{ ...subTextSx, display: "inline", ml: 0.75 }}>
                      {item.region}
                    </Box>
                  ) : null}
                </Box>
                {plain ? null : (
                  <Box component="td" sx={{ ...cellSx, ...barCellSx }}>
                    <Box
                      data-testid="rank-bar"
                      sx={{ height: SCOPE_RANK_BAR.HEIGHT, borderRadius: SCOPE_RANK_BAR.RADIUS, bgcolor: "surface.borderStrong" }}
                      style={{ width: `${Math.max(SCOPE_RANK_BAR.MIN_PERCENT, (valueOf(item) / max) * PERCENT)}%` }}
                    />
                  </Box>
                )}
                <Box component="td" sx={{ ...cellSx, fontWeight: metric === "quantity" && !plain ? 600 : 400 }}>
                  {formatWeight(item.totalQuantityKg)}
                </Box>
                <Box component="td" sx={{ ...cellSx, fontWeight: 600 }}>{formatWon(item.avgPricePerKg)}원</Box>
                {compareTo ? (
                  <Box component="td" sx={{ ...cellSx, color: "text.secondary" }}>
                    <PriceDelta price={item.avgPricePerKg} base={compareTo.priceWon} />
                  </Box>
                ) : null}
              </Box>
            ))}
          </tbody>
        </Box>
      ) : null}
      {untraded.length > 0 ? <UntradedLinks items={untraded} /> : null}
    </Box>
  );
};

export default ScopeRankList;
