import { useEffect, useState } from "react";
import { useDataLoader } from "./useAuctionData";
import { loadGradeRows } from "../workers/loadGradeRows";
import { attachConditions } from "../utils/interpretation/conditions";
import { loadUsualPriceModel } from "../utils/interpretation/loadModel";
import { predictLogPrices } from "../utils/interpretation/runModel";
import { buildSeasonDays, isInScope, pickSpread } from "../utils/interpretation/season";
import type { GradeKey } from "../utils/analysisQuery/types";
import type { Scope, SeasonDay } from "../utils/interpretation/season";
import type { ConditionedTrade, UsualPriceModel } from "../utils/interpretation/types";

/** 화면이 보는 시즌·범위·등급 */
export type InterpretTarget = { year: number; scope: Scope; grade: GradeKey };

/** 대상 하나에 대해 준비된 자료 */
export type InterpretSeason = {
  target: InterpretTarget;
  model: UsualPriceModel;
  days: SeasonDay[];
  /** 고른 범위의 이번 시즌 거래 */
  trades: ConditionedTrade[];
  /** 같은 등급의 다른 시즌 거래 (비교 대상) */
  otherTrades: ConditionedTrade[];
  /** 같은 등급의 모든 거래 */
  gradeTrades: ConditionedTrade[];
};

const toMessage = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** 전체 거래에 조건을 붙여 둔다 */
export const useConditionedTrades = () => {
  const { isInitialized, lastUpdated } = useDataLoader();
  const [state, setState] = useState<{ trades: ConditionedTrade[] | null; error: string | null }>({ trades: null, error: null });

  useEffect(
    function prepareTrades() {
      if (!isInitialized) return;
      let cancelled = false;
      loadGradeRows(lastUpdated ?? "")
        .then((rows) => {
          if (!cancelled) setState({ trades: attachConditions(rows), error: null });
        })
        .catch((error: unknown) => {
          if (!cancelled) setState({ trades: null, error: toMessage(error) });
        });
      return () => {
        cancelled = true;
      };
    },
    [isInitialized, lastUpdated],
  );
  return state;
};

/** 고른 시즌의 통상 가격을 계산한다. 새 결과가 올 때까지 직전 결과를 유지한다 */
export const useInterpretationSeason = (allTrades: ConditionedTrade[], { year, scope, grade }: InterpretTarget) => {
  const { region, union } = scope;
  const [season, setSeason] = useState<InterpretSeason | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(
    function predictSeason() {
      let cancelled = false;
      const run = async () => {
        const target = { year, scope: { region, union }, grade };
        const gradeTrades = allTrades.filter(({ row }) => row.grade === grade);
        const trades = gradeTrades.filter(({ row }) => row.year === year && isInScope(row, target.scope));
        const model = await loadUsualPriceModel(year);
        const { logPrices } = await predictLogPrices(trades.map(({ conditions }) => conditions), model);
        if (cancelled) return;
        setSeason({
          target,
          model,
          trades,
          gradeTrades,
          otherTrades: gradeTrades.filter(({ row }) => row.year !== year),
          days: buildSeasonDays(trades, logPrices, pickSpread(model.manifest, target.scope, 1)),
        });
        setError(null);
      };
      run().catch((reason: unknown) => {
        if (!cancelled) setError(toMessage(reason));
      });
      return () => {
        cancelled = true;
      };
    },
    [allTrades, year, region, union, grade],
  );

  const current = season?.target;
  const pending = !current || current.year !== year || current.grade !== grade
    || current.scope.region !== region || current.scope.union !== union;
  return { season, pending: pending && !error, error };
};
