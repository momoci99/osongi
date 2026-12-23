import useAttribution from "../../hooks/useAttribution";
import type { InterpretSeason } from "../../hooks/useInterpretationSeason";
import type { DateSelection } from "../../utils/interpretation/season";
import ContributionList from "./ContributionList";
import EngineNote from "./EngineNote";

type CalculationDetailProps = { season: InterpretSeason; selection: DateSelection };

/** 펼쳤을 때만 붙는 자세한 계산. 접혀 있는 동안에는 GPU 도 쓰지 않는다 */
const CalculationDetail = ({ season, selection }: CalculationDetailProps) => {
  const { attribution, pending, measureCpu } = useAttribution(season, selection);
  const { year, grade, scope } = season.target;
  return (
    <>
      <ContributionList contributions={attribution?.contributions ?? null} pending={pending} />
      {attribution?.run ? (
        <EngineNote
          key={[selection.start, selection.end, year, grade, scope.region, scope.union].join("|")}
          sampleCount={attribution.sampleCount}
          run={attribution.run}
          measureCpu={measureCpu}
        />
      ) : null}
    </>
  );
};

export default CalculationDetail;
