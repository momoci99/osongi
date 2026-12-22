import DataInitializer from "../components/DataInitializer";
import AnalysisExplorer from "./AnalysisExplorer";

/** 분석 페이지 진입점 — 데이터셋 준비가 끝난 뒤 탐색기를 연다 */
const DataAnalysisRoute = () => (
  <DataInitializer>
    <AnalysisExplorer />
  </DataInitializer>
);

export default DataAnalysisRoute;
