import { Box, Typography } from "@mui/material";
import useAttribution from "../../hooks/useAttribution";
import type { InterpretSeason } from "../../hooks/useInterpretationSeason";
import { collectFacts } from "../../utils/interpretation/facts";
import { isPoorFit, pickSpread, selectDays } from "../../utils/interpretation/season";
import { writeReport } from "../../utils/interpretation/writeReport";
import type { DateSelection } from "../../utils/interpretation/season";
import formatWon from "../../utils/formatWon";
import { formatWeight } from "../../utils/seasonReview";
import koreanDate from "../../utils/koreanDate";
import ContributionList from "./ContributionList";
import EngineNote from "./EngineNote";

type InterpretReportProps = { season: InterpretSeason; selection: DateSelection; scopeLabel: string };

const periodLabel = ({ start, end }: DateSelection): string =>
  start === end ? koreanDate(start) : `${koreanDate(start)} ~ ${koreanDate(end)}`;

/** 고른 기간의 해석 */
const InterpretReport = ({ season, selection, scopeLabel }: InterpretReportProps) => {
  const { target, days, gradeTrades, model } = season;
  const { attribution, pending, measureCpu } = useAttribution(season, selection);
  const facts = collectFacts({
    gradeRows: gradeTrades.map(({ row }) => row),
    days,
    year: target.year,
    scope: target.scope,
    selection,
    spread: pickSpread(model.manifest, target.scope, selectDays(days, selection).length),
  });
  if (!facts) return null;
  const poorFit = isPoorFit(days);
  const report = writeReport(facts, target.scope.union !== null, !poorFit);

  return (
    <Box component="section" aria-label="해석">
      <Box aria-live="polite">
        <Typography sx={{ color: "text.secondary" }}>
          {`${target.year}년 ${periodLabel(selection)} · ${scopeLabel}`}
        </Typography>
        <Typography component="h2" sx={{ mt: 0.5, fontSize: { xs: "1.375rem", md: "1.75rem" }, fontWeight: 700, lineHeight: 1.35 }}>
          {report.headline}
        </Typography>
        <Typography sx={{ mt: 0.5, fontSize: "1.0625rem" }}>
          {`1kg에 ${formatWon(facts.price)}원, ${facts.tradingDays === 1 ? "" : `거래일 ${facts.tradingDays}일 동안 `}${facts.quantity < 10 ? `${facts.quantity.toFixed(1)}kg` : formatWeight(facts.quantity)} 거래`}
        </Typography>
        {report.caution ? <Typography sx={{ mt: 1, color: "text.secondary" }}>{report.caution}</Typography> : null}
        {poorFit ? (
          <Typography sx={{ mt: 1, color: "text.secondary" }}>
            이 시즌은 예전과 움직임이 많이 달라 통상 가격이 잘 맞지 않습니다. 직전 거래일이나 예년과의 비교를 먼저 보세요.
          </Typography>
        ) : null}
      </Box>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 1.2fr) minmax(0, 1fr)" }, columnGap: 7, rowGap: 4, mt: 3 }}>
        <Box component="dl" sx={{ m: 0 }}>
          {report.findings.map(({ id, title, text }) => (
            <Box key={id} sx={{ py: 1.5, borderTop: "1px solid", borderColor: "surface.border" }}>
              <Box component="dt" sx={{ fontWeight: 700 }}>{title}</Box>
              <Box component="dd" sx={{ m: 0, mt: 0.5, lineHeight: 1.65 }}>{text}</Box>
            </Box>
          ))}
        </Box>
        <Box>
          <ContributionList contributions={attribution?.contributions ?? null} pending={pending} />
          {attribution?.run ? (
            <EngineNote
              key={`${selection.start}-${selection.end}-${target.year}-${target.grade}-${scopeLabel}`}
              sampleCount={attribution.sampleCount}
              run={attribution.run}
              measureCpu={measureCpu}
            />
          ) : null}
        </Box>
      </Box>
    </Box>
  );
};

export default InterpretReport;
