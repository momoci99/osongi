import * as d3 from "d3";
import type { Theme } from "@mui/material/styles";
import { COMPOSITION_CHART } from "../../../const/AnalysisCharts";
import type { GradeKey } from "../../../utils/analysisQuery/types";

/** 등급 구성 막대의 명도. 등급은 순서가 있으므로 좋은 등급일수록 진하게 칠한다 */
const gradeShade = (grade: GradeKey, { palette }: Theme): string =>
  d3.interpolateRgb(palette.text.primary, palette.surface.raised)(COMPOSITION_CHART.GRADE_LIGHTNESS[grade]);

export default gradeShade;
