import { GradeKeyToKorean } from "../../../const/Common";
import splitGradeLabel from "../../../utils/splitGradeLabel";

/** 등급 키 → 본 등급과 세부 구분 */
const gradeLabel = (gradeKey: string) =>
  splitGradeLabel(GradeKeyToKorean[gradeKey as keyof typeof GradeKeyToKorean] ?? gradeKey);

export default gradeLabel;
