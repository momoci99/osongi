import { Box, Typography } from "@mui/material";
import type { InterpretSeason } from "../../hooks/useInterpretationSeason";
import { approximateWon } from "../../utils/interpretation/approximateWon";
import { collectFacts } from "../../utils/interpretation/facts";
import { isPoorFit, pickSpread, selectDays } from "../../utils/interpretation/season";
import { describeUsualBasis, formatPeriod, formatQuantity } from "../../utils/interpretation/usualBasis";
import { writeReport } from "../../utils/interpretation/writeReport";
import type { DateSelection } from "../../utils/interpretation/season";
import formatWon from "../../utils/formatWon";
import CalculationDetail from "./CalculationDetail";
import UsualBasis from "./UsualBasis";

type InterpretReportProps = { season: InterpretSeason; selection: DateSelection; scopeLabel: string };

/** 고른 기간의 해석 */
const InterpretReport = ({ season, selection, scopeLabel }: InterpretReportProps) => {
  const { target, days, trades, gradeTrades, model } = season;
  const facts = collectFacts({
    gradeRows: gradeTrades.map(({ row }) => row),
    days,
    year: target.year,
    scope: target.scope,
    selection,
    spread: pickSpread(model.manifest, target.scope, selectDays(days, selection).length),
  });
  if (!facts) return null;
  const report = writeReport(facts, target.scope.union !== null);
  const picked = trades.filter(({ row }) => row.date >= selection.start && row.date <= selection.end);
  const missedDays = days.filter(({ unusual }) => unusual).length;

  return (
    <Box component="section" aria-label="해석">
      <Box aria-live="polite">
        <Typography sx={{ color: "text.secondary" }}>
          {`${target.year}년 ${formatPeriod(selection)} · ${scopeLabel}`}
        </Typography>
        <Typography component="h2" sx={{ mt: 0.5, fontSize: { xs: "1.375rem", md: "1.75rem" }, fontWeight: 700, lineHeight: 1.35 }}>
          {report.headline}
        </Typography>
        <Typography sx={{ mt: 0.75, fontSize: "1.0625rem", lineHeight: 1.6 }}>{report.gap}</Typography>
        <Typography sx={{ mt: 0.5, color: "text.secondary" }}>
          {`정확히는 1kg에 ${formatWon(facts.price)}원, ${facts.tradingDays === 1 ? "" : `거래일 ${facts.tradingDays}일 동안 `}${formatQuantity(facts.quantity)} 거래`}
        </Typography>
        {report.caution ? <Typography sx={{ mt: 1, color: "text.secondary" }}>{report.caution}</Typography> : null}
        {isPoorFit(days) ? (
          <Typography sx={{ mt: 1, color: "text.secondary" }}>
            {`이 시즌은 거래일 ${days.length}일 가운데 ${missedDays}일이나 계산과 크게 달랐습니다. 보통 가격은 참고만 하세요.`}
          </Typography>
        ) : null}
      </Box>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "repeat(2, minmax(0, 1fr))" }, columnGap: 7, mt: 3 }}>
        <UsualBasis
          usualPrice={approximateWon(facts.usual.price).text}
          items={describeUsualBasis(picked, target.scope, selection)}
          detail={<CalculationDetail season={season} selection={selection} />}
        />
        <Box component="dl" sx={{ m: 0 }}>
          {report.findings.map(({ id, title, text }) => (
            <Box key={id} sx={{ py: 1.5, borderTop: "1px solid", borderColor: "surface.border" }}>
              <Box component="dt" sx={{ fontWeight: 700 }}>{title}</Box>
              <Box component="dd" sx={{ m: 0, mt: 0.5, lineHeight: 1.65 }}>{text}</Box>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
};

export default InterpretReport;
