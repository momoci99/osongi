import { useState } from "react";
import { Box, Skeleton, Typography } from "@mui/material";
import useSeasonOffData from "../../hooks/useSeasonOffData";
import { DASHBOARD_LAYOUT } from "../../const/DashboardLayout";
import { FIRST_AUCTION_RANGE_LABEL } from "../../const/Numbers";
import formatChange from "../../utils/formatChange";
import formatWon from "../../utils/formatWon";
import { shortDate } from "../../utils/priceContext/priceInsight";
import {
  formatEok,
  formatWeight,
  quantityChange,
  toSeasonStats,
  type SeasonStat,
} from "../../utils/seasonReview";
import type { SeasonSummary } from "../../types/seasonOff";
import FactList, { type Fact } from "../common/FactList";
import CompareTable from "./SeasonOff/CompareTable";
import SeasonReview from "./SeasonOff/SeasonReview";

type SeasonOffDashboardProps = {
  myRegion?: string | null;
  /** 마지막으로 거래가 있었던 날. 시즌 집계의 종료일은 거래 없이 수집만 된 날까지 포함한다 */
  lastTradeDate: string;
};

/** 기간과 최고가는 직전 시즌 전국 집계에만 있어, 그 화면에서만 보여준다 */
const nationalFacts = (
  { startDate, highestPrice }: SeasonSummary,
  lastTradeDate: string,
): Fact[] => [
  { title: "공판 기간", content: `${shortDate(startDate)}~${shortDate(lastTradeDate)}` },
  ...(highestPrice
    ? [
        {
          title: `최고가 (${shortDate(highestPrice.date)})`,
          content: `${formatWon(highestPrice.price)}원`,
        },
      ]
    : []),
];

const seasonFacts = (
  stats: SeasonStat[],
  selected: SeasonStat,
  summary: SeasonSummary | null,
  lastTradeDate: string,
): Fact[] => {
  const change = quantityChange(stats, selected.year);
  return [
    { title: "거래량", content: formatWeight(selected.quantityKg) },
    ...(change === null ? [] : [{ title: "전년 대비 거래량", content: formatChange(change), change }]),
    { title: "총 거래금액", content: formatEok(selected.amountWon) },
    { title: "1kg 평균 단가", content: `${formatWon(selected.avgPriceWon)}원` },
    ...(summary ? nationalFacts(summary, lastTradeDate) : []),
  ];
};

/** 넓은 화면은 두 열로 쌓고, 좁은 화면은 열을 풀어 order 순서로 한 줄에 세운다 */
const columnSx = {
  display: { xs: "contents", md: "flex" },
  flexDirection: "column",
  gap: 6,
  minWidth: 0,
} as const;

/** 공판이 없는 기간의 첫 화면. 지난 시즌이 어땠는지 답한다 */
const SeasonOffDashboard = ({ myRegion, lastTradeDate }: SeasonOffDashboardProps) => {
  const data = useSeasonOffData(myRegion);
  const [pickedYear, setPickedYear] = useState<number | null>(null);

  if (!data) return <Skeleton variant="rounded" height={480} sx={{ borderRadius: "12px" }} />;

  const { latestSeasonSummary, regionRanking, monthlyPatterns } = data.seasonData;
  const stats = toSeasonStats(data.yearlyEntries);
  const selected = stats.find(({ year }) => year === pickedYear) ?? stats.at(-1);
  if (!selected) {
    return <Typography sx={{ py: 8 }}>지난 시즌의 거래 기록이 없습니다.</Typography>;
  }

  const isLatestNational = !myRegion && selected.year === latestSeasonSummary?.year;

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "minmax(0, 1fr)", md: DASHBOARD_LAYOUT.COLUMNS },
        columnGap: { md: 8 },
        rowGap: 5,
      }}
    >
      <Box sx={columnSx}>
        <Box component="section" sx={{ order: 1 }}>
          <Typography component="h2" sx={{ mb: 1, fontSize: "1.125rem", fontWeight: 700 }}>
            {selected.year}년 시즌 결산
          </Typography>
          <FactList
            facts={seasonFacts(
              stats,
              selected,
              isLatestNational ? latestSeasonSummary : null,
              lastTradeDate,
            )}
          />
        </Box>
        {latestSeasonSummary && (
          <Box sx={{ order: 2 }}>
            <CompareTable
              title={`${latestSeasonSummary.year}년 지역 비교`}
              rows={regionRanking.map(({ region, avgPriceWon, totalQuantityKg }) => ({
                name: region,
                avgPriceWon,
                quantityKg: totalQuantityKg,
                emphasized: region === myRegion,
              }))}
            />
          </Box>
        )}
      </Box>
      <Box sx={columnSx}>
        <Box sx={{ minWidth: 0 }}>
          <SeasonReview
            scopeLabel={myRegion ?? "전국"}
            stats={stats}
            selected={selected}
            onSelectYear={setPickedYear}
          />
        </Box>
        <Box sx={{ order: 3 }}>
          <CompareTable
            title="전국 월별 평균"
            rows={monthlyPatterns.map(({ month, avgPriceWon, avgQuantityKg }) => ({
              name: `${month}월`,
              avgPriceWon,
              quantityKg: avgQuantityKg,
            }))}
          />
          <Typography sx={{ mt: 2, fontSize: "0.8125rem", color: "text.secondary", wordBreak: "keep-all" }}>
            월별 평균은 2013년 이후 시즌을 모은 값입니다. 첫 공판은 해마다 {FIRST_AUCTION_RANGE_LABEL}{" "}
            사이에 열렸습니다.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default SeasonOffDashboard;
