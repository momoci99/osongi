import { useEffect, useState } from "react";
import { explainUsualPrice } from "../utils/interpretation/attribution";
import type { DateSelection } from "../utils/interpretation/season";
import type { InterpretSeason } from "./useInterpretationSeason";

type Attribution = NonNullable<Awaited<ReturnType<typeof explainUsualPrice>>>;
type AttributionState = { season: InterpretSeason; start: string; end: string; result: Attribution | null };

/** 고른 기간의 조건별 관련 크기. 선택이 바뀌면 늦게 온 결과는 버린다 */
const useAttribution = (season: InterpretSeason, { start, end }: DateSelection) => {
  const [state, setState] = useState<AttributionState | null>(null);

  useEffect(
    function explainSelection() {
      let cancelled = false;
      const selected = season.trades.filter(({ row }) => row.date >= start && row.date <= end);
      explainUsualPrice(selected, season.otherTrades, season.model)
        .catch(() => null)
        .then((result) => {
          if (!cancelled) setState({ season, start, end, result });
        });
      return () => {
        cancelled = true;
      };
    },
    [season, start, end],
  );

  /** 같은 거래를 CPU 로 다시 계산해 걸린 시간을 잰다 */
  const measureCpu = async (): Promise<number | null> => {
    const selected = season.trades.filter(({ row }) => row.date >= start && row.date <= end);
    const result = await explainUsualPrice(selected, season.otherTrades, season.model, "cpu");
    return result?.run?.elapsedMs ?? null;
  };

  const fresh = state?.season === season && state.start === start && state.end === end;
  return { attribution: state?.result ?? null, pending: !fresh, measureCpu };
};

export default useAttribution;
