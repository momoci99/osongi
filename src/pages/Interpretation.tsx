import { Box, Link, Skeleton, Stack, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router";
import DataInitializer from "../components/DataInitializer";
import PageFrame from "../components/common/PageFrame";
import EmptyState from "../components/common/EmptyState";
import InterpretChart from "../components/Interpretation/InterpretChart";
import InterpretFilters from "../components/Interpretation/InterpretFilters";
import InterpretReport from "../components/Interpretation/InterpretReport";
import QuickPicks from "../components/Interpretation/QuickPicks";
import useInterpretQuery from "../hooks/useInterpretQuery";
import usePageMeta from "../hooks/usePageMeta";
import { useConditionedTrades, useInterpretationSeason } from "../hooks/useInterpretationSeason";
import { GradeKeyToKorean } from "../const/Common";
import { INTERPRET_CHART } from "../const/Interpretation";
import { PAGE_META } from "../const/Seo";
import { findNotableDays } from "../utils/interpretation/facts";
import { pickSpread, selectDays, toBandPercent } from "../utils/interpretation/season";
import type { ConditionedTrade } from "../utils/interpretation/types";

const LoadingSkeleton = () => <Skeleton variant="rounded" height={INTERPRET_CHART.HEIGHT.DESKTOP} />;

/** 자료가 준비된 뒤의 본문 */
const InterpretationContent = ({ trades }: { trades: ConditionedTrade[] }) => {
  const years = [...new Set(trades.map(({ row }) => row.year))].sort((a, b) => a - b);
  const { target, selection, setYear, setGrade, setScope, setSelection } = useInterpretQuery(years);
  const { season, pending, error } = useInterpretationSeason(trades, target);
  const days = season?.days ?? [];
  /** 고른 기간에 거래가 없으면 가장 비쌌던 날부터 보여 준다 */
  const highest = findNotableDays(days)?.highest;
  const shown = selection && selectDays(days, selection).length > 0
    ? selection
    : highest ? { start: highest, end: highest } : null;
  const { region, union } = season?.target.scope ?? target.scope;
  const scopeLabel = `${union ?? region ?? "전국"} ${GradeKeyToKorean[season?.target.grade ?? target.grade]}`;

  return (
    <Stack gap={3}>
      <InterpretFilters years={years} target={target} onYearChange={setYear} onScopeChange={setScope} onGradeChange={setGrade} />
      {error ? <Typography color="error">{`해석을 준비하지 못했습니다: ${error}`}</Typography> : null}
      {!season && !error ? <LoadingSkeleton /> : null}
      {season && !shown ? <EmptyState message="이 시즌에는 거래 기록이 없습니다" subMessage="다른 조합이나 등급을 골라 보세요" /> : null}
      {season && shown ? (
        <Stack gap={3} aria-busy={pending} sx={{ opacity: pending ? 0.5 : 1, transition: "opacity 120ms" }}>
          <InterpretChart days={days} bandPercent={toBandPercent(pickSpread(season.model.manifest, season.target.scope, 1))} selection={shown} onSelect={setSelection} />
          <QuickPicks days={days} selection={shown} onSelect={setSelection} />
          <Box sx={{ pt: 3, borderTop: "1px solid", borderColor: "surface.border" }}>
            <InterpretReport season={season} selection={shown} scopeLabel={scopeLabel} />
          </Box>
        </Stack>
      ) : null}
    </Stack>
  );
};

const InterpretationLoader = () => {
  const { trades, error } = useConditionedTrades();
  if (error) return <Typography color="error">{`데이터를 불러오지 못했습니다: ${error}`}</Typography>;
  return trades ? <InterpretationContent trades={trades} /> : <LoadingSkeleton />;
};

/** 시세 해석 페이지 */
const Interpretation = () => {
  usePageMeta(PAGE_META.interpret);
  return (
    <DataInitializer>
      <PageFrame>
        <Box sx={{ mb: 3, wordBreak: "keep-all" }}>
          <Typography component="h1" sx={{ fontSize: { xs: "1.5rem", md: "2rem" }, fontWeight: 700 }}>시세 해석</Typography>
          <Typography sx={{ mt: 0.5, color: "text.secondary" }}>
            이미 지난 거래가 평소와 어떻게 달랐는지 풀어 주는 실험 기능입니다. 앞으로의 가격은 알려 주지 않습니다.
          </Typography>
        </Box>
        <Box sx={{ wordBreak: "keep-all" }}>
          <InterpretationLoader />
          <Typography sx={{ mt: 5, pt: 2, borderTop: "1px solid", borderColor: "surface.border", color: "text.secondary" }}>
            {"가격을 계산하는 신경망이 궁금하다면 "}
            <Link component={RouterLink} to="/learn">직접 움직여 보며 배우기</Link>
          </Typography>
        </Box>
      </PageFrame>
    </DataInitializer>
  );
};

export default Interpretation;
