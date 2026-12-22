import { useState } from "react";
import { Box, Typography } from "@mui/material";
import { DASHBOARD_LAYOUT } from "../../../const/DashboardLayout";
import type { PriceContextManifest } from "../../../types/priceContext";
import type { DashboardScope } from "../../../utils/dashboardScope";
import { buildGradeInsights } from "../../../utils/priceContext/priceInsight";
import { buildUnionPrices } from "../../../utils/unionPrices";
import FactList from "../../common/FactList";
import GradeDetail from "./GradeDetail";
import gradeLabel from "./gradeLabel";
import GradeList from "./GradeList";
import RecentTrades from "./RecentTrades";
import UnionPrices from "./UnionPrices";

type TodayPriceProps = {
  scope: DashboardScope;
  latestDate: string;
  /** 받는 중이거나 실패하면 null — 시세는 그대로 보이고 그래프만 빠진다 */
  context: PriceContextManifest | null;
};

/** 상세를 먼저 읽는 좁은 화면과, 목록을 왼쪽에 두는 넓은 화면 */
const AREAS = {
  xs: '"detail" "list" "unions" "recent" "facts"',
  md: '"list detail" "facts unions" "recent unions"',
} as const;

/** 조합 비교가 길어도 왼쪽 표 사이가 벌어지지 않게 남는 높이를 마지막 행에 준다 */
const ROWS = { md: "auto auto 1fr" } as const;

/** 등급을 고르면 그 등급의 단가와 시즌 흐름을 크게 보여주는 첫 화면 */
const TodayPrice = ({ scope, latestDate, context }: TodayPriceProps) => {
  const [pickedKey, setPickedKey] = useState<string | null>(null);
  const insights = buildGradeInsights({
    rows: scope.gradeRows,
    latestDate,
    context: context?.scopes[scope.contextKey] ?? null,
    dayComparison: scope.dayComparison,
  });

  if (insights.length === 0) {
    return (
      <Box sx={{ py: { xs: 8, md: 14 }, wordBreak: "keep-all" }}>
        <Typography component="h2" sx={{ fontSize: "1.25rem", fontWeight: 700 }}>
          {scope.label}의 최신 공판일 거래가 없습니다.
        </Typography>
        <Typography sx={{ mt: 0.75, color: "text.secondary" }}>
          위에서 전국이나 다른 지역을 골라 보세요.
        </Typography>
      </Box>
    );
  }

  /** 지역을 바꿔 고른 등급이 사라지면 가장 높은 등급으로 돌아간다 */
  const selected = insights.find(({ gradeKey }) => gradeKey === pickedKey) ?? insights[0];
  const { main, qualifier } = gradeLabel(selected.gradeKey);
  const gradeName = qualifier ? `${main} ${qualifier}` : main;
  const unionPrices = buildUnionPrices({
    peers: scope.peers,
    gradeKey: selected.gradeKey,
    latestDate,
    context,
  });
  /** 화면 위에 이미 범위 이름이 있어 요약에서는 뺀다 */
  const facts = scope.kpis.map((kpi) => ({ ...kpi, title: kpi.title.replace(`${scope.label} `, "") }));

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "minmax(0, 1fr)", md: DASHBOARD_LAYOUT.COLUMNS },
        gridTemplateAreas: AREAS,
        gridTemplateRows: ROWS,
        columnGap: { md: 8 },
        rowGap: { xs: 3, md: 6 },
      }}
    >
      <Box component="section" sx={{ gridArea: "detail", minWidth: 0 }}>
        <GradeDetail insight={selected} latestDate={latestDate} context={context} />
      </Box>
      <Box component="section" sx={{ gridArea: "list", minWidth: 0 }}>
        <Typography component="h2" sx={{ mb: 1, fontSize: "1.125rem", fontWeight: 700 }}>
          {scope.label} 등급별 시세
        </Typography>
        <GradeList insights={insights} selectedKey={selected.gradeKey} onSelect={setPickedKey} />
      </Box>
      <Box component="section" sx={{ gridArea: "unions", minWidth: 0 }}>
        <UnionPrices
          prices={unionPrices}
          gradeName={gradeName}
          showRegion={scope.kind === "national"}
          myUnion={scope.kind === "union" ? scope.contextKey : null}
        />
      </Box>
      <Box sx={{ gridArea: "recent", minWidth: 0 }}>
        <RecentTrades
          trades={scope.weekly.filter(({ gradeKey }) => gradeKey === selected.gradeKey)}
          gradeName={gradeName}
        />
      </Box>
      <Box component="section" sx={{ gridArea: "facts", minWidth: 0 }}>
        <Typography component="h2" sx={{ mb: 1, fontSize: "1.125rem", fontWeight: 700 }}>
          거래 요약
        </Typography>
        <FactList facts={facts} />
      </Box>
    </Box>
  );
};

export default TodayPrice;
