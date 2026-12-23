import { useSearchParams } from "react-router";
import { AVAILABLE_REGIONS, REGION_UNION_MAP } from "../const/Common";
import { GRADE_KEYS } from "../utils/analysisQuery/rows";
import type { GradeKey } from "../utils/analysisQuery/types";
import type { DateSelection, Scope } from "../utils/interpretation/season";

const PARAM = { YEAR: "year", REGION: "region", UNION: "union", GRADE: "grade", START: "from", END: "to" } as const;

const readScope = (params: URLSearchParams): Scope => {
  const union = params.get(PARAM.UNION);
  const owner = AVAILABLE_REGIONS.find((name) => union && REGION_UNION_MAP[name].includes(union));
  if (union && owner) return { region: owner, union };
  const region = AVAILABLE_REGIONS.find((name) => name === params.get(PARAM.REGION)) ?? null;
  return { region, union: null };
};

/** 보는 대상과 고른 기간을 주소에 담아, 그대로 공유하고 되돌아올 수 있게 한다 */
const useInterpretQuery = (years: number[]) => {
  const [params, setParams] = useSearchParams();
  const latest = years[years.length - 1];
  const requestedYear = Number(params.get(PARAM.YEAR));
  const year = years.includes(requestedYear) ? requestedYear : latest;
  const grade = GRADE_KEYS.find((key) => key === params.get(PARAM.GRADE)) ?? "grade1";
  const start = params.get(PARAM.START);
  const end = params.get(PARAM.END);
  const selection: DateSelection | null = start && end && start <= end ? { start, end } : null;

  const update = (changes: Record<string, string | null>) =>
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        for (const [key, value] of Object.entries(changes)) {
          if (value === null) next.delete(key);
          else next.set(key, value);
        }
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
  const clearSelection = { [PARAM.START]: null, [PARAM.END]: null };

  return {
    target: { year, scope: readScope(params), grade },
    selection,
    setYear: (value: number) => update({ [PARAM.YEAR]: String(value), ...clearSelection }),
    setGrade: (value: GradeKey) => update({ [PARAM.GRADE]: value }),
    setScope: ({ region, union }: Scope) => update({ [PARAM.REGION]: region, [PARAM.UNION]: union }),
    setSelection: ({ start, end }: DateSelection) => update({ [PARAM.START]: start, [PARAM.END]: end }),
  };
};

export default useInterpretQuery;
